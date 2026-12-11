import { API_ENDPOINTS } from '../config/apiEndpoints.js';

const FALLBACK_QUOTES = [
  {
    text: 'Sunshine is delicious, rain is refreshing, wind braces us up, snow is exhilarating; there is really no such thing as bad weather, only different kinds of good weather.',
    author: 'John Ruskin',
  },
  {
    text: 'After rain comes fair weather.',
    author: 'Proverb',
  },
  {
    text: 'Wherever you go, no matter what the weather, always bring your own sunshine.',
    author: 'Anthony J. D’Angelo',
  },
  {
    text: 'To appreciate the beauty of a snowflake it is necessary to stand out in the cold.',
    author: 'Aristotle',
  },
  {
    text: 'Keep your face always toward the sunshine—and shadows will fall behind you.',
    author: 'Walt Whitman',
  },
];

function pickFallbackQuote() {
  const chosen = FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];
  return {
    ...chosen,
    source: 'Offline Weather Quotes Collection',
  };
}

/**
 * Fetches an inspirational quote from DummyJSON with ZenQuotes & local fallbacks.
 */
export async function fetchRandomQuote() {
  try {
    const response = await fetch(API_ENDPOINTS.quotesPrimary, {
      signal: AbortSignal.timeout(5000),
      headers: { Accept: 'application/json' },
    });

    if (response.ok) {
      const data = await response.json();
      if (data && data.quote && data.author) {
        return {
          text: data.quote,
          author: data.author,
          source: 'DummyJSON Quotes API',
        };
      }
    }
  } catch {
    // Fall through to secondary provider
  }

  try {
    const response = await fetch(API_ENDPOINTS.quotesSecondary, {
      signal: AbortSignal.timeout(5000),
      headers: { Accept: 'application/json' },
    });

    if (response.ok) {
      const raw = await response.json();
      const first = Array.isArray(raw) ? raw[0] : raw;
      if (first && first.q && first.a) {
        return {
          text: first.q,
          author: first.a,
          source: 'ZenQuotes API',
        };
      }
    }
  } catch {
    // Fall through to local fallback
  }

  return pickFallbackQuote();
}
