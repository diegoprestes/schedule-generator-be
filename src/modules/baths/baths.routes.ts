import type { FastifyPluginAsync } from 'fastify';

import { ok } from '../../shared/response.js';
import { createBathBodySchema, serializeBathDetail, serializeBathList } from './baths.schema.js';
import type { BathsService } from './baths.service.js';

type BathsRoutesOptions = {
  service: BathsService;
};

export const bathsRoutes: FastifyPluginAsync<BathsRoutesOptions> = async (fastify, opts) => {
  const { service } = opts;

  fastify.get('/schedule/baths', async () => {
    const items = await service.list();
    return ok(serializeBathList(items));
  });

  fastify.get<{ Params: { id: string } }>('/schedule/baths/:id', async (request) => {
    const bath = await service.getById(request.params.id);
    return ok(serializeBathDetail(bath));
  });

  fastify.post('/schedule/baths', async (request) => {
    const body = createBathBodySchema.parse(request.body);
    const bath = await service.create(body);
    return ok(serializeBathDetail(bath));
  });

  fastify.delete<{ Params: { id: string } }>('/schedule/baths/:id', async (request, reply) => {
    await service.delete(request.params.id);
    return reply.status(204).send();
  });
};
