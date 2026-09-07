import React from 'react';
import {
  Volume2,
  VolumeX,
  Eye,
  Home,
  Mic,
  MicOff,
  Globe,
  UserRound
} from 'lucide-react';

import { soundManager } from '../utils/audio';
import { t } from '../utils/i18n';

export default function Header({
  currentScreen,
  onNavigate,
  settings,
  onUpdateSettings
}) {
  const language = settings.language || 'en';

  // --------------------------------------------------
  // Localized header labels
  // --------------------------------------------------

  const headerText = {
    en: {
      home: 'Home',
      text: 'Text',
      contrast: 'Contrast',
      sound: 'Sound',
      voice: 'Voice',
      caregiver: 'Caregiver',

      selectLanguage: 'Select language',
      changeTextSize: 'Change text size',
      toggleContrast: 'Toggle high contrast mode',
      toggleSound: 'Toggle game sounds',
      toggleVoice: 'Toggle voice narration for seniors',
      openCaregiver: 'Open Caregiver Dashboard',
      goBackHome: 'Go back to Home screen',

      standard: 'Standard',
      large: 'Large',
      extraLarge: 'Extra Large',

      voiceOn:
        'Voice assistant turned on. I will read text and give helpful tips.',
      voiceOff: 'Voice assistant turned off.',
      contrastOn: 'High contrast mode turned on',
      contrastOff: 'Normal contrast mode'
    },

    hi: {
      home: 'होम',
      text: 'टेक्स्ट',
      contrast: 'कॉन्ट्रास्ट',
      sound: 'ध्वनि',
      voice: 'आवाज़',
      caregiver: 'देखभालकर्ता',

      selectLanguage: 'भाषा चुनें',
      changeTextSize: 'टेक्स्ट का आकार बदलें',
      toggleContrast: 'हाई कॉन्ट्रास्ट मोड बदलें',
      toggleSound: 'गेम की ध्वनि बदलें',
      toggleVoice: 'आवाज़ में पढ़ने की सुविधा बदलें',
      openCaregiver: 'देखभालकर्ता डैशबोर्ड खोलें',
      goBackHome: 'होम स्क्रीन पर वापस जाएँ',

      standard: 'सामान्य',
      large: 'बड़ा',
      extraLarge: 'बहुत बड़ा',

      voiceOn:
        'आवाज़ सहायक चालू है। मैं टेक्स्ट पढ़ूँगा और उपयोगी सुझाव दूँगा।',
      voiceOff: 'आवाज़ सहायक बंद है।',
      contrastOn: 'हाई कॉन्ट्रास्ट मोड चालू है',
      contrastOff: 'सामान्य कॉन्ट्रास्ट मोड'
    },

    as: {
      home: 'হোম',
      text: 'লিখনী',
      contrast: 'কনট্ৰাষ্ট',
      sound: 'শব্দ',
      voice: 'কণ্ঠ',
      caregiver: 'যত্ন লওঁতা',

      selectLanguage: 'ভাষা বাছনি কৰক',
      changeTextSize: 'লিখনীৰ আকাৰ সলনি কৰক',
      toggleContrast: 'হাই কনট্ৰাষ্ট মোড সলনি কৰক',
      toggleSound: 'গেমৰ শব্দ সলনি কৰক',
      toggleVoice: 'কণ্ঠ পঢ়াৰ সুবিধা সলনি কৰক',
      openCaregiver: 'যত্ন লওঁতাৰ ডেশ্বব’ৰ্ড খোলক',
      goBackHome: 'হোম স্ক্ৰীণলৈ উভতি যাওক',

      standard: 'সাধাৰণ',
      large: 'ডাঙৰ',
      extraLarge: 'অতি ডাঙৰ',

      voiceOn:
        'কণ্ঠ সহায়ক চালু হৈছে। মই লিখনী পঢ়ি শুনাম আৰু উপযোগী পৰামৰ্শ দিম।',
      voiceOff: 'কণ্ঠ সহায়ক বন্ধ হৈছে।',
      contrastOn: 'হাই কনট্ৰাষ্ট মোড চালু হৈছে',
      contrastOff: 'সাধাৰণ কনট্ৰাষ্ট মোড'
    }
  };

  const text = headerText[language] || headerText.en;

  // --------------------------------------------------
  // Greeting
  // --------------------------------------------------

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) {
      return t(language, 'goodMorning');
    }

    if (hour < 17) {
      return t(language, 'goodAfternoon');
    }

    return t(language, 'goodEvening');
  };

  // --------------------------------------------------
  // Localized date
  // --------------------------------------------------

  const getFriendlyDate = () => {
    const localeMap = {
      en: 'en-IN',
      hi: 'hi-IN',
      as: 'as-IN'
    };

    return new Date().toLocaleDateString(
      localeMap[language] || 'en-IN',
      {
        weekday: 'long',
        month: 'short',
        day: 'numeric'
      }
    );
  };

  // --------------------------------------------------
  // Text size
  // --------------------------------------------------

  const handleFontSizeCycle = () => {
    soundManager.playTap();

    const sizes = ['normal', 'large', 'xlarge'];

    const nextIdx =
      (sizes.indexOf(settings.fontSize) + 1) %
      sizes.length;

    const nextSize = sizes[nextIdx];

    onUpdateSettings({
      ...settings,
      fontSize: nextSize
    });

    if (settings.voiceEnabled) {
      let sizeText = text.standard;

      if (nextSize === 'large') {
        sizeText = text.large;
      }

      if (nextSize === 'xlarge') {
        sizeText = text.extraLarge;
      }

      soundManager.speak(
        `${text.text}: ${sizeText}`
      );
    }
  };

  const getTextSizeLabel = () => {
    if (settings.fontSize === 'xlarge') {
      return `${text.text}: A++`;
    }

    if (settings.fontSize === 'large') {
      return `${text.text}: A+`;
    }

    return `${text.text}: A`;
  };

  // --------------------------------------------------
  // Contrast
  // --------------------------------------------------

  const handleContrastToggle = () => {
    soundManager.playTap();

    const nextContrast = !settings.highContrast;

    onUpdateSettings({
      ...settings,
      highContrast: nextContrast
    });

    if (settings.voiceEnabled) {
      soundManager.speak(
        nextContrast
          ? text.contrastOn
          : text.contrastOff
      );
    }
  };

  // --------------------------------------------------
  // Sound
  // --------------------------------------------------

  const handleSoundToggle = () => {
    const nextSound = !settings.soundEnabled;

    soundManager.setSoundEnabled(nextSound);

    onUpdateSettings({
      ...settings,
      soundEnabled: nextSound
    });

    if (nextSound) {
      soundManager.playSuccess();
    }
  };

  // --------------------------------------------------
  // Voice
  // --------------------------------------------------

  const handleVoiceToggle = () => {
    const nextVoice = !settings.voiceEnabled;

    soundManager.setVoiceEnabled(nextVoice);

    onUpdateSettings({
      ...settings,
      voiceEnabled: nextVoice
    });

    if (nextVoice) {
      soundManager.speak(text.voiceOn);
    }
  };

  // --------------------------------------------------
  // Language
  // --------------------------------------------------

  const handleLanguageChange = (event) => {
    soundManager.playTap();

    const selectedLanguage = event.target.value;

    onUpdateSettings({
      ...settings,
      language: selectedLanguage
    });
  };

  // --------------------------------------------------
  // Caregiver Dashboard
  // --------------------------------------------------

  const handleCaregiverNavigation = () => {
    soundManager.playTap();
    onNavigate('caregiver');
  };

  // --------------------------------------------------
  // Screen
  // --------------------------------------------------

  return (
    <header
      className="app-header"
      role="banner"
    >

      {/* =========================
          BRAND / HOME
      ========================== */}

      <div className="header-brand">

        {currentScreen !== 'home' ? (
          <button
            className="btn-nav-home"
            onClick={() => {
              soundManager.playTap();
              onNavigate('home');
            }}
            aria-label={text.goBackHome}
            title={text.goBackHome}
            type="button"
          >
            <Home size={26} />

            <span>
              {text.home}
            </span>
          </button>
        ) : (
          <div
            className="brand-icon-wrapper"
            aria-hidden="true"
          >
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


      {/* =========================
          HEADER CONTROLS
      ========================== */}

      <div
        className="header-controls"
        role="toolbar"
        aria-label={text.selectLanguage}
      >

        {/* Language Selector */}

        <div className="language-selector">

          <Globe size={20} />

          <select
            value={language}
            onChange={handleLanguageChange}
            aria-label={text.selectLanguage}
            title={text.selectLanguage}
          >
            <option value="en">
              English
            </option>

            <option value="hi">
              हिंदी
            </option>

            <option value="as">
              অসমীয়া
            </option>
          </select>

        </div>


        {/* Text Size */}

        <button
          className="btn-control"
          onClick={handleFontSizeCycle}
          title={text.changeTextSize}
          aria-label={`${text.changeTextSize}. ${getTextSizeLabel()}`}
          type="button"
        >
          <span
            style={{
              fontSize: '1.2em',
              fontWeight: 800
            }}
          >
            A
          </span>

          <span>
            {getTextSizeLabel()}
          </span>
        </button>


        {/* High Contrast */}

        <button
          className={`btn-control ${
            settings.highContrast
              ? 'active'
              : ''
          }`}
          onClick={handleContrastToggle}
          title={text.toggleContrast}
          aria-label={text.toggleContrast}
          type="button"
        >
          <Eye size={20} />

          <span>
            {text.contrast}
          </span>
        </button>


        {/* Sound */}

        <button
          className={`btn-control ${
            settings.soundEnabled
              ? 'active'
              : ''
          }`}
          onClick={handleSoundToggle}
          title={text.toggleSound}
          aria-label={text.toggleSound}
          type="button"
        >
          {settings.soundEnabled ? (
            <Volume2 size={20} />
          ) : (
            <VolumeX size={20} />
          )}

          <span>
            {text.sound}
          </span>
        </button>


        {/* Voice */}

        <button
          className={`btn-control ${
            settings.voiceEnabled
              ? 'active'
              : ''
          }`}
          onClick={handleVoiceToggle}
          title={text.toggleVoice}
          aria-label={text.toggleVoice}
          type="button"
        >
          {settings.voiceEnabled ? (
            <Mic size={20} />
          ) : (
            <MicOff size={20} />
          )}

          <span>
            {text.voice}
          </span>
        </button>


        {/* Caregiver Dashboard */}

        <button
          className={`btn-caregiver ${
            currentScreen === 'caregiver'
              ? 'active'
              : ''
          }`}
          onClick={handleCaregiverNavigation}
          title={text.openCaregiver}
          aria-label={text.openCaregiver}
          type="button"
        >
          <UserRound size={20} />

          <span>
            {text.caregiver}
          </span>
        </button>

      </div>
    </header>
  );
}