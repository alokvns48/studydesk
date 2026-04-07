import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

function PDFDisplay({ pdf }) {
  const { currentCourse } = useApp();
  const [pdfUrl, setPdfUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (pdf && currentCourse) {
      setLoading(true);
      const url = `/pdf/${encodeURIComponent(currentCourse.id)}/${encodeURIComponent(pdf.id)}`;
      setPdfUrl(url);
      setLoading(false);
    }
  }, [pdf, currentCourse]);

  if (!pdf) return null;

  return (
    <div className="w-full h-full flex flex-col bg-gray-100">
      {loading && (
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-2 border-accent-purple border-t-transparent rounded-full" />
        </div>
      )}
      {error && (
        <div className="flex-1 flex items-center justify-center">
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400">
            {error}
          </div>
        </div>
      )}
      {!loading && !error && pdfUrl && (
        <iframe
          src={pdfUrl}
          className="w-full h-full"
          title={pdf.name}
          onLoad={() => setLoading(false)}
        />
      )}
    </div>
  );
}

export default PDFDisplay;