import { z } from 'zod';

import type { BathListItem, BathScheduleResponse } from './baths.service.js';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toISOString().slice(0, 10) === value;
}

function hasUniqueItems(items: string[]): boolean {
  return new Set(items).size === items.length;
}

const isoDateSchema = z
  .string()
  .refine(isValidIsoDate, { message: 'Invalid date, expected YYYY-MM-DD' });

export const createBathBodySchema = z.object({
  startDate: isoDateSchema,
  participants: z
    .array(z.string())
    .length(4, 'Exactly 4 participants are required')
    .refine(hasUniqueItems, { message: 'Participants must be unique' }),
  daysOff: z
    .array(isoDateSchema)
    .default([])
    .refine(hasUniqueItems, { message: 'Days off must be unique' }),
});

export type CreateBathBody = z.infer<typeof createBathBodySchema>;

const bathDaySchema = z.object({
  date: z.string(),
  firstPair: z.array(z.string()).length(2),
  secondPair: z.array(z.string()).length(2),
});

const bathDetailSchema = z.object({
  id: z.string(),
  startDate: z.string(),
  schedule: z.array(bathDaySchema).length(12),
});

const bathListItemSchema = z.object({
  id: z.string(),
  startDate: z.string(),
});

export function serializeBathDetail(bath: BathScheduleResponse): BathScheduleResponse {
  return bathDetailSchema.parse(bath);
}

export function serializeBathList(items: BathListItem[]): BathListItem[] {
  return z.array(bathListItemSchema).parse(items);
}
