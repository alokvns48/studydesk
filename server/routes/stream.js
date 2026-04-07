import express from 'express';
import fs from 'fs';
import path from 'path';

const router = express.Router();

router.get('/:courseId/:lectureId', (req, res) => {
  const { courseId, lectureId } = req.params;
  const coursesDir = process.env.COURSES_DIR;

  if (!coursesDir || !fs.existsSync(coursesDir)) {
    return res.status(400).json({ error: 'COURSES_DIR not configured' });
  }

  try {
    // Decode the IDs
    const decodedCourseId = decodeURIComponent(courseId);
    const decodedLectureId = decodeURIComponent(lectureId);

    // Find the actual file path
    const coursePath = path.join(coursesDir, decodedCourseId);
    const lecturePath = path.join(coursePath, decodedLectureId);

    if (!fs.existsSync(lecturePath)) {
      return res.status(404).json({ error: 'Video file not found', path: lecturePath });
    }

    const stat = fs.statSync(lecturePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = end - start + 1;

      const file = fs.createReadStream(lecturePath, { start, end });
      const ext = path.extname(lecturePath).toLowerCase();

      const contentTypes = {
        '.mp4': 'video/mp4',
        '.mkv': 'video/x-matroska',
        '.webm': 'video/webm',
        '.avi': 'video/x-msvideo',
        '.mov': 'video/quicktime'
      };

      const contentType = contentTypes[ext] || 'video/mp4';

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': contentType
      });

      file.pipe(res);
    } else {
      const ext = path.extname(lecturePath).toLowerCase();

      const contentTypes = {
        '.mp4': 'video/mp4',
        '.mkv': 'video/x-matroska',
        '.webm': 'video/webm',
        '.avi': 'video/x-msvideo',
        '.mov': 'video/quicktime'
      };

      const contentType = contentTypes[ext] || 'video/mp4';

      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes'
      });

      fs.createReadStream(lecturePath).pipe(res);
    }
  } catch (error) {
    console.error('Stream error:', error);
    res.status(500).json({ error: 'Failed to stream video' });
  }
});

export default router;
