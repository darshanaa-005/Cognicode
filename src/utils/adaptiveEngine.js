import { getStoredSessions } from './storage';

/*
  Cognicode Adaptive Engine

  Purpose:
  Analyze recent cognitive-game performance and
  recommend an appropriate difficulty level.

  Levels:
  easy -> medium -> hard

  This is intentionally lightweight and explainable
  for the prototype.
*/

const DIFFICULTY_ORDER = ['easy', 'medium', 'hard'];

/**
 * Calculate a performance score from a game session.
 *
 * Accuracy      = 50%
 * Response time = 30%
 * Consistency   = 20%
 */
export function calculatePerformanceScore(session) {
  if (!session) return 0;

  const accuracy = Math.max(
    0,
    Math.min(100, session.accuracy || 0)
  );

  // Faster response = higher speed score.
  // Around 2 seconds is treated as very good.
  const responseTime = session.responseTimeMs || 5000;

  const speedScore = Math.max(
    0,
    Math.min(
      100,
      100 - Math.max(0, responseTime - 2000) / 50
    )
  );

  // Simple consistency signal.
  const consistencyScore =
    accuracy >= 80
      ? 100
      : accuracy >= 60
      ? 70
      : 40;

  const performanceScore = Math.round(
    accuracy * 0.5 +
    speedScore * 0.3 +
    consistencyScore * 0.2
  );

  return Math.max(
    0,
    Math.min(100, performanceScore)
  );
}

/**
 * Calculate the patient's recent adaptive score.
 *
 * We use recent sessions rather than the entire history
 * so the system responds to current performance.
 */
export function calculateAdaptiveScore(
  sessions = getStoredSessions()
) {
  if (!sessions || sessions.length === 0) {
    return 50;
  }

  const recentSessions = sessions
    .filter(
      (session) =>
        session.gameType !== 'personal-memory'
    )
    .slice(0, 3);

  if (recentSessions.length === 0) {
    return 50;
  }

  const scores = recentSessions.map(
    calculatePerformanceScore
  );

  const average =
    scores.reduce(
      (sum, score) => sum + score,
      0
    ) / scores.length;

  return Math.round(average);
}

/**
 * Recommend the next difficulty level.
 */
export function getRecommendedDifficulty(
  sessions = getStoredSessions()
) {
  const adaptiveScore =
    calculateAdaptiveScore(sessions);

  if (adaptiveScore < 45) {
    return 'easy';
  }

  if (adaptiveScore < 75) {
    return 'medium';
  }

  return 'hard';
}

/**
 * Get a complete adaptive recommendation.
 */
export function getAdaptiveRecommendation(
  sessions = getStoredSessions()
) {
  const adaptiveScore =
    calculateAdaptiveScore(sessions);

  const difficulty =
    getRecommendedDifficulty(sessions);

  let reason = '';

  if (adaptiveScore < 45) {
    reason =
      'Recent performance suggests providing more support and practice.';
  } else if (adaptiveScore < 75) {
    reason =
      'Recent performance is stable. Continue with a balanced challenge.';
  } else {
    reason =
      'Recent performance is strong. A slightly greater challenge may help maintain engagement.';
  }

  return {
    score: adaptiveScore,
    difficulty,
    reason
  };
}

/**
 * Move one difficulty level up or down.
 */
export function adjustDifficulty(
  currentDifficulty,
  direction
) {
  const currentIndex =
    DIFFICULTY_ORDER.indexOf(
      currentDifficulty
    );

  if (currentIndex === -1) {
    return 'easy';
  }

  if (direction === 'increase') {
    return DIFFICULTY_ORDER[
      Math.min(
        currentIndex + 1,
        DIFFICULTY_ORDER.length - 1
      )
    ];
  }

  if (direction === 'decrease') {
    return DIFFICULTY_ORDER[
      Math.max(
        currentIndex - 1,
        0
      )
    ];
  }

  return currentDifficulty;
}