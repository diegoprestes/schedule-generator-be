import { z } from 'zod';

import type { OrderListItem, OrderScheduleResponse } from './orders.service.js';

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

export const createOrderBodySchema = z.object({
  startDate: isoDateSchema,
  participants: z
    .array(z.string())
    .min(1, 'At least one participant is required')
    .refine(hasUniqueItems, { message: 'Participants must be unique' }),
  daysOff: z
    .array(isoDateSchema)
    .default([])
    .refine(hasUniqueItems, { message: 'Days off must be unique' }),
});

export type CreateOrderBody = z.infer<typeof createOrderBodySchema>;

const scheduleDaySchema = z.object({
  date: z.string(),
  dayOff: z.boolean(),
  participants: z.array(z.string()),
});

const orderDetailSchema = z.object({
  id: z.string(),
  startDate: z.string(),
  schedule: z.array(scheduleDaySchema).length(20),
});

const orderListItemSchema = z.object({
  id: z.string(),
  startDate: z.string(),
});

export function serializeOrderDetail(order: OrderScheduleResponse): OrderScheduleResponse {
  return orderDetailSchema.parse(order);
}

export function serializeOrderList(items: OrderListItem[]): OrderListItem[] {
  return z.array(orderListItemSchema).parse(items);
}
