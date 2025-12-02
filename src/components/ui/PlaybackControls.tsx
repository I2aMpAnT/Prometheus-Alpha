import { useCallback } from 'react';
import { usePlayerStore } from '../../store/usePlayerStore';

export function PlaybackControls() {
  const playback = usePlayerStore((state) => state.playback);
  const play = usePlayerStore((state) => state.play);
  const pause = usePlayerStore((state) => state.pause);
  const stop = usePlayerStore((state) => state.stop);
  const setSpeed = usePlayerStore((state) => state.setSpeed);
  const seekTo = usePlayerStore((state) => state.seekTo);

  const hasData = playback.frames.length > 0;

  const formatTime = useCallback((ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }, []);

  const handleSeek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!hasData) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const newTime = percentage * playback.duration;
    seekTo(Math.max(0, Math.min(playback.duration, newTime)));
  }, [hasData, playback.duration, seekTo]);

  const progress = playback.duration > 0
    ? (playback.currentTime / playback.duration) * 100
    : 0;

  return (
    <div className="section">
      <h2>Playback</h2>

      {!hasData ? (
        <div style={{
          padding: '20px',
          textAlign: 'center',
          color: '#666',
          fontSize: '13px',
        }}>
          Load CSV data to enable playback
        </div>
      ) : (
        <>
          <div className="playback-controls">
            <button
              className="btn btn-primary"
              onClick={stop}
              title="Stop"
              style={{ padding: '8px 12px' }}
            >
              ⏹
            </button>

            <button
              className="btn btn-primary"
              onClick={playback.isPlaying ? pause : play}
              title={playback.isPlaying ? 'Pause' : 'Play'}
              style={{ padding: '8px 14px' }}
            >
              {playback.isPlaying ? '⏸' : '▶'}
            </button>

            <div
              className="playback-slider"
              onClick={handleSeek}
              style={{ cursor: 'pointer' }}
            >
              <div
                className="playback-slider-fill"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="time-display">
              {formatTime(playback.currentTime)} / {formatTime(playback.duration)}
            </div>
          </div>

          <div className="speed-control">
            <label>Speed:</label>
            <select
              value={playback.speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            >
              <option value={0.25}>0.25x</option>
              <option value={0.5}>0.5x</option>
              <option value={1}>1x</option>
              <option value={2}>2x</option>
              <option value={4}>4x</option>
              <option value={8}>8x</option>
            </select>

            <span style={{
              marginLeft: 'auto',
              fontSize: '11px',
              color: '#666',
            }}>
              Frame {playback.currentFrameIndex + 1} / {playback.frames.length}
            </span>
          </div>
        </>
      )}
    </div>
  );
}

export default PlaybackControls;
