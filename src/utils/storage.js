// Local Storage Management for Cognicode (Sessions, Settings, Reminders)

const SESSIONS_KEY = 'cognicode_game_sessions';
const SETTINGS_KEY = 'cognicode_user_settings';
const REMINDERS_KEY = 'cognicode_daily_reminders';

const DEFAULT_SETTINGS = {
  userName: 'Friend',
  fontSize: 'large', // 'normal', 'large', 'xlarge'
  highContrast: false,
  soundEnabled: true,
  voiceEnabled: false,
  language: 'en'
};

const DEFAULT_REMINDERS = [
  {
    id: 'rem-1',
    title: 'Morning Brain Exercise',
    time: '10:00 AM',
    category: 'Memory Game',
    icon: '🧠',
    completedToday: true
  },
  {
    id: 'rem-2',
    title: 'Drink a Glass of Water',
    time: '01:30 PM',
    category: 'Hydration',
    icon: '💧',
    completedToday: false
  },
  {
    id: 'rem-3',
    title: 'Afternoon Memory Quick Challenge',
    time: '04:00 PM',
    category: 'Memory Game',
    icon: '⭐',
    completedToday: false
  },
  {
    id: 'rem-4',
    title: 'Evening Relaxing Walk',
    time: '06:00 PM',
    category: 'Activity',
    icon: '🚶',
    completedToday: false
  }
];

export const getStoredSettings = () => {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    return data
      ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) }
      : DEFAULT_SETTINGS;
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
};

export const saveStoredSettings = (settings) => {
  try {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify(settings)
    );
  } catch (e) {
    console.error('Failed to save settings', e);
  }
};

export const getStoredSessions = () => {
  try {
    const data = localStorage.getItem(SESSIONS_KEY);

    if (!data) {
      // Pre-seed 2 sample realistic past sessions for a welcoming
      // initial progress dashboard.
      const initial = [
        {
          id: 'sess-init-1',
          timestamp: Date.now() - 86400000 * 2,
          dateStr: '2 days ago',
          difficulty: 'easy',
          targetCount: 3,
          correctAnswers: 3,
          incorrectAnswers: 0,
          accuracy: 100,
          responseTimeMs: 4200,
          attempts: 1,
          rating: 'Perfect Recall'
        },
        {
          id: 'sess-init-2',
          timestamp: Date.now() - 86400000,
          dateStr: 'Yesterday',
          difficulty: 'easy',
          targetCount: 3,
          correctAnswers: 3,
          incorrectAnswers: 0,
          accuracy: 100,
          responseTimeMs: 3800,
          attempts: 1,
          rating: 'Perfect Recall'
        }
      ];

      localStorage.setItem(
        SESSIONS_KEY,
        JSON.stringify(initial)
      );

      return initial;
    }

    return JSON.parse(data);
  } catch (e) {
    return [];
  }
};

export const saveGameSession = (sessionData) => {
  try {
    const sessions = getStoredSessions();

    const newSession = {
      id: 'sess-' + Date.now(),
      timestamp: Date.now(),
      dateStr: new Date().toLocaleDateString(
        'en-US',
        {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }
      ),
      ...sessionData
    };

    const updated = [
      newSession,
      ...sessions
    ].slice(0, 50);

    localStorage.setItem(
      SESSIONS_KEY,
      JSON.stringify(updated)
    );

    return newSession;
  } catch (e) {
    console.error(
      'Failed to save game session',
      e
    );

    return null;
  }
};

export const getStoredReminders = () => {
  try {
    const data = localStorage.getItem(
      REMINDERS_KEY
    );

    return data
      ? JSON.parse(data)
      : DEFAULT_REMINDERS;
  } catch (e) {
    return DEFAULT_REMINDERS;
  }
};

export const saveStoredReminders = (
  reminders
) => {
  try {
    localStorage.setItem(
      REMINDERS_KEY,
      JSON.stringify(reminders)
    );
  } catch (e) {
    console.error(
      'Failed to save reminders',
      e
    );
  }
};

export const calculateProgressStats = (
  sessions
) => {
  if (!sessions || sessions.length === 0) {
    return {
      totalGames: 0,
      averageAccuracy: 0,
      averageResponseTimeSec: 0,
      perfectGames: 0,
      streakDays: 1,
      totalCorrect: 0
    };
  }

  const totalGames = sessions.length;

  const totalCorrect = sessions.reduce(
    (sum, s) =>
      sum + (s.correctAnswers || 0),
    0
  );

  const totalTarget = sessions.reduce(
    (sum, s) =>
      sum + (s.targetCount || 3),
    0
  );

  const avgAcc = Math.round(
    (totalCorrect / (totalTarget || 1)) * 100
  );

  const avgTime = (
    sessions.reduce(
      (sum, s) =>
        sum + (s.responseTimeMs || 4000),
      0
    ) /
    totalGames /
    1000
  ).toFixed(1);

  const perfectGames = sessions.filter(
    (s) => s.accuracy === 100
  ).length;

  return {
    totalGames,
    averageAccuracy: Math.min(
      100,
      Math.max(0, avgAcc)
    ),
    averageResponseTimeSec: avgTime,
    perfectGames,
    streakDays: Math.min(
      14,
      totalGames + 1
    ),
    totalCorrect
  };
};

/*
  Personalized Cognitive Activity Profile

  This is an activity-performance view for caregivers.
  It is NOT a medical diagnosis or clinical cognitive assessment.

  Activity mapping:
  - memory-journey          -> Story Recall
  - familiar-voice variants -> Voice Recognition
  - personal-memory         -> Visual Recall
  - normal/legacy game data -> Object Memory
*/

const PROFILE_TYPES = {
  visualRecall: {
    label: 'Visual Recall',
    icon: '👀'
  },
  voiceRecognition: {
    label: 'Voice Recognition',
    icon: '🎙️'
  },
  storyRecall: {
    label: 'Story Recall',
    icon: '🌄'
  },
  objectMemory: {
    label: 'Object Memory',
    icon: '🧠'
  }
};

const getSessionProfileType = (session) => {
  const type = String(
    session?.gameType || ''
  ).toLowerCase();

  if (
    type === 'memory-journey' ||
    type === 'story-recall'
  ) {
    return 'storyRecall';
  }

  if (
    type === 'familiar-voice' ||
    type === 'voice-memory' ||
    type === 'familiar-voice-memory'
  ) {
    return 'voiceRecognition';
  }

  if (
    type === 'personal-memory' ||
    type === 'visual-recall' ||
    type === 'personal-memory-people'
  ) {
    return 'visualRecall';
  }

  if (
    type === 'personal-memory-food'
  ) {
    return 'objectMemory';
  }

  if (
    type === 'personal-memory-things'
  ) {
    return 'objectMemory';
  }

  // Existing/legacy Memory Game sessions do not have a
  // gameType, so preserve them as Object Memory.
  return 'objectMemory';
};

const calculateProfileAverage = (
  sessions,
  profileType
) => {
  const matching = sessions.filter(
    (session) =>
      getSessionProfileType(session) ===
      profileType
  );

  if (!matching.length) {
    return null;
  }

  return Math.round(
    matching.reduce(
      (sum, session) =>
        sum + (
          Number.isFinite(session.accuracy)
            ? session.accuracy
            : 0
        ),
      0
    ) / matching.length
  );
};

export const calculateCognitiveActivityProfile = (
  sessions = []
) => {
  const safeSessions = Array.isArray(
    sessions
  )
    ? sessions
    : [];

  const values = {
    visualRecall:
      calculateProfileAverage(
        safeSessions,
        'visualRecall'
      ),
    voiceRecognition:
      calculateProfileAverage(
        safeSessions,
        'voiceRecognition'
      ),
    storyRecall:
      calculateProfileAverage(
        safeSessions,
        'storyRecall'
      ),
    objectMemory:
      calculateProfileAverage(
        safeSessions,
        'objectMemory'
      )
  };

  const available = Object.entries(values)
    .filter(
      ([, value]) =>
        typeof value === 'number'
    );

  // No profile data yet.
  if (!available.length) {
    return {
      ...Object.fromEntries(
        Object.keys(PROFILE_TYPES).map(
          (key) => [
            key,
            {
              ...PROFILE_TYPES[key],
              score: null,
              sessions: 0
            }
          ]
        )
      ),
      recommendation:
        'Complete a few different activities to build a personalized profile.',
      focusArea: null
    };
  }

  const enriched = {};

  for (const key of Object.keys(
    PROFILE_TYPES
  )) {
    const matching = safeSessions.filter(
      (session) =>
        getSessionProfileType(session) === key
    );

    enriched[key] = {
      ...PROFILE_TYPES[key],
      score: values[key],
      sessions: matching.length
    };
  }

  // Focus only on areas with actual data.
  const weakest = available.reduce(
    (lowest, current) =>
      current[1] < lowest[1]
        ? current
        : lowest
  );

  const strongest = available.reduce(
    (highest, current) =>
      current[1] > highest[1]
        ? current
        : highest
  );

  const [weakestKey, weakestScore] = weakest;
  const [strongestKey, strongestScore] = strongest;

  let recommendation =
    'Continue a balanced mix of activities.';

  if (weakestScore < 60) {
    recommendation =
      `Increase ${PROFILE_TYPES[weakestKey].label} activities and use gentle support.`;
  } else if (
    available.length >= 2 &&
    strongestScore - weakestScore >= 15
  ) {
    recommendation =
      `Prioritize ${PROFILE_TYPES[weakestKey].label} while maintaining ${PROFILE_TYPES[strongestKey].label}.`;
  } else {
    recommendation =
      'Maintain a balanced activity routine and continue monitoring recent performance.';
  }

  return {
    ...enriched,
    recommendation,
    focusArea: weakestKey
  };
};
