'use client';

import { useState } from 'react';
import StudyView from './StudyView';
import { AppTitle } from './StudyControls';
import styles from './LibraryHome.module.css';

export default function LibraryHome({ booksMeta, booksData }) {
  const [selectedBook, setSelectedBook] = useState(null);

  if (selectedBook) {
    return (
      <StudyView
        key={selectedBook.id}
        bookType={selectedBook.type}
        allItems={booksData[selectedBook.id] || []}
        onGoHome={() => setSelectedBook(null)}
      />
    );
  }

  return (
    <div className="app-container">
      <AppTitle />

      <div className={styles.bookGrid}>
        {booksMeta.map((book) => {
          const itemCount = (booksData[book.id] || []).length;
          return (
            <button
              key={book.id}
              onClick={() => setSelectedBook(book)}
              className={styles.bookCard}
            >
              <div className={styles.bookCardInfo}>
                <span className={styles.bookCardTitle}>{book.title}</span>
                <span className={styles.bookCardMeta}>
                  {itemCount > 0 ? `총 ${itemCount}개 항목` : '준비 중'}
                </span>
              </div>
              <span className={styles.bookBadge}>{book.category}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
