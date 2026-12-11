import { ORPCError } from '@orpc/server';
import { API_ENDPOINTS } from '../config/apiEndpoints.js';

const WMO_WEATHER_DESCRIPTIONS = {
  0: { label: 'Clear sky', icon: 'sun' },
  1: { label: 'Mainly clear', icon: 'sun-cloud' },
  2: { label: 'Partly cloudy', icon: 'partly-cloudy' },
  3: { label: 'Overcast', icon: 'cloud' },
  45: { label: 'Foggy', icon: 'fog' },
  48: { label: 'Depositing rime fog', icon: 'fog' },
  51: { label: 'Light drizzle', icon: 'drizzle' },
  53: { label: 'Moderate drizzle', icon: 'drizzle' },
  55: { label: 'Dense drizzle', icon: 'drizzle' },
  56: { label: 'Freezing drizzle', icon: 'sleet' },
  57: { label: 'Dense freezing drizzle', icon: 'sleet' },
  61: { label: 'Slight rain', icon: 'rain' },
  63: { label: 'Moderate rain', icon: 'rain' },
  65: { label: 'Heavy rain', icon: 'heavy-rain' },
  66: { label: 'Freezing rain', icon: 'sleet' },
  67: { label: 'Heavy freezing rain', icon: 'sleet' },
  71: { label: 'Slight snow fall', icon: 'snow' },
  73: { label: 'Moderate snow fall', icon: 'snow' },
  75: { label: 'Heavy snow fall', icon: 'snow' },
  77: { label: 'Snow grains', icon: 'snow' },
  80: { label: 'Slight rain showers', icon: 'rain' },
  81: { label: 'Moderate rain showers', icon: 'rain' },
  82: { label: 'Violent rain showers', icon: 'heavy-rain' },
  85: { label: 'Slight snow showers', icon: 'snow' },
  86: { label: 'Heavy snow showers', icon: 'snow' },
  95: { label: 'Thunderstorm', icon: 'storm' },
  96: { label: 'Thunderstorm with hail', icon: 'storm' },
  99: { label: 'Severe thunderstorm with hail', icon: 'storm' },
};

export function describeWeatherCode(code) {
  return WMO_WEATHER_DESCRIPTIONS[code] || { label: 'Variable conditions', icon: 'cloud' };
}

async function fetchJson(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new ORPCError('BAD_GATEWAY', {
      message: `Weather provider returned HTTP ${response.status}`,
    });
  }

  return response.json();
}

/**
 * Searches matching cities via Open-Meteo's free Geocoding API.
 */
export async function searchCities(query) {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const url = new URL(API_ENDPOINTS.openMeteoGeocoding);
  url.searchParams.set('name', trimmed);
  url.searchParams.set('count', '6');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const data = await fetchJson(url);
  const results = Array.isArray(data.results) ? data.results : [];

  return results.map((item) => ({
    id: item.id,
    cityName: item.name,
    country: item.country || '',
    admin1: item.admin1 || '',
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone || 'auto',
  }));
}

/**
 * Fetches current weather and 7-day daily forecast from Open-Meteo.
 */
export async function fetchWeatherByCoords({
  latitude,
  longitude,
  cityName,
  country = '',
  admin1 = '',
  timezone = 'auto',
}) {
  const url = new URL(API_ENDPOINTS.openMeteoForecast);
  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set(
    'current',
    'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,surface_pressure,wind_speed_10m'
  );
  url.searchParams.set(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset'
  );
  url.searchParams.set('timezone', timezone || 'auto');
  url.searchParams.set('forecast_days', '7');

  const data = await fetchJson(url);
  const current = data.current || {};
  const daily = data.daily || {};
  const condition = describeWeatherCode(current.weather_code);

  const forecast = (daily.time || []).map((date, idx) => {
    const dayCondition = describeWeatherCode(daily.weather_code?.[idx]);
    return {
      date,
      weatherCode: daily.weather_code?.[idx] ?? 0,
      condition: dayCondition.label,
      icon: dayCondition.icon,
      tempMaxC: daily.temperature_2m_max?.[idx] ?? null,
      tempMinC: daily.temperature_2m_min?.[idx] ?? null,
      precipitationChance: daily.precipitation_probability_max?.[idx] ?? 0,
      sunrise: daily.sunrise?.[idx] || null,
      sunset: daily.sunset?.[idx] || null,
    };
  });

  return {
    location: {
      cityName: cityName || 'Selected Location',
      country,
      admin1,
      latitude: data.latitude ?? latitude,
      longitude: data.longitude ?? longitude,
      timezone: data.timezone || timezone,
    },
    current: {
      temperatureC: current.temperature_2m ?? null,
      feelsLikeC: current.apparent_temperature ?? null,
      humidity: current.relative_humidity_2m ?? null,
      windSpeedKmh: current.wind_speed_10m ?? null,
      pressureHpa: current.surface_pressure ?? null,
      isDay: current.is_day === 1,
      weatherCode: current.weather_code ?? 0,
      condition: condition.label,
      icon: condition.icon,
      observedAt: current.time || new Date().toISOString(),
    },
    forecast,
    provider: 'Open-Meteo Free Weather API',
  };
}

/**
 * Resolves a city name to coordinates and returns its current weather & 7-day forecast.
 */
export async function fetchWeatherByCity(city) {
  const matches = await searchCities(city);
  if (matches.length === 0) {
    throw new ORPCError('NOT_FOUND', {
      message: `No matching location found for "${city}".`,
    });
  }

  return fetchWeatherByCoords(matches[0]);
}
