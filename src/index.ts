import { pathToFileURL } from 'node:url';

import { buildApp } from './app.js';
import { createDatabase } from './db/index.js';
import { migrate } from './db/migrate.js';

const DEFAULT_PORT = 3000;

export async function main(): Promise<void> {
  const port = Number(process.env.PORT) || DEFAULT_PORT;

  console.log('[schedule-generator-be] Starting...');
  console.log(`[schedule-generator-be] NODE_ENV=${process.env.NODE_ENV ?? 'undefined'}`);
  console.log(`[schedule-generator-be] PORT=${port}`);
  console.log(`[schedule-generator-be] DATABASE_URL set=${Boolean(process.env.DATABASE_URL)}`);

  if (!process.env.DATABASE_URL) {
    throw new Error(
      'DATABASE_URL is not set. Copy .env.example to .env for local development, or set DATABASE_URL in your environment.',
    );
  }

  const db = await createDatabase();
  console.log('[schedule-generator-be] Database connected');

  await migrate(db);
  console.log('[schedule-generator-be] Migrations applied');

  const app = await buildApp({ db });
  await app.listen({ port, host: '0.0.0.0' });

  console.log(`[schedule-generator-be] Listening on 0.0.0.0:${port}`);
}

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  main().catch((error) => {
    console.error('[schedule-generator-be] Failed to start:', error);
    process.exit(1);
  });
}
