import Fastify from 'fastify';
import { ZodError } from 'zod';

import { createDatabase, type Database } from './db/index.js';
import { ordersRoutes } from './modules/orders/orders.routes.js';
import { createOrdersRepository } from './modules/orders/orders.repository.js';
import { createOrdersService } from './modules/orders/orders.service.js';
import { NotFoundError } from './shared/errors.js';
import { fail } from './shared/response.js';

export type BuildAppOptions = {
  db?: Database;
};

export function buildApp(options: BuildAppOptions = {}) {
  const app = Fastify({ logger: false });

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof NotFoundError) {
      return reply.status(404).send(fail('Not found'));
    }

    if (error instanceof ZodError) {
      return reply.status(500).send(fail(error.errors[0]?.message ?? error.message));
    }

    const message = error instanceof Error ? error.message : 'Internal server error';
    return reply.status(500).send(fail(message));
  });

  const db = options.db ?? createDatabase();
  const repository = createOrdersRepository(db);
  const service = createOrdersService(repository);

  app.register(ordersRoutes, { service });

  return app;
}

export type App = ReturnType<typeof buildApp>;
