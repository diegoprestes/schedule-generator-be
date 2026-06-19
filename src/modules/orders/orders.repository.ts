import { desc, eq } from 'drizzle-orm';

import type { Database } from '../../db/index.js';
import { orderScheduleDays, orderSchedules } from '../../db/schema.js';
import type { ScheduleDay } from './schedule-generator.js';

export type OrderListItem = {
  id: string;
  startDate: string;
};

export type OrderDetail = {
  id: string;
  startDate: string;
  schedule: ScheduleDay[];
};

export type CreateOrderData = {
  id: string;
  startDate: string;
  daysOff: string[];
  participants: string[];
  schedule: ScheduleDay[];
  createdAt: string;
};

function parseScheduleDay(row: {
  date: string;
  dayOff: boolean;
  participants: string;
}): ScheduleDay {
  return {
    date: row.date,
    dayOff: row.dayOff,
    participants: JSON.parse(row.participants) as string[],
  };
}

export function createOrdersRepository(db: Database) {
  return {
    create(data: CreateOrderData): void {
      db.transaction((tx) => {
        tx.insert(orderSchedules)
          .values({
            id: data.id,
            startDate: data.startDate,
            participants: JSON.stringify(data.participants),
            daysOff: JSON.stringify(data.daysOff),
            createdAt: data.createdAt,
          })
          .run();

        tx.insert(orderScheduleDays)
          .values(
            data.schedule.map((day) => ({
              orderId: data.id,
              date: day.date,
              dayOff: day.dayOff,
              participants: JSON.stringify(day.participants),
            })),
          )
          .run();
      });
    },

    list(): OrderListItem[] {
      return db
        .select({
          id: orderSchedules.id,
          startDate: orderSchedules.startDate,
        })
        .from(orderSchedules)
        .orderBy(desc(orderSchedules.startDate))
        .all();
    },

    findById(id: string): OrderDetail | null {
      const order = db
        .select({
          id: orderSchedules.id,
          startDate: orderSchedules.startDate,
        })
        .from(orderSchedules)
        .where(eq(orderSchedules.id, id))
        .get();

      if (!order) {
        return null;
      }

      const days = db
        .select({
          date: orderScheduleDays.date,
          dayOff: orderScheduleDays.dayOff,
          participants: orderScheduleDays.participants,
        })
        .from(orderScheduleDays)
        .where(eq(orderScheduleDays.orderId, id))
        .orderBy(orderScheduleDays.date)
        .all();

      return {
        id: order.id,
        startDate: order.startDate,
        schedule: days.map(parseScheduleDay),
      };
    },

    deleteById(id: string): boolean {
      const existing = db
        .select({ id: orderSchedules.id })
        .from(orderSchedules)
        .where(eq(orderSchedules.id, id))
        .get();

      if (!existing) {
        return false;
      }

      db.delete(orderSchedules).where(eq(orderSchedules.id, id)).run();
      return true;
    },
  };
}

export type OrdersRepository = ReturnType<typeof createOrdersRepository>;
