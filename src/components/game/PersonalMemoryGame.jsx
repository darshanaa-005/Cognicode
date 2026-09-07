import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Heart,
  CheckCircle,
  RotateCcw,
  Users,
  Utensils,
  Star,
  Volume2
} from 'lucide-react';

import { getPersonalMemories } from '../../utils/personalMemoryStorage';
import { saveGameSession } from '../../utils/storage';

const normalizeCategory = (memory) => {
  const category = String(
    memory?.category || ''
  ).toLowerCase();

  if (
    category === 'people' ||
    category === 'family' ||
    category === 'friends'
  ) {
    return 'people';
  }

  if (
    category === 'food'
  ) {
    return 'food';
  }

  return 'things';
};

const categoryConfig = {
  people: {
    title: 'Favourite People',
    description: 'Remember the familiar people who are special to you.',
    icon: '❤️'
  },
  food: {
    title: 'Favourite Food',
    description: 'Remember the foods and tastes you enjoy.',
    icon: '🍛'
  },
  things: {
    title: 'Favourite Things',
    description: 'Remember objects, hobbies and things you love.',
    icon: '⭐'
  }
};

const getCategoryLabel = (category) =>
  categoryConfig[category]?.title ||
  categoryConfig.things.title;

const buildChoices = (
  currentMemory,
  categoryMemories
) => {
  if (!currentMemory) return [];

  const correct = currentMemory.title;

  const others = categoryMemories
    .map((memory) => memory.title)
    .filter(
      (title) =>
        title &&
        title !== correct
    );

  const uniqueOthers = [
    ...new Set(others)
  ];

  const shuffledOthers = [...uniqueOthers]
    .sort(() => Math.random() - 0.5)
    .slice(0, 2);

  return [
    correct,
    ...shuffledOthers
  ].sort(() => Math.random() - 0.5);
};

export default function PersonalMemoryGame({
  onGoHome,
  language = 'en'
}) {
  const [allMemories] = useState(
    () => getPersonalMemories()
  );

  const [selectedCategory, setSelectedCategory] =
    useState(null);

  const [gameStarted, setGameStarted] =
    useState(false);

  const [memories, setMemories] =
    useState([]);

  const [currentIndex, setCurrentIndex] =
    useState(0);

  const [showRecall, setShowRecall] =
    useState(false);

  const [countdown, setCountdown] =
    useState(3);

  const [selectedAnswer, setSelectedAnswer] =
    useState(null);

  const [score, setScore] =
    useState(0);

  const [finished, setFinished] =
    useState(false);

  const currentMemory =
    memories[currentIndex];

  const categoryChoices = useMemo(() => {
    return {
      people: allMemories.filter(
        (memory) =>
          normalizeCategory(memory) === 'people'
      ),
      food: allMemories.filter(
        (memory) =>
          normalizeCategory(memory) === 'food'
      ),
      things: allMemories.filter(
        (memory) =>
          normalizeCategory(memory) === 'things'
      )
    };
  }, [allMemories]);

  const answerChoices = useMemo(() => {
    return buildChoices(
      currentMemory,
      memories
    );
  }, [currentMemory, memories, currentIndex]);

  const startCategory = (category) => {
    const categoryMemories =
      categoryChoices[category] || [];

    if (categoryMemories.length === 0) {
      return;
    }

    setSelectedCategory(category);
    setMemories(categoryMemories);
    setGameStarted(true);
    setCurrentIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setFinished(false);
    setCountdown(3);
    setShowRecall(false);
  };

  useEffect(() => {
    if (!gameStarted || finished || showRecall || !currentMemory) {
      return undefined;
    }

    setCountdown(3);

    const countdownInterval = window.setInterval(() => {
      setCountdown((previous) => {
        if (previous <= 1) {
          window.clearInterval(countdownInterval);
          setShowRecall(true);
          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(countdownInterval);
    };
  }, [gameStarted, finished, showRecall, currentIndex, currentMemory]);

  const finishGame = (finalScore) => {
    const accuracy = Math.round(
      (finalScore / memories.length) * 100
    );

    saveGameSession({
      gameType: `personal-memory-${selectedCategory}`,
      difficulty: 'personalized',
      targetCount: memories.length,
      correctAnswers: finalScore,
      incorrectAnswers:
        memories.length - finalScore,
      accuracy,
      responseTimeMs: 5000,
      attempts: 1,
      rating:
        accuracy === 100
          ? 'Perfect Recall'
          : accuracy >= 50
          ? 'Good Recall'
          : 'Keep Practicing'
    });

    setScore(finalScore);
    setFinished(true);
  };

  const startGame = () => {
    setCurrentIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setFinished(false);
    setCountdown(3);
    setShowRecall(false);
    setGameStarted(true);
  };

  const handleAnswer = (answer) => {
    if (selectedAnswer !== null) {
      return;
    }

    const isCorrect =
      answer === currentMemory.title;

    const newScore =
      isCorrect
        ? score + 1
        : score;

    if (isCorrect) {
      setScore(newScore);
    }

    setSelectedAnswer(answer);

    window.setTimeout(() => {
      if (
        currentIndex + 1 >=
        memories.length
      ) {
        finishGame(newScore);
        return;
      }

      setCurrentIndex(
        (previous) => previous + 1
      );

      setSelectedAnswer(null);
      setCountdown(3);
      setShowRecall(false);
    }, 1000);
  };

  const categoryHasMemories = (category) =>
    categoryChoices[category]?.length > 0;

  if (allMemories.length === 0) {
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
            <Heart size={42} />
          </div>

          <h1>My Memories</h1>

          <p>
            Your caregiver has not added any personal memories yet.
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

  if (!selectedCategory) {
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
            <Heart size={42} />
          </div>

          <h1>My Memories</h1>

          <p>
            What would you like to remember today?
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(3, minmax(0, 1fr))',
              gap: '18px',
              width: '100%',
              maxWidth: '900px',
              margin: '24px auto 8px'
            }}
          >
            <button
              type="button"
              onClick={() => startCategory('people')}
              disabled={!categoryHasMemories('people')}
              style={{
                minHeight: '190px',
                padding: '24px 18px',
                borderRadius: '24px',
                border: '2px solid #f9a8d4',
                background:
                  'linear-gradient(145deg, #fff1f8, #ffffff)',
                color: '#172554',
                cursor: categoryHasMemories('people')
                  ? 'pointer'
                  : 'not-allowed',
                opacity: categoryHasMemories('people')
                  ? 1
                  : 0.5
              }}
            >
              <Users size={42} color="#ec4899" />
              <h2>❤️ Favourite People</h2>
              <p>
                {categoryChoices.people.length} memories
              </p>
            </button>

            <button
              type="button"
              onClick={() => startCategory('food')}
              disabled={!categoryHasMemories('food')}
              style={{
                minHeight: '190px',
                padding: '24px 18px',
                borderRadius: '24px',
                border: '2px solid #fcd34d',
                background:
                  'linear-gradient(145deg, #fff7ed, #ffffff)',
                color: '#172554',
                cursor: categoryHasMemories('food')
                  ? 'pointer'
                  : 'not-allowed',
                opacity: categoryHasMemories('food')
                  ? 1
                  : 0.5
              }}
            >
              <Utensils size={42} color="#f59e0b" />
              <h2>🍛 Favourite Food</h2>
              <p>
                {categoryChoices.food.length} memories
              </p>
            </button>

            <button
              type="button"
              onClick={() => startCategory('things')}
              disabled={!categoryHasMemories('things')}
              style={{
                minHeight: '190px',
                padding: '24px 18px',
                borderRadius: '24px',
                border: '2px solid #93c5fd',
                background:
                  'linear-gradient(145deg, #eff6ff, #ffffff)',
                color: '#172554',
                cursor: categoryHasMemories('things')
                  ? 'pointer'
                  : 'not-allowed',
                opacity: categoryHasMemories('things')
                  ? 1
                  : 0.5
              }}
            >
              <Star size={42} color="#3b82f6" />
              <h2>⭐ Favourite Things</h2>
              <p>
                {categoryChoices.things.length} memories
              </p>
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (gameStarted && finished) {
    const percentage = Math.round(
      (score / memories.length) * 100
    );

    return (
      <main className="personal-memory-page">
        <section className="personal-memory-result">
          <div className="personal-memory-result-icon">
            <CheckCircle size={60} />
          </div>

          <h1>Wonderful! 🌟</h1>

          <p>
            {getCategoryLabel(
              selectedCategory
            )}
          </p>

          <strong>
            {score} / {memories.length}
          </strong>

          <div className="personal-memory-result-score">
            {percentage}%
          </div>

          <p>
            {percentage === 100
              ? 'Amazing recall!'
              : percentage >= 50
              ? 'Good job! Keep practicing.'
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
              onClick={() => {
                setSelectedCategory(null);
                setGameStarted(false);
              }}
            >
              Choose Another
            </button>

            <button
              type="button"
              className="personal-memory-secondary-btn"
              onClick={onGoHome}
            >
              Back to Home
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (!gameStarted) {
    return null;
  }

  return (
    <main className="personal-memory-page">
      <div className="personal-memory-game-header">
        <button
          type="button"
          className="btn-nav-home"
          onClick={() => {
            setSelectedCategory(null);
            setGameStarted(false);
          }}
        >
          <ArrowLeft size={22} />
          Back
        </button>

        <div className="personal-memory-progress">
          {getCategoryLabel(selectedCategory)}
          {' • '}
          Memory {currentIndex + 1} of {memories.length}
        </div>
      </div>

      {!showRecall ? (
        <section className="personal-memory-look">
          <span className="personal-memory-instruction">
            LOOK CAREFULLY 👀
          </span>

          <h1>
            {categoryConfig[selectedCategory].title}
          </h1>

          <p>
            Take a moment to remember this familiar memory.
          </p>

          <div className="personal-memory-large-image">
            <img
              src={currentMemory.image}
              alt={currentMemory.title}
            />
          </div>

          <h2>{currentMemory.title}</h2>

          {currentMemory.description && (
            <div
              style={{
                width: '100%',
                maxWidth: '620px',
                margin: '8px auto 0',
                padding: '14px 18px',
                borderRadius: '16px',
                background: '#fff7ed',
                border: '1px solid #fed7aa',
                textAlign: 'center'
              }}
            >
              <div
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: '#9a3412',
                  marginBottom: '5px'
                }}
              >
                💭 Memory clue
              </div>

              <p
                style={{
                  margin: 0,
                  color: '#7c2d12',
                  fontSize: '1rem',
                  lineHeight: 1.5,
                  fontWeight: 600
                }}
              >
                {currentMemory.description}
              </p>
            </div>
          )}

          <div
            style={{
              marginTop: '18px',
              fontSize: '1.15rem',
              fontWeight: 800
            }}
          >
            Remembering... {countdown}s
          </div>

          <p>
            {categoryConfig[selectedCategory].description}
          </p>
        </section>
      ) : (
        <section className="personal-memory-recall">
          {selectedCategory === 'people' &&
          currentMemory.audio ? (
            <div
              style={{
                margin: '0 auto 18px',
                width: '100%',
                maxWidth: '620px',
                padding: '18px',
                borderRadius: '18px',
                background: '#faf5ff',
                border: '1px solid #c4b5fd'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  fontWeight: 800,
                  color: '#6d28d9'
                }}
              >
                <Volume2 size={22} />
                A familiar voice is playing...
              </div>

              <audio
                autoPlay
                controls
                src={currentMemory.audio}
                style={{
                  width: '100%',
                  marginTop: '12px'
                }}
              />
            </div>
          ) : null}

          <div className="personal-memory-recall-icon">
            {selectedCategory === 'people'
              ? '🎙️'
              : selectedCategory === 'food'
              ? '🍛'
              : '⭐'}
          </div>

          <h1>
            {selectedCategory === 'people'
              ? currentMemory.audio
                ? 'Who is speaking?'
                : 'Who is this?'
              : selectedCategory === 'food'
              ? 'What food did you see?'
              : 'What is this?'}
          </h1>

          <p>
            Choose the answer you remember.
          </p>

          <div className="personal-memory-options">
            {answerChoices.map((title) => {
              const isSelected =
                selectedAnswer === title;

              const isCorrect =
                title === currentMemory.title;

              let className =
                'personal-memory-option';

              if (isSelected) {
                className += isCorrect
                  ? ' correct'
                  : ' incorrect';
              }

              return (
                <button
                  key={title}
                  type="button"
                  className={className}
                  onClick={() =>
                    handleAnswer(title)
                  }
                  disabled={
                    selectedAnswer !== null
                  }
                >
                  {title}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
