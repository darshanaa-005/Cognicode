import React, { useMemo, useState } from 'react';

import {
  ArrowLeft,
  User,
  Brain,
  Target,
  Clock,
  Flame,
  TrendingUp,
  TrendingDown,
  Minus,
  Bell,
  AlertTriangle,
  CheckCircle,
  Activity,
  BarChart3,
  CalendarDays,
  Sparkles,
  Heart,
  Droplets,
  Footprints,
  Pill,
  Mic,
  Square,
  Trash2,
  Puzzle,
  FolderHeart
} from 'lucide-react';

import { soundManager } from '../../utils/audio';
import {
  getPersonalMemories,
  addPersonalMemory,
  deletePersonalMemory
} from '../../utils/personalMemoryStorage';
import {
  getMemoryJourneys,
  addMemoryJourney,
  deleteMemoryJourney
} from '../../utils/memoryJourneyStorage';
import {
  getPatientProfile,
  savePatientProfile
} from '../../utils/patientProfileStorage';
import {
  getMemoryAlbums,
  addMemoryAlbum,
  deleteMemoryAlbum
} from '../../utils/memoryAlbumStorage';
import PatientProfile from './PatientProfile';


/* =========================================================
   SMALL LOCAL ILLUSTRATION
   No external image required.
   Works completely offline.
   ========================================================= */

function CaregiverIllustration() {
  return (
    <div className="caregiver-hero-illustration">
      <svg
        viewBox="0 0 220 180"
        width="220"
        height="180"
        role="img"
        aria-label="Friendly elderly care illustration"
      >
        {/* Background circle */}
        <circle
          cx="110"
          cy="90"
          r="78"
          fill="#ffffff"
          opacity="0.55"
        />

        {/* Decorative leaves */}
        <path
          d="M38 137 C20 118 23 101 44 98 C51 116 49 128 38 137Z"
          fill="#86efac"
        />

        <path
          d="M181 137 C199 118 196 101 175 98 C168 116 170 128 181 137Z"
          fill="#67e8f9"
        />

        {/* Body */}
        <path
          d="M72 154 C72 121 85 105 110 105 C135 105 148 121 148 154Z"
          fill="#6366f1"
        />

        {/* Shirt */}
        <path
          d="M83 128 C92 136 128 136 137 128 L148 154 H72Z"
          fill="#818cf8"
        />

        {/* Neck */}
        <rect
          x="101"
          y="92"
          width="18"
          height="20"
          rx="8"
          fill="#f2c6a0"
        />

        {/* Face */}
        <circle
          cx="110"
          cy="72"
          r="34"
          fill="#f2c6a0"
        />

        {/* Hair */}
        <path
          d="M78 67 C77 38 93 28 111 28 C132 28 144 42 142 67
             C134 55 125 51 110 51 C96 51 87 57 78 67Z"
          fill="#64748b"
        />

        {/* Hair highlights */}
        <path
          d="M88 45 C94 36 101 33 108 33"
          stroke="#cbd5e1"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />

        <path
          d="M115 33 C124 34 132 40 136 48"
          stroke="#cbd5e1"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />

        {/* Glasses */}
        <circle
          cx="97"
          cy="72"
          r="10"
          fill="white"
          stroke="#334155"
          strokeWidth="2"
        />

        <circle
          cx="123"
          cy="72"
          r="10"
          fill="white"
          stroke="#334155"
          strokeWidth="2"
        />

        <line
          x1="107"
          y1="72"
          x2="113"
          y2="72"
          stroke="#334155"
          strokeWidth="2"
        />

        {/* Eyes */}
        <circle
          cx="97"
          cy="72"
          r="2"
          fill="#0f172a"
        />

        <circle
          cx="123"
          cy="72"
          r="2"
          fill="#0f172a"
        />

        {/* Smile */}
        <path
          d="M101 87 Q110 94 119 87"
          stroke="#92400e"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Heart */}
        <path
          d="M169 55
             C169 48 179 45 183 53
             C187 45 197 48 197 55
             C197 65 183 73 183 73
             C183 73 169 65 169 55Z"
          fill="#fb7185"
        />

        {/* Sparkles */}
        <path
          d="M43 55 L47 65 L57 69 L47 73 L43 83 L39 73 L29 69 L39 65Z"
          fill="#fbbf24"
        />

        <path
          d="M172 112 L175 120 L183 123 L175 126 L172 134 L169 126 L161 123 L169 120Z"
          fill="#a78bfa"
        />
      </svg>
    </div>
  );
}


/* =========================================================
   MAIN DASHBOARD
   ========================================================= */

export default function CaregiverDashboard({
  settings,
  sessions = [],
  reminders = [],
  onGoHome
}) {

  const [patientProfile, setPatientProfile] = useState(() => {
    const savedProfile = getPatientProfile();
    const fallbackName = settings?.userName && settings.userName !== 'Friend'
      ? settings.userName
      : '';

    return {
      ...savedProfile,
      name: savedProfile.name || fallbackName
    };
  });

  const patientName = patientProfile.name || settings?.userName || 'Friend';

  const handleSavePatientProfile = (profile) => {
    const savedProfile = savePatientProfile(profile);
    if (!savedProfile) return null;

    setPatientProfile(savedProfile);
    return savedProfile;
  };

  const [personalMemories, setPersonalMemories] = useState(
  getPersonalMemories
);

const [showMemoryModal, setShowMemoryModal] = useState(false);

const [memoryTitle, setMemoryTitle] = useState('');
const [memoryCategory, setMemoryCategory] = useState('Family');
const [memoryDescription, setMemoryDescription] = useState('');
const [memoryImage, setMemoryImage] = useState(null);

// Familiar voice recording state
const [memoryAudio, setMemoryAudio] = useState(null);
const [isRecording, setIsRecording] = useState(false);
const [recordingTime, setRecordingTime] = useState(0);

const mediaRecorderRef = React.useRef(null);
const audioChunksRef = React.useRef([]);
const recordingTimerRef = React.useRef(null);

// Memory Journey state
const [memoryJourneys, setMemoryJourneys] = useState(
  getMemoryJourneys
);
const [showJourneyModal, setShowJourneyModal] = useState(false);
const [journeyTitle, setJourneyTitle] = useState('');
const [journeyPlace, setJourneyPlace] = useState('');
const [journeyPeople, setJourneyPeople] = useState([]);
const [journeyDescription, setJourneyDescription] = useState('');
const [journeyImage, setJourneyImage] = useState(null);
const [journeyAudio, setJourneyAudio] = useState(null);
const [isJourneyRecording, setIsJourneyRecording] = useState(false);
const [journeyRecordingTime, setJourneyRecordingTime] = useState(0);

const journeyMediaRecorderRef = React.useRef(null);
const journeyAudioChunksRef = React.useRef([]);
const journeyRecordingTimerRef = React.useRef(null);

// Memory Album state
const [memoryAlbums, setMemoryAlbums] = useState(
  getMemoryAlbums
);
const [showAlbumModal, setShowAlbumModal] = useState(false);
const [albumTitle, setAlbumTitle] = useState('');
const [albumDescription, setAlbumDescription] = useState('');
const [albumDistractors, setAlbumDistractors] = useState([]);

  // Four named trips, each with exactly one photo.
  const [albumTrips, setAlbumTrips] = useState([
    { id: 'trip-1', name: '', photo: '' },
    { id: 'trip-2', name: '', photo: '' },
    { id: 'trip-3', name: '', photo: '' },
    { id: 'trip-4', name: '', photo: '' }
  ]);

  const albumTripInputRefs = React.useRef({});

  const resetAlbumForm = () => {
    setAlbumTitle('');
    setAlbumDescription('');
    setAlbumTrips([
      { id: 'trip-1', name: '', photo: '' },
      { id: 'trip-2', name: '', photo: '' },
      { id: 'trip-3', name: '', photo: '' },
      { id: 'trip-4', name: '', photo: '' }
    ]);
    setAlbumDistractors([]);
  };

// Dedicated file input for optional mix-up photo uploads.
const albumDistractorsInputRef = React.useRef(null);


  const readImageFiles = (fileList, maxCount) =>
    new Promise((resolve) => {
      const files = Array.from(fileList || []).slice(0, maxCount);

      if (!files.length) {
        resolve([]);
        return;
      }

      let completed = 0;
      const results = [];

      const finish = () => {
        completed += 1;
        if (completed === files.length) {
          resolve(results.filter(Boolean));
        }
      };

      files.forEach((file, index) => {
        const reader = new FileReader();

        reader.onload = () => {
          const image = new Image();

          image.onload = () => {
            const maxDimension = 720;
            const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.width * scale));
            canvas.height = Math.max(1, Math.round(image.height * scale));

            const ctx = canvas.getContext('2d');
            if (!ctx) {
              results[index] = reader.result;
              finish();
              return;
            }

            ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
            results[index] = canvas.toDataURL('image/jpeg', 0.65);
            finish();
          };

          image.onerror = () => {
            results[index] = reader.result;
            finish();
          };

          image.src = reader.result;
        };

        reader.onerror = finish;
        reader.readAsDataURL(file);
      });
    });

  /* =======================================================
     FAMILIAR VOICE RECORDING
     ======================================================= */

  const stopVoiceRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    }

    clearInterval(recordingTimerRef.current);
    recordingTimerRef.current = null;
    setIsRecording(false);
  };

  const startVoiceRecording = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        alert('Voice recording is not supported in this browser.');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });

      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm'
        });

        const reader = new FileReader();

        reader.onloadend = () => {
          setMemoryAudio(reader.result);
        };

        reader.readAsDataURL(audioBlob);

        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();

      setIsRecording(true);
      setRecordingTime(0);

      recordingTimerRef.current = setInterval(() => {
        setRecordingTime((time) => {
          if (time >= 9) {
            stopVoiceRecording();
            return 10;
          }

          return time + 1;
        });
      }, 1000);
    } catch (error) {
      console.error('Microphone access failed:', error);

      alert(
        'Microphone access is required to record a familiar voice.'
      );
    }
  };

  const removeVoiceRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    }

    clearInterval(recordingTimerRef.current);
    recordingTimerRef.current = null;

    setIsRecording(false);
    setMemoryAudio(null);
    setRecordingTime(0);
  };

  /* =======================================================
     MEMORY JOURNEY STORY RECORDING
     ======================================================= */

  const stopJourneyRecording = () => {
    if (
      journeyMediaRecorderRef.current &&
      journeyMediaRecorderRef.current.state !== 'inactive'
    ) {
      journeyMediaRecorderRef.current.stop();
    }

    clearInterval(journeyRecordingTimerRef.current);
    journeyRecordingTimerRef.current = null;
    setIsJourneyRecording(false);
  };

  const startJourneyRecording = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        alert('Voice recording is not supported in this browser.');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });

      journeyAudioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      journeyMediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          journeyAudioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(
          journeyAudioChunksRef.current,
          {
            type: recorder.mimeType || 'audio/webm'
          }
        );

        const reader = new FileReader();

        reader.onloadend = () => {
          setJourneyAudio(reader.result);
        };

        reader.readAsDataURL(audioBlob);

        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();

      setIsJourneyRecording(true);
      setJourneyRecordingTime(0);

      journeyRecordingTimerRef.current =
        setInterval(() => {
          setJourneyRecordingTime((time) => {
            if (time >= 59) {
              stopJourneyRecording();
              return 60;
            }

            return time + 1;
          });
        }, 1000);
    } catch (error) {
      console.error(
        'Memory Journey microphone access failed:',
        error
      );

      alert(
        'Microphone access is required to record the Memory Journey story.'
      );
    }
  };

  const removeJourneyRecording = () => {
    if (
      journeyMediaRecorderRef.current &&
      journeyMediaRecorderRef.current.state !== 'inactive'
    ) {
      journeyMediaRecorderRef.current.stop();
    }

    clearInterval(journeyRecordingTimerRef.current);
    journeyRecordingTimerRef.current = null;

    setIsJourneyRecording(false);
    setJourneyAudio(null);
    setJourneyRecordingTime(0);
  };


  /* =======================================================
     BASIC STATISTICS
     ======================================================= */

  const totalGames = sessions.length;

  const averageAccuracy = useMemo(() => {
    if (!sessions.length) return 0;

    const total = sessions.reduce(
      (sum, session) => sum + (session.accuracy || 0),
      0
    );

    return Math.round(total / sessions.length);
  }, [sessions]);


  const averageResponseTime = useMemo(() => {
    if (!sessions.length) return 0;

    const total = sessions.reduce(
      (sum, session) => sum + (session.responseTimeMs || 0),
      0
    );

    return (total / sessions.length / 1000).toFixed(1);
  }, [sessions]);


  const totalCorrect = useMemo(() => {
    return sessions.reduce(
      (sum, session) => sum + (session.correctAnswers || 0),
      0
    );
  }, [sessions]);


  /* =======================================================
     PERFORMANCE TREND
     ======================================================= */

  const performance = useMemo(() => {

    if (sessions.length < 2) {
      return {
        status: 'stable',
        label: 'Stable',
        difference: 0,
        message:
          'Continue regular activities to build a clearer performance trend.'
      };
    }

    const latest = sessions[0];
    const previous = sessions[1];

    const latestAccuracy = latest.accuracy || 0;
    const previousAccuracy = previous.accuracy || 0;

    const difference =
      latestAccuracy - previousAccuracy;


    if (difference >= 5) {
      return {
        status: 'improving',
        label: 'Improving',
        difference,
        message:
          `Recent accuracy has improved by ${difference} percentage points.`
      };
    }


    if (difference <= -5) {
      return {
        status: 'attention',
        label: 'Attention Needed',
        difference,
        message:
          `Recent accuracy has decreased by ${Math.abs(difference)} percentage points.`
      };
    }


    return {
      status: 'stable',
      label: 'Stable',
      difference,
      message:
        'Recent game performance is relatively stable.'
    };

  }, [sessions]);


  /* =======================================================
     RECENT SESSIONS
     ======================================================= */

  const recentSessions = sessions.slice(0, 5);


  /* =======================================================
     WEEKLY PERFORMANCE DATA
     ======================================================= */

  const weeklyPerformance = useMemo(() => {

    const days = [];

    for (let i = 6; i >= 0; i--) {

      const date = new Date();

      date.setDate(
        date.getDate() - i
      );

      const dayKey =
        date.toDateString();

      const daySessions =
        sessions.filter(
          (session) =>
            new Date(
              session.timestamp || 0
            ).toDateString() === dayKey
        );


      const accuracy =
        daySessions.length
          ? Math.round(
              daySessions.reduce(
                (sum, session) =>
                  sum +
                  (session.accuracy || 0),
                0
              ) / daySessions.length
            )
          : 0;


      days.push({
        label: date.toLocaleDateString(
          'en-US',
          { weekday: 'short' }
        ),
        accuracy
      });
    }

    return days;

  }, [sessions]);


  /* =======================================================
     REMINDER TIME
     ======================================================= */

  const parseReminderTime = (timeString) => {

    if (!timeString) return null;

    const match =
      timeString.match(
        /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
      );

    if (!match) return null;

    let hour =
      Number(match[1]);

    const minute =
      Number(match[2]);

    const period =
      match[3].toUpperCase();


    if (
      period === 'PM' &&
      hour !== 12
    ) {
      hour += 12;
    }


    if (
      period === 'AM' &&
      hour === 12
    ) {
      hour = 0;
    }


    const date = new Date();

    date.setHours(
      hour,
      minute,
      0,
      0
    );

    return date;
  };


  /* =======================================================
     REMINDER STATUS
     ======================================================= */

  const reminderStatus =
    useMemo(() => {

      const now = new Date();

      return reminders.map(
        (reminder) => {

          if (
            reminder.completedToday
          ) {
            return {
              ...reminder,
              status: 'completed'
            };
          }


          const scheduledTime =
            parseReminderTime(
              reminder.time
            );


          if (!scheduledTime) {
            return {
              ...reminder,
              status: 'pending'
            };
          }


          /*
            Prototype:
            Reminder becomes missed
            after 30 minutes.
          */

          const gracePeriod =
            30  * 1000;


          if (
            now.getTime() >=
            scheduledTime.getTime() +
            gracePeriod
          ) {
            return {
              ...reminder,
              status: 'missed'
            };
          }


          return {
            ...reminder,
            status: 'pending'
          };

        }
      );

    }, [reminders]);


  const missedReminders =
    reminderStatus.filter(
      (reminder) =>
        reminder.status === 'missed'
    );


  const completedReminders =
    reminderStatus.filter(
      (reminder) =>
        reminder.status === 'completed'
    );


  const pendingReminders =
    reminderStatus.filter(
      (reminder) =>
        reminder.status === 'pending'
    );


  const reminderCompletion =
    reminders.length
      ? Math.round(
          (completedReminders.length /
            reminders.length) *
            100
        )
      : 0;


  /* =======================================================
     DIFFICULTY
     ======================================================= */

  const difficultyCounts =
    useMemo(() => {

      return {
        easy: sessions.filter(
          (session) =>
            session.difficulty === 'easy'
        ).length,

        medium: sessions.filter(
          (session) =>
            session.difficulty === 'medium'
        ).length,

        hard: sessions.filter(
          (session) =>
            session.difficulty === 'hard'
        ).length
      };

    }, [sessions]);


  /* =======================================================
     STRENGTHS + AREAS TO IMPROVE
     Derived from recent activity performance.
     These are app-performance observations, not diagnosis.
     ======================================================= */

  const performanceInsights = useMemo(() => {
    if (!sessions.length) {
      return {
        strengths: [],
        improvements: [
          {
            label: 'Build a baseline',
            detail: 'Complete a few activities so Cognicode can identify meaningful performance patterns.'
          }
        ],
        focus: 'Continue regular activities to build a clearer profile.'
      };
    }

    const recent = sessions.slice(0, 5);

    const average = (values) =>
      values.length
        ? values.reduce((sum, value) => sum + value, 0) / values.length
        : 0;

    const accuracy = average(
      recent.map((session) => Number(session.accuracy || 0))
    );

    const responseSeconds = average(
      recent
        .map((session) => Number(session.responseTimeMs || 0) / 1000)
        .filter((value) => value > 0)
    );

    const incorrectSelections = recent.reduce(
      (sum, session) =>
        sum + Number(session.incorrectCount || 0),
      0
    );

    const missedItems = recent.reduce(
      (sum, session) =>
        sum + Number(session.missedCount || 0),
      0
    );

    const strengthList = [];
    const improvementList = [];

    // Accuracy / recall
    if (accuracy >= 80) {
      strengthList.push({
        label: 'Recall Accuracy',
        detail: `Recent activities average ${Math.round(accuracy)}% accuracy.`
      });
    } else if (accuracy < 65) {
      improvementList.push({
        label: 'Recall Accuracy',
        detail: `Recent activities average ${Math.round(accuracy)}% accuracy.`
      });
    }

    // Response pace
    if (responseSeconds > 0 && responseSeconds <= 8) {
      strengthList.push({
        label: 'Response Pace',
        detail: 'Responses are generally quick and comfortable.'
      });
    } else if (responseSeconds >= 15) {
      improvementList.push({
        label: 'Response Pace',
        detail: 'Some activities are taking longer to complete; allow a little more time and encouragement.'
      });
    }

    // Selection accuracy
    if (incorrectSelections === 0) {
      strengthList.push({
        label: 'Choice Accuracy',
        detail: 'No extra choices were recorded in the recent sessions.'
      });
    } else if (incorrectSelections >= 3) {
      improvementList.push({
        label: 'Choice Accuracy',
        detail: `${incorrectSelections} extra selections were recorded across the recent sessions.`
      });
    }

    // Missed recall
    if (missedItems >= 3) {
      improvementList.push({
        label: 'Recall Completeness',
        detail: `${missedItems} target items were missed across the recent sessions.`
      });
    } else if (missedItems === 0) {
      strengthList.push({
        label: 'Recall Completeness',
        detail: 'All target items were recalled in the recent sessions.'
      });
    }

    // Avoid an empty strengths panel when data is limited.
    if (!strengthList.length) {
      strengthList.push({
        label: 'Activity Engagement',
        detail: 'The patient is completing activities and building a useful performance baseline.'
      });
    }

    // Avoid an empty improvement panel when performance is solid.
    if (!improvementList.length) {
      improvementList.push({
        label: 'Keep building consistency',
        detail: 'Recent activity is looking steady. Continue regular practice and monitoring.'
      });
    }

    // Main focus: choose the most actionable improvement.
    let focus = 'Maintain a balanced activity routine and continue monitoring recent performance.';

    if (improvementList[0]?.label === 'Recall Accuracy') {
      focus = 'Use shorter recall rounds and encourage a little more looking time before answering.';
    } else if (improvementList[0]?.label === 'Recall Completeness') {
      focus = 'Practice with a small number of familiar objects before increasing the challenge.';
    } else if (improvementList[0]?.label === 'Choice Accuracy') {
      focus = 'Encourage the patient to pause briefly and choose only the objects they remember seeing.';
    } else if (improvementList[0]?.label === 'Response Pace') {
      focus = 'Allow extra time and keep the activity calm and unhurried.';
    }

    return {
      strengths: strengthList.slice(0, 3),
      improvements: improvementList.slice(0, 3),
      focus
    };
  }, [sessions]);

  /* =======================================================
     CAREGIVER INSIGHT
     ======================================================= */

  const caregiverInsight =
    useMemo(() => {

      if (!sessions.length) {
        return {
          title: 'Getting Started',
          message:
            'Once activities are completed, performance patterns will appear here.',
          icon: '🌱'
        };
      }


      if (
        performance.status === 'improving'
      ) {
        return {
          title: 'Positive Progress',
          message:
            `${patientName}'s recent game accuracy is showing improvement. Continue regular cognitive activities and daily routines.`,
          icon: '🌟'
        };
      }


      if (
        performance.status === 'attention'
      ) {
        return {
          title: 'Keep an Eye on Recent Activity',
          message:
            `Recent game accuracy is lower than the previous session. Continue observing activity patterns and encourage regular participation.`,
          icon: '💡'
        };
      }


      return {
        title: 'Steady Activity',
        message:
          `${patientName}'s recent game performance is relatively stable. Maintaining a regular activity routine can support continued engagement.`,
        icon: '🌿'
      };

    }, [
      sessions,
      performance,
      patientName
    ]);


  /* =======================================================
     REMINDER ICON
     ======================================================= */

  const getReminderIcon = (
    reminder
  ) => {

    if (reminder.icon) {
      return reminder.icon;
    }

    const title =
      (
        reminder.title || ''
      ).toLowerCase();


    if (
      title.includes('water') ||
      title.includes('hydrat')
    ) {
      return '💧';
    }

    if (
      title.includes('walk')
    ) {
      return '🚶';
    }

    if (
      title.includes('medicine') ||
      title.includes('vitamin') ||
      title.includes('tablet')
    ) {
      return '💊';
    }

    if (
      title.includes('memory') ||
      title.includes('brain')
    ) {
      return '🧠';
    }

    return '🔔';
  };


  /* =======================================================
     RENDER
     ======================================================= */

  return (

    <main className="main-content caregiver-dashboard">


      {/* =================================================
          HEADER
      ================================================= */}

      <div className="caregiver-top-header">

        <button
          className="btn-nav-home"
          onClick={() => {
            soundManager.playTap();
            onGoHome();
          }}
          type="button"
        >
          <ArrowLeft size={22} />
          <span>Back to Home</span>
        </button>


        <div className="caregiver-title">

          <div className="caregiver-title-icon">
            <Brain size={30} />
          </div>

          <div>
            <h1>
              Caregiver Dashboard
            </h1>

            <p>
              A simple overview of daily activity & cognitive engagement
            </p>
          </div>

        </div>

      </div>


      {/* =================================================
          HERO / PATIENT
      ================================================= */}

      <section className="caregiver-hero-card">

        <div className="caregiver-hero-content">

          <div className="caregiver-hero-text">

            <span className="caregiver-eyebrow">
              PATIENT OVERVIEW
            </span>

            <h2>
              Good to see you, {patientName}! 👋
            </h2>

            <p>
              Here's a quick look at today's
              cognitive activities and daily routine.
            </p>


            <div className="caregiver-monitoring-badge">

              <span className="caregiver-status-dot"></span>

              Monitoring Active

            </div>

          </div>


          <CaregiverIllustration />

        </div>


        {/* Hero mini stats */}

        <div className="caregiver-hero-mini-stats">

          <div>
            <Brain size={18} />
            <span>{totalGames}</span>
            <small>Sessions</small>
          </div>

          <div>
            <Target size={18} />
            <span>{averageAccuracy}%</span>
            <small>Accuracy</small>
          </div>

          <div>
            <Clock size={18} />
            <span>{averageResponseTime}s</span>
            <small>Response</small>
          </div>

          <div>
            <Flame size={18} />
            <span>
              {Math.min(
                14,
                totalGames + 1
              )}
            </span>
            <small>Day Streak</small>
          </div>

        </div>

      </section>


      {/* =================================================
          KEY METRICS
      ================================================= */}

      <section className="caregiver-metrics-grid">


        {/* Sessions */}

        <div className="caregiver-metric-card metric-blue">

          <div className="caregiver-metric-icon">

            <Brain size={28} />

          </div>

          <div>

            <span>Total Sessions</span>

            <strong>
              {totalGames}
            </strong>

            <small>
              Memory activities
            </small>

          </div>

        </div>


        {/* Accuracy */}

        <div className="caregiver-metric-card metric-green">

          <div className="caregiver-metric-icon">

            <Target size={28} />

          </div>

          <div>

            <span>Average Accuracy</span>

            <strong>
              {averageAccuracy}%
            </strong>

            <small>
              Overall recall
            </small>

          </div>

        </div>


        {/* Speed */}

        <div className="caregiver-metric-card metric-purple">

          <div className="caregiver-metric-icon">

            <Clock size={28} />

          </div>

          <div>

            <span>Response Speed</span>

            <strong>
              {averageResponseTime}s
            </strong>

            <small>
              Average response
            </small>

          </div>

        </div>


        {/* Streak */}

        <div className="caregiver-metric-card metric-orange">

          <div className="caregiver-metric-icon">

            <Flame size={28} />

          </div>

          <div>

            <span>Activity Streak</span>

            <strong>
              {Math.min(
                14,
                totalGames + 1
              )}
            </strong>

            <small>
              Days of engagement
            </small>

          </div>

        </div>

      </section>


      {/* =================================================
          MAIN ANALYTICS
      ================================================= */}

      <section className="caregiver-main-grid">


        {/* ===============================================
            COGNITIVE PROGRESS
        ================================================ */}

        <div className="caregiver-large-panel">

          <div className="caregiver-panel-heading">

            <div className="caregiver-heading-icon purple">

              <Brain size={24} />

            </div>

            <div>

              <h2>
                Cognitive Progress
              </h2>

              <p>
                Recent game-performance overview
              </p>

            </div>

          </div>


          {/* Trend */}

          <div
            className={
              `caregiver-trend-card ${performance.status}`
            }
          >

            <div className="caregiver-trend-icon">

              {performance.status === 'improving' && (
                <TrendingUp size={28} />
              )}

              {performance.status === 'attention' && (
                <TrendingDown size={28} />
              )}

              {performance.status === 'stable' && (
                <Minus size={28} />
              )}

            </div>


            <div>

              <strong>
                {performance.label}
              </strong>

              <p>
                {performance.message}
              </p>

            </div>

          </div>


          {/* Accuracy */}

          <div className="caregiver-progress-item">

            <div className="caregiver-progress-label">

              <span>
                Accuracy
              </span>

              <strong>
                {averageAccuracy}%
              </strong>

            </div>

            <div className="caregiver-progress-track">

              <div
                className="caregiver-progress-fill accuracy"
                style={{
                  width:
                    `${averageAccuracy}%`
                }}
              />

            </div>

          </div>


          {/* Correct answers */}

          <div className="caregiver-progress-item">

            <div className="caregiver-progress-label">

              <span>
                Correct Answers
              </span>

              <strong>
                {totalCorrect}
              </strong>

            </div>

            <div className="caregiver-progress-track">

              <div
                className="caregiver-progress-fill correct"
                style={{
                  width:
                    `${Math.min(
                      100,
                      totalCorrect * 10
                    )}%`
                }}
              />

            </div>

          </div>


          {/* Weekly chart */}

          <div className="caregiver-chart-section">

            <div className="caregiver-chart-title">

              <span>
                <BarChart3 size={18} />
                7-Day Activity Trend
              </span>

            </div>


            <div className="caregiver-chart">

              {weeklyPerformance.map(
                (day, index) => (

                  <div
                    className="caregiver-chart-column"
                    key={index}
                  >

                    <div className="caregiver-chart-value">
                      {day.accuracy > 0
                        ? `${day.accuracy}%`
                        : ''}
                    </div>

                    <div className="caregiver-chart-bar-wrapper">

                      <div
                        className="caregiver-chart-bar"
                        style={{
                          height:
                            `${Math.max(
                              day.accuracy,
                              day.accuracy > 0
                                ? 8
                                : 3
                            )}%`
                        }}
                      />

                    </div>

                    <span>
                      {day.label}
                    </span>

                  </div>

                )
              )}

            </div>

          </div>

        </div>


        {/* ===============================================
            DAILY ROUTINE
        ================================================ */}

        <div className="caregiver-large-panel">

          <div className="caregiver-panel-heading">

            <div className="caregiver-heading-icon orange">

              <Bell size={24} />

            </div>

            <div>

              <h2>
                Daily Routine
              </h2>

              <p>
                Today's reminder activity
              </p>

            </div>

            <strong className="caregiver-big-percentage">
              {reminderCompletion}%
            </strong>

          </div>


          {/* Reminder list */}

          <div className="caregiver-reminder-list">

            {reminderStatus.length > 0 ? (

              reminderStatus.map(
                (reminder) => (

                  <div
                    className={
                      `caregiver-reminder-card ${reminder.status}`
                    }
                    key={reminder.id}
                  >

                    <div className="caregiver-reminder-icon">

                      {getReminderIcon(
                        reminder
                      )}

                    </div>


                    <div className="caregiver-reminder-info">

                      <strong>
                        {reminder.title}
                      </strong>

                      <span>
                        {reminder.time}
                      </span>

                    </div>


                    <div className="caregiver-reminder-status">

                      {reminder.status ===
                        'completed' && (
                        <>
                          <CheckCircle
                            size={18}
                          />
                          <span>
                            Done
                          </span>
                        </>
                      )}


                      {reminder.status ===
                        'pending' && (
                        <>
                          <Clock
                            size={18}
                          />
                          <span>
                            Pending
                          </span>
                        </>
                      )}


                      {reminder.status ===
                        'missed' && (
                        <>
                          <AlertTriangle
                            size={18}
                          />
                          <span>
                            Missed
                          </span>
                        </>
                      )}

                    </div>

                  </div>

                )
              )

            ) : (

              <div className="caregiver-empty-state">

                <Bell size={42} />

                <strong>
                  No reminders yet
                </strong>

                <p>
                  Daily activities will appear here.
                </p>

              </div>

            )}

          </div>


          {/* Reminder summary */}

          <div className="caregiver-reminder-summary">


            <div className="summary-completed">

              <CheckCircle size={20} />

              <div>

                <strong>
                  {completedReminders.length}
                </strong>

                <span>
                  Completed
                </span>

              </div>

            </div>


            <div className="summary-pending">

              <Clock size={20} />

              <div>

                <strong>
                  {pendingReminders.length}
                </strong>

                <span>
                  Pending
                </span>

              </div>

            </div>


            <div className="summary-missed">

              <AlertTriangle size={20} />

              <div>

                <strong>
                  {missedReminders.length}
                </strong>

                <span>
                  Missed
                </span>

              </div>

            </div>


          </div>

        </div>

      </section>


      {/* =================================================
          SECOND ROW
      ================================================= */}

      <section className="caregiver-main-grid">


        {/* ===============================================
            RECENT PERFORMANCE
        ================================================ */}

        <div className="caregiver-large-panel">

          <div className="caregiver-panel-heading">

            <div className="caregiver-heading-icon blue">

              <TrendingUp size={24} />

            </div>

            <div>

              <h2>
                Recent Performance
              </h2>

              <p>
                Last 5 memory-game sessions
              </p>

            </div>

          </div>


          <div className="caregiver-session-list">

            {recentSessions.length > 0 ? (

              recentSessions.map(
                (session, index) => (

                  <div
                    className="caregiver-session-row"
                    key={
                      session.id ||
                      index
                    }
                  >

                    <div className="caregiver-session-number">

                      {index + 1}

                    </div>


                    <div className="caregiver-session-info">

                      <strong>

                        {session.difficulty
                          ? session.difficulty
                              .charAt(0)
                              .toUpperCase() +
                            session.difficulty
                              .slice(1)
                          : 'Memory Game'}

                      </strong>

                      <span>

                        {session.dateStr ||
                          'Recent session'}

                      </span>

                    </div>


                    <div
                      className={
                        `caregiver-session-score ${
                          (session.accuracy || 0) >= 70
                            ? 'good'
                            : 'low'
                        }`
                      }
                    >

                      {session.accuracy || 0}%

                    </div>

                  </div>

                )
              )

            ) : (

              <div className="caregiver-empty-state">

                <Puzzle size={42} />

                <strong>
                  No sessions yet
                </strong>

                <p>
                  Complete a memory activity to see performance here.
                </p>

              </div>

            )}

          </div>

        </div>


        {/* ===============================================
            DIFFICULTY
        ================================================ */}

        <div className="caregiver-large-panel">

          <div className="caregiver-panel-heading">

            <div className="caregiver-heading-icon green">

              <BarChart3 size={24} />

            </div>

            <div>

              <h2>
                Game Difficulty
              </h2>

              <p>
                Activity level distribution
              </p>

            </div>

          </div>


          <div className="caregiver-difficulty-list">


            {/* Easy */}

            <div className="caregiver-difficulty-item">

              <div className="caregiver-difficulty-top">

                <span>
                  🟢 Easy
                </span>

                <strong>
                  {difficultyCounts.easy}
                </strong>

              </div>

              <div className="caregiver-progress-track">

                <div
                  className="caregiver-difficulty-fill easy"
                  style={{
                    width:
                      totalGames
                        ? `${(
                            difficultyCounts.easy /
                            totalGames
                          ) * 100}%`
                        : '0%'
                  }}
                />

              </div>

            </div>


            {/* Medium */}

            <div className="caregiver-difficulty-item">

              <div className="caregiver-difficulty-top">

                <span>
                  🟡 Medium
                </span>

                <strong>
                  {difficultyCounts.medium}
                </strong>

              </div>

              <div className="caregiver-progress-track">

                <div
                  className="caregiver-difficulty-fill medium"
                  style={{
                    width:
                      totalGames
                        ? `${(
                            difficultyCounts.medium /
                            totalGames
                          ) * 100}%`
                        : '0%'
                  }}
                />

              </div>

            </div>


            {/* Hard */}

            <div className="caregiver-difficulty-item">

              <div className="caregiver-difficulty-top">

                <span>
                  🔴 Hard
                </span>

                <strong>
                  {difficultyCounts.hard}
                </strong>

              </div>

              <div className="caregiver-progress-track">

                <div
                  className="caregiver-difficulty-fill hard"
                  style={{
                    width:
                      totalGames
                        ? `${(
                            difficultyCounts.hard /
                            totalGames
                          ) * 100}%`
                        : '0%'
                  }}
                />

              </div>

            </div>

          </div>


          <div className="caregiver-difficulty-note">

            <Sparkles size={22} />

            <p>

              The dashboard shows which game levels
              the patient is currently practicing.

            </p>

          </div>


          {/* Visual puzzle area */}

          <div className="caregiver-puzzle-visual">

            <div>
              🧩
            </div>

            <div>
              🧠
            </div>

            <div>
              ⭐
            </div>

            <div>
              🎯
            </div>

          </div>

        </div>

      </section>


      {/* =================================================
          PATIENT PROFILE
      ================================================= */}

      <PatientProfile
        profile={patientProfile}
        onSave={handleSavePatientProfile}
      />

      {/* =================================================
          PERSONAL MEMORY LIBRARY
      ================================================= */}

      <section className="caregiver-memory-library">
        <div className="caregiver-memory-header">
          <div className="caregiver-panel-heading">
            <div className="caregiver-heading-icon pink">
              <Heart size={24} />
            </div>
            <div>
              <h2>Personal Memory Library</h2>
              <p>Add familiar people, places and things</p>
            </div>
          </div>

          <button
            type="button"
            className="caregiver-add-memory-btn"
            onClick={() => setShowMemoryModal(true)}
          >
            <span>＋</span>
            Add Memory
          </button>
        </div>

        {personalMemories.length > 0 ? (
          <div className="caregiver-memory-grid">
            {personalMemories.map((memory) => (
              <div className="caregiver-memory-card" key={memory.id}>
                <div className="caregiver-memory-image">
                  {memory.image ? (
                    <img src={memory.image} alt={memory.title} />
                  ) : (
                    <div className="caregiver-memory-placeholder">📸</div>
                  )}
                </div>

                <div className="caregiver-memory-info">
                  <span className="caregiver-memory-category">
                    {memory.category}
                  </span>
                  <h3>{memory.title}</h3>
                  {memory.description && <p>{memory.description}</p>}
                </div>

                <button
                  type="button"
                  className="caregiver-memory-delete"
                  aria-label={`Delete ${memory.title}`}
                  onClick={() => {
                    const updated = deletePersonalMemory(memory.id);
                    setPersonalMemories(updated);
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="caregiver-memory-empty">
            <div className="caregiver-memory-empty-icon">📸</div>
            <div>
              <strong>No personal memories added yet</strong>
              <p>
                Add familiar photos to create personalized memory activities for the patient.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* =================================================
          MEMORY JOURNEY LIBRARY
      ================================================= */}

      <section className="caregiver-memory-library caregiver-memory-journey-library">
        <div className="caregiver-memory-header">
          <div className="caregiver-panel-heading">
            <div className="caregiver-heading-icon purple">
              <Heart size={24} />
            </div>
            <div>
              <h2>Memory Journey</h2>
              <p>Turn meaningful places into personal story activities</p>
            </div>
          </div>

          <button
            type="button"
            className="caregiver-add-memory-btn"
            onClick={() => setShowJourneyModal(true)}
          >
            <span>＋</span>
            Add Memory Journey
          </button>
        </div>

        {memoryJourneys.length > 0 ? (
          <div className="caregiver-memory-grid">
            {memoryJourneys.map((journey) => (
              <div
                className="caregiver-memory-card caregiver-journey-card"
                key={journey.id}
              >
                <div className="caregiver-memory-image">
                  {journey.image ? (
                    <img
                      src={journey.image}
                      alt={journey.title}
                    />
                  ) : (
                    <div className="caregiver-memory-placeholder">
                      📍
                    </div>
                  )}
                </div>

                <div className="caregiver-memory-info">
                  <span className="caregiver-memory-category">
                    📍 {journey.place || 'Special Place'}
                  </span>

                  <h3>{journey.title}</h3>

                  {journey.people?.length > 0 && (
                    <p>
                      <strong>With:</strong>{' '}
                      {journey.people.join(', ')}
                    </p>
                  )}

                  {journey.description && (
                    <p>{journey.description}</p>
                  )}

                  {journey.storyAudio && (
                    <audio
                      controls
                      src={journey.storyAudio}
                      style={{
                        width: '100%',
                        marginTop: '10px'
                      }}
                    />
                  )}
                </div>

                <button
                  type="button"
                  className="caregiver-memory-delete"
                  aria-label={`Delete ${journey.title}`}
                  onClick={() => {
                    const updated =
                      deleteMemoryJourney(journey.id);

                    setMemoryJourneys(updated);
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="caregiver-memory-empty">
            <div className="caregiver-memory-empty-icon">
              🌄
            </div>
            <div>
              <strong>No Memory Journeys yet</strong>
              <p>
                Add a meaningful place and a family story to create
                a personalized recall experience.
              </p>
            </div>
          </div>
        )}
      </section>



      {/* =================================================
          MEMORY ALBUM LIBRARY
      ================================================= */}

      <section className="caregiver-memory-library caregiver-memory-album-library">
        <div className="caregiver-memory-header">
          <div className="caregiver-panel-heading">
            <div className="caregiver-heading-icon blue">
              <FolderHeart size={24} />
            </div>

            <div>
              <h2>Memory Albums</h2>
              <p>
                Organise four familiar trips and their photos
                into one recall activity.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="caregiver-add-memory-btn"
            onClick={() => {
              resetAlbumForm();
              setShowAlbumModal(true);
            }}
          >
            <span>＋</span>
            Create Memory Album
          </button>
        </div>

        {memoryAlbums.length > 0 ? (
          <div className="caregiver-memory-grid">
            {memoryAlbums.map((album) => (
              <div
                className="caregiver-memory-card caregiver-album-card"
                key={album.id}
              >
                <div className="caregiver-album-trip-strip">
                  {album.trips.map((trip) => (
                    <div
                      className="caregiver-album-trip-thumb"
                      key={trip.id}
                    >
                      <img
                        src={trip.photo}
                        alt=""
                      />
                      <span>
                        {trip.name}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="caregiver-memory-info">
                  <span className="caregiver-memory-category">
                    📁 MEMORY ALBUM
                  </span>

                  <h3>{album.title}</h3>

                  {album.description && (
                    <p>{album.description}</p>
                  )}

                  <p>
                    <strong>4</strong> trips
                    {album.distractorPhotos.length > 0 && (
                      <>
                        {' • '}
                        <strong>
                          {album.distractorPhotos.length}
                        </strong>{' '}
                        mix-up photos
                      </>
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  className="caregiver-memory-delete"
                  aria-label={`Delete ${album.title}`}
                  onClick={() => {
                    const updated =
                      deleteMemoryAlbum(album.id);

                    setMemoryAlbums(updated);
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="caregiver-memory-empty">
            <div className="caregiver-memory-empty-icon">
              📁
            </div>

            <div>
              <strong>No Memory Albums yet</strong>
              <p>
                Create an activity with four named trips,
                such as Kerala Trip, Ooty Trip, Goa Trip
                and Mysore Trip.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* =================================================
          CREATE MEMORY ALBUM MODAL
      ================================================= */}

      {showAlbumModal && (
        <div className="caregiver-memory-modal-overlay">
          <div className="caregiver-memory-modal caregiver-memory-album-modal">
            <div className="caregiver-memory-modal-header">
              <div>
                <span>MEMORY ALBUM</span>
                <h2>Create a Memory Album</h2>
              </div>

              <button
                type="button"
                className="caregiver-memory-close"
                onClick={() => {
                  resetAlbumForm();
                  setShowAlbumModal(false);
                }}
                aria-label="Close memory album form"
              >
                ×
              </button>
            </div>

            <label className="caregiver-memory-field">
              <span>Album / activity name</span>

              <input
                type="text"
                value={albumTitle}
                onChange={(event) =>
                  setAlbumTitle(event.target.value)
                }
                placeholder="Example: Places We Visited"
              />
            </label>

            <label className="caregiver-memory-field">
              <span>
                Description <small>(optional)</small>
              </span>

              <textarea
                value={albumDescription}
                onChange={(event) =>
                  setAlbumDescription(event.target.value)
                }
                placeholder="Example: Some of our favourite family trips."
                rows="2"
              />
            </label>

            <div className="caregiver-album-trip-builder">
              <div className="caregiver-album-builder-heading">
                <div>
                  <strong>Add 4 trips</strong>
                  <span>
                    Give each trip a name and add one familiar photo.
                  </span>
                </div>

                <b>
                  {
                    albumTrips.filter(
                      (trip) =>
                        trip.name.trim() &&
                        trip.photo
                    ).length
                  }/4 ready
                </b>
              </div>

              {albumTrips.map((trip, index) => (
                <div
                  className="caregiver-album-trip-editor"
                  key={trip.id}
                >
                  <div className="caregiver-album-trip-number">
                    {index + 1}
                  </div>

                  <div className="caregiver-album-trip-editor-body">
                    <input
                      type="text"
                      value={trip.name}
                      onChange={(event) => {
                        const value =
                          event.target.value;

                        setAlbumTrips((current) =>
                          current.map(
                            (item, tripIndex) =>
                              tripIndex === index
                                ? {
                                    ...item,
                                    name: value
                                  }
                                : item
                          )
                        );
                      }}
                      placeholder={
                        index === 0
                          ? 'Example: Kerala Trip'
                          : `Trip ${index + 1} name`
                      }
                      className="caregiver-album-trip-name-input"
                    />

                    {trip.photo ? (
                      <div className="caregiver-album-trip-photo-row">
                        <div className="caregiver-album-trip-photo-preview">
                          <img
                            src={trip.photo}
                            alt=""
                          />
                        </div>

                        <div className="caregiver-album-trip-photo-actions">
                          <span>
                            Photo added ✓
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              albumTripInputRefs.current[
                                trip.id
                              ]?.click()
                            }
                          >
                            Replace photo
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setAlbumTrips((current) =>
                                current.map(
                                  (item, tripIndex) =>
                                    tripIndex === index
                                      ? {
                                          ...item,
                                          photo: ''
                                        }
                                      : item
                                )
                              );
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="caregiver-album-trip-add-photo"
                        onClick={() =>
                          albumTripInputRefs.current[
                            trip.id
                          ]?.click()
                        }
                      >
                        📷 Add photo for this trip
                      </button>
                    )}

                    <input
                      ref={(element) => {
                        albumTripInputRefs.current[
                          trip.id
                        ] = element;
                      }}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={async (event) => {
                        const images =
                          await readImageFiles(
                            event.target.files,
                            1
                          );

                        if (images.length > 0) {
                          setAlbumTrips((current) =>
                            current.map(
                              (item, tripIndex) =>
                                tripIndex === index
                                  ? {
                                      ...item,
                                      photo: images[0]
                                    }
                                  : item
                            )
                          );
                        }

                        event.target.value = '';
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="caregiver-upload-area caregiver-album-distractor-upload">
              <div className="caregiver-album-upload-content">
                <div className="caregiver-album-upload-heading">
                  <div>
                    <strong>
                      Add 2–3 mix-up photos
                    </strong>

                    <span>
                      Optional photos from other trips
                      or memories.
                    </span>
                  </div>

                  <b>
                    {albumDistractors.length}/3
                  </b>
                </div>

                {albumDistractors.length > 0 && (
                  <div className="caregiver-album-upload-preview">
                    {albumDistractors.map(
                      (photo, index) => (
                        <div
                          className="caregiver-album-thumbnail"
                          key={`album-distractor-${index}`}
                        >
                          <img
                            src={photo}
                            alt=""
                          />

                          <button
                            type="button"
                            className="caregiver-album-remove-photo"
                            onClick={() => {
                              setAlbumDistractors(
                                (current) =>
                                  current.filter(
                                    (
                                      _,
                                      photoIndex
                                    ) =>
                                      photoIndex !==
                                      index
                                  )
                              );
                            }}
                            aria-label={`Remove mix-up photo ${index + 1}`}
                          >
                            ×
                          </button>
                        </div>
                      )
                    )}
                  </div>
                )}

                {albumDistractors.length < 3 && (
                  <button
                    type="button"
                    className="caregiver-album-add-photo-button"
                    onClick={() =>
                      albumDistractorsInputRef.current?.click()
                    }
                  >
                    🖼️ Add mix-up photos
                  </button>
                )}

                <p className="caregiver-upload-pick-hint">
                  Optional. You can add them in multiple batches.
                </p>

                <input
                  ref={albumDistractorsInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={async (event) => {
                    const remaining =
                      3 - albumDistractors.length;

                    if (remaining <= 0) {
                      event.target.value = '';
                      return;
                    }

                    const images =
                      await readImageFiles(
                        event.target.files,
                        remaining
                      );

                    if (images.length > 0) {
                      setAlbumDistractors(
                        (current) =>
                          [
                            ...current,
                            ...images
                          ].slice(0, 3)
                      );
                    }

                    event.target.value = '';
                  }}
                />
              </div>
            </div>

            <div className="caregiver-memory-modal-actions">
              <button
                type="button"
                className="caregiver-memory-cancel"
                onClick={() => {
                  resetAlbumForm();
                  setShowAlbumModal(false);
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                className="caregiver-memory-save"
                disabled={
                  !albumTitle.trim() ||
                  albumTrips.some(
                    (trip) =>
                      !trip.name.trim() ||
                      !trip.photo
                  )
                }
                onClick={() => {
                  if (
                    !albumTitle.trim() ||
                    albumTrips.some(
                      (trip) =>
                        !trip.name.trim() ||
                        !trip.photo
                    )
                  ) {
                    return;
                  }

                  try {
                    const newAlbum =
                      addMemoryAlbum({
                        title:
                          albumTitle.trim(),
                        description:
                          albumDescription.trim(),
                        trips: albumTrips,
                        distractorPhotos:
                          albumDistractors
                      });

                    if (!newAlbum) {
                      throw new Error(
                        'The album could not be saved.'
                      );
                    }

                    const savedAlbums =
                      getMemoryAlbums();

                    const wasSaved =
                      savedAlbums.some(
                        (album) =>
                          album.id === newAlbum.id
                      );

                    if (!wasSaved) {
                      throw new Error(
                        'The album was not found after saving. Please try again.'
                      );
                    }

                    setMemoryAlbums(
                      savedAlbums
                    );

                    resetAlbumForm();
                    setShowAlbumModal(false);
                  } catch (error) {
                    console.error(
                      'Memory Album save failed:',
                      error
                    );

                    alert(
                      error?.message ||
                        'The album could not be saved. Please try again with smaller photos.'
                    );
                  }
                }}
              >
                Save Memory Album
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================
          ADD MEMORY JOURNEY MODAL
      ================================================= */}

      {showJourneyModal && (
        <div className="caregiver-memory-modal-overlay">
          <div className="caregiver-memory-modal">
            <div className="caregiver-memory-modal-header">
              <div>
                <span>MEMORY JOURNEY</span>
                <h2>Add a Special Place</h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  removeJourneyRecording();
                  setShowJourneyModal(false);
                }}
                className="caregiver-memory-close"
                aria-label="Close Memory Journey form"
              >
                ×
              </button>
            </div>

            <label className="caregiver-upload-area">
              {journeyImage ? (
                <img
                  src={journeyImage}
                  alt="Selected special place"
                  className="caregiver-upload-preview"
                />
              ) : (
                <>
                  <div className="caregiver-upload-icon">
                    📍
                  </div>
                  <strong>Choose a place photo</strong>
                  <span>
                    A meaningful place, trip, temple, home, garden...
                  </span>
                </>
              )}

              <input
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;

                  const reader = new FileReader();

                  reader.onload = () => {
                    setJourneyImage(reader.result);
                  };

                  reader.readAsDataURL(file);
                }}
              />
            </label>

            <label className="caregiver-memory-field">
              <span>Memory Journey name</span>
              <input
                type="text"
                value={journeyTitle}
                onChange={(event) =>
                  setJourneyTitle(event.target.value)
                }
                placeholder="Example: Our Ooty Trip"
              />
            </label>

            <label className="caregiver-memory-field">
              <span>Special place</span>
              <input
                type="text"
                value={journeyPlace}
                onChange={(event) =>
                  setJourneyPlace(event.target.value)
                }
                placeholder="Example: Ooty Botanical Garden"
              />
            </label>

            <div className="caregiver-memory-field">
              <span>Who was there?</span>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginTop: '8px'
                }}
              >
                {[
                  'My Daughter',
                  'My Son',
                  'My Sister',
                  'My Brother',
                  'My Friend',
                  'My Grandchild'
                ].map((person) => {
                  const selected =
                    journeyPeople.includes(person);

                  return (
                    <button
                      key={person}
                      type="button"
                      onClick={() => {
                        setJourneyPeople((current) =>
                          current.includes(person)
                            ? current.filter(
                                (item) =>
                                  item !== person
                              )
                            : [...current, person]
                        );
                      }}
                      style={{
                        padding: '10px 14px',
                        borderRadius: '12px',
                        border: selected
                          ? '2px solid #7c3aed'
                          : '1px solid #cbd5e1',
                        background: selected
                          ? '#ede9fe'
                          : '#ffffff',
                        color: '#334155',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {selected ? '✓ ' : ''}
                      {person}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="caregiver-memory-voice-section">
              <div className="caregiver-memory-voice-title">
                <div className="caregiver-memory-voice-icon">
                  <Mic size={22} />
                </div>

                <div>
                  <strong>Family Story</strong>
                  <span>
                    Record a short 30–60 second story about this
                    memory
                  </span>
                </div>
              </div>

              {!isJourneyRecording && !journeyAudio && (
                <button
                  type="button"
                  className="caregiver-record-btn"
                  onClick={startJourneyRecording}
                >
                  <Mic size={20} />
                  Record Story
                </button>
              )}

              {isJourneyRecording && (
                <div className="caregiver-recording-box">
                  <div className="caregiver-recording-indicator">
                    <span className="recording-dot"></span>
                    Recording story...
                  </div>

                  <strong>
                    {Math.floor(
                      journeyRecordingTime / 60
                    )
                      .toString()
                      .padStart(2, '0')}
                    :
                    {String(
                      journeyRecordingTime % 60
                    ).padStart(2, '0')}
                  </strong>

                  <button
                    type="button"
                    className="caregiver-stop-recording-btn"
                    onClick={stopJourneyRecording}
                  >
                    <Square size={18} />
                    Stop
                  </button>
                </div>
              )}

              {!isJourneyRecording && journeyAudio && (
                <div className="caregiver-recorded-audio">
                  <audio
                    controls
                    src={journeyAudio}
                  />

                  <button
                    type="button"
                    className="caregiver-remove-audio-btn"
                    onClick={removeJourneyRecording}
                  >
                    <Trash2 size={18} />
                    Remove
                  </button>
                </div>
              )}
            </div>

            <label className="caregiver-memory-field">
              <span>
                Story note <small>(optional)</small>
              </span>
              <textarea
                value={journeyDescription}
                onChange={(event) =>
                  setJourneyDescription(
                    event.target.value
                  )
                }
                placeholder="Example: We laughed a lot and enjoyed the garden together."
                rows="3"
              />
            </label>

            <div className="caregiver-memory-modal-actions">
              <button
                type="button"
                className="caregiver-memory-cancel"
                onClick={() => {
                  removeJourneyRecording();
                  setShowJourneyModal(false);
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                className="caregiver-memory-save"
                disabled={
                  !journeyTitle.trim() ||
                  !journeyPlace.trim() ||
                  !journeyImage ||
                  !journeyAudio
                }
                onClick={() => {
                  if (
                    !journeyTitle.trim() ||
                    !journeyPlace.trim() ||
                    !journeyImage ||
                    !journeyAudio
                  ) {
                    return;
                  }

                  const newJourney =
                    addMemoryJourney({
                      title: journeyTitle.trim(),
                      place: journeyPlace.trim(),
                      image: journeyImage,
                      storyAudio: journeyAudio,
                      people: journeyPeople,
                      description:
                        journeyDescription.trim()
                    });

                  setMemoryJourneys((current) => [
                    newJourney,
                    ...current
                  ]);

                  setJourneyTitle('');
                  setJourneyPlace('');
                  setJourneyPeople([]);
                  setJourneyDescription('');
                  setJourneyImage(null);
                  setJourneyAudio(null);
                  setJourneyRecordingTime(0);
                  setShowJourneyModal(false);
                }}
              >
                Save Memory Journey
              </button>
            </div>
          </div>
        </div>
      )}


      {/* =================================================
          ADD MEMORY MODAL
      ================================================= */}

      {showMemoryModal && (
        <div className="caregiver-memory-modal-overlay">
          <div className="caregiver-memory-modal">
            <div className="caregiver-memory-modal-header">
              <div>
                <span>PERSONAL MEMORY</span>
                <h2>Add a Familiar Memory</h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  removeVoiceRecording();
                  setShowMemoryModal(false);
                }}
                className="caregiver-memory-close"
                aria-label="Close memory form"
              >
                ×
              </button>
            </div>

            <label className="caregiver-upload-area">
              {memoryImage ? (
                <img
                  src={memoryImage}
                  alt="Selected memory"
                  className="caregiver-upload-preview"
                />
              ) : (
                <>
                  <div className="caregiver-upload-icon">📷</div>
                  <strong>Choose a photo</strong>
                  <span>Family, places, hobbies, food, pets...</span>
                </>
              )}

              <input
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;

                  const reader = new FileReader();
                  reader.onload = () => setMemoryImage(reader.result);
                  reader.readAsDataURL(file);
                }}
              />
            </label>

            {/* FAMILIAR VOICE */}
            <div className="caregiver-memory-voice-section">
              <div className="caregiver-memory-voice-title">
                <div className="caregiver-memory-voice-icon">
                  <Mic size={22} />
                </div>

                <div>
                  <strong>Familiar Voice</strong>
                  <span>
                    Record a short voice message from this person
                  </span>
                </div>
              </div>

              {!isRecording && !memoryAudio && (
                <button
                  type="button"
                  className="caregiver-record-btn"
                  onClick={startVoiceRecording}
                >
                  <Mic size={20} />
                  Start Recording
                </button>
              )}

              {isRecording && (
                <div className="caregiver-recording-box">
                  <div className="caregiver-recording-indicator">
                    <span className="recording-dot"></span>
                    Recording...
                  </div>

                  <strong>
                    00:{String(recordingTime).padStart(2, '0')}
                  </strong>

                  <button
                    type="button"
                    className="caregiver-stop-recording-btn"
                    onClick={stopVoiceRecording}
                  >
                    <Square size={18} />
                    Stop
                  </button>
                </div>
              )}

              {!isRecording && memoryAudio && (
                <div className="caregiver-recorded-audio">
                  <audio controls src={memoryAudio} />

                  <button
                    type="button"
                    className="caregiver-remove-audio-btn"
                    onClick={removeVoiceRecording}
                  >
                    <Trash2 size={18} />
                    Remove
                  </button>
                </div>
              )}
            </div>

            <label className="caregiver-memory-field">
              <span>Memory name</span>
              <input
                type="text"
                value={memoryTitle}
                onChange={(event) => setMemoryTitle(event.target.value)}
                placeholder="Example: My Daughter"
              />
            </label>

            <label className="caregiver-memory-field">
              <span>Category</span>
              <select
                value={memoryCategory}
                onChange={(event) => setMemoryCategory(event.target.value)}
              >
                <option value="Family">Family</option>
                <option value="Friends">Friends</option>
                <option value="Place">Place</option>
                <option value="Hobby">Hobby</option>
                <option value="Food">Food</option>
                <option value="Pet">Pet</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className="caregiver-memory-field">
              <span>Description <small>(optional)</small></span>
              <textarea
                value={memoryDescription}
                onChange={(event) => setMemoryDescription(event.target.value)}
                placeholder="Example: We visit this place every Sunday"
                rows="3"
              />
            </label>

            <div className="caregiver-memory-modal-actions">
              <button
                type="button"
                className="caregiver-memory-cancel"
                onClick={() => {
                  removeVoiceRecording();
                  setShowMemoryModal(false);
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                className="caregiver-memory-save"
                disabled={!memoryTitle.trim() || !memoryImage}
                onClick={() => {
                  if (!memoryTitle.trim() || !memoryImage) return;

                  const newMemory = addPersonalMemory({
                    image: memoryImage,
                    audio: memoryAudio,
                    title: memoryTitle.trim(),
                    category: memoryCategory,
                    description: memoryDescription.trim()
                  });

                  setPersonalMemories((current) => [newMemory, ...current]);
                  setMemoryTitle('');
                  setMemoryCategory('Family');
                  setMemoryDescription('');
                  setMemoryImage(null);
                  setMemoryAudio(null);
                  setRecordingTime(0);
                  setShowMemoryModal(false);
                }}
              >
                Save Memory
              </button>
            </div>
          </div>
        </div>
      )}



      {/* =================================================
          STRENGTHS + AREAS TO IMPROVE
      ================================================= */}
      <section className="caregiver-performance-insights">
        <div className="caregiver-performance-insights-header">
          <div className="caregiver-panel-heading">
            <div className="caregiver-heading-icon blue">
              <Brain size={24} />
            </div>

            <div>
              <h2>Performance Insights</h2>
              <p>Recent activity strengths and areas to improve</p>
            </div>
          </div>

          <span className="caregiver-performance-note">
            Activity-based, not a medical diagnosis
          </span>
        </div>

        <div className="caregiver-performance-insights-grid">
          <div className="caregiver-performance-column strengths">
            <div className="caregiver-performance-column-title">
              <CheckCircle size={20} />
              <span>Strengths</span>
            </div>

            <div className="caregiver-performance-list">
              {performanceInsights.strengths.map((item, index) => (
                <div
                  className="caregiver-performance-item"
                  key={`strength-${item.label}-${index}`}
                >
                  <div className="caregiver-performance-item-icon">
                    ✓
                  </div>

                  <div>
                    <strong>{item.label}</strong>
                    <p>{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="caregiver-performance-column improvements">
            <div className="caregiver-performance-column-title">
              <Target size={20} />
              <span>Areas to improve</span>
            </div>

            <div className="caregiver-performance-list">
              {performanceInsights.improvements.map((item, index) => (
                <div
                  className="caregiver-performance-item"
                  key={`improvement-${item.label}-${index}`}
                >
                  <div className="caregiver-performance-item-icon">
                    →
                  </div>

                  <div>
                    <strong>{item.label}</strong>
                    <p>{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="caregiver-performance-focus">
          <Sparkles size={22} />
          <div>
            <strong>Recommended focus</strong>
            <p>{performanceInsights.focus}</p>
          </div>
        </div>
      </section>

      {/* =================================================
          CAREGIVER INSIGHT
      ================================================= */}

      <section className="caregiver-insight-card">

        <div className="caregiver-insight-icon">

          {caregiverInsight.icon}

        </div>


        <div className="caregiver-insight-content">

          <span>
            CAREGIVER INSIGHT
          </span>

          <h2>
            {caregiverInsight.title}
          </h2>

          <p>
            {caregiverInsight.message}
          </p>

        </div>


        <div className="caregiver-insight-decoration">

          <Heart size={42} />

        </div>

      </section>


      {/* =================================================
          MISSED REMINDER ALERT
      ================================================= */}

      {missedReminders.length > 0 && (

        <section className="caregiver-alert-panel">

          <div className="caregiver-alert-header">

            <div className="caregiver-alert-icon">

              <AlertTriangle size={26} />

            </div>

            <div>

              <h2>
                Caregiver Attention Required
              </h2>

              <p>
                {missedReminders.length}
                {' '}
                reminder
                {missedReminders.length > 1
                  ? 's have'
                  : ' has'}
                {' '}
                passed the 30-minute grace period.
              </p>

            </div>

          </div>


          <div className="caregiver-missed-list">

            {missedReminders.map(
              (reminder) => (

                <div
                  className="caregiver-missed-item"
                  key={reminder.id}
                >

                  <span className="caregiver-missed-emoji">

                    {getReminderIcon(
                      reminder
                    )}

                  </span>


                  <div>

                    <strong>
                      {reminder.title}
                    </strong>

                    <span>
                      Scheduled for {reminder.time}
                    </span>

                  </div>


                  <span className="caregiver-missed-badge">

                    MISSED

                  </span>

                </div>

              )
            )}

          </div>

        </section>

      )}


      {/* =================================================
          FOOTNOTE
      ================================================= */}

      <section className="caregiver-disclaimer">

        <Activity size={22} />

        <p>

          <strong>
            Caregiver note:
          </strong>{' '}

          These indicators describe activity and
          game-performance patterns. They are intended
          to support observation and are not a medical diagnosis.

        </p>

      </section>


    </main>
  );
}