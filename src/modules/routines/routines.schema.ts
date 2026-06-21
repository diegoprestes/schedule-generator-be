import { z } from 'zod';

import type { RoutineListItem, RoutineScheduleResponse } from './routines.service.js';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toISOString().slice(0, 10) === value;
}

function isMonday(value: string): boolean {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCDay() === 1;
}

function hasUniqueItems(items: string[]): boolean {
  return new Set(items).size === items.length;
}

const isoDateSchema = z
  .string()
  .refine(isValidIsoDate, { message: 'Invalid date, expected YYYY-MM-DD' });

const mondayDateSchema = isoDateSchema.refine(isMonday, {
  message: 'startDate must be a Monday',
});

export const createRoutineBodySchema = z
  .object({
    startDate: mondayDateSchema,
    participants: z
      .array(z.string())
      .min(1, 'At least one participant is required')
      .refine(hasUniqueItems, { message: 'Participants must be unique' }),
    tasks: z
      .array(z.string())
      .default([])
      .refine(hasUniqueItems, { message: 'Tasks must be unique' }),
  })
  .refine((data) => data.tasks.length <= data.participants.length, {
    message: 'Tasks count must not exceed participants count',
  });

export type CreateRoutineBody = z.infer<typeof createRoutineBodySchema>;

const routineWeekSchema = z.object({
  date: z.string(),
  participants: z.array(z.string()),
});

const routineDetailSchema = z.object({
  id: z.string(),
  startDate: z.string(),
  tasks: z.array(z.string()),
  schedule: z.array(routineWeekSchema).length(4),
});

const routineListItemSchema = z.object({
  id: z.string(),
  startDate: z.string(),
});

export function serializeRoutineDetail(routine: RoutineScheduleResponse): RoutineScheduleResponse {
  return routineDetailSchema.parse(routine);
}

export function serializeRoutineList(items: RoutineListItem[]): RoutineListItem[] {
  return z.array(routineListItemSchema).parse(items);
}
