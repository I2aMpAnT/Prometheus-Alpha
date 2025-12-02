import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Cylinder, Sphere, Box, Cone } from '@react-three/drei';
import * as THREE from 'three';
import type { Player } from '../../types';
import { TEAM_COLORS_HEX } from '../../types';

interface SpartanModelProps {
  player: Player;
  scale?: number;
  showNameTag?: boolean;
}

/**
 * Spartan player model - simplified geometric representation
 * Represents a Halo Spartan soldier with team colors
 */
export function SpartanModel({ player, scale = 1, showNameTag = true }: SpartanModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const teamColor = TEAM_COLORS_HEX[player.team];

  // Materials
  const primaryMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({
      color: teamColor,
      metalness: 0.6,
      roughness: 0.3,
    }),
    [teamColor]
  );

  const secondaryMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({
      color: 0x333333,
      metalness: 0.8,
      roughness: 0.2,
    }),
    []
  );

  const visorMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({
      color: 0xffaa00,
      metalness: 0.9,
      roughness: 0.1,
      emissive: 0xffaa00,
      emissiveIntensity: 0.3,
    }),
    []
  );

  // Dead player material (darker/grayed)
  const deadMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({
      color: 0x444444,
      metalness: 0.3,
      roughness: 0.7,
      transparent: true,
      opacity: 0.6,
    }),
    []
  );

  // Smooth position interpolation
  const targetPosition = useRef(new THREE.Vector3(player.position.x, player.position.z, player.position.y));
  const targetRotation = useRef(THREE.MathUtils.degToRad(-player.rotation.yaw + 90));

  useFrame(() => {
    if (!groupRef.current) return;

    // Update targets
    targetPosition.current.set(player.position.x, player.position.z, player.position.y);
    targetRotation.current = THREE.MathUtils.degToRad(-player.rotation.yaw + 90);

    // Smooth interpolation
    groupRef.current.position.lerp(targetPosition.current, 0.15);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotation.current,
      0.15
    );
  });

  const activeMaterial = player.isAlive ? primaryMaterial : deadMaterial;

  return (
    <group
      ref={groupRef}
      position={[player.position.x, player.position.z, player.position.y]}
      rotation={[0, THREE.MathUtils.degToRad(-player.rotation.yaw + 90), 0]}
      scale={scale}
    >
      {/* Legs */}
      <group position={[0, 0.4, 0]}>
        {/* Left leg */}
        <Cylinder
          args={[0.12, 0.1, 0.5, 8]}
          position={[-0.12, 0, 0]}
          material={secondaryMaterial}
        />
        {/* Right leg */}
        <Cylinder
          args={[0.12, 0.1, 0.5, 8]}
          position={[0.12, 0, 0]}
          material={secondaryMaterial}
        />
        {/* Left foot */}
        <Box
          args={[0.15, 0.08, 0.25]}
          position={[-0.12, -0.26, 0.05]}
          material={secondaryMaterial}
        />
        {/* Right foot */}
        <Box
          args={[0.15, 0.08, 0.25]}
          position={[0.12, -0.26, 0.05]}
          material={secondaryMaterial}
        />
      </group>

      {/* Torso - main body armor */}
      <group position={[0, 0.95, 0]}>
        {/* Main torso */}
        <Box args={[0.45, 0.5, 0.25]} material={activeMaterial} />
        {/* Chest plate detail */}
        <Box
          args={[0.35, 0.3, 0.05]}
          position={[0, 0.05, 0.14]}
          material={activeMaterial}
        />
        {/* Back pack / equipment */}
        <Box
          args={[0.3, 0.35, 0.1]}
          position={[0, 0.02, -0.16]}
          material={secondaryMaterial}
        />
      </group>

      {/* Arms */}
      <group position={[0, 0.95, 0]}>
        {/* Left shoulder pad */}
        <Sphere
          args={[0.12, 8, 8]}
          position={[-0.32, 0.15, 0]}
          material={activeMaterial}
        />
        {/* Left arm */}
        <Cylinder
          args={[0.08, 0.07, 0.35, 8]}
          position={[-0.35, -0.1, 0]}
          material={secondaryMaterial}
        />
        {/* Left forearm */}
        <Cylinder
          args={[0.07, 0.06, 0.3, 8]}
          position={[-0.35, -0.4, 0.05]}
          rotation={[0.3, 0, 0]}
          material={activeMaterial}
        />

        {/* Right shoulder pad */}
        <Sphere
          args={[0.12, 8, 8]}
          position={[0.32, 0.15, 0]}
          material={activeMaterial}
        />
        {/* Right arm */}
        <Cylinder
          args={[0.08, 0.07, 0.35, 8]}
          position={[0.35, -0.1, 0]}
          material={secondaryMaterial}
        />
        {/* Right forearm */}
        <Cylinder
          args={[0.07, 0.06, 0.3, 8]}
          position={[0.35, -0.4, 0.05]}
          rotation={[0.3, 0, 0]}
          material={activeMaterial}
        />
      </group>

      {/* Helmet */}
      <group position={[0, 1.45, 0]}>
        {/* Main helmet */}
        <Sphere args={[0.18, 16, 16]} material={activeMaterial} />

        {/* Visor */}
        <Box
          args={[0.22, 0.08, 0.05]}
          position={[0, -0.02, 0.16]}
          material={player.isAlive ? visorMaterial : deadMaterial}
        />

        {/* Helmet crest/ridge */}
        <Box
          args={[0.04, 0.12, 0.3]}
          position={[0, 0.1, 0]}
          material={activeMaterial}
        />
      </group>

      {/* Direction indicator (small cone pointing forward) */}
      {player.isAlive && (
        <Cone
          args={[0.08, 0.2, 4]}
          position={[0, 1.45, 0.35]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <meshStandardMaterial
            color={teamColor}
            emissive={teamColor}
            emissiveIntensity={0.5}
          />
        </Cone>
      )}

      {/* Name tag floating above */}
      {showNameTag && (
        <group position={[0, 2, 0]}>
          <sprite scale={[1.5, 0.3, 1]}>
            <spriteMaterial transparent opacity={0.8}>
              {/* Name will be rendered via HTML overlay for better text quality */}
            </spriteMaterial>
          </sprite>
        </group>
      )}

      {/* Team color glow effect for alive players */}
      {player.isAlive && (
        <pointLight
          color={teamColor}
          intensity={0.5}
          distance={3}
          position={[0, 1, 0]}
        />
      )}
    </group>
  );
}

export default SpartanModel;
