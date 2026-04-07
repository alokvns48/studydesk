import { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext';

function PDFModal({ pdf, onClose }) {
  const { currentCourse } = useApp();
  const [pdfUrl, setPdfUrl] = useState(null);

  useEffect(() => {
    if (pdf && currentCourse) {
      const url = `/pdf/${encodeURIComponent(currentCourse.id)}/${encodeURIComponent(pdf.id)}`;
      setPdfUrl(url);
    }
  }, [pdf, currentCourse]);

  if (!pdf) return null;

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex flex-col animate-fade-in" onClick={onClose}>
      {/* Header */}
      <div className="bg-dark-surface border-b border-dark-border p-4 flex items-center justify-between" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-medium truncate">{pdf.name}</h2>
        <div className="flex items-center gap-2">
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 hover:bg-dark-hover rounded-lg transition-colors"
            title="Open in new tab"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
          <button onClick={onClose} className="p-2 hover:bg-dark-hover rounded-lg transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* PDF Viewer */}
      <div className="flex-1 bg-gray-200 overflow-hidden">
        <iframe
          src={pdfUrl}
          className="w-full h-full"
          title={pdf.name}
        />
      </div>
    </div>
  );
}

function ResizablePanels({ children }) {
  const [leftWidth, setLeftWidth] = useState(280);
  const [rightWidth, setRightWidth] = useState(320);
  const [isDraggingLeft, setIsDraggingLeft] = useState(false);
  const [isDraggingRight, setIsDraggingRight] = useState(false);
  const containerRef = useRef(null);

  const handleMouseMove = useCallback((e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();

    if (isDraggingLeft) {
      const newWidth = e.clientX - rect.left;
      setLeftWidth(Math.max(200, Math.min(450, newWidth)));
    }
    if (isDraggingRight) {
      const newWidth = rect.right - e.clientX;
      setRightWidth(Math.max(250, Math.min(500, newWidth)));
    }
  }, [isDraggingLeft, isDraggingRight]);

  const handleMouseUp = useCallback(() => {
    setIsDraggingLeft(false);
    setIsDraggingRight(false);
  }, []);

  useEffect(() => {
    if (isDraggingLeft || isDraggingRight) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDraggingLeft, isDraggingRight, handleMouseMove, handleMouseUp]);

  if (!Array.isArray(children) || children.length !== 3) {
    return <div className="flex h-full">{children}</div>;
  }

  return (
    <div ref={containerRef} className="flex h-full overflow-hidden">
      {/* Left Panel */}
      <div style={{ width: leftWidth, minWidth: leftWidth }} className="flex-shrink-0">
        {children[0]}
      </div>

      {/* Left Resize Handle */}
      <div
        className={`w-1 cursor-col-resize hover:bg-accent-purple/50 transition-colors flex-shrink-0 ${isDraggingLeft ? 'bg-accent-purple' : ''}`}
        onMouseDown={() => setIsDraggingLeft(true)}
      />

      {/* Center Panel */}
      <div className="flex-1 min-w-0 overflow-hidden">
        {children[1]}
      </div>

      {/* Right Resize Handle */}
      <div
        className={`w-1 cursor-col-resize hover:bg-accent-purple/50 transition-colors flex-shrink-0 ${isDraggingRight ? 'bg-accent-purple' : ''}`}
        onMouseDown={() => setIsDraggingRight(true)}
      />

      {/* Right Panel */}
      <div style={{ width: rightWidth, minWidth: rightWidth }} className="flex-shrink-0">
        {children[2]}
      </div>
    </div>
  );
}

export { PDFModal, ResizablePanels };
