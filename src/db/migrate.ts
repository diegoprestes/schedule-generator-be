import { join } from 'node:path';

import { migrate as drizzleMigrate } from 'drizzle-orm/better-sqlite3/migrator';

import type { Database } from './index.js';

const MIGRATIONS_FOLDER = join(process.cwd(), 'src/db/migrations');

export function migrate(db: Database): void {
  drizzleMigrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
}
