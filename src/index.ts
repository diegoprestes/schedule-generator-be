import { createDatabase } from './db/index.js';
import { migrate } from './db/migrate.js';

export function main(): void {
  const db = createDatabase();
  migrate(db);
  console.log('Database migrated successfully');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
