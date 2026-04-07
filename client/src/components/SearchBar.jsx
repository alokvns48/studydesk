import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { searchCourses } from '../utils/api';

function SearchBar() {
  const { setCurrentLecture, courses } = useApp();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const searchTimeout = setTimeout(async () => {
      if (query.trim().length >= 2) {
        try {
          const data = await searchCourses(query);
          setResults(data.results || []);
          setShowDropdown(true);
        } catch (err) {
          console.error('Search error:', err);
          setResults([]);
        }
      } else {
        setResults([]);
        setShowDropdown(false);
      }
    }, 150);

    return () => clearTimeout(searchTimeout);
  }, [query]);

  const handleSelect = (result) => {
    if (result.type === 'course') {
      const course = courses.find(c => c.id === result.id);
      if (course && course.lectures.length > 0) {
        setCurrentLecture(course, course.lectures[0]);
      }
    } else if (result.type === 'lecture') {
      const course = courses.find(c => c.id === result.courseId);
      if (course) {
        const lecture = course.lectures.find(l => l.id === result.id) ||
                       course.sections.flatMap(s => s.lectures).find(l => l.id === result.id);
        if (lecture) {
          setCurrentLecture(course, lecture);
        }
      }
    }
    setQuery('');
    setShowDropdown(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setShowDropdown(true)}
          placeholder="Search courses & lectures..."
          className="w-full pl-10 pr-4 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm focus:outline-none focus:border-accent-purple transition-colors"
        />
        {query && (
          <button
            onClick={() => { setQuery(''); setResults([]); setShowDropdown(false); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {showDropdown && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-dark-surface border border-dark-border rounded-lg shadow-xl z-50 max-h-80 overflow-y-auto animate-fade-in">
          {results.map((result, idx) => (
            <button
              key={idx}
              onClick={() => handleSelect(result)}
              className="w-full px-4 py-3 text-left hover:bg-dark-hover flex items-center gap-3 transition-colors"
            >
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                result.type === 'course' ? 'bg-accent-purple/20 text-accent-purple' : 'bg-gray-700 text-gray-300'
              }`}>
                {result.type === 'course' ? '📁' : '🎬'}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{result.name}</div>
                {result.type === 'lecture' && (
                  <div className="text-xs text-gray-400 truncate">{result.courseName}</div>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
