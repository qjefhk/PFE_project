import { useEffect, useState, useRef } from 'react';

// Generic fetch hook for async functions (better loading / error handling)
export default function useFetch(asyncFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const res = await asyncFn();
        if (!mounted.current) return;
        setData(res?.data ?? res);
      } catch (err) {
        if (!mounted.current) return;
        setError(err);
      } finally {
        if (mounted.current) setLoading(false);
      }
    })();
    return () => { mounted.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error };
}
