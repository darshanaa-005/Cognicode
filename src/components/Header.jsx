import React from 'react';
import { Volume2, VolumeX, Eye, Sparkles, Home, ArrowLeft, Mic, MicOff } from 'lucide-react';
import { soundManager } from '../utils/audio';

export default function Header({ 
  currentScreen, 
  onNavigate, 
  settings, 
  onUpdateSettings 
}) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getFriendlyDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleFontSizeCycle = () => {
    soundManager.playTap();
    const sizes = ['normal', 'large', 'xlarge'];
    const nextIdx = (sizes.indexOf(settings.fontSize) + 1) % sizes.length;
    const nextSize = sizes[nextIdx];
    onUpdateSettings({ ...settings, fontSize: nextSize });
    
    if (settings.voiceEnabled) {
      soundManager.speak(`Text size set to ${nextSize === 'xlarge' ? 'Extra Large' : nextSize === 'large' ? 'Large' : 'Standard'}`);
    }
  };

  const handleContrastToggle = () => {
    soundManager.playTap();
    const nextContrast = !settings.highContrast;
    onUpdateSettings({ ...settings, highContrast: nextContrast });
    if (settings.voiceEnabled) {
      soundManager.speak(nextContrast ? 'High contrast mode turned on' : 'Normal contrast mode');
    }
  };

  const handleSoundToggle = () => {
    const nextSound = !settings.soundEnabled;
    soundManager.setSoundEnabled(nextSound);
    onUpdateSettings({ ...settings, soundEnabled: nextSound });
    if (nextSound) {
      soundManager.playSuccess();
    }
  };

  const handleVoiceToggle = () => {
    const nextVoice = !settings.voiceEnabled;
    soundManager.setVoiceEnabled(nextVoice);
    onUpdateSettings({ ...settings, voiceEnabled: nextVoice });
    if (nextVoice) {
      soundManager.speak('Voice assistant turned on. I will read text and give helpful tips.');
    }
  };

  const getTextSizeLabel = () => {
    if (settings.fontSize === 'xlarge') return 'Text: A++';
    if (settings.fontSize === 'large') return 'Text: A+';
    return 'Text: A';
  };

  return (
    <header className="app-header" role="banner">
      <div className="header-brand">
        {currentScreen !== 'home' ? (
          <button 
            className="btn-nav-home" 
            onClick={() => {
              soundManager.playTap();
              onNavigate('home');
            }}
            aria-label="Go back to Home screen"
          >
            <Home size={26} />
            <span>Home</span>
          </button>
        ) : (
          <div className="brand-icon-wrapper" aria-hidden="true">
            🧠
          </div>
        )}
        
        <div>
          <h1 className="brand-title">
            Cognicode
          </h1>
          <p className="brand-subtitle">
            {getGreeting()} • {getFriendlyDate()}
          </p>
        </div>
      </div>

      <div className="header-controls" role="toolbar" aria-label="Accessibility options">
        {/* Text Size Switcher */}
        <button 
          className="btn-control" 
          onClick={handleFontSizeCycle}
          title="Change Text Size"
          aria-label={`Change text size. Currently ${settings.fontSize}`}
        >
          <span style={{ fontSize: '1.2em', fontWeight: 800 }}>A</span>
          <span>{getTextSizeLabel()}</span>
        </button>

        {/* High Contrast Switcher */}
        <button 
          className={`btn-control ${settings.highContrast ? 'active' : ''}`}
          onClick={handleContrastToggle}
          title="Toggle High Contrast"
          aria-label="Toggle high contrast mode"
        >
          <Eye size={20} />
          <span>Contrast</span>
        </button>

        {/* Sound Effects Toggle */}
        <button 
          className={`btn-control ${settings.soundEnabled ? 'active' : ''}`}
          onClick={handleSoundToggle}
          title="Toggle Sound Effects"
          aria-label="Toggle game sounds"
        >
          {settings.soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          <span>Sound</span>
        </button>

        {/* Voice Speech Toggle */}
        <button 
          className={`btn-control ${settings.voiceEnabled ? 'active' : ''}`}
          onClick={handleVoiceToggle}
          title="Toggle Voice Reader"
          aria-label="Toggle voice narration for seniors"
        >
          {settings.voiceEnabled ? <Mic size={20} /> : <MicOff size={20} />}
          <span>Voice</span>
        </button>
      </div>
    </header>
  );
}
