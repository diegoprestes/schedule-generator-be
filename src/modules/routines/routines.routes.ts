import type { FastifyPluginAsync } from 'fastify';

import { ok } from '../../shared/response.js';
import {
  createRoutineBodySchema,
  serializeRoutineDetail,
  serializeRoutineList,
} from './routines.schema.js';
import type { RoutinesService } from './routines.service.js';

type RoutinesRoutesOptions = {
  service: RoutinesService;
};

export const routinesRoutes: FastifyPluginAsync<RoutinesRoutesOptions> = async (fastify, opts) => {
  const { service } = opts;

  fastify.get('/schedule/routines', async () => {
    const items = await service.list();
    return ok(serializeRoutineList(items));
  });

  fastify.get<{ Params: { id: string } }>('/schedule/routines/:id', async (request) => {
    const routine = await service.getById(request.params.id);
    return ok(serializeRoutineDetail(routine));
  });

  fastify.post('/schedule/routines', async (request) => {
    const body = createRoutineBodySchema.parse(request.body);
    const routine = await service.create(body);
    return ok(serializeRoutineDetail(routine));
  });

  fastify.delete<{ Params: { id: string } }>('/schedule/routines/:id', async (request, reply) => {
    await service.delete(request.params.id);
    return reply.status(204).send();
  });
};
