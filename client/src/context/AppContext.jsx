import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchCourses, fetchProgress, saveProgress } from '../utils/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [courses, setCourses] = useState([]);
  const [progress, setProgress] = useState({
    watchedLectures: {},
    lastWatched: {},
    bookmarks: {},
    notes: {},
    ratings: {}
  });
  const [currentCourse, setCurrentCourse] = useState(null);
  const [currentLecture, setCurrentLecture] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [coursesDir, setCoursesDir] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [rightPanelTab, setRightPanelTab] = useState('notes');
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [miniPlayer, setMiniPlayer] = useState(false);
  const [currentPdf, setCurrentPdf] = useState(null); // { id, name } of currently viewed PDF

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [coursesData, progressData] = await Promise.all([
        fetchCourses(),
        fetchProgress()
      ]);

      if (coursesData.error === 'COURSES_DIR not configured') {
        setCoursesDir(null);
      } else if (coursesData.error === 'COURSES_DIR does not exist') {
        setCoursesDir(coursesData.path || null);
        setError(`Courses directory not found. Please configure COURSES_DIR in Settings.`);
      } else {
        setCourses(coursesData.courses || []);
        setCoursesDir(coursesData.path || null);
      }

      setProgress(progressData);
      setError(null);
    } catch (err) {
      setError('Failed to connect to server. Make sure the server is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateProgress = useCallback(async (updates) => {
    try {
      await saveProgress(updates);
      setProgress(prev => {
        const newProgress = { ...prev };
        if (updates.watchedLectures) {
          newProgress.watchedLectures = { ...prev.watchedLectures, ...updates.watchedLectures };
        }
        if (updates.lastWatched) {
          newProgress.lastWatched = { ...prev.lastWatched, ...updates.lastWatched };
        }
        if (updates.bookmarks) {
          newProgress.bookmarks = { ...prev.bookmarks, ...updates.bookmarks };
        }
        if (updates.notes) {
          newProgress.notes = { ...prev.notes, ...updates.notes };
        }
        if (updates.ratings) {
          newProgress.ratings = { ...prev.ratings, ...updates.ratings };
        }
        return newProgress;
      });
    } catch (err) {
      console.error('Failed to update progress:', err);
    }
  }, []);

  const selectLecture = useCallback((course, lecture) => {
    setCurrentCourse(course);
    setCurrentLecture(lecture);
    setMiniPlayer(false);
  }, []);

  const getCourseProgress = useCallback((course) => {
    if (!course) return 0;
    const totalLectures = course.lectures.length + course.sections.reduce((acc, s) => acc + s.lectures.length, 0);
    if (totalLectures === 0) return 0;
    const watched = course.lectures.filter(l => progress.watchedLectures[l.id]).length +
                   course.sections.reduce((acc, s) => acc + s.lectures.filter(l => progress.watchedLectures[l.id]).length, 0);
    return Math.round((watched / totalLectures) * 100);
  }, [progress.watchedLectures]);

  const getNextLecture = useCallback(() => {
    if (!currentCourse || !currentLecture) return null;

    // Check root lectures
    const rootIndex = currentCourse.lectures.findIndex(l => l.id === currentLecture.id);
    if (rootIndex !== -1) {
      if (rootIndex < currentCourse.lectures.length - 1) {
        return currentCourse.lectures[rootIndex + 1];
      }
      // Check first lecture of first section
      if (currentCourse.sections.length > 0) {
        return currentCourse.sections[0].lectures[0];
      }
      return null;
    }

    // Check sections
    for (const section of currentCourse.sections) {
      const secIndex = section.lectures.findIndex(l => l.id === currentLecture.id);
      if (secIndex !== -1) {
        if (secIndex < section.lectures.length - 1) {
          return section.lectures[secIndex + 1];
        }
        // Check next section
        const secIdx = currentCourse.sections.indexOf(section);
        if (secIdx < currentCourse.sections.length - 1) {
          return currentCourse.sections[secIdx + 1].lectures[0];
        }
        // Check root lectures after sections
        const nextRootIndex = currentCourse.lectures.length > 0 ? 0 : null;
        if (nextRootIndex !== null) {
          return currentCourse.lectures[nextRootIndex];
        }
        return null;
      }
    }

    return null;
  }, [currentCourse, currentLecture]);

  const getPrevLecture = useCallback(() => {
    if (!currentCourse || !currentLecture) return null;

    // Check root lectures
    const rootIndex = currentCourse.lectures.findIndex(l => l.id === currentLecture.id);
    if (rootIndex > 0) {
      return currentCourse.lectures[rootIndex - 1];
    }
    if (rootIndex === 0 && currentCourse.sections.length > 0) {
      const lastSection = currentCourse.sections[currentCourse.sections.length - 1];
      return lastSection.lectures[lastSection.lectures.length - 1];
    }

    // Check sections
    for (let i = 0; i < currentCourse.sections.length; i++) {
      const section = currentCourse.sections[i];
      const secIndex = section.lectures.findIndex(l => l.id === currentLecture.id);
      if (secIndex !== -1) {
        if (secIndex > 0) {
          return section.lectures[secIndex - 1];
        }
        // First lecture of section, go to previous root lecture
        if (i === 0 && currentCourse.lectures.length > 0) {
          return currentCourse.lectures[currentCourse.lectures.length - 1];
        }
        // Previous section's last lecture
        if (i > 0) {
          return currentCourse.sections[i - 1].lectures[currentCourse.sections[i - 1].lectures.length - 1];
        }
      }
    }

    return null;
  }, [currentCourse, currentLecture]);

  const stats = {
    totalCourses: courses.length,
    totalLectures: courses.reduce((acc, c) => acc + c.lectures.length + c.sections.reduce((a, s) => a + s.lectures.length, 0), 0),
    watchedLectures: Object.keys(progress.watchedLectures).length,
  };

  return (
    <AppContext.Provider value={{
      courses,
      progress,
      currentCourse,
      currentLecture,
      setCurrentCourse,
      setCurrentLecture: selectLecture,
      loading,
      error,
      coursesDir,
      refreshData: loadData,
      updateProgress,
      getCourseProgress,
      getNextLecture,
      getPrevLecture,
      searchQuery,
      setSearchQuery,
      rightPanelTab,
      setRightPanelTab,
      rightPanelOpen,
      setRightPanelOpen,
      showSettings,
      setShowSettings,
      miniPlayer,
      setMiniPlayer,
      currentPdf,
      setCurrentPdf,
      stats
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
