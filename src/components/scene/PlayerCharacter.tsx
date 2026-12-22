import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ACTIVITIES, WORLD_BOUNDS } from '../../data/activities';
import { OUTFITS } from '../../data/customisation';
import { useGameStore } from '../../store/useGameStore';

interface PlayerCharacterProps {
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  playerYawRef: React.MutableRefObject<number>;
  keysRef: React.MutableRefObject<Record<string, boolean>>;
  mobileMoveRef: React.MutableRefObject<{ x: number; z: number }>;
  nightMode?: boolean;
}

export function PlayerCharacter({
  playerPosRef,
  playerYawRef,
  keysRef,
  mobileMoveRef,
  nightMode = false,
}: PlayerCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const phoneRef = useRef<THREE.Mesh>(null);
  const bookRef = useRef<THREE.Group>(null);

  const character = useGameStore((s) => s.character);
  const selectedOutfit = useGameStore((s) => s.selectedOutfit);
  const activeActivity = useGameStore((s) => s.activeActivity);
  const targetActivity = useGameStore((s) => s.targetActivity);
  const characterArrived = useGameStore((s) => s.characterArrived);
  const confirmCharacterArrived = useGameStore((s) => s.confirmCharacterArrived);
  const cancelActivity = useGameStore((s) => s.cancelActivity);
  const screen = useGameStore((s) => s.screen);
  const paused = useGameStore((s) => s.paused);

  const outfit = OUTFITS.find((o) => o.id === selectedOutfit) ?? OUTFITS[0];
  const dragStateRef = useRef({ active: false, lastX: 0, yawOffset: 0 });
  const screenRef = useRef(screen);
  screenRef.current = screen;

  // Drag-to-rotate 360° showcase orbit on Character Select & Customise screens
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (screenRef.current !== 'character_select' && screenRef.current !== 'customise') return;
      if ((e.target as HTMLElement)?.closest('button')) return;
      dragStateRef.current.active = true;
      dragStateRef.current.lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragStateRef.current.active) return;
      const dx = e.clientX - dragStateRef.current.lastX;
      dragStateRef.current.lastX = e.clientX;
      dragStateRef.current.yawOffset += dx * 0.012;
    };
    const onUp = () => {
      dragStateRef.current.active = false;
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);
  const skinColor = '#C99B7B';
  const hairColor = '#141715';
  const isFemale = character === 'female';

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    if (!rootRef.current || !bodyRef.current || !headRef.current) return;

    let isMoving = false;
    const pos = playerPosRef.current;

    if ((screen === 'playing' || nightMode) && !paused) {
      // Check manual movement input
      const k = keysRef.current;
      let mx = mobileMoveRef.current.x;
      let mz = mobileMoveRef.current.z;
      if (k['KeyW'] || k['ArrowUp']) mz -= 1;
      if (k['KeyS'] || k['ArrowDown']) mz += 1;
      if (k['KeyA'] || k['ArrowLeft']) mx -= 1;
      if (k['KeyD'] || k['ArrowRight']) mx += 1;

      const manualLen = Math.hypot(mx, mz);
      if (manualLen > 0.1) {
        // Manual movement cancels auto-walk cleanly if player is not inside an open overlay
        if (targetActivity && !characterArrived) {
          cancelActivity();
        }
        const nx = mx / Math.max(1, manualLen);
        const nz = mz / Math.max(1, manualLen);
        const speed = 3.8;
        pos.x = THREE.MathUtils.clamp(pos.x + nx * speed * dt, WORLD_BOUNDS.minX, WORLD_BOUNDS.maxX);
        pos.z = THREE.MathUtils.clamp(pos.z + nz * speed * dt, WORLD_BOUNDS.minZ, WORLD_BOUNDS.maxZ);
        const desiredYaw = Math.atan2(nx, nz);
        playerYawRef.current = lerpAngle(playerYawRef.current, desiredYaw, dt * 10);
        isMoving = true;
      } else if (targetActivity && targetActivity !== 'idle' && !characterArrived) {
        // Auto-walk character physically to chosen activity station
        const def = ACTIVITIES[targetActivity];
        const destX = def.stationPos[0];
        const destZ = def.stationPos[2];
        const dx = destX - pos.x;
        const dz = destZ - pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.14) {
          const step = Math.min(dist, 4.4 * dt);
          pos.x += (dx / dist) * step;
          pos.z += (dz / dist) * step;
          const desiredYaw = Math.atan2(dx, dz);
          playerYawRef.current = lerpAngle(playerYawRef.current, desiredYaw, dt * 12);
          isMoving = true;
        } else {
          pos.x = destX;
          pos.z = destZ;
          const faceYaw = Math.atan2(def.stationLookAt[0] - destX, def.stationLookAt[2] - destZ);
          playerYawRef.current = faceYaw;
          confirmCharacterArrived();
        }
      } else if (targetActivity && targetActivity !== 'idle' && characterArrived) {
        const def = ACTIVITIES[targetActivity];
        const faceYaw = Math.atan2(def.stationLookAt[0] - pos.x, def.stationLookAt[2] - pos.z);
        playerYawRef.current = lerpAngle(playerYawRef.current, faceYaw, dt * 8);
      }
    } else if (screen === 'character_select' || screen === 'customise') {
      // Smooth 360° drag-to-rotate showcase with subtle idle sway
      const base = dragStateRef.current.active
        ? dragStateRef.current.yawOffset
        : dragStateRef.current.yawOffset + Math.sin(t * 0.65) * 0.28;
      playerYawRef.current = lerpAngle(playerYawRef.current, base, dt * 10);
    }

    rootRef.current.position.set(pos.x, pos.y, pos.z);
    rootRef.current.rotation.y = playerYawRef.current;

    // Reset pose defaults before applying animation state
    let bodyY = 0;
    let bodyRotX = 0;
    let headRotX = 0;
    let headRotY = 0;
    let laX = 0;
    let raX = 0;
    let llX = 0;
    let rlX = 0;
    let showPhone = false;
    let showBook = false;

    const effectiveActivity = characterArrived && !isMoving ? activeActivity : 'idle';

    if (isMoving) {
      const stride = Math.sin(t * 11);
      bodyY = Math.abs(stride) * 0.06;
      llX = stride * 0.55;
      rlX = -stride * 0.55;
      laX = -stride * 0.4;
      raX = stride * 0.4;
      bodyRotX = 0.06;
    } else if (effectiveActivity === 'study' || effectiveActivity === 'car_game') {
      bodyY = -0.18;
      bodyRotX = 0.14;
      headRotX = 0.18;
      llX = -0.8;
      rlX = -0.8;
      laX = -0.85 + Math.sin(t * (effectiveActivity === 'car_game' ? 9 : 6)) * 0.08;
      raX = -0.85 - Math.sin(t * (effectiveActivity === 'car_game' ? 9 : 6)) * 0.08;
      headRotY = Math.sin(t * (effectiveActivity === 'car_game' ? 4 : 1.5)) * 0.09;
    } else if (effectiveActivity === 'read') {
      bodyY = -0.15;
      headRotX = 0.3;
      llX = -0.65;
      rlX = -0.65;
      laX = -0.75;
      raX = -0.75;
      showBook = true;
    } else if (effectiveActivity === 'scroll') {
      bodyY = -0.12 + Math.sin(t * 2) * 0.02;
      headRotX = 0.34;
      laX = -0.6;
      raX = -0.95 + Math.sin(t * 3.2) * 0.06;
      showPhone = true;
    } else if (effectiveActivity === 'watch') {
      bodyY = -0.2;
      bodyRotX = -0.08;
      llX = -0.75;
      rlX = -0.75;
      laX = -0.2;
      raX = -0.2;
      headRotY = Math.sin(t * 0.8) * 0.05;
    } else if (effectiveActivity === 'rest') {
      bodyY = 0.38;
      bodyRotX = -1.42;
      headRotX = 0.2;
      laX = -0.1;
      raX = -0.1;
    } else if (effectiveActivity === 'get_ready') {
      bodyY = Math.sin(t * 3) * 0.03;
      laX = -0.5 + Math.sin(t * 5) * 0.22;
      raX = -0.6 - Math.sin(t * 5) * 0.22;
      headRotY = Math.sin(t * 2.5) * 0.15;
    } else {
      // Idle breathing
      bodyY = Math.sin(t * 2.1) * 0.025;
      laX = Math.sin(t * 1.4) * 0.05;
      raX = -Math.sin(t * 1.4) * 0.05;
      headRotY = Math.sin(t * 0.7) * 0.08;
    }

    bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, bodyY, dt * 10);
    bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, bodyRotX, dt * 10);
    headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, headRotX, dt * 10);
    headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, headRotY, dt * 10);
    if (leftArmRef.current) leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, laX, dt * 10);
    if (rightArmRef.current) rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, raX, dt * 10);
    if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, llX, dt * 10);
    if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, rlX, dt * 10);
    if (phoneRef.current) phoneRef.current.visible = showPhone;
    if (bookRef.current) bookRef.current.visible = showBook;
  });

  const shoulderWidth = isFemale ? 0.28 : 0.33;
  const torsoWidth = isFemale ? 0.44 : 0.5;

  return (
    <group ref={rootRef} name="player-character">
      <group ref={bodyRef}>
        {/* Left Leg (Cargo Pants + Sneaker) */}
        <group ref={leftLegRef} position={[-0.12, 0.58, 0]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <boxGeometry args={[0.17, 0.48, 0.19]} />
            <meshStandardMaterial color={outfit.pantsColor} roughness={0.85} />
          </mesh>
          {/* Cargo pocket */}
          <mesh position={[-0.095, -0.2, 0]} castShadow>
            <boxGeometry args={[0.04, 0.16, 0.14]} />
            <meshStandardMaterial color={outfit.pantsColor} roughness={0.9} />
          </mesh>
          {/* Sneaker */}
          <mesh position={[0, -0.51, 0.05]} castShadow>
            <boxGeometry args={[0.18, 0.11, 0.28]} />
            <meshStandardMaterial color={outfit.shoeColor} roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.56, 0.05]}>
            <boxGeometry args={[0.19, 0.04, 0.29]} />
            <meshStandardMaterial color={outfit.accentColor} roughness={0.5} />
          </mesh>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.12, 0.58, 0]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <boxGeometry args={[0.17, 0.48, 0.19]} />
            <meshStandardMaterial color={outfit.pantsColor} roughness={0.85} />
          </mesh>
          <mesh position={[0.095, -0.2, 0]} castShadow>
            <boxGeometry args={[0.04, 0.16, 0.14]} />
            <meshStandardMaterial color={outfit.pantsColor} roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.51, 0.05]} castShadow>
            <boxGeometry args={[0.18, 0.11, 0.28]} />
            <meshStandardMaterial color={outfit.shoeColor} roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.56, 0.05]}>
            <boxGeometry args={[0.19, 0.04, 0.29]} />
            <meshStandardMaterial color={outfit.accentColor} roughness={0.5} />
          </mesh>
        </group>

        {/* Oversized Hoodie Torso */}
        <mesh position={[0, 0.9, 0]} castShadow>
          <boxGeometry args={[torsoWidth, 0.64, 0.31]} />
          <meshStandardMaterial color={outfit.hoodieColor} roughness={0.8} />
        </mesh>
        {/* Hoodie Pocket */}
        <mesh position={[0, 0.74, 0.165]}>
          <boxGeometry args={[torsoWidth * 0.62, 0.18, 0.03]} />
          <meshStandardMaterial color={outfit.pantsColor} roughness={0.85} />
        </mesh>
        {/* Hoodie Drawcords (Electric Lime Accent) */}
        <mesh position={[-0.06, 1.07, 0.165]}>
          <boxGeometry args={[0.025, 0.18, 0.02]} />
          <meshStandardMaterial color={outfit.accentColor} roughness={0.4} />
        </mesh>
        <mesh position={[0.06, 1.07, 0.165]}>
          <boxGeometry args={[0.025, 0.18, 0.02]} />
          <meshStandardMaterial color={outfit.accentColor} roughness={0.4} />
        </mesh>
        {/* Hood Collar */}
        <mesh position={[0, 1.22, -0.05]} castShadow>
          <boxGeometry args={[torsoWidth * 0.76, 0.14, 0.26]} />
          <meshStandardMaterial color={outfit.hoodieColor} roughness={0.8} />
        </mesh>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-shoulderWidth, 1.12, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.15, 0.44, 0.16]} />
            <meshStandardMaterial color={outfit.hoodieColor} roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.47, 0]}>
            <boxGeometry args={[0.11, 0.11, 0.11]} />
            <meshStandardMaterial color={skinColor} roughness={0.7} />
          </mesh>
        </group>

        {/* Right Arm + Phone prop */}
        <group ref={rightArmRef} position={[shoulderWidth, 1.12, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.15, 0.44, 0.16]} />
            <meshStandardMaterial color={outfit.hoodieColor} roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.47, 0]}>
            <boxGeometry args={[0.11, 0.11, 0.11]} />
            <meshStandardMaterial color={skinColor} roughness={0.7} />
          </mesh>
          {/* Glowing fictional LOOPR phone */}
          <mesh ref={phoneRef} visible={false} position={[0, -0.48, 0.12]} rotation={[-0.4, 0, 0]}>
            <boxGeometry args={[0.09, 0.15, 0.02]} />
            <meshStandardMaterial color="#111512" emissive="#B7FF72" emissiveIntensity={1.2} />
          </mesh>
        </group>

        {/* Open Book prop (Reading Mode) */}
        <group ref={bookRef} visible={false} position={[0, 0.85, 0.36]} rotation={[-0.45, 0, 0]}>
          <mesh position={[-0.1, 0, 0]}>
            <boxGeometry args={[0.19, 0.25, 0.03]} />
            <meshStandardMaterial color="#F1F2E9" roughness={0.7} />
          </mesh>
          <mesh position={[0.1, 0, 0]}>
            <boxGeometry args={[0.19, 0.25, 0.03]} />
            <meshStandardMaterial color="#F1F2E9" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.01, -0.02]}>
            <boxGeometry args={[0.42, 0.27, 0.02]} />
            <meshStandardMaterial color="#18251D" />
          </mesh>
        </group>

        {/* Head */}
        <group ref={headRef} position={[0, 1.42, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.31, 0.31, 0.3]} />
            <meshStandardMaterial color={skinColor} roughness={0.65} />
          </mesh>
          {/* Eyes */}
          <mesh position={[-0.07, 0.02, 0.155]}>
            <boxGeometry args={[0.045, 0.055, 0.015]} />
            <meshStandardMaterial color="#111512" />
          </mesh>
          <mesh position={[0.07, 0.02, 0.155]}>
            <boxGeometry args={[0.045, 0.055, 0.015]} />
            <meshStandardMaterial color="#111512" />
          </mesh>
          {/* Subtle streetwear brow line */}
          <mesh position={[0, 0.075, 0.154]}>
            <boxGeometry args={[0.2, 0.018, 0.015]} />
            <meshStandardMaterial color={hairColor} />
          </mesh>

          {/* Hairstyles — Male vs Female */}
          {isFemale ? (
            <>
              <mesh position={[0, 0.145, -0.01]} castShadow>
                <boxGeometry args={[0.34, 0.11, 0.33]} />
                <meshStandardMaterial color={hairColor} roughness={0.75} />
              </mesh>
              {/* Sleek bob sides */}
              <mesh position={[-0.165, 0.01, -0.02]} castShadow>
                <boxGeometry args={[0.05, 0.28, 0.29]} />
                <meshStandardMaterial color={hairColor} roughness={0.75} />
              </mesh>
              <mesh position={[0.165, 0.01, -0.02]} castShadow>
                <boxGeometry args={[0.05, 0.28, 0.29]} />
                <meshStandardMaterial color={hairColor} roughness={0.75} />
              </mesh>
              {/* High ponytail */}
              <mesh position={[0, 0.08, -0.21]} rotation={[0.35, 0, 0]} castShadow>
                <boxGeometry args={[0.13, 0.26, 0.12]} />
                <meshStandardMaterial color={hairColor} roughness={0.75} />
              </mesh>
              {/* Lime hair band accent */}
              <mesh position={[0, 0.16, -0.17]}>
                <boxGeometry args={[0.14, 0.04, 0.05]} />
                <meshStandardMaterial color={outfit.accentColor} />
              </mesh>
            </>
          ) : (
            <>
              <mesh position={[0, 0.16, -0.01]} castShadow>
                <boxGeometry args={[0.33, 0.11, 0.32]} />
                <meshStandardMaterial color={hairColor} roughness={0.75} />
              </mesh>
              {/* Textured angular front quiff */}
              <mesh position={[0, 0.19, 0.1]} rotation={[-0.25, 0, 0]} castShadow>
                <boxGeometry args={[0.28, 0.09, 0.15]} />
                <meshStandardMaterial color={hairColor} roughness={0.75} />
              </mesh>
              {/* Back fade */}
              <mesh position={[0, 0.04, -0.155]}>
                <boxGeometry args={[0.3, 0.18, 0.04]} />
                <meshStandardMaterial color="#1f2421" roughness={0.85} />
              </mesh>
            </>
          )}
        </group>
      </group>
    </group>
  );
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = b - a;
  while (diff < -Math.PI) diff += Math.PI * 2;
  while (diff > Math.PI) diff -= Math.PI * 2;
  return a + diff * Math.min(1, t);
}
