'use client';

import styles from './StudyControls.module.css';

export function AppTitle({ title = 'Daily English', onClick }) {
  return (
    <h1
      className={`${styles.title} ${onClick ? styles.clickable : ''}`}
      onClick={onClick}
      title={onClick ? '홈으로' : undefined}
    >
      {title}
    </h1>
  );
}

export function TabBar({ tabs, activeTab, onChange }) {
  return (
    <div className={styles.tabGroup}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`${styles.tabButton} ${activeTab === tab.id ? styles.active : ''}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function OptionsBar({
  unitLabel,
  totalUnits,
  selectedUnit,
  onSelectUnit,
  showBookmarkFilter = true,
  showOnlyBookmarks = false,
  onToggleBookmarks,
  showRandomToggle = false,
  isRandom = false,
  onToggleRandom,
}) {
  return (
    <div className={styles.optionsBar}>
      <select
        value={selectedUnit}
        onChange={(e) => onSelectUnit(Number(e.target.value))}
        className={styles.unitSelect}
      >
        {Array.from({ length: totalUnits }, (_, i) => i + 1).map((unit) => (
          <option key={unit} value={unit}>
            {unitLabel} {unit}
          </option>
        ))}
      </select>

      {(showBookmarkFilter || showRandomToggle) && (
        <div className={styles.buttonGroup}>
          {showBookmarkFilter && (
            <button
              onClick={onToggleBookmarks}
              className={`${styles.optionButton} ${styles.bookmarkFilterButton} ${
                showOnlyBookmarks ? styles.active : ''
              }`}
            >
              ★
            </button>
          )}

          {showRandomToggle && (
            <button
              onClick={onToggleRandom}
              className={`${styles.optionButton} ${isRandom ? styles.active : ''}`}
            >
              <span className="material-icons">
                {isRandom ? 'shuffle' : 'repeat'}
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function CardNavigation({ currentIndex, totalCount, onPrev, onNext }) {
  const progressPercent = totalCount > 0 ? ((currentIndex + 1) / totalCount) * 100 : 0;

  return (
    <div className={styles.bottomNav}>
      <button onClick={onPrev} className={styles.navButton}>
        ← Prev
      </button>

      <div className={styles.counterContainer}>
        <span className={styles.counterText}>
          {currentIndex + 1} / {totalCount}
        </span>
        <div className={styles.progressBarContainer}>
          <div
            className={styles.progressBarFill}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <button onClick={onNext} className={`${styles.navButton} ${styles.primary}`}>
        Next →
      </button>
    </div>
  );
}
