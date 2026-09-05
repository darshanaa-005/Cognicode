import React from 'react';
import { ArrowLeft, Award, TrendingUp, Clock, Target, Zap, Play, Sparkles, CheckCircle2, RotateCcw } from 'lucide-react';
import { soundManager } from '../../utils/audio';

export default function ProgressScreen({ 
  stats, 
  sessions, 
  onGoHome, 
  onStartGame 
}) {
  const getBadges = () => {
    const badges = [
      {
        id: 'first-game',
        title: 'First Step',
        desc: 'Completed your first memory exercise',
        icon: '🌱',
        unlocked: stats.totalGames >= 1
      },
      {
        id: 'perfect-game',
        title: 'Eagle Eye',
        desc: 'Achieved 100% accuracy in a session',
        icon: '🎯',
        unlocked: stats.perfectGames >= 1
      },
      {
        id: 'streak-master',
        title: 'Active Thinker',
        desc: 'Maintained a daily workout streak',
        icon: '🔥',
        unlocked: stats.streakDays >= 2
      },
      {
        id: 'speedy-mind',
        title: 'Quick Reflexes',
        desc: 'Recalled items in under 5 seconds',
        icon: '⚡',
        unlocked: sessions.some(s => (s.responseTimeMs / 1000) < 5)
      }
    ];
    return badges;
  };

  const badges = getBadges();

  return (
    <main className="main-content">
      {/* Sub-screen Navigation Bar */}
      <div className="screen-nav-bar">
        <h2 className="screen-headline">
          <span>📊</span> My Memory Progress
        </h2>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className="btn-nav-home" 
            onClick={() => {
              soundManager.playTap();
              onGoHome();
            }}
            aria-label="Return to Home"
          >
            <ArrowLeft size={22} />
            <span>Back to Home</span>
          </button>
        </div>
      </div>

      {/* 4 Core Summary Stat Cards */}
      <section className="stats-overview-grid" aria-label="Progress Overview">
        {/* Total Sessions */}
        <div className="stat-card">
          <div className="stat-icon-wrap" style={{ background: '#e0f2fe', color: '#0284c7' }}>
            <Target size={32} />
          </div>
          <div>
            <div className="stat-title">Sessions Completed</div>
            <div className="stat-number">{stats.totalGames}</div>
          </div>
        </div>

        {/* Average Accuracy */}
        <div className="stat-card">
          <div className="stat-icon-wrap" style={{ background: '#dcfce7', color: '#15803d' }}>
            <TrendingUp size={32} />
          </div>
          <div>
            <div className="stat-title">Average Accuracy</div>
            <div className="stat-number">{stats.averageAccuracy}%</div>
          </div>
        </div>

        {/* Average Response Time */}
        <div className="stat-card">
          <div className="stat-icon-wrap" style={{ background: '#fef3c7', color: '#b45309' }}>
            <Clock size={32} />
          </div>
          <div>
            <div className="stat-title">Average Speed</div>
            <div className="stat-number">{stats.averageResponseTimeSec}s</div>
          </div>
        </div>

        {/* Daily Streak */}
        <div className="stat-card">
          <div className="stat-icon-wrap" style={{ background: '#f3e8ff', color: '#7e22ce' }}>
            <Sparkles size={32} />
          </div>
          <div>
            <div className="stat-title">Daily Activity Streak</div>
            <div className="stat-number">{stats.streakDays} Days</div>
          </div>
        </div>
      </section>

      {/* Badges / Achievements Section */}
      <section className="game-container" style={{ marginBottom: '28px' }}>
        <h3 style={{ fontSize: 'var(--font-xl)', fontWeight: 800, marginBottom: '6px' }}>
          🏆 Milestones & Achievements
        </h3>
        <p style={{ fontSize: 'var(--font-base)', color: 'var(--text-muted)', marginBottom: '16px' }}>
          Every completed exercise keeps your brain active and builds these healthy habits.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          {badges.map(badge => (
            <div 
              key={badge.id}
              style={{
                background: badge.unlocked ? 'var(--bg-card)' : 'var(--bg-card-alt)',
                border: badge.unlocked ? '2px solid #86efac' : '2px dashed #cbd5e1',
                borderRadius: 'var(--border-radius-md)',
                padding: '20px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                opacity: badge.unlocked ? 1 : 0.6
              }}
            >
              <div style={{ fontSize: '38px' }}>{badge.icon}</div>
              <div>
                <strong style={{ fontSize: 'var(--font-lg)', display: 'block', color: 'var(--text-main)' }}>
                  {badge.title}
                </strong>
                <span style={{ fontSize: 'var(--font-sm)', color: 'var(--text-muted)' }}>
                  {badge.desc}
                </span>
                {badge.unlocked && (
                  <div style={{ color: 'var(--color-success)', fontSize: 'var(--font-sm)', fontWeight: 800, marginTop: '4px' }}>
                    ✓ Unlocked
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Sessions History */}
      <section className="game-container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ fontSize: 'var(--font-xl)', fontWeight: 800 }}>
              📜 Recent Exercise Log
            </h3>
            <p style={{ fontSize: 'var(--font-base)', color: 'var(--text-muted)' }}>
              Detailed breakdown of your recent memory rounds.
            </p>
          </div>

          <button 
            className="btn-primary-action"
            style={{ minHeight: '52px', padding: '12px 24px', fontSize: 'var(--font-lg)' }}
            onClick={() => {
              soundManager.playTap();
              onStartGame();
            }}
          >
            <Play size={20} fill="currentColor" />
            <span>Play Memory Game</span>
          </button>
        </div>

        {sessions && sessions.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
            {sessions.slice(0, 10).map((sess, idx) => (
              <div 
                key={sess.id || idx}
                style={{
                  background: 'var(--bg-card-alt)',
                  border: '2px solid #e2e8f0',
                  borderRadius: 'var(--border-radius-md)',
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: 'var(--font-lg)', fontWeight: 800, color: 'var(--text-main)' }}>
                      {sess.dateStr || 'Recent Session'}
                    </span>
                    <span className="game-badge" style={{ textTransform: 'capitalize' }}>
                      {sess.difficulty || 'Easy'}
                    </span>
                  </div>
                  <div style={{ fontSize: 'var(--font-sm)', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Objects: {sess.correctAnswers || sess.correctCount || 3} of {sess.targetCount || 3} correct • Speed: {((sess.responseTimeMs || 4000) / 1000).toFixed(1)}s
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ 
                    fontSize: 'var(--font-xl)', 
                    fontWeight: 800, 
                    color: sess.accuracy === 100 ? 'var(--color-success)' : 'var(--color-primary)' 
                  }}>
                    {sess.accuracy || 100}%
                  </span>
                  {sess.accuracy === 100 && (
                    <span style={{ fontSize: '24px' }}>🌟</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '36px 0', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: 'var(--font-lg)', marginBottom: '16px' }}>No session logs recorded yet.</p>
            <p>Complete your first game to see your memory stats and accuracy charts here!</p>
          </div>
        )}
      </section>
    </main>
  );
}
