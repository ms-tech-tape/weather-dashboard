import { useCallback, useEffect, useState } from 'react';
import { orpcClient } from '../services/orpcClient.js';

/**
 * Custom React Hook fetching Jokes API & Quotes API data on mount via `useEffect`.
 */
export function useDailyFun() {
  const [jokeCategory, setJokeCategory] = useState('any');
  const [joke, setJoke] = useState(null);
  const [jokeLoading, setJokeLoading] = useState(true);

  const [quote, setQuote] = useState(null);
  const [quoteLoading, setQuoteLoading] = useState(true);

  const fetchJoke = useCallback(async (categoryToFetch) => {
    setJokeLoading(true);
    try {
      const data = await orpcClient.jokes.getRandom({ category: categoryToFetch });
      setJoke(data);
    } catch {
      setJoke({
        setup: 'Why did the cloud stay home from school?',
        punchline: 'It was feeling a little under the weather!',
        category: 'weather',
        source: 'Fallback',
      });
    } finally {
      setJokeLoading(false);
    }
  }, []);

  const fetchQuote = useCallback(async () => {
    setQuoteLoading(true);
    try {
      const data = await orpcClient.quotes.getRandom();
      setQuote(data);
    } catch {
      setQuote({
        text: 'Wherever you go, no matter what the weather, always bring your own sunshine.',
        author: 'Anthony J. D’Angelo',
        source: 'Fallback',
      });
    } finally {
      setQuoteLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJoke(jokeCategory);
  }, [jokeCategory, fetchJoke]);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  return {
    joke,
    jokeCategory,
    setJokeCategory,
    jokeLoading,
    refreshJoke: () => fetchJoke(jokeCategory),
    quote,
    quoteLoading,
    refreshQuote: fetchQuote,
  };
}
