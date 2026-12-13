/**
 * A tiny stale-while-revalidate cache shared by every `useApiData` caller.
 * Keys are the same strings the hooks pass (route + filters), so returning to a
 * screen renders instantly and duplicate mounts collapse into one request.
 */

const DEFAULT_TTL_MS = 30_000;

interface CacheEntry {
  data: unknown;
  at: number;
}

const entries = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<unknown>>();

export const API_CACHE_TTL_MS = DEFAULT_TTL_MS;

/** The cached page plus whether it is still inside the TTL. */
export function readCache<T>(key: string, ttl = DEFAULT_TTL_MS): { data: T; fresh: boolean } | null {
  const entry = entries.get(key);
  if (!entry) return null;
  return { data: entry.data as T, fresh: Date.now() - entry.at < ttl };
}

/** Deduplicates concurrent loads for the same key and stores the result.
 *  Pass `store = false` for one-shot calls such as model runs that must not be replayed. */
export function loadShared<T>(key: string, loader: () => Promise<T>, store = true): Promise<T> {
  const pending = inflight.get(key);
  if (pending) return pending as Promise<T>;

  const promise = loader()
    .then((data) => {
      if (store) entries.set(key, { data, at: Date.now() });
      return data;
    })
    .finally(() => inflight.delete(key));

  inflight.set(key, promise);
  return promise;
}

/** Drops cached pages so the next mount refetches (after a mutation or sign-out). */
export function invalidateApiCache(prefix?: string): void {
  if (!prefix) {
    entries.clear();
    return;
  }
  for (const key of [...entries.keys()]) {
    if (key.startsWith(prefix)) entries.delete(key);
  }
}
