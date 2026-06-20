import type { FastifyPluginAsync } from 'fastify';

import { ok } from '../../shared/response.js';
import {
  createOrderBodySchema,
  serializeOrderDetail,
  serializeOrderList,
} from './orders.schema.js';
import type { OrdersService } from './orders.service.js';

type OrdersRoutesOptions = {
  service: OrdersService;
};

export const ordersRoutes: FastifyPluginAsync<OrdersRoutesOptions> = async (fastify, opts) => {
  const { service } = opts;

  fastify.get('/schedule/orders', async () => {
    const items = await service.list();
    return ok(serializeOrderList(items));
  });

  fastify.get<{ Params: { id: string } }>('/schedule/orders/:id', async (request) => {
    const order = await service.getById(request.params.id);
    return ok(serializeOrderDetail(order));
  });

  fastify.post('/schedule/orders', async (request) => {
    const body = createOrderBodySchema.parse(request.body);
    const order = await service.create(body);
    return ok(serializeOrderDetail(order));
  });

  fastify.delete<{ Params: { id: string } }>('/schedule/orders/:id', async (request, reply) => {
    await service.delete(request.params.id);
    return reply.status(204).send();
  });
};
