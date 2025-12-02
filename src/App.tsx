import { usePlayerStore } from './store/usePlayerStore';
import { BSPViewer } from './components/3d';
import {
  CSVUpload,
  PlayerList,
  PlaybackControls,
  StreamControls,
  Stats,
} from './components/ui';

function App() {
  const playback = usePlayerStore((state) => state.playback);
  const stream = usePlayerStore((state) => state.stream);

  const isLive = stream.status === 'connected';
  const hasData = playback.frames.length > 0;

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <header className="sidebar-header">
          <h1>Prometheus BSP Viewer</h1>
          <p>Player Tracking System</p>
        </header>

        <div className="sidebar-content">
          {/* CSV Upload */}
          <CSVUpload />

          {/* Playback Controls (for CSV data) */}
          <PlaybackControls />

          {/* Live Stream Controls */}
          <StreamControls />

          {/* Player List */}
          <PlayerList />

          {/* Statistics */}
          {hasData && <Stats />}
        </div>
      </aside>

      {/* Main Viewer */}
      <main className="viewer-container">
        {/* Overlay badges */}
        <div className="viewer-overlay">
          {isLive && (
            <div className="overlay-badge live">
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: 'white',
                animation: 'pulse 1s infinite',
              }} />
              LIVE
            </div>
          )}

          {hasData && playback.isPlaying && !isLive && (
            <div className="overlay-badge">
              ▶ Playing at {playback.speed}x
            </div>
          )}

          {hasData && !playback.isPlaying && !isLive && (
            <div className="overlay-badge">
              ⏸ Paused
            </div>
          )}
        </div>

        {/* 3D BSP Viewer */}
        <BSPViewer mapSize={50} />

        {/* Instructions overlay when no data */}
        {!hasData && !isLive && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            color: '#666',
            pointerEvents: 'none',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎮</div>
            <h2 style={{ fontSize: '18px', marginBottom: '8px', color: '#888' }}>
              No Player Data
            </h2>
            <p style={{ fontSize: '14px' }}>
              Upload a CSV file or connect to a live stream<br />
              to see player tracking on the map
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
