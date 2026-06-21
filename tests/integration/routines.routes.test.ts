import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { buildApp, type App } from '../../src/app.js';
import type { Database } from '../../src/db/index.js';
import { closeTestDatabase, createTestDatabase, resetTestDatabase } from '../helpers/test-db.js';

async function createTestApp(db: Database): Promise<App> {
  return buildApp({ db });
}

const defaultBody = {
  startDate: '2025-06-02',
  tasks: ['task1', 'task2'],
  participants: ['A', 'B', 'C', 'D'],
};

describe('routines routes', () => {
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

  describe('POST /schedule/routines', () => {
    it('creates a schedule and returns id, startDate, tasks and 4 schedule entries', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/schedule/routines',
        payload: defaultBody,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.data).toMatchObject({
        startDate: defaultBody.startDate,
        tasks: defaultBody.tasks,
      });
      expect(body.data.id).toEqual(expect.any(String));
      expect(body.data.schedule).toHaveLength(4);
      expect(body.data.schedule[0]).toEqual({
        date: '2025-06-02',
        participants: ['A', 'B', 'C', 'D'],
      });
      expect(body.data.schedule[1]).toEqual({
        date: '2025-06-09',
        participants: ['B', 'C', 'D', 'A'],
      });
    });

    it('returns the same shape as GET /schedule/routines/:id', async () => {
      const postResponse = await app.inject({
        method: 'POST',
        url: '/schedule/routines',
        payload: defaultBody,
      });

      const { id } = postResponse.json().data;

      const getResponse = await app.inject({
        method: 'GET',
        url: `/schedule/routines/${id}`,
      });

      expect(getResponse.statusCode).toBe(200);
      expect(getResponse.json()).toEqual(postResponse.json());
    });

    it('returns 500 when startDate is not a Monday', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/schedule/routines',
        payload: {
          ...defaultBody,
          startDate: '2025-06-03',
        },
      });

      expect(response.statusCode).toBe(500);
      expect(response.json()).toEqual({ error: 'startDate must be a Monday' });
    });

    it('returns 500 when tasks count exceeds participants count', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/schedule/routines',
        payload: {
          startDate: '2025-06-02',
          tasks: ['t1', 't2', 't3'],
          participants: ['A', 'B'],
        },
      });

      expect(response.statusCode).toBe(500);
      expect(response.json()).toEqual({ error: 'Tasks count must not exceed participants count' });
    });
  });

  describe('GET /schedule/routines', () => {
    it('returns id and startDate for each item ordered by startDate DESC', async () => {
      await app.inject({
        method: 'POST',
        url: '/schedule/routines',
        payload: {
          startDate: '2025-06-02',
          tasks: [],
          participants: ['A'],
        },
      });

      await app.inject({
        method: 'POST',
        url: '/schedule/routines',
        payload: {
          startDate: '2025-07-07',
          tasks: [],
          participants: ['B'],
        },
      });

      await app.inject({
        method: 'POST',
        url: '/schedule/routines',
        payload: {
          startDate: '2025-06-16',
          tasks: [],
          participants: ['C'],
        },
      });

      const response = await app.inject({
        method: 'GET',
        url: '/schedule/routines',
      });

      expect(response.statusCode).toBe(200);

      const { data } = response.json();
      expect(data).toHaveLength(3);
      expect(data.map((item: { startDate: string }) => item.startDate)).toEqual([
        '2025-07-07',
        '2025-06-16',
        '2025-06-02',
      ]);
      for (const item of data) {
        expect(item).toEqual({
          id: expect.any(String),
          startDate: expect.any(String),
        });
        expect(item).not.toHaveProperty('schedule');
        expect(item).not.toHaveProperty('tasks');
      }
    });
  });

  describe('GET /schedule/routines/:id', () => {
    it('returns the full schedule for an existing routine', async () => {
      const postResponse = await app.inject({
        method: 'POST',
        url: '/schedule/routines',
        payload: defaultBody,
      });

      const { id } = postResponse.json().data;

      const response = await app.inject({
        method: 'GET',
        url: `/schedule/routines/${id}`,
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().data).toEqual(postResponse.json().data);
    });

    it('returns 404 when the routine does not exist', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/schedule/routines/non-existent-id',
      });

      expect(response.statusCode).toBe(404);
      expect(response.json()).toEqual({ error: 'Not found' });
    });
  });

  describe('DELETE /schedule/routines/:id', () => {
    it('returns 204 and removes the routine', async () => {
      const postResponse = await app.inject({
        method: 'POST',
        url: '/schedule/routines',
        payload: defaultBody,
      });

      const { id } = postResponse.json().data;

      const deleteResponse = await app.inject({
        method: 'DELETE',
        url: `/schedule/routines/${id}`,
      });

      expect(deleteResponse.statusCode).toBe(204);
      expect(deleteResponse.body).toBe('');

      const getResponse = await app.inject({
        method: 'GET',
        url: `/schedule/routines/${id}`,
      });

      expect(getResponse.statusCode).toBe(404);
      expect(getResponse.json()).toEqual({ error: 'Not found' });
    });

    it('returns 404 when the routine does not exist', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/schedule/routines/non-existent-id',
      });

      expect(response.statusCode).toBe(404);
      expect(response.json()).toEqual({ error: 'Not found' });
    });
  });
});
