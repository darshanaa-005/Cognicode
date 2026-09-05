// Local Storage Management for Cognicode (Sessions, Settings, Reminders)

const SESSIONS_KEY = 'cognicode_game_sessions';
const SETTINGS_KEY = 'cognicode_user_settings';
const REMINDERS_KEY = 'cognicode_daily_reminders';

const DEFAULT_SETTINGS = {
  userName: 'Friend',
  fontSize: 'large', // 'normal', 'large', 'xlarge'
  highContrast: false,
  soundEnabled: true,
  voiceEnabled: false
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
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
};

export const saveStoredSettings = (settings) => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings', e);
  }
};

export const getStoredSessions = () => {
  try {
    const data = localStorage.getItem(SESSIONS_KEY);
    if (!data) {
      // Pre-seed 2 sample realistic past sessions for a welcoming initial progress dashboard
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
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(initial));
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
      dateStr: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      ...sessionData
    };
    const updated = [newSession, ...sessions].slice(0, 50); // Keep last 50
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
    return newSession;
  } catch (e) {
    console.error('Failed to save game session', e);
    return null;
  }
};

export const getStoredReminders = () => {
  try {
    const data = localStorage.getItem(REMINDERS_KEY);
    return data ? JSON.parse(data) : DEFAULT_REMINDERS;
  } catch (e) {
    return DEFAULT_REMINDERS;
  }
};

export const saveStoredReminders = (reminders) => {
  try {
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
  } catch (e) {
    console.error('Failed to save reminders', e);
  }
};

export const calculateProgressStats = (sessions) => {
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
  const totalCorrect = sessions.reduce((sum, s) => sum + (s.correctAnswers || 0), 0);
  const totalTarget = sessions.reduce((sum, s) => sum + (s.targetCount || 3), 0);
  const avgAcc = Math.round((totalCorrect / (totalTarget || 1)) * 100);
  const avgTime = (sessions.reduce((sum, s) => sum + (s.responseTimeMs || 4000), 0) / totalGames / 1000).toFixed(1);
  const perfectGames = sessions.filter(s => s.accuracy === 100).length;

  return {
    totalGames,
    averageAccuracy: Math.min(100, Math.max(0, avgAcc)),
    averageResponseTimeSec: avgTime,
    perfectGames,
    streakDays: Math.min(14, totalGames + 1),
    totalCorrect
  };
};
