import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();
const progressPath = path.join(__dirname, '..', 'data', 'progress.json');

function readProgress() {
  try {
    if (!fs.existsSync(progressPath)) {
      return {
        watchedLectures: {},
        lastWatched: {},
        bookmarks: {},
        notes: {},
        ratings: {}
      };
    }
    const data = fs.readFileSync(progressPath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading progress:', error);
    return {
      watchedLectures: {},
      lastWatched: {},
      bookmarks: {},
      notes: {},
      ratings: {}
    };
  }
}

function writeProgress(data) {
  try {
    fs.writeFileSync(progressPath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing progress:', error);
    return false;
  }
}

router.get('/', (req, res) => {
  const progress = readProgress();
  res.json(progress);
});

router.post('/', (req, res) => {
  const updates = req.body;
  const progress = readProgress();

  // Merge updates
  if (updates.watchedLectures) {
    progress.watchedLectures = { ...progress.watchedLectures, ...updates.watchedLectures };
  }
  if (updates.lastWatched) {
    for (const [courseId, data] of Object.entries(updates.lastWatched)) {
      progress.lastWatched[courseId] = data;
    }
  }
  if (updates.bookmarks) {
    for (const [lectureId, bookmarks] of Object.entries(updates.bookmarks)) {
      progress.bookmarks[lectureId] = bookmarks;
    }
  }
  if (updates.notes) {
    for (const [lectureId, note] of Object.entries(updates.notes)) {
      progress.notes[lectureId] = note;
    }
  }
  if (updates.ratings) {
    progress.ratings = { ...progress.ratings, ...updates.ratings };
  }

  if (writeProgress(progress)) {
    res.json({ success: true });
  } else {
    res.status(500).json({ error: 'Failed to save progress' });
  }
});

router.post('/mark-watched', (req, res) => {
  const { lectureId } = req.body;
  const progress = readProgress();
  progress.watchedLectures[lectureId] = true;

  if (writeProgress(progress)) {
    res.json({ success: true });
  } else {
    res.status(500).json({ error: 'Failed to mark lecture as watched' });
  }
});

router.post('/bookmark', (req, res) => {
  const { lectureId, bookmark } = req.body;
  const progress = readProgress();

  if (!progress.bookmarks[lectureId]) {
    progress.bookmarks[lectureId] = [];
  }
  progress.bookmarks[lectureId].push(bookmark);

  if (writeProgress(progress)) {
    res.json({ success: true, bookmarks: progress.bookmarks[lectureId] });
  } else {
    res.status(500).json({ error: 'Failed to add bookmark' });
  }
});

router.delete('/bookmark/:lectureId/:index', (req, res) => {
  const { lectureId, index } = req.params;
  const progress = readProgress();

  if (progress.bookmarks[lectureId]) {
    progress.bookmarks[lectureId].splice(parseInt(index), 1);
  }

  if (writeProgress(progress)) {
    res.json({ success: true });
  } else {
    res.status(500).json({ error: 'Failed to delete bookmark' });
  }
});

router.post('/note', (req, res) => {
  const { lectureId, note } = req.body;
  const progress = readProgress();
  progress.notes[lectureId] = note;

  if (writeProgress(progress)) {
    res.json({ success: true });
  } else {
    res.status(500).json({ error: 'Failed to save note' });
  }
});

router.post('/rating', (req, res) => {
  const { lectureId, rating } = req.body;
  const progress = readProgress();
  progress.ratings[lectureId] = rating;

  if (writeProgress(progress)) {
    res.json({ success: true });
  } else {
    res.status(500).json({ error: 'Failed to save rating' });
  }
});

export default router;
