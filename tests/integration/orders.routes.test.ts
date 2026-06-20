import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { buildApp, type App } from '../../src/app.js';
import type { Database } from '../../src/db/index.js';
import { closeTestDatabase, createTestDatabase, resetTestDatabase } from '../helpers/test-db.js';

async function createTestApp(db: Database): Promise<App> {
  return buildApp({ db });
}

const defaultBody = {
  startDate: '2025-01-01',
  daysOff: ['2025-01-03'],
  participants: ['A', 'B', 'C', 'D'],
};

describe('orders routes', () => {
  let db: Database;
  let app: App;

  beforeAll(async () => {
    db = await createTestDatabase();
  });

  beforeEach(async () => {
    await resetTestDatabase(db);
    app = await createTestApp(db);
    await app.ready();
  });

  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });

  afterAll(async () => {
    if (db) {
      await closeTestDatabase(db);
    }
  });

  describe('POST /schedule/orders', () => {
    it('creates a schedule and returns id, startDate and 20 schedule entries', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/schedule/orders',
        payload: defaultBody,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.data).toMatchObject({
        startDate: defaultBody.startDate,
      });
      expect(body.data.id).toEqual(expect.any(String));
      expect(body.data.schedule).toHaveLength(20);
      expect(body.data.schedule[0]).toEqual({
        date: '2025-01-01',
        dayOff: false,
        participants: ['A', 'B', 'C', 'D'],
      });
      expect(body.data.schedule[2]).toEqual({
        date: '2025-01-03',
        dayOff: true,
        participants: [],
      });
    });

    it('returns the same shape as GET /schedule/orders/:id', async () => {
      const postResponse = await app.inject({
        method: 'POST',
        url: '/schedule/orders',
        payload: defaultBody,
      });

      const { id } = postResponse.json().data;

      const getResponse = await app.inject({
        method: 'GET',
        url: `/schedule/orders/${id}`,
      });

      expect(getResponse.statusCode).toBe(200);
      expect(getResponse.json()).toEqual(postResponse.json());
    });
  });

  describe('GET /schedule/orders', () => {
    it('returns id and startDate for each item ordered by startDate DESC', async () => {
      await app.inject({
        method: 'POST',
        url: '/schedule/orders',
        payload: {
          startDate: '2025-01-01',
          daysOff: [],
          participants: ['A'],
        },
      });

      await app.inject({
        method: 'POST',
        url: '/schedule/orders',
        payload: {
          startDate: '2025-03-15',
          daysOff: [],
          participants: ['B'],
        },
      });

      await app.inject({
        method: 'POST',
        url: '/schedule/orders',
        payload: {
          startDate: '2025-02-10',
          daysOff: [],
          participants: ['C'],
        },
      });

      const response = await app.inject({
        method: 'GET',
        url: '/schedule/orders',
      });

      expect(response.statusCode).toBe(200);

      const { data } = response.json();
      expect(data).toHaveLength(3);
      expect(data.map((item: { startDate: string }) => item.startDate)).toEqual([
        '2025-03-15',
        '2025-02-10',
        '2025-01-01',
      ]);
      for (const item of data) {
        expect(item).toEqual({
          id: expect.any(String),
          startDate: expect.any(String),
        });
        expect(item).not.toHaveProperty('schedule');
      }
    });
  });

  describe('GET /schedule/orders/:id', () => {
    it('returns the full schedule for an existing order', async () => {
      const postResponse = await app.inject({
        method: 'POST',
        url: '/schedule/orders',
        payload: defaultBody,
      });

      const { id } = postResponse.json().data;

      const response = await app.inject({
        method: 'GET',
        url: `/schedule/orders/${id}`,
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().data).toEqual(postResponse.json().data);
    });

    it('returns 404 when the order does not exist', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/schedule/orders/non-existent-id',
      });

      expect(response.statusCode).toBe(404);
      expect(response.json()).toEqual({ error: 'Not found' });
    });
  });

  describe('DELETE /schedule/orders/:id', () => {
    it('returns 204 and removes the order', async () => {
      const postResponse = await app.inject({
        method: 'POST',
        url: '/schedule/orders',
        payload: defaultBody,
      });

      const { id } = postResponse.json().data;

      const deleteResponse = await app.inject({
        method: 'DELETE',
        url: `/schedule/orders/${id}`,
      });

      expect(deleteResponse.statusCode).toBe(204);
      expect(deleteResponse.body).toBe('');

      const getResponse = await app.inject({
        method: 'GET',
        url: `/schedule/orders/${id}`,
      });

      expect(getResponse.statusCode).toBe(404);
      expect(getResponse.json()).toEqual({ error: 'Not found' });
    });

    it('returns 404 when the order does not exist', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/schedule/orders/non-existent-id',
      });

      expect(response.statusCode).toBe(404);
      expect(response.json()).toEqual({ error: 'Not found' });
    });
  });
});
