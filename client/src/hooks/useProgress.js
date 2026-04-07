import { useEffect, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext';

export function useProgress(lectureId) {
  const { progress, updateProgress } = useApp();
  const saveTimeoutRef = useRef(null);

  const watched = lectureId ? progress.watchedLectures[lectureId] : false;
  const lastWatched = lectureId ? progress.lastWatched[lectureId] : null;
  const bookmarks = lectureId ? (progress.bookmarks[lectureId] || []) : [];
  const note = lectureId ? (progress.notes[lectureId] || '') : '';
  const rating = lectureId ? progress.ratings[lectureId] : null;

  const markWatched = useCallback(() => {
    if (lectureId) {
      updateProgress({ watchedLectures: { [lectureId]: true } });
    }
  }, [lectureId, updateProgress]);

  const setLastWatched = useCallback((timestamp) => {
    if (lectureId) {
      updateProgress({
        lastWatched: {
          [lectureId.split('/')[0]]: {
            lectureId,
            timestamp
          }
        }
      });
    }
  }, [lectureId, updateProgress]);

  const addBookmark = useCallback((time, label = '') => {
    if (lectureId) {
      const newBookmark = { time, label };
      const currentBookmarks = progress.bookmarks[lectureId] || [];
      updateProgress({
        bookmarks: {
          [lectureId]: [...currentBookmarks, newBookmark].sort((a, b) => a.time - b.time)
        }
      });
    }
  }, [lectureId, progress.bookmarks, updateProgress]);

  const removeBookmark = useCallback((index) => {
    if (lectureId) {
      const currentBookmarks = [...(progress.bookmarks[lectureId] || [])];
      currentBookmarks.splice(index, 1);
      updateProgress({ bookmarks: { [lectureId]: currentBookmarks } });
    }
  }, [lectureId, progress.bookmarks, updateProgress]);

  const updateNote = useCallback((text) => {
    if (lectureId) {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      saveTimeoutRef.current = setTimeout(() => {
        updateProgress({ notes: { [lectureId]: text } });
      }, 2000);
    }
  }, [lectureId, updateProgress]);

  const setRating = useCallback((r) => {
    if (lectureId) {
      updateProgress({ ratings: { [lectureId]: r } });
    }
  }, [lectureId, updateProgress]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return {
    watched,
    lastWatched,
    bookmarks,
    note,
    rating,
    markWatched,
    setLastWatched,
    addBookmark,
    removeBookmark,
    updateNote,
    setRating
  };
}
