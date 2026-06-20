import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildApp } from './app.js';
import { createDatabase } from './db/index.js';
import { migrate } from './db/migrate.js';

const DEFAULT_PORT = 3000;

export async function main(): Promise<void> {
  const db = await createDatabase();
  await migrate(db);

  const app = await buildApp({ db });
  const port = Number(process.env.PORT) || DEFAULT_PORT;

  await app.listen({ port, host: '0.0.0.0' });
}

function isMainModule(): boolean {
  const entry = process.argv[1];
  if (!entry) {
    return false;
  }
  return fileURLToPath(import.meta.url) === resolve(entry);
}

if (isMainModule()) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
