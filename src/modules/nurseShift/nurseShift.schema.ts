import { z } from 'zod';

import type { NurseShiftListItem, NurseShiftScheduleResponse } from './nurseShift.service.js';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toISOString().slice(0, 10) === value;
}

const isoDateSchema = z
  .string()
  .refine(isValidIsoDate, { message: 'Invalid date, expected YYYY-MM-DD' });

function hasUniqueItems(items: string[]): boolean {
  return new Set(items).size === items.length;
}

export const assignmentSchema = z.object({
  name: z.string().min(1, 'name is required'),
  shiftTime: z.string().min(1, 'shiftTime is required'),
});

export const createNurseShiftBodySchema = z.object({
  startDate: isoDateSchema,
  assignments: z
    .array(assignmentSchema)
    .min(1, 'At least one assignment is required')
    .refine((assignments) => hasUniqueItems(assignments.map((a) => a.name)), {
      message: 'Names must be unique',
    }),
});

export type CreateNurseShiftBody = z.infer<typeof createNurseShiftBodySchema>;

const nurseShiftDaySchema = z.object({
  date: z.string(),
  people: z.array(assignmentSchema),
});

const nurseShiftDetailSchema = z.object({
  id: z.string(),
  startDate: z.string(),
  days: z.array(nurseShiftDaySchema).length(15),
});

const nurseShiftListItemSchema = z.object({
  id: z.string(),
  startDate: z.string(),
});

export function serializeNurseShiftDetail(
  nurseShift: NurseShiftScheduleResponse,
): NurseShiftScheduleResponse {
  return nurseShiftDetailSchema.parse(nurseShift);
}

export function serializeNurseShiftList(items: NurseShiftListItem[]): NurseShiftListItem[] {
  return z.array(nurseShiftListItemSchema).parse(items);
}
