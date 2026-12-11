import cors from '@fastify/cors';
import Fastify from 'fastify';
import { ZodError } from 'zod';

import { createDatabase, type Database } from './db/index.js';
import { bathsRoutes } from './modules/baths/baths.routes.js';
import { createBathsRepository } from './modules/baths/baths.repository.js';
import { createBathsService } from './modules/baths/baths.service.js';
import { ordersRoutes } from './modules/orders/orders.routes.js';
import { createOrdersRepository } from './modules/orders/orders.repository.js';
import { createOrdersService } from './modules/orders/orders.service.js';
import { routinesRoutes } from './modules/routines/routines.routes.js';
import { createRoutinesRepository } from './modules/routines/routines.repository.js';
import { createRoutinesService } from './modules/routines/routines.service.js';
import { nurseShiftRoutes } from './modules/nurseShift/nurseShift.routes.js';
import { createNurseShiftRepository } from './modules/nurseShift/nurseShift.repository.js';
import { createNurseShiftService } from './modules/nurseShift/nurseShift.service.js';
import { parseCorsOrigin } from './shared/cors.js';
import { NotFoundError } from './shared/errors.js';
import { fail } from './shared/response.js';

export type BuildAppOptions = {
  db?: Database;
  corsOrigin?: string;
};

export async function buildApp(options: BuildAppOptions = {}) {
  const app = Fastify({ logger: false });

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof NotFoundError) {
      return reply.status(404).send(fail('Not found'));
    }

    if (error instanceof ZodError) {
      return reply.status(500).send(fail(error.issues[0]?.message ?? error.message));
    }

    const message = error instanceof Error ? error.message : 'Internal server error';
    return reply.status(500).send(fail(message));
  });

  await app.register(cors, {
    origin: parseCorsOrigin(options.corsOrigin ?? process.env.CORS_ORIGIN),
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  });

  app.get('/health', async () => ({ status: 'ok' }));

  const db = options.db ?? (await createDatabase());
  const ordersRepository = createOrdersRepository(db);
  const ordersService = createOrdersService(ordersRepository);
  const routinesRepository = createRoutinesRepository(db);
  const routinesService = createRoutinesService(routinesRepository);
  const bathsRepository = createBathsRepository(db);
  const bathsService = createBathsService(bathsRepository);
  const nurseShiftRepository = createNurseShiftRepository(db);
  const nurseShiftService = createNurseShiftService(nurseShiftRepository);

  await app.register(ordersRoutes, { service: ordersService });
  await app.register(routinesRoutes, { service: routinesService });
  await app.register(bathsRoutes, { service: bathsService });
  await app.register(nurseShiftRoutes, { service: nurseShiftService });

  return app;
}

export type App = Awaited<ReturnType<typeof buildApp>>;
