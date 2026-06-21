import { v4 as uuidv4 } from 'uuid';

import { NotFoundError } from '../../shared/errors.js';
import {
  generateRoutineSchedule,
  type GenerateRoutineScheduleInput,
  type RoutineWeek,
} from './routine-generator.js';
import type { RoutinesRepository } from './routines.repository.js';

export type RoutineScheduleResponse = {
  id: string;
  startDate: string;
  tasks: string[];
  schedule: RoutineWeek[];
};

export type RoutineListItem = {
  id: string;
  startDate: string;
};

export function createRoutinesService(repository: RoutinesRepository) {
  return {
    async create(input: GenerateRoutineScheduleInput): Promise<RoutineScheduleResponse> {
      const id = uuidv4();
      const schedule = generateRoutineSchedule(input);

      await repository.create({
        id,
        startDate: input.startDate,
        tasks: input.tasks,
        participants: input.participants,
        schedule,
        createdAt: new Date().toISOString(),
      });

      return {
        id,
        startDate: input.startDate,
        tasks: input.tasks,
        schedule,
      };
    },

    async list(): Promise<RoutineListItem[]> {
      return repository.list();
    },

    async getById(id: string): Promise<RoutineScheduleResponse> {
      const routine = await repository.findById(id);

      if (!routine) {
        throw new NotFoundError();
      }

      return {
        id: routine.id,
        startDate: routine.startDate,
        tasks: routine.tasks,
        schedule: routine.schedule,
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

export type RoutinesService = ReturnType<typeof createRoutinesService>;
