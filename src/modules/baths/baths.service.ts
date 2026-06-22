import { v4 as uuidv4 } from 'uuid';

import { NotFoundError } from '../../shared/errors.js';
import {
  generateBathSchedule,
  type GenerateBathScheduleInput,
  type BathDay,
} from './bath-generator.js';
import type { BathsRepository } from './baths.repository.js';

export type BathScheduleResponse = {
  id: string;
  startDate: string;
  schedule: BathDay[];
};

export type BathListItem = {
  id: string;
  startDate: string;
};

export function createBathsService(repository: BathsRepository) {
  return {
    async create(input: GenerateBathScheduleInput): Promise<BathScheduleResponse> {
      const id = uuidv4();
      const schedule = generateBathSchedule(input);

      await repository.create({
        id,
        startDate: input.startDate,
        daysOff: input.daysOff,
        participants: input.participants,
        schedule,
        createdAt: new Date().toISOString(),
      });

      return {
        id,
        startDate: input.startDate,
        schedule,
      };
    },

    async list(): Promise<BathListItem[]> {
      return repository.list();
    },

    async getById(id: string): Promise<BathScheduleResponse> {
      const bath = await repository.findById(id);

      if (!bath) {
        throw new NotFoundError();
      }

      return {
        id: bath.id,
        startDate: bath.startDate,
        schedule: bath.schedule,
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

export type BathsService = ReturnType<typeof createBathsService>;
