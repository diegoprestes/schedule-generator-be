import { boolean, index, pgTable, serial, text } from 'drizzle-orm/pg-core';

export const orderSchedules = pgTable(
  'order_schedules',
  {
    id: text('id').primaryKey(),
    startDate: text('start_date').notNull(),
    participants: text('participants').notNull(),
    daysOff: text('days_off').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [index('order_schedules_start_date_idx').on(table.startDate)],
);

export const orderScheduleDays = pgTable('order_schedule_days', {
  id: serial('id').primaryKey(),
  orderId: text('order_id')
    .notNull()
    .references(() => orderSchedules.id, { onDelete: 'cascade' }),
  date: text('date').notNull(),
  dayOff: boolean('day_off').notNull(),
  participants: text('participants').notNull(),
});
