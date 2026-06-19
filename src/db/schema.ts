import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const orderSchedules = sqliteTable(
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

export const orderScheduleDays = sqliteTable('order_schedule_days', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: text('order_id')
    .notNull()
    .references(() => orderSchedules.id, { onDelete: 'cascade' }),
  date: text('date').notNull(),
  dayOff: integer('day_off', { mode: 'boolean' }).notNull(),
  participants: text('participants').notNull(),
});
