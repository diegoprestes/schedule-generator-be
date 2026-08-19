import { sql } from 'drizzle-orm';

import { createDatabase, closeDatabase, type Database } from '../../src/db/index.js';

export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/schedule_test';

export async function createTestDatabase(): Promise<Database> {
  return createDatabase(TEST_DATABASE_URL);
}

export async function resetTestDatabase(db: Database): Promise<void> {
  await db.execute(
    sql`TRUNCATE TABLE bath_schedule_days, bath_schedules, routine_schedule_weeks, routine_schedules, order_schedule_days, order_schedules, nurse_shift_schedules CASCADE`,
  );
}

export async function closeTestDatabase(db: Database): Promise<void> {
  await closeDatabase(db);
}
