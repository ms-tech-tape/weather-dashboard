import { useCallback, useEffect, useState } from 'react';
import { orpcClient } from '../services/orpcClient.js';
import { env } from '../config/env.js';
import { useDebounce } from './useDebounce.js';

/**
 * Custom React Hook managing weather fetching, city autocomplete suggestions,
 * and PostgreSQL search-log persistence using `useEffect`.
 */
export function useWeather({ onSearchLogged } = {}) {
  const [target, setTarget] = useState({ type: 'city', city: env.defaultCity });
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  const debouncedQuery = useDebounce(searchQuery, 350);

  // Fetch weather whenever the selected target or manual refresh tick changes
  useEffect(() => {
    let isCancelled = false;

    async function loadWeather() {
      setLoading(true);
      setError('');

      try {
        const result =
          target.type === 'coords'
            ? await orpcClient.weather.getByCoords({
                latitude: target.latitude,
                longitude: target.longitude,
                cityName: target.cityName,
                country: target.country,
                admin1: target.admin1,
                timezone: target.timezone,
              })
            : await orpcClient.weather.getByCity({ city: target.city });

        if (isCancelled) return;
        setWeatherData(result);

        // Log search into PostgreSQL (best-effort so live weather still works if DB is offline)
        try {
          await orpcClient.locations.logSearch({
            cityName: result.location.cityName,
            country: result.location.country || null,
            temperatureC: result.current.temperatureC,
            weatherSummary: result.current.condition,
          });
          onSearchLogged?.();
        } catch {
          // Database logging is optional if Postgres is temporarily disconnected
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err?.message || 'Unable to fetch weather data.');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    loadWeather();

    return () => {
      isCancelled = true;
    };
  }, [target, refreshTick]);

  // Debounced city search autocomplete powered by useEffect
  useEffect(() => {
    let isCancelled = false;
    const trimmed = debouncedQuery.trim();

    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    async function loadSuggestions() {
      try {
        const matches = await orpcClient.weather.searchCities({ query: trimmed });
        if (!isCancelled) {
          setSuggestions(matches);
        }
      } catch {
        if (!isCancelled) {
          setSuggestions([]);
        }
      }
    }

    loadSuggestions();

    return () => {
      isCancelled = true;
    };
  }, [debouncedQuery]);

  const selectCityByName = useCallback((city) => {
    const trimmed = city.trim();
    if (!trimmed) return;
    setSuggestions([]);
    setTarget({ type: 'city', city: trimmed });
  }, []);

  const selectCityByLocation = useCallback((loc) => {
    setSuggestions([]);
    setTarget({
      type: 'coords',
      latitude: loc.latitude,
      longitude: loc.longitude,
      cityName: loc.cityName,
      country: loc.country || '',
      admin1: loc.admin1 || '',
      timezone: loc.timezone || 'auto',
    });
  }, []);

  const refreshWeather = useCallback(() => {
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    weatherData,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    suggestions,
    setSuggestions,
    selectCityByName,
    selectCityByLocation,
    refreshWeather,
  };
}
