'use client';

import { useState, useMemo, useCallback, useSyncExternalStore } from 'react';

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
    const parsed = raw ? JSON.parse(raw) : EMPTY_BOOKMARKS;
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_BOOKMARKS;
    return cachedParsed;
  } catch (e) {
    console.error('Failed to load bookmarks', e);
    return EMPTY_BOOKMARKS;
  }
}

const getServerSnapshot = () => EMPTY_BOOKMARKS;

function subscribeBookmarks(callback) {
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

function shuffleIds(items) {
  const ids = items.map((item) => item.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}

export function useCardDeck(allItems = []) {
  const [selectedUnit, setSelectedUnit] = useState(1);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRandom, setIsRandom] = useState(false);
  const [showOnlyBookmarks, setShowOnlyBookmarks] = useState(false);
  const [shuffledIds, setShuffledIds] = useState(null);

  const bookmarks = useSyncExternalStore(
    subscribeBookmarks,
    readBookmarksSnapshot,
    getServerSnapshot
  );

  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  // 전체 항목을 1회 순회해 Day/Chapter별 Map과 최대 유닛 수를 함께 계산
  const { unitMap, totalUnits } = useMemo(() => {
    const map = new Map();
    let maxUnit = 1;

    for (const item of allItems) {
      const unit = item.day || 1;
      if (unit > maxUnit) maxUnit = unit;
      let list = map.get(unit);
      if (!list) {
        list = [];
        map.set(unit, list);
      }
      list.push(item);
    }

    return { unitMap: map, totalUnits: maxUnit };
  }, [allItems]);

  const unitItems = useMemo(
    () => unitMap.get(selectedUnit) || [],
    [unitMap, selectedUnit]
  );

  const orderedItems = useMemo(() => {
    if (!isRandom || !shuffledIds) return unitItems;
    const itemById = new Map(unitItems.map((item) => [item.id, item]));
    return shuffledIds.map((id) => itemById.get(id)).filter(Boolean);
  }, [unitItems, isRandom, shuffledIds]);

  const visibleItems = useMemo(() => {
    if (!showOnlyBookmarks) return orderedItems;
    return orderedItems.filter((item) => bookmarkSet.has(item.id));
  }, [orderedItems, showOnlyBookmarks, bookmarkSet]);

  const safeIndex =
    visibleItems.length > 0 ? Math.min(currentIndex, visibleItems.length - 1) : 0;

  const selectUnit = useCallback(
    (unit) => {
      setSelectedUnit(unit);
      setCurrentIndex(0);
      setShuffledIds(isRandom ? shuffleIds(unitMap.get(unit) || []) : null);
    },
    [isRandom, unitMap]
  );

  const toggleRandom = useCallback(() => {
    const next = !isRandom;
    setIsRandom(next);
    setShuffledIds(next ? shuffleIds(unitItems) : null);
    setCurrentIndex(0);
  }, [isRandom, unitItems]);

  const toggleBookmarksOnly = useCallback(() => {
    setShowOnlyBookmarks((prev) => !prev);
    setCurrentIndex(0);
  }, []);

  const toggleBookmark = useCallback((id) => {
    const current = readBookmarksSnapshot();
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id];

    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = next;
    listeners.forEach((listener) => listener());
  }, []);

  const isBookmarked = useCallback((id) => bookmarkSet.has(id), [bookmarkSet]);

  const handleNext = useCallback(() => {
    if (visibleItems.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % visibleItems.length);
  }, [visibleItems.length]);

  const handlePrev = useCallback(() => {
    if (visibleItems.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + visibleItems.length) % visibleItems.length);
  }, [visibleItems.length]);

  return {
    selectedUnit,
    selectUnit,
    totalUnits,
    unitItems,
    visibleItems,
    currentItem: visibleItems[safeIndex],
    currentIndex: safeIndex,
    isRandom,
    toggleRandom,
    showOnlyBookmarks,
    toggleBookmarksOnly,
    handleNext,
    handlePrev,
    toggleBookmark,
    isBookmarked,
  };
}
