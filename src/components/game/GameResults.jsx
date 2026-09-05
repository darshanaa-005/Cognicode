import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Award, ArrowRight, RotateCcw, Home, Clock, CheckCircle, AlertTriangle, Sparkles } from 'lucide-react';
import GameCard from './GameCard';
import { soundManager } from '../../utils/audio';

export default function GameResults({ 
  resultData, 
  onNextRound, 
  onGoHome, 
  onViewProgress, 
  voiceEnabled 
}) {
  const {
    correctCount,
    incorrectCount,
    missedCount,
    targetCount,
    accuracy,
    responseTimeMs,
    difficulty,
    targetItems,
    selectedItems,
    allOptionItems,
    roundNumber,
    isSessionComplete
  } = resultData;

  const responseTimeSec = (responseTimeMs / 1000).toFixed(1);
  const isPerfect = accuracy === 100;

  useEffect(() => {
    if (isPerfect) {
      soundManager.playCelebration();
      confetti({
        particleCount: 70,
        spread: 70,
        origin: { y: 0.6 }
      });
      if (voiceEnabled) {
        soundManager.speak(`Wonderful job! You achieved 100% accuracy in ${responseTimeSec} seconds.`);
      }
    } else {
      soundManager.playSuccess();
      if (voiceEnabled) {
        soundManager.speak(`Great effort! You found ${correctCount} out of ${targetCount} objects.`);
      }
    }
  }, [isPerfect, accuracy, responseTimeSec, voiceEnabled]);

  const getHeadline = () => {
    if (isPerfect) return '🌟 Outstanding Memory!';
    if (accuracy >= 70) return '👏 Great Job!';
    return '💪 Good Effort!';
  };

  const getSubtitle = () => {
    if (isPerfect) return `You recalled all ${targetCount} objects perfectly!`;
    if (accuracy >= 70) return `You correctly identified ${correctCount} out of ${targetCount} objects.`;
    return 'Every round helps train your memory. Keep going!';
  };

  return (
    <div className="results-card" role="region" aria-label="Game round results">
      <div className="celebration-icon" aria-hidden="true">
        {isPerfect ? '🎉' : '⭐'}
      </div>

      <div>
        <h2 className="results-headline">{getHeadline()}</h2>
        <p className="results-subtext">{getSubtitle()}</p>
      </div>

      {/* 5 Core Tracked Metrics Grid */}
      <div className="metrics-grid">
        {/* Correct Answers */}
        <div className="metric-box">
          <span className="metric-label">Correct Answers</span>
          <span className="metric-value" style={{ color: 'var(--color-success)' }}>
            {correctCount} / {targetCount}
          </span>
        </div>

        {/* Incorrect / Missed Answers */}
        <div className="metric-box">
          <span className="metric-label">Mistakes / Missed</span>
          <span className="metric-value" style={{ color: incorrectCount + missedCount === 0 ? 'var(--color-success)' : 'var(--color-warning)' }}>
            {incorrectCount + missedCount}
          </span>
        </div>

        {/* Response Time */}
        <div className="metric-box">
          <span className="metric-label">Response Time</span>
          <span className="metric-value">
            {responseTimeSec}s
          </span>
        </div>

        {/* Difficulty Level */}
        <div className="metric-box">
          <span className="metric-label">Difficulty</span>
          <span className="metric-value" style={{ textTransform: 'capitalize', fontSize: 'var(--font-xl)' }}>
            {difficulty}
          </span>
        </div>

        {/* Accuracy Score */}
        <div className="metric-box">
          <span className="metric-label">Accuracy</span>
          <span className="metric-value">
            {accuracy}%
          </span>
        </div>
      </div>

      {/* Visual Review of Items */}
      <div style={{ width: '100%', maxWidth: '780px', textAlign: 'left', marginTop: '12px' }}>
        <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 800, marginBottom: '12px', color: 'var(--text-main)' }}>
          Review: What was on the tray?
        </h3>
        
        <div className="tray-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
          {allOptionItems.map(item => {
            const isTarget = targetItems.some(t => t.id === item.id);
            const isSelected = selectedItems.some(s => s.id === item.id);

            let status = null;
            if (isTarget && isSelected) status = 'correct';
            else if (!isTarget && isSelected) status = 'incorrect';
            else if (isTarget && !isSelected) status = 'missed';

            return (
              <GameCard 
                key={item.id}
                item={item}
                status={status}
                disabled={true}
              />
            );
          })}
        </div>
      </div>

      {/* Action Navigation Buttons */}
      <div className="game-action-bar" style={{ width: '100%', marginTop: '16px' }}>
        <button 
          className="btn-primary-action"
          onClick={() => {
            soundManager.playTap();
            onNextRound();
          }}
          aria-label="Play another round"
        >
          <RotateCcw size={24} />
          <span>Play Next Round</span>
        </button>

        <button 
          className="btn-secondary-action"
          onClick={() => {
            soundManager.playTap();
            onViewProgress();
          }}
          aria-label="View updated progress"
        >
          <Award size={22} />
          <span>View in My Progress</span>
        </button>

        <button 
          className="btn-secondary-action"
          onClick={() => {
            soundManager.playTap();
            onGoHome();
          }}
          aria-label="Return to Home screen"
        >
          <Home size={22} />
          <span>Go Home</span>
        </button>
      </div>
    </div>
  );
}
