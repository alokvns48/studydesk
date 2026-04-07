import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useProgress } from '../hooks/useProgress';

function BookmarkPanel() {
  const { currentLecture } = useApp();
  const { bookmarks, addBookmark, removeBookmark } = useProgress(currentLecture?.id);
  const [adding, setAdding] = useState(false);
  const [newLabel, setNewLabel] = useState('');

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAdd = () => {
    if (currentLecture) {
      // This would need the video element's current time
      // For now, we'll add with time 0 and the user can adjust
      addBookmark(0, newLabel || `Bookmark at ${new Date().toLocaleTimeString()}`);
      setNewLabel('');
      setAdding(false);
    }
  };

  if (!currentLecture) {
    return (
      <div className="p-4 text-center text-gray-400 text-sm">
        Select a lecture to view bookmarks
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-3 border-b border-dark-border flex items-center justify-between">
        <h3 className="font-medium text-sm">Bookmarks</h3>
        <button
          onClick={() => setAdding(true)}
          className="text-xs bg-accent-purple/20 text-accent-purple px-2 py-1 rounded hover:bg-accent-purple/30 transition-colors"
        >
          + Add
        </button>
      </div>

      {adding && (
        <div className="p-3 border-b border-dark-border bg-dark-bg/50 animate-fade-in">
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Bookmark label (optional)"
            className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-sm mb-2 focus:outline-none focus:border-accent-purple"
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={handleAdd}
              className="flex-1 bg-accent-purple text-white px-3 py-1.5 rounded text-sm hover:bg-accent-purple-dark transition-colors"
            >
              Add
            </button>
            <button
              onClick={() => { setAdding(false); setNewLabel(''); }}
              className="px-3 py-1.5 text-sm text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3">
        {bookmarks.length === 0 ? (
          <div className="text-center text-gray-500 text-sm py-8">
            No bookmarks yet
            <br />
            <span className="text-xs">Press B while watching to add</span>
          </div>
        ) : (
          <div className="space-y-2">
            {bookmarks.map((bookmark, index) => (
              <div
                key={index}
                className="flex items-center gap-2 p-2 bg-dark-bg rounded-lg hover:bg-dark-hover transition-colors group"
              >
                <span className="bg-accent-purple/20 text-accent-purple text-xs px-2 py-0.5 rounded font-mono">
                  {formatTime(bookmark.time)}
                </span>
                <span className="flex-1 text-sm truncate">{bookmark.label}</span>
                <button
                  onClick={() => removeBookmark(index)}
                  className="p-1 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default BookmarkPanel;
