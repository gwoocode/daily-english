'use client';

import { useState, useCallback, useEffect } from 'react';
import styles from './Flashcard.module.css';

function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speak = useCallback((text) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, []);

  return { isSpeaking, speak };
}

function CardTopBar({ label, isBookmarked, onToggleBookmark }) {
  return (
    <div className={styles.cardTopBar}>
      <span className={styles.badgeLabel}>{label}</span>
      <button
        onClick={onToggleBookmark}
        className={`${styles.bookmarkBtn} ${isBookmarked ? styles.active : ''}`}
        title="북마크 토글"
      >
        {isBookmarked ? '★' : '☆'}
      </button>
    </div>
  );
}

function AudioButton({ text, label = '🔊 Listen', isSpeaking, onSpeak }) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onSpeak(text);
      }}
      className={`${styles.audioButton} ${isSpeaking ? styles.speaking : ''}`}
    >
      {label}
    </button>
  );
}

export default function Flashcard({
  type,
  item,
  isBookmarked,
  toggleBookmark,
  isNovel = false,
}) {
  const [isFlipped, setIsFlipped] = useState(false);
  const { isSpeaking, speak } = useSpeech();

  const examplesList =
    item?.examples ||
    (item?.exampleEng ? [{ eng: item.exampleEng, kor: item.exampleKor }] : []);
  const firstExample = examplesList[0] || { eng: '', kor: '' };

  const handleBookmarkClick = (e) => {
    e.stopPropagation();
    toggleBookmark(item.id);
  };

  return (
    <div className={styles.cardWrapper} onClick={() => setIsFlipped((prev) => !prev)}>
      <div className={`${styles.cardInner} ${isFlipped ? styles.isFlipped : ''}`}>
        {/* 앞면 */}
        <div className={styles.cardFront}>
          <CardTopBar
            label="FRONT"
            isBookmarked={isBookmarked}
            onToggleBookmark={handleBookmarkClick}
          />

          <div className={styles.cardContentCenter}>
            {type === 'shadowing' && (
              <>
                <p className={styles.textBody}>{`"${firstExample.eng}"`}</p>
                <AudioButton text={firstExample.eng} isSpeaking={isSpeaking} onSpeak={speak} />
              </>
            )}

            {type === 'reflex' && (
              <p className={styles.textBody}>{`"${firstExample.kor}"`}</p>
            )}

            {type === 'flashcards' && (
              isNovel ? (
                <>
                  <p className={styles.textBody}>{`"${item.word}"`}</p>
                  <AudioButton text={item.word} isSpeaking={isSpeaking} onSpeak={speak} />
                </>
              ) : (
                <>
                  <h2 className={styles.textTitle}>{item.word}</h2>
                  <AudioButton
                    text={item.word}
                    label="🔊 Pronounce"
                    isSpeaking={isSpeaking}
                    onSpeak={speak}
                  />
                </>
              )
            )}
          </div>
        </div>

        {/* 뒷면 */}
        <div className={styles.cardBack}>
          <CardTopBar
            label="ANSWER & DETAILS"
            isBookmarked={isBookmarked}
            onToggleBookmark={handleBookmarkClick}
          />

          <div className={styles.cardContentCenter}>
            {type === 'shadowing' && (
              <p className={styles.textBody}>{firstExample.kor}</p>
            )}

            {type === 'reflex' && (
              <>
                <p className={`${styles.textBody} ${styles.textGreen}`}>
                  {`"${firstExample.eng}"`}
                </p>
                <AudioButton text={firstExample.eng} isSpeaking={isSpeaking} onSpeak={speak} />
              </>
            )}

            {type === 'flashcards' && (
              isNovel ? (
                <p className={styles.textBody}>{item.meaning}</p>
              ) : (
                <div className={styles.backContainer}>
                  <div>
                    <span className={styles.meaningLabel}>Meaning</span>
                    <p className={styles.meaningValue}>{item.meaning}</p>
                  </div>

                  {examplesList.length > 0 && (
                    <div className={styles.examplesBox}>
                      {examplesList.map((ex, idx) => (
                        <div
                          key={idx}
                          className={`${styles.exampleItem} ${idx > 0 ? styles.bordered : ''}`}
                        >
                          <div className={styles.exampleHeader}>
                            <span className={styles.exampleNum}>#{idx + 1} EXAMPLE</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                speak(ex.eng);
                              }}
                              className={styles.audioLink}
                            >
                              🔊 Listen
                            </button>
                          </div>
                          <p className={styles.exampleEng}>{`"${ex.eng}"`}</p>
                          <p className={styles.exampleKor}>{ex.kor}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
