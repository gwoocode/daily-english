'use client';

import { useState, useMemo } from 'react';
import Flashcard from './Flashcard';
import { useBookmarks } from '../hooks/useBookmarks';

export default function NovelView({ allSentences, onGoHome }) {
  const [activeTab, setActiveTab] = useState('flashcards'); // 'flashcards' | 'english' | 'korean'
  const [selectedChapter, setSelectedChapter] = useState(1);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showOnlyBookmarks, setShowOnlyBookmarks] = useState(false);

  const { bookmarks, toggleBookmark, isBookmarked } = useBookmarks();

  const totalChapters = useMemo(() => {
    if (!allSentences || allSentences.length === 0) return 1;
    return Math.max(...allSentences.map((item) => item.day || 1));
  }, [allSentences]);

  const chapterSentences = useMemo(() => {
    if (!allSentences) return [];
    return allSentences.filter((item) => item.day === selectedChapter);
  }, [allSentences, selectedChapter]);

  const cardList = useMemo(() => {
    if (showOnlyBookmarks) {
      return chapterSentences.filter((item) => bookmarks.includes(item.id));
    }
    return chapterSentences;
  }, [chapterSentences, showOnlyBookmarks, bookmarks]);

  const currentItem = cardList[currentIndex];

  const handleNext = () => {
    if (cardList.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % cardList.length);
  };

  const handlePrev = () => {
    if (cardList.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + cardList.length) % cardList.length);
  };

  return (
    <div className="app-container">
      {/* 상단 헤더: Daily English + 홈 아이콘 버튼 */}
      <div className="app-header-bar">
        <div style={{ width: '40px' }} />
        <h1 className="app-title" style={{ margin: 0 }}>Daily English</h1>
        <button onClick={onGoHome} className="icon-home-button" title="홈으로">
          <span className="material-icons">home</span>
        </button>
      </div>

      {/* 탭 컨트롤러 */}
      <div className="tab-group">
        <button
          onClick={() => setActiveTab('flashcards')}
          className={`tab-button ${activeTab === 'flashcards' ? 'active' : ''}`}
        >
          Flashcard
        </button>
        <button
          onClick={() => setActiveTab('english')}
          className={`tab-button ${activeTab === 'english' ? 'active' : ''}`}
        >
          English
        </button>
        <button
          onClick={() => setActiveTab('korean')}
          className={`tab-button ${activeTab === 'korean' ? 'active' : ''}`}
        >
          Korean
        </button>
      </div>

      {/* 상단 옵션 바 */}
      <div className="options-bar">
        <div className="day-select-group">
          <select
            value={selectedChapter}
            onChange={(e) => {
              setSelectedChapter(Number(e.target.value));
              setCurrentIndex(0);
            }}
            className="day-select"
          >
            {Array.from({ length: totalChapters }, (_, i) => i + 1).map((ch) => (
              <option key={ch} value={ch}>
                Chapter {ch}
              </option>
            ))}
          </select>
        </div>

        {activeTab === 'flashcards' && (
          <div className="options-button-group">
            <button
              onClick={() => {
                setShowOnlyBookmarks(!showOnlyBookmarks);
                setCurrentIndex(0);
              }}
              className={`shuffle-button bookmark-filter-button ${showOnlyBookmarks ? 'active' : ''}`}
            >
              ★
            </button>
          </div>
        )}
      </div>

      {/* 1. 플래시카드 모드 (책 문장 전용 스타일 적용) */}
      {activeTab === 'flashcards' && (
        currentItem ? (
          <>
            <Flashcard
              key={`novel-${currentItem.id}`}
              type="flashcards"
              isNovel={true}
              item={{
                id: currentItem.id,
                word: currentItem.eng,
                meaning: currentItem.kor,
              }}
              isBookmarked={isBookmarked(currentItem.id)}
              toggleBookmark={toggleBookmark}
            />

            <div className="bottom-nav">
              <button onClick={handlePrev} className="nav-button">
                ← Prev
              </button>

              <div className="counter-container">
                <span className="counter-text">
                  {currentIndex + 1} / {cardList.length}
                </span>
                <div className="progress-bar-container">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${((currentIndex + 1) / cardList.length) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <button onClick={handleNext} className="nav-button primary">
                Next →
              </button>
            </div>
          </>
        ) : (
          <p className="no-data-text">
            {showOnlyBookmarks
              ? `Chapter ${selectedChapter}에 북마크된 문장이 없습니다.`
              : '데이터가 존재하지 않습니다.'}
          </p>
        )
      )}

      {/* 2. English 탭: 책 본문 뷰 */}
      {activeTab === 'english' && (
        <article className="ebook-reader-page">
          <div className="ebook-chapter-heading">Chapter {selectedChapter}</div>
          {chapterSentences.length > 0 ? (
            chapterSentences.map((item) => (
              <p key={item.id} className="ebook-paragraph">
                {item.eng}
              </p>
            ))
          ) : (
            <p className="no-data-text">데이터가 존재하지 않습니다.</p>
          )}
        </article>
      )}

      {/* 3. Korean 탭: 책 본문 뷰 */}
      {activeTab === 'korean' && (
        <article className="ebook-reader-page">
          <div className="ebook-chapter-heading">Chapter {selectedChapter}</div>
          {chapterSentences.length > 0 ? (
            chapterSentences.map((item) => (
              <p key={item.id} className="ebook-paragraph">
                {item.kor}
              </p>
            ))
          ) : (
            <p className="no-data-text">데이터가 존재하지 않습니다.</p>
          )}
        </article>
      )}
    </div>
  );
}