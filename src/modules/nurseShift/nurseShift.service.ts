import { v4 as uuidv4 } from 'uuid';

import { NotFoundError } from '../../shared/errors.js';
import type { NurseShiftRepository } from './nurseShift.repository.js';
import {
  generateNurseShiftSchedule,
  type GenerateNurseShiftScheduleInput,
  type NurseShiftDay,
} from './nurseShift-generator.js';

export type NurseShiftScheduleResponse = {
  id: string;
  startDate: string;
  days: NurseShiftDay[];
};

export type NurseShiftListItem = {
  id: string;
  startDate: string;
};

export function createNurseShiftService(repository: NurseShiftRepository) {
  return {
    async create(input: GenerateNurseShiftScheduleInput): Promise<NurseShiftScheduleResponse> {
      const id = uuidv4();
      const days = generateNurseShiftSchedule(input);

      await repository.create({
        id,
        startDate: input.startDate,
        assignments: input.assignments,
        createdAt: new Date().toISOString(),
      });

      return {
        id,
        startDate: input.startDate,
        days,
      };
    },

    async list(): Promise<NurseShiftListItem[]> {
      return repository.list();
    },

    async getById(id: string): Promise<NurseShiftScheduleResponse> {
      const schedule = await repository.findById(id);

      if (!schedule) {
        throw new NotFoundError();
      }

      const days = generateNurseShiftSchedule({
        startDate: schedule.startDate,
        assignments: schedule.assignments,
      });

      return {
        id: schedule.id,
        startDate: schedule.startDate,
        days,
      };
    },

    async delete(id: string): Promise<void> {
      const deleted = await repository.deleteById(id);

      if (!deleted) {
        throw new NotFoundError();
      }
    },
  };
}

export type NurseShiftService = ReturnType<typeof createNurseShiftService>;
