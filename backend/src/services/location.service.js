import { ORPCError } from '@orpc/server';
import { db } from '../models/db.js';
import { sql } from '../models/baseTable.js';

/**
 * Lists all saved locations ordered by favorite status first, then newest.
 */
export async function listSavedLocations() {
  return db.savedLocation.selectAll().order({
    isFavorite: 'DESC',
    createdAt: 'DESC',
  });
}

/**
 * Saves a city to PostgreSQL (or returns the existing record if already saved).
 */
export async function saveLocation(payload) {
  const normalizedCountry = (payload.country || '').trim();

  const existing = await db.savedLocation
    .selectAll()
    .where(
      sql`LOWER("city_name") = LOWER(${payload.cityName.trim()}) AND COALESCE(LOWER("country"), '') = LOWER(${normalizedCountry})`
    )
    .takeOptional();

  if (existing) {
    return existing;
  }

  return db.savedLocation.create({
    cityName: payload.cityName.trim(),
    country: normalizedCountry || null,
    admin1: payload.admin1?.trim() || null,
    latitude: payload.latitude,
    longitude: payload.longitude,
    timezone: payload.timezone || 'auto',
    isFavorite: Boolean(payload.isFavorite),
  });
}

/**
 * Toggles the favorite flag on a saved location by ID.
 */
export async function toggleFavoriteLocation(id) {
  const existing = await db.savedLocation.findOptional(id);
  if (!existing) {
    throw new ORPCError('NOT_FOUND', {
      message: `Saved location #${id} was not found.`,
    });
  }

  return db.savedLocation
    .selectAll()
    .find(id)
    .update({ isFavorite: !existing.isFavorite });
}

/**
 * Removes a saved location by ID.
 */
export async function deleteSavedLocation(id) {
  const deletedCount = await db.savedLocation.find(id).delete();
  if (deletedCount === 0) {
    throw new ORPCError('NOT_FOUND', {
      message: `Saved location #${id} was not found.`,
    });
  }

  return { deleted: true, id };
}

/**
 * Persists a search event into `weather_search_logs` and returns the created entry.
 */
export async function recordSearchLog(payload) {
  return db.weatherLog.create({
    cityName: payload.cityName.trim(),
    country: payload.country?.trim() || null,
    temperatureC: payload.temperatureC ?? null,
    weatherSummary: payload.weatherSummary || null,
  });
}

/**
 * Lists the most recent weather searches stored in PostgreSQL.
 */
export async function listRecentSearchLogs(limit = 8) {
  return db.weatherLog
    .selectAll()
    .order({ searchedAt: 'DESC' })
    .limit(limit);
}
