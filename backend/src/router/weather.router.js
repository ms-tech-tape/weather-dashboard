import { os } from '@orpc/server';
import { z } from 'zod';
import {
  getWeatherByCityController,
  getWeatherByCoordsController,
  searchCitiesController,
} from '../controller/weather.controller.js';

const searchCitiesProcedure = os
  .input(
    z.object({
      query: z.string().trim().min(1, 'Search query is required'),
    })
  )
  .handler(searchCitiesController);

const getByCityProcedure = os
  .input(
    z.object({
      city: z.string().trim().min(1, 'City name is required'),
    })
  )
  .handler(getWeatherByCityController);

const getByCoordsProcedure = os
  .input(
    z.object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      cityName: z.string().optional(),
      country: z.string().optional(),
      admin1: z.string().optional(),
      timezone: z.string().optional(),
    })
  )
  .handler(getWeatherByCoordsController);

export const weatherRouter = {
  searchCities: searchCitiesProcedure,
  getByCity: getByCityProcedure,
  getByCoords: getByCoordsProcedure,
};

export default {
  namespace: 'weather',
  router: weatherRouter,
};
