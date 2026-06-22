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

describe('baths routes', () => {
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

  describe('POST /schedule/baths', () => {
    it('creates a schedule and returns id, startDate and 12 schedule entries', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/schedule/baths',
        payload: defaultBody,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.data).toMatchObject({
        startDate: defaultBody.startDate,
      });
      expect(body.data.id).toEqual(expect.any(String));
      expect(body.data.schedule).toHaveLength(12);
      expect(body.data.schedule[0]).toEqual({
        date: '2025-01-01',
        firstPair: ['A', 'B'],
        secondPair: ['C', 'D'],
      });
      expect(body.data.schedule[1]).toEqual({
        date: '2025-01-02',
        firstPair: ['A', 'C'],
        secondPair: ['B', 'D'],
      });
      expect(body.data.schedule[2]).toEqual({
        date: '2025-01-04',
        firstPair: ['A', 'D'],
        secondPair: ['B', 'C'],
      });
    });

    it('returns the same shape as GET /schedule/baths/:id', async () => {
      const postResponse = await app.inject({
        method: 'POST',
        url: '/schedule/baths',
        payload: defaultBody,
      });

      const { id } = postResponse.json().data;

      const getResponse = await app.inject({
        method: 'GET',
        url: `/schedule/baths/${id}`,
      });

      expect(getResponse.statusCode).toBe(200);
      expect(getResponse.json()).toEqual(postResponse.json());
    });

    it('returns 500 when participants count is not 4', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/schedule/baths',
        payload: {
          startDate: '2025-01-01',
          daysOff: [],
          participants: ['A', 'B', 'C'],
        },
      });

      expect(response.statusCode).toBe(500);
      expect(response.json().error).toBe('Exactly 4 participants are required');
    });
  });

  describe('GET /schedule/baths', () => {
    it('returns id and startDate for each item ordered by startDate DESC', async () => {
      await app.inject({
        method: 'POST',
        url: '/schedule/baths',
        payload: {
          startDate: '2025-01-01',
          daysOff: [],
          participants: ['A', 'B', 'C', 'D'],
        },
      });

      await app.inject({
        method: 'POST',
        url: '/schedule/baths',
        payload: {
          startDate: '2025-03-15',
          daysOff: [],
          participants: ['E', 'F', 'G', 'H'],
        },
      });

      await app.inject({
        method: 'POST',
        url: '/schedule/baths',
        payload: {
          startDate: '2025-02-10',
          daysOff: [],
          participants: ['I', 'J', 'K', 'L'],
        },
      });

      const response = await app.inject({
        method: 'GET',
        url: '/schedule/baths',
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

  describe('GET /schedule/baths/:id', () => {
    it('returns the full schedule for an existing bath', async () => {
      const postResponse = await app.inject({
        method: 'POST',
        url: '/schedule/baths',
        payload: defaultBody,
      });

      const { id } = postResponse.json().data;

      const response = await app.inject({
        method: 'GET',
        url: `/schedule/baths/${id}`,
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().data).toEqual(postResponse.json().data);
    });

    it('returns 404 when the bath does not exist', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/schedule/baths/non-existent-id',
      });

      expect(response.statusCode).toBe(404);
      expect(response.json()).toEqual({ error: 'Not found' });
    });
  });

  describe('DELETE /schedule/baths/:id', () => {
    it('returns 204 and removes the bath', async () => {
      const postResponse = await app.inject({
        method: 'POST',
        url: '/schedule/baths',
        payload: defaultBody,
      });

      const { id } = postResponse.json().data;

      const deleteResponse = await app.inject({
        method: 'DELETE',
        url: `/schedule/baths/${id}`,
      });

      expect(deleteResponse.statusCode).toBe(204);
      expect(deleteResponse.body).toBe('');

      const getResponse = await app.inject({
        method: 'GET',
        url: `/schedule/baths/${id}`,
      });

      expect(getResponse.statusCode).toBe(404);
      expect(getResponse.json()).toEqual({ error: 'Not found' });
    });

    it('returns 404 when the bath does not exist', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/schedule/baths/non-existent-id',
      });

      expect(response.statusCode).toBe(404);
      expect(response.json()).toEqual({ error: 'Not found' });
    });
  });
});
