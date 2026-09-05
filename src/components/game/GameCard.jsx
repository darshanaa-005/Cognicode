import React from 'react';
import { Check, X, AlertCircle } from 'lucide-react';

export default function GameCard({ 
  item, 
  selectable = false, 
  selected = false, 
  status = null, // 'correct' | 'incorrect' | 'missed' | null
  onClick,
  showLabel = true,
  disabled = false
}) {
  const getCardClass = () => {
    let classes = ['object-card'];
    if (selectable) classes.push('selectable');
    if (selected) classes.push('selected');
    if (status === 'correct') classes.push('correct');
    if (status === 'incorrect') classes.push('incorrect');
    if (status === 'missed') classes.push('missed');
    return classes.join(' ');
  };

  const getAriaLabel = () => {
    let label = `${item.name}. ${item.hint}.`;
    if (selected) label += ' Selected.';
    if (status === 'correct') label += ' Correct answer.';
    if (status === 'incorrect') label += ' Incorrect selection.';
    if (status === 'missed') label += ' Missed object from tray.';
    return label;
  };

  return (
    <div
      className={getCardClass()}
      onClick={!disabled && selectable ? onClick : undefined}
      role={selectable ? 'checkbox' : 'figure'}
      aria-checked={selectable ? selected : undefined}
      aria-label={getAriaLabel()}
      tabIndex={selectable && !disabled ? 0 : -1}
      onKeyDown={(e) => {
        if (!disabled && selectable && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick && onClick();
        }
      }}
      style={{
        backgroundColor: status ? undefined : (selected ? undefined : item.color),
        borderColor: status ? undefined : (selected ? undefined : item.borderColor)
      }}
    >
      {/* Top Right Status Badge */}
      {selected && !status && (
        <div className="selection-check-indicator" aria-hidden="true">
          <Check size={20} strokeWidth={3} />
        </div>
      )}

      {status === 'correct' && (
        <div 
          className="selection-check-indicator" 
          style={{ background: 'var(--color-success)' }}
          aria-hidden="true"
        >
          <Check size={20} strokeWidth={3} />
        </div>
      )}

      {status === 'incorrect' && (
        <div 
          className="selection-check-indicator" 
          style={{ background: 'var(--color-danger)' }}
          aria-hidden="true"
        >
          <X size={20} strokeWidth={3} />
        </div>
      )}

      {status === 'missed' && (
        <div 
          className="selection-check-indicator" 
          style={{ background: 'var(--color-warning)' }}
          aria-hidden="true"
        >
          <AlertCircle size={20} strokeWidth={3} />
        </div>
      )}

      {/* Main Object Visual */}
      <span className="object-emoji" role="img" aria-hidden="true">
        {item.emoji}
      </span>

      {/* Object Label */}
      {showLabel && (
        <span className="object-label">
          {item.name}
        </span>
      )}
    </div>
  );
}
