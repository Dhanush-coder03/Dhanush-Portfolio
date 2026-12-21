// Loads the portfolio content once and shares it with every component.
//
// Order of preference:
//   1. live data from the API (GET /api/all)
//   2. the last successful API response, cached in localStorage (instant
//      repeat visits; refreshed in the background on every visit)
//   3. the local data files in src/data: the fallback, so the site always
//      renders even with the backend down
import { createContext, useEffect, useMemo, useState } from 'react';
import { fetchAll, hasApi } from '../services/api';
import { adaptApiData } from '../data/adapter';
import { localData } from '../data/local';
import { createDerived } from '../utils/derive';

const CACHE_KEY = 'series-data-v1';
export const PortfolioDataContext = createContext(null);

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? adaptApiData(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function writeCache(payload) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    /* storage full or blocked: just no cache */
  }
}

function initialState() {
  if (!hasApi) return { data: localData, source: 'local', status: 'ready' };
  const cached = readCache();
  return cached ? { data: cached, source: 'cache', status: 'ready' } : { data: null, source: null, status: 'loading' };
}

export function PortfolioDataProvider({ children }) {
  const [state, setState] = useState(initialState);

  useEffect(() => {
    if (!hasApi) return undefined;
    const controller = new AbortController();
    fetchAll({ signal: controller.signal })
      .then((payload) => {
        const data = adaptApiData(payload); // throws if the payload is unusable
        writeCache(payload);
        setState({ data, source: 'api', status: 'ready' });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (import.meta.env.DEV) console.warn('[data] API unavailable, using fallback:', err.message);
        // Keep cached data if we have it; otherwise fall back to the local files
        setState((prev) => (prev.data ? { ...prev, status: 'ready' } : { data: localData, source: 'local', status: 'ready' }));
      });
    return () => controller.abort();
  }, []);

  const value = useMemo(
    () => (state.data ? { ...state.data, derived: createDerived(state.data), status: state.status, source: state.source } : { status: 'loading' }),
    [state],
  );

  return <PortfolioDataContext.Provider value={value}>{children}</PortfolioDataContext.Provider>;
}
