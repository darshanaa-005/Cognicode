// Curated list of high-contrast, easily identifiable familiar everyday objects for seniors
export const FAMILIAR_OBJECTS = [
  {
    id: 'apple',
    name: 'Red Apple',
    shortName: 'Apple',
    emoji: '🍎',
    category: 'Fruit',
    color: '#fee2e2',
    borderColor: '#ef4444',
    hint: 'A crisp, sweet red fruit'
  },
  {
    id: 'teacup',
    name: 'Tea Cup',
    shortName: 'Tea Cup',
    emoji: '☕',
    category: 'Kitchen',
    color: '#fef3c7',
    borderColor: '#f59e0b',
    hint: 'Warm morning drink cup'
  },
  {
    id: 'key',
    name: 'House Key',
    shortName: 'Key',
    emoji: '🔑',
    category: 'Household',
    color: '#fef9c3',
    borderColor: '#eab308',
    hint: 'Used to unlock front doors'
  },
  {
    id: 'glasses',
    name: 'Reading Glasses',
    shortName: 'Glasses',
    emoji: '👓',
    category: 'Personal',
    color: '#e0e7ff',
    borderColor: '#6366f1',
    hint: 'Helps for reading small print'
  },
  {
    id: 'flower',
    name: 'Bright Flower',
    shortName: 'Flower',
    emoji: '🌸',
    category: 'Nature',
    color: '#fce7f3',
    borderColor: '#ec4899',
    hint: 'A fresh, fragrant blossom'
  },
  {
    id: 'clock',
    name: 'Alarm Clock',
    shortName: 'Clock',
    emoji: '⏰',
    category: 'Household',
    color: '#ffedd5',
    borderColor: '#f97316',
    hint: 'Tells the time of day'
  },
  {
    id: 'book',
    name: 'Story Book',
    shortName: 'Book',
    emoji: '📖',
    category: 'Leisure',
    color: '#dbeafe',
    borderColor: '#3b82f6',
    hint: 'Pages full of stories'
  },
  {
    id: 'bell',
    name: 'Golden Bell',
    shortName: 'Bell',
    emoji: '🔔',
    category: 'Household',
    color: '#fef08a',
    borderColor: '#ca8a04',
    hint: 'Makes a gentle ringing sound'
  },
  {
    id: 'umbrella',
    name: 'Rain Umbrella',
    shortName: 'Umbrella',
    emoji: '☂️',
    category: 'Outdoor',
    color: '#ede9fe',
    borderColor: '#8b5cf6',
    hint: 'Protects from falling rain'
  },
  {
    id: 'shoe',
    name: 'Walking Shoe',
    shortName: 'Shoe',
    emoji: '👟',
    category: 'Clothing',
    color: '#ccfbf1',
    borderColor: '#14b8a6',
    hint: 'Worn for a healthy morning walk'
  },
  {
    id: 'hat',
    name: 'Sun Hat',
    shortName: 'Hat',
    emoji: '👒',
    category: 'Clothing',
    color: '#fae8ff',
    borderColor: '#d946ef',
    hint: 'Keeps sunshine off your head'
  },
  {
    id: 'banana',
    name: 'Ripe Banana',
    shortName: 'Banana',
    emoji: '🍌',
    category: 'Fruit',
    color: '#fef08a',
    borderColor: '#eab308',
    hint: 'A sweet yellow snack'
  },
  {
    id: 'house',
    name: 'Cozy House',
    shortName: 'House',
    emoji: '🏡',
    category: 'Place',
    color: '#dcfce7',
    borderColor: '#22c55e',
    hint: 'A warm and safe home'
  },
  {
    id: 'car',
    name: 'Blue Car',
    shortName: 'Car',
    emoji: '🚗',
    category: 'Vehicle',
    color: '#e0f2fe',
    borderColor: '#0284c7',
    hint: 'Used for visiting family'
  },
  {
    id: 'bird',
    name: 'Garden Bird',
    shortName: 'Bird',
    emoji: '🐦',
    category: 'Nature',
    color: '#e0e7ff',
    borderColor: '#4f46e5',
    hint: 'Sings sweetly in the morning'
  },
  {
    id: 'guitar',
    name: 'Acoustic Guitar',
    shortName: 'Guitar',
    emoji: '🎸',
    category: 'Music',
    color: '#fed7aa',
    borderColor: '#ea580c',
    hint: 'Plays lovely melodies'
  },
  {
    id: 'lamp',
    name: 'Bedside Lamp',
    shortName: 'Lamp',
    emoji: '💡',
    category: 'Household',
    color: '#fef9c3',
    borderColor: '#ca8a04',
    hint: 'Gives warm evening light'
  },
  {
    id: 'sun',
    name: 'Morning Sun',
    shortName: 'Sun',
    emoji: '☀️',
    category: 'Nature',
    color: '#fef3c7',
    borderColor: '#f59e0b',
    hint: 'Shines bright in the sky'
  }
];

export const DIFFICULTY_CONFIG = {
  easy: {
    id: 'easy',
    label: 'Gentle (Easy)',
    targetCount: 3,
    totalOptions: 6,
    memorizeTimeSec: 8,
    description: 'Remember 3 everyday objects. Plenty of time to look.'
  },
  medium: {
    id: 'medium',
    label: 'Standard (Medium)',
    targetCount: 4,
    totalOptions: 8,
    memorizeTimeSec: 7,
    description: 'Remember 4 everyday objects. Great daily exercise.'
  },
  hard: {
    id: 'hard',
    label: 'Challenge (Hard)',
    targetCount: 5,
    totalOptions: 10,
    memorizeTimeSec: 6,
    description: 'Remember 5 objects out of 10. For sharp focus.'
  }
};
