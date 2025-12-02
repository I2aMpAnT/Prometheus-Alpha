import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Grid, Environment, Stars } from '@react-three/drei';
import * as THREE from 'three';

interface BSPSceneProps {
  mapSize?: number;
  showGrid?: boolean;
  showEnvironment?: boolean;
}

/**
 * BSP Scene - renders the map environment
 * Currently shows a placeholder arena, can be extended to load actual BSP data
 */
export function BSPScene({ mapSize = 50, showGrid = true, showEnvironment = true }: BSPSceneProps) {
  const arenaRef = useRef<THREE.Group>(null);

  // Create arena floor and walls
  const floorMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({
      color: 0x2a2a3a,
      metalness: 0.3,
      roughness: 0.8,
    }),
    []
  );

  const wallMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({
      color: 0x1a1a2e,
      metalness: 0.5,
      roughness: 0.6,
      transparent: true,
      opacity: 0.3,
    }),
    []
  );

  const platformMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({
      color: 0x3a3a4a,
      metalness: 0.4,
      roughness: 0.7,
    }),
    []
  );

  return (
    <group ref={arenaRef}>
      {/* Main floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[mapSize, mapSize]} />
        <primitive object={floorMaterial} />
      </mesh>

      {/* Grid overlay */}
      {showGrid && (
        <Grid
          args={[mapSize, mapSize]}
          cellSize={2}
          cellThickness={0.5}
          cellColor="#0f3460"
          sectionSize={10}
          sectionThickness={1}
          sectionColor="#e94560"
          fadeDistance={100}
          fadeStrength={1}
          followCamera={false}
          position={[0, 0.01, 0]}
        />
      )}

      {/* Outer walls */}
      <group>
        {/* North wall */}
        <mesh position={[0, 2.5, -mapSize / 2]} material={wallMaterial}>
          <boxGeometry args={[mapSize, 5, 0.5]} />
        </mesh>
        {/* South wall */}
        <mesh position={[0, 2.5, mapSize / 2]} material={wallMaterial}>
          <boxGeometry args={[mapSize, 5, 0.5]} />
        </mesh>
        {/* East wall */}
        <mesh position={[mapSize / 2, 2.5, 0]} material={wallMaterial}>
          <boxGeometry args={[0.5, 5, mapSize]} />
        </mesh>
        {/* West wall */}
        <mesh position={[-mapSize / 2, 2.5, 0]} material={wallMaterial}>
          <boxGeometry args={[0.5, 5, mapSize]} />
        </mesh>
      </group>

      {/* Center platform */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[8, 10, 0.5, 32]} />
        <primitive object={platformMaterial} />
      </mesh>

      {/* Corner platforms */}
      {[
        [-15, -15],
        [15, -15],
        [-15, 15],
        [15, 15],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[6, 3, 6]} />
            <primitive object={platformMaterial} />
          </mesh>
          {/* Ramp */}
          <mesh
            position={[x > 0 ? -4 : 4, 0.75, 0]}
            rotation={[0, 0, x > 0 ? Math.PI / 6 : -Math.PI / 6]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[4, 0.3, 3]} />
            <primitive object={platformMaterial} />
          </mesh>
        </group>
      ))}

      {/* Side bunkers */}
      {[
        [0, -18],
        [0, 18],
        [-18, 0],
        [18, 0],
      ].map(([x, z], i) => (
        <group key={`bunker-${i}`} position={[x, 0, z]}>
          <mesh position={[0, 1, 0]} castShadow receiveShadow>
            <boxGeometry args={[8, 2, 4]} />
            <primitive object={platformMaterial} />
          </mesh>
        </group>
      ))}

      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[20, 30, 10]}
        intensity={0.8}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={100}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />

      {/* Colored accent lights */}
      <pointLight position={[-15, 5, -15]} color="#e94560" intensity={0.5} distance={20} />
      <pointLight position={[15, 5, 15]} color="#3b82f6" intensity={0.5} distance={20} />

      {/* Environment */}
      {showEnvironment && (
        <>
          <Stars
            radius={100}
            depth={50}
            count={5000}
            factor={4}
            saturation={0}
            fade
            speed={1}
          />
          <fog attach="fog" args={['#0a0a0f', 50, 150]} />
        </>
      )}
    </group>
  );
}

export default BSPScene;
