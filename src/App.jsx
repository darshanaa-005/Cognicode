import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import HomeScreen from './components/HomeScreen';
import MemoryGame from './components/game/MemoryGame';
import ProgressScreen from './components/progress/ProgressScreen';
import RemindersScreen from './components/reminders/RemindersScreen';
import { 
  getStoredSettings, 
  saveStoredSettings, 
  getStoredSessions, 
  saveGameSession, 
  getStoredReminders, 
  saveStoredReminders, 
  calculateProgressStats 
} from './utils/storage';
import { soundManager } from './utils/audio';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('home'); // 'home' | 'game' | 'progress' | 'reminders'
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
    document.documentElement.style.setProperty('--font-scale', fontScaleMap[settings.fontSize] || '1.18');

    // Apply high contrast class
    if (settings.highContrast) {
      document.body.classList.add('theme-high-contrast');
    } else {
      document.body.classList.remove('theme-high-contrast');
    }
  }, [settings]);

  const handleUpdateSettings = (newSettings) => {
    setSettings(newSettings);
    saveStoredSettings(newSettings);
  };

  const handleSaveGameSession = (sessionData) => {
    const saved = saveGameSession(sessionData);
    if (saved) {
      const updated = getStoredSessions();
      setSessions(updated);
    }
  };

  const handleToggleReminder = (id) => {
    const updated = reminders.map(r => r.id === id ? { ...r, completedToday: !r.completedToday } : r);
    setReminders(updated);
    saveStoredReminders(updated);
  };

  const handleAddReminder = (newRem) => {
    const updated = [newRem, ...reminders];
    setReminders(updated);
    saveStoredReminders(updated);
  };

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

      {/* Screen Views */}
      {currentScreen === 'home' && (
        <HomeScreen 
          onNavigate={setCurrentScreen}
          stats={stats}
          reminders={reminders}
          voiceEnabled={settings.voiceEnabled}
        />
      )}

      {currentScreen === 'game' && (
        <MemoryGame 
          onGoHome={() => setCurrentScreen('home')}
          onSaveSession={handleSaveGameSession}
          onViewProgress={() => setCurrentScreen('progress')}
          voiceEnabled={settings.voiceEnabled}
        />
      )}

      {currentScreen === 'progress' && (
        <ProgressScreen 
          stats={stats}
          sessions={sessions}
          onGoHome={() => setCurrentScreen('home')}
          onStartGame={() => setCurrentScreen('game')}
        />
      )}

      {currentScreen === 'reminders' && (
        <RemindersScreen 
          reminders={reminders}
          onToggleReminder={handleToggleReminder}
          onAddReminder={handleAddReminder}
          onGoHome={() => setCurrentScreen('home')}
          onStartGame={() => setCurrentScreen('game')}
        />
      )}

      {/* Accessible Footer */}
      <footer style={{ marginTop: 'auto', paddingTop: '32px', textAlign: 'center', color: 'var(--text-light)', fontSize: 'var(--font-sm)' }}>
        <p>Cognicode • Gentle Cognitive Care & Memory Exercises</p>
      </footer>
    </div>
  );
}
