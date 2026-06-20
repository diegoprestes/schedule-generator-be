import { join } from 'node:path';

import { migrate as drizzleMigrate } from 'drizzle-orm/postgres-js/migrator';

import type { Database } from './index.js';

const MIGRATIONS_FOLDER = join(process.cwd(), 'src/db/migrations');

export async function migrate(db: Database): Promise<void> {
  await drizzleMigrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
}
