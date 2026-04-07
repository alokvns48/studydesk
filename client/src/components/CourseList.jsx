import { useState } from 'react';
import { useApp } from '../context/AppContext';
import LectureList from './LectureList';
import ProgressRing from './ProgressRing';

function CourseList() {
  const { courses, loading, error, getCourseProgress, currentCourse, setCurrentLecture, progress } = useApp();

  if (loading) {
    return (
      <div className="p-4 space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="animate-pulse">
            <div className="h-16 bg-dark-bg rounded-lg" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400 text-sm">
          <p className="font-medium mb-1">Error</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="p-4 text-center text-gray-400">
        <div className="text-4xl mb-3">📂</div>
        <p className="text-sm">No courses found</p>
        <p className="text-xs mt-1">Configure COURSES_DIR in Settings</p>
      </div>
    );
  }

  return (
    <div className="p-2">
      {courses.map(course => (
        <CourseItem
          key={course.id}
          course={course}
          progress={getCourseProgress(course)}
          isExpanded={currentCourse?.id === course.id}
          lastWatched={progress.lastWatched[course.id]}
        />
      ))}
    </div>
  );
}

function CourseItem({ course, progress, isExpanded, lastWatched }) {
  const { setCurrentLecture } = useApp();
  const [expanded, setExpanded] = useState(isExpanded);

  const totalLectures = course.lectures.length + course.sections.reduce((acc, s) => acc + s.lectures.length, 0);
  const watchedCount = course.lectures.filter(l => l.watched).length;

  const handlePlayLast = () => {
    if (lastWatched) {
      const lecture = course.lectures.find(l => l.id === lastWatched.lectureId) ||
                     course.sections.flatMap(s => s.lectures).find(l => l.id === lastWatched.lectureId);
      if (lecture) {
        setCurrentLecture(course, lecture);
      }
    }
  };

  return (
    <div className="mb-2">
      <div
        className={`p-3 rounded-lg cursor-pointer transition-all ${
          isExpanded ? 'bg-accent-purple/10 border-l-2 border-accent-purple' : 'bg-dark-bg hover:bg-dark-hover'
        }`}
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <ProgressRing progress={progress} size={36} strokeWidth={3} />
          <div className="flex-1 min-w-0" style={{ minWidth: 0 }}>
            <h3 className="font-medium text-sm truncate" title={course.name}>
              {course.name}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-gray-400">{totalLectures} lectures</span>
              {lastWatched && (
                <button
                  onClick={(e) => { e.stopPropagation(); handlePlayLast(); }}
                  className="text-xs bg-accent-purple/20 text-accent-purple px-2 py-0.5 rounded-full hover:bg-accent-purple/30 transition-colors"
                >
                  Continue
                </button>
              )}
            </div>
          </div>
          <svg
            className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {expanded && (
        <div className="mt-1 ml-2 animate-fade-in">
          <LectureList course={course} />
        </div>
      )}
    </div>
  );
}

export default CourseList;
