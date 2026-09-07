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

  // --------------------------------------------------
  // Get currently selected language
  // --------------------------------------------------

  const getLanguage = () => {
    try {
      const savedSettings = localStorage.getItem(
        'cognicode_user_settings'
      );

      if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        return settings.language || 'en';
      }
    } catch (error) {
      console.warn('Could not read language setting:', error);
    }

    return 'en';
  };

  const language = getLanguage();

  // --------------------------------------------------
  // Translated object names
  // --------------------------------------------------

  const objectTranslations = {
    'reading glasses': {
      hi: 'पढ़ने का चश्मा',
      as: 'পঢ়াৰ চশমা'
    },

    'walking shoe': {
      hi: 'चलने का जूता',
      as: 'খোজ কঢ়াৰ জোতা'
    },

    'garden bird': {
      hi: 'बगीचे की चिड़िया',
      as: 'বাগিচাৰ চৰাই'
    },

    'sun hat': {
      hi: 'धूप की टोपी',
      as: 'ৰ’দৰ টুপী'
    },

    'golden bell': {
      hi: 'सुनहरी घंटी',
      as: 'সোণালী ঘণ্টা'
    },

    'bright flower': {
      hi: 'सुंदर फूल',
      as: 'ধুনীয়া ফুল'
    },

    'apple': {
      hi: 'सेब',
      as: 'আপেল'
    },

    'teacup': {
      hi: 'चाय का कप',
      as: 'চাহৰ কাপ'
    },

    'tea cup': {
      hi: 'चाय का कप',
      as: 'চাহৰ কাপ'
    },

    'key': {
      hi: 'चाबी',
      as: 'চাবি'
    },

    'book': {
      hi: 'किताब',
      as: 'কিতাপ'
    },

    'water bottle': {
      hi: 'पानी की बोतल',
      as: 'পানীৰ বটল'
    },

    'umbrella': {
      hi: 'छाता',
      as: 'ছাতি'
    },

    'clock': {
      hi: 'घड़ी',
      as: 'ঘড়ী'
    },

    'flower': {
      hi: 'फूल',
      as: 'ফুল'
    },

    'shoe': {
      hi: 'जूता',
      as: 'জোতা'
    },

    'cozy house': {
  hi: 'आरामदायक घर',
  as: 'আৰামদায়ক ঘৰ'
},

'rain umbrella': {
  hi: 'बारिश की छतरी',
  as: 'বৰষুণৰ ছাতি'
},

'morning sun': {
  hi: 'सुबह का सूरज',
  as: 'ৰাতিপুৱাৰ সূৰ্য'
},

'house key': {
  hi: 'घर की चाबी',
  as: 'ঘৰৰ চাবি'
},

'acoustic guitar': {
  hi: 'अकूस्टिक गिटार',
  as: 'একুষ্টিক গীটাৰ'
},

'story book': {
  hi: 'कहानी की किताब',
  as: 'গল্পৰ কিতাপ'
},

'red apple': {
  hi: 'लाल सेब',
  as: 'ৰঙা আপেল'
},

'blue car': {
  hi: 'नीली कार',
  as: 'নীলা গাড়ী'
},

'bedside lamp': {
  hi: 'बिस्तर के पास का लैम्प',
  as: 'বিচনাৰ কাষৰ লেম্প'
},

'ripe banana': {
  hi: 'पका केला',
  as: 'পকা কল'
},

'alarm clock': {
  hi: 'अलार्म घड़ी',
  as: 'এলাৰ্ম ঘড়ী'
},
  };

  // --------------------------------------------------
  // Get translated object name
  // --------------------------------------------------

  const getObjectName = () => {
    const originalName = item?.name || '';
    const normalizedName = originalName
      .trim()
      .toLowerCase();

    if (
      language !== 'en' &&
      objectTranslations[normalizedName]?.[language]
    ) {
      return objectTranslations[
        normalizedName
      ][language];
    }

    return originalName;
  };

  // --------------------------------------------------
  // Accessibility status translations
  // --------------------------------------------------

  const getStatusText = () => {
    const statusTexts = {
      en: {
        selected: 'Selected.',
        correct: 'Correct answer.',
        incorrect: 'Incorrect selection.',
        missed: 'Missed object from tray.'
      },

      hi: {
        selected: 'चयनित।',
        correct: 'सही उत्तर।',
        incorrect: 'गलत चयन।',
        missed: 'ट्रे से छूटी हुई वस्तु।'
      },

      as: {
        selected: 'নিৰ্বাচিত।',
        correct: 'সঠিক উত্তৰ।',
        incorrect: 'ভুল নিৰ্বাচন।',
        missed: 'ট্ৰেৰ পৰা বাদ পৰা বস্তু।'
      }
    };

    return (
      statusTexts[language] ||
      statusTexts.en
    );
  };

  // --------------------------------------------------
  // Card styling
  // --------------------------------------------------

  const getCardClass = () => {
    let classes = ['object-card'];

    if (selectable) {
      classes.push('selectable');
    }

    if (selected) {
      classes.push('selected');
    }

    if (status === 'correct') {
      classes.push('correct');
    }

    if (status === 'incorrect') {
      classes.push('incorrect');
    }

    if (status === 'missed') {
      classes.push('missed');
    }

    return classes.join(' ');
  };

  // --------------------------------------------------
  // Accessibility label
  // --------------------------------------------------

  const getAriaLabel = () => {
    const translatedName = getObjectName();
    const statusText = getStatusText();

    let label = `${translatedName}.`;

    if (selected) {
      label += ` ${statusText.selected}`;
    }

    if (status === 'correct') {
      label += ` ${statusText.correct}`;
    }

    if (status === 'incorrect') {
      label += ` ${statusText.incorrect}`;
    }

    if (status === 'missed') {
      label += ` ${statusText.missed}`;
    }

    return label;
  };

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <div
      className={getCardClass()}
      onClick={
        !disabled && selectable
          ? onClick
          : undefined
      }
      role={
        selectable
          ? 'checkbox'
          : 'figure'
      }
      aria-checked={
        selectable
          ? selected
          : undefined
      }
      aria-label={getAriaLabel()}
      tabIndex={
        selectable && !disabled
          ? 0
          : -1
      }
      onKeyDown={(e) => {
        if (
          !disabled &&
          selectable &&
          (
            e.key === 'Enter' ||
            e.key === ' '
          )
        ) {
          e.preventDefault();

          if (onClick) {
            onClick();
          }
        }
      }}
      style={{
        backgroundColor:
          status
            ? undefined
            : (
              selected
                ? undefined
                : item.color
            ),

        borderColor:
          status
            ? undefined
            : (
              selected
                ? undefined
                : item.borderColor
            )
      }}
    >

      {/* =========================
          STATUS BADGES
      ========================== */}

      {selected && !status && (
        <div
          className="selection-check-indicator"
          aria-hidden="true"
        >
          <Check
            size={20}
            strokeWidth={3}
          />
        </div>
      )}

      {status === 'correct' && (
        <div
          className="selection-check-indicator"
          style={{
            background:
              'var(--color-success)'
          }}
          aria-hidden="true"
        >
          <Check
            size={20}
            strokeWidth={3}
          />
        </div>
      )}

      {status === 'incorrect' && (
        <div
          className="selection-check-indicator"
          style={{
            background:
              'var(--color-danger)'
          }}
          aria-hidden="true"
        >
          <X
            size={20}
            strokeWidth={3}
          />
        </div>
      )}

      {status === 'missed' && (
        <div
          className="selection-check-indicator"
          style={{
            background:
              'var(--color-warning)'
          }}
          aria-hidden="true"
        >
          <AlertCircle
            size={20}
            strokeWidth={3}
          />
        </div>
      )}

      {/* =========================
          OBJECT EMOJI
      ========================== */}

      <span
        className="object-emoji"
        role="img"
        aria-hidden="true"
      >
        {item.emoji}
      </span>

      {/* =========================
          TRANSLATED OBJECT NAME
      ========================== */}

      {showLabel && (
        <span className="object-label">
          {getObjectName()}
        </span>
      )}

    </div>
  );
}