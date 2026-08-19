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

export const routineSchedules = pgTable(
  'routine_schedules',
  {
    id: text('id').primaryKey(),
    startDate: text('start_date').notNull(),
    participants: text('participants').notNull(),
    tasks: text('tasks').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [index('routine_schedules_start_date_idx').on(table.startDate)],
);

export const routineScheduleWeeks = pgTable('routine_schedule_weeks', {
  id: serial('id').primaryKey(),
  routineId: text('routine_id')
    .notNull()
    .references(() => routineSchedules.id, { onDelete: 'cascade' }),
  date: text('date').notNull(),
  participants: text('participants').notNull(),
});

export const bathSchedules = pgTable(
  'bath_schedules',
  {
    id: text('id').primaryKey(),
    startDate: text('start_date').notNull(),
    participants: text('participants').notNull(),
    daysOff: text('days_off').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [index('bath_schedules_start_date_idx').on(table.startDate)],
);

export const bathScheduleDays = pgTable('bath_schedule_days', {
  id: serial('id').primaryKey(),
  bathId: text('bath_id')
    .notNull()
    .references(() => bathSchedules.id, { onDelete: 'cascade' }),
  date: text('date').notNull(),
  firstPair: text('first_pair').notNull(),
  secondPair: text('second_pair').notNull(),
});

export const nurseShiftSchedules = pgTable(
  'nurse_shift_schedules',
  {
    id: text('id').primaryKey(),
    startDate: text('start_date').notNull(),
    assignments: text('assignments').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [index('nurse_shift_schedules_start_date_idx').on(table.startDate)],
);
