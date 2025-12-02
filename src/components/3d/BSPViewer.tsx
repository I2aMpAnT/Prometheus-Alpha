import { Suspense, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { usePlayerStore } from '../../store/usePlayerStore';
import { SpartanModel } from './SpartanModel';
import { BSPScene } from './BSPScene';
import { PlayerLabels } from './PlayerLabels';

interface BSPViewerProps {
  mapSize?: number;
}

/**
 * Main BSP Viewer component
 * Renders the 3D scene with the map and players
 */
export function BSPViewer({ mapSize = 50 }: BSPViewerProps) {
  const players = usePlayerStore((state) => state.players);
  const playback = usePlayerStore((state) => state.playback);
  const setCurrentFrame = usePlayerStore((state) => state.setCurrentFrame);

  const lastUpdateRef = useRef<number>(0);

  // Playback loop
  useEffect(() => {
    if (!playback.isPlaying || playback.frames.length === 0) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const delta = (now - lastUpdateRef.current) * playback.speed;

      if (lastUpdateRef.current === 0) {
        lastUpdateRef.current = now;
        return;
      }

      lastUpdateRef.current = now;

      const { frames, currentFrameIndex } = playback;
      const nextIndex = currentFrameIndex + 1;

      if (nextIndex >= frames.length) {
        // Loop back to start
        setCurrentFrame(0);
      } else {
        // Calculate if enough time has passed for next frame
        const currentFrame = frames[currentFrameIndex];
        const nextFrame = frames[nextIndex];
        const frameDelta = nextFrame.timestamp - currentFrame.timestamp;

        if (delta >= frameDelta) {
          setCurrentFrame(nextIndex);
        }
      }
    }, 16); // ~60fps

    return () => {
      clearInterval(interval);
      lastUpdateRef.current = 0;
    };
  }, [playback.isPlaying, playback.speed, playback.frames.length, playback.currentFrameIndex, setCurrentFrame]);

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Canvas shadows>
        <PerspectiveCamera
          makeDefault
          position={[30, 25, 30]}
          fov={60}
        />

        <Suspense fallback={null}>
          {/* Map environment */}
          <BSPScene mapSize={mapSize} />

          {/* Player models */}
          {players.map((player) => (
            <SpartanModel key={player.id} player={player} />
          ))}

          {/* Player name labels */}
          {players.map((player) => (
            <PlayerLabels key={`label-${player.id}`} player={player} />
          ))}
        </Suspense>

        {/* Camera controls */}
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={5}
          maxDistance={100}
          maxPolarAngle={Math.PI / 2 - 0.1}
          target={[0, 0, 0]}
        />
      </Canvas>
    </div>
  );
}

export default BSPViewer;
