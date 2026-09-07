const MEMORY_ALBUMS_KEY = 'cognicode_memory_albums';

const normalizeTrip = (trip, index) => ({
  id:
    trip?.id ||
    `trip-${Date.now()}-${index}-${Math.random()
      .toString(36)
      .slice(2, 7)}`,

  name: String(trip?.name || '').trim(),

  // One photo belongs to one trip
  photo: trip?.photo || null
});

const normalizeAlbum = (album) => {
  // Support the new trip-based format
  if (Array.isArray(album?.trips)) {
    return {
      id:
        album?.id ||
        `album-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`,

      title: String(album?.title || '').trim(),

      description: String(album?.description || '').trim(),

      trips: album.trips
        .map((trip, index) => normalizeTrip(trip, index))
        .slice(0, 4),

      // Optional 2–3 distractor photos
      distractorPhotos: Array.isArray(album?.distractorPhotos)
        ? album.distractorPhotos.filter(Boolean).slice(0, 3)
        : [],

      createdAt:
        album?.createdAt ||
        new Date().toISOString()
    };
  }

  // Convert old 4-photo album data into the new trip structure
  const oldPhotos = Array.isArray(album?.photos)
    ? album.photos.filter(Boolean).slice(0, 4)
    : [];

  return {
    id:
      album?.id ||
      `album-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`,

    title: String(album?.title || '').trim(),

    description: String(album?.description || '').trim(),

    trips: oldPhotos.map((photo, index) => ({
      id: `trip-${index}-${Date.now()}`,
      name: `Trip ${index + 1}`,
      photo
    })),

    distractorPhotos: Array.isArray(album?.distractorPhotos)
      ? album.distractorPhotos.filter(Boolean).slice(0, 3)
      : [],

    createdAt:
      album?.createdAt ||
      new Date().toISOString()
  };
};

const readRawAlbums = () => {
  try {
    const raw = localStorage.getItem(MEMORY_ALBUMS_KEY);

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(
      'Failed to read Memory Albums:',
      error
    );

    return [];
  }
};

export const getMemoryAlbums = () => {
  return readRawAlbums()
    .map(normalizeAlbum)
    .filter(
      (album) =>
        album.title &&
        album.trips.length === 4 &&
        album.trips.every(
          (trip) =>
            trip.name &&
            trip.photo
        )
    );
};

const persistAlbums = (albums) => {
  try {
    const normalizedAlbums = albums.map(normalizeAlbum);

    localStorage.setItem(
      MEMORY_ALBUMS_KEY,
      JSON.stringify(normalizedAlbums)
    );

    // Let other components update immediately
    window.dispatchEvent(
      new Event(
        'cognicode-memory-albums-updated'
      )
    );

    return true;
  } catch (error) {
    console.error(
      'Failed to save Memory Albums:',
      error
    );

    if (error?.name === 'QuotaExceededError') {
      console.error(
        'Memory Album storage is full. Images should be compressed before saving.'
      );
    }

    return false;
  }
};

export const addMemoryAlbum = (album) => {
  const normalizedAlbum = normalizeAlbum(album);

  const validAlbum =
    normalizedAlbum.title &&
    normalizedAlbum.trips.length === 4 &&
    normalizedAlbum.trips.every(
      (trip) =>
        trip.name &&
        trip.photo
    );

  if (!validAlbum) {
    throw new Error(
      'A Memory Album needs a name and exactly 4 trips with a photo for each trip.'
    );
  }

  const albums = getMemoryAlbums();

  const updatedAlbums = [
    normalizedAlbum,
    ...albums
  ];

  const saved = persistAlbums(
    updatedAlbums
  );

  if (!saved) {
    throw new Error(
      'Could not save this Memory Album. Browser storage may be full.'
    );
  }

  return normalizedAlbum;
};

export const updateMemoryAlbum = (
  albumId,
  updates
) => {
  const albums = getMemoryAlbums();

  const updatedAlbums = albums.map(
    (album) =>
      album.id === albumId
        ? normalizeAlbum({
            ...album,
            ...updates
          })
        : album
  );

  const saved = persistAlbums(
    updatedAlbums
  );

  if (!saved) {
    return null;
  }

  return (
    updatedAlbums.find(
      (album) =>
        album.id === albumId
    ) || null
  );
};

export const deleteMemoryAlbum = (
  albumId
) => {
  const updatedAlbums =
    getMemoryAlbums().filter(
      (album) =>
        album.id !== albumId
    );

  persistAlbums(updatedAlbums);

  return updatedAlbums;
};

export const clearMemoryAlbums = () => {
  try {
    localStorage.removeItem(
      MEMORY_ALBUMS_KEY
    );

    window.dispatchEvent(
      new Event(
        'cognicode-memory-albums-updated'
      )
    );

    return true;
  } catch (error) {
    console.error(
      'Failed to clear Memory Albums:',
      error
    );

    return false;
  }
};