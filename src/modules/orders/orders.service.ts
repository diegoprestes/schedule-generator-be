import { v4 as uuidv4 } from 'uuid';

import { NotFoundError } from '../../shared/errors.js';
import type { OrdersRepository } from './orders.repository.js';
import {
  generateOrderSchedule,
  type GenerateOrderScheduleInput,
  type ScheduleDay,
} from './schedule-generator.js';

export type OrderScheduleResponse = {
  id: string;
  startDate: string;
  schedule: ScheduleDay[];
};

export type OrderListItem = {
  id: string;
  startDate: string;
};

export function createOrdersService(repository: OrdersRepository) {
  return {
    create(input: GenerateOrderScheduleInput): OrderScheduleResponse {
      const id = uuidv4();
      const schedule = generateOrderSchedule(input);

      repository.create({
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

    list(): OrderListItem[] {
      return repository.list();
    },

    getById(id: string): OrderScheduleResponse {
      const order = repository.findById(id);

      if (!order) {
        throw new NotFoundError();
      }

      return {
        id: order.id,
        startDate: order.startDate,
        schedule: order.schedule,
      };
    },

    delete(id: string): void {
      const deleted = repository.deleteById(id);

      if (!deleted) {
        throw new NotFoundError();
      }
    },
  };
}

export type OrdersService = ReturnType<typeof createOrdersService>;
