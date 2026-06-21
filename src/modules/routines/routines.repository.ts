import { desc, eq } from 'drizzle-orm';

import type { Database } from '../../db/index.js';
import { routineScheduleWeeks, routineSchedules } from '../../db/schema.js';
import type { RoutineWeek } from './routine-generator.js';

export type RoutineListItem = {
  id: string;
  startDate: string;
};

export type RoutineDetail = {
  id: string;
  startDate: string;
  tasks: string[];
  schedule: RoutineWeek[];
};

export type CreateRoutineData = {
  id: string;
  startDate: string;
  tasks: string[];
  participants: string[];
  schedule: RoutineWeek[];
  createdAt: string;
};

function parseRoutineWeek(row: { date: string; participants: string }): RoutineWeek {
  return {
    date: row.date,
    participants: JSON.parse(row.participants) as string[],
  };
}

export function createRoutinesRepository(db: Database) {
  return {
    async create(data: CreateRoutineData): Promise<void> {
      await db.transaction(async (tx) => {
        await tx.insert(routineSchedules).values({
          id: data.id,
          startDate: data.startDate,
          participants: JSON.stringify(data.participants),
          tasks: JSON.stringify(data.tasks),
          createdAt: data.createdAt,
        });

        await tx.insert(routineScheduleWeeks).values(
          data.schedule.map((week) => ({
            routineId: data.id,
            date: week.date,
            participants: JSON.stringify(week.participants),
          })),
        );
      });
    },

    async list(): Promise<RoutineListItem[]> {
      return db
        .select({
          id: routineSchedules.id,
          startDate: routineSchedules.startDate,
        })
        .from(routineSchedules)
        .orderBy(desc(routineSchedules.startDate));
    },

    async findById(id: string): Promise<RoutineDetail | null> {
      const routines = await db
        .select({
          id: routineSchedules.id,
          startDate: routineSchedules.startDate,
          tasks: routineSchedules.tasks,
        })
        .from(routineSchedules)
        .where(eq(routineSchedules.id, id));

      const routine = routines[0];

      if (!routine) {
        return null;
      }

      const weeks = await db
        .select({
          date: routineScheduleWeeks.date,
          participants: routineScheduleWeeks.participants,
        })
        .from(routineScheduleWeeks)
        .where(eq(routineScheduleWeeks.routineId, id))
        .orderBy(routineScheduleWeeks.date);

      return {
        id: routine.id,
        startDate: routine.startDate,
        tasks: JSON.parse(routine.tasks) as string[],
        schedule: weeks.map(parseRoutineWeek),
      };
    },

    async deleteById(id: string): Promise<boolean> {
      const existing = await db
        .select({ id: routineSchedules.id })
        .from(routineSchedules)
        .where(eq(routineSchedules.id, id));

      if (!existing[0]) {
        return false;
      }

      await db.delete(routineSchedules).where(eq(routineSchedules.id, id));
      return true;
    },
  };
}

export type RoutinesRepository = ReturnType<typeof createRoutinesRepository>;
