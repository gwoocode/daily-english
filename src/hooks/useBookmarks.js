'use client';

import { useCallback, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'gwooeng_bookmarks';
const EMPTY_BOOKMARKS = [];
const listeners = new Set();

let cachedRaw = null;
let cachedParsed = EMPTY_BOOKMARKS;

function readBookmarksSnapshot() {
  if (typeof window === 'undefined') return EMPTY_BOOKMARKS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;

    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_BOOKMARKS;
    } else {
      const parsed = JSON.parse(raw);
      cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_BOOKMARKS;
    }
    return cachedParsed;
  } catch (e) {
    console.error('Failed to load bookmarks', e);
    return EMPTY_BOOKMARKS;
  }
}

function getServerSnapshot() {
  return EMPTY_BOOKMARKS;
}

function subscribe(callback) {
  listeners.add(callback);
  const handleStorage = (event) => {
    if (event.key === STORAGE_KEY) callback();
  };
  window.addEventListener('storage', handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener('storage', handleStorage);
  };
}

function emitChange() {
  listeners.forEach((listener) => listener());
}

export function useBookmarks() {
  const bookmarks = useSyncExternalStore(
    subscribe,
    readBookmarksSnapshot,
    getServerSnapshot
  );

  const toggleBookmark = useCallback((id) => {
    const current = readBookmarksSnapshot();
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id];

    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = next;
    emitChange();
  }, []);

  const isBookmarked = useCallback(
    (id) => bookmarks.includes(id),
    [bookmarks]
  );

  return { bookmarks, toggleBookmark, isBookmarked };
}
