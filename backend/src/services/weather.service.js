import dns from 'node:dns';
import net from 'node:net';
import { ORPCError } from '@orpc/server';
import { API_ENDPOINTS } from '../config/apiEndpoints.js';

// Prevent Node.js Happy Eyeballs (dual-stack IPv6) timeouts inside Docker Desktop on Windows
dns.setDefaultResultOrder('ipv4first');
if (typeof net.setDefaultAutoSelectFamily === 'function') {
  net.setDefaultAutoSelectFamily(false);
}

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

function mapTextConditionToIcon(description = '') {
  const text = description.toLowerCase();
  if (text.includes('thunder')) return 'storm';
  if (text.includes('snow') || text.includes('blizzard')) return 'snow';
  if (text.includes('sleet') || text.includes('hail')) return 'sleet';
  if (text.includes('heavy rain')) return 'heavy-rain';
  if (text.includes('rain') || text.includes('shower')) return 'rain';
  if (text.includes('drizzle')) return 'drizzle';
  if (text.includes('fog') || text.includes('mist') || text.includes('haze')) return 'fog';
  if (text.includes('partly') || text.includes('intervals')) return 'partly-cloudy';
  if (text.includes('cloud') || text.includes('overcast')) return 'cloud';
  if (text.includes('sun') || text.includes('clear')) return 'sun';
  return 'cloud';
}

async function fetchJson(url, headers = {}) {
  let response;
  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(8000),
      headers: {
        Accept: 'application/json',
        ...headers,
      },
    });
  } catch (error) {
    throw new ORPCError('BAD_GATEWAY', {
      message: `Unable to reach weather service (${error?.cause?.code || error?.message || 'network timeout'}).`,
    });
  }

  if (!response.ok) {
    throw new ORPCError('BAD_GATEWAY', {
      message: `Weather provider returned HTTP ${response.status}`,
    });
  }

  return response.json();
}

async function searchCitiesViaNominatim(query) {
  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('q', query);
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('addressdetails', '1');
  url.searchParams.set('limit', '6');

  const results = await fetchJson(url, {
    'User-Agent': 'AtmosphereWeatherDashboard/1.0',
  });

  if (!Array.isArray(results)) {
    return [];
  }

  return results.map((item) => ({
    id: item.place_id,
    cityName:
      item.address?.city ||
      item.address?.town ||
      item.address?.village ||
      item.name ||
      item.display_name.split(',')[0],
    country: item.address?.country || '',
    admin1: item.address?.state || '',
    latitude: Number(item.lat),
    longitude: Number(item.lon),
    timezone: 'auto',
  }));
}

async function fetchWttrFallback(targetQuery, locationOverrides = {}) {
  const url = `https://wttr.in/${encodeURIComponent(targetQuery)}?format=j1`;
  const data = await fetchJson(url, {
    'User-Agent': 'AtmosphereWeatherDashboard/1.0',
  });

  const current = data.current_condition?.[0];
  const area = data.nearest_area?.[0];
  if (!current) {
    throw new ORPCError('BAD_GATEWAY', {
      message: 'Fallback weather provider returned incomplete data.',
    });
  }

  const desc = (current.weatherDesc?.[0]?.value || 'Variable conditions').trim();
  const forecast = (data.weather || []).map((day) => {
    const midday = day.hourly?.[4] || day.hourly?.[0] || {};
    const dayDesc = (midday.weatherDesc?.[0]?.value || desc).trim();
    return {
      date: day.date,
      weatherCode: Number(midday.weatherCode) || 0,
      condition: dayDesc,
      icon: mapTextConditionToIcon(dayDesc),
      tempMaxC: day.maxtempC !== undefined ? Number(day.maxtempC) : null,
      tempMinC: day.mintempC !== undefined ? Number(day.mintempC) : null,
      precipitationChance: midday.chanceofrain !== undefined ? Number(midday.chanceofrain) : 0,
      sunrise: day.astronomy?.[0]?.sunrise || null,
      sunset: day.astronomy?.[0]?.sunset || null,
    };
  });

  return {
    location: {
      cityName: locationOverrides.cityName || area?.areaName?.[0]?.value || targetQuery,
      country: locationOverrides.country ?? area?.country?.[0]?.value ?? '',
      admin1: locationOverrides.admin1 ?? area?.region?.[0]?.value ?? '',
      latitude: locationOverrides.latitude ?? (Number(area?.latitude) || 0),
      longitude: locationOverrides.longitude ?? (Number(area?.longitude) || 0),
      timezone: locationOverrides.timezone || 'auto',
    },
    current: {
      temperatureC: current.temp_C !== undefined ? Number(current.temp_C) : null,
      feelsLikeC: current.FeelsLikeC !== undefined ? Number(current.FeelsLikeC) : null,
      humidity: current.humidity !== undefined ? Number(current.humidity) : null,
      windSpeedKmh: current.windspeedKmph !== undefined ? Number(current.windspeedKmph) : null,
      pressureHpa: current.pressure !== undefined ? Number(current.pressure) : null,
      isDay: true,
      weatherCode: Number(current.weatherCode) || 0,
      condition: desc,
      icon: mapTextConditionToIcon(desc),
      observedAt: new Date().toISOString(),
    },
    forecast,
    provider: 'wttr.in Free Weather Fallback',
  };
}

/**
 * Searches matching cities via Open-Meteo's free Geocoding API with Nominatim fallback.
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

  try {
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
  } catch {
    return searchCitiesViaNominatim(trimmed);
  }
}

/**
 * Fetches current weather and 7-day daily forecast from Open-Meteo with wttr.in fallback.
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

  try {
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
  } catch {
    return fetchWttrFallback(`${latitude},${longitude}`, {
      cityName,
      country,
      admin1,
      latitude,
      longitude,
      timezone,
    });
  }
}

/**
 * Resolves a city name to coordinates and returns its current weather & 7-day forecast.
 */
export async function fetchWeatherByCity(city) {
  try {
    const matches = await searchCities(city);
    if (matches.length === 0) {
      throw new ORPCError('NOT_FOUND', {
        message: `No matching location found for "${city}".`,
      });
    }

    return await fetchWeatherByCoords(matches[0]);
  } catch (error) {
    if (error instanceof ORPCError && error.code === 'NOT_FOUND') {
      throw error;
    }
    return fetchWttrFallback(city);
  }
}
