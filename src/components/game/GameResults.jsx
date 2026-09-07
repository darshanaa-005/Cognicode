import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  RotateCcw,
  Home
} from 'lucide-react';

import GameCard from './GameCard';
import { soundManager } from '../../utils/audio';
import { t } from '../../utils/i18n';

export default function GameResults({
  resultData,
  onNextRound,
  onGoHome,
  onViewProgress,
  voiceEnabled,
  language
}) {
  const {
    correctCount,
    incorrectCount,
    missedCount,
    targetCount,
    accuracy,
    responseTimeMs,
    difficulty,
    targetItems,
    selectedItems,
    allOptionItems
  } = resultData;

  const responseTimeSec = (
    responseTimeMs / 1000
  ).toFixed(1);

  const isPerfect = accuracy === 100;

  // --------------------------------------------------
  // Difficulty translation
  // --------------------------------------------------

  const getDifficultyLabel = () => {
    if (difficulty === 'easy') {
      return t(language, 'easyLevel');
    }

    if (difficulty === 'medium') {
      return t(language, 'mediumLevel');
    }

    return t(language, 'hardLevel');
  };

  // --------------------------------------------------
  // Result headline
  // --------------------------------------------------

  const getHeadline = () => {
    if (isPerfect) {
      return `🌟 ${t(language, 'outstandingMemory')}`;
    }

    if (accuracy >= 70) {
      return `👏 ${t(language, 'greatJob')}`;
    }

    return `💪 ${t(language, 'goodEffort')}`;
  };

  // --------------------------------------------------
  // Result subtitle
  // --------------------------------------------------

  const getSubtitle = () => {
    if (isPerfect) {
      return t(language, 'perfectResult').replace(
        '{count}',
        targetCount
      );
    }

    if (accuracy >= 70) {
      return t(language, 'goodResult')
        .replace('{correct}', correctCount)
        .replace('{total}', targetCount);
    }

    return t(language, 'keepGoing');
  };

  // --------------------------------------------------
  // Celebration + voice
  // --------------------------------------------------

  useEffect(() => {
    if (isPerfect) {
      soundManager.playCelebration();

      confetti({
        particleCount: 70,
        spread: 70,
        origin: {
          y: 0.6
        }
      });

      if (voiceEnabled) {
        soundManager.speak(
          `${t(
            language,
            'wonderfulJob'
          )} ${t(
            language,
            'achievedAccuracy'
          )
            .replace('{accuracy}', 100)
            .replace(
              '{time}',
              responseTimeSec
            )}`
        );
      }
    } else {
      soundManager.playSuccess();

      if (voiceEnabled) {
        soundManager.speak(
          `${t(
            language,
            'greatEffortVoice'
          )} ${t(
            language,
            'foundObjects'
          )
            .replace(
              '{correct}',
              correctCount
            )
            .replace(
              '{total}',
              targetCount
            )}`
        );
      }
    }
  }, [
    isPerfect,
    accuracy,
    responseTimeSec,
    voiceEnabled,
    language,
    correctCount,
    targetCount
  ]);

  return (
    <div
      className="results-card"
      role="region"
      aria-label={t(
        language,
        'gameRoundResults'
      )}
    >

      {/* =========================
          CELEBRATION ICON
      ========================== */}

      <div
        className="celebration-icon"
        aria-hidden="true"
      >
        {isPerfect ? '🎉' : '⭐'}
      </div>

      {/* =========================
          RESULT MESSAGE
      ========================== */}

      <div>

        <h2 className="results-headline">
          {getHeadline()}
        </h2>

        <p className="results-subtext">
          {getSubtitle()}
        </p>

      </div>

      {/* =========================
          METRICS
      ========================== */}

      <div className="metrics-grid">

        {/* Correct Answers */}
        <div className="metric-box">

          <span className="metric-label">
            {t(
              language,
              'correctAnswers'
            )}
          </span>

          <span
            className="metric-value"
            style={{
              color:
                'var(--color-success)'
            }}
          >
            {correctCount} / {targetCount}
          </span>

        </div>

        {/* Mistakes / Missed */}
        <div className="metric-box">

          <span className="metric-label">
            {t(
              language,
              'mistakesMissed'
            )}
          </span>

          <span
            className="metric-value"
            style={{
              color:
                incorrectCount +
                  missedCount ===
                0
                  ? 'var(--color-success)'
                  : 'var(--color-warning)'
            }}
          >
            {incorrectCount +
              missedCount}
          </span>

        </div>

        {/* Response Time */}
        <div className="metric-box">

          <span className="metric-label">
            {t(
              language,
              'responseTime'
            )}
          </span>

          <span className="metric-value">
            {responseTimeSec}s
          </span>

        </div>

        {/* Difficulty */}
        <div className="metric-box">

          <span className="metric-label">
            {t(
              language,
              'difficulty'
            )}
          </span>

          <span
            className="metric-value"
            style={{
              fontSize:
                'var(--font-xl)'
            }}
          >
            {getDifficultyLabel()}
          </span>

        </div>

        {/* Accuracy */}
        <div className="metric-box">

          <span className="metric-label">
            {t(
              language,
              'accuracy'
            )}
          </span>

          <span className="metric-value">
            {accuracy}%
          </span>

        </div>

      </div>

      {/* =========================
          VISUAL REVIEW
      ========================== */}

      <div
        style={{
          width: '100%',
          maxWidth: '780px',
          textAlign: 'left',
          marginTop: '12px'
        }}
      >

        <h3
          style={{
            fontSize:
              'var(--font-lg)',
            fontWeight: 800,
            marginBottom: '12px',
            color:
              'var(--text-main)'
          }}
        >
          {t(
            language,
            'reviewTray'
          )}
        </h3>

        <div
          className="tray-grid"
          style={{
            gridTemplateColumns:
              'repeat(auto-fit, minmax(140px, 1fr))'
          }}
        >

          {allOptionItems.map(
            (item) => {

              const isTarget =
                targetItems.some(
                  (target) =>
                    target.id ===
                    item.id
                );

              const isSelected =
                selectedItems.some(
                  (selected) =>
                    selected.id ===
                    item.id
                );

              let status = null;

              if (
                isTarget &&
                isSelected
              ) {
                status = 'correct';
              } else if (
                !isTarget &&
                isSelected
              ) {
                status = 'incorrect';
              } else if (
                isTarget &&
                !isSelected
              ) {
                status = 'missed';
              }

              return (
                <GameCard
                  key={item.id}
                  item={item}
                  status={status}
                  disabled={true}
                />
              );
            }
          )}

        </div>

      </div>

      {/* =========================
          ACTION BUTTONS
      ========================== */}

      <div
        className="game-action-bar"
        style={{
          width: '100%',
          marginTop: '16px'
        }}
      >

        {/* Next Round */}
        <button
          className="btn-primary-action"
          onClick={() => {
            soundManager.playTap();
            onNextRound();
          }}
          aria-label={t(
            language,
            'playAnotherRound'
          )}
        >
          <RotateCcw size={24} />

          <span>
            {t(
              language,
              'playNextRound'
            )}
          </span>
        </button>

        {/* Progress */}
        <button
          className="btn-secondary-action"
          onClick={() => {
            soundManager.playTap();
            onViewProgress();
          }}
          aria-label={t(
            language,
            'viewUpdatedProgress'
          )}
        >
          <Award size={22} />

          <span>
            {t(
              language,
              'viewMyProgress'
            )}
          </span>
        </button>

        {/* Home */}
        <button
          className="btn-secondary-action"
          onClick={() => {
            soundManager.playTap();
            onGoHome();
          }}
          aria-label={t(
            language,
            'returnHome'
          )}
        >
          <Home size={22} />

          <span>
            {t(
              language,
              'goHome'
            )}
          </span>
        </button>

      </div>

    </div>
  );
}