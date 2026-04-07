const API_BASE = '/api';

export async function fetchCourses() {
  const res = await fetch(`${API_BASE}/courses`);
  if (!res.ok) throw new Error('Failed to fetch courses');
  return res.json();
}

export async function fetchProgress() {
  const res = await fetch(`${API_BASE}/progress`);
  if (!res.ok) throw new Error('Failed to fetch progress');
  return res.json();
}

export async function saveProgress(data) {
  const res = await fetch(`${API_BASE}/progress`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to save progress');
  return res.json();
}

export async function markWatched(lectureId) {
  const res = await fetch(`${API_BASE}/progress/mark-watched`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lectureId })
  });
  if (!res.ok) throw new Error('Failed to mark watched');
  return res.json();
}

export async function addBookmark(lectureId, bookmark) {
  const res = await fetch(`${API_BASE}/progress/bookmark`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lectureId, bookmark })
  });
  if (!res.ok) throw new Error('Failed to add bookmark');
  return res.json();
}

export async function deleteBookmark(lectureId, index) {
  const res = await fetch(`${API_BASE}/progress/bookmark/${lectureId}/${index}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Failed to delete bookmark');
  return res.json();
}

export async function saveNote(lectureId, note) {
  const res = await fetch(`${API_BASE}/progress/note`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lectureId, note })
  });
  if (!res.ok) throw new Error('Failed to save note');
  return res.json();
}

export async function saveRating(lectureId, rating) {
  const res = await fetch(`${API_BASE}/progress/rating`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lectureId, rating })
  });
  if (!res.ok) throw new Error('Failed to save rating');
  return res.json();
}

export async function searchCourses(query) {
  const res = await fetch(`${API_BASE}/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error('Search failed');
  return res.json();
}

export async function fetchSettings() {
  const res = await fetch(`${API_BASE}/settings`);
  if (!res.ok) throw new Error('Failed to fetch settings');
  return res.json();
}

export async function saveSettings(settings) {
  const res = await fetch(`${API_BASE}/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings)
  });
  if (!res.ok) throw new Error('Failed to save settings');
  return res.json();
}

export function getStreamUrl(courseId, lectureId) {
  return `/stream/${courseId}/${lectureId}`;
}

export function getPdfUrl(courseId, filename) {
  return `/pdf/${courseId}/${filename}`;
}
