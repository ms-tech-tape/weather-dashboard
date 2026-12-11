import { fileURLToPath } from 'node:url';
import { db } from './db.js';

const DEFAULT_LOCATIONS = [
  {
    cityName: 'London',
    country: 'United Kingdom',
    admin1: 'England',
    latitude: 51.5085,
    longitude: -0.1257,
    timezone: 'Europe/London',
    isFavorite: true,
  },
  {
    cityName: 'Tokyo',
    country: 'Japan',
    admin1: 'Tokyo',
    latitude: 35.6895,
    longitude: 139.6917,
    timezone: 'Asia/Tokyo',
    isFavorite: false,
  },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function ensureTablesExist() {
  await db.$query`
    CREATE TABLE IF NOT EXISTS saved_locations (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      city_name TEXT NOT NULL,
      country TEXT,
      admin1 TEXT,
      latitude DOUBLE PRECISION NOT NULL,
      longitude DOUBLE PRECISION NOT NULL,
      timezone TEXT NOT NULL DEFAULT 'auto',
      is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  await db.$query`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_saved_locations_unique_city
    ON saved_locations (LOWER(city_name), COALESCE(LOWER(country), ''));
  `;

  await db.$query`
    CREATE TABLE IF NOT EXISTS weather_search_logs (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      city_name TEXT NOT NULL,
      country TEXT,
      temperature_c DOUBLE PRECISION,
      weather_summary TEXT,
      searched_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;
}

async function seedDefaultLocations() {
  const existing = await db.savedLocation.count();
  if (existing > 0) {
    return;
  }

  for (const location of DEFAULT_LOCATIONS) {
    await db.savedLocation.create(location);
  }
}

/**
 * Ensures PostgreSQL tables exist and seeds initial sample locations when empty.
 * Retries transient connection errors so container startup ordering is resilient.
 */
export async function initDb({ retries = 5, retryDelayMs = 2000 } = {}) {
  let lastError;

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await ensureTablesExist();
      await seedDefaultLocations();
      console.log('[Database] PostgreSQL tables verified via Orchid ORM.');
      return;
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        console.warn(
          `[Database] Connection attempt ${attempt}/${retries} failed (${error.message}). Retrying in ${retryDelayMs}ms...`
        );
        await sleep(retryDelayMs);
      }
    }
  }

  throw lastError;
}

const isDirectExecution = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectExecution) {
  initDb()
    .then(async () => {
      await db.$close();
      process.exit(0);
    })
    .catch(async (error) => {
      console.error('[Database] Initialization failed:', error);
      await db.$close();
      process.exit(1);
    });
}
