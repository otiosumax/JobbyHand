import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { env } from '../config/env';
import * as schema from './schema';

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: env.DB_POOL_MAX,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  statement_timeout: 10_000,
});

// Ошибка простаивающего соединения не должна ронять процесс.
pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error', err);
});

export const db = drizzle(pool, { schema });