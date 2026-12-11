import { env } from './env.js';

/**
 * PostgreSQL connection configuration consumed by Orchid ORM (`node-postgres`).
 */
export const databaseConfig = {
  databaseURL: env.databaseUrl,
  log: env.nodeEnv === 'development',
  max: Number(process.env.DB_POOL_MAX) || 10,
  ...(process.env.DATABASE_SSL === 'true' ? { ssl: { rejectUnauthorized: false } } : {}),
};
