import { useEffect, useState } from 'react';

export const API = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

// GET from the API: { data, error, loading, slow, retry }
export function useApi(path) {
  const [state, setState] = useState({ path: null, data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setState({ path: null, data: null, error: null });
    setSlow(false);
    // free hosting puts the server to sleep, so say so if the answer takes a while
    const timer = setTimeout(() => setSlow(true), 4000);

    async function load() {
      try {
        const res = await fetch(API + path, { signal: controller.signal });
        const data = await res.json().catch(() => null);
        if (!res.ok) setState({ path, data: null, error: data?.error || `The server answered ${res.status}.` });
        else setState({ path, data, error: null });
      } catch (err) {
        if (err.name !== 'AbortError') setState({ path, data: null, error: 'Could not reach the server.' });
      } finally {
        clearTimeout(timer);
      }
    }
    load();

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [path, attempt]);

  const done = state.path === path;
  return {
    data: done ? state.data : null,
    error: done ? state.error : null,
    loading: !done,
    slow,
    retry: () => setAttempt((n) => n + 1),
  };
}
