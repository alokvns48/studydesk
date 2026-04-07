import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

const DPP_FOLDERS = ['DPP', 'dpp', 'PDF', 'pdf', 'Notes', 'notes', 'Resources'];
const VIDEO_EXTENSIONS = ['.mp4', '.mkv', '.webm', '.avi', '.mov'];

function encodeId(str) {
  return encodeURIComponent(str);
}

function decodeId(str) {
  return decodeURIComponent(str);
}

function getDPPFiles(coursePath) {
  const pdfs = [];

  for (const dppName of DPP_FOLDERS) {
    const dppPath = path.join(coursePath, dppName);
    if (fs.existsSync(dppPath) && fs.statSync(dppPath).isDirectory()) {
      const files = fs.readdirSync(dppPath);
      for (const file of files) {
        if (file.toLowerCase().endsWith('.pdf')) {
          pdfs.push({
            id: encodeId(file),
            name: file,
            path: path.join(dppPath, file)
          });
        }
      }
    }
  }

  return pdfs;
}

function scanCourse(courseName, basePath) {
  const coursePath = path.join(basePath, courseName);
  if (!fs.existsSync(coursePath) || !fs.statSync(coursePath).isDirectory()) {
    return null;
  }

  const courseId = encodeId(courseName);
  const items = fs.readdirSync(coursePath, { withFileTypes: true });
  const lectures = [];
  const sections = [];
  const allDPPs = getDPPFiles(coursePath);

  // Check for DPP folder at course root
  let rootDPPs = [];
  for (const dppName of DPP_FOLDERS) {
    const dppPath = path.join(coursePath, dppName);
    if (fs.existsSync(dppPath) && fs.statSync(dppPath).isDirectory()) {
      const files = fs.readdirSync(dppPath);
      for (const file of files) {
        if (file.toLowerCase().endsWith('.pdf')) {
          rootDPPs.push({
            id: encodeId(file),
            name: file,
            path: path.join(dppPath, file)
          });
        }
      }
    }
  }

  // Separate sections (subdirectories with videos) from lectures
  for (const item of items) {
    const itemPath = path.join(coursePath, item.name);

    if (item.isDirectory()) {
      // Check if this is a DPP folder
      const isDPPFolder = DPP_FOLDERS.includes(item.name);
      if (isDPPFolder) continue;

      // Check if it contains videos (section)
      const sectionItems = fs.readdirSync(itemPath);
      const hasVideos = sectionItems.some(f => {
        const ext = path.extname(f).toLowerCase();
        return VIDEO_EXTENSIONS.includes(ext);
      });

      if (hasVideos) {
        const sectionId = encodeId(item.name);
        const sectionLectures = [];

        for (const sectionItem of sectionItems) {
          const sectionItemPath = path.join(itemPath, sectionItem);
          const ext = path.extname(sectionItem).toLowerCase();

          if (fs.statSync(sectionItemPath).isFile() && VIDEO_EXTENSIONS.includes(ext)) {
            // Use relative path from course as the ID
            const relativePath = path.join(item.name, sectionItem);
            const lectureId = encodeId(relativePath);
            const dppMatch = allDPPs.find(dpp => {
              const dppIndex = extractIndex(dpp.name);
              const lecIndex = extractIndex(sectionItem);
              return dppIndex && lecIndex && dppIndex === lecIndex;
            });

            sectionLectures.push({
              id: lectureId,
              name: sectionItem.replace(ext, ''),
              filename: sectionItem,
              relativePath,
              path: sectionItemPath,
              duration: null,
              hasDPP: !!dppMatch,
              dppId: dppMatch?.id || null
            });
          }
        }

        sectionLectures.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

        if (sectionLectures.length > 0) {
          sections.push({
            id: sectionId,
            name: item.name,
            lectures: sectionLectures
          });
        }
      }
    } else {
      const ext = path.extname(item.name).toLowerCase();
      if (VIDEO_EXTENSIONS.includes(ext)) {
        // Use relative path from course as the ID
        const relativePath = item.name;
        const lectureId = encodeId(relativePath);
        const dppMatch = allDPPs.find(dpp => {
          const dppIndex = extractIndex(dpp.name);
          const lecIndex = extractIndex(item.name);
          return dppIndex && lecIndex && dppIndex === lecIndex;
        });

        lectures.push({
          id: lectureId,
          name: item.name.replace(ext, ''),
          filename: item.name,
          relativePath,
          path: itemPath,
          duration: null,
          hasDPP: !!dppMatch,
          dppId: dppMatch?.id || null
        });
      }
    }
  }

  lectures.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

  // Mark DPP for root lectures by index matching
  for (let i = 0; i < lectures.length; i++) {
    const lecIndex = extractIndex(lectures[i].name);
    if (lecIndex) {
      const dppMatch = allDPPs.find(dpp => {
        const dppIndex = extractIndex(dpp.name);
        return dppIndex === lecIndex;
      });
      if (dppMatch) {
        lectures[i].hasDPP = true;
        lectures[i].dppId = dppMatch.id;
      }
    }
  }

  return {
    id: courseId,
    name: courseName,
    path: coursePath,
    lectures,
    sections,
    pdfs: allDPPs,
    rootDPPs
  };
}

function extractIndex(name) {
  const match = name.match(/^(\d+)/);
  return match ? match[1] : null;
}

router.get('/', (req, res) => {
  const coursesDir = process.env.COURSES_DIR;

  if (!coursesDir) {
    return res.status(400).json({ error: 'COURSES_DIR not configured' });
  }

  if (!fs.existsSync(coursesDir)) {
    return res.status(404).json({ error: 'COURSES_DIR does not exist', path: coursesDir });
  }

  try {
    const items = fs.readdirSync(coursesDir, { withFileTypes: true });
    const courses = [];

    for (const item of items) {
      if (item.isDirectory()) {
        const course = scanCourse(item.name, coursesDir);
        if (course && (course.lectures.length > 0 || course.sections.length > 0)) {
          courses.push(course);
        }
      }
    }

    courses.sort((a, b) => a.name.localeCompare(b.name));

    res.json({ courses, path: coursesDir });
  } catch (error) {
    console.error('Error scanning courses:', error);
    res.status(500).json({ error: 'Failed to scan courses directory' });
  }
});

export default router;
