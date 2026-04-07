import { useApp } from '../context/AppContext';

function PDFViewer() {
  const { currentCourse, currentPdf, setCurrentPdf } = useApp();
  const pdfs = currentCourse?.pdfs || [];

  if (!currentCourse) {
    return (
      <div className="p-4 text-center text-gray-400 text-sm">
        Select a course to view DPPs
      </div>
    );
  }

  if (pdfs.length === 0) {
    return (
      <div className="p-4 text-center text-gray-400 text-sm">
        No PDF materials available for this course
      </div>
    );
  }

  const handleOpenPdf = (pdf) => {
    setCurrentPdf({ ...pdf, courseId: currentCourse.id });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-3 border-b border-dark-border">
        <h3 className="font-medium text-sm">Study Materials ({pdfs.length})</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <div className="space-y-2">
          {pdfs.map((pdf) => (
            <div
              key={pdf.id}
              className="bg-dark-bg rounded-lg overflow-hidden"
            >
              <button
                onClick={() => handleOpenPdf(pdf)}
                className="w-full flex items-center gap-3 p-3 hover:bg-dark-hover transition-colors text-left"
              >
                <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm-1 2l5 5h-5V4zM8.5 13h1v4h-1zm2.5 0h1.5c.83 0 1.5.67 1.5 1.5v1c0 .83-.67 1.5-1.5 1.5H11v-4zm2 2h.5c.28 0 .5.22.5.5v1c0 .28-.22.5-.5.5H12v-2zm4-2h1v4h-1v-4zm2 2h1c.83 0 1.5.67 1.5 1.5v1c0 .83-.67 1.5-1.5 1.5H16v-4z"/>
                  </svg>
                </div>
                <div className="flex-1 min-w-0 overflow-x-auto whitespace-nowrap scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                  <span className="text-sm text-white">{pdf.name}</span>
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}

export default PDFViewer;