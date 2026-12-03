'use client';

import { useState } from 'react';
import Flashcard from './Flashcard';
import { AppTitle, TabBar, OptionsBar, CardNavigation } from './StudyControls';
import { useCardDeck } from '../hooks/useCardDeck';
import styles from './StudyView.module.css';

const STUDY_CONFIG = {
  vocabulary: {
    defaultTab: 'shadowing',
    tabs: [
      { id: 'flashcards', label: 'Flashcard' },
      { id: 'shadowing', label: 'English' },
      { id: 'reflex', label: 'Korean' },
    ],
    unitLabel: 'Day',
    showRandomToggle: true,
    emptyTarget: '단어',
  },
  novel: {
    defaultTab: 'flashcards',
    tabs: [
      { id: 'flashcards', label: 'Flashcard' },
      { id: 'english', label: 'English' },
      { id: 'korean', label: 'Korean' },
    ],
    unitLabel: 'Chapter',
    showRandomToggle: false,
    emptyTarget: '문장',
  },
};

export default function StudyView({ bookType = 'vocabulary', allItems, onGoHome }) {
  const config = STUDY_CONFIG[bookType] || STUDY_CONFIG.vocabulary;
  const isNovel = bookType === 'novel';

  const [activeTab, setActiveTab] = useState(config.defaultTab);
  const {
    selectedUnit,
    selectUnit,
    totalUnits,
    unitItems,
    visibleItems,
    currentItem,
    currentIndex,
    isRandom,
    toggleRandom,
    showOnlyBookmarks,
    toggleBookmarksOnly,
    handleNext,
    handlePrev,
    toggleBookmark,
    isBookmarked,
  } = useCardDeck(allItems);

  const isReaderMode = isNovel && activeTab !== 'flashcards';
  const cardItem =
    currentItem && isNovel
      ? { id: currentItem.id, word: currentItem.eng, meaning: currentItem.kor }
      : currentItem;

  return (
    <div className="app-container">
      <AppTitle onClick={onGoHome} />

      <TabBar tabs={config.tabs} activeTab={activeTab} onChange={setActiveTab} />

      <OptionsBar
        unitLabel={config.unitLabel}
        totalUnits={totalUnits}
        selectedUnit={selectedUnit}
        onSelectUnit={selectUnit}
        showBookmarkFilter={!isReaderMode}
        showOnlyBookmarks={showOnlyBookmarks}
        onToggleBookmarks={toggleBookmarksOnly}
        showRandomToggle={config.showRandomToggle}
        isRandom={isRandom}
        onToggleRandom={toggleRandom}
      />

      {isReaderMode ? (
        <article className={styles.readerPage}>
          {unitItems.length > 0 ? (
            unitItems.map((item) => (
              <p key={item.id} className={styles.paragraph}>
                {item[activeTab === 'english' ? 'eng' : 'kor']}
              </p>
            ))
          ) : (
            <p className="no-data-text">데이터가 존재하지 않습니다.</p>
          )}
        </article>
      ) : cardItem ? (
        <>
          <Flashcard
            key={`${bookType}-${activeTab}-${cardItem.id}`}
            type={isNovel ? 'flashcards' : activeTab}
            isNovel={isNovel}
            item={cardItem}
            isBookmarked={isBookmarked(cardItem.id)}
            toggleBookmark={toggleBookmark}
          />

          <CardNavigation
            currentIndex={currentIndex}
            totalCount={visibleItems.length}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        </>
      ) : (
        <p className="no-data-text">
          {showOnlyBookmarks
            ? `${config.unitLabel} ${selectedUnit}에 북마크된 ${config.emptyTarget}가 없습니다.`
            : '데이터가 존재하지 않습니다.'}
        </p>
      )}
    </div>
  );
}
