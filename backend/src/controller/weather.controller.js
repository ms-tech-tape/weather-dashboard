import {
  fetchWeatherByCity,
  fetchWeatherByCoords,
  searchCities,
} from '../services/weather.service.js';

export async function searchCitiesController({ input }) {
  return searchCities(input.query);
}

export async function getWeatherByCityController({ input }) {
  return fetchWeatherByCity(input.city);
}

export async function getWeatherByCoordsController({ input }) {
  return fetchWeatherByCoords(input);
}
