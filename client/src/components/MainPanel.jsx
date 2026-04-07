import { useApp } from '../context/AppContext';
import VideoPlayer from './VideoPlayer';
import HomeScreen from './HomeScreen';
import PDFDisplay from './PDFDisplay';

function MainPanel() {
  const { currentLecture, currentPdf, setCurrentPdf, setRightPanelOpen, rightPanelOpen, miniPlayer, setMiniPlayer } = useApp();

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="bg-dark-surface border-b border-dark-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          {currentPdf ? (
            <div className="min-w-0 flex-1 flex items-center gap-2">
              <button
                onClick={() => setCurrentPdf(null)}
                className="p-1.5 hover:bg-dark-hover rounded transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="min-w-0 flex-1">
                <h2 className="font-medium truncate text-sm">{currentPdf.name}</h2>
                <p className="text-xs text-gray-400">PDF Viewer</p>
              </div>
            </div>
          ) : currentLecture ? (
            <div className="min-w-0 flex-1">
              <h2 className="font-medium truncate">{currentLecture.name}</h2>
              <p className="text-xs text-gray-400 truncate">{currentLecture.courseName}</p>
            </div>
          ) : (
            <h2 className="font-medium">StudyDesk</h2>
          )}
        </div>

        {(currentLecture || currentPdf) && (
          <div className="flex items-center gap-2">
            {!rightPanelOpen && (
              <button
                onClick={() => setRightPanelOpen(true)}
                className="p-2 hover:bg-dark-hover rounded-lg transition-colors"
                title="Show panel"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            )}
            {!currentPdf && currentLecture && (
              <button
                onClick={() => setMiniPlayer(!miniPlayer)}
                className="p-2 hover:bg-dark-hover rounded-lg transition-colors"
                title={miniPlayer ? "Exit mini player" : "Mini player"}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
              </button>
            )}
            {currentPdf && (
              <a
                href={`/pdf/${encodeURIComponent(currentPdf.courseId)}/${encodeURIComponent(currentPdf.id)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 hover:bg-dark-hover rounded-lg transition-colors"
                title="Open in new tab"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            )}
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {currentPdf ? (
          <PDFDisplay pdf={currentPdf} />
        ) : currentLecture ? (
          miniPlayer ? (
            <MiniPlayer />
          ) : (
            <VideoPlayer />
          )
        ) : (
          <HomeScreen />
        )}
      </div>
    </div>
  );
}

function MiniPlayer() {
  const { currentLecture, setMiniPlayer } = useApp();

  return (
    <div className="fixed bottom-4 right-4 w-80 bg-dark-surface border border-dark-border rounded-xl shadow-2xl z-50 animate-slide-in">
      <div className="relative aspect-video bg-black rounded-t-xl overflow-hidden">
        <VideoPlayer />
      </div>
      <div className="p-2 flex items-center justify-between">
        <span className="text-sm truncate flex-1">{currentLecture?.name}</span>
        <button
          onClick={() => setMiniPlayer(false)}
          className="p-1 hover:bg-dark-hover rounded transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default MainPanel;