import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Play,
  Pause,
  CheckCircle2,
  Clock,
  EyeOff
} from 'lucide-react';

import {
  FAMILIAR_OBJECTS,
  DIFFICULTY_CONFIG
} from '../../data/familiarObjects';

import GameCard from './GameCard';
import GameResults from './GameResults';

import { soundManager } from '../../utils/audio';
import { t } from '../../utils/i18n';
import { getAdaptiveRecommendation } from '../../utils/adaptiveEngine';

// Fisher-Yates shuffle
const shuffleArray = (array) => {
  const arr = [...array];

  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return arr;
};

export default function MemoryGame({
  onGoHome,
  onSaveSession,
  onViewProgress,
  voiceEnabled,
  language
}) {
  // Hidden adaptive complexity.
  // The patient never chooses a difficulty level.
  // Cognicode changes the challenge gradually after each round.
  const [complexityStep, setComplexityStep] = useState(0);

  const [gameState, setGameState] = useState('PRE_START');
  const [targetItems, setTargetItems] = useState([]);
  const [allOptionItems, setAllOptionItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);

  const [timeLeft, setTimeLeft] = useState(8);
  const [isTimerPaused, setIsTimerPaused] = useState(false);

  const recallStartTimeRef = useRef(0);

  const [roundNumber, setRoundNumber] = useState(1);
  const [lastResult, setLastResult] = useState(null);

  const getDifficultyTier = (step) => {
    if (step >= 5) return 'hard';
    if (step >= 3) return 'medium';
    return 'easy';
  };

  const clamp = (value, min, max) =>
    Math.min(max, Math.max(min, value));

  // Build seven small challenge steps from the existing
  // Easy / Medium / Hard configurations.
  const getComplexityConfig = (step) => {
    const safeStep = clamp(step, 0, 6);

    const easy = DIFFICULTY_CONFIG.easy || {};
    const medium = DIFFICULTY_CONFIG.medium || easy;
    const hard = DIFFICULTY_CONFIG.hard || medium;

    const progress = safeStep <= 3
      ? safeStep / 3
      : (safeStep - 3) / 3;

    const from = safeStep <= 3 ? easy : medium;
    const to = safeStep <= 3 ? medium : hard;

    const interpolate = (fromValue, toValue) => {
      const a = Number(fromValue || 0);
      const b = Number(toValue || a);
      return a + (b - a) * progress;
    };

    const targetCount = clamp(
      Math.round(
        interpolate(
          from.targetCount,
          to.targetCount
        )
      ),
      2,
      FAMILIAR_OBJECTS.length
    );

    const totalOptions = clamp(
      Math.max(
        targetCount + 1,
        Math.round(
          interpolate(
            from.totalOptions,
            to.totalOptions
          )
        )
      ),
      targetCount + 1,
      FAMILIAR_OBJECTS.length
    );

    // A little less viewing time makes the challenge gradually harder.
    const memorizeTimeSec = clamp(
      Math.round(
        interpolate(
          from.memorizeTimeSec,
          to.memorizeTimeSec
        )
      ),
      3,
      10
    );

    return {
      tier: getDifficultyTier(safeStep),
      targetCount,
      totalOptions,
      memorizeTimeSec
    };
  };

  const getNextComplexityStep = (result) => {
    const currentStep = complexityStep;
    const targetCount = Number(result?.targetCount || 0);
    const accuracy = Number(result?.accuracy || 0);
    const responseTimeMs = Number(result?.responseTimeMs || 0);
    const missedCount = Number(result?.missedCount || 0);

    // Strong, comfortable performance -> one small step harder.
    const comfortablePerformance =
      accuracy === 100 ||
      (accuracy >= 85 &&
        responseTimeMs > 0 &&
        responseTimeMs <= 15000);

    // Clear struggle -> one small step easier.
    const needsSupport =
      accuracy < 60 ||
      missedCount >= Math.max(1, Math.ceil(targetCount / 2)) ||
      responseTimeMs >= 25000;

    if (comfortablePerformance) {
      return clamp(currentStep + 1, 0, 6);
    }

    if (needsSupport) {
      return clamp(currentStep - 1, 0, 6);
    }

    // For borderline rounds, use the broader adaptive engine as
    // a gentle tie-breaker without ever jumping more than one step.
    try {
      const recommendation = getAdaptiveRecommendation();
      const recommendedDifficulty = recommendation?.difficulty;
      const recommendedTierStep =
        recommendedDifficulty === 'hard'
          ? 5
          : recommendedDifficulty === 'medium'
            ? 3
            : 0;

      if (recommendedTierStep > currentStep) {
        return clamp(currentStep + 1, 0, 6);
      }

      if (recommendedTierStep < currentStep) {
        return clamp(currentStep - 1, 0, 6);
      }
    } catch (error) {
      console.error(
        'Adaptive tie-breaker unavailable:',
        error
      );
    }

    return currentStep;
  };

  const configTierFromStep = (step) =>
    getDifficultyTier(step);

  // --------------------------------------------------
  // Start new round
  // --------------------------------------------------

  const startNewRound = (chosenStep = complexityStep) => {
    const config = getComplexityConfig(chosenStep);

    const shuffled = shuffleArray(FAMILIAR_OBJECTS);

    // Select target objects
    const targets = shuffled.slice(
      0,
      config.targetCount
    );

    // Select distractors
    const remaining = shuffled.slice(
      config.targetCount
    );

    const distractorCount =
      config.totalOptions -
      config.targetCount;

    const distractors = remaining.slice(
      0,
      distractorCount
    );

    // Mix targets and distractors
    const combined = shuffleArray([
      ...targets,
      ...distractors
    ]);

    setTargetItems(targets);
    setAllOptionItems(combined);
    setSelectedItems([]);

    setTimeLeft(config.memorizeTimeSec);
    setIsTimerPaused(false);
    setGameState('MEMORIZE');

    soundManager.playGentleAlert();

    if (voiceEnabled) {
      soundManager.speak(
        `${t(language, 'round')} ${roundNumber}. ${t(
          language,
          'voiceRemember'
        )}`
      );
    }
  };

  // --------------------------------------------------
  // Memorization timer
  // --------------------------------------------------

  useEffect(() => {
    let interval = null;

    if (
      gameState === 'MEMORIZE' &&
      !isTimerPaused &&
      timeLeft > 0
    ) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(interval);

            advanceToRecall();

            return 0;
          }

          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [
    gameState,
    isTimerPaused,
    timeLeft
  ]);

  // --------------------------------------------------
  // Move to recall stage
  // --------------------------------------------------

  const advanceToRecall = () => {
    setGameState('RECALL');

    recallStartTimeRef.current = Date.now();

    soundManager.playTap();

    if (voiceEnabled) {
      soundManager.speak(
        t(language, 'voiceRecall')
      );
    }
  };

  // --------------------------------------------------
  // Select / unselect object
  // --------------------------------------------------

  const handleToggleSelect = (item) => {
    soundManager.playTap();

    setSelectedItems((prev) => {
      const exists = prev.some(
        (i) => i.id === item.id
      );

      if (exists) {
        return prev.filter(
          (i) => i.id !== item.id
        );
      }

      return [...prev, item];
    });
  };

  // --------------------------------------------------
  // Check answers
  // --------------------------------------------------

  const handleSubmitAnswers = () => {
    const responseTimeMs =
      Date.now() -
      (recallStartTimeRef.current ||
        Date.now());

    const correctSelected =
      selectedItems.filter((selected) =>
        targetItems.some(
          (target) =>
            target.id === selected.id
        )
      );

    const incorrectSelected =
      selectedItems.filter(
        (selected) =>
          !targetItems.some(
            (target) =>
              target.id === selected.id
          )
      );

    const missedTargets =
      targetItems.filter(
        (target) =>
          !selectedItems.some(
            (selected) =>
              selected.id === target.id
          )
      );

    const correctCount =
      correctSelected.length;

    const incorrectCount =
      incorrectSelected.length;

    const missedCount =
      missedTargets.length;

    const targetCount =
      targetItems.length;

    const accuracy =
      targetCount > 0
        ? Math.round(
            (correctCount /
              targetCount) *
              100
          )
        : 0;

    const resultData = {
      roundNumber,
      difficulty: configTierFromStep(complexityStep),
      complexityStep,
      adaptive: true,
      targetCount,
      correctCount,
      incorrectCount,
      missedCount,
      accuracy,
      responseTimeMs,
      targetItems,
      selectedItems,
      allOptionItems,
      correctAnswers: correctCount,
      incorrectAnswers:
        incorrectCount + missedCount,
      attempts: 1
    };

    setLastResult(resultData);
    setGameState('RESULTS');

    if (onSaveSession) {
      onSaveSession(resultData);
    }
  };

  // --------------------------------------------------
  // Next round
  // --------------------------------------------------

  const handleNextRound = () => {
    const nextStep = getNextComplexityStep(lastResult);

    setComplexityStep(nextStep);

    setRoundNumber((prev) => prev + 1);

    startNewRound(nextStep);
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <main className="main-content">

      {/* =========================
          SCREEN HEADER
      ========================== */}

      <div className="screen-nav-bar">

        <h2 className="screen-headline">
          <span>🧠</span>{' '}

          {t(
            language,
            'familiarObjectsTitle'
          )}
        </h2>

        <button
          className="btn-nav-home"
          onClick={() => {
            soundManager.playTap();
            onGoHome();
          }}
          aria-label={t(
            language,
            'returnHome'
          )}
        >
          <ArrowLeft size={22} />

          <span>
            {t(
              language,
              'backToHome'
            )}
          </span>
        </button>

      </div>

      <div className="game-container">

        {/* =========================
            STAGE 1 — SETUP
        ========================== */}

        {gameState === 'PRE_START' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '28px',
              textAlign: 'center',
              alignItems: 'center'
            }}
          >
            <div
              className="instruction-banner"
              style={{ width: '100%' }}
            >
              <h3 className="instruction-title">
                🧠 {t(language, 'familiarObjectsTitle')}
              </h3>

              <p className="instruction-subtitle">
                Look carefully, remember what you see, and choose the objects you remember.
              </p>
            </div>

            <div
              style={{
                width: '100%',
                padding: '16px 20px',
                borderRadius: '16px',
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                color: '#166534',
                textAlign: 'left'
              }}
            >
              <strong>🌱 A comfortable challenge awaits</strong>
              <div
                style={{
                  marginTop: '5px',
                  fontSize: 'var(--font-sm)'
                }}
              >
                The game adjusts gently as you play. There is nothing you need to choose.
              </div>
            </div>

            <div className="game-action-bar">
              <button
                className="btn-primary-action"
                onClick={() => startNewRound(complexityStep)}
                aria-label={t(
                  language,
                  'startMemoryGame'
                )}
              >
                <Play
                  size={26}
                  fill="currentColor"
                />

                <span>
                  {t(
                    language,
                    'startExercise'
                  )}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* =========================
            STAGE 2 — MEMORIZE
        ========================== */}

        {gameState === 'MEMORIZE' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '24px'
            }}
          >

            <div className="game-status-bar">

              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  alignItems:
                    'center'
                }}
              >

                <span className="game-badge">
                  {t(
                    language,
                    'round'
                  )}{' '}
                  {roundNumber}
                </span>


              </div>

              <div className="game-timer-wrapper">

                <div className="game-timer-pill">

                  <Clock size={22} />

                  <span>
                    {t(
                      language,
                      'memorizeTime'
                    )}
                    : {timeLeft}s
                  </span>

                </div>

                <button
                  className="btn-control"
                  onClick={() => {
                    soundManager.playTap();

                    setIsTimerPaused(
                      !isTimerPaused
                    );
                  }}
                  title={
                    isTimerPaused
                      ? t(
                          language,
                          'resumeTimer'
                        )
                      : t(
                          language,
                          'pauseTimer'
                        )
                  }
                >

                  {isTimerPaused ? (
                    <Play size={18} />
                  ) : (
                    <Pause size={18} />
                  )}

                  <span>
                    {isTimerPaused
                      ? t(
                          language,
                          'resume'
                        )
                      : t(
                          language,
                          'pause'
                        )}
                  </span>

                </button>

              </div>

            </div>

            {/* Instruction */}

            <div className="instruction-banner">

              <h3 className="instruction-title">

                👀{' '}

                {t(
                  language,
                  'lookRemember'
                )}{' '}

                {targetItems.length}{' '}

                {t(
                  language,
                  'objects'
                )}:

              </h3>

              <p className="instruction-subtitle">
                {t(
                  language,
                  'memorizeSubtitle'
                )}
              </p>

            </div>

            {/* Objects */}

            <div
              className="tray-grid"
              role="region"
              aria-label={t(
                language,
                'objectsToRemember'
              )}
            >

              {targetItems.map(
                (item) => (
                  <GameCard
                    key={item.id}
                    item={item}
                    disabled={true}
                  />
                )
              )}

            </div>

            {/* Ready */}

            <div className="game-action-bar">

              <button
                className="btn-primary-action"
                onClick={
                  advanceToRecall
                }
                aria-label={t(
                  language,
                  'hideAndRecall'
                )}
              >

                <EyeOff size={24} />

                <span>
                  {t(
                    language,
                    'readyHideObjects'
                  )}
                </span>

              </button>

            </div>

          </div>
        )}

        {/* =========================
            STAGE 3 — RECALL
        ========================== */}

        {gameState === 'RECALL' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '24px'
            }}
          >

            <div className="game-status-bar">

              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  alignItems:
                    'center'
                }}
              >

                <span className="game-badge">
                  {t(
                    language,
                    'round'
                  )}{' '}
                  {roundNumber}
                </span>

                <span
                  className="game-badge"
                  style={{
                    background:
                      '#e0f2fe',
                    borderColor:
                      '#0284c7',
                    color:
                      '#0369a1',
                    fontWeight: 800
                  }}
                >

                  {t(
                    language,
                    'selected'
                  )}

                  : {selectedItems.length}{' '}

                  {t(
                    language,
                    'of'
                  )}{' '}

                  {targetItems.length}

                </span>

              </div>

              <span className="game-badge">
                ⏱️{' '}

                {t(
                  language,
                  'takingYourTime'
                )}
              </span>

            </div>

            {/* Recall instruction */}

            <div className="instruction-banner">

              <h3 className="instruction-title">

                ❓{' '}

                {t(
                  language,
                  'whichObjects'
                )}

              </h3>

              <p className="instruction-subtitle">
                {t(
                  language,
                  'recallSubtitle'
                )}
              </p>

            </div>

            {/* Options */}

            <div
              className="tray-grid"
              role="group"
              aria-label={t(
                language,
                'selectObjects'
              )}
            >

              {allOptionItems.map(
                (item) => {

                  const isSelected =
                    selectedItems.some(
                      (s) =>
                        s.id ===
                        item.id
                    );

                  return (
                    <GameCard
                      key={item.id}
                      item={item}
                      selectable={true}
                      selected={
                        isSelected
                      }
                      onClick={() =>
                        handleToggleSelect(
                          item
                        )
                      }
                    />
                  );
                }
              )}

            </div>

            {/* Submit */}

            <div className="game-action-bar">

              <button
                className="btn-primary-action"
                onClick={
                  handleSubmitAnswers
                }
                disabled={
                  selectedItems.length ===
                  0
                }
                style={{
                  opacity:
                    selectedItems.length ===
                    0
                      ? 0.6
                      : 1
                }}
                aria-label={t(
                  language,
                  'submitAnswers'
                )}
              >

                <CheckCircle2 size={24} />

                <span>

                  {t(
                    language,
                    'checkAnswers'
                  )}{' '}

                  (
                  {selectedItems.length}{' '}

                  {t(
                    language,
                    'selectedLower'
                  )}
                  )

                </span>

              </button>

            </div>

          </div>
        )}

        {/* =========================
            STAGE 4 — RESULTS
        ========================== */}

        {gameState === 'RESULTS' &&
          lastResult && (

            <GameResults
              resultData={
                lastResult
              }

              onNextRound={
                handleNextRound
              }

              onGoHome={
                onGoHome
              }

              onViewProgress={
                onViewProgress
              }

              voiceEnabled={
                voiceEnabled
              }

              language={
                language
              }
            />

          )}

      </div>

    </main>
  );
}