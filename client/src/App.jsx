import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import MainPanel from './components/MainPanel';
import RightPanel from './components/RightPanel';
import SettingsModal from './components/SettingsModal';
import { PDFModal } from './components/Panels';

function AppContent() {
  const { showSettings, setShowSettings, rightPanelOpen } = useApp();
  const [fullscreenPdf, setFullscreenPdf] = useState(null);

  return (
    <div className="flex h-screen bg-dark-bg overflow-hidden">
      {/* Left Sidebar */}
      <div className="flex-shrink-0">
        <Sidebar />
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0 overflow-hidden">
        <MainPanel />
      </div>

      {/* Right Panel */}
      {rightPanelOpen && (
        <div className="flex-shrink-0">
          <RightPanel />
        </div>
      )}

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
      {fullscreenPdf && <PDFModal pdf={fullscreenPdf} onClose={() => setFullscreenPdf(null)} />}
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;