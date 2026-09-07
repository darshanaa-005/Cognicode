import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Mic,
  Search,
  Volume2
} from 'lucide-react';

const LABELS = {
  en: {
    title: 'Voice Companion',
    subtitle: 'Just tell Cognicode what you want to watch or listen to.',
    ask: 'What would you like to watch?',
    listening: 'Listening...',
    tapToSpeak: 'Tap the microphone and speak',
    stop: 'Stop Listening',
    search: 'Search YouTube',
    examplesTitle: 'Try saying',
    ex1: 'Play old songs',
    ex2: 'Show videos about Ooty',
    ex3: 'Play devotional music',
    typedPlaceholder: 'Or type what you want to search...',
    back: 'Back to Home',
    opened: 'Opening YouTube...',
    unsupported: 'Voice input is not supported in this browser. You can type your search below.'
  },

  hi: {
    title: 'वॉइस साथी',
    subtitle: 'बस बताइए कि आप क्या देखना या सुनना चाहते हैं।',
    ask: 'आप क्या देखना चाहते हैं?',
    listening: 'सुन रहा है...',
    tapToSpeak: 'माइक्रोफ़ोन दबाकर बोलें',
    stop: 'सुनना बंद करें',
    search: 'YouTube पर खोजें',
    examplesTitle: 'ऐसा बोलकर देखें',
    ex1: 'पुराने गाने चलाओ',
    ex2: 'ऊटी के वीडियो दिखाओ',
    ex3: 'भक्ति गीत चलाओ',
    typedPlaceholder: 'या अपनी खोज यहाँ लिखें...',
    back: 'होम पर वापस जाएँ',
    opened: 'YouTube खोला जा रहा है...',
    unsupported: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। नीचे अपनी खोज लिख सकते हैं।'
  },

  as: {
    title: 'ভইচ সহযোগী',
    subtitle: 'আপুনি কি চাব বা শুনিব বিচাৰে, কেৱল কওক।',
    ask: 'আপুনি কি চাব বিচাৰে?',
    listening: 'শুনি আছে...',
    tapToSpeak: 'মাইক্ৰ’ফোন টিপি কথা কওক',
    stop: 'শুনা বন্ধ কৰক',
    search: 'YouTube-ত বিচাৰক',
    examplesTitle: 'এইদৰে কৈ চাওক',
    ex1: 'পুৰণি গান বজাওক',
    ex2: 'Ooty-ৰ ভিডিঅ’ দেখুৱাওক',
    ex3: 'ভক্তিমূলক গান বজাওক',
    typedPlaceholder: 'অথবা আপুনি কি বিচাৰে লিখক...',
    back: 'Home লৈ উভতি যাওক',
    opened: 'YouTube খোলা হৈছে...',
    unsupported: 'এই ব্ৰাউজাৰত ভইচ ইনপুট সমৰ্থিত নহয়। তলত আপোনাৰ সন্ধান লিখিব পাৰে।'
  }
};

const getSpeechLanguage = (language) => {
  if (language === 'hi') return 'hi-IN';
  if (language === 'as') return 'en-IN';
  return 'en-IN';
};

const cleanCommand = (text) => {
  return text
    .replace(
      /^(please\s+)?(play|show|find|search|open|watch)\s+/i,
      ''
    )
    .replace(/\s+(on\s+)?youtube\s*$/i, '')
    .trim();
};

export default function VoiceCompanion({
  onGoHome,
  language = 'en'
}) {
  const labels = LABELS[language] || LABELS.en;

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [message, setMessage] = useState('');
  const [typedQuery, setTypedQuery] = useState('');
  const [supported, setSupported] = useState(true);

  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSupported(false);
      return undefined;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = getSpeechLanguage(language);
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setMessage('');
    };

    recognition.onresult = (event) => {
      const spokenText =
        event.results?.[0]?.[0]?.transcript || '';

      setTranscript(spokenText);

      const query = cleanCommand(spokenText);

      if (query) {
        openYouTube(query);
      }
    };

    recognition.onerror = (event) => {
      console.error(
        'Voice Companion speech recognition error:',
        event.error
      );

      setIsListening(false);

      if (event.error === 'not-allowed') {
        setMessage(
          'Microphone permission is needed to use voice search.'
        );
      } else {
        setMessage(
          'I could not understand that. Please try again.'
        );
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch {
        // Recognition may already be stopped.
      }
    };
  }, [language]);

  const openYouTube = (query) => {
    const cleanedQuery = query.trim();

    if (!cleanedQuery) return;

    const youtubeUrl =
      `https://www.youtube.com/results?search_query=${encodeURIComponent(
        cleanedQuery
      )}`;

    setMessage(labels.opened);

    // Use same-tab navigation instead of window.open().
    // SpeechRecognition callbacks do not always count as a
    // direct user gesture, so popup blockers can prevent
    // window.open() from working.
    window.location.assign(youtubeUrl);
  };

  const startListening = () => {
    if (!supported) {
      return;
    }

    setTranscript('');
    setMessage('');

    try {
      recognitionRef.current?.start();
    } catch (error) {
      // Browser can throw if start() is called while already active.
      console.error(
        'Voice Companion could not start:',
        error
      );
    }
  };

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Safe no-op if recognition is already stopped.
    }
  };

  const handleTypedSearch = (event) => {
    event.preventDefault();

    const query = cleanCommand(typedQuery);

    if (query) {
      openYouTube(query);
    }
  };

  return (
    <main
      className="personal-memory-page"
      style={{
        minHeight: '620px'
      }}
    >
      <button
        type="button"
        className="btn-nav-home"
        onClick={onGoHome}
      >
        <ArrowLeft size={22} />
        {labels.back}
      </button>

      <section
        style={{
          width: '100%',
          maxWidth: '760px',
          margin: '24px auto 0',
          padding: '36px 28px',
          borderRadius: '28px',
          background: '#ffffff',
          border: '2px solid #ddd6fe',
          boxShadow: '0 12px 30px rgba(99, 102, 241, 0.10)',
          textAlign: 'center'
        }}
      >
        <div
          style={{
            width: '86px',
            height: '86px',
            margin: '0 auto 18px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: isListening ? '#fee2e2' : '#ede9fe',
            border: isListening
              ? '3px solid #fca5a5'
              : '3px solid #c4b5fd'
          }}
        >
          <Mic
            size={42}
            style={{
              color: isListening
                ? '#dc2626'
                : '#6d28d9'
            }}
          />
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '8px',
            color: '#dc2626',
            fontWeight: 800
          }}
        >
          <Mic size={20} />
          Voice Companion
        </div>

        <h1
          style={{
            margin: '4px 0 10px',
            color: '#172554'
          }}
        >
          {labels.title}
        </h1>

        <p
          style={{
            maxWidth: '560px',
            margin: '0 auto',
            color: '#64748b',
            lineHeight: 1.6
          }}
        >
          {labels.subtitle}
        </p>

        <h2
          style={{
            margin: '30px 0 8px',
            color: '#172554'
          }}
        >
          {isListening
            ? labels.listening
            : labels.ask}
        </h2>

        <p
          style={{
            margin: '0 0 20px',
            color: '#64748b'
          }}
        >
          {labels.tapToSpeak}
        </p>

        <button
          type="button"
          onClick={
            isListening
              ? stopListening
              : startListening
          }
          disabled={!supported}
          style={{
            width: '150px',
            height: '150px',
            borderRadius: '50%',
            border: 'none',
            background: isListening
              ? '#dc2626'
              : '#7c3aed',
            color: '#ffffff',
            boxShadow: isListening
              ? '0 12px 25px rgba(220, 38, 38, 0.25)'
              : '0 12px 25px rgba(124, 58, 237, 0.25)',
            cursor: supported
              ? 'pointer'
              : 'not-allowed',
            display: 'inline-flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            fontWeight: 800
          }}
          aria-label={
            isListening
              ? labels.stop
              : labels.tapToSpeak
          }
        >
          <Mic size={42} />
          <span>
            {isListening
              ? labels.stop
              : 'Speak'}
          </span>
        </button>

        {transcript && (
          <div
            style={{
              margin: '24px auto 0',
              maxWidth: '620px',
              padding: '14px 18px',
              borderRadius: '16px',
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              textAlign: 'left'
            }}
          >
            <strong>🗣️ {transcript}</strong>
          </div>
        )}

        {message && (
          <div
            style={{
              margin: '16px auto 0',
              padding: '12px 16px',
              borderRadius: '14px',
              background: '#f0fdf4',
              border: '1px solid #86efac',
              color: '#166534',
              fontWeight: 700
            }}
          >
            {message}
          </div>
        )}

        {!supported && (
          <p
            style={{
              marginTop: '16px',
              color: '#92400e',
              fontWeight: 600
            }}
          >
            {labels.unsupported}
          </p>
        )}

        <div
          style={{
            marginTop: '32px',
            paddingTop: '24px',
            borderTop: '1px solid #e2e8f0'
          }}
        >
          <h3
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px',
              color: '#334155'
            }}
          >
            <Volume2 size={20} />
            {labels.examplesTitle}
          </h3>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '10px',
              marginTop: '14px'
            }}
          >
            {[labels.ex1, labels.ex2, labels.ex3].map(
              (example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => {
                    const query = cleanCommand(example);
                    setTranscript(example);
                    openYouTube(query);
                  }}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '14px',
                    border: '1px solid #c4b5fd',
                    background: '#faf5ff',
                    color: '#5b21b6',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {example}
                </button>
              )
            )}
          </div>
        </div>

        <form
          onSubmit={handleTypedSearch}
          style={{
            display: 'flex',
            gap: '10px',
            marginTop: '24px'
          }}
        >
          <input
            value={typedQuery}
            onChange={(event) =>
              setTypedQuery(event.target.value)
            }
            placeholder={labels.typedPlaceholder}
            aria-label={labels.typedPlaceholder}
            style={{
              flex: 1,
              minHeight: '50px',
              padding: '12px 16px',
              borderRadius: '14px',
              border: '2px solid #cbd5e1',
              fontSize: '1rem'
            }}
          />

          <button
            type="submit"
            style={{
              minWidth: '54px',
              border: 'none',
              borderRadius: '14px',
              background: '#dc2626',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
            aria-label={labels.search}
            title={labels.search}
          >
            <Search size={22} />
          </button>
        </form>
      </section>
    </main>
  );
}
