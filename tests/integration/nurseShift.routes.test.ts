import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { buildApp, type App } from '../../src/app.js';
import type { Database } from '../../src/db/index.js';
import { closeTestDatabase, createTestDatabase, resetTestDatabase } from '../helpers/test-db.js';

async function createTestApp(db: Database): Promise<App> {
  return buildApp({ db });
}

const defaultBody = {
  startDate: '2025-01-01',
  assignments: [
    { name: 'Ana', shiftTime: '08:00' },
    { name: 'Bruno', shiftTime: '16:00' },
  ],
};

describe('nurseShift routes', () => {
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

  describe('POST /schedule/nurse-shift', () => {
    it('creates a schedule and returns id, startDate and 15 worked days', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/schedule/nurse-shift',
        payload: defaultBody,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.data).toMatchObject({
        startDate: defaultBody.startDate,
      });
      expect(body.data.id).toEqual(expect.any(String));
      expect(body.data.days).toHaveLength(15);

      expect(body.data.days[0]).toEqual({
        date: '2025-01-01',
        people: defaultBody.assignments,
      });
      expect(body.data.days[1]).toEqual({
        date: '2025-01-03',
        people: [
          { name: 'Bruno', shiftTime: '08:00' },
          { name: 'Ana', shiftTime: '16:00' },
        ],
      });
      expect(body.data.days[14]).toEqual({
        date: '2025-01-29',
        people: defaultBody.assignments,
      });
    });

    it('returns the same shape as GET /schedule/nurse-shift/:id', async () => {
      const postResponse = await app.inject({
        method: 'POST',
        url: '/schedule/nurse-shift',
        payload: defaultBody,
      });

      const { id } = postResponse.json().data;

      const getResponse = await app.inject({
        method: 'GET',
        url: `/schedule/nurse-shift/${id}`,
      });

      expect(getResponse.statusCode).toBe(200);
      expect(getResponse.json()).toEqual(postResponse.json());
    });

    it('returns 500 when assignment names are duplicated', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/schedule/nurse-shift',
        payload: {
          startDate: '2025-01-01',
          assignments: [
            { name: 'Ana', shiftTime: '08:00' },
            { name: 'Ana', shiftTime: '16:00' },
          ],
        },
      });

      expect(response.statusCode).toBe(500);
      expect(response.json()).toEqual({ error: 'Names must be unique' });
    });
  });

  describe('GET /schedule/nurse-shift', () => {
    it('returns id and startDate for each item ordered by startDate DESC', async () => {
      await app.inject({
        method: 'POST',
        url: '/schedule/nurse-shift',
        payload: {
          startDate: '2025-01-01',
          assignments: [{ name: 'A', shiftTime: '08:00' }],
        },
      });

      await app.inject({
        method: 'POST',
        url: '/schedule/nurse-shift',
        payload: {
          startDate: '2025-03-15',
          assignments: [{ name: 'B', shiftTime: '08:00' }],
        },
      });

      await app.inject({
        method: 'POST',
        url: '/schedule/nurse-shift',
        payload: {
          startDate: '2025-02-10',
          assignments: [{ name: 'C', shiftTime: '08:00' }],
        },
      });

      const response = await app.inject({
        method: 'GET',
        url: '/schedule/nurse-shift',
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
        expect(item).not.toHaveProperty('days');
      }
    });
  });

  describe('GET /schedule/nurse-shift/:id', () => {
    it('returns the full detail for an existing nurse shift schedule', async () => {
      const postResponse = await app.inject({
        method: 'POST',
        url: '/schedule/nurse-shift',
        payload: defaultBody,
      });

      const { id } = postResponse.json().data;

      const response = await app.inject({
        method: 'GET',
        url: `/schedule/nurse-shift/${id}`,
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().data).toEqual(postResponse.json().data);
    });

    it('returns 404 when the nurse shift schedule does not exist', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/schedule/nurse-shift/non-existent-id',
      });

      expect(response.statusCode).toBe(404);
      expect(response.json()).toEqual({ error: 'Not found' });
    });
  });

  describe('DELETE /schedule/nurse-shift/:id', () => {
    it('returns 204 and removes the nurse shift schedule', async () => {
      const postResponse = await app.inject({
        method: 'POST',
        url: '/schedule/nurse-shift',
        payload: defaultBody,
      });

      const { id } = postResponse.json().data;

      const deleteResponse = await app.inject({
        method: 'DELETE',
        url: `/schedule/nurse-shift/${id}`,
      });

      expect(deleteResponse.statusCode).toBe(204);
      expect(deleteResponse.body).toBe('');

      const getResponse = await app.inject({
        method: 'GET',
        url: `/schedule/nurse-shift/${id}`,
      });

      expect(getResponse.statusCode).toBe(404);
      expect(getResponse.json()).toEqual({ error: 'Not found' });
    });

    it('returns 404 when the nurse shift schedule does not exist', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/schedule/nurse-shift/non-existent-id',
      });

      expect(response.statusCode).toBe(404);
      expect(response.json()).toEqual({ error: 'Not found' });
    });
  });
});
