'use client';

import { useState, useMemo, useCallback } from 'react';
import { useBookmarks } from './useBookmarks';

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function useCardDeck(allItems = []) {
  const [selectedUnit, setSelectedUnit] = useState(1);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRandom, setIsRandom] = useState(false);
  const [showOnlyBookmarks, setShowOnlyBookmarks] = useState(false);
  const [shuffledIds, setShuffledIds] = useState(null);

  const { bookmarks, toggleBookmark, isBookmarked } = useBookmarks();

  const totalUnits = useMemo(() => {
    if (!allItems || allItems.length === 0) return 1;
    return Math.max(...allItems.map((item) => item.day || 1));
  }, [allItems]);

  const unitItems = useMemo(() => {
    if (!allItems) return [];
    return allItems.filter((item) => item.day === selectedUnit);
  }, [allItems, selectedUnit]);

  // 랜덤 모드일 때는 저장된 셔플 ID 순서를 유지해 북마크 필터 토글 시에도 순서가 흔들리지 않게 함
  const orderedUnitItems = useMemo(() => {
    if (!isRandom || !shuffledIds) return unitItems;
    const itemById = new Map(unitItems.map((item) => [item.id, item]));
    return shuffledIds.map((id) => itemById.get(id)).filter(Boolean);
  }, [unitItems, isRandom, shuffledIds]);

  const visibleItems = useMemo(() => {
    if (!showOnlyBookmarks) return orderedUnitItems;
    return orderedUnitItems.filter((item) => bookmarks.includes(item.id));
  }, [orderedUnitItems, showOnlyBookmarks, bookmarks]);

  const safeIndex =
    visibleItems.length > 0 ? Math.min(currentIndex, visibleItems.length - 1) : 0;
  const currentItem = visibleItems[safeIndex];

  const selectUnit = useCallback(
    (unit) => {
      setSelectedUnit(unit);
      setCurrentIndex(0);
      if (isRandom) {
        const nextUnitItems = (allItems || []).filter((item) => item.day === unit);
        setShuffledIds(shuffleArray(nextUnitItems).map((item) => item.id));
      } else {
        setShuffledIds(null);
      }
    },
    [allItems, isRandom]
  );

  const toggleRandom = useCallback(() => {
    setIsRandom((prev) => {
      const next = !prev;
      setShuffledIds(next ? shuffleArray(unitItems).map((item) => item.id) : null);
      return next;
    });
    setCurrentIndex(0);
  }, [unitItems]);

  const toggleBookmarksOnly = useCallback(() => {
    setShowOnlyBookmarks((prev) => !prev);
    setCurrentIndex(0);
  }, []);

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
    currentItem,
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
