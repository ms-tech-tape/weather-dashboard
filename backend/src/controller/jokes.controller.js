import { fetchRandomJoke } from '../services/jokes.service.js';

export async function getRandomJokeController({ input }) {
  const category = input?.category || 'any';
  return fetchRandomJoke(category);
}
