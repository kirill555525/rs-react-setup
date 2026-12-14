import { useEffect, useReducer, type Reducer } from 'react';

export function useLocalStorage<S, A>(
  key: string,
  reducer: Reducer<S, A>,
  restore: (raw: unknown) => S,
) {
  const [state, dispatch] = useReducer(reducer, key, (name) => {
    let raw: unknown = null;

    try {
      raw = JSON.parse(localStorage.getItem(name) ?? 'null');
    } catch {
      raw = null;
    }

    return restore(raw);
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Keep the list in memory when storage is blocked.
    }
  }, [key, state]);

  return [state, dispatch] as const;
}
