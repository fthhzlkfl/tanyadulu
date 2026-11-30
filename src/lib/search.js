import Fuse from 'fuse.js';
import dishes from '../data/dishes.json';

const fuse = new Fuse(dishes, {
  keys: [{ name: 'name', weight: 2 }, { name: 'aliases', weight: 1.5 }],
  threshold: 0.38,
  ignoreLocation: true,
  includeScore: true,
});

// A wrong suggestion on an allergy app looks like a wrong answer, so weak
// matches are dropped and the user is offered the AI check instead.
// Typos like "roti chanai" score 0.28; unrelated dishes ("kopi" → Popiah) 0.2975+.
const MAX_SCORE = 0.29;
// Drop matches much weaker than the best one ("briyani" should not suggest Teriyaki).
const MAX_GAP = 0.15;

/** Suggestions while typing. Never auto-picks; the user taps one. */
export function searchDishes(query, limit = 6) {
  const q = query.trim();
  if (q.length < 2) return [];
  const hits = fuse.search(q, { limit }).filter((r) => r.score < MAX_SCORE);
  if (!hits.length) return [];
  const best = hits[0].score;
  return hits.filter((r) => r.score <= best + MAX_GAP).map((r) => r.item);
}

export const allDishes = dishes;
export const dishById = (id) => dishes.find((d) => d.id === id);
