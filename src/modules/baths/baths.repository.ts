import { desc, eq } from 'drizzle-orm';

import type { Database } from '../../db/index.js';
import { bathScheduleDays, bathSchedules } from '../../db/schema.js';
import type { BathDay } from './bath-generator.js';

export type BathListItem = {
  id: string;
  startDate: string;
};

export type BathDetail = {
  id: string;
  startDate: string;
  schedule: BathDay[];
};

export type CreateBathData = {
  id: string;
  startDate: string;
  daysOff: string[];
  participants: string[];
  schedule: BathDay[];
  createdAt: string;
};

function parseBathDay(row: { date: string; firstPair: string; secondPair: string }): BathDay {
  return {
    date: row.date,
    firstPair: JSON.parse(row.firstPair) as string[],
    secondPair: JSON.parse(row.secondPair) as string[],
  };
}

export function createBathsRepository(db: Database) {
  return {
    async create(data: CreateBathData): Promise<void> {
      await db.transaction(async (tx) => {
        await tx.insert(bathSchedules).values({
          id: data.id,
          startDate: data.startDate,
          participants: JSON.stringify(data.participants),
          daysOff: JSON.stringify(data.daysOff),
          createdAt: data.createdAt,
        });

        await tx.insert(bathScheduleDays).values(
          data.schedule.map((day) => ({
            bathId: data.id,
            date: day.date,
            firstPair: JSON.stringify(day.firstPair),
            secondPair: JSON.stringify(day.secondPair),
          })),
        );
      });
    },

    async list(): Promise<BathListItem[]> {
      return db
        .select({
          id: bathSchedules.id,
          startDate: bathSchedules.startDate,
        })
        .from(bathSchedules)
        .orderBy(desc(bathSchedules.startDate));
    },

    async findById(id: string): Promise<BathDetail | null> {
      const baths = await db
        .select({
          id: bathSchedules.id,
          startDate: bathSchedules.startDate,
        })
        .from(bathSchedules)
        .where(eq(bathSchedules.id, id));

      const bath = baths[0];

      if (!bath) {
        return null;
      }

      const days = await db
        .select({
          date: bathScheduleDays.date,
          firstPair: bathScheduleDays.firstPair,
          secondPair: bathScheduleDays.secondPair,
        })
        .from(bathScheduleDays)
        .where(eq(bathScheduleDays.bathId, id))
        .orderBy(bathScheduleDays.date);

      return {
        id: bath.id,
        startDate: bath.startDate,
        schedule: days.map(parseBathDay),
      };
    },

    async deleteById(id: string): Promise<boolean> {
      const existing = await db
        .select({ id: bathSchedules.id })
        .from(bathSchedules)
        .where(eq(bathSchedules.id, id));

      if (!existing[0]) {
        return false;
      }

      await db.delete(bathSchedules).where(eq(bathSchedules.id, id));
      return true;
    },
  };
}

export type BathsRepository = ReturnType<typeof createBathsRepository>;
