import type { FastifyPluginAsync } from 'fastify';

import { ok } from '../../shared/response.js';
import {
  createNurseShiftBodySchema,
  serializeNurseShiftDetail,
  serializeNurseShiftList,
} from './nurseShift.schema.js';
import type { NurseShiftService } from './nurseShift.service.js';

type NurseShiftRoutesOptions = {
  service: NurseShiftService;
};

export const nurseShiftRoutes: FastifyPluginAsync<NurseShiftRoutesOptions> = async (
  fastify,
  opts,
) => {
  const { service } = opts;

  fastify.get('/schedule/nurse-shift', async () => {
    const items = await service.list();
    return ok(serializeNurseShiftList(items));
  });

  fastify.get<{ Params: { id: string } }>('/schedule/nurse-shift/:id', async (request) => {
    const nurseShift = await service.getById(request.params.id);
    return ok(serializeNurseShiftDetail(nurseShift));
  });

  fastify.post('/schedule/nurse-shift', async (request) => {
    const body = createNurseShiftBodySchema.parse(request.body);
    const nurseShift = await service.create(body);
    return ok(serializeNurseShiftDetail(nurseShift));
  });

  fastify.delete<{ Params: { id: string } }>(
    '/schedule/nurse-shift/:id',
    async (request, reply) => {
      await service.delete(request.params.id);
      return reply.status(204).send();
    },
  );
};
