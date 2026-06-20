import { createDatabase, closeDatabase } from '../src/db/index.js';
import { migrate } from '../src/db/migrate.js';
import { TEST_DATABASE_URL } from './helpers/test-db.js';

export async function setup(): Promise<void> {
  const db = await createDatabase(TEST_DATABASE_URL);
  await migrate(db);
  await closeDatabase(db);
}
