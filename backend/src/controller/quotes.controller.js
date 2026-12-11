import { fetchRandomQuote } from '../services/quotes.service.js';

export async function getRandomQuoteController() {
  return fetchRandomQuote();
}
