import express from 'express';
import fs from 'fs';
import path from 'path';

const router = express.Router();

router.get('/', (req, res) => {
  const { q } = req.query;
  const coursesDir = process.env.COURSES_DIR;

  if (!q || !coursesDir || !fs.existsSync(coursesDir)) {
    return res.json({ results: [] });
  }

  const query = q.toLowerCase();
  const results = [];

  try {
    const items = fs.readdirSync(coursesDir, { withFileTypes: true });

    for (const item of items) {
      if (!item.isDirectory()) continue;

      const courseName = item.name;
      const courseId = encodeURIComponent(courseName);
      const coursePath = path.join(coursesDir, courseName);

      // Check if course name matches
      if (courseName.toLowerCase().includes(query)) {
        results.push({
          type: 'course',
          id: courseId,
          name: courseName
        });
      }

      // Search lectures
      const courseItems = fs.readdirSync(coursePath, { withFileTypes: true });

      for (const courseItem of courseItems) {
        const itemPath = path.join(coursePath, courseItem.name);

        if (courseItem.isDirectory()) {
          // Search in sections
          const sectionItems = fs.readdirSync(itemPath);
          for (const sectionItem of sectionItems) {
            if (sectionItem.toLowerCase().includes(query)) {
              const lectureId = encodeURIComponent(sectionItem);
              results.push({
                type: 'lecture',
                courseId,
                courseName,
                sectionName: courseItem.name,
                id: lectureId,
                name: sectionItem.replace(/\.[^.]+$/, '')
              });
            }
          }
        } else {
          // Root level lectures
          if (courseItem.name.toLowerCase().includes(query)) {
            const lectureId = encodeURIComponent(courseItem.name);
            results.push({
              type: 'lecture',
              courseId,
              courseName,
              id: lectureId,
              name: courseItem.name.replace(/\.[^.]+$/, '')
            });
          }
        }
      }
    }

    res.json({ results });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

export default router;
