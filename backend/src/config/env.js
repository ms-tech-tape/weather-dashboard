import dotenv from 'dotenv';

dotenv.config();

const DEFAULT_DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/weather_dashboard';

/**
 * Centralized backend environment configuration.
 * Defaults allow running locally or inside Docker without manual setup hurdles.
 */
export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  databaseUrl: process.env.DATABASE_URL || DEFAULT_DATABASE_URL,
  corsOrigin: process.env.CORS_ORIGIN || '*',
  defaultCity: process.env.DEFAULT_CITY || 'London',
};
