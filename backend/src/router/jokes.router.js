import { os } from '@orpc/server';
import { z } from 'zod';
import { getRandomJokeController } from '../controller/jokes.controller.js';

const getRandomProcedure = os
  .input(
    z
      .object({
        category: z.enum(['any', 'programming', 'weather']).optional(),
      })
      .optional()
  )
  .handler(getRandomJokeController);

export const jokesRouter = {
  getRandom: getRandomProcedure,
};

export default {
  namespace: 'jokes',
  router: jokesRouter,
};
