import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useProgress } from '../hooks/useProgress';

function NotesPanel() {
  const { currentLecture } = useApp();
  const { note, updateNote } = useProgress(currentLecture?.id);
  const [localNote, setLocalNote] = useState(note);
  const [saved, setSaved] = useState(false);
  const saveTimeoutRef = useRef(null);

  useEffect(() => {
    setLocalNote(note);
    setSaved(false);
  }, [currentLecture?.id, note]);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setLocalNote(newValue);
    setSaved(false);

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      updateNote(newValue);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }, 2000);
  };

  const handleBlur = () => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    if (localNote !== note) {
      updateNote(localNote);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  if (!currentLecture) {
    return (
      <div className="p-4 text-center text-gray-400 text-sm">
        Select a lecture to take notes
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-3 border-b border-dark-border flex items-center justify-between">
        <h3 className="font-medium text-sm">Notes</h3>
        <span className={`text-xs text-green-400 transition-opacity ${saved ? 'opacity-100' : 'opacity-0'}`}>
          Saved ✓
        </span>
      </div>
      <div className="flex-1 p-3">
        <textarea
          value={localNote}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Write your notes here... (Markdown supported)"
          className="w-full h-full bg-dark-bg border border-dark-border rounded-lg p-3 text-sm resize-none focus:outline-none focus:border-accent-purple transition-colors"
        />
      </div>
    </div>
  );
}

export default NotesPanel;
