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

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
