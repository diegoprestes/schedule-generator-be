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
    async create(data: CreateOrderData): Promise<void> {
      await db.transaction(async (tx) => {
        await tx.insert(orderSchedules).values({
          id: data.id,
          startDate: data.startDate,
          participants: JSON.stringify(data.participants),
          daysOff: JSON.stringify(data.daysOff),
          createdAt: data.createdAt,
        });

        await tx.insert(orderScheduleDays).values(
          data.schedule.map((day) => ({
            orderId: data.id,
            date: day.date,
            dayOff: day.dayOff,
            participants: JSON.stringify(day.participants),
          })),
        );
      });
    },

    async list(): Promise<OrderListItem[]> {
      return db
        .select({
          id: orderSchedules.id,
          startDate: orderSchedules.startDate,
        })
        .from(orderSchedules)
        .orderBy(desc(orderSchedules.startDate));
    },

    async findById(id: string): Promise<OrderDetail | null> {
      const orders = await db
        .select({
          id: orderSchedules.id,
          startDate: orderSchedules.startDate,
        })
        .from(orderSchedules)
        .where(eq(orderSchedules.id, id));

      const order = orders[0];

      if (!order) {
        return null;
      }

      const days = await db
        .select({
          date: orderScheduleDays.date,
          dayOff: orderScheduleDays.dayOff,
          participants: orderScheduleDays.participants,
        })
        .from(orderScheduleDays)
        .where(eq(orderScheduleDays.orderId, id))
        .orderBy(orderScheduleDays.date);

      return {
        id: order.id,
        startDate: order.startDate,
        schedule: days.map(parseScheduleDay),
      };
    },

    async deleteById(id: string): Promise<boolean> {
      const existing = await db
        .select({ id: orderSchedules.id })
        .from(orderSchedules)
        .where(eq(orderSchedules.id, id));

      if (!existing[0]) {
        return false;
      }

      await db.delete(orderSchedules).where(eq(orderSchedules.id, id));
      return true;
    },
  };
}

export type OrdersRepository = ReturnType<typeof createOrdersRepository>;
