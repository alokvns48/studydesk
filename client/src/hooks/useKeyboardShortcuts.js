import { useEffect, useCallback } from 'react';

export function useKeyboardShortcuts({
  onPlayPause,
  onSeekBackward,
  onSeekForward,
  onVolumeUp,
  onVolumeDown,
  onFullscreen,
  onMute,
  onNext,
  onPrev,
  onBookmark,
  onSpeedUp,
  onSpeedDown,
  onJump,
  onHelp,
  enabled = true
}) {
  const handleKeyDown = useCallback((e) => {
    if (!enabled) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    const key = e.key.toLowerCase();

    switch (key) {
      case ' ':
        e.preventDefault();
        onPlayPause?.();
        break;
      case 'arrowleft':
        e.preventDefault();
        onSeekBackward?.();
        break;
      case 'arrowright':
        e.preventDefault();
        onSeekForward?.();
        break;
      case 'arrowup':
        e.preventDefault();
        onVolumeUp?.();
        break;
      case 'arrowdown':
        e.preventDefault();
        onVolumeDown?.();
        break;
      case 'f':
        e.preventDefault();
        onFullscreen?.();
        break;
      case 'm':
        e.preventDefault();
        onMute?.();
        break;
      case 'n':
        e.preventDefault();
        onNext?.();
        break;
      case 'p':
        e.preventDefault();
        onPrev?.();
        break;
      case 'b':
        e.preventDefault();
        onBookmark?.();
        break;
      case ',':
        if (e.shiftKey) {
          e.preventDefault();
          onSpeedDown?.();
        }
        break;
      case '.':
        if (e.shiftKey) {
          e.preventDefault();
          onSpeedUp?.();
        }
        break;
      case '?':
        e.preventDefault();
        onHelp?.();
        break;
      default:
        // Number keys 1-9 for jump
        if (e.key >= '1' && e.key <= '9' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
          const percent = parseInt(e.key) * 10;
          onJump?.(percent);
        }
        break;
    }
  }, [enabled, onPlayPause, onSeekBackward, onSeekForward, onVolumeUp, onVolumeDown,
      onFullscreen, onMute, onNext, onPrev, onBookmark, onSpeedUp, onSpeedDown, onJump, onHelp]);

  useEffect(() => {
    if (enabled) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [enabled, handleKeyDown]);
}

export const SHORTCUTS = [
  { key: 'Space', action: 'Play/Pause' },
  { key: '←/→', action: 'Seek ±10s' },
  { key: '↑/↓', action: 'Volume ±10%' },
  { key: 'F', action: 'Fullscreen' },
  { key: 'M', action: 'Mute toggle' },
  { key: 'N', action: 'Next lecture' },
  { key: 'P', action: 'Previous lecture' },
  { key: 'B', action: 'Add bookmark' },
  { key: 'Shift+,', action: 'Speed down' },
  { key: 'Shift+.', action: 'Speed up' },
  { key: '1-9', action: 'Jump to 10%-90%' },
  { key: '?', action: 'Show shortcuts' }
];
