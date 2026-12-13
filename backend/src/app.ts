import Fastify from 'fastify';
import cors from '@fastify/cors';
import { sql } from 'drizzle-orm';
import { env } from './config/env';
import { db } from './db/client';
import { registerErrorHandler } from './http/error-handler';
import { categoriesRoute } from './http/routes/categories.route';
import { listingsRoute } from './http/routes/listings.route';
import { goRoute } from './http/routes/go.route';

export function buildApp() {
  const app = Fastify({
    logger: env.NODE_ENV !== 'test',
  });

  // По контракту фронт ходит через proxy (same origin) — CORS не нужен.
  // Включаем только если явно задан CORS_ORIGIN.
  if (env.CORS_ORIGIN) {
    app.register(cors, { origin: env.CORS_ORIGIN.split(',').map((s) => s.trim()) });
  }

  registerErrorHandler(app);

  // Служебный эндпоинт вне контракта, нужен для Docker и деплоя.
  app.get('/health', async (_request, reply) => {
    try {
      await db.execute(sql`select 1`);
      return { status: 'ok', db: 'ok' };
    } catch {
      return reply.status(503).send({ status: 'degraded', db: 'unavailable' });
    }
  });

  app.register(categoriesRoute);
  app.register(listingsRoute);
  app.register(goRoute);

  return app;
}