import { useApp } from '../context/AppContext';
import NotesPanel from './NotesPanel';
import BookmarkPanel from './BookmarkPanel';
import PDFViewer from './PDFViewer';

function RightPanel() {
  const { rightPanelTab, setRightPanelTab, setRightPanelOpen } = useApp();

  const tabs = [
    { id: 'notes', label: 'Notes', icon: '📝' },
    { id: 'bookmarks', label: 'Bookmarks', icon: '🔖' },
    { id: 'dpp', label: 'DPP', icon: '📄' }
  ];

  return (
    <div className="w-80 bg-dark-surface border-l border-dark-border flex flex-col h-full">
      {/* Tabs */}
      <div className="flex border-b border-dark-border">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setRightPanelTab(tab.id)}
            className={`flex-1 px-4 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
              rightPanelTab === tab.id
                ? 'text-accent-purple border-b-2 border-accent-purple'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
        <button
          onClick={() => setRightPanelOpen(false)}
          className="px-3 hover:bg-dark-hover transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {rightPanelTab === 'notes' && <NotesPanel />}
        {rightPanelTab === 'bookmarks' && <BookmarkPanel />}
        {rightPanelTab === 'dpp' && <PDFViewer />}
      </div>
    </div>
  );
}

export default RightPanel;
