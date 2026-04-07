import { useState } from 'react';
import { useApp } from '../context/AppContext';
import CourseList from './CourseList';
import SearchBar from './SearchBar';
import ProgressRing from './ProgressRing';

function Sidebar() {
  const { stats, setShowSettings } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  if (collapsed) {
    return (
      <div className="w-14 bg-dark-surface border-r border-dark-border flex flex-col items-center py-4">
        <button
          onClick={() => setCollapsed(false)}
          className="p-2 hover:bg-dark-hover rounded-lg transition-colors"
          title="Expand sidebar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div className="w-72 h-full bg-dark-surface border-r border-dark-border flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-dark-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">📚</span>
          <h1 className="font-semibold text-lg">StudyDesk</h1>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 hover:bg-dark-hover rounded-lg transition-colors"
            title="Settings"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
          <button
            onClick={() => setCollapsed(true)}
            className="p-2 hover:bg-dark-hover rounded-lg transition-colors"
            title="Collapse sidebar"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="p-3">
        <SearchBar />
      </div>

      {/* Course List */}
      <div className="flex-1 overflow-y-auto">
        <CourseList />
      </div>

      {/* Stats Footer */}
      <div className="p-3 border-t border-dark-border">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-dark-bg rounded-lg p-2">
            <div className="text-lg font-semibold text-accent-purple">{stats.totalCourses}</div>
            <div className="text-xs text-gray-400">Courses</div>
          </div>
          <div className="bg-dark-bg rounded-lg p-2">
            <div className="text-lg font-semibold text-accent-purple">{stats.watchedLectures}</div>
            <div className="text-xs text-gray-400">Watched</div>
          </div>
          <div className="bg-dark-bg rounded-lg p-2">
            <div className="text-lg font-semibold text-accent-purple">{stats.totalLectures}</div>
            <div className="text-xs text-gray-400">Total</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
