import { useCallback, useEffect, useSyncExternalStore } from "react";

import {
  getActiveEleventhGroups,
  getGroupById
} from "../services/eleventhGroupService";

const STALE_TIME_MS = 5 * 60 * 1000;
const EMPTY_SNAPSHOT = Object.freeze({
  data: undefined,
  error: null,
  timestamp: 0
});

const queryCache = new Map();
const inFlightRequests = new Map();
const listeners = new Set();

const notify = () => {
  listeners.forEach((listener) => listener());
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = (key) => queryCache.get(key) || EMPTY_SNAPSHOT;

const isEntryFresh = (entry) =>
  Boolean(entry && entry.data !== undefined && Date.now() - entry.timestamp < STALE_TIME_MS);

const fetchWithCache = async (key, fetcher) => {
  const existing = queryCache.get(key);
  if (isEntryFresh(existing)) {
    return existing.data;
  }

  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }

  const request = (async () => {
    try {
      const data = await fetcher();
      queryCache.set(key, {
        data,
        error: null,
        timestamp: Date.now()
      });
      notify();
      return data;
    } catch (error) {
      const previous = queryCache.get(key);
      queryCache.set(key, {
        data: previous?.data,
        error,
        timestamp: previous?.timestamp || 0
      });
      notify();
      throw error;
    } finally {
      inFlightRequests.delete(key);
    }
  })();

  inFlightRequests.set(key, request);
  return request;
};

const useCachedResource = (key, fetcher, enabled = true) => {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => (enabled ? getSnapshot(key) : EMPTY_SNAPSHOT),
    () => EMPTY_SNAPSHOT
  );

  useEffect(() => {
    if (!enabled) return;
    const current = queryCache.get(key);
    if (!isEntryFresh(current)) {
      fetchWithCache(key, fetcher).catch(() => {
        // Error state is stored in snapshot for UI rendering
      });
    }
  }, [key, enabled, fetcher]);

  const isLoading =
    enabled && snapshot.data === undefined && snapshot.error === null;

  return {
    data: snapshot.data,
    isLoading,
    isError: Boolean(snapshot.error),
    error: snapshot.error
  };
};

const fetchActiveGroups = async () => {
  const res = await getActiveEleventhGroups();
  return res?.data || res || [];
};

export const useActiveEleventhGroups = () => {
  return useCachedResource("eleventh-groups:active", fetchActiveGroups, true);
};

export const useEleventhGroupDetail = (id) => {
  const fetchDetail = useCallback(async () => {
    const res = await getGroupById(id);
    return res?.data || res || null;
  }, [id]);

  return useCachedResource(
    `eleventh-groups:detail:${id}`,
    fetchDetail,
    Boolean(id)
  );
};

export const usePrefetchEleventhGroup = () => {
  return useCallback((id) => {
    if (!id) return;
    const key = `eleventh-groups:detail:${id}`;
    fetchWithCache(key, async () => {
      const res = await getGroupById(id);
      return res?.data || res || null;
    }).catch(() => {
      // Ignore background prefetch failures; normal navigation handles error states
    });
  }, []);
};
