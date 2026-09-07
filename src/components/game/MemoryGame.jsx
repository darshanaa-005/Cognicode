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
  // Start with the difficulty recommended from recent performance.
  // The patient can still manually choose another level.
  const [difficulty, setDifficulty] = useState(
    () => getAdaptiveRecommendation().difficulty
  );

  const [gameState, setGameState] = useState('PRE_START');

  const [targetItems, setTargetItems] = useState([]);
  const [allOptionItems, setAllOptionItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);

  const [timeLeft, setTimeLeft] = useState(8);
  const [isTimerPaused, setIsTimerPaused] = useState(false);

  const recallStartTimeRef = useRef(0);

  const [roundNumber, setRoundNumber] = useState(1);
  const [lastResult, setLastResult] = useState(null);

  // --------------------------------------------------
  // Difficulty translations
  // --------------------------------------------------

  const getDifficultyTitle = (id) => {
    if (id === 'easy') {
      return t(language, 'easyLevel');
    }

    if (id === 'medium') {
      return t(language, 'mediumLevel');
    }

    return t(language, 'hardLevel');
  };

  const getDifficultyDescription = (id) => {
    if (id === 'easy') {
      return t(language, 'easyDescription');
    }

    if (id === 'medium') {
      return t(language, 'mediumDescription');
    }

    return t(language, 'hardDescription');
  };

  const getDifficultyEmoji = (id) => {
    if (id === 'easy') return '🌱';
    if (id === 'medium') return '🌿';

    return '🌳';
  };

  // --------------------------------------------------
  // Start new round
  // --------------------------------------------------

  const startNewRound = (chosenDiff = difficulty) => {
    const config =
      DIFFICULTY_CONFIG[chosenDiff] ||
      DIFFICULTY_CONFIG.easy;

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
      difficulty,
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
    const recommendation =
      getAdaptiveRecommendation();

    // Re-evaluate recent performance before the next round.
    // This keeps the existing workflow while allowing
    // Cognicode to adapt difficulty over time.
    setDifficulty(recommendation.difficulty);

    setRoundNumber(
      (prev) => prev + 1
    );

    startNewRound(
      recommendation.difficulty
    );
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
                {t(
                  language,
                  'chooseWorkoutLevel'
                )}
              </h3>

              <p className="instruction-subtitle">
                {t(
                  language,
                  'chooseWorkoutSubtitle'
                )}
              </p>

            </div>

            {/* Adaptive recommendation */}

            <div
              style={{
                width: '100%',
                padding: '14px 18px',
                borderRadius: '16px',
                background: '#f0fdf4',
                border: '1px solid #86efac',
                color: '#166534',
                textAlign: 'left'
              }}
            >
              <strong>🤖 Cognicode Adaptation</strong>
              <div
                style={{
                  marginTop: '4px',
                  fontSize: 'var(--font-sm)'
                }}
              >
                Based on recent performance, the recommended
                starting level is{' '}
                <strong>
                  {getDifficultyTitle(difficulty)}
                </strong>.
                You can choose another level below.
              </div>
            </div>

            {/* Difficulty Cards */}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '18px',
                width: '100%'
              }}
            >

              {Object.values(
                DIFFICULTY_CONFIG
              ).map((lvl) => (

                <div
                  key={lvl.id}
                  onClick={() => {
                    soundManager.playTap();

                    setDifficulty(
                      lvl.id
                    );
                  }}
                  className={`stat-card ${
                    difficulty === lvl.id
                      ? 'active'
                      : ''
                  }`}
                  style={{
                    cursor: 'pointer',
                    border:
                      difficulty === lvl.id
                        ? '4px solid #0284c7'
                        : '2px solid #cbd5e1',
                    background:
                      difficulty === lvl.id
                        ? '#e0f2fe'
                        : 'var(--bg-card)',
                    flexDirection:
                      'column',
                    alignItems:
                      'flex-start',
                    gap: '12px'
                  }}
                  role="radio"
                  aria-checked={
                    difficulty ===
                    lvl.id
                  }
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (
                      e.key ===
                      'Enter'
                    ) {
                      setDifficulty(
                        lvl.id
                      );
                    }
                  }}
                >

                  <div
                    style={{
                      display: 'flex',
                      alignItems:
                        'center',
                      justifyContent:
                        'space-between',
                      width: '100%'
                    }}
                  >

                    <span
                      style={{
                        fontSize:
                          'var(--font-xl)',
                        fontWeight: 800
                      }}
                    >
                      {getDifficultyTitle(
                        lvl.id
                      )}
                    </span>

                    <span
                      style={{
                        fontSize:
                          '28px'
                      }}
                    >
                      {getDifficultyEmoji(
                        lvl.id
                      )}
                    </span>

                  </div>

                  <p
                    style={{
                      fontSize:
                        'var(--font-base)',
                      color:
                        'var(--text-muted)',
                      textAlign: 'left'
                    }}
                  >
                    {getDifficultyDescription(
                      lvl.id
                    )}
                  </p>

                  <div
                    style={{
                      display: 'flex',
                      gap: '8px',
                      flexWrap: 'wrap'
                    }}
                  >

                    <span className="game-badge">
                      🎯 {lvl.targetCount}{' '}
                      {t(
                        language,
                        'items'
                      )}
                    </span>

                    <span className="game-badge">
                      ⏱️{' '}
                      {lvl.memorizeTimeSec}s{' '}
                      {t(
                        language,
                        'lookTime'
                      )}
                    </span>

                  </div>

                </div>

              ))}

            </div>

            {/* Start Exercise */}

            <div className="game-action-bar">

              <button
                className="btn-primary-action"
                onClick={() =>
                  startNewRound(
                    difficulty
                  )
                }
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

                <span className="game-badge">
                  {getDifficultyTitle(
                    difficulty
                  )}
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