import { useCallback, useEffect, useState } from 'react';
import { orpcClient } from '../services/orpcClient.js';

/**
 * Custom React Hook managing saved locations and recent search logs in PostgreSQL
 * via Orchid ORM + oRPC, initialized via `useEffect`.
 */
export function useSavedLocations() {
  const [locations, setLocations] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [dbAvailable, setDbAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');

  const fetchLocations = useCallback(async () => {
    try {
      const [savedList, logsList] = await Promise.all([
        orpcClient.locations.list(),
        orpcClient.locations.recentLogs({ limit: 8 }),
      ]);
      setLocations(savedList);
      setRecentLogs(logsList);
      setDbAvailable(true);
      setActionError('');
    } catch {
      setDbAvailable(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  const refreshLogs = useCallback(async () => {
    try {
      const logsList = await orpcClient.locations.recentLogs({ limit: 8 });
      setRecentLogs(logsList);
      setDbAvailable(true);
    } catch {
      setDbAvailable(false);
    }
  }, []);

  const saveLocation = useCallback(
    async (location) => {
      setActionError('');
      try {
        const saved = await orpcClient.locations.save({
          cityName: location.cityName,
          country: location.country || null,
          admin1: location.admin1 || null,
          latitude: location.latitude,
          longitude: location.longitude,
          timezone: location.timezone || 'auto',
          isFavorite: false,
        });
        await fetchLocations();
        return saved;
      } catch (err) {
        setActionError(err?.message || 'Could not save location to PostgreSQL.');
        return null;
      }
    },
    [fetchLocations]
  );

  const toggleFavorite = useCallback(
    async (id) => {
      setActionError('');
      try {
        await orpcClient.locations.toggleFavorite({ id });
        await fetchLocations();
      } catch (err) {
        setActionError(err?.message || 'Could not update favorite status.');
      }
    },
    [fetchLocations]
  );

  const removeLocation = useCallback(
    async (id) => {
      setActionError('');
      try {
        await orpcClient.locations.remove({ id });
        await fetchLocations();
      } catch (err) {
        setActionError(err?.message || 'Could not remove location.');
      }
    },
    [fetchLocations]
  );

  return {
    locations,
    recentLogs,
    dbAvailable,
    loading,
    actionError,
    saveLocation,
    toggleFavorite,
    removeLocation,
    refreshLogs,
  };
}
