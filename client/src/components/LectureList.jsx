import { useState } from 'react';
import { useApp } from '../context/AppContext';

function LectureList({ course }) {
  const { currentLecture, setCurrentLecture, progress } = useApp();

  const renderLecture = (lecture, index) => {
    const isActive = currentLecture?.id === lecture.id;
    const isWatched = progress.watchedLectures[lecture.id];

    return (
      <button
        key={lecture.id}
        onClick={() => setCurrentLecture(course, lecture)}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-all group ${
          isActive
            ? 'bg-accent-purple/20 border-l-2 border-accent-purple'
            : 'hover:bg-dark-hover'
        }`}
      >
        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs flex-shrink-0 ${
          isWatched
            ? 'bg-green-500/20 text-green-400'
            : 'bg-dark-border text-gray-400'
        }`}>
          {isWatched ? '✓' : index + 1}
        </span>
        <div className="flex-1 min-w-0 overflow-x-auto whitespace-nowrap scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          <span className={`text-sm ${isActive ? 'text-accent-purple' : ''}`}>{lecture.name}</span>
        </div>
        {lecture.hasDPP && (
          <span className="text-xs bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded flex-shrink-0">PDF</span>
        )}
      </button>
    );
  };

  return (
    <div className="space-y-1">
      {course.lectures.map((lecture, index) => renderLecture(lecture, index))}

      {course.sections.map(section => (
        <SectionItem key={section.id} section={section} renderLecture={renderLecture} />
      ))}
    </div>
  );
}

function SectionItem({ section, renderLecture }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="mt-1">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 px-3 py-2 hover:bg-dark-hover rounded-lg transition-colors"
      >
        <svg
          className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${expanded ? 'rotate-90' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <svg className="w-4 h-4 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
        </svg>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide truncate">
          {section.name}
        </span>
        <span className="text-xs text-gray-500 ml-auto flex-shrink-0">
          {section.lectures.length}
        </span>
      </button>
      {expanded && (
        <div className="ml-4 mt-1 space-y-1 border-l border-dark-border pl-2">
          {section.lectures.map((lecture, index) => renderLecture(lecture, index))}
        </div>
      )}
    </div>
  );
}

export default LectureList;