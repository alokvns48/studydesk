import express from 'express';
import fs from 'fs';
import path from 'path';

const router = express.Router();

router.get('/:courseId/:filename', (req, res) => {
  const { courseId, filename } = req.params;
  const coursesDir = process.env.COURSES_DIR;

  if (!coursesDir || !fs.existsSync(coursesDir)) {
    return res.status(400).json({ error: 'COURSES_DIR not configured' });
  }

  try {
    const decodedCourseId = decodeURIComponent(courseId);
    const decodedFilename = decodeURIComponent(filename);

    // Search for the PDF in the course directory
    const coursePath = path.join(coursesDir, decodedCourseId);
    const pdfPath = findPDFPath(coursePath, decodedFilename);

    if (!pdfPath || !fs.existsSync(pdfPath)) {
      return res.status(404).json({ error: 'PDF file not found' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${path.basename(pdfPath)}"`);

    fs.createReadStream(pdfPath).pipe(res);
  } catch (error) {
    console.error('PDF error:', error);
    res.status(500).json({ error: 'Failed to serve PDF' });
  }
});

function findPDFPath(coursePath, filename) {
  const DPP_FOLDERS = ['DPP', 'dpp', 'PDF', 'pdf', 'Notes', 'notes', 'Resources'];

  for (const dppName of DPP_FOLDERS) {
    const dppPath = path.join(coursePath, dppName, filename);
    if (fs.existsSync(dppPath)) {
      return dppPath;
    }
  }

  // Also check root
  const rootPath = path.join(coursePath, filename);
  if (fs.existsSync(rootPath)) {
    return rootPath;
  }

  // Search recursively
  function searchRecursive(dir, targetName) {
    if (!fs.existsSync(dir)) return null;

    const items = fs.readdirSync(dir);
    for (const item of items) {
      const fullPath = path.join(dir, item);
      if (item === targetName) return fullPath;
      if (fs.statSync(fullPath).isDirectory()) {
        const found = searchRecursive(fullPath, targetName);
        if (found) return found;
      }
    }
    return null;
  }

  return searchRecursive(coursePath, filename);
}

export default router;
