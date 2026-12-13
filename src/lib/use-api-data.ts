"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadShared, readCache } from "./api-cache";

interface ApiState<T> {
  data: T | null;
  error: Error | null;
  loading: boolean;
}

interface ApiOptions {
  /** Set to false for one-shot calls (model runs) that must execute on every mount. */
  cache?: boolean;
}

/**
 * Small fetch-on-mount helper for client pages. `key` re-runs the loader when a
 * route parameter or filter changes; `reload` powers the retry buttons.
 *
 * Responses are cached briefly (see `api-cache`): revisiting a screen paints
 * from cache immediately and refreshes in the background, while identical
 * concurrent requests share one network call.
 */
export function useApiData<T>(key: string, loader: () => Promise<T>, options: ApiOptions = {}) {
  const cache = options.cache !== false;
  const loaderRef = useRef(loader);
  const cacheRef = useRef(cache);
  const requestRef = useRef(0);
  const [state, setState] = useState<ApiState<T>>(() => {
    const cached = cache ? readCache<T>(key) : null;
    return cached?.fresh
      ? { data: cached.data, error: null, loading: false }
      : { data: null, error: null, loading: true };
  });

  useEffect(() => {
    loaderRef.current = loader;
    cacheRef.current = cache;
  });

  const load = useCallback(
    async (mode: "revalidate" | "force") => {
      const requestId = ++requestRef.current;
      const isCurrent = () => requestRef.current === requestId;
      const cached = mode === "revalidate" && cacheRef.current ? readCache<T>(key) : null;

      if (cached?.fresh) {
        setState({ data: cached.data, error: null, loading: false });
        return;
      }

      if (cached) {
        // Show the previous page instantly, then swap in the fresh copy.
        setState({ data: cached.data, error: null, loading: false });
        try {
          const data = await loadShared(key, loaderRef.current);
          if (isCurrent()) setState({ data, error: null, loading: false });
        } catch {
          // Keep the cached data on screen; the next mount retries quietly.
        }
        return;
      }

      setState((current) => ({ data: mode === "force" ? null : current.data, error: null, loading: true }));
      try {
        const data = await loadShared(key, loaderRef.current, cacheRef.current);
        if (isCurrent()) setState({ data, error: null, loading: false });
      } catch (caught) {
        if (!isCurrent()) return;
        const error = caught instanceof Error ? caught : new Error("Something went wrong.");
        setState((current) => ({ data: mode === "force" ? null : current.data, error, loading: false }));
      }
    },
    [key],
  );

  const reload = useCallback(() => load("force"), [load]);

  useEffect(() => {
    void load("revalidate");
  }, [key, load]);

  return { ...state, reload };
}
