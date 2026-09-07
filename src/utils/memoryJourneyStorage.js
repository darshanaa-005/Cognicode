const MEMORY_JOURNEY_KEY = 'cognicode_memory_journeys';

/*
  Cognicode Memory Journey Storage

  Stores personalized place-based memories created by a caregiver.

  Each Memory Journey can contain:
  - title
  - familiar place
  - place photo
  - family/friend story recording
  - people who were present
  - optional description
*/

export const getMemoryJourneys = () => {
  try {
    const data = localStorage.getItem(
      MEMORY_JOURNEY_KEY
    );

    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error(
      'Failed to load Memory Journeys:',
      error
    );

    return [];
  }
};

export const saveMemoryJourneys = (journeys) => {
  try {
    localStorage.setItem(
      MEMORY_JOURNEY_KEY,
      JSON.stringify(journeys)
    );

    return true;
  } catch (error) {
    console.error(
      'Failed to save Memory Journeys:',
      error
    );

    return false;
  }
};

export const addMemoryJourney = (journey) => {
  const journeys = getMemoryJourneys();

  const newJourney = {
    id: `journey-${Date.now()}`,
    createdAt: new Date().toISOString(),

    title: '',
    place: '',
    image: null,
    storyAudio: null,
    people: [],
    description: '',

    ...journey
  };

  const updatedJourneys = [
    newJourney,
    ...journeys
  ];

  saveMemoryJourneys(updatedJourneys);

  return newJourney;
};

export const deleteMemoryJourney = (id) => {
  const journeys = getMemoryJourneys();

  const updatedJourneys = journeys.filter(
    (journey) => journey.id !== id
  );

  saveMemoryJourneys(updatedJourneys);

  return updatedJourneys;
};

export const updateMemoryJourney = (
  id,
  updates
) => {
  const journeys = getMemoryJourneys();

  const updatedJourneys = journeys.map(
    (journey) =>
      journey.id === id
        ? {
            ...journey,
            ...updates
          }
        : journey
  );

  saveMemoryJourneys(updatedJourneys);

  return updatedJourneys;
};