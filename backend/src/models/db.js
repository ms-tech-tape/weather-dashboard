import { orchidORM } from 'orchid-orm/node-postgres';
import { databaseConfig } from '../config/database.js';
import { SavedLocationTable } from './savedLocation.model.js';
import { WeatherLogTable } from './weatherLog.model.js';

/**
 * Singleton Orchid ORM instance connected to PostgreSQL.
 */
export const db = orchidORM(databaseConfig, {
  savedLocation: SavedLocationTable,
  weatherLog: WeatherLogTable,
});
