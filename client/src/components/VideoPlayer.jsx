import { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { useProgress } from '../hooks/useProgress';
import { useKeyboardShortcuts, SHORTCUTS } from '../hooks/useKeyboardShortcuts';
import { getStreamUrl } from '../utils/api';

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3];

function VideoPlayer() {
  const { currentCourse, currentLecture, getNextLecture, getPrevLecture, setCurrentLecture, setMiniPlayer } = useApp();
  const { watched, lastWatched, markWatched, setLastWatched, addBookmark, rating, setRating } = useProgress(currentLecture?.id);

  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const progressRef = useRef(null);
  const saveIntervalRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem('volume');
    return saved ? parseFloat(saved) : 1;
  });
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(() => {
    const saved = localStorage.getItem('playbackSpeed');
    return saved ? parseFloat(saved) : 1;
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showResumeToast, setShowResumeToast] = useState(false);
  const [resumeTime, setResumeTime] = useState(0);
  const [showCompletedToast, setShowCompletedToast] = useState(false);
  const [showNextCountdown, setShowNextCountdown] = useState(false);
  const [nextCountdown, setNextCountdown] = useState(5);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [buffered, setBuffered] = useState(0);

  const nextLecture = getNextLecture();
  const prevLecture = getPrevLecture();

  // Video source
  const videoSrc = currentLecture ? getStreamUrl(currentCourse.id, currentLecture.id) : null;

  // Hide controls after inactivity
  useEffect(() => {
    let timeout;
    const handleMouseMove = () => {
      setShowControls(true);
      clearTimeout(timeout);
      if (isPlaying) {
        timeout = setTimeout(() => setShowControls(false), 3000);
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', handleMouseMove);
      return () => container.removeEventListener('mousemove', handleMouseMove);
    }
  }, [isPlaying]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onPlayPause: () => togglePlay(),
    onSeekBackward: () => seek(-10),
    onSeekForward: () => seek(10),
    onVolumeUp: () => changeVolume(0.1),
    onVolumeDown: () => changeVolume(-0.1),
    onFullscreen: () => toggleFullscreen(),
    onMute: () => toggleMute(),
    onNext: nextLecture ? () => setCurrentLecture(currentCourse, nextLecture) : null,
    onPrev: prevLecture ? () => setCurrentLecture(currentCourse, prevLecture) : null,
    onBookmark: () => handleAddBookmark(),
    onSpeedUp: () => cycleSpeed(1),
    onSpeedDown: () => cycleSpeed(-1),
    onJump: (percent) => jumpToPercent(percent),
    onHelp: () => setShowHelp(!showHelp),
    enabled: !!currentLecture
  });

  // Save progress every 10 seconds
  useEffect(() => {
    if (currentLecture && videoRef.current) {
      saveIntervalRef.current = setInterval(() => {
        if (videoRef.current && videoRef.current.currentTime) {
          setLastWatched(Math.floor(videoRef.current.currentTime));
        }
      }, 10000);

      return () => clearInterval(saveIntervalRef.current);
    }
  }, [currentLecture, setLastWatched]);

  // Resume from last position
  useEffect(() => {
    if (videoRef.current && lastWatched && lastWatched.timestamp > 10) {
      setResumeTime(lastWatched.timestamp);
      setShowResumeToast(true);
    }
  }, [currentLecture?.id]);

  // Auto-advance countdown
  useEffect(() => {
    if (showNextCountdown && nextCountdown > 0) {
      const timer = setTimeout(() => setNextCountdown(nextCountdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (showNextCountdown && nextCountdown === 0 && nextLecture) {
      setCurrentLecture(currentCourse, nextLecture);
      setShowNextCountdown(false);
    }
  }, [showNextCountdown, nextCountdown, nextLecture, currentCourse, setCurrentLecture]);

  const togglePlay = useCallback(() => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  }, []);

  const seek = useCallback((seconds) => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(0, Math.min(videoRef.current.currentTime + seconds, duration));
    }
  }, [duration]);

  const jumpToPercent = useCallback((percent) => {
    if (videoRef.current) {
      videoRef.current.currentTime = (percent / 100) * duration;
    }
  }, [duration]);

  const changeVolume = useCallback((delta) => {
    const newVolume = Math.max(0, Math.min(1, volume + delta));
    setVolume(newVolume);
    localStorage.setItem('volume', newVolume.toString());
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
    }
  }, [volume]);

  const toggleMute = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(!isMuted);
    }
  }, [isMuted]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  const cycleSpeed = useCallback((direction) => {
    const currentIndex = SPEEDS.indexOf(playbackSpeed);
    const newIndex = Math.max(0, Math.min(SPEEDS.length - 1, currentIndex + direction));
    const newSpeed = SPEEDS[newIndex];
    setPlaybackSpeed(newSpeed);
    localStorage.setItem('playbackSpeed', newSpeed.toString());
    if (videoRef.current) {
      videoRef.current.playbackRate = newSpeed;
    }
  }, [playbackSpeed]);

  const handleAddBookmark = useCallback(() => {
    if (videoRef.current && currentLecture) {
      const time = Math.floor(videoRef.current.currentTime);
      addBookmark(time, `Bookmark at ${formatTime(time)}`);
    }
  }, [currentLecture, addBookmark]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);

      // Update buffered
      if (videoRef.current.buffered.length > 0) {
        setBuffered((videoRef.current.buffered.end(0) / duration) * 100);
      }

      // Mark as watched at 90%
      if (!watched && videoRef.current.currentTime / duration >= 0.9) {
        markWatched();
        setShowCompletedToast(true);
        setTimeout(() => setShowCompletedToast(false), 3000);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      videoRef.current.playbackRate = playbackSpeed;
      videoRef.current.volume = volume;
    }
  };

  const handleProgressClick = (e) => {
    const rect = progressRef.current.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    if (videoRef.current) {
      videoRef.current.currentTime = percent * duration;
    }
  };

  const handleResume = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = resumeTime;
    }
    setShowResumeToast(false);
  };

  const handleVideoEnded = () => {
    if (!watched) {
      markWatched();
    }
    if (nextLecture) {
      setShowNextCountdown(true);
      setNextCountdown(5);
    }
  };

  const cancelAutoNext = () => {
    setShowNextCountdown(false);
    setNextCountdown(5);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const requestPiP = async () => {
    if (videoRef.current && document.pictureInPictureEnabled) {
      try {
        await videoRef.current.requestPictureInPicture();
        setMiniPlayer(true);
      } catch (err) {
        console.error('PiP error:', err);
      }
    }
  };

  if (!currentLecture) return null;

  return (
    <div ref={containerRef} className="relative w-full h-full bg-black flex flex-col">
      {/* Video Element */}
      <div className="relative flex-1 flex items-center justify-center">
        <video
          ref={videoRef}
          src={videoSrc}
          className="w-full h-full object-contain"
          onClick={togglePlay}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleVideoEnded}
        />

        {/* Resume Toast */}
        {showResumeToast && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-dark-surface border border-accent-purple/50 rounded-lg p-3 flex items-center gap-3 toast z-50">
            <span className="text-sm">Resume from {formatTime(resumeTime)}?</span>
            <button
              onClick={handleResume}
              className="bg-accent-purple text-white px-3 py-1 rounded text-sm hover:bg-accent-purple-dark transition-colors"
            >
              Resume
            </button>
            <button
              onClick={() => setShowResumeToast(false)}
              className="text-gray-400 hover:text-white px-2 py-1 text-sm"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Completed Toast */}
        {showCompletedToast && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-green-500/90 text-white px-4 py-2 rounded-lg toast z-50">
            Lecture completed ✓
          </div>
        )}

        {/* Auto-next Countdown */}
        {showNextCountdown && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50">
            <div className="text-center">
              <p className="text-gray-400 mb-2">Up next in {nextCountdown}s</p>
              <p className="text-xl font-medium mb-4">{nextLecture?.name}</p>
              <button
                onClick={cancelAutoNext}
                className="bg-dark-surface border border-dark-border px-4 py-2 rounded-lg hover:bg-dark-hover transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Help Overlay */}
        {showHelp && (
          <div className="absolute inset-0 bg-black/90 flex items-center justify-center z-50" onClick={() => setShowHelp(false)}>
            <div className="bg-dark-surface border border-dark-border rounded-xl p-6 max-w-md w-full mx-4" onClick={e => e.stopPropagation()}>
              <h3 className="text-lg font-semibold mb-4">Keyboard Shortcuts</h3>
              <div className="space-y-2">
                {SHORTCUTS.map((s, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-gray-400">{s.action}</span>
                    <kbd className="bg-dark-bg px-2 py-0.5 rounded text-xs">{s.key}</kbd>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Center Play Button */}
        {!isPlaying && (
          <button
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/30"
          >
            <div className="w-20 h-20 rounded-full bg-accent-purple/90 flex items-center justify-center hover:bg-accent-purple transition-colors">
              <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </button>
        )}

        {/* Controls */}
        <div className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 transition-opacity ${showControls ? 'opacity-100' : 'opacity-0'}`}>
          {/* Progress Bar */}
          <div
            ref={progressRef}
            className="relative h-1 bg-gray-600 rounded-full mb-3 cursor-pointer group"
            onClick={handleProgressClick}
          >
            {/* Buffered */}
            <div
              className="absolute top-0 left-0 h-full bg-gray-500 rounded-full"
              style={{ width: `${buffered}%` }}
            />
            {/* Progress */}
            <div
              className="absolute top-0 left-0 h-full bg-accent-purple rounded-full"
              style={{ width: `${(currentTime / duration) * 100}%` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-accent-purple rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ left: `calc(${(currentTime / duration) * 100}% - 6px)` }}
            />
          </div>

          {/* Control Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Play/Pause */}
              <button onClick={togglePlay} className="p-1 hover:text-accent-purple transition-colors">
                {isPlaying ? (
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>

              {/* Prev/Next */}
              {prevLecture && (
                <button
                  onClick={() => setCurrentLecture(currentCourse, prevLecture)}
                  className="p-1 hover:text-accent-purple transition-colors"
                  title="Previous"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 6h2v12H6V6zm3.5 6l8.5 6V6l-8.5 6z" />
                  </svg>
                </button>
              )}
              {nextLecture && (
                <button
                  onClick={() => setCurrentLecture(currentCourse, nextLecture)}
                  className="p-1 hover:text-accent-purple transition-colors"
                  title="Next"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M16 18h2V6h-2v12zM6 18l8.5-6L6 6v12z" />
                  </svg>
                </button>
              )}

              {/* Volume */}
              <div className="flex items-center gap-1">
                <button onClick={toggleMute} className="p-1 hover:text-accent-purple transition-colors">
                  {isMuted || volume === 0 ? (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                    </svg>
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setVolume(v);
                    localStorage.setItem('volume', v.toString());
                    if (videoRef.current) videoRef.current.volume = v;
                  }}
                  className="w-20 h-1 bg-gray-600 rounded-full appearance-none cursor-pointer custom-range"
                />
              </div>

              {/* Time */}
              <span className="text-sm text-gray-300">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Speed */}
              <div className="relative">
                <button
                  onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                  className="px-2 py-1 text-sm bg-dark-bg/50 rounded hover:bg-dark-bg transition-colors"
                >
                  {playbackSpeed}x
                </button>
                {showSpeedMenu && (
                  <div className="absolute bottom-full right-0 mb-2 bg-dark-surface border border-dark-border rounded-lg shadow-xl py-1 animate-fade-in">
                    {SPEEDS.map(speed => (
                      <button
                        key={speed}
                        onClick={() => {
                          setPlaybackSpeed(speed);
                          localStorage.setItem('playbackSpeed', speed.toString());
                          if (videoRef.current) videoRef.current.playbackRate = speed;
                          setShowSpeedMenu(false);
                        }}
                        className={`block w-full px-4 py-1 text-sm text-left hover:bg-dark-hover ${speed === playbackSpeed ? 'text-accent-purple' : ''}`}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Bookmark */}
              <button onClick={handleAddBookmark} className="p-1 hover:text-accent-purple transition-colors" title="Add Bookmark (B)">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
              </button>

              {/* PiP */}
              <button onClick={requestPiP} className="p-1 hover:text-accent-purple transition-colors" title="Picture-in-Picture">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </button>

              {/* Fullscreen */}
              <button onClick={toggleFullscreen} className="p-1 hover:text-accent-purple transition-colors">
                {isFullscreen ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" />
                  </svg>
                )}
              </button>

              {/* Help */}
              <button onClick={() => setShowHelp(true)} className="p-1 hover:text-accent-purple transition-colors" title="Shortcuts (?)">
                <span className="text-sm font-medium">?</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Rating */}
      {watched && !rating && (
        <div className="bg-dark-surface border-t border-dark-border p-3 flex items-center justify-center gap-2">
          <span className="text-sm text-gray-400">Rate this lecture:</span>
          {[1, 2, 3, 4, 5].map(star => (
            <button
              key={star}
              onClick={() => setRating(star)}
              className="text-gray-500 hover:text-yellow-400 transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
              </svg>
            </button>
          ))}
        </div>
      )}
      {rating && (
        <div className="bg-dark-surface border-t border-dark-border p-3 flex items-center justify-center gap-2">
          <span className="text-sm text-gray-400">Your rating:</span>
          <div className="flex">
            {[1, 2, 3, 4, 5].map(star => (
              <svg
                key={star}
                className={`w-4 h-4 ${star <= rating ? 'text-yellow-400' : 'text-gray-600'}`}
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
              </svg>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default VideoPlayer;
