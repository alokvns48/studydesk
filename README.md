# StudyDesk

A sleek, modern local course video player web application for organizing and watching video courses with DPP materials.

## Features

- **Folder-based Course Organization**: Automatically scans your courses directory and organizes videos by course and section
- **Video Playback**: Native HTML5 video player with custom controls, keyboard shortcuts, and playback speed control
- **Progress Tracking**: Automatically saves your watch progress, marks lectures as completed at 90%, and resumes where you left off
- **Notes & Bookmarks**: Take notes and create bookmarks for any lecture
- **DPP Materials**: View associated PDF study materials alongside videos
- **Search**: Global search across all courses and lectures
- **Auto-play Queue**: Countdown and auto-advance to the next lecture
- **Rating System**: Rate lectures after completing them
- **Mini Player**: Picture-in-picture mode for watching while browsing
- **Dark Mode**: Beautiful dark UI inspired by Notion and streaming apps

## Prerequisites

- Node.js 18+ installed
- A directory containing your video courses

## Installation

1. Clone or navigate to the project directory:
```bash
cd studydesk
```

2. Install dependencies:
```bash
npm install
```

3. Configure your courses directory:
```bash
# Edit the .env file
COURSES_DIR=/path/to/your/courses
PORT=3001
```

## Folder Structure Convention

Organize your courses directory like this:

```
/path/to/courses/
├── Course A - DSA Masterclass/
│   ├── 01 - Arrays and Strings.mp4
│   ├── 02 - Linked Lists.mp4
│   ├── 03 - Binary Trees.mp4
│   └── DPP/
│       ├── DPP 01 - Arrays.pdf
│       └── Notes - Arrays.pdf
├── Course B - System Design/
│   ├── 01 - Introduction.mkv
│   ├── 02 - Load Balancing.mp4
│   └── DPP/
│       └── HLD Notes.pdf
```

**Rules:**
- Every top-level folder = one course
- Supported video formats: mp4, mkv, webm, avi, mov
- Videos are sorted by filename
- DPP subfolders (DPP, Notes, Resources) contain PDF materials
- Nested subfolders become collapsible sections

## Running the App

Start both server and client in development mode:
```bash
npm run dev
```

The app will be available at `http://localhost:5173` with the API at `http://localhost:3001`.

For production:
```bash
npm run build
npm start
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Space | Play/Pause |
| ←/→ | Seek ±10 seconds |
| ↑/↓ | Volume ±10% |
| F | Fullscreen |
| M | Mute toggle |
| N | Next lecture |
| P | Previous lecture |
| B | Add bookmark |
| Shift+, | Speed down |
| Shift+. | Speed up |
| 1-9 | Jump to 10%-90% |
| ? | Show shortcuts |

## Tech Stack

- **Backend**: Node.js, Express
- **Frontend**: React, Vite
- **Styling**: Tailwind CSS
- **Persistence**: JSON files

## API Endpoints

- `GET /api/courses` - List all courses
- `GET /api/progress` - Get user progress
- `POST /api/progress` - Update progress
- `GET /api/search?q=` - Search courses/lectures
- `GET /stream/:courseId/:lectureId` - Stream video (supports range requests)
- `GET /pdf/:courseId/:filename` - Serve PDF files

## License

MIT
