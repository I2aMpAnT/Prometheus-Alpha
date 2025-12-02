import { usePlayerStore } from '../../store/usePlayerStore';

export function Stats() {
  const stats = usePlayerStore((state) => state.stats);
  const players = usePlayerStore((state) => state.players);

  const alivePlayers = players.filter((p) => p.isAlive).length;

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="section">
      <h2>Statistics</h2>

      <div className="stats-grid">
        <div className="stat-item">
          <div className="stat-value">{stats.totalFrames}</div>
          <div className="stat-label">Frames</div>
        </div>

        <div className="stat-item">
          <div className="stat-value">{stats.uniquePlayers}</div>
          <div className="stat-label">Players</div>
        </div>

        <div className="stat-item">
          <div className="stat-value">{alivePlayers}</div>
          <div className="stat-label">Alive</div>
        </div>

        <div className="stat-item">
          <div className="stat-value">{formatDuration(stats.duration)}</div>
          <div className="stat-label">Duration</div>
        </div>
      </div>

      <div className="team-legend" style={{ marginTop: '16px' }}>
        <div className="team-item">
          <div className="team-color red" />
          <span className="team-label">Red</span>
        </div>
        <div className="team-item">
          <div className="team-color blue" />
          <span className="team-label">Blue</span>
        </div>
        <div className="team-item">
          <div className="team-color green" />
          <span className="team-label">Green</span>
        </div>
        <div className="team-item">
          <div className="team-color yellow" />
          <span className="team-label">Yellow</span>
        </div>
      </div>
    </div>
  );
}

export default Stats;
