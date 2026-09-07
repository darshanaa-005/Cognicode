import React from 'react';
import {
  ArrowLeft,
  Award,
  TrendingUp,
  Clock,
  Target,
  Play,
  Sparkles
} from 'lucide-react';

import { soundManager } from '../../utils/audio';
import { t } from '../../utils/i18n';

export default function ProgressScreen({
  stats,
  sessions,
  onGoHome,
  onStartGame,
  language
}) {

  // --------------------------------------------------
  // Achievement badges
  // --------------------------------------------------

  const getBadges = () => {
    return [
      {
        id: 'first-game',
        title: t(language, 'firstStep'),
        desc: t(language, 'firstStepDesc'),
        icon: '🌱',
        unlocked: stats.totalGames >= 1
      },
      {
        id: 'perfect-game',
        title: t(language, 'eagleEye'),
        desc: t(language, 'eagleEyeDesc'),
        icon: '🎯',
        unlocked: stats.perfectGames >= 1
      },
      {
        id: 'streak-master',
        title: t(language, 'activeThinker'),
        desc: t(language, 'activeThinkerDesc'),
        icon: '🔥',
        unlocked: stats.streakDays >= 2
      },
      {
        id: 'speedy-mind',
        title: t(language, 'quickReflexes'),
        desc: t(language, 'quickReflexesDesc'),
        icon: '⚡',
        unlocked: sessions.some(
          (s) => (s.responseTimeMs / 1000) < 5
        )
      }
    ];
  };

  const badges = getBadges();

  // --------------------------------------------------
  // Difficulty translation
  // --------------------------------------------------

  const getDifficultyLabel = (difficulty) => {
    if (difficulty === 'easy') {
      return t(language, 'easyLevel');
    }

    if (difficulty === 'medium') {
      return t(language, 'mediumLevel');
    }

    if (difficulty === 'hard') {
      return t(language, 'hardLevel');
    }

    return difficulty || t(language, 'easyLevel');
  };

  // --------------------------------------------------
  // Screen
  // --------------------------------------------------

  return (
    <main className="main-content">

      {/* =========================
          SCREEN NAVIGATION
      ========================== */}

      <div className="screen-nav-bar">

        <h2 className="screen-headline">
          <span>📊</span>{' '}
          {t(language, 'myMemoryProgress')}
        </h2>

        <button
          className="btn-nav-home"
          onClick={() => {
            soundManager.playTap();
            onGoHome();
          }}
          aria-label={t(language, 'returnHome')}
        >
          <ArrowLeft size={22} />

          <span>
            {t(language, 'backToHome')}
          </span>
        </button>

      </div>


      {/* =========================
          SUMMARY STATISTICS
      ========================== */}

      <section
        className="stats-overview-grid"
        aria-label={t(language, 'progressOverview')}
      >

        {/* Total Sessions */}

        <div className="stat-card">

          <div
            className="stat-icon-wrap"
            style={{
              background: '#e0f2fe',
              color: '#0284c7'
            }}
          >
            <Target size={32} />
          </div>

          <div>
            <div className="stat-title">
              {t(language, 'sessionsCompleted')}
            </div>

            <div className="stat-number">
              {stats.totalGames}
            </div>
          </div>

        </div>


        {/* Average Accuracy */}

        <div className="stat-card">

          <div
            className="stat-icon-wrap"
            style={{
              background: '#dcfce7',
              color: '#15803d'
            }}
          >
            <TrendingUp size={32} />
          </div>

          <div>
            <div className="stat-title">
              {t(language, 'averageAccuracy')}
            </div>

            <div className="stat-number">
              {stats.averageAccuracy}%
            </div>
          </div>

        </div>


        {/* Average Speed */}

        <div className="stat-card">

          <div
            className="stat-icon-wrap"
            style={{
              background: '#fef3c7',
              color: '#b45309'
            }}
          >
            <Clock size={32} />
          </div>

          <div>
            <div className="stat-title">
              {t(language, 'averageSpeed')}
            </div>

            <div className="stat-number">
              {stats.averageResponseTimeSec}s
            </div>
          </div>

        </div>


        {/* Daily Streak */}

        <div className="stat-card">

          <div
            className="stat-icon-wrap"
            style={{
              background: '#f3e8ff',
              color: '#7e22ce'
            }}
          >
            <Sparkles size={32} />
          </div>

          <div>
            <div className="stat-title">
              {t(language, 'dailyActivityStreak')}
            </div>

            <div className="stat-number">
              {stats.streakDays}{' '}
              {t(language, 'days')}
            </div>
          </div>

        </div>

      </section>


      {/* =========================
          ACHIEVEMENTS
      ========================== */}

      <section
        className="game-container"
        style={{ marginBottom: '28px' }}
      >

        <h3
          style={{
            fontSize: 'var(--font-xl)',
            fontWeight: 800,
            marginBottom: '6px'
          }}
        >
          🏆 {t(language, 'milestonesAchievements')}
        </h3>

        <p
          style={{
            fontSize: 'var(--font-base)',
            color: 'var(--text-muted)',
            marginBottom: '16px'
          }}
        >
          {t(language, 'achievementDescription')}
        </p>


        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px'
          }}
        >

          {badges.map((badge) => (

            <div
              key={badge.id}
              style={{
                background: badge.unlocked
                  ? 'var(--bg-card)'
                  : 'var(--bg-card-alt)',

                border: badge.unlocked
                  ? '2px solid #86efac'
                  : '2px dashed #cbd5e1',

                borderRadius:
                  'var(--border-radius-md)',

                padding: '20px 16px',

                display: 'flex',
                alignItems: 'center',
                gap: '16px',

                opacity: badge.unlocked
                  ? 1
                  : 0.6
              }}
            >

              <div
                style={{
                  fontSize: '38px'
                }}
              >
                {badge.icon}
              </div>


              <div>

                <strong
                  style={{
                    fontSize: 'var(--font-lg)',
                    display: 'block',
                    color: 'var(--text-main)'
                  }}
                >
                  {badge.title}
                </strong>

                <span
                  style={{
                    fontSize: 'var(--font-sm)',
                    color: 'var(--text-muted)'
                  }}
                >
                  {badge.desc}
                </span>

                {badge.unlocked && (

                  <div
                    style={{
                      color: 'var(--color-success)',
                      fontSize: 'var(--font-sm)',
                      fontWeight: 800,
                      marginTop: '4px'
                    }}
                  >
                    ✓ {t(language, 'unlocked')}
                  </div>

                )}

              </div>

            </div>

          ))}

        </div>

      </section>


      {/* =========================
          RECENT SESSION HISTORY
      ========================== */}

      <section className="game-container">

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >

          <div>

            <h3
              style={{
                fontSize: 'var(--font-xl)',
                fontWeight: 800
              }}
            >
              📜 {t(language, 'recentExerciseLog')}
            </h3>

            <p
              style={{
                fontSize: 'var(--font-base)',
                color: 'var(--text-muted)'
              }}
            >
              {t(language, 'recentExerciseDescription')}
            </p>

          </div>


          <button
            className="btn-primary-action"
            style={{
              minHeight: '52px',
              padding: '12px 24px',
              fontSize: 'var(--font-lg)'
            }}
            onClick={() => {
              soundManager.playTap();
              onStartGame();
            }}
          >
            <Play
              size={20}
              fill="currentColor"
            />

            <span>
              {t(language, 'playMemoryGame')}
            </span>
          </button>

        </div>


        {/* =========================
            SESSION LIST
        ========================== */}

        {sessions && sessions.length > 0 ? (

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              marginTop: '16px'
            }}
          >

            {sessions
              .slice(0, 10)
              .map((sess, idx) => (

                <div
                  key={sess.id || idx}
                  style={{
                    background:
                      'var(--bg-card-alt)',

                    border:
                      '2px solid #e2e8f0',

                    borderRadius:
                      'var(--border-radius-md)',

                    padding:
                      '16px 20px',

                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',

                    flexWrap: 'wrap',
                    gap: '12px'
                  }}
                >

                  <div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                      }}
                    >

                      <span
                        style={{
                          fontSize: 'var(--font-lg)',
                          fontWeight: 800,
                          color: 'var(--text-main)'
                        }}
                      >
                        {sess.dateStr ||
                          t(
                            language,
                            'recentSession'
                          )}
                      </span>


                      <span
                        className="game-badge"
                        style={{
                          textTransform:
                            'capitalize'
                        }}
                      >
                        {getDifficultyLabel(
                          sess.difficulty
                        )}
                      </span>

                    </div>


                    <div
                      style={{
                        fontSize:
                          'var(--font-sm)',

                        color:
                          'var(--text-muted)',

                        marginTop: '4px'
                      }}
                    >

                      {t(language, 'objects')}{' '}

                      {sess.correctAnswers ||
                        sess.correctCount ||
                        3}{' '}

                      {t(language, 'of')}{' '}

                      {sess.targetCount ||
                        3}{' '}

                      {t(language, 'correct')}

                      {' • '}

                      {t(language, 'speed')}:{' '}

                      {(
                        (sess.responseTimeMs ||
                          4000) / 1000
                      ).toFixed(1)}

                      s

                    </div>

                  </div>


                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}
                  >

                    <span
                      style={{
                        fontSize:
                          'var(--font-xl)',

                        fontWeight: 800,

                        color:
                          sess.accuracy === 100
                            ? 'var(--color-success)'
                            : 'var(--color-primary)'
                      }}
                    >
                      {sess.accuracy || 100}%
                    </span>

                    {sess.accuracy === 100 && (

                      <span
                        style={{
                          fontSize: '24px'
                        }}
                      >
                        🌟
                      </span>

                    )}

                  </div>

                </div>

              ))}

          </div>

        ) : (

          <div
            style={{
              textAlign: 'center',
              padding: '36px 0',
              color: 'var(--text-muted)'
            }}
          >

            <p
              style={{
                fontSize: 'var(--font-lg)',
                marginBottom: '16px'
              }}
            >
              {t(language, 'noSessionLogs')}
            </p>

            <p>
              {t(language, 'completeFirstGame')}
            </p>

          </div>

        )}

      </section>

    </main>
  );
}