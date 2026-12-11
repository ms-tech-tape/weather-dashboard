import { os } from '@orpc/server';
import { getRandomQuoteController } from '../controller/quotes.controller.js';

const getRandomProcedure = os.handler(getRandomQuoteController);

export const quotesRouter = {
  getRandom: getRandomProcedure,
};

export default {
  namespace: 'quotes',
  router: quotesRouter,
};
