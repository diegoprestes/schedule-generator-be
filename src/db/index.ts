import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';

import * as schema from './schema.js';

export const DEFAULT_DB_PATH = './data/schedule.db';

export function createDatabase(dbPath: string = DEFAULT_DB_PATH) {
  mkdirSync(dirname(dbPath), { recursive: true });
  const sqlite = new Database(dbPath);
  return drizzle(sqlite, { schema });
}

export type Database = ReturnType<typeof createDatabase>;
