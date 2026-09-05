import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Play, Pause, CheckCircle2, RotateCcw, Sparkles, Clock, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { FAMILIAR_OBJECTS, DIFFICULTY_CONFIG } from '../../data/familiarObjects';
import GameCard from './GameCard';
import GameResults from './GameResults';
import { soundManager } from '../../utils/audio';

// Fisher-Yates shuffle helper
const shuffleArray = (array) => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

export default function MemoryGame({ 
  onGoHome, 
  onSaveSession, 
  onViewProgress, 
  voiceEnabled 
}) {
  const [difficulty, setDifficulty] = useState('easy');
  const [gameState, setGameState] = useState('PRE_START'); // 'PRE_START' | 'MEMORIZE' | 'RECALL' | 'RESULTS'
  const [targetItems, setTargetItems] = useState([]);
  const [allOptionItems, setAllOptionItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  
  // Timer & Response time state
  const [timeLeft, setTimeLeft] = useState(8);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const recallStartTimeRef = useRef(0);
  const [roundNumber, setRoundNumber] = useState(1);
  const [lastResult, setLastResult] = useState(null);

  // Start / Setup a new round
  const startNewRound = (chosenDiff = difficulty) => {
    const config = DIFFICULTY_CONFIG[chosenDiff] || DIFFICULTY_CONFIG.easy;
    const shuffled = shuffleArray(FAMILIAR_OBJECTS);
    
    // Pick targets
    const targets = shuffled.slice(0, config.targetCount);
    
    // Pick distractors
    const remaining = shuffled.slice(config.targetCount);
    const distractorCount = config.totalOptions - config.targetCount;
    const distractors = remaining.slice(0, distractorCount);

    // Combine and shuffle for recall phase
    const combined = shuffleArray([...targets, ...distractors]);

    setTargetItems(targets);
    setAllOptionItems(combined);
    setSelectedItems([]);
    setTimeLeft(config.memorizeTimeSec);
    setIsTimerPaused(false);
    setGameState('MEMORIZE');

    soundManager.playGentleAlert();
    if (voiceEnabled) {
      soundManager.speak(`Round ${roundNumber}. Look closely at these ${config.targetCount} objects and remember them.`);
    }
  };

  // Timer countdown for MEMORIZE phase
  useEffect(() => {
    let interval = null;
    if (gameState === 'MEMORIZE' && !isTimerPaused && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            advanceToRecall();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState, isTimerPaused, timeLeft]);

  // Advance from Memorize to Recall
  const advanceToRecall = () => {
    setGameState('RECALL');
    recallStartTimeRef.current = Date.now();
    soundManager.playTap();
    if (voiceEnabled) {
      soundManager.speak(`Which objects did you see? Tap each one to select, then press Check My Answers.`);
    }
  };

  // Handle user tapping an option card in RECALL
  const handleToggleSelect = (item) => {
    soundManager.playTap();
    setSelectedItems(prev => {
      const exists = prev.some(i => i.id === item.id);
      if (exists) {
        return prev.filter(i => i.id !== item.id);
      } else {
        return [...prev, item];
      }
    });
  };

  // Check answers and calculate tracked metrics
  const handleSubmitAnswers = () => {
    const responseTimeMs = Date.now() - (recallStartTimeRef.current || Date.now());
    const config = DIFFICULTY_CONFIG[difficulty];

    // Compute metrics
    const correctSelected = selectedItems.filter(s => targetItems.some(t => t.id === s.id));
    const incorrectSelected = selectedItems.filter(s => !targetItems.some(t => t.id === s.id));
    const missedTargets = targetItems.filter(t => !selectedItems.some(s => s.id === t.id));

    const correctCount = correctSelected.length;
    const incorrectCount = incorrectSelected.length;
    const missedCount = missedTargets.length;
    const targetCount = targetItems.length;
    
    // Accuracy formula: correct / targetCount (0 to 100)
    const accuracy = Math.round((correctCount / targetCount) * 100);

    const resultData = {
      roundNumber,
      difficulty,
      targetCount,
      correctCount,
      incorrectCount,
      missedCount,
      accuracy,
      responseTimeMs,
      targetItems,
      selectedItems,
      allOptionItems,
      correctAnswers: correctCount,
      incorrectAnswers: incorrectCount + missedCount,
      attempts: 1
    };

    setLastResult(resultData);
    setGameState('RESULTS');

    // Save session to persistent storage
    if (onSaveSession) {
      onSaveSession(resultData);
    }
  };

  const handleNextRound = () => {
    setRoundNumber(prev => prev + 1);
    startNewRound(difficulty);
  };

  return (
    <main className="main-content">
      {/* Sub-screen Navigation Bar */}
      <div className="screen-nav-bar">
        <h2 className="screen-headline">
          <span>🧠</span> Familiar Objects Memory Recall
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

      <div className="game-container">
        {/* ================= STAGE 1: PRE-START / DIFFICULTY SELECT ================= */}
        {gameState === 'PRE_START' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', textAlign: 'center', alignItems: 'center' }}>
            <div className="instruction-banner" style={{ width: '100%' }}>
              <h3 className="instruction-title">Choose Your Workout Level</h3>
              <p className="instruction-subtitle">
                Select a comfortable pace. You can always change this at any time!
              </p>
            </div>

            {/* Difficulty Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '18px', width: '100%' }}>
              {Object.values(DIFFICULTY_CONFIG).map(lvl => (
                <div 
                  key={lvl.id}
                  onClick={() => {
                    soundManager.playTap();
                    setDifficulty(lvl.id);
                  }}
                  className={`stat-card ${difficulty === lvl.id ? 'active' : ''}`}
                  style={{
                    cursor: 'pointer',
                    border: difficulty === lvl.id ? '4px solid #0284c7' : '2px solid #cbd5e1',
                    background: difficulty === lvl.id ? '#e0f2fe' : 'var(--bg-card)',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '12px'
                  }}
                  role="radio"
                  aria-checked={difficulty === lvl.id}
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setDifficulty(lvl.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                    <span style={{ fontSize: 'var(--font-xl)', fontWeight: 800 }}>{lvl.label}</span>
                    <span style={{ fontSize: '28px' }}>
                      {lvl.id === 'easy' ? '🌱' : lvl.id === 'medium' ? '🌿' : '🌳'}
                    </span>
                  </div>
                  <p style={{ fontSize: 'var(--font-base)', color: 'var(--text-muted)', textAlign: 'left' }}>
                    {lvl.description}
                  </p>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <span className="game-badge">🎯 {lvl.targetCount} Items</span>
                    <span className="game-badge">⏱️ {lvl.memorizeTimeSec}s Look Time</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Big Start Button */}
            <div className="game-action-bar">
              <button 
                className="btn-primary-action"
                onClick={() => startNewRound(difficulty)}
                aria-label="Start Memory Game Round"
              >
                <Play size={26} fill="currentColor" />
                <span>Start Exercise</span>
              </button>
            </div>
          </div>
        )}

        {/* ================= STAGE 2: MEMORIZE (STUDY PHASE) ================= */}
        {gameState === 'MEMORIZE' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Status & Timer Bar */}
            <div className="game-status-bar">
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span className="game-badge">Round {roundNumber}</span>
                <span className="game-badge" style={{ textTransform: 'capitalize' }}>
                  {difficulty} Level
                </span>
              </div>

              <div className="game-timer-wrapper">
                <div className="game-timer-pill">
                  <Clock size={22} />
                  <span>Memorize Time: {timeLeft}s</span>
                </div>

                <button 
                  className="btn-control"
                  onClick={() => {
                    soundManager.playTap();
                    setIsTimerPaused(!isTimerPaused);
                  }}
                  title={isTimerPaused ? 'Resume timer' : 'Pause timer'}
                >
                  {isTimerPaused ? <Play size={18} /> : <Pause size={18} />}
                  <span>{isTimerPaused ? 'Resume' : 'Pause'}</span>
                </button>
              </div>
            </div>

            {/* Clear Prompt */}
            <div className="instruction-banner">
              <h3 className="instruction-title">
                👀 Look closely and remember these {targetItems.length} objects:
              </h3>
              <p className="instruction-subtitle">
                Take your time to notice each object's name and appearance.
              </p>
            </div>

            {/* Memory Tray */}
            <div className="tray-grid" role="region" aria-label="Objects to remember">
              {targetItems.map(item => (
                <GameCard 
                  key={item.id}
                  item={item}
                  disabled={true}
                />
              ))}
            </div>

            {/* Skip / I'm Ready Button */}
            <div className="game-action-bar">
              <button 
                className="btn-primary-action"
                onClick={advanceToRecall}
                aria-label="I have memorized the objects. Hide them and begin recall."
              >
                <EyeOff size={24} />
                <span>I'm Ready! Hide Objects</span>
              </button>
            </div>
          </div>
        )}

        {/* ================= STAGE 3: RECALL PHASE ================= */}
        {gameState === 'RECALL' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Status Bar */}
            <div className="game-status-bar">
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span className="game-badge">Round {roundNumber}</span>
                <span className="game-badge" style={{ background: '#e0f2fe', borderColor: '#0284c7', color: '#0369a1', fontWeight: 800 }}>
                  Selected: {selectedItems.length} of {targetItems.length}
                </span>
              </div>

              <span className="game-badge">
                ⏱️ Taking Your Time
              </span>
            </div>

            {/* Instruction Banner */}
            <div className="instruction-banner">
              <h3 className="instruction-title">
                ❓ Which objects were on the tray?
              </h3>
              <p className="instruction-subtitle">
                Tap each object you remember seeing. Tap again if you wish to unselect.
              </p>
            </div>

            {/* Recall Options Grid */}
            <div className="tray-grid" role="group" aria-label="Select the objects you saw">
              {allOptionItems.map(item => {
                const isSelected = selectedItems.some(s => s.id === item.id);
                return (
                  <GameCard 
                    key={item.id}
                    item={item}
                    selectable={true}
                    selected={isSelected}
                    onClick={() => handleToggleSelect(item)}
                  />
                );
              })}
            </div>

            {/* Check Answers Button */}
            <div className="game-action-bar">
              <button 
                className="btn-primary-action"
                onClick={handleSubmitAnswers}
                disabled={selectedItems.length === 0}
                style={{ opacity: selectedItems.length === 0 ? 0.6 : 1 }}
                aria-label="Submit your selections to check answers"
              >
                <CheckCircle2 size={24} />
                <span>Check My Answers ({selectedItems.length} selected)</span>
              </button>
            </div>
          </div>
        )}

        {/* ================= STAGE 4: RESULTS & FEEDBACK ================= */}
        {gameState === 'RESULTS' && lastResult && (
          <GameResults 
            resultData={lastResult}
            onNextRound={handleNextRound}
            onGoHome={onGoHome}
            onViewProgress={onViewProgress}
            voiceEnabled={voiceEnabled}
          />
        )}
      </div>
    </main>
  );
}
