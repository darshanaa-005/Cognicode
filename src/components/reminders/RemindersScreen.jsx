import React, { useState } from 'react';
import { ArrowLeft, Bell, Plus, Check, CheckCircle2, Play, Sparkles, Trash2, Clock } from 'lucide-react';
import { soundManager } from '../../utils/audio';

export default function RemindersScreen({ 
  reminders, 
  onToggleReminder, 
  onAddReminder, 
  onDeleteReminder, 
  onGoHome, 
  onStartGame 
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
      icon: newCategory === 'Memory Game' ? '🧠' : newCategory === 'Hydration' ? '💧' : newCategory === 'Medication' ? '💊' : '🚶',
      completedToday: false
    });

    setNewTitle('');
    setShowAddModal(false);
  };

  const completedCount = reminders.filter(r => r.completedToday).length;

  return (
    <main className="main-content">
      {/* Sub-screen Navigation Bar */}
      <div className="screen-nav-bar">
        <h2 className="screen-headline">
          <span>⏰</span> Daily Activity Reminders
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

      {/* Overview Banner */}
      <section className="daily-quote-card" style={{ marginBottom: '24px' }}>
        <div>
          <h3 style={{ fontSize: 'var(--font-xl)', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
            Today's Schedule: {completedCount} of {reminders.length} Completed
          </h3>
          <p style={{ fontSize: 'var(--font-base)', color: 'var(--text-muted)' }}>
            Tap the large check button when you complete an activity.
          </p>
        </div>

        <button 
          className="btn-primary-action"
          style={{ minHeight: '52px', padding: '12px 24px', fontSize: 'var(--font-base)' }}
          onClick={() => {
            soundManager.playTap();
            setShowAddModal(true);
          }}
          aria-label="Add a new reminder"
        >
          <Plus size={22} />
          <span>Add Reminder</span>
        </button>
      </section>

      {/* Reminders List */}
      <div className="reminder-list" role="list">
        {reminders.map(rem => (
          <div 
            key={rem.id} 
            className={`reminder-item ${rem.completedToday ? 'done' : ''}`}
            role="listitem"
          >
            <div className="reminder-info">
              <span className="reminder-icon" aria-hidden="true">{rem.icon || '⏰'}</span>
              <div>
                <h4 className="reminder-title" style={{ textDecoration: rem.completedToday ? 'line-through' : 'none' }}>
                  {rem.title}
                </h4>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                  <span className="reminder-time">⏰ {rem.time}</span>
                  <span className="game-badge" style={{ padding: '4px 10px', fontSize: '13px' }}>
                    {rem.category}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {rem.category === 'Memory Game' && !rem.completedToday && (
                <button 
                  className="btn-control"
                  style={{ background: '#dcfce7', borderColor: '#86efac', color: '#15803d', fontWeight: 800 }}
                  onClick={() => {
                    soundManager.playTap();
                    onStartGame();
                  }}
                  title="Play Memory Game Now"
                >
                  <Play size={18} fill="currentColor" />
                  <span>Play Now</span>
                </button>
              )}

              <button 
                className={`btn-check-toggle ${rem.completedToday ? 'checked' : ''}`}
                onClick={() => handleToggle(rem.id)}
                aria-label={`Mark ${rem.title} as ${rem.completedToday ? 'incomplete' : 'done'}`}
              >
                <Check size={22} strokeWidth={3} />
                <span>{rem.completedToday ? 'Completed' : 'Mark Done'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Custom Reminder Modal */}
      {showAddModal && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="add-reminder-title">
          <div className="modal-dialog">
            <div className="modal-header">
              <h3 id="add-reminder-title" className="modal-title">Add New Activity Reminder</h3>
              <button 
                className="btn-modal-close" 
                onClick={() => setShowAddModal(false)}
                aria-label="Close add reminder modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateReminder} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: 'var(--font-lg)', fontWeight: 800, marginBottom: '8px' }}>
                  Activity Description
                </label>
                <input 
                  type="text" 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Afternoon Memory Game, Take Vitamins..."
                  required
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: 'var(--font-lg)',
                    borderRadius: 'var(--border-radius-sm)',
                    border: '2px solid #94a3b8',
                    fontFamily: 'inherit'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 'var(--font-lg)', fontWeight: 800, marginBottom: '8px' }}>
                  Reminder Time
                </label>
                <select 
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: 'var(--font-lg)',
                    borderRadius: 'var(--border-radius-sm)',
                    border: '2px solid #94a3b8',
                    fontFamily: 'inherit',
                    background: 'var(--bg-card)'
                  }}
                >
                  <option value="09:00 AM">09:00 AM (Morning)</option>
                  <option value="10:00 AM">10:00 AM (Morning Workout)</option>
                  <option value="11:30 AM">11:30 AM (Pre-Lunch)</option>
                  <option value="02:00 PM">02:00 PM (Afternoon)</option>
                  <option value="04:00 PM">04:00 PM (Afternoon Brain Boost)</option>
                  <option value="06:00 PM">06:00 PM (Evening Walk)</option>
                  <option value="08:00 PM">08:00 PM (Night Relaxation)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 'var(--font-lg)', fontWeight: 800, marginBottom: '8px' }}>
                  Category
                </label>
                <select 
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: 'var(--font-lg)',
                    borderRadius: 'var(--border-radius-sm)',
                    border: '2px solid #94a3b8',
                    fontFamily: 'inherit',
                    background: 'var(--bg-card)'
                  }}
                >
                  <option value="Memory Game">🧠 Memory Game</option>
                  <option value="Hydration">💧 Hydration & Water</option>
                  <option value="Medication">💊 Health & Vitamins</option>
                  <option value="Activity">🚶 Light Exercise / Walk</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                <button 
                  type="submit"
                  className="btn-primary-action"
                  style={{ flex: 1 }}
                >
                  Save Reminder
                </button>
                <button 
                  type="button"
                  className="btn-secondary-action"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
