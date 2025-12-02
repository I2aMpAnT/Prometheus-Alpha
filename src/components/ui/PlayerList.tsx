import { usePlayerStore } from '../../store/usePlayerStore';
import { TEAM_COLORS } from '../../types';

export function PlayerList() {
  const players = usePlayerStore((state) => state.players);

  if (players.length === 0) {
    return (
      <div className="section">
        <h2>Players</h2>
        <div style={{
          padding: '20px',
          textAlign: 'center',
          color: '#666',
          fontSize: '13px',
        }}>
          No players loaded.
          <br />
          Upload a CSV file to see players.
        </div>
      </div>
    );
  }

  // Group players by team
  const teamGroups = players.reduce((acc, player) => {
    if (!acc[player.team]) {
      acc[player.team] = [];
    }
    acc[player.team].push(player);
    return acc;
  }, {} as Record<string, typeof players>);

  return (
    <div className="section">
      <h2>Players ({players.length})</h2>

      <div className="player-list">
        {Object.entries(teamGroups).map(([team, teamPlayers]) => (
          <div key={team} style={{ marginBottom: '16px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px',
              paddingBottom: '4px',
              borderBottom: `2px solid ${TEAM_COLORS[team as keyof typeof TEAM_COLORS]}`,
            }}>
              <div
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: TEAM_COLORS[team as keyof typeof TEAM_COLORS],
                }}
              />
              <span style={{
                textTransform: 'capitalize',
                fontSize: '12px',
                fontWeight: 'bold',
                color: TEAM_COLORS[team as keyof typeof TEAM_COLORS],
              }}>
                {team} Team
              </span>
              <span style={{
                fontSize: '11px',
                color: '#666',
                marginLeft: 'auto',
              }}>
                {teamPlayers.filter((p) => p.isAlive).length}/{teamPlayers.length} alive
              </span>
            </div>

            {teamPlayers.map((player) => (
              <div
                key={player.id}
                className="player-item"
                style={{
                  opacity: player.isAlive ? 1 : 0.5,
                }}
              >
                <div
                  className="player-color"
                  style={{
                    backgroundColor: TEAM_COLORS[player.team],
                    boxShadow: player.isAlive
                      ? `0 0 8px ${TEAM_COLORS[player.team]}`
                      : 'none',
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div className="player-name">
                    {player.name}
                    {!player.isAlive && (
                      <span style={{
                        marginLeft: '8px',
                        fontSize: '10px',
                        color: '#ef4444',
                        fontWeight: 'bold',
                      }}>
                        DEAD
                      </span>
                    )}
                  </div>
                  <div className="player-position">
                    ({player.position.x.toFixed(1)}, {player.position.y.toFixed(1)}, {player.position.z.toFixed(1)})
                  </div>
                </div>
                {player.health !== undefined && player.isAlive && (
                  <div style={{
                    width: '40px',
                    textAlign: 'right',
                    fontSize: '12px',
                    color: player.health > 50 ? '#4ade80' : player.health > 25 ? '#fbbf24' : '#ef4444',
                  }}>
                    {player.health}%
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default PlayerList;
