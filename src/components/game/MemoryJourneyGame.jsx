import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  MapPin,
  Play,
  RotateCcw,
  Volume2
} from 'lucide-react';

import {
  getMemoryJourneys
} from '../../utils/memoryJourneyStorage';

import { saveGameSession } from '../../utils/storage';
import { soundManager } from '../../utils/audio';

/*
  Cognicode Memory Journey

  Patient flow:
  1. Show a meaningful place photo.
  2. Give the patient time to look at it.
  3. Hide the image.
  4. Play the family/friend story recording.
  5. Ask who was present.
  6. Give gentle feedback.
  7. Save performance for caregiver monitoring.

  This activity does not identify faces or voices automatically.
  The caregiver provides the labels and recording.
*/

const shuffleArray = (array) => {
  const arr = [...array];

  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));

    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return arr;
};

const getChoicesForJourney = (journey, allJourneys) => {
  const correctPeople = Array.isArray(journey.people)
    ? journey.people
    : [];

  const otherPeople = allJourneys
    .flatMap((item) =>
      Array.isArray(item.people) ? item.people : []
    )
    .filter(
      (person) => !correctPeople.includes(person)
    );

  const uniqueOthers = [
    ...new Set(otherPeople)
  ];

  const fallbackPeople = [
    'My Daughter',
    'My Son',
    'My Sister',
    'My Brother',
    'My Friend',
    'My Grandchild'
  ].filter(
    (person) => !correctPeople.includes(person)
  );

  const distractors = [
    ...new Set([
      ...uniqueOthers,
      ...fallbackPeople
    ])
  ].slice(0, 2);

  return shuffleArray([
    ...correctPeople.slice(0, 1),
    ...distractors
  ]).slice(0, 3);
};

export default function MemoryJourneyGame({
  onGoHome,
  onViewProgress
}) {
  const [journeys] = useState(
    () => getMemoryJourneys()
  );

  const [currentIndex, setCurrentIndex] =
    useState(0);

  const [gameState, setGameState] =
    useState('PRE_START');

  const [lookTimeLeft, setLookTimeLeft] =
    useState(5);

  const [storyStarted, setStoryStarted] =
    useState(false);

  const [selectedAnswer, setSelectedAnswer] =
    useState(null);

  const [score, setScore] =
    useState(0);

  const [finished, setFinished] =
    useState(false);

  const [lastCorrect, setLastCorrect] =
    useState(null);

  const [responseStartTime, setResponseStartTime] =
    useState(0);

  const audioRef = useRef(null);

  const currentJourney =
    journeys[currentIndex];

  const choices = useMemo(() => {
    if (!currentJourney) return [];

    return getChoicesForJourney(
      currentJourney,
      journeys
    );
  }, [currentJourney, journeys]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, []);

  useEffect(() => {
    if (
      gameState !== 'LOOK' ||
      lookTimeLeft <= 0
    ) {
      return undefined;
    }

    const timer = setInterval(() => {
      setLookTimeLeft((previous) => {
        if (previous <= 1) {
          clearInterval(timer);
          startStoryStage();
          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, lookTimeLeft]);

  const resetJourneyState = () => {
    setStoryStarted(false);
    setSelectedAnswer(null);
    setLastCorrect(null);
    setResponseStartTime(0);
  };

  const startGame = () => {
    setCurrentIndex(0);
    setScore(0);
    setFinished(false);
    resetJourneyState();
    setLookTimeLeft(5);
    setGameState('LOOK');
  };

  const startStoryStage = () => {
    setGameState('STORY');
    setStoryStarted(true);
    setResponseStartTime(Date.now());

    if (
      currentJourney?.storyAudio &&
      audioRef.current
    ) {
      audioRef.current.currentTime = 0;

      const playPromise =
        audioRef.current.play();

      if (playPromise?.catch) {
        playPromise.catch(() => {
          // Browser autoplay rules may block playback.
          // The visible Play Story button remains available.
        });
      }
    }
  };

  const playStory = () => {
    if (
      currentJourney?.storyAudio &&
      audioRef.current
    ) {
      audioRef.current.currentTime = 0;

      const playPromise =
        audioRef.current.play();

      if (playPromise?.catch) {
        playPromise.catch(() => {});
      }
    }
  };

  const handleAnswer = (answer) => {
    if (selectedAnswer !== null) return;

    const correctPerson =
      Array.isArray(currentJourney.people) &&
      currentJourney.people.length > 0
        ? currentJourney.people[0]
        : null;

    const isCorrect =
      answer === correctPerson;

    const newScore =
      isCorrect ? score + 1 : score;

    const responseTimeMs =
      responseStartTime
        ? Date.now() - responseStartTime
        : 0;

    setSelectedAnswer(answer);
    setLastCorrect(isCorrect);
    setScore(newScore);

    soundManager.playTap();

    setTimeout(() => {
      if (
        currentIndex + 1 >= journeys.length
      ) {
        const accuracy = Math.round(
          (newScore / journeys.length) * 100
        );

        saveGameSession({
          gameType: 'memory-journey',
          difficulty: 'personalized',
          targetCount: journeys.length,
          correctAnswers: newScore,
          incorrectAnswers:
            journeys.length - newScore,
          accuracy,
          responseTimeMs,
          attempts: 1,
          rating:
            accuracy === 100
              ? 'Wonderful Recall'
              : accuracy >= 50
              ? 'Good Recall'
              : 'Keep Practicing'
        });

        setFinished(true);
        return;
      }

      setCurrentIndex(
        (previous) => previous + 1
      );
      resetJourneyState();
      setLookTimeLeft(5);
      setGameState('LOOK');
    }, 1400);
  };

  if (journeys.length === 0) {
    return (
      <main className="personal-memory-page">
        <button
          type="button"
          className="btn-nav-home"
          onClick={onGoHome}
        >
          <ArrowLeft size={22} />
          Back to Home
        </button>

        <section className="personal-memory-intro">
          <div className="personal-memory-heart">
            <MapPin size={42} />
          </div>

          <h1>Memory Journey</h1>

          <p>
            Your caregiver has not added a special place
            memory yet.
          </p>

          <button
            type="button"
            className="personal-memory-primary-btn"
            onClick={onGoHome}
          >
            Back to Home
          </button>
        </section>
      </main>
    );
  }

  if (!finished && gameState === 'PRE_START') {
    return (
      <main className="personal-memory-page">
        <button
          type="button"
          className="btn-nav-home"
          onClick={onGoHome}
        >
          <ArrowLeft size={22} />
          Back to Home
        </button>

        <section className="personal-memory-intro">
          <div className="personal-memory-heart">
            <MapPin size={42} />
          </div>

          <h1>Memory Journey</h1>

          <p>
            Revisit a special place and listen to a
            familiar story from someone who shared the
            memory with you.
          </p>

          <div className="personal-memory-preview">
            <div>📍</div>
            <div>👀</div>
            <div>🔊</div>
            <div>❤️</div>
          </div>

          <p className="personal-memory-count">
            {journeys.length}{' '}
            {journeys.length === 1
              ? 'memory journey'
              : 'memory journeys'}{' '}
            ready
          </p>

          <button
            type="button"
            className="personal-memory-primary-btn"
            onClick={startGame}
          >
            <Play size={20} fill="currentColor" />
            Start Memory Journey
          </button>
        </section>
      </main>
    );
  }

  if (finished) {
    const percentage = Math.round(
      (score / journeys.length) * 100
    );

    return (
      <main className="personal-memory-page">
        <section className="personal-memory-result">
          <div className="personal-memory-result-icon">
            <CheckCircle2 size={60} />
          </div>

          <h1>Wonderful! 🌟</h1>

          <p>You remembered</p>

          <strong>
            {score} / {journeys.length}
          </strong>

          <div className="personal-memory-result-score">
            {percentage}%
          </div>

          <p>
            {percentage === 100
              ? 'Amazing memory recall!'
              : percentage >= 50
              ? 'Good job! Keep enjoying your memories.'
              : 'That was a good try. Let’s practice again.'}
          </p>

          <div className="personal-memory-result-actions">
            <button
              type="button"
              className="personal-memory-primary-btn"
              onClick={startGame}
            >
              <RotateCcw size={20} />
              Play Again
            </button>

            <button
              type="button"
              className="personal-memory-secondary-btn"
              onClick={onGoHome}
            >
              Back to Home
            </button>

            {onViewProgress && (
              <button
                type="button"
                className="personal-memory-secondary-btn"
                onClick={onViewProgress}
              >
                View Progress
              </button>
            )}
          </div>
        </section>
      </main>
    );
  }

  if (gameState === 'LOOK') {
    return (
      <main className="personal-memory-page">
        <div className="personal-memory-game-header">
          <button
            type="button"
            className="btn-nav-home"
            onClick={onGoHome}
          >
            <ArrowLeft size={22} />
            Back
          </button>

          <div className="personal-memory-progress">
            Journey {currentIndex + 1} of {journeys.length}
          </div>
        </div>

        <section className="personal-memory-look">
          <span className="personal-memory-instruction">
            LOOK & REMEMBER 👀
          </span>

          <h1>{currentJourney.title}</h1>

          <p>
            Take a moment to remember this special place.
          </p>

          <div className="personal-memory-large-image">
            <img
              src={currentJourney.image}
              alt={currentJourney.place}
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              marginTop: '12px'
            }}
          >
            <MapPin size={20} />
            <strong>
              {currentJourney.place}
            </strong>
          </div>

          <div
            style={{
              marginTop: '18px',
              fontSize: '1.25rem',
              fontWeight: 800
            }}
          >
            Remembering... {lookTimeLeft}s
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="personal-memory-page">
      <div className="personal-memory-game-header">
        <button
          type="button"
          className="btn-nav-home"
          onClick={onGoHome}
        >
          <ArrowLeft size={22} />
          Back
        </button>

        <div className="personal-memory-progress">
          Journey {currentIndex + 1} of {journeys.length}
        </div>
      </div>

      <section className="personal-memory-recall">
        <div className="personal-memory-recall-icon">
          🔊
        </div>

        <h1>Listen to this memory</h1>

        <p>
          {currentJourney.place}
        </p>

        <div
          style={{
            margin: '24px auto',
            maxWidth: '560px',
            padding: '24px',
            borderRadius: '20px',
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            textAlign: 'center'
          }}
        >
          <Volume2
            size={42}
            style={{ marginBottom: '10px' }}
          />

          <h2>
            A familiar story is playing...
          </h2>

          <p>
            Listen carefully to remember who was
            with you.
          </p>

          {currentJourney.storyAudio && (
            <audio
              ref={audioRef}
              src={currentJourney.storyAudio}
              controls
              style={{
                width: '100%',
                marginTop: '16px'
              }}
              onPlay={() => setStoryStarted(true)}
            />
          )}

          <button
            type="button"
            className="personal-memory-primary-btn"
            onClick={playStory}
            style={{ marginTop: '16px' }}
          >
            <Play size={20} fill="currentColor" />
            {storyStarted
              ? 'Play Story Again'
              : 'Play Story'}
          </button>
        </div>

        <h1>Who was with you?</h1>

        <p>
          Choose the person you remember from the story.
        </p>

        <div className="personal-memory-options">
          {choices.map((person) => {
            const isSelected =
              selectedAnswer === person;

            const isCorrect =
              Array.isArray(currentJourney.people) &&
              currentJourney.people[0] === person;

            let className =
              'personal-memory-option';

            if (isSelected) {
              className += isCorrect
                ? ' correct'
                : ' incorrect';
            }

            return (
              <button
                key={person}
                type="button"
                className={className}
                onClick={() =>
                  handleAnswer(person)
                }
                disabled={selectedAnswer !== null}
              >
                {person}
              </button>
            );
          })}
        </div>

        {selectedAnswer !== null && (
          <div
            style={{
              marginTop: '22px',
              fontSize: '1.15rem',
              fontWeight: 800,
              textAlign: 'center'
            }}
          >
            {lastCorrect
              ? '✅ Wonderful! You remembered correctly.'
              : '💙 That’s okay. Keep enjoying the memory.'}
          </div>
        )}
      </section>
    </main>
  );
}
