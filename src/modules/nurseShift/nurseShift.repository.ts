import { desc, eq } from 'drizzle-orm';

import type { Database } from '../../db/index.js';
import { nurseShiftSchedules } from '../../db/schema.js';
import type { NurseShiftPerson } from './nurseShift-generator.js';

export type NurseShiftListItem = {
  id: string;
  startDate: string;
};

export type NurseShiftDetail = {
  id: string;
  startDate: string;
  assignments: NurseShiftPerson[];
};

export type CreateNurseShiftData = {
  id: string;
  startDate: string;
  assignments: NurseShiftPerson[];
  createdAt: string;
};

function parseNurseShiftPersonList(assignments: string): NurseShiftPerson[] {
  return JSON.parse(assignments) as NurseShiftPerson[];
}

export function createNurseShiftRepository(db: Database) {
  return {
    async create(data: CreateNurseShiftData): Promise<void> {
      await db.transaction(async (tx) => {
        await tx.insert(nurseShiftSchedules).values({
          id: data.id,
          startDate: data.startDate,
          assignments: JSON.stringify(data.assignments),
          createdAt: data.createdAt,
        });
      });
    },

    async list(): Promise<NurseShiftListItem[]> {
      return db
        .select({
          id: nurseShiftSchedules.id,
          startDate: nurseShiftSchedules.startDate,
        })
        .from(nurseShiftSchedules)
        .orderBy(desc(nurseShiftSchedules.startDate));
    },

    async findById(id: string): Promise<NurseShiftDetail | null> {
      const results = await db
        .select({
          id: nurseShiftSchedules.id,
          startDate: nurseShiftSchedules.startDate,
          assignments: nurseShiftSchedules.assignments,
        })
        .from(nurseShiftSchedules)
        .where(eq(nurseShiftSchedules.id, id));

      const schedule = results[0];

      if (!schedule) {
        return null;
      }

      return {
        id: schedule.id,
        startDate: schedule.startDate,
        assignments: parseNurseShiftPersonList(schedule.assignments),
      };
    },

    async deleteById(id: string): Promise<boolean> {
      const existing = await db
        .select({ id: nurseShiftSchedules.id })
        .from(nurseShiftSchedules)
        .where(eq(nurseShiftSchedules.id, id));

      if (!existing[0]) {
        return false;
      }

      await db.delete(nurseShiftSchedules).where(eq(nurseShiftSchedules.id, id));
      return true;
    },
  };
}

export type NurseShiftRepository = ReturnType<typeof createNurseShiftRepository>;
