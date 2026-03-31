import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';

interface UseApiResult<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  usingMock: boolean;
}

export function useApi<T>(
  fetchFn: () => Promise<T>,
  fallback: T,
  deps: React.DependencyList = []
): UseApiResult<T> {
  // Start immediately with fallback so pages never block on a loading spinner
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usingMock, setUsingMock] = useState(true);

  // Keep a stable ref to the latest fetchFn & fallback so the callback doesn't
  // need to be recreated on every render when deps is [].
  const fetchRef = useRef(fetchFn);
  const fallbackRef = useRef(fallback);
  useEffect(() => { fetchRef.current = fetchFn; });
  useEffect(() => { fallbackRef.current = fallback; });

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchRef.current();
      setData(result);
      setUsingMock(false);
    } catch (err) {
      // Any network/connection error falls back to mock data silently
      setData(fallbackRef.current);
      setUsingMock(true);
      if (axios.isAxiosError(err) && err.response) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { run(); }, [run]);

  return { data, loading, error, refetch: run, usingMock };
}
