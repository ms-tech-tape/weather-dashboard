import {
  deleteSavedLocation,
  listRecentSearchLogs,
  listSavedLocations,
  recordSearchLog,
  saveLocation,
  toggleFavoriteLocation,
} from '../services/location.service.js';

export async function listLocationsController() {
  return listSavedLocations();
}

export async function saveLocationController({ input }) {
  return saveLocation(input);
}

export async function toggleFavoriteController({ input }) {
  return toggleFavoriteLocation(input.id);
}

export async function deleteLocationController({ input }) {
  return deleteSavedLocation(input.id);
}

export async function recordSearchLogController({ input }) {
  return recordSearchLog(input);
}

export async function listRecentSearchLogsController({ input }) {
  return listRecentSearchLogs(input?.limit ?? 8);
}
