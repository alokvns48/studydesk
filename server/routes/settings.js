import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

router.get('/', (req, res) => {
  const envPath = path.join(__dirname, '..', '..', '..', '.env');

  if (!fs.existsSync(envPath)) {
    return res.json({ COURSES_DIR: '', PORT: '3001' });
  }

  const content = fs.readFileSync(envPath, 'utf-8');
  const config = {};

  content.split('\n').forEach(line => {
    const [key, ...valueParts] = line.split('=');
    if (key && valueParts.length > 0) {
      config[key.trim()] = valueParts.join('=').trim();
    }
  });

  res.json(config);
});

router.post('/', (req, res) => {
  const { COURSES_DIR, PORT } = req.body;
  const envPath = path.join(__dirname, '..', '..', '..', '.env');

  const currentContent = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf-8') : '';
  const lines = currentContent.split('\n');
  const config = {};

  lines.forEach(line => {
    const [key, ...valueParts] = line.split('=');
    if (key) {
      config[key.trim()] = valueParts.join('=').trim();
    }
  });

  if (COURSES_DIR !== undefined) config.COURSES_DIR = COURSES_DIR;
  if (PORT !== undefined) config.PORT = PORT;

  const newContent = Object.entries(config)
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  try {
    fs.writeFileSync(envPath, newContent);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save settings' });
  }
});

export default router;
