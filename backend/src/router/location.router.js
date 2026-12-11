import { os } from '@orpc/server';
import { z } from 'zod';
import {
  deleteLocationController,
  listLocationsController,
  listRecentSearchLogsController,
  recordSearchLogController,
  saveLocationController,
  toggleFavoriteController,
} from '../controller/location.controller.js';

const listProcedure = os.handler(listLocationsController);

const saveProcedure = os
  .input(
    z.object({
      cityName: z.string().trim().min(1),
      country: z.string().optional().nullable(),
      admin1: z.string().optional().nullable(),
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      timezone: z.string().optional(),
      isFavorite: z.boolean().optional(),
    })
  )
  .handler(saveLocationController);

const toggleFavoriteProcedure = os
  .input(
    z.object({
      id: z.number().int().positive(),
    })
  )
  .handler(toggleFavoriteController);

const deleteProcedure = os
  .input(
    z.object({
      id: z.number().int().positive(),
    })
  )
  .handler(deleteLocationController);

const logSearchProcedure = os
  .input(
    z.object({
      cityName: z.string().trim().min(1),
      country: z.string().optional().nullable(),
      temperatureC: z.number().optional().nullable(),
      weatherSummary: z.string().optional().nullable(),
    })
  )
  .handler(recordSearchLogController);

const listLogsProcedure = os
  .input(
    z
      .object({
        limit: z.number().int().min(1).max(25).optional(),
      })
      .optional()
  )
  .handler(listRecentSearchLogsController);

export const locationRouter = {
  list: listProcedure,
  save: saveProcedure,
  toggleFavorite: toggleFavoriteProcedure,
  remove: deleteProcedure,
  logSearch: logSearchProcedure,
  recentLogs: listLogsProcedure,
};

export default {
  namespace: 'locations',
  router: locationRouter,
};
