import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { fetchSettings, saveSettings } from '../utils/api';

function SettingsModal({ onClose }) {
  const { refreshData, setShowSettings } = useApp();
  const [coursesDir, setCoursesDir] = useState('');
  const [port, setPort] = useState('3001');
  const [defaultSpeed, setDefaultSpeed] = useState(() => {
    return localStorage.getItem('playbackSpeed') || '1';
  });
  const [autoNext, setAutoNext] = useState(() => {
    return localStorage.getItem('autoNext') !== 'false';
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const settings = await fetchSettings();
      setCoursesDir(settings.COURSES_DIR || '');
      setPort(settings.PORT || '3001');
    } catch (err) {
      setError('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      await saveSettings({ COURSES_DIR: coursesDir, PORT: port });
      localStorage.setItem('playbackSpeed', defaultSpeed);
      localStorage.setItem('autoNext', autoNext.toString());
      await refreshData();
      onClose();
      window.location.reload();
    } catch (err) {
      setError('Failed to save settings. Make sure the server is running.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-dark-surface border border-dark-border rounded-xl w-full max-w-md animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-dark-border">
          <h2 className="text-lg font-semibold">Settings</h2>
          <button onClick={onClose} className="p-1 hover:bg-dark-hover rounded transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin w-8 h-8 border-2 border-accent-purple border-t-transparent rounded-full mx-auto" />
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">Courses Directory</label>
              <input
                type="text"
                value={coursesDir}
                onChange={e => setCoursesDir(e.target.value)}
                placeholder="/Users/yourname/Videos/Courses"
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent-purple transition-colors"
              />
              <p className="text-xs text-gray-500 mt-1">
                Full path to your courses folder
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Server Port</label>
              <input
                type="text"
                value={port}
                onChange={e => setPort(e.target.value)}
                placeholder="3001"
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent-purple transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Default Playback Speed</label>
              <select
                value={defaultSpeed}
                onChange={e => setDefaultSpeed(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent-purple transition-colors"
              >
                {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3].map(speed => (
                  <option key={speed} value={speed}>{speed}x</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-medium">Auto-play next lecture</label>
                <p className="text-xs text-gray-500">Automatically advance after 5 seconds</p>
              </div>
              <button
                onClick={() => setAutoNext(!autoNext)}
                className={`w-12 h-6 rounded-full transition-colors ${
                  autoNext ? 'bg-accent-purple' : 'bg-dark-border'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                  autoNext ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>
          </div>
        )}

        <div className="p-4 border-t border-dark-border flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 text-sm bg-accent-purple text-white rounded-lg hover:bg-accent-purple-dark transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default SettingsModal;
