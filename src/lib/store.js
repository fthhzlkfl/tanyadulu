// All user data lives in this browser only (localStorage). Never sent to a server.
import { useEffect, useState } from 'react';

const KEY = 'tanyadulu:v1';
export const EMPTY = {
  onboarded: false,
  textSize: 'normal',
  profiles: [],
  activeId: null,
  groupMode: false,
  groupIds: [],
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

export function useStore() {
  const [state, setState] = useState(load);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: still works for this visit */ }
  }, [state]);
  const update = (patch) => setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  const reset = () => {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    setState(EMPTY);
  };
  return [state, update, reset];
}

export const newProfile = (name = 'Me', avatar = '🙂') => ({
  id: Math.random().toString(36).slice(2, 10),
  name, avatar, allergens: [], custom: [], diets: [], health: [],
});
