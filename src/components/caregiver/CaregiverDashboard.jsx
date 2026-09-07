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
  Puzzle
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
import { calculateCognitiveActivityProfile } from '../../utils/storage';

/* =========================================================
   CAREGIVER DASHBOARD TRANSLATIONS
   Uses the same global language setting as the patient UI.
   Assamese is the regional-language mode for NER; Hindi and
   English remain available through the existing language selector.
   ========================================================= */

const CAREGIVER_TEXT = {
  en: {
    backHome: 'Back to Home',
    dashboard: 'Caregiver Dashboard',
    dashboardSubtitle: 'A simple overview of daily activity & cognitive engagement',
    patientOverview: 'PATIENT OVERVIEW',
    goodToSee: (name) => `Good to see you, ${name}! 👋`,
    todayOverview: "Here's a quick look at today's cognitive activities and daily routine.",
    monitoringActive: 'Monitoring Active',
    sessions: 'Sessions',
    accuracy: 'Accuracy',
    response: 'Response',
    dayStreak: 'Day Streak',
    totalSessions: 'Total Sessions',
    memoryActivities: 'Memory activities',
    averageAccuracy: 'Average Accuracy',
    overallRecall: 'Overall recall',
    responseSpeed: 'Response Speed',
    averageResponse: 'Average response',
    activityStreak: 'Activity Streak',
    daysEngagement: 'Days of engagement',
    cognitiveProgress: 'Cognitive Progress',
    recentGameOverview: 'Recent game-performance overview',
    improving: 'Improving',
    attention: 'Attention Needed',
    stable: 'Stable',
    accuracyLabel: 'Accuracy',
    correctAnswers: 'Correct Answers',
    activityTrend: '7-Day Activity Trend',
    dailyRoutine: 'Daily Routine',
    reminderActivity: "Today's reminder activity",
    done: 'Done',
    pending: 'Pending',
    missed: 'Missed',
    completed: 'Completed',
    gameDifficulty: 'Game Difficulty',
    difficultyDistribution: 'Activity level distribution',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    difficultyNote: 'The dashboard shows which game levels the patient is currently practicing.',
    recentPerformance: 'Recent Performance',
    lastSessions: 'Last 5 memory-game sessions',
    noSessions: 'No sessions yet',
    completeActivity: 'Complete a memory activity to see performance here.',
    cognitiveProfile: 'Personalized Cognitive Activity Profile',
    profileSubtitle: 'Performance by activity type',
    aiRecommendation: 'AI-ASSISTED ACTIVITY RECOMMENDATION',
    focus: 'Focus',
    visualRecall: 'Visual Recall',
    voiceRecognition: 'Voice Recognition',
    storyRecall: 'Story Recall',
    objectMemory: 'Object Memory',
    sessionsWord: 'sessions',
    memoryGame: 'Memory Game', recentSession: 'Recent session',
    sessionWord: 'session',
    buildingProfile: 'Building a Personalized Profile',
    personalMemoryLibrary: 'Personal Memory Library',
    addPeoplePlaces: 'Add familiar people, places and things',
    addMemory: 'Add Memory',
    noPersonalMemories: 'No personal memories added yet',
    addFamiliarPhotos: 'Add familiar photos to create personalized memory activities for the patient.',
    memoryJourney: 'Memory Journey',
    journeySubtitle: 'Turn meaningful places into personal story activities',
    addJourney: 'Add Memory Journey',
    noJourneys: 'No Memory Journeys yet',
    addMeaningfulPlace: 'Add a meaningful place and a family story to create a personalized recall experience.',
    missedAlert: 'Caregiver Attention Required',
    passedGrace: 'reminders have passed the 30-minute grace period.',
    reminder: 'reminder',
    reminders: 'reminders',
    scheduledFor: 'Scheduled for',
    missedBadge: 'MISSED',
    caregiverInsight: 'CAREGIVER INSIGHT',
    caregiverNote: 'Caregiver note:',
    notDiagnosis: 'These indicators describe activity and game-performance patterns. They are intended to support observation and are not a medical diagnosis.',
    profileNote: 'These percentages reflect app activity performance only. They are not a medical diagnosis or clinical cognitive score.',
    recWeak: (area) => `Increase ${area} activities and use gentle support.`,
    recPriority: (weak, strong) => `Prioritize ${weak} while maintaining ${strong}.`,
    recBalanced: 'Maintain a balanced activity routine and continue monitoring recent performance.',
    specialPlace: 'Special Place',
    with: 'With:',
    personalMemory: 'PERSONAL MEMORY',
    addFamiliarMemory: 'Add a Familiar Memory',
    closeMemoryForm: 'Close memory form',
    choosePhoto: 'Choose a photo',
    photoHint: 'Family, places, hobbies, food, pets...',
    familiarVoice: 'Familiar Voice',
    recordShortVoice: 'Record a short voice message from this person',
    startRecording: 'Start Recording',
    recording: 'Recording...',
    stop: 'Stop',
    remove: 'Remove',
    memoryName: 'Memory name',
    category: 'Category',
    descriptionOptional: 'Description (optional)',
    cancel: 'Cancel',
    saveMemory: 'Save Memory',
    journeyForm: 'MEMORY JOURNEY',
    addSpecialPlace: 'Add a Special Place',
    closeJourney: 'Close Memory Journey form',
    choosePlacePhoto: 'Choose a place photo',
    placeHint: 'A meaningful place, trip, temple, home, garden...',
    journeyName: 'Memory Journey name',
    specialPlaceLabel: 'Special place',
    whoWasThere: 'Who was there?',
    familyStory: 'Family Story',
    storyHint: 'Record a short 30–60 second story about this memory',
    recordStory: 'Record Story',
    recordingStory: 'Recording story...',
    storyNote: 'Story note (optional)',
    saveJourney: 'Save Memory Journey',
    noReminders: 'No reminders yet',
    dailyActivitiesAppear: 'Daily activities will appear here.',
    gettingStarted: 'Getting Started', positiveProgress: 'Positive Progress', keepEye: 'Keep an Eye on Recent Activity', steadyActivity: 'Steady Activity', continueRegular: 'Continue regular activities to build a clearer performance trend.', improvedBy: (d) => `Recent accuracy has improved by ${d} percentage points.`, decreasedBy: (d) => `Recent accuracy has decreased by ${d} percentage points.`, stableMessage: 'Recent game performance is relatively stable.'
  },
  hi: {
    backHome: 'होम पर वापस',
    dashboard: 'केयरगिवर डैशबोर्ड',
    dashboardSubtitle: 'दैनिक गतिविधि और संज्ञानात्मक सहभागिता का सरल अवलोकन',
    patientOverview: 'मरीज़ का अवलोकन',
    goodToSee: (name) => `आपको देखकर अच्छा लगा, ${name}! 👋`,
    todayOverview: 'आज की संज्ञानात्मक गतिविधियों और दैनिक दिनचर्या का संक्षिप्त अवलोकन।',
    monitoringActive: 'निगरानी सक्रिय',
    sessions: 'सत्र', accuracy: 'सटीकता', response: 'प्रतिक्रिया', dayStreak: 'दिनों की निरंतरता',
    totalSessions: 'कुल सत्र', memoryActivities: 'मेमोरी गतिविधियाँ', averageAccuracy: 'औसत सटीकता', overallRecall: 'कुल स्मरण', responseSpeed: 'प्रतिक्रिया गति', averageResponse: 'औसत प्रतिक्रिया', activityStreak: 'गतिविधि निरंतरता', daysEngagement: 'गतिविधि वाले दिन',
    cognitiveProgress: 'संज्ञानात्मक प्रगति', recentGameOverview: 'हाल की गेम प्रदर्शन जानकारी', improving: 'सुधार हो रहा है', attention: 'ध्यान आवश्यक', stable: 'स्थिर', accuracyLabel: 'सटीकता', correctAnswers: 'सही उत्तर', activityTrend: '7-दिन गतिविधि रुझान', dailyRoutine: 'दैनिक दिनचर्या', reminderActivity: 'आज की रिमाइंडर गतिविधि', done: 'पूर्ण', pending: 'बाकी', missed: 'छूटा', completed: 'पूर्ण',
    gameDifficulty: 'गेम कठिनाई', difficultyDistribution: 'गतिविधि स्तर का वितरण', easy: 'आसान', medium: 'मध्यम', hard: 'कठिन', difficultyNote: 'डैशबोर्ड दिखाता है कि मरीज़ अभी किन गेम स्तरों का अभ्यास कर रहा है।', recentPerformance: 'हाल का प्रदर्शन', lastSessions: 'पिछले 5 मेमोरी गेम सत्र', noSessions: 'अभी कोई सत्र नहीं', completeActivity: 'प्रदर्शन देखने के लिए एक मेमोरी गतिविधि पूरी करें।',
    cognitiveProfile: 'व्यक्तिगत संज्ञानात्मक गतिविधि प्रोफ़ाइल', profileSubtitle: 'गतिविधि के अनुसार प्रदर्शन', aiRecommendation: 'AI-सहायित गतिविधि सुझाव', focus: 'ध्यान', visualRecall: 'दृश्य स्मरण', voiceRecognition: 'आवाज़ पहचान', storyRecall: 'कहानी स्मरण', objectMemory: 'वस्तु स्मृति', sessionsWord: 'सत्र', sessionWord: 'सत्र', memoryGame: 'मेमोरी गेम', recentSession: 'हाल का सत्र', buildingProfile: 'व्यक्तिगत प्रोफ़ाइल तैयार हो रही है', personalMemoryLibrary: 'व्यक्तिगत मेमोरी लाइब्रेरी', addPeoplePlaces: 'परिचित लोगों, स्थानों और चीज़ों को जोड़ें', addMemory: 'मेमोरी जोड़ें', noPersonalMemories: 'अभी कोई व्यक्तिगत मेमोरी नहीं', addFamiliarPhotos: 'मरीज़ के लिए व्यक्तिगत मेमोरी गतिविधियाँ बनाने हेतु परिचित फ़ोटो जोड़ें।',
    memoryJourney: 'मेमोरी जर्नी', journeySubtitle: 'महत्वपूर्ण स्थानों को व्यक्तिगत कहानी गतिविधियों में बदलें', addJourney: 'मेमोरी जर्नी जोड़ें', noJourneys: 'अभी कोई मेमोरी जर्नी नहीं', addMeaningfulPlace: 'एक महत्वपूर्ण स्थान और परिवार की कहानी जोड़कर व्यक्तिगत स्मरण गतिविधि बनाएँ।', missedAlert: 'केयरगिवर के ध्यान की आवश्यकता', passedGrace: 'रिमाइंडर 30 मिनट की छूट अवधि पार कर चुके हैं।', reminder: 'रिमाइंडर', reminders: 'रिमाइंडर', scheduledFor: 'निर्धारित समय', missedBadge: 'छूटा', caregiverInsight: 'केयरगिवर जानकारी', caregiverNote: 'केयरगिवर नोट:', notDiagnosis: 'ये संकेत केवल गतिविधि और गेम प्रदर्शन के पैटर्न बताते हैं। यह चिकित्सीय निदान नहीं है।',
    profileNote: 'ये प्रतिशत केवल ऐप की गतिविधि के प्रदर्शन को दर्शाते हैं। ये चिकित्सीय निदान या क्लिनिकल संज्ञानात्मक स्कोर नहीं हैं।',
    recWeak: (area) => `${area} गतिविधियों को बढ़ाएँ और हल्का सहयोग दें।`,
    recPriority: (weak, strong) => `${weak} को प्राथमिकता दें और ${strong} को जारी रखें।`,
    recBalanced: 'गतिविधियों का संतुलित क्रम बनाए रखें और हाल के प्रदर्शन पर नज़र रखें।',
    specialPlace: 'विशेष स्थान', with: 'साथ में:', personalMemory: 'व्यक्तिगत मेमोरी', addFamiliarMemory: 'परिचित मेमोरी जोड़ें', closeMemoryForm: 'मेमोरी फ़ॉर्म बंद करें', choosePhoto: 'फ़ोटो चुनें', photoHint: 'परिवार, स्थान, शौक, भोजन, पालतू...', familiarVoice: 'परिचित आवाज़', recordShortVoice: 'इस व्यक्ति का छोटा वॉइस संदेश रिकॉर्ड करें', startRecording: 'रिकॉर्डिंग शुरू करें', recording: 'रिकॉर्डिंग...', stop: 'रोकें', remove: 'हटाएँ', memoryName: 'मेमोरी का नाम', category: 'श्रेणी', descriptionOptional: 'विवरण (वैकल्पिक)', cancel: 'रद्द करें', saveMemory: 'मेमोरी सहेजें',
    journeyForm: 'मेमोरी जर्नी', addSpecialPlace: 'विशेष स्थान जोड़ें', closeJourney: 'मेमोरी जर्नी फ़ॉर्म बंद करें', choosePlacePhoto: 'स्थान की फ़ोटो चुनें', placeHint: 'महत्वपूर्ण स्थान, यात्रा, मंदिर, घर, बगीचा...', journeyName: 'मेमोरी जर्नी का नाम', specialPlaceLabel: 'विशेष स्थान', whoWasThere: 'कौन साथ था?', familyStory: 'परिवार की कहानी', storyHint: 'इस मेमोरी के बारे में 30–60 सेकंड की छोटी कहानी रिकॉर्ड करें', recordStory: 'कहानी रिकॉर्ड करें', recordingStory: 'कहानी रिकॉर्ड हो रही है...', storyNote: 'कहानी नोट (वैकल्पिक)', saveJourney: 'मेमोरी जर्नी सहेजें', noReminders: 'अभी कोई रिमाइंडर नहीं', dailyActivitiesAppear: 'दैनिक गतिविधियाँ यहाँ दिखाई देंगी।'
  },
  as: {
    backHome: 'ঘৰলৈ উভতি যাওক',
    dashboard: 'অভিভাৱক ডেশব’ৰ্ড',
    dashboardSubtitle: 'দৈনিক কাৰ্যকলাপ আৰু জ্ঞানীয় অংশগ্ৰহণৰ সহজ পৰ্যালোচনা',
    patientOverview: 'ৰোগীৰ পৰ্যালোচনা',
    goodToSee: (name) => `${name}ক দেখি ভাল লাগিল! 👋`,
    todayOverview: 'আজিৰ জ্ঞানীয় কাৰ্যকলাপ আৰু দৈনিক ৰুটিনৰ এক চমু পৰ্যালোচনা।',
    monitoringActive: 'নিৰীক্ষণ সক্ৰিয়',
    sessions: 'ছেচন', accuracy: 'সঠিকতা', response: 'প্ৰতিক্ৰিয়া', dayStreak: 'ধাৰাবাহিক দিন',
    totalSessions: 'মুঠ ছেচন', memoryActivities: 'স্মৃতিৰ কাৰ্যকলাপ', averageAccuracy: 'গড় সঠিকতা', overallRecall: 'মুঠ স্মৰণ', responseSpeed: 'প্ৰতিক্ৰিয়াৰ গতি', averageResponse: 'গড় প্ৰতিক্ৰিয়া', activityStreak: 'কাৰ্যকলাপৰ ধাৰাবাহিকতা', daysEngagement: 'অংশগ্ৰহণৰ দিন',
    cognitiveProgress: 'জ্ঞানীয় অগ্ৰগতি', recentGameOverview: 'শেহতীয়া খেলৰ ফলাফলৰ পৰ্যালোচনা', improving: 'উন্নতি হৈছে', attention: 'মনোযোগ প্ৰয়োজন', stable: 'স্থিৰ', accuracyLabel: 'সঠিকতা', correctAnswers: 'শুদ্ধ উত্তৰ', activityTrend: '৭-দিনীয়া কাৰ্যকলাপৰ ধাৰা', dailyRoutine: 'দৈনিক ৰুটিন', reminderActivity: 'আজিৰ ৰিমাইণ্ডাৰৰ কাৰ্যকলাপ', done: 'সম্পূৰ্ণ', pending: 'বাকী', missed: 'মিছ হৈছে', completed: 'সম্পূৰ্ণ',
    gameDifficulty: 'খেলৰ কঠিনতাৰ স্তৰ', difficultyDistribution: 'কাৰ্যকলাপৰ স্তৰৰ বিতৰণ', easy: 'সহজ', medium: 'মধ্যম', hard: 'কঠিন', difficultyNote: 'ডেশব’ৰ্ডে ৰোগীয়ে বৰ্তমান কোনটো খেলৰ স্তৰ অনুশীলন কৰি আছে দেখুৱায়।', recentPerformance: 'শেহতীয়া ফলাফল', lastSessions: 'শেহতীয়া ৫টা স্মৃতি-খেলৰ ছেচন', noSessions: 'এতিয়ালৈ কোনো ছেচন নাই', completeActivity: 'ফলাফল চাবলৈ এটা স্মৃতিৰ কাৰ্যকলাপ সম্পূৰ্ণ কৰক।',
    cognitiveProfile: 'ব্যক্তিগত জ্ঞানীয় কাৰ্যকলাপৰ প্ৰ’ফাইল',
    visualRecall: 'দৃশ্য স্মৰণ',
    voiceRecognition: 'কণ্ঠ চিনাক্তকৰণ',
    storyRecall: 'কাহিনী স্মৰণ',
    objectMemory: 'বস্তু স্মৃতি',
    sessionsWord: 'ছেচন',
    memoryGame: 'স্মৃতি খেল', recentSession: 'শেহতীয়া ছেচন',
    sessionWord: 'ছেচন',
    buildingProfile: 'ব্যক্তিগত প্ৰ’ফাইল সৃষ্টি হৈ আছে', profileSubtitle: 'কাৰ্যকলাপ অনুসৰি ফলাফল', aiRecommendation: 'AI-সহায়িত কাৰ্যকলাপৰ পৰামৰ্শ', focus: 'মনোযোগ', personalMemoryLibrary: 'ব্যক্তিগত স্মৃতি লাইব্ৰেৰী', addPeoplePlaces: 'চিনাকি মানুহ, স্থান আৰু বস্তু যোগ কৰক', addMemory: 'স্মৃতি যোগ কৰক', noPersonalMemories: 'এতিয়ালৈ কোনো ব্যক্তিগত স্মৃতি নাই', addFamiliarPhotos: 'ৰোগীৰ বাবে ব্যক্তিগত স্মৃতিৰ কাৰ্যকলাপ তৈয়াৰ কৰিবলৈ চিনাকি ফটো যোগ কৰক।',
    memoryJourney: 'স্মৃতি যাত্ৰা', journeySubtitle: 'গুৰুত্বপূৰ্ণ স্থানক ব্যক্তিগত কাহিনীভিত্তিক কাৰ্যকলাপলৈ ৰূপান্তৰ কৰক', addJourney: 'স্মৃতি যাত্ৰা যোগ কৰক', noJourneys: 'এতিয়ালৈ কোনো স্মৃতি যাত্ৰা নাই', addMeaningfulPlace: 'এটা গুৰুত্বপূৰ্ণ স্থান আৰু পৰিয়ালৰ কাহিনী যোগ কৰি ব্যক্তিগত স্মৰণৰ কাৰ্যকলাপ সৃষ্টি কৰক।', missedAlert: 'অভিভাৱকৰ মনোযোগ প্ৰয়োজন', passedGrace: 'টা ৰিমাইণ্ডাৰে ৩০ মিনিটৰ ছাড় সময় অতিক্ৰম কৰিছে।', reminder: 'ৰিমাইণ্ডাৰ', reminders: 'ৰিমাইণ্ডাৰসমূহ', scheduledFor: 'নিৰ্ধাৰিত সময়', missedBadge: 'মিছ হৈছে', caregiverInsight: 'অভিভাৱকৰ তথ্য', caregiverNote: 'অভিভাৱকৰ টোকা:', notDiagnosis: 'এই সূচকসমূহে কেৱল কাৰ্যকলাপ আৰু খেলৰ ফলাফলৰ ধাৰা দেখুৱায়। এইবোৰ কোনো চিকিৎসাজনিত ৰোগ নিৰ্ণয় নহয়।',
    profileNote: 'এই শতাংশসমূহে কেৱল এপৰ কাৰ্যকলাপৰ ফলাফল দেখুৱায়। এইবোৰ কোনো চিকিৎসাজনিত ৰোগ নিৰ্ণয় বা ক্লিনিকেল জ্ঞানীয় স্কোৰ নহয়।',
    recWeak: (area) => `${area} কাৰ্যকলাপ বৃদ্ধি কৰক আৰু কোমল সহায় আগবঢ়াওক।`,
    recPriority: (weak, strong) => `${weak}ক অগ্ৰাধিকাৰ দি ${strong} অব্যাহত ৰাখক।`,
    recBalanced: 'সন্তুলিত কাৰ্যকলাপৰ ৰুটিন বজাই ৰাখক আৰু শেহতীয়া ফলাফল লক্ষ্য কৰি থাকক.',
    specialPlace: 'বিশেষ স্থান', with: 'সৈতে:', personalMemory: 'ব্যক্তিগত স্মৃতি', addFamiliarMemory: 'চিনাকি স্মৃতি যোগ কৰক', closeMemoryForm: 'স্মৃতিৰ ফৰ্ম বন্ধ কৰক', choosePhoto: 'ফটো বাছনি কৰক', photoHint: 'পৰিয়াল, স্থান, শখ, খাদ্য, পোহনীয়া জন্তু...', familiarVoice: 'চিনাকি কণ্ঠ', recordShortVoice: 'এই ব্যক্তিজনৰ এটা সৰু কণ্ঠ বাৰ্তা ৰেকৰ্ড কৰক', startRecording: 'ৰেকৰ্ডিং আৰম্ভ কৰক', recording: 'ৰেকৰ্ডিং চলি আছে...', stop: 'ৰখাওক', remove: 'আঁতৰাওক', memoryName: 'স্মৃতিৰ নাম', category: 'শ্ৰেণী', descriptionOptional: 'বিৱৰণ (ঐচ্ছিক)', cancel: 'বাতিল', saveMemory: 'স্মৃতি সংৰক্ষণ কৰক',
    journeyForm: 'স্মৃতি যাত্ৰা', addSpecialPlace: 'এটা বিশেষ স্থান যোগ কৰক', closeJourney: 'স্মৃতি যাত্ৰাৰ ফৰ্ম বন্ধ কৰক', choosePlacePhoto: 'স্থানৰ ফটো বাছনি কৰক', placeHint: 'গুৰুত্বপূৰ্ণ স্থান, ভ্ৰমণ, মন্দিৰ, ঘৰ, বাগিচা...', journeyName: 'স্মৃতি যাত্ৰাৰ নাম', specialPlaceLabel: 'বিশেষ স্থান', whoWasThere: 'কোন কোন আছিল?', familyStory: 'পৰিয়ালৰ কাহিনী', storyHint: 'এই স্মৃতিৰ বিষয়ে ৩০–৬০ ছেকেণ্ডৰ এটা সৰু কাহিনী ৰেকৰ্ড কৰক', recordStory: 'কাহিনী ৰেকৰ্ড কৰক', recordingStory: 'কাহিনী ৰেকৰ্ড হৈ আছে...', storyNote: 'কাহিনীৰ টোকা (ঐচ্ছিক)', saveJourney: 'স্মৃতি যাত্ৰা সংৰক্ষণ কৰক', noReminders: 'এতিয়ালৈ কোনো ৰিমাইণ্ডাৰ নাই', dailyActivitiesAppear: 'দৈনিক কাৰ্যকলাপ ইয়াত দেখা যাব।'
  }
};

const getCaregiverText = (language, key, ...args) => {
  const dictionary = CAREGIVER_TEXT[language] || CAREGIVER_TEXT.en;
  const fallback = CAREGIVER_TEXT.en[key];
  const value = dictionary[key] ?? fallback ?? key;
  return typeof value === 'function' ? value(...args) : value;
};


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

  const patientName = settings?.userName || 'Friend';
  const caregiverLanguage = settings?.language || 'en';
  const ct = (key, ...args) =>
    getCaregiverText(caregiverLanguage, key, ...args);

  const [personalMemories, setPersonalMemories] = useState(
  getPersonalMemories
);

const [showMemoryModal, setShowMemoryModal] = useState(false);

const [memoryTitle, setMemoryTitle] = useState('');
const [memoryCategory, setMemoryCategory] = useState('people');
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
     PERSONALIZED COGNITIVE ACTIVITY PROFILE
     ======================================================= */

  const cognitiveProfile = useMemo(
    () => calculateCognitiveActivityProfile(sessions),
    [sessions]
  );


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



  const localizedInsight = useMemo(() => {
    if (!sessions.length) {
      return {
        title: ct('gettingStarted'),
        message: ct('continueRegular'),
        icon: '🌱'
      };
    }

    if (performance.status === 'improving') {
      return {
        title: ct('positiveProgress'),
        message: ct('continueRegular'),
        icon: '🌟'
      };
    }

    if (performance.status === 'attention') {
      return {
        title: ct('keepEye'),
        message: ct('continueRegular'),
        icon: '💡'
      };
    }

    return {
      title: ct('steadyActivity'),
      message: ct('stableMessage'),
      icon: '🌿'
    };
  }, [sessions.length, performance.status, performance.difference, caregiverLanguage]);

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
          <span>{ct('backHome')}</span>
        </button>


        <div className="caregiver-title">

          <div className="caregiver-title-icon">
            <Brain size={30} />
          </div>

          <div>
            <h1>
              {ct('dashboard')}
            </h1>

            <p>
              {ct('dashboardSubtitle')}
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
              {ct('patientOverview')}
            </span>

            <h2>
              {ct('goodToSee', patientName)}
            </h2>

            <p>
              {ct('todayOverview')}
            </p>


            <div className="caregiver-monitoring-badge">

              <span className="caregiver-status-dot"></span>

              {ct('monitoringActive')}

            </div>

          </div>


          <CaregiverIllustration />

        </div>


        {/* Hero mini stats */}

        <div className="caregiver-hero-mini-stats">

          <div>
            <Brain size={18} />
            <span>{totalGames}</span>
            <small>{ct('sessions')}</small>
          </div>

          <div>
            <Target size={18} />
            <span>{averageAccuracy}%</span>
            <small>{ct('accuracy')}</small>
          </div>

          <div>
            <Clock size={18} />
            <span>{averageResponseTime}s</span>
            <small>{ct('response')}</small>
          </div>

          <div>
            <Flame size={18} />
            <span>
              {Math.min(
                14,
                totalGames + 1
              )}
            </span>
            <small>{ct('dayStreak')}</small>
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

            <span>{ct('totalSessions')}</span>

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

            <span>{ct('averageAccuracy')}</span>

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

            <span>{ct('responseSpeed')}</span>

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

            <span>{ct('activityStreak')}</span>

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
                {ct('cognitiveProgress')}
              </h2>

              <p>
                {ct('recentGameOverview')}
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
                {ct(performance.status)}
              </strong>

              <p>
                {performance.difference >= 5
                  ? ct('improvedBy', performance.difference)
                  : performance.difference <= -5
                  ? ct('decreasedBy', Math.abs(performance.difference))
                  : ct('stableMessage')}
              </p>

            </div>

          </div>


          {/* Accuracy */}

          <div className="caregiver-progress-item">

            <div className="caregiver-progress-label">

              <span>
                {ct('accuracyLabel')}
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
                {ct('correctAnswers')}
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
                {ct('activityTrend')}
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
                {ct('dailyRoutine')}
              </h2>

              <p>
                {ct('reminderActivity')}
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
                            {ct('done')}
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
                            {ct('pending')}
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
                            {ct('missed')}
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
                  {ct('dailyActivitiesAppear')}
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
                  {ct('completed')}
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
                  {ct('pending')}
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
                  {ct('missed')}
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
                {ct('recentPerformance')}
              </h2>

              <p>
                {ct('lastSessions')}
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
                          : ct('memoryGame')}

                      </strong>

                      <span>

                        {session.dateStr ||
                          ct('recentSession')}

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
                  {ct('noSessions')}
                </strong>

                <p>
                  {ct('completeActivity')}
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
                  🟢 {ct('easy')}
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
                  🟡 {ct('medium')}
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
                  🔴 {ct('hard')}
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

              {ct('difficultyNote')}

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
          PERSONALIZED COGNITIVE ACTIVITY PROFILE
      ================================================= */}

      <section className="caregiver-large-panel caregiver-cognitive-profile-panel">
        <div className="caregiver-panel-heading">
          <div className="caregiver-heading-icon purple">
            <Brain size={24} />
          </div>

          <div>
            <h2>{ct('cognitiveProfile')}</h2>
            <p>{ct('profileSubtitle')}</p>
          </div>
        </div>

        <div
          className="caregiver-profile-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '18px',
            marginTop: '22px',
            width: '100%'
          }}
        >
          {[
            'visualRecall',
            'voiceRecognition',
            'storyRecall',
            'objectMemory'
          ].map((key) => {
            const item = cognitiveProfile[key];
            const score = item?.score;

            return (
              <div
                className="caregiver-profile-card"
                key={key}
                style={{
                  width: '100%',
                  minWidth: 0,
                  padding: '20px',
                  borderRadius: '18px',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  boxSizing: 'border-box'
                }}
              >
                <div
                  className="caregiver-profile-top"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '44px minmax(0, 1fr) auto',
                    alignItems: 'center',
                    columnGap: '12px',
                    minHeight: '44px'
                  }}
                >
                  <span
                    className="caregiver-profile-icon"
                    style={{
                      width: '44px',
                      height: '44px',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: '24px',
                      lineHeight: 1,
                      borderRadius: '12px',
                      background: '#f8fafc'
                    }}
                  >
                    {item?.icon}
                  </span>

                  <div
                    style={{
                      minWidth: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px'
                    }}
                  >
                    <strong
                      style={{
                        display: 'block',
                        fontSize: '1rem',
                        lineHeight: 1.25,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {ct(key)}
                    </strong>
                    <small
                      style={{
                        display: 'block',
                        fontSize: '0.85rem',
                        lineHeight: 1.2,
                        color: '#64748b'
                      }}
                    >
                      {item?.sessions || 0}{' '}
                      {(item?.sessions || 0) === 1
                        ? ct('sessionWord')
                        : ct('sessionsWord')}
                    </small>
                  </div>

                  <span
                    className="caregiver-profile-score"
                    style={{
                      minWidth: '58px',
                      textAlign: 'right',
                      fontSize: '1.15rem',
                      fontWeight: 800,
                      lineHeight: 1
                    }}
                  >
                    {typeof score === 'number'
                      ? `${score}%`
                      : '—'}
                  </span>
                </div>

                <div
                  className="caregiver-progress-track"
                  style={{
                    width: '100%',
                    height: '10px',
                    marginTop: '16px',
                    overflow: 'hidden',
                    borderRadius: '999px',
                    background: '#e2e8f0'
                  }}
                >
                  <div
                    className="caregiver-progress-fill accuracy"
                    style={{
                      width:
                        typeof score === 'number'
                          ? `${Math.min(
                              100,
                              Math.max(0, score)
                            )}%`
                          : '0%',
                      height: '100%',
                      borderRadius: 'inherit',
                      background: 'linear-gradient(90deg, #38bdf8, #6366f1)'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div
          className="caregiver-ai-recommendation"
          style={{
            display: 'grid',
            gridTemplateColumns: '48px minmax(0, 1fr)',
            gap: '14px',
            alignItems: 'start',
            marginTop: '22px',
            padding: '20px',
            borderRadius: '18px',
            boxSizing: 'border-box'
          }}
        >
          <div
            className="caregiver-ai-recommendation-icon"
            style={{
              width: '48px',
              height: '48px',
              display: 'grid',
              placeItems: 'center',
              fontSize: '24px',
              lineHeight: 1,
              borderRadius: '14px'
            }}
          >
            ✨
          </div>

          <div style={{ minWidth: 0 }}>
            <span>{ct('aiRecommendation')}</span>

            <h3>
              {cognitiveProfile.focusArea
                ? `${ct('focus')}: ${ct(cognitiveProfile.focusArea)}`
                : ct('buildingProfile')}
            </h3>

            <p>
              {(() => {
                if (!cognitiveProfile.focusArea) {
                  return ct('recBalanced');
                }

                const scores = [
                  'visualRecall',
                  'voiceRecognition',
                  'storyRecall',
                  'objectMemory'
                ]
                  .map((key) => ({
                    key,
                    score: cognitiveProfile[key]?.score
                  }))
                  .filter((item) => typeof item.score === 'number');

                if (!scores.length) {
                  return ct('recBalanced');
                }

                const weakest = scores.reduce((a, b) =>
                  b.score < a.score ? b : a
                );

                const strongest = scores.reduce((a, b) =>
                  b.score > a.score ? b : a
                );

                if (weakest.score < 60) {
                  return ct('recWeak', ct(weakest.key));
                }

                if (
                  scores.length >= 2 &&
                  strongest.score - weakest.score >= 15
                ) {
                  return ct(
                    'recPriority',
                    ct(weakest.key),
                    ct(strongest.key)
                  );
                }

                return ct('recBalanced');
              })()}
            </p>
          </div>
        </div>

        <div className="caregiver-profile-note">
          <Activity size={18} />
          <span>
            {ct('profileNote')}
          </span>
        </div>
      </section>


      <style>{`
        @media (max-width: 820px) {
          .caregiver-profile-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 560px) {
          .caregiver-profile-top {
            grid-template-columns: 40px minmax(0, 1fr) auto !important;
          }
          .caregiver-profile-card {
            padding: 16px !important;
          }
        }
      `}</style>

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
              <h2>{ct('personalMemoryLibrary')}</h2>
              <p>{ct('addPeoplePlaces')}</p>
            </div>
          </div>

          <button
            type="button"
            className="caregiver-add-memory-btn"
            onClick={() => setShowMemoryModal(true)}
          >
            <span>＋</span>
            {ct('addMemory')}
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
                    {memory.category === 'people' ||
                    memory.category === 'Family' ||
                    memory.category === 'Friends'
                      ? '❤️ Favourite People'
                      : memory.category === 'food' ||
                        memory.category === 'Food'
                      ? '🍛 Favourite Food'
                      : '⭐ Favourite Things'}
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
              <strong>{ct('noPersonalMemories')}</strong>
              <p>
                {ct('addFamiliarPhotos')}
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
              <h2>{ct('memoryJourney')}</h2>
              <p>{ct('journeySubtitle')}</p>
            </div>
          </div>

          <button
            type="button"
            className="caregiver-add-memory-btn"
            onClick={() => setShowJourneyModal(true)}
          >
            <span>＋</span>
            {ct('addJourney')}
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
                    📍 {journey.place || ct('specialPlace')}
                  </span>

                  <h3>{journey.title}</h3>

                  {journey.people?.length > 0 && (
                    <p>
                      <strong>{ct('with')}</strong>{' '}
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
              <strong>{ct('noJourneys')}</strong>
              <p>
                {ct('addMeaningfulPlace')}
              </p>
            </div>
          </div>
        )}
      </section>


      {/* =================================================
          ADD MEMORY JOURNEY MODAL
      ================================================= */}

      {showJourneyModal && (
        <div className="caregiver-memory-modal-overlay">
          <div className="caregiver-memory-modal">
            <div className="caregiver-memory-modal-header">
              <div>
                <span>{ct('journeyForm')}</span>
                <h2>{ct('addSpecialPlace')}</h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  removeJourneyRecording();
                  setShowJourneyModal(false);
                }}
                className="caregiver-memory-close"
                aria-label={ct('closeJourney')}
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
                  <strong>{ct('choosePlacePhoto')}</strong>
                  <span>
                    {ct('placeHint')}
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
              <span>{ct('journeyName')}</span>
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
              <span>{ct('specialPlaceLabel')}</span>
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
              <span>{ct('whoWasThere')}</span>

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
                  <strong>{ct('familyStory')}</strong>
                  <span>
                    {ct('storyHint')}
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
                  {ct('recordStory')}
                </button>
              )}

              {isJourneyRecording && (
                <div className="caregiver-recording-box">
                  <div className="caregiver-recording-indicator">
                    <span className="recording-dot"></span>
                    {ct('recordingStory')}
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
                    {ct('stop')}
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
                    {ct('remove')}
                  </button>
                </div>
              )}
            </div>

            <label className="caregiver-memory-field">
              <span>
                {ct('storyNote')}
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
                {ct('cancel')}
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
                {ct('saveJourney')}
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
                <span>{ct('personalMemory')}</span>
                <h2>{ct('addFamiliarMemory')}</h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  removeVoiceRecording();
                  setShowMemoryModal(false);
                }}
                className="caregiver-memory-close"
                aria-label={ct('closeMemoryForm')}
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
                  <strong>{ct('choosePhoto')}</strong>
                  <span>{ct('photoHint')}</span>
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

            {/* FAMILIAR VOICE — only for Favourite People */}
            {memoryCategory === 'people' && (
              <div className="caregiver-memory-voice-section">
                <div className="caregiver-memory-voice-title">
                  <div className="caregiver-memory-voice-icon">
                    <Mic size={22} />
                  </div>

                  <div>
                    <strong>{ct('familiarVoice')}</strong>
                    <span>
                      {ct('recordShortVoice')}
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
                    {ct('startRecording')}
                  </button>
                )}

                {isRecording && (
                  <div className="caregiver-recording-box">
                    <div className="caregiver-recording-indicator">
                      <span className="recording-dot"></span>
                      {ct('recording')}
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
                      {ct('stop')}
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
                      {ct('remove')}
                    </button>
                  </div>
                )}
              </div>
            )}

            <label className="caregiver-memory-field">
              <span>{ct('memoryName')}</span>
              <input
                type="text"
                value={memoryTitle}
                onChange={(event) => setMemoryTitle(event.target.value)}
                placeholder="Example: My Daughter"
              />
            </label>

            <label className="caregiver-memory-field">
              <span>{ct('category')}</span>
              <select
                value={memoryCategory}
                onChange={(event) => {
                  const nextCategory = event.target.value;

                  if (nextCategory !== 'people' && memoryAudio) {
                    removeVoiceRecording();
                  }

                  setMemoryCategory(nextCategory);
                }}
              >
                <option value="people">❤️ Favourite People</option>
                <option value="food">🍛 Favourite Food</option>
                <option value="things">⭐ Favourite Things</option>
              </select>
            </label>

            <label className="caregiver-memory-field">
              <span>{ct('descriptionOptional')}</span>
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
                {ct('cancel')}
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
                  setMemoryCategory('people');
                  setMemoryDescription('');
                  setMemoryImage(null);
                  setMemoryAudio(null);
                  setRecordingTime(0);
                  setShowMemoryModal(false);
                }}
              >
                {ct('saveMemory')}
              </button>
            </div>
          </div>
        </div>
      )}


      {/* =================================================
          CAREGIVER INSIGHT
      ================================================= */}

      <section className="caregiver-insight-card">

        <div className="caregiver-insight-icon">

          {caregiverInsight.icon}

        </div>


        <div className="caregiver-insight-content">

          <span>
            {ct('caregiverInsight')}
          </span>

          <h2>
            {localizedInsight.title}
          </h2>

          <p>
            {localizedInsight.message}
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
                {ct('missedAlert')}
              </h2>

              <p>
                {missedReminders.length}
                {' '}
                {missedReminders.length}{' '}
                {missedReminders.length > 1
                  ? ct('reminders')
                  : ct('reminder')}{' '}
                {ct('passedGrace')}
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
                      {ct('scheduledFor')} {reminder.time}
                    </span>

                  </div>


                  <span className="caregiver-missed-badge">

                    {ct('missedBadge')}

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
            {ct('caregiverNote')}
          </strong>{' '}

          {ct('notDiagnosis')}

        </p>

      </section>


    </main>
  );
}