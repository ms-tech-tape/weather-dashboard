import { API_ENDPOINTS } from '../config/apiEndpoints.js';

const FALLBACK_JOKES = [
  {
    setup: 'What did one raindrop say to the other?',
    punchline: 'Two is company, three is a cloud!',
    category: 'weather',
  },
  {
    setup: 'Why did the weather report get an award?',
    punchline: 'Because it was always on cloud nine!',
    category: 'weather',
  },
  {
    setup: 'What do you call a bear caught in a rainstorm?',
    punchline: 'A drizzly bear!',
    category: 'weather',
  },
  {
    setup: 'Why do programmers prefer dark mode?',
    punchline: 'Because light attracts bugs!',
    category: 'programming',
  },
  {
    setup: 'What is a cloud’s favorite type of pants?',
    punchline: 'Thunderwear!',
    category: 'weather',
  },
];

function pickRandomFallback(category) {
  const pool =
    category && category !== 'any'
      ? FALLBACK_JOKES.filter((item) => item.category === category)
      : FALLBACK_JOKES;
  const list = pool.length > 0 ? pool : FALLBACK_JOKES;
  const chosen = list[Math.floor(Math.random() * list.length)];
  return {
    ...chosen,
    source: 'Offline Weather Jokes Collection',
  };
}

/**
 * Fetches a random joke from Official Joke API with automatic JokeAPI & local fallbacks.
 */
export async function fetchRandomJoke(category = 'any') {
  if (category === 'weather') {
    return pickRandomFallback('weather');
  }

  try {
    const endpoint =
      category === 'programming'
        ? 'https://official-joke-api.appspot.com/jokes/programming/random'
        : API_ENDPOINTS.jokesPrimary;

    const response = await fetch(endpoint, {
      signal: AbortSignal.timeout(5000),
      headers: { Accept: 'application/json' },
    });

    if (response.ok) {
      const raw = await response.json();
      const item = Array.isArray(raw) ? raw[0] : raw;
      if (item && item.setup && item.punchline) {
        return {
          setup: item.setup,
          punchline: item.punchline,
          category: item.type || category,
          source: 'Official Joke API',
        };
      }
    }
  } catch {
    // Fall through to secondary provider
  }

  try {
    const secondaryUrl =
      category === 'programming'
        ? 'https://v2.jokeapi.dev/joke/Programming?safe-mode&type=twopart'
        : API_ENDPOINTS.jokesSecondary;

    const response = await fetch(secondaryUrl, {
      signal: AbortSignal.timeout(5000),
      headers: { Accept: 'application/json' },
    });

    if (response.ok) {
      const data = await response.json();
      if (data && data.setup && data.delivery) {
        return {
          setup: data.setup,
          punchline: data.delivery,
          category: data.category || category,
          source: 'JokeAPI',
        };
      }
    }
  } catch {
    // Fall through to deterministic local fallback
  }

  return pickRandomFallback(category);
}
