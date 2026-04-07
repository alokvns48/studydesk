import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';
import fs from 'fs';

import coursesRouter from './routes/courses.js';
import streamRouter from './routes/stream.js';
import pdfRouter from './routes/pdf.js';
import progressRouter from './routes/progress.js';
import settingsRouter from './routes/settings.js';
import searchRouter from './routes/search.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize progress.json if it doesn't exist
const progressPath = join(__dirname, 'data', 'progress.json');
if (!fs.existsSync(join(__dirname, 'data'))) {
  fs.mkdirSync(join(__dirname, 'data'), { recursive: true });
}
if (!fs.existsSync(progressPath)) {
  fs.writeFileSync(progressPath, JSON.stringify({
    watchedLectures: {},
    lastWatched: {},
    bookmarks: {},
    notes: {},
    ratings: {}
  }, null, 2));
}

// Initialize .env if it doesn't exist
const envPath = join(__dirname, '..', '.env');
if (!fs.existsSync(envPath)) {
  const defaultEnv = 'COURSES_DIR=/Users/yourname/Videos/Courses\nPORT=3001\n';
  fs.writeFileSync(envPath, defaultEnv);
}

// API Routes
app.use('/api/courses', coursesRouter);
app.use('/stream', streamRouter);
app.use('/pdf', pdfRouter);
app.use('/api/progress', progressRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/search', searchRouter);

// Serve static files in production
app.use(express.static(join(__dirname, '..', 'client', 'dist')));

// Catch-all for SPA
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, '..', 'client', 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`StudyDesk server running on http://localhost:${PORT}`);
});
