import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Home,
  RotateCcw,
  FolderHeart,
  Image as ImageIcon
} from 'lucide-react';

import { getMemoryAlbums } from '../../utils/memoryAlbumStorage';
import { soundManager } from '../../utils/audio';

const shuffleArray = (items) => {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

const getPhotoId = (photo) => photo?.id || photo?.src || photo;

export default function MemoryAlbumGame({
  onGoHome,
  onSaveSession,
  language
}) {
  const [albums, setAlbums] = useState([]);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [mixedPhotos, setMixedPhotos] = useState([]);
  const [placedPhotos, setPlacedPhotos] = useState([]);
  const [selectedPhotoId, setSelectedPhotoId] = useState(null);
  const [gameState, setGameState] = useState('ALBUMS');
  const [result, setResult] = useState(null);

  const loadAlbums = useCallback(() => {
    try {
      setAlbums(getMemoryAlbums());
    } catch (error) {
      console.error('Unable to load Memory Albums:', error);
      setAlbums([]);
    }
  }, []);

  useEffect(() => {
    loadAlbums();

    const handleUpdate = () => loadAlbums();

    window.addEventListener(
      'cognicode-memory-albums-updated',
      handleUpdate
    );
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener(
        'cognicode-memory-albums-updated',
        handleUpdate
      );
      window.removeEventListener('storage', handleUpdate);
    };
  }, [loadAlbums]);

  const startAlbum = (album) => {
    const tripPhotos = album.trips.map((trip) => ({
      id: `trip-photo-${trip.id}`,
      src: trip.photo,
      tripId: trip.id,
      tripName: trip.name,
      isCorrectTarget: true
    }));

    const distractors = (album.distractorPhotos || []).map(
      (src, index) => ({
        id: `distractor-${index}-${src.slice(-10)}`,
        src,
        tripId: null,
        tripName: 'Other memory',
        isCorrectTarget: false
      })
    );

    setSelectedAlbum(album);
    setMixedPhotos(shuffleArray([...tripPhotos, ...distractors]));
    setPlacedPhotos(Array(4).fill(null));
    setSelectedPhotoId(null);
    setResult(null);
    setGameState('PLAYING');
    soundManager.playTap();
  };

  const handlePhotoClick = (photoId) => {
    if (result) return;

    soundManager.playTap();

    setSelectedPhotoId((current) =>
      current === photoId ? null : photoId
    );
  };

  const handleHolderClick = (holderIndex) => {
    if (result) return;

    soundManager.playTap();

    // Tapping a filled holder returns its photo to the tray.
    if (placedPhotos[holderIndex]) {
      const existingPhoto = placedPhotos[holderIndex];

      setMixedPhotos((current) => [
        ...current,
        existingPhoto
      ]);

      setPlacedPhotos((current) =>
        current.map((photo, index) =>
          index === holderIndex ? null : photo
        )
      );

      setSelectedPhotoId(null);
      return;
    }

    if (!selectedPhotoId) return;

    const selectedPhoto = mixedPhotos.find(
      (photo) => getPhotoId(photo) === selectedPhotoId
    );

    if (!selectedPhoto) return;

    // A photo can occupy only one trip holder at a time.
    setPlacedPhotos((current) => {
      const next = [...current];
      next[holderIndex] = selectedPhoto;
      return next;
    });

    setMixedPhotos((current) =>
      current.filter(
        (photo) =>
          getPhotoId(photo) !== selectedPhotoId
      )
    );

    setSelectedPhotoId(null);
  };

  const placedCount = useMemo(
    () => placedPhotos.filter(Boolean).length,
    [placedPhotos]
  );

  const checkMemory = () => {
    if (!selectedAlbum || placedCount !== 4) return;

    let correctCount = 0;

    selectedAlbum.trips.forEach((trip, index) => {
      const photo = placedPhotos[index];

      if (photo?.tripId === trip.id) {
        correctCount += 1;
      }
    });

    const incorrectCount = 4 - correctCount;
    const accuracy = Math.round(
      (correctCount / 4) * 100
    );

    const resultData = {
      gameType: 'memory-album',
      albumTitle: selectedAlbum.title,
      targetCount: 4,
      correctCount,
      incorrectCount,
      missedCount: incorrectCount,
      correctAnswers: correctCount,
      incorrectAnswers: incorrectCount,
      accuracy,
      responseTimeMs: 0,

      targetItems: selectedAlbum.trips.map(
        (trip) => trip.name
      ),

      selectedItems: placedPhotos
        .filter(Boolean)
        .map((photo) => photo.tripName),

      allOptionItems: [
        ...selectedAlbum.trips.map((trip) => trip.name),
        ...(selectedAlbum.distractorPhotos || []).map(
          () => 'Other memory'
        )
      ],

      tripResults: selectedAlbum.trips.map(
        (trip, index) => ({
          tripId: trip.id,
          tripName: trip.name,
          correct:
            placedPhotos[index]?.tripId === trip.id
        })
      )
    };

    setResult(resultData);
    setGameState('RESULTS');

    if (onSaveSession) {
      onSaveSession(resultData);
    }
  };

  const playAgain = () => {
    if (selectedAlbum) {
      startAlbum(selectedAlbum);
    }
  };

  return (
    <main className="main-content">
      <div className="screen-nav-bar">
        <h2 className="screen-headline">
          <FolderHeart size={26} />
          <span>Memory Albums</span>
        </h2>

        <button
          type="button"
          className="btn-nav-home"
          onClick={onGoHome}
        >
          <ArrowLeft size={22} />
          <span>Back to Home</span>
        </button>
      </div>

      {gameState === 'ALBUMS' && (
        <div className="memory-album-page">
          <section className="memory-album-intro">
            <div className="memory-album-intro-icon">
              📁
            </div>

            <div>
              <h2>Choose a Memory Album</h2>
              <p>
                Match each familiar trip with the photo
                that belongs to it.
              </p>
            </div>
          </section>

          {albums.length === 0 ? (
            <section className="memory-album-empty">
              <ImageIcon size={42} />
              <h3>No Memory Albums yet</h3>
              <p>
                Ask a caregiver to create a Memory Album
                with four named trips and their photos.
              </p>

              <div className="memory-album-empty-actions">
                <button
                  type="button"
                  className="btn-secondary-action"
                  onClick={loadAlbums}
                >
                  <RotateCcw size={21} />
                  <span>Refresh Albums</span>
                </button>

                <button
                  type="button"
                  className="btn-secondary-action"
                  onClick={onGoHome}
                >
                  <Home size={21} />
                  <span>Go Home</span>
                </button>
              </div>
            </section>
          ) : (
            <div className="memory-album-choice-grid">
              {albums.map((album) => (
                <button
                  type="button"
                  className="memory-album-choice-card"
                  key={album.id}
                  onClick={() => startAlbum(album)}
                >
                  <div className="memory-album-choice-collage">
                    {album.trips.map((trip) => (
                      <img
                        key={trip.id}
                        src={trip.photo}
                        alt=""
                      />
                    ))}
                  </div>

                  <div className="memory-album-choice-copy">
                    <h3>{album.title}</h3>

                    {album.description && (
                      <p>{album.description}</p>
                    )}

                    <div className="memory-album-trip-names">
                      {album.trips.map((trip) => (
                        <span key={trip.id}>
                          📍 {trip.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {gameState === 'PLAYING' && selectedAlbum && (
        <div className="memory-album-page">
          <section className="memory-album-game-header">
            <div>
              <span className="caregiver-memory-category">
                📁 MEMORY ALBUM
              </span>

              <h2>{selectedAlbum.title}</h2>

              <p>
                Choose the right photo for each trip.
                Tap a photo, then tap the trip slot.
              </p>
            </div>

            <span className="game-badge">
              {placedCount} / 4 trips matched
            </span>
          </section>

          <section className="memory-album-trip-slots-section">
            <div className="memory-album-section-title">
              <h3>Place the right photo for each trip</h3>
              <span>Each trip has one matching photo.</span>
            </div>

            <div className="memory-album-trip-slots">
              {selectedAlbum.trips.map((trip, index) => {
                const photo = placedPhotos[index];

                return (
                  <button
                    type="button"
                    key={trip.id}
                    className={`memory-album-trip-slot ${
                      selectedPhotoId ? 'ready' : ''
                    } ${photo ? 'filled' : ''}`}
                    onClick={() =>
                      handleHolderClick(index)
                    }
                  >
                    <div className="memory-album-trip-slot-name">
                      <span>📍</span>
                      <strong>{trip.name}</strong>
                    </div>

                    <div className="memory-album-trip-slot-photo">
                      {photo ? (
                        <img
                          src={photo.src}
                          alt=""
                        />
                      ) : (
                        <span className="memory-album-plus">
                          +
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="memory-album-mixed-section">
            <div className="memory-album-section-title">
              <h3>Mixed Photos</h3>
              <span>
                Tap a photo you remember, then tap its trip.
              </span>
            </div>

            <div className="memory-album-photo-grid">
              {mixedPhotos.map((photo) => {
                const active =
                  getPhotoId(photo) === selectedPhotoId;

                return (
                  <button
                    type="button"
                    className={`memory-album-photo ${
                      active ? 'selected' : ''
                    }`}
                    key={getPhotoId(photo)}
                    onClick={() =>
                      handlePhotoClick(
                        getPhotoId(photo)
                      )
                    }
                  >
                    <img
                      src={photo.src}
                      alt=""
                    />
                  </button>
                );
              })}
            </div>
          </section>

          <div className="memory-album-actions">
            <button
              type="button"
              className="btn-primary-action"
              onClick={checkMemory}
              disabled={placedCount !== 4}
            >
              <CheckCircle2 size={23} />
              <span>Check My Memory</span>
            </button>
          </div>
        </div>
      )}

      {gameState === 'RESULTS' && result && (
        <div className="memory-album-page">
          <section className="memory-album-result">
            <div className="memory-album-result-icon">
              {result.accuracy === 100
                ? '🎉'
                : '🌼'}
            </div>

            <h2>
              {result.accuracy === 100
                ? 'Wonderful memory!'
                : 'Good effort!'}
            </h2>

            <p>
              You matched {result.correctCount} out of
              4 trips correctly.
            </p>

            <div className="memory-album-trip-results">
              {result.tripResults.map((trip) => (
                <div
                  key={trip.tripId}
                  className={
                    `memory-album-trip-result ${
                      trip.correct
                        ? 'correct'
                        : 'incorrect'
                    }`
                  }
                >
                  <span>
                    {trip.correct ? '✅' : '💡'}
                  </span>

                  <strong>{trip.tripName}</strong>

                  <span>
                    {trip.correct
                      ? 'Correct photo'
                      : 'Different photo'}
                  </span>
                </div>
              ))}
            </div>

            <div className="memory-album-result-stats">
              <div>
                <strong>
                  {result.correctCount}
                </strong>
                <span>Correct</span>
              </div>

              <div>
                <strong>
                  {result.incorrectCount}
                </strong>
                <span>Needs another look</span>
              </div>

              <div>
                <strong>
                  {result.accuracy}%
                </strong>
                <span>Accuracy</span>
              </div>
            </div>

            <div className="memory-album-result-message">
              {result.accuracy === 100
                ? '🌟 You remembered each trip very well.'
                : '💡 Take a little more time to look at each photo and think about the trip it belongs to.'}
            </div>

            <div className="memory-album-actions">
              <button
                type="button"
                className="btn-primary-action"
                onClick={playAgain}
              >
                <RotateCcw size={22} />
                <span>Try Again</span>
              </button>

              <button
                type="button"
                className="btn-secondary-action"
                onClick={onGoHome}
              >
                <Home size={21} />
                <span>Go Home</span>
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
