import { Html } from '@react-three/drei';
import type { Player } from '../../types';
import { TEAM_COLORS } from '../../types';

interface PlayerLabelsProps {
  player: Player;
}

/**
 * Renders HTML labels above players in 3D space
 */
export function PlayerLabels({ player }: PlayerLabelsProps) {
  const teamColor = TEAM_COLORS[player.team];

  return (
    <group position={[player.position.x, player.position.z + 2.2, player.position.y]}>
      <Html
        center
        distanceFactor={15}
        style={{
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        <div
          style={{
            background: 'rgba(0, 0, 0, 0.75)',
            padding: '4px 10px',
            borderRadius: '4px',
            border: `2px solid ${teamColor}`,
            whiteSpace: 'nowrap',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '2px',
            backdropFilter: 'blur(4px)',
          }}
        >
          <span
            style={{
              color: teamColor,
              fontSize: '12px',
              fontWeight: 'bold',
              fontFamily: 'sans-serif',
              textShadow: '0 1px 2px rgba(0,0,0,0.5)',
            }}
          >
            {player.name}
          </span>
          {player.health !== undefined && player.isAlive && (
            <div
              style={{
                width: '60px',
                height: '4px',
                background: 'rgba(255,255,255,0.2)',
                borderRadius: '2px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${player.health}%`,
                  height: '100%',
                  background: player.health > 50 ? '#4ade80' : player.health > 25 ? '#fbbf24' : '#ef4444',
                  transition: 'width 0.2s ease',
                }}
              />
            </div>
          )}
          {!player.isAlive && (
            <span
              style={{
                color: '#ef4444',
                fontSize: '10px',
                fontFamily: 'sans-serif',
              }}
            >
              DEAD
            </span>
          )}
        </div>
      </Html>
    </group>
  );
}

export default PlayerLabels;
