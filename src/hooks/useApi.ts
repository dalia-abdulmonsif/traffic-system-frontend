import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

interface UseApiResult<T> {
  data: T | null;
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
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usingMock, setUsingMock] = useState(false);

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      setData(result);
      setUsingMock(false);
    } catch (err) {
      if (axios.isAxiosError(err) && (!err.response || err.code === 'ERR_NETWORK' || err.code === 'ECONNABORTED')) {
        setData(fallback);
        setUsingMock(true);
      } else {
        setError(err instanceof Error ? err.message : 'An error occurred');
        setData(fallback);
        setUsingMock(true);
      }
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { run(); }, [run]);

  return { data, loading, error, refetch: run, usingMock };
}
