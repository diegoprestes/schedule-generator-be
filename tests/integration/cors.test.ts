import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { buildApp, type App } from '../../src/app.js';
import { createDatabase } from '../../src/db/index.js';
import { migrate } from '../../src/db/migrate.js';

const allowedOrigin = 'http://localhost:5173';

async function createTestApp(corsOrigin?: string): Promise<App> {
  const db = createDatabase(':memory:');
  migrate(db);
  return buildApp({ db, corsOrigin });
}

describe('CORS', () => {
  let app: App;

  beforeEach(async () => {
    app = await createTestApp(allowedOrigin);
    await app.ready();
  });

  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });

  it('responds to OPTIONS preflight with access-control-allow-origin', async () => {
    const response = await app.inject({
      method: 'OPTIONS',
      url: '/schedule/orders',
      headers: {
        origin: allowedOrigin,
        'access-control-request-method': 'GET',
      },
    });

    expect(response.statusCode).toBe(204);
    expect(response.headers['access-control-allow-origin']).toBe(allowedOrigin);
  });

  it('includes CORS headers on GET requests with allowed origin', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/schedule/orders',
      headers: {
        origin: allowedOrigin,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBe(allowedOrigin);
  });

  it('does not include access-control-allow-origin for disallowed origins', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/schedule/orders',
      headers: {
        origin: 'http://evil.example.com',
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });
});
