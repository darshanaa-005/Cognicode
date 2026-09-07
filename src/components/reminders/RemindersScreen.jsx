import React, { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Check,
  Play
} from 'lucide-react';
import { soundManager } from '../../utils/audio';
import { t } from '../../utils/i18n';

export default function RemindersScreen({
  reminders,
  onToggleReminder,
  onAddReminder,
  onDeleteReminder,
  onGoHome,
  onStartGame,
  language = 'en'
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('11:00 AM');
  const [newCategory, setNewCategory] = useState('Memory Game');

  const handleToggle = (id) => {
    soundManager.playSuccess();
    onToggleReminder(id);
  };

  const handleCreateReminder = (e) => {
    e.preventDefault();

    if (!newTitle.trim()) return;

    soundManager.playTap();

    onAddReminder({
      id: 'rem-' + Date.now(),
      title: newTitle.trim(),
      time: newTime,
      category: newCategory,
      icon:
        newCategory === 'Memory Game'
          ? '🧠'
          : newCategory === 'Hydration'
          ? '💧'
          : newCategory === 'Medication'
          ? '💊'
          : '🚶',
      completedToday: false
    });

    setNewTitle('');
    setShowAddModal(false);
  };

  const completedCount = reminders.filter(
    (r) => r.completedToday
  ).length;

  // =========================
  // REMINDER TITLE TRANSLATIONS
  // =========================

  const getReminderTitle = (title) => {
    const titleTranslations = {
      'Morning Brain Exercise': {
        en: 'Morning Brain Exercise',
        hi: 'सुबह का मस्तिष्क अभ्यास',
        as: 'ৰাতিপুৱাৰ মগজুৰ অনুশীলন'
      },

      'Drink a Glass of Water': {
        en: 'Drink a Glass of Water',
        hi: 'एक गिलास पानी पिएँ',
        as: 'এগিলাচ পানী খাওক'
      },

      'Afternoon Memory Quick Challenge': {
        en: 'Afternoon Memory Quick Challenge',
        hi: 'दोपहर की तेज़ स्मृति चुनौती',
        as: 'দুপৰীয়াৰ দ্ৰুত স্মৃতি প্ৰত্যাহ্বান'
      },

      'Evening Relaxing Walk': {
        en: 'Evening Relaxing Walk',
        hi: 'शाम की आरामदायक सैर',
        as: 'সন্ধিয়াৰ আৰামদায়ক খোজকঢ়া'
      },

      'Take Vitamins': {
        en: 'Take Vitamins',
        hi: 'विटामिन लें',
        as: 'ভিটামিন লওক'
      },

      'Take Medicine': {
        en: 'Take Medicine',
        hi: 'दवा लें',
        as: 'ঔষধ লওক'
      }
    };

    return (
      titleTranslations[title]?.[language] ||
      titleTranslations[title]?.en ||
      title
    );
  };

  // =========================
  // CATEGORY TRANSLATIONS
  // =========================

  const getCategoryText = (category) => {
    const categoryTranslations = {
      'Memory Game': {
        en: 'Memory Game',
        hi: 'मेमोरी गेम',
        as: 'মেমৰি গেম'
      },

      Hydration: {
        en: 'Hydration',
        hi: 'पानी पीना',
        as: 'পানী খোৱা'
      },

      Medication: {
        en: 'Medication',
        hi: 'दवा',
        as: 'ঔষধ'
      },

      Activity: {
        en: 'Activity',
        hi: 'गतिविधि',
        as: 'কাৰ্যকলাপ'
      }
    };

    return (
      categoryTranslations[category]?.[language] ||
      categoryTranslations[category]?.en ||
      category
    );
  };

  // =========================
  // TIME TRANSLATIONS
  // =========================

  const getTimeLabel = (label) => {
    const translations = {
      Morning: {
        en: 'Morning',
        hi: 'सुबह',
        as: 'ৰাতিপুৱা'
      },

      'Morning Workout': {
        en: 'Morning Workout',
        hi: 'सुबह का व्यायाम',
        as: 'ৰাতিপুৱাৰ ব্যায়াম'
      },

      'Pre-Lunch': {
        en: 'Pre-Lunch',
        hi: 'दोपहर के भोजन से पहले',
        as: 'দুপৰীয়াৰ আহাৰৰ আগতে'
      },

      Afternoon: {
        en: 'Afternoon',
        hi: 'दोपहर',
        as: 'দুপৰীয়া'
      },

      'Afternoon Brain Boost': {
        en: 'Afternoon Brain Boost',
        hi: 'दोपहर का मस्तिष्क अभ्यास',
        as: 'দুপৰীয়াৰ মগজুৰ অনুশীলন'
      },

      'Evening Walk': {
        en: 'Evening Walk',
        hi: 'शाम की सैर',
        as: 'সন্ধিয়াৰ খোজকঢ়া'
      },

      'Night Relaxation': {
        en: 'Night Relaxation',
        hi: 'रात का आराम',
        as: 'ৰাতিৰ বিশ্ৰাম'
      }
    };

    return (
      translations[label]?.[language] ||
      translations[label]?.en ||
      label
    );
  };

  return (
    <main className="main-content">

      {/* =========================
          NAVIGATION
      ========================= */}

      <div className="screen-nav-bar">
        <h2 className="screen-headline">
          <span>⏰</span>{' '}
          {t(language, 'dailyActivityReminders')}
        </h2>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            className="btn-nav-home"
            onClick={() => {
              soundManager.playTap();
              onGoHome();
            }}
            aria-label={t(language, 'returnToHome')}
          >
            <ArrowLeft size={22} />
            <span>
              {t(language, 'backToHome')}
            </span>
          </button>
        </div>
      </div>

      {/* =========================
          OVERVIEW BANNER
      ========================= */}

      <section
        className="daily-quote-card"
        style={{ marginBottom: '24px' }}
      >
        <div>
          <h3
            style={{
              fontSize: 'var(--font-xl)',
              fontWeight: 800,
              color: 'var(--text-main)',
              marginBottom: '4px'
            }}
          >
            {t(language, 'todaysSchedule')}:{' '}
            {completedCount} {t(language, 'of')}{' '}
            {reminders.length}{' '}
            {t(language, 'completed')}
          </h3>

          <p
            style={{
              fontSize: 'var(--font-base)',
              color: 'var(--text-muted)'
            }}
          >
            {t(language, 'tapCheckButton')}
          </p>
        </div>

        <button
          className="btn-primary-action"
          style={{
            minHeight: '52px',
            padding: '12px 24px',
            fontSize: 'var(--font-base)'
          }}
          onClick={() => {
            soundManager.playTap();
            setShowAddModal(true);
          }}
          aria-label={t(
            language,
            'addNewReminder'
          )}
        >
          <Plus size={22} />
          <span>
            {t(language, 'addReminder')}
          </span>
        </button>
      </section>

      {/* =========================
          REMINDERS LIST
      ========================= */}

      <div
        className="reminder-list"
        role="list"
      >
        {reminders.map((rem) => (
          <div
            key={rem.id}
            className={`reminder-item ${
              rem.completedToday ? 'done' : ''
            }`}
            role="listitem"
          >
            <div className="reminder-info">

              <span
                className="reminder-icon"
                aria-hidden="true"
              >
                {rem.icon || '⏰'}
              </span>

              <div>
                <h4
                  className="reminder-title"
                  style={{
                    textDecoration:
                      rem.completedToday
                        ? 'line-through'
                        : 'none'
                  }}
                >
                  {getReminderTitle(rem.title)}
                </h4>

                <div
                  style={{
                    display: 'flex',
                    gap: '8px',
                    alignItems: 'center',
                    marginTop: '4px'
                  }}
                >
                  <span className="reminder-time">
                    ⏰ {rem.time}
                  </span>

                  <span
                    className="game-badge"
                    style={{
                      padding: '4px 10px',
                      fontSize: '13px'
                    }}
                  >
                    {getCategoryText(
                      rem.category
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* =========================
                REMINDER CONTROLS
            ========================= */}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}
            >

              {rem.category === 'Memory Game' &&
                !rem.completedToday && (
                  <button
                    className="btn-control"
                    style={{
                      background: '#dcfce7',
                      borderColor: '#86efac',
                      color: '#15803d',
                      fontWeight: 800
                    }}
                    onClick={() => {
                      soundManager.playTap();
                      onStartGame();
                    }}
                    title={t(
                      language,
                      'playMemoryGameNow'
                    )}
                  >
                    <Play
                      size={18}
                      fill="currentColor"
                    />

                    <span>
                      {t(language, 'playNow')}
                    </span>
                  </button>
                )}

              <button
                className={`btn-check-toggle ${
                  rem.completedToday
                    ? 'checked'
                    : ''
                }`}
                onClick={() =>
                  handleToggle(rem.id)
                }
                aria-label={
                  rem.completedToday
                    ? `${t(
                        language,
                        'mark'
                      )} ${getReminderTitle(
                        rem.title
                      )} ${t(
                        language,
                        'asIncomplete'
                      )}`
                    : `${t(
                        language,
                        'mark'
                      )} ${getReminderTitle(
                        rem.title
                      )} ${t(
                        language,
                        'asDone'
                      )}`
                }
              >
                <Check
                  size={22}
                  strokeWidth={3}
                />

                <span>
                  {rem.completedToday
                    ? t(
                        language,
                        'completed'
                      )
                    : t(
                        language,
                        'markDone'
                      )}
                </span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* =========================
          ADD REMINDER MODAL
      ========================= */}

      {showAddModal && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-reminder-title"
        >
          <div className="modal-dialog">

            <div className="modal-header">
              <h3
                id="add-reminder-title"
                className="modal-title"
              >
                {t(
                  language,
                  'addNewActivityReminder'
                )}
              </h3>

              <button
                className="btn-modal-close"
                onClick={() =>
                  setShowAddModal(false)
                }
                aria-label={t(
                  language,
                  'closeReminderModal'
                )}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleCreateReminder}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '20px'
              }}
            >

              {/* Activity Description */}

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 'var(--font-lg)',
                    fontWeight: 800,
                    marginBottom: '8px'
                  }}
                >
                  {t(
                    language,
                    'activityDescription'
                  )}
                </label>

                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) =>
                    setNewTitle(
                      e.target.value
                    )
                  }
                  placeholder={t(
                    language,
                    'activityPlaceholder'
                  )}
                  required
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: 'var(--font-lg)',
                    borderRadius:
                      'var(--border-radius-sm)',
                    border:
                      '2px solid #94a3b8',
                    fontFamily: 'inherit'
                  }}
                />
              </div>

              {/* Reminder Time */}

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 'var(--font-lg)',
                    fontWeight: 800,
                    marginBottom: '8px'
                  }}
                >
                  {t(
                    language,
                    'reminderTime'
                  )}
                </label>

                <select
                  value={newTime}
                  onChange={(e) =>
                    setNewTime(
                      e.target.value
                    )
                  }
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: 'var(--font-lg)',
                    borderRadius:
                      'var(--border-radius-sm)',
                    border:
                      '2px solid #94a3b8',
                    fontFamily: 'inherit',
                    background:
                      'var(--bg-card)'
                  }}
                >
                  <option value="09:00 AM">
                    09:00 AM (
                    {getTimeLabel(
                      'Morning'
                    )}
                    )
                  </option>

                  <option value="10:00 AM">
                    10:00 AM (
                    {getTimeLabel(
                      'Morning Workout'
                    )}
                    )
                  </option>

                  <option value="11:30 AM">
                    11:30 AM (
                    {getTimeLabel(
                      'Pre-Lunch'
                    )}
                    )
                  </option>

                  <option value="02:00 PM">
                    02:00 PM (
                    {getTimeLabel(
                      'Afternoon'
                    )}
                    )
                  </option>

                  <option value="04:00 PM">
                    04:00 PM (
                    {getTimeLabel(
                      'Afternoon Brain Boost'
                    )}
                    )
                  </option>

                  <option value="06:00 PM">
                    06:00 PM (
                    {getTimeLabel(
                      'Evening Walk'
                    )}
                    )
                  </option>

                  <option value="08:00 PM">
                    08:00 PM (
                    {getTimeLabel(
                      'Night Relaxation'
                    )}
                    )
                  </option>
                </select>
              </div>

              {/* Category */}

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 'var(--font-lg)',
                    fontWeight: 800,
                    marginBottom: '8px'
                  }}
                >
                  {t(
                    language,
                    'category'
                  )}
                </label>

                <select
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(
                      e.target.value
                    )
                  }
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: 'var(--font-lg)',
                    borderRadius:
                      'var(--border-radius-sm)',
                    border:
                      '2px solid #94a3b8',
                    fontFamily: 'inherit',
                    background:
                      'var(--bg-card)'
                  }}
                >
                  <option value="Memory Game">
                    🧠{' '}
                    {getCategoryText(
                      'Memory Game'
                    )}
                  </option>

                  <option value="Hydration">
                    💧{' '}
                    {getCategoryText(
                      'Hydration'
                    )}{' '}
                    &{' '}
                    {t(
                      language,
                      'water'
                    )}
                  </option>

                  <option value="Medication">
                    💊{' '}
                    {getCategoryText(
                      'Medication'
                    )}{' '}
                    &{' '}
                    {t(
                      language,
                      'vitamins'
                    )}
                  </option>

                  <option value="Activity">
                    🚶{' '}
                    {getCategoryText(
                      'Activity'
                    )}{' '}
                    /{' '}
                    {t(
                      language,
                      'walk'
                    )}
                  </option>
                </select>
              </div>

              {/* Buttons */}

              <div
                style={{
                  display: 'flex',
                  gap: '12px',
                  marginTop: '12px'
                }}
              >
                <button
                  type="submit"
                  className="btn-primary-action"
                  style={{ flex: 1 }}
                >
                  {t(
                    language,
                    'saveReminder'
                  )}
                </button>

                <button
                  type="button"
                  className="btn-secondary-action"
                  onClick={() =>
                    setShowAddModal(false)
                  }
                >
                  {t(
                    language,
                    'cancel'
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </main>
  );
}