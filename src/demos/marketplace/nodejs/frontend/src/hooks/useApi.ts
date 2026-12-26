import { useEffect, useState } from "react";
import { request } from "../services/apiClient";

interface Result<T> {
  path: string;
  data?: T;
  error?: string;
}

/**
 * GET a path and keep the result: { data, loading, error }.
 * When the path changes (new filters, new page), it loads again. The result remembers which path
 * it belongs to, so an old, slow answer can never show up for new filters.
 */
export function useApi<T>(path: string) {
  const [result, setResult] = useState<Result<T> | null>(null);

  useEffect(() => {
    let active = true; // false once the path changes or the page closes
    request<T>(path)
      .then((data) => active && setResult({ path, data }))
      .catch((err: Error) => active && setResult({ path, error: err.message }));
    return () => {
      active = false;
    };
  }, [path]);

  const current = result?.path === path ? result : null;
  return { data: current?.data, error: current?.error ?? "", loading: current === null };
}
