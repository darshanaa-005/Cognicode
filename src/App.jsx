import React, { useState, useEffect } from 'react';

import Header from './components/Header';
import HomeScreen from './components/HomeScreen';
import MemoryGame from './components/game/MemoryGame';
import PersonalMemoryGame from './components/game/PersonalMemoryGame';
import MemoryJourneyGame from './components/game/MemoryJourneyGame';
import MemoryAlbumGame from './components/game/MemoryAlbumGame';
import VoiceCompanion from './components/game/VoiceCompanion';
import ProgressScreen from './components/progress/ProgressScreen';
import RemindersScreen from './components/reminders/RemindersScreen';
import CaregiverDashboard from './components/caregiver/CaregiverDashboard';
import OfflineStatus from './components/OfflineStatus';

import {
  getStoredSettings,
  saveStoredSettings,
  getStoredSessions,
  saveGameSession,
  getStoredReminders,
  saveStoredReminders,
  calculateProgressStats
} from './utils/storage';

import { getAdaptiveRecommendation } from './utils/adaptiveEngine';
import { soundManager } from './utils/audio';

export default function App() {
  // Temporary adaptive-engine test.
  // This does NOT change the normal app workflow.
  console.log(
    '🤖 Cognicode Adaptive Recommendation:',
    getAdaptiveRecommendation()
  );

  const [currentScreen, setCurrentScreen] = useState('home');
  // 'home' | 'game' | 'personal-memory' | 'memory-journey' | 'memory-albums' | 'voice-companion' | 'progress' | 'reminders' | 'caregiver'

  const [settings, setSettings] = useState(getStoredSettings);
  const [sessions, setSessions] = useState(getStoredSessions);
  const [reminders, setReminders] = useState(getStoredReminders);

  // Sync settings with audio manager and document styles
  useEffect(() => {
    soundManager.setSoundEnabled(settings.soundEnabled);
    soundManager.setVoiceEnabled(settings.voiceEnabled);

    // Apply font scale to document root
    const fontScaleMap = {
      normal: '1',
      large: '1.18',
      xlarge: '1.38'
    };

    document.documentElement.style.setProperty(
      '--font-scale',
      fontScaleMap[settings.fontSize] || '1.18'
    );

    // Apply high contrast class
    if (settings.highContrast) {
      document.body.classList.add('theme-high-contrast');
    } else {
      document.body.classList.remove('theme-high-contrast');
    }
  }, [settings]);

  // Update accessibility/user settings
  const handleUpdateSettings = (newSettings) => {
    setSettings(newSettings);
    saveStoredSettings(newSettings);
  };

  // Save a completed game session
  const handleSaveGameSession = (sessionData) => {
    const saved = saveGameSession(sessionData);

    if (saved) {
      const updated = getStoredSessions();
      setSessions(updated);
    }
  };

  // Mark reminder as completed/incomplete
  const handleToggleReminder = (id) => {
    const updated = reminders.map((reminder) =>
      reminder.id === id
        ? {
            ...reminder,
            completedToday: !reminder.completedToday
          }
        : reminder
    );

    setReminders(updated);
    saveStoredReminders(updated);
  };

  // Add a new reminder
  const handleAddReminder = (newReminder) => {
    const updated = [newReminder, ...reminders];

    setReminders(updated);
    saveStoredReminders(updated);
  };

  // Calculate patient progress
  const stats = calculateProgressStats(sessions);

  return (
    <div className="app-layout">

      {/* Accessible Header & Navigation */}
      <Header
        currentScreen={currentScreen}
        onNavigate={setCurrentScreen}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      {/* ==============================
          PATIENT HOME
      ============================== */}
      {currentScreen === 'home' && (
        <HomeScreen
          onNavigate={setCurrentScreen}
          stats={stats}
          reminders={reminders}
          voiceEnabled={settings.voiceEnabled}
          language={settings.language}
        />
      )}

      {/* ==============================
          MEMORY GAME
      ============================== */}
      {currentScreen === 'game' && (
        <MemoryGame
          onGoHome={() => setCurrentScreen('home')}
          onSaveSession={handleSaveGameSession}
          onViewProgress={() => setCurrentScreen('progress')}
          voiceEnabled={settings.voiceEnabled}
          language={settings.language}
        />
      )}

      {/* ==============================
          PERSONAL MEMORY GAME
      ============================== */}
      {currentScreen === 'personal-memory' && (
        <PersonalMemoryGame
          onGoHome={() => setCurrentScreen('home')}
          language={settings.language}
        />
      )}

      {/* ==============================
          MEMORY JOURNEY
      ============================== */}
      {currentScreen === 'memory-journey' && (
        <MemoryJourneyGame
          onGoHome={() => setCurrentScreen('home')}
          onViewProgress={() => setCurrentScreen('progress')}
        />
      )}

      {/* ==============================
          MEMORY ALBUMS
      ============================== */}
      {currentScreen === 'memory-albums' && (
        <MemoryAlbumGame
          onGoHome={() => setCurrentScreen('home')}
          onSaveSession={handleSaveGameSession}
          language={settings.language}
        />
      )}

      {/* ==============================
          VOICE COMPANION
      ============================== */}
      {currentScreen === 'voice-companion' && (
        <VoiceCompanion
          onGoHome={() => setCurrentScreen('home')}
          language={settings.language}
        />
      )}

      {/* ==============================
          PATIENT PROGRESS
      ============================== */}
      {currentScreen === 'progress' && (
        <ProgressScreen
          stats={stats}
          sessions={sessions}
          onGoHome={() => setCurrentScreen('home')}
          onStartGame={() => setCurrentScreen('game')}
          language={settings.language}
        />
      )}

      {/* ==============================
          PATIENT REMINDERS
      ============================== */}
      {currentScreen === 'reminders' && (
        <RemindersScreen
          reminders={reminders}
          onToggleReminder={handleToggleReminder}
          onAddReminder={handleAddReminder}
          onGoHome={() => setCurrentScreen('home')}
          onStartGame={() => setCurrentScreen('game')}
          language={settings.language}
        />
      )}

      {/* ==============================
          CAREGIVER DASHBOARD
      ============================== */}
      {currentScreen === 'caregiver' && (
        <CaregiverDashboard
          settings={settings}
          sessions={sessions}
          reminders={reminders}
          onGoHome={() => setCurrentScreen('home')}
        />
      )}

      {/* Offline / Online Status */}
      <OfflineStatus />

      {/* Accessible Footer */}
      <footer
        style={{
          marginTop: 'auto',
          paddingTop: '32px',
          textAlign: 'center',
          color: 'var(--text-light)',
          fontSize: 'var(--font-sm)'
        }}
      >
        <p>
          Cognicode • Gentle Cognitive Care & Memory Exercises
        </p>
      </footer>

    </div>
  );
}
