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
  // Gentle, non-clinical feedback
  // --------------------------------------------------

  const getFeedback = () => {
    if (isPerfect) {
      return {
        title: '🌟 Wonderful recall today!',
        detail: `You remembered all ${targetCount} objects.`,
        tip: 'You are comfortable with this level. Keep going at your own pace.'
      };
    }

    const responseSlow = Number(responseTimeMs || 0) >= 15000;
    const missedOnly = missedCount > 0 && incorrectCount === 0;
    const selectedMistakes = incorrectCount > 0;

    if (selectedMistakes && missedCount > 0) {
      return {
        title: '🌱 A little practice can help',
        detail: `You remembered ${correctCount} of ${targetCount} objects, with some missed and some extra choices.`,
        tip: responseSlow
          ? 'Take a little more time to look at each object before choosing.'
          : 'Try saying the object names quietly while you look at them.'
      };
    }

    if (selectedMistakes) {
      return {
        title: '💚 Good effort!',
        detail: `You remembered ${correctCount} of ${targetCount} objects and made ${incorrectCount} extra choice${incorrectCount === 1 ? '' : 's'}.`,
        tip: responseSlow
          ? 'Try slowing down slightly and check each choice before submitting.'
          : 'Focus on the objects you saw first, then choose only those you remember.'
      };
    }

    if (missedOnly) {
      return {
        title: '🌼 You are doing well',
        detail: `You remembered ${correctCount} of ${targetCount} objects and missed ${missedCount} object${missedCount === 1 ? '' : 's'}.`,
        tip: responseSlow
          ? 'Taking a little more time during the looking stage may help.'
          : 'Try grouping the objects into small sets while you look.'
      };
    }

    return {
      title: '🌼 Nice try!',
      detail: `You remembered ${correctCount} of ${targetCount} objects.`,
      tip: 'Keep practicing at a comfortable pace. Every round is a chance to practice recall.'
    };
  };

  const getResponseFeedback = () => {
    if (!responseTimeMs || responseTimeMs <= 0) {
      return '';
    }

    if (responseTimeMs < 5000) {
      return 'You responded quickly.';
    }

    if (responseTimeMs <= 15000) {
      return 'You took a comfortable amount of time.';
    }

    return 'You took your time, which is completely okay.';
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
          WHAT HAPPENED + GENTLE FEEDBACK
      ========================== */}

      <div
        style={{
          width: '100%',
          maxWidth: '780px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          marginTop: '4px',
          textAlign: 'left'
        }}
      >
        <div
          style={{
            width: '100%',
            padding: '18px 20px',
            borderRadius: '18px',
            border: '1px solid #cbd5e1',
            background: 'var(--bg-card)',
            boxSizing: 'border-box'
          }}
        >
          <h3
            style={{
              margin: '0 0 12px',
              fontSize: 'var(--font-lg)',
              fontWeight: 900,
              color: 'var(--text-main)'
            }}
          >
            🧠 What happened?
          </h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '10px'
            }}
          >
            <div
              style={{
                padding: '12px 14px',
                borderRadius: '14px',
                background: '#f0fdf4',
                border: '1px solid #bbf7d0'
              }}
            >
              <strong style={{ display: 'block' }}>
                ✅ Remembered
              </strong>
              <span>
                {correctCount} of {targetCount}
              </span>
            </div>

            <div
              style={{
                padding: '12px 14px',
                borderRadius: '14px',
                background: missedCount > 0 ? '#fff7ed' : '#f8fafc',
                border: '1px solid #fed7aa'
              }}
            >
              <strong style={{ display: 'block' }}>
                {missedCount > 0 ? '❌ Missed' : '✅ Missed'}
              </strong>
              <span>
                {missedCount}{' '}
                {missedCount === 1 ? 'object' : 'objects'}
              </span>
            </div>

            <div
              style={{
                padding: '12px 14px',
                borderRadius: '14px',
                background: incorrectCount > 0 ? '#fff7ed' : '#f8fafc',
                border: '1px solid #fed7aa'
              }}
            >
              <strong style={{ display: 'block' }}>
                {incorrectCount > 0
                  ? '⚠️ Extra choices'
                  : '✅ Extra choices'}
              </strong>
              <span>
                {incorrectCount}{' '}
                {incorrectCount === 1 ? 'selection' : 'selections'}
              </span>
            </div>
          </div>

          {(missedCount > 0 || incorrectCount > 0) && (
            <div style={{ marginTop: '14px' }}>
              <p
                style={{
                  margin: '0 0 8px',
                  fontWeight: 800,
                  color: 'var(--text-main)'
                }}
              >
                🔎 Where did I lose points?
              </p>

              {missedCount > 0 && (
                <p
                  style={{
                    margin: '4px 0',
                    color: 'var(--text-muted)',
                    lineHeight: 1.5
                  }}
                >
                  <strong>Missed:</strong>{' '}
                  {targetItems
                    .filter(
                      (target) =>
                        !selectedItems.some(
                          (selected) => selected.id === target.id
                        )
                    )
                    .map(
                      (item) =>
                        item.name || item.label || item.title || item.id
                    )
                    .join(', ')}
                </p>
              )}

              {incorrectCount > 0 && (
                <p
                  style={{
                    margin: '4px 0',
                    color: 'var(--text-muted)',
                    lineHeight: 1.5
                  }}
                >
                  <strong>Chosen by mistake:</strong>{' '}
                  {selectedItems
                    .filter(
                      (selected) =>
                        !targetItems.some(
                          (target) => target.id === selected.id
                        )
                    )
                    .map(
                      (item) =>
                        item.name || item.label || item.title || item.id
                    )
                    .join(', ')}
                </p>
              )}
            </div>
          )}

          {getResponseFeedback() && (
            <p
              style={{
                margin: '12px 0 0',
                color: 'var(--text-muted)',
                fontSize: 'var(--font-sm)'
              }}
            >
              ⏱️ {getResponseFeedback()}
            </p>
          )}
        </div>

        <div
          style={{
            width: '100%',
            padding: '18px 20px',
            borderRadius: '18px',
            background: 'var(--color-primary-light)',
            border: '1px solid var(--color-primary)',
            boxSizing: 'border-box'
          }}
        >
          {(() => {
            const feedback = getFeedback();

            return (
              <>
                <h3
                  style={{
                    margin: '0 0 8px',
                    fontSize: 'var(--font-lg)',
                    fontWeight: 900,
                    color: 'var(--text-main)'
                  }}
                >
                  {feedback.title}
                </h3>

                <p
                  style={{
                    margin: '0 0 8px',
                    color: 'var(--text-main)',
                    lineHeight: 1.5
                  }}
                >
                  {feedback.detail}
                </p>

                <p
                  style={{
                    margin: 0,
                    color: 'var(--text-main)',
                    fontWeight: 700,
                    lineHeight: 1.5
                  }}
                >
                  💡 {feedback.tip}
                </p>
              </>
            );
          })()}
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