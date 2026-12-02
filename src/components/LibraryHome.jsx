'use client';

import { useState } from 'react';
import MainView from './MainView';
import NovelView from './NovelView';

export default function LibraryHome({ booksMeta, booksData }) {
  const [selectedBook, setSelectedBook] = useState(null);

  // 단어장 타입 선택 시
  if (selectedBook?.type === 'vocabulary') {
    return (
      <MainView
        bookTitle={selectedBook.title}
        allCards={booksData[selectedBook.id] || []}
        onGoHome={() => setSelectedBook(null)}
      />
    );
  }

  // 원서 리딩 타입 선택 시
  if (selectedBook?.type === 'novel') {
    return (
      <NovelView
        bookTitle={selectedBook.title}
        allSentences={booksData[selectedBook.id] || []}
        onGoHome={() => setSelectedBook(null)}
      />
    );
  }

  // 기본 홈(서재) 화면
  return (
    <div className="app-container">
      <h1 className="app-title">Daily English</h1>

      <div className="book-grid">
        {booksMeta.map((book) => {
          const itemCount = (booksData[book.id] || []).length;
          return (
            <button
              key={book.id}
              onClick={() => setSelectedBook(book)}
              className="book-card"
            >
              <div className="book-card-info">
                <span className="book-card-title">{book.title}</span>
                <span className="book-card-meta">
                  {itemCount > 0 ? `총 ${itemCount}개 항목` : '준비 중'}
                </span>
              </div>
              <span className="book-badge">{book.category}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}