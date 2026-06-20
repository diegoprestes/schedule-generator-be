import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import * as schema from './schema.js';

export const DEFAULT_DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/schedule_dev';

export async function createDatabase(url?: string) {
  const databaseUrl = url ?? process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required');
  }
  const client = postgres(databaseUrl, { max: 1 });
  return drizzle(client, { schema });
}

export async function closeDatabase(db: Database): Promise<void> {
  await db.$client.end();
}

export type Database = Awaited<ReturnType<typeof createDatabase>>;
