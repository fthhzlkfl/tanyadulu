import Fuse from 'fuse.js';
import dishes from '../data/dishes.json';

const fuse = new Fuse(dishes, {
  keys: [{ name: 'name', weight: 2 }, { name: 'aliases', weight: 1.5 }],
  threshold: 0.38,
  ignoreLocation: true,
  includeScore: true,
});

/** Suggestions while typing. Never auto-picks; the user taps one. */
export function searchDishes(query, limit = 6) {
  const q = query.trim();
  if (q.length < 2) return [];
  return fuse.search(q, { limit }).map((r) => r.item);
}

export const allDishes = dishes;
export const dishById = (id) => dishes.find((d) => d.id === id);
