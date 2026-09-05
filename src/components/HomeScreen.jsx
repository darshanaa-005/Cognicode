import React, { useState } from 'react';
import { Play, TrendingUp, Bell, HelpCircle, Sparkles, CheckCircle2, ChevronRight, Info } from 'lucide-react';
import { soundManager } from '../utils/audio';

export default function HomeScreen({ 
  onNavigate, 
  stats, 
  reminders, 
  voiceEnabled 
}) {
  const [showHelpModal, setShowHelpModal] = useState(false);

  const handleCardClick = (screenName, speakText) => {
    soundManager.playTap();
    if (voiceEnabled) {
      soundManager.speak(speakText);
    }
    onNavigate(screenName);
  };

  const pendingRemindersCount = reminders.filter(r => !r.completedToday).length;

  return (
    <main className="main-content">
      {/* Warm Welcome Banner */}
      <section className="home-welcome-card" aria-labelledby="welcome-heading">
        <h2 id="welcome-heading" className="welcome-greeting">
          Welcome to your Daily Memory Hub! 👋
        </h2>
        <p className="welcome-subtext">
          Keep your mind sharp and active with gentle, enjoyable memory exercises. Choose an activity below to get started.
        </p>
      </section>

      {/* 3 Prominent Action Cards */}
      <nav className="home-grid" aria-label="Main Features Navigation">
        {/* Feature 1: START GAME */}
        <article 
          className="action-card card-game"
          onClick={() => handleCardClick('game', 'Starting Memory Game. Get ready to observe and recall familiar objects!')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleCardClick('game', 'Starting Memory Game')}
          aria-label="Start Memory Game - Practice remembering familiar objects"
        >
          <div className="card-icon-big" aria-hidden="true">
            🧩
          </div>
          <h3 className="card-title">Start Game</h3>
          <p className="card-desc">
            Look at familiar objects, remember them, and tap the ones you saw. Relaxing and fun!
          </p>
          <div className="card-cta-btn">
            <Play size={24} fill="currentColor" />
            <span>Play Game</span>
          </div>
        </article>

        {/* Feature 2: MY PROGRESS */}
        <article 
          className="action-card card-progress"
          onClick={() => handleCardClick('progress', 'Opening My Progress. View your memory accuracy and workout streaks.')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleCardClick('progress', 'Opening My Progress')}
          aria-label="My Progress - View accuracy, response time, and achievements"
        >
          <div className="card-icon-big" aria-hidden="true">
            📊
          </div>
          <h3 className="card-title">My Progress</h3>
          <p className="card-desc">
            {stats.totalGames > 0 ? (
              <span>You have completed <strong>{stats.totalGames} sessions</strong> with <strong>{stats.averageAccuracy}%</strong> accuracy!</span>
            ) : (
              <span>See how your memory scores improve day by day with easy-to-read charts.</span>
            )}
          </p>
          <div className="card-cta-btn">
            <TrendingUp size={24} />
            <span>View Progress</span>
          </div>
        </article>

        {/* Feature 3: REMINDERS */}
        <article 
          className="action-card card-reminders"
          onClick={() => handleCardClick('reminders', 'Opening Reminders. Check your daily brain workouts and schedule.')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleCardClick('reminders', 'Opening Reminders')}
          aria-label="Reminders - View daily brain workouts and activity alerts"
        >
          <div className="card-icon-big" aria-hidden="true">
            ⏰
          </div>
          <h3 className="card-title">Reminders</h3>
          <p className="card-desc">
            {pendingRemindersCount > 0 ? (
              <span>You have <strong>{pendingRemindersCount} activity reminder{pendingRemindersCount > 1 ? 's' : ''}</strong> scheduled for today.</span>
            ) : (
              <span>All done for today! View and customize your daily activity schedule.</span>
            )}
          </p>
          <div className="card-cta-btn">
            <Bell size={24} />
            <span>Check Schedule</span>
          </div>
        </article>
      </nav>

      {/* Helpful Tip & How to Play Button */}
      <aside className="daily-quote-card">
        <div className="daily-quote-text">
          <Sparkles size={28} color="#f59e0b" />
          <span>Daily Tip: Playing memory exercises for just 5 minutes a day builds mental agility.</span>
        </div>
        <button 
          className="btn-secondary-action" 
          onClick={() => {
            soundManager.playTap();
            setShowHelpModal(true);
            if (voiceEnabled) {
              soundManager.speak('How to play: Step 1, look at the familiar items. Step 2, keep them in your mind. Step 3, tap the items you saw.');
            }
          }}
          aria-label="Open how to play guide"
        >
          <HelpCircle size={22} />
          <span>How to Play</span>
        </button>
      </aside>

      {/* Simple Illustrated Help Modal */}
      {showHelpModal && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal-dialog">
            <div className="modal-header">
              <h3 id="modal-title" className="modal-title">How to Play Memory Game</h3>
              <button 
                className="btn-modal-close" 
                onClick={() => setShowHelpModal(false)}
                aria-label="Close guide"
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '32px' }}>1️⃣</span>
                <div>
                  <strong style={{ fontSize: 'var(--font-lg)', display: 'block', marginBottom: '4px' }}>Look closely at the items</strong>
                  <p style={{ color: 'var(--text-muted)' }}>You will see a few everyday objects on the screen (like an Apple, a Teacup, or a Key).</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '32px' }}>2️⃣</span>
                <div>
                  <strong style={{ fontSize: 'var(--font-lg)', display: 'block', marginBottom: '4px' }}>Remember what you saw</strong>
                  <p style={{ color: 'var(--text-muted)' }}>You will have plenty of time. When you are ready, the objects will be hidden.</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '32px' }}>3️⃣</span>
                <div>
                  <strong style={{ fontSize: 'var(--font-lg)', display: 'block', marginBottom: '4px' }}>Tap to select them</strong>
                  <p style={{ color: 'var(--text-muted)' }}>Choose the objects that were shown on the tray. Take all the time you need!</p>
                </div>
              </div>

              <button 
                className="btn-primary-action"
                style={{ width: '100%', marginTop: '12px' }}
                onClick={() => {
                  soundManager.playTap();
                  setShowHelpModal(false);
                }}
              >
                Got It, Thank You!
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
