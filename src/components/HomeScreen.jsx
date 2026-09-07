import React, { useState } from 'react';
import {
  Play,
  TrendingUp,
  Bell,
  HelpCircle,
  Sparkles,
  Heart,
  Mic,
  FolderHeart
} from 'lucide-react';
import { soundManager } from '../utils/audio';
import { t } from '../utils/i18n';
import { getPatientProfile } from '../utils/patientProfileStorage';

export default function HomeScreen({
  onNavigate,
  stats,
  reminders,
  voiceEnabled,
  language
}) {
  const [showHelpModal, setShowHelpModal] = useState(false);

  const patientProfile = getPatientProfile();
  const patientName = patientProfile.name?.trim() || 'Friend';

  const handleCardClick = (screenName, speakText) => {
    soundManager.playTap();

    if (voiceEnabled) {
      soundManager.speak(speakText);
    }

    onNavigate(screenName);
  };

  const pendingRemindersCount = reminders.filter(
    r => !r.completedToday
  ).length;

  return (
    <main className="main-content">

      {/* Warm Welcome Banner */}
      <section
        className="home-welcome-card"
        aria-labelledby="welcome-heading"
      >
        <h2 id="welcome-heading" className="welcome-greeting">
          {patientName !== 'Friend'
            ? `Hello ${patientName}! 👋`
            : t(language, 'welcome')}
        </h2>

        <p className="welcome-subtext">
          {patientName !== 'Friend'
            ? 'How are you today? Let’s make this a good day.'
            : t(language, 'welcomeText')}
        </p>
      </section>

      {/* 3 Prominent Action Cards */}
      <nav
        className="home-grid"
        aria-label="Main Features Navigation"
      >

        {/* Feature 1: START GAME */}
        <article
          className="action-card card-game"
          onClick={() =>
            handleCardClick(
              'game',
              'Starting Memory Game. Get ready to observe and recall familiar objects!'
            )
          }
          role="button"
          tabIndex={0}
          onKeyDown={(e) =>
            e.key === 'Enter' &&
            handleCardClick(
              'game',
              'Starting Memory Game'
            )
          }
          aria-label="Start Memory Game - Practice remembering familiar objects"
        >
          <div className="card-icon-big" aria-hidden="true">
            🧩
          </div>

          <h3 className="card-title">
            {t(language, 'startGame')}
          </h3>

          <p className="card-desc">
            {t(language, 'startGameDesc')}
          </p>

          <div className="card-cta-btn">
            <Play size={24} fill="currentColor" />
            <span>{t(language, 'playGame')}</span>
          </div>
        </article>

        {/* Feature 2: MY PROGRESS */}
        <article
          className="action-card card-progress"
          onClick={() =>
            handleCardClick(
              'progress',
              'Opening My Progress. View your memory accuracy and workout streaks.'
            )
          }
          role="button"
          tabIndex={0}
          onKeyDown={(e) =>
            e.key === 'Enter' &&
            handleCardClick(
              'progress',
              'Opening My Progress'
            )
          }
          aria-label="My Progress - View accuracy, response time, and achievements"
        >
          <div className="card-icon-big" aria-hidden="true">
            📊
          </div>

          <h3 className="card-title">
            {t(language, 'myProgress')}
          </h3>

          <p className="card-desc">
            {stats.totalGames > 0 ? (
              <span>
                {t(language, 'completedSessions')}{' '}
                <strong>
                  {stats.totalGames} {t(language, 'sessions')}
                </strong>{' '}
                {t(language, 'sessionsWith')}{' '}
                <strong>
                  {stats.averageAccuracy}%
                </strong>{' '}
                {t(language, 'accuracy')}!
              </span>
            ) : (
              <span>
                {t(language, 'progressDesc')}
              </span>
            )}
          </p>

          <div className="card-cta-btn">
            <TrendingUp size={24} />
            <span>
              {t(language, 'viewProgress')}
            </span>
          </div>
        </article>

        {/* Feature 3: REMINDERS */}
        <article
          className="action-card card-reminders"
          onClick={() =>
            handleCardClick(
              'reminders',
              'Opening Reminders. Check your daily brain workouts and schedule.'
            )
          }
          role="button"
          tabIndex={0}
          onKeyDown={(e) =>
            e.key === 'Enter' &&
            handleCardClick(
              'reminders',
              'Opening Reminders'
            )
          }
          aria-label="Reminders - View daily brain workouts and activity alerts"
        >
          <div className="card-icon-big" aria-hidden="true">
            ⏰
          </div>

          <h3 className="card-title">
            {t(language, 'reminders')}
          </h3>

          <p className="card-desc">
            {pendingRemindersCount > 0 ? (
              <span>
                {t(language, 'pendingReminders')}{' '}
                <strong>
                  {pendingRemindersCount}{' '}
                  {t(language, 'reminders')}
                </strong>{' '}
                {t(language, 'remindersToday')}
              </span>
            ) : (
              <span>
                {t(language, 'allDone')}
              </span>
            )}
          </p>

          <div className="card-cta-btn">
            <Bell size={24} />
            <span>
              {t(language, 'checkSchedule')}
            </span>
          </div>
        </article>

        {/* Feature 4: MY MEMORIES */}

        <article
          className="action-card card-memories"
          onClick={() =>
            handleCardClick(
              'personal-memory',
              language === 'hi'
                ? 'मेरी यादें खोली जा रही हैं। परिचित लोगों, स्थानों और खास पलों को देखें।'
                : language === 'as'
                ? 'মোৰ স্মৃতিসমূহ খোলা হৈছে। পৰিচিত মানুহ, ঠাই আৰু বিশেষ মুহূৰ্তসমূহ চাওক।'
                : 'Opening My Memories. Look at familiar people, places and special moments.'
            )
          }
          role="button"
          tabIndex={0}
          onKeyDown={(e) =>
            e.key === 'Enter' &&
            handleCardClick(
              'personal-memory',
              language === 'hi'
                ? 'मेरी यादें खोली जा रही हैं।'
                : language === 'as'
                ? 'মোৰ স্মৃতিসমূহ খোলা হৈছে।'
                : 'Opening My Memories.'
            )
          }
          aria-label={
            language === 'hi'
              ? 'मेरी यादें'
              : language === 'as'
              ? 'মোৰ স্মৃতিসমূহ'
              : 'My Memories'
          }
        >
          <div
            className="card-icon-big"
            aria-hidden="true"
          >
            ❤️
          </div>

          <h3 className="card-title">
            {language === 'hi'
              ? 'मेरी यादें'
              : language === 'as'
              ? 'মোৰ স্মৃতিসমূহ'
              : 'My Memories'}
          </h3>

          <p className="card-desc">
            {language === 'hi'
              ? 'परिचित लोगों, स्थानों और खास पलों को याद करने का अभ्यास करें।'
              : language === 'as'
              ? 'পৰিচিত মানুহ, ঠাই আৰু বিশেষ মুহূৰ্ত মনত পেলোৱাৰ অভ্যাস কৰক।'
              : 'Practice remembering familiar people, places and special moments.'}
          </p>

          <div className="card-cta-btn">
            <Heart size={24} />
            <span>
              {language === 'hi'
                ? 'यादें देखें'
                : language === 'as'
                ? 'স্মৃতি চাওক'
                : 'Explore Memories'}
            </span>
          </div>
        </article>

        {/* Feature 5: MEMORY JOURNEY */}

        <article
          className="action-card card-memories"
          onClick={() =>
            handleCardClick(
              'memory-journey',
              language === 'hi'
                ? 'यादों की यात्रा खोली जा रही है। खास स्थानों को फिर से देखें और परिचित कहानियां सुनें।'
                : language === 'as'
                ? 'স্মৃতি যাত্ৰা খোলা হৈছে। বিশেষ ঠাইসমূহ পুনৰ স্মৰণ কৰক আৰু পৰিচিত কাহিনী শুনক।'
                : 'Opening Memory Journey. Revisit special places and listen to familiar stories.'
            )
          }
          role="button"
          tabIndex={0}
          onKeyDown={(e) =>
            e.key === 'Enter' &&
            handleCardClick(
              'memory-journey',
              language === 'hi'
                ? 'यादों की यात्रा खोली जा रही है।'
                : language === 'as'
                ? 'স্মৃতি যাত্ৰা খোলা হৈছে।'
                : 'Opening Memory Journey.'
            )
          }
          aria-label={
            language === 'hi'
              ? 'यादों की यात्रा'
              : language === 'as'
              ? 'স্মৃতি যাত্ৰা'
              : 'Memory Journey'
          }
        >
          <div
            className="card-icon-big"
            aria-hidden="true"
          >
            🌄
          </div>

          <h3 className="card-title">
            {language === 'hi'
              ? 'यादों की यात्रा'
              : language === 'as'
              ? 'স্মৃতি যাত্ৰা'
              : 'Memory Journey'}
          </h3>

          <p className="card-desc">
            {language === 'hi'
              ? 'तस्वीरों और परिचित कहानियों के माध्यम से खास स्थानों को फिर से याद करें।'
              : language === 'as'
              ? 'ফটো আৰু পৰিচিত কাহিনীৰ জৰিয়তে গুৰুত্বপূৰ্ণ ঠাইসমূহ পুনৰ স্মৰণ কৰক।'
              : 'Revisit meaningful places through photos and familiar stories.'}
          </p>

          <div className="card-cta-btn">
            <Heart size={24} />
            <span>
              {language === 'hi'
                ? 'यात्रा शुरू करें'
                : language === 'as'
                ? 'যাত্ৰা আৰম্ভ কৰক'
                : 'Take a Journey'}
            </span>
          </div>
        </article>

        {/* Feature 6: VOICE COMPANION */}

        <article
          className="action-card card-game"
          onClick={() =>
            handleCardClick(
              'voice-companion',
              language === 'hi'
                ? 'वॉइस साथी खोला जा रहा है। बस बताइए कि आप क्या देखना या सुनना चाहते हैं।'
                : language === 'as'
                ? 'ভইচ সহযোগী খোলা হৈছে। আপুনি কি চাব বা শুনিব বিচাৰে, কেৱল কওক।'
                : 'Opening Voice Companion. Just tell Cognicode what you want to watch or listen to.'
            )
          }
          role="button"
          tabIndex={0}
          onKeyDown={(e) =>
            e.key === 'Enter' &&
            handleCardClick(
              'voice-companion',
              language === 'hi'
                ? 'वॉइस साथी खोला जा रहा है।'
                : language === 'as'
                ? 'ভইচ সহযোগী খোলা হৈছে।'
                : 'Opening Voice Companion.'
            )
          }
          aria-label={
            language === 'hi'
              ? 'वॉइस साथी'
              : language === 'as'
              ? 'ভইচ সহযোগী'
              : 'Voice Companion'
          }
        >
          <div
            className="card-icon-big"
            aria-hidden="true"
          >
            🎙️
          </div>

          <h3 className="card-title">
            {language === 'hi'
              ? 'वॉइस साथी'
              : language === 'as'
              ? 'ভইচ সহযোগী'
              : 'Voice Companion'}
          </h3>

          <p className="card-desc">
            {language === 'hi'
              ? 'बस बोलकर YouTube पर गाने और वीडियो खोजें।'
              : language === 'as'
              ? 'কেৱল কথা কৈ YouTube-ত গান আৰু ভিডিঅ’ বিচাৰক।'
              : 'Just speak to find songs and videos on YouTube.'}
          </p>

          <div className="card-cta-btn">
            <Mic size={24} />
            <span>
              {language === 'hi'
                ? 'बोलकर खोजें'
                : language === 'as'
                ? 'কথা কৈ বিচাৰক'
                : 'Search by Voice'}
            </span>
          </div>
        </article>

        {/* Feature 7: MEMORY ALBUMS */}

        <article
          className="action-card card-memory-albums"
          onClick={() =>
            handleCardClick(
              'memory-albums',
              language === 'hi'
                ? 'मेमोरी एल्बम खोला जा रहा है। खास यादों से जुड़ी तस्वीरों को पहचानने का अभ्यास करें।'
                : language === 'as'
                ? 'মেমৰি এলবাম খোলা হৈছে। বিশেষ স্মৃতিৰ সৈতে জড়িত ফটো চিনাক্ত কৰাৰ অভ্যাস কৰক।'
                : 'Opening Memory Albums. Practice recognizing photos that belong to a special memory.'
            )
          }
          role="button"
          tabIndex={0}
          onKeyDown={(e) =>
            e.key === 'Enter' &&
            handleCardClick(
              'memory-albums',
              language === 'hi'
                ? 'मेमोरी एल्बम खोला जा रहा है।'
                : language === 'as'
                ? 'মেমৰি এলবাম খোলা হৈছে।'
                : 'Opening Memory Albums.'
            )
          }
          aria-label={
            language === 'hi'
              ? 'मेमोरी एल्बम'
              : language === 'as'
              ? 'মেমৰি এলবাম'
              : 'Memory Albums'
          }
        >
          <div
            className="card-icon-big"
            aria-hidden="true"
          >
            📁
          </div>

          <h3 className="card-title">
            {language === 'hi'
              ? 'मेमोरी एल्बम'
              : language === 'as'
              ? 'মেমৰি এলবাম'
              : 'Memory Albums'}
          </h3>

          <p className="card-desc">
            {language === 'hi'
              ? 'खास घटनाओं और यात्राओं से जुड़ी तस्वीरों को पहचानने का अभ्यास करें।'
              : language === 'as'
              ? 'বিশেষ অনুষ্ঠান আৰু ভ্ৰমণৰ সৈতে জড়িত ফটো চিনাক্ত কৰাৰ অভ্যাস কৰক।'
              : 'Practice recognizing photos that belong to special events and trips.'}
          </p>

          <div className="card-cta-btn">
            <FolderHeart size={24} />
            <span>
              {language === 'hi'
                ? 'एल्बम खोलें'
                : language === 'as'
                ? 'এলবাম খোলক'
                : 'Explore Albums'}
            </span>
          </div>
        </article>

      </nav>

      {/* Helpful Tip & How to Play Button */}
      <aside className="daily-quote-card">

        <div className="daily-quote-text">
          <Sparkles size={28} color="#f59e0b" />

          <span>
            {t(language, 'dailyTip')}
          </span>
        </div>

        <button
          className="btn-secondary-action"
          onClick={() => {
            soundManager.playTap();

            setShowHelpModal(true);

            if (voiceEnabled) {
              soundManager.speak(
                'How to play: Step 1, look at the familiar items. Step 2, keep them in your mind. Step 3, tap the items you saw.'
              );
            }
          }}
          aria-label="Open how to play guide"
        >
          <HelpCircle size={22} />

          <span>
            {t(language, 'howToPlay')}
          </span>
        </button>

      </aside>

      {/* How to Play Modal */}
      {showHelpModal && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div className="modal-dialog">

            <div className="modal-header">

              <h3
                id="modal-title"
                className="modal-title"
              >
                {t(language, 'howToPlayTitle')}
              </h3>

              <button
                className="btn-modal-close"
                onClick={() => setShowHelpModal(false)}
                aria-label="Close guide"
              >
                ✕
              </button>

            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '20px'
              }}
            >

              {/* Step 1 */}
              <div
                style={{
                  display: 'flex',
                  gap: '16px',
                  alignItems: 'flex-start'
                }}
              >
                <span style={{ fontSize: '32px' }}>
                  1️⃣
                </span>

                <div>
                  <strong
                    style={{
                      fontSize: 'var(--font-lg)',
                      display: 'block',
                      marginBottom: '4px'
                    }}
                  >
                    {t(language, 'step1Title')}
                  </strong>

                  <p style={{ color: 'var(--text-muted)' }}>
                    {t(language, 'step1Text')}
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div
                style={{
                  display: 'flex',
                  gap: '16px',
                  alignItems: 'flex-start'
                }}
              >
                <span style={{ fontSize: '32px' }}>
                  2️⃣
                </span>

                <div>
                  <strong
                    style={{
                      fontSize: 'var(--font-lg)',
                      display: 'block',
                      marginBottom: '4px'
                    }}
                  >
                    {t(language, 'step2Title')}
                  </strong>

                  <p style={{ color: 'var(--text-muted)' }}>
                    {t(language, 'step2Text')}
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div
                style={{
                  display: 'flex',
                  gap: '16px',
                  alignItems: 'flex-start'
                }}
              >
                <span style={{ fontSize: '32px' }}>
                  3️⃣
                </span>

                <div>
                  <strong
                    style={{
                      fontSize: 'var(--font-lg)',
                      display: 'block',
                      marginBottom: '4px'
                    }}
                  >
                    {t(language, 'step3Title')}
                  </strong>

                  <p style={{ color: 'var(--text-muted)' }}>
                    {t(language, 'step3Text')}
                  </p>
                </div>
              </div>

              {/* Done Button */}
              <button
                className="btn-primary-action"
                style={{
                  width: '100%',
                  marginTop: '12px'
                }}
                onClick={() => {
                  soundManager.playTap();
                  setShowHelpModal(false);
                }}
              >
                {t(language, 'gotIt')}
              </button>

            </div>

          </div>
        </div>
      )}

    </main>
  );
}
