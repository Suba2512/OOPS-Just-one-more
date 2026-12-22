import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ACTIVITY_LIST } from '../../data/activities';
import { useGameStore } from '../../store/useGameStore';
import { ActivityId } from '../../types/game';

interface ApartmentSceneProps {
  children?: React.ReactNode;
  nightMode?: boolean;
  nightFixedIds?: string[];
  playerPosRef?: React.MutableRefObject<THREE.Vector3>;
}

export function ApartmentScene({ children, nightMode = false, nightFixedIds = [], playerPosRef }: ApartmentSceneProps) {
  const flickerLightRef = useRef<THREE.PointLight>(null);
  const flashlightRef = useRef<THREE.PointLight>(null);
  const allNightFixed = nightMode && nightFixedIds.length >= 4;

  useFrame((state) => {
    if (flickerLightRef.current) {
      if (nightMode && !allNightFixed) {
        const t = state.clock.getElapsedTime();
        const glitch = Math.sin(t * 27) * Math.sin(t * 8.1) > 0.62 ? 0.08 : 1;
        flickerLightRef.current.intensity = 2.0 * glitch;
      } else {
        flickerLightRef.current.intensity = 0.7;
      }
    }
    if (flashlightRef.current && playerPosRef) {
      flashlightRef.current.position.set(
        playerPosRef.current.x,
        1.8,
        playerPosRef.current.z + 0.35
      );
      flashlightRef.current.intensity = nightMode && !allNightFixed ? 2.6 : 0;
    }
  });
  const enabledDecor = useGameStore((s) => s.enabledDecor);
  const alarmActive = useGameStore((s) => s.alarmActive);
  const activeActivity = useGameStore((s) => s.activeActivity);
  const screen = useGameStore((s) => s.screen);
  const requestActivity = useGameStore((s) => s.requestActivity);

  const hasLamp = enabledDecor.includes('decor_lamp');
  const hasRug = enabledDecor.includes('decor_rug');
  const hasPlant = enabledDecor.includes('decor_plant');
  const hasPoster = enabledDecor.includes('decor_poster');
  const hasShelfLight = enabledDecor.includes('decor_shelf_light');

  return (
    <group>
      {/* Background / Atmos */}
      <color attach="background" args={['#111512']} />
      <fog attach="fog" args={['#111512', 14, 30]} />

      {/* Lighting — moody brutalist industrial; real darkness + moving flashlight in Night Check */}
      <ambientLight intensity={nightMode && !allNightFixed ? 0.04 : 0.48} color="#DCE3D6" />
      <directionalLight
        position={[7, 11, 6]}
        intensity={nightMode && !allNightFixed ? 0.1 : 1.35}
        color="#F1F2E9"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0005}
      />
      {/* Player moving flashlight glow in dark Night Check mode */}
      <pointLight
        ref={flashlightRef}
        position={[0, 1.8, 0.3]}
        intensity={0}
        distance={6.5}
        decay={1.8}
        color="#F1F2E9"
      />
      <pointLight
        ref={flickerLightRef}
        position={[0.3, 2.3, 3.6]}
        intensity={0.7}
        distance={8}
        color="#B7FF72"
      />
      <pointLight position={[-4.1, 2.2, -3.2]} intensity={nightMode && !allNightFixed ? 0.8 : 1.1} distance={6} color="#B7FF72" />
      <pointLight position={[3.8, 2.4, -2.8]} intensity={nightMode && !allNightFixed ? 0.25 : 0.7} distance={6} color="#F1F2E9" />
      <pointLight position={[3.0, 2.2, 3.0]} intensity={nightMode && !allNightFixed ? 0.3 : 0.6} distance={7} color="#737B70" />

      {/* MAIN FLOOR — Brutalist dark concrete slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[14, 10, 0.08]} />
        <meshStandardMaterial color="#18251D" roughness={0.9} metalness={0.05} />
      </mesh>
      {/* Subtle architectural floor grid lines */}
      <gridHelper args={[14, 14, '#2A3A2F', '#202E25']} position={[0, 0.025, 0]} />

      {/* PERIMETER CONCRETE WALLS (back + left + right cutaway) */}
      <mesh position={[0, 1.8, -4.9]} receiveShadow castShadow>
        <boxGeometry args={[14, 3.6, 0.28]} />
        <meshStandardMaterial color="#2A322C" roughness={0.92} />
      </mesh>
      <mesh position={[-6.9, 1.8, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.28, 3.6, 10]} />
        <meshStandardMaterial color="#252C27" roughness={0.92} />
      </mesh>
      <mesh position={[6.9, 1.8, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.28, 3.6, 10]} />
        <meshStandardMaterial color="#252C27" roughness={0.92} />
      </mesh>
      {/* Wall top dark trim */}
      <mesh position={[0, 3.65, -4.9]}>
        <boxGeometry args={[14.2, 0.14, 0.36]} />
        <meshStandardMaterial color="#111512" />
      </mesh>

      {/* Low zone divider column between study/gaming and bedroom */}
      <mesh position={[1.4, 1.15, -3.5]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 2.3, 2.6]} />
        <meshStandardMaterial color="#3A433C" roughness={0.9} />
      </mesh>

      {/* ===== ZONE 1: STUDY DESK (back-left) ===== */}
      <group position={[-4.1, 0, -3.65]}>
        {/* Slab desktop */}
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.08, 0.9]} />
          <meshStandardMaterial color="#737B70" roughness={0.8} />
        </mesh>
        {/* Legs */}
        <mesh position={[-0.95, 0.38, 0]} castShadow>
          <boxGeometry args={[0.1, 0.76, 0.8]} />
          <meshStandardMaterial color="#111512" />
        </mesh>
        <mesh position={[0.95, 0.38, 0]} castShadow>
          <boxGeometry args={[0.1, 0.76, 0.8]} />
          <meshStandardMaterial color="#111512" />
        </mesh>
        {/* Laptop / Study Monitor */}
        <mesh position={[0, 1.1, -0.22]} castShadow>
          <boxGeometry args={[0.92, 0.56, 0.05]} />
          <meshStandardMaterial color="#111512" />
        </mesh>
        <mesh position={[0, 1.1, -0.19]}>
          <boxGeometry args={[0.84, 0.48, 0.02]} />
          <meshStandardMaterial
            color="#18251D"
            emissive="#B7FF72"
            emissiveIntensity={activeActivity === 'study' ? 0.95 : 0.25}
          />
        </mesh>
        {/* Books stack */}
        <mesh position={[-0.75, 0.88, 0.08]} castShadow>
          <boxGeometry args={[0.32, 0.14, 0.24]} />
          <meshStandardMaterial color="#F1F2E9" roughness={0.75} />
        </mesh>
        <mesh position={[-0.75, 0.98, 0.08]} rotation={[0, 0.2, 0]} castShadow>
          <boxGeometry args={[0.28, 0.07, 0.22]} />
          <meshStandardMaterial color="#B7FF72" roughness={0.6} />
        </mesh>
        {/* Desk Chair */}
        <mesh position={[0, 0.44, 0.82]} castShadow>
          <boxGeometry args={[0.58, 0.08, 0.58]} />
          <meshStandardMaterial color="#111512" />
        </mesh>
        <mesh position={[0, 0.72, 1.07]} castShadow>
          <boxGeometry args={[0.58, 0.52, 0.08]} />
          <meshStandardMaterial color="#18251D" />
        </mesh>
        <mesh position={[0, 0.22, 0.82]}>
          <cylinderGeometry args={[0.05, 0.05, 0.44, 8]} />
          <meshStandardMaterial color="#737B70" />
        </mesh>
      </group>

      {/* ===== ZONE 2: CAR GAME RIG (back-center-left) ===== */}
      <group position={[-1.0, 0, -3.65]}>
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.9, 0.08, 0.95]} />
          <meshStandardMaterial color="#111512" roughness={0.6} />
        </mesh>
        <mesh position={[-0.82, 0.38, 0]} castShadow>
          <boxGeometry args={[0.1, 0.76, 0.82]} />
          <meshStandardMaterial color="#737B70" />
        </mesh>
        <mesh position={[0.82, 0.38, 0]} castShadow>
          <boxGeometry args={[0.1, 0.76, 0.82]} />
          <meshStandardMaterial color="#737B70" />
        </mesh>
        {/* Wide gaming monitor */}
        <mesh position={[0, 1.12, -0.22]} castShadow>
          <boxGeometry args={[1.38, 0.58, 0.06]} />
          <meshStandardMaterial color="#111512" />
        </mesh>
        <mesh position={[0, 1.12, -0.185]}>
          <boxGeometry args={[1.28, 0.5, 0.02]} />
          <meshStandardMaterial
            color="#111512"
            emissive="#B7FF72"
            emissiveIntensity={activeActivity === 'car_game' ? 1.25 : 0.42}
          />
        </mesh>
        {/* Racing wheel / controller block */}
        <mesh position={[0, 0.88, 0.18]} castShadow>
          <boxGeometry args={[0.45, 0.14, 0.25]} />
          <meshStandardMaterial color="#18251D" />
        </mesh>
        <mesh position={[0, 0.92, 0.3]}>
          <boxGeometry args={[0.32, 0.05, 0.05]} />
          <meshStandardMaterial color="#B7FF72" />
        </mesh>
        {/* Chair */}
        <mesh position={[0, 0.44, 0.82]} castShadow>
          <boxGeometry args={[0.62, 0.09, 0.6]} />
          <meshStandardMaterial color="#18251D" />
        </mesh>
        <mesh position={[0, 0.78, 1.09]} castShadow>
          <boxGeometry args={[0.62, 0.68, 0.09]} />
          <meshStandardMaterial color="#111512" />
        </mesh>
        <mesh position={[0, 1.08, 1.04]}>
          <boxGeometry args={[0.42, 0.05, 0.02]} />
          <meshStandardMaterial color="#B7FF72" />
        </mesh>
      </group>

      {/* ===== ZONE 3: BEDROOM (back-right) ===== */}
      <group position={[4.2, 0, -3.15]}>
        {/* Bed platform */}
        <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.34, 2.75]} />
          <meshStandardMaterial color="#111512" roughness={0.85} />
        </mesh>
        {/* Mattress */}
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.22, 2.55]} />
          <meshStandardMaterial color="#F1F2E9" roughness={0.9} />
        </mesh>
        {/* Blanket */}
        <mesh position={[0, 0.56, 0.42]} castShadow receiveShadow>
          <boxGeometry args={[2.14, 0.12, 1.72]} />
          <meshStandardMaterial color="#2C3D32" roughness={0.92} />
        </mesh>
        {/* Pillows */}
        <mesh position={[-0.48, 0.62, -0.88]} castShadow>
          <boxGeometry args={[0.78, 0.16, 0.46]} />
          <meshStandardMaterial color="#F1F2E9" />
        </mesh>
        <mesh position={[0.48, 0.62, -0.88]} castShadow>
          <boxGeometry args={[0.78, 0.16, 0.46]} />
          <meshStandardMaterial color="#F1F2E9" />
        </mesh>
        {/* Headboard */}
        <mesh position={[0, 0.78, -1.36]} castShadow>
          <boxGeometry args={[2.35, 1.15, 0.12]} />
          <meshStandardMaterial color="#737B70" roughness={0.9} />
        </mesh>
        {/* Bedside table + Alarm clock */}
        <mesh position={[-1.55, 0.28, -0.95]} castShadow>
          <boxGeometry args={[0.56, 0.56, 0.56]} />
          <meshStandardMaterial color="#111512" />
        </mesh>
        <AlarmClockMesh position={[-1.55, 0.64, -0.95]} active={alarmActive} />
      </group>

      {/* ===== ZONE 4: READING CORNER (front-left) ===== */}
      <group position={[-5.2, 0, 2.6]}>
        {/* Bookshelf */}
        <mesh position={[-0.95, 1.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.46, 2.2, 1.9]} />
          <meshStandardMaterial color="#111512" />
        </mesh>
        <mesh position={[-0.78, 0.65, 0]}>
          <boxGeometry args={[0.25, 0.28, 1.5]} />
          <meshStandardMaterial color="#737B70" />
        </mesh>
        <mesh position={[-0.78, 1.25, 0.15]}>
          <boxGeometry args={[0.25, 0.3, 1.1]} />
          <meshStandardMaterial color="#F1F2E9" />
        </mesh>
        <mesh position={[-0.78, 1.78, -0.2]}>
          <boxGeometry args={[0.25, 0.25, 0.9]} />
          <meshStandardMaterial color="#B7FF72" />
        </mesh>
        {/* Unlockable shelf light */}
        {hasShelfLight && (
          <mesh position={[-0.7, 1.52, 0]}>
            <boxGeometry args={[0.04, 0.04, 1.75]} />
            <meshStandardMaterial color="#B7FF72" emissive="#B7FF72" emissiveIntensity={1.6} />
          </mesh>
        )}
        {/* Brutalist Lounge Chair */}
        <mesh position={[0.4, 0.32, 0.2]} rotation={[0, 0.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.44, 0.9]} />
          <meshStandardMaterial color="#3A433C" roughness={0.85} />
        </mesh>
        <mesh position={[0.14, 0.65, 0.45]} rotation={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[0.92, 0.46, 0.18]} />
          <meshStandardMaterial color="#111512" />
        </mesh>
      </group>

      {/* ===== ZONE 5: LIVING ROOM — SOFA + PHONE + TV (front-right) ===== */}
      <group position={[3.2, 0, 2.5]}>
        {/* Sofa */}
        <mesh position={[0, 0.3, -0.85]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.44, 0.92]} />
          <meshStandardMaterial color="#39443C" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.66, -1.24]} castShadow>
          <boxGeometry args={[2.5, 0.56, 0.18]} />
          <meshStandardMaterial color="#18251D" />
        </mesh>
        {/* Coffee table */}
        <mesh position={[0, 0.25, 0.28]} castShadow receiveShadow>
          <boxGeometry args={[1.45, 0.14, 0.72]} />
          <meshStandardMaterial color="#737B70" />
        </mesh>
        {/* Phone glowing on table */}
        <mesh position={[-0.35, 0.34, 0.28]}>
          <boxGeometry args={[0.16, 0.03, 0.28]} />
          <meshStandardMaterial
            color="#111512"
            emissive="#B7FF72"
            emissiveIntensity={activeActivity === 'scroll' ? 1.4 : 0.45}
          />
        </mesh>
        {/* TV console + flat screen */}
        <mesh position={[0, 0.32, 1.75]} castShadow>
          <boxGeometry args={[2.1, 0.64, 0.5]} />
          <meshStandardMaterial color="#111512" />
        </mesh>
        <mesh position={[0, 1.25, 1.82]} castShadow>
          <boxGeometry args={[2.1, 1.15, 0.08]} />
          <meshStandardMaterial color="#111512" />
        </mesh>
        <mesh position={[0, 1.25, 1.77]}>
          <boxGeometry args={[1.92, 0.98, 0.02]} />
          <meshStandardMaterial
            color="#18251D"
            emissive="#B7FF72"
            emissiveIntensity={activeActivity === 'watch' ? 0.95 : 0.16}
          />
        </mesh>
      </group>

      {/* ===== ZONE 6: BATHROOM / PREP NOOK (front-center) ===== */}
      <group position={[0.3, 0, 4.1]}>
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.88, 0.65]} />
          <meshStandardMaterial color="#737B70" roughness={0.85} />
        </mesh>
        {/* Sink basin */}
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[0.7, 0.08, 0.44]} />
          <meshStandardMaterial color="#F1F2E9" roughness={0.4} />
        </mesh>
        {/* Mirror slab */}
        <mesh position={[0, 1.55, 0.25]}>
          <boxGeometry args={[1.1, 0.88, 0.06]} />
          <meshStandardMaterial color="#3A433C" metalness={0.75} roughness={0.18} />
        </mesh>
        {/* Lime water bottle accent */}
        <mesh position={[0.55, 0.98, -0.05]}>
          <cylinderGeometry args={[0.07, 0.07, 0.22, 10]} />
          <meshStandardMaterial color="#B7FF72" roughness={0.4} />
        </mesh>
      </group>

      {/* ===== UNLOCKABLE BRUTALIST DECOR ===== */}
      {hasRug && (
        <group position={[3.2, 0.03, 2.7]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[3.2, 2.0]} />
            <meshStandardMaterial color="#737B70" roughness={0.95} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
            <planeGeometry args={[2.8, 0.14]} />
            <meshStandardMaterial color="#B7FF72" />
          </mesh>
        </group>
      )}
      {hasLamp && (
        <group position={[-3.3, 0, 3.6]}>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.24, 0.28, 0.12, 8]} />
            <meshStandardMaterial color="#111512" />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 1.8, 8]} />
            <meshStandardMaterial color="#111512" />
          </mesh>
          <mesh position={[0, 1.82, 0]}>
            <boxGeometry args={[0.42, 0.26, 0.42]} />
            <meshStandardMaterial color="#F1F2E9" emissive="#B7FF72" emissiveIntensity={0.4} />
          </mesh>
        </group>
      )}
      {hasPlant && (
        <group position={[-6.0, 0, -2.5]}>
          <mesh position={[0, 0.3, 0]} castShadow>
            <boxGeometry args={[0.62, 0.6, 0.62]} />
            <meshStandardMaterial color="#737B70" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.85, 0]} castShadow>
            <boxGeometry args={[0.42, 0.56, 0.42]} />
            <meshStandardMaterial color="#2D4A36" roughness={0.8} />
          </mesh>
          <mesh position={[0.16, 1.15, 0.1]} rotation={[0.3, 0.4, 0.2]} castShadow>
            <boxGeometry args={[0.32, 0.45, 0.1]} />
            <meshStandardMaterial color="#42694A" roughness={0.8} />
          </mesh>
        </group>
      )}
      {hasPoster && (
        <group position={[-2.5, 2.35, -4.72]}>
          <mesh>
            <boxGeometry args={[2.1, 1.3, 0.06]} />
            <meshStandardMaterial color="#111512" />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[1.88, 1.08, 0.02]} />
            <meshStandardMaterial color="#B7FF72" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.055]}>
            <boxGeometry args={[1.45, 0.32, 0.01]} />
            <meshStandardMaterial color="#111512" />
          </mesh>
        </group>
      )}

      {/* Glowing pulsing 3D beacons for unresolved items in Night Check mode */}
      {nightMode &&
        !allNightFixed &&
        [
          { id: 'tap', label: 'BATHROOM TAP', pos: [0.3, 1.35, 3.85] as [number, number, number] },
          { id: 'lamp', label: 'STUDY MONITOR', pos: [-4.1, 1.55, -3.55] as [number, number, number] },
          { id: 'tv', label: 'LIVING ROOM TV', pos: [3.2, 1.9, 4.15] as [number, number, number] },
          { id: 'phone', label: 'PHONE', pos: [2.85, 1.0, 2.75] as [number, number, number] },
        ]
          .filter((item) => !nightFixedIds.includes(item.id))
          .map((item) => (
            <NightTargetBeacon key={item.id} label={item.label} position={item.pos} />
          ))}

      {/* Interactable electric-lime brutalist beacons in world */}
      {screen === 'playing' && !nightMode &&
        ACTIVITY_LIST.map((act) => (
          <ActivityBeacon
            key={act.id}
            id={act.id}
            label={act.shortLabel}
            position={act.beaconPos}
            active={activeActivity === act.id}
            onClick={() => requestActivity(act.id)}
          />
        ))}

      {children}
    </group>
  );
}

function AlarmClockMesh({ position, active }: { position: [number, number, number]; active: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const mat = ref.current.material as THREE.MeshStandardMaterial;
    if (active) {
      const pulse = (Math.sin(state.clock.getElapsedTime() * 12) + 1) * 0.5;
      mat.emissiveIntensity = 0.6 + pulse * 1.4;
      ref.current.position.y = position[1] + pulse * 0.03;
    } else {
      mat.emissiveIntensity = 0.35;
      ref.current.position.y = position[1];
    }
  });
  return (
    <mesh ref={ref} position={position} castShadow>
      <boxGeometry args={[0.28, 0.16, 0.14]} />
      <meshStandardMaterial color="#111512" emissive="#B7FF72" emissiveIntensity={0.4} />
    </mesh>
  );
}

function NightTargetBeacon({
  label,
  position,
}: {
  label: string;
  position: [number, number, number];
}) {
  const ref = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (ref.current) {
      ref.current.rotation.y = t * 2.2;
      ref.current.position.y = position[1] + Math.sin(t * 4) * 0.1;
    }
    if (ringRef.current) {
      const s = 1 + Math.sin(t * 5) * 0.28;
      ringRef.current.scale.set(s, s, 1);
    }
  });
  return (
    <group>
      <pointLight position={[position[0], position[1], position[2]]} intensity={1.8} distance={3.5} color="#B7FF72" />
      <mesh ref={ref} position={position}>
        <octahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial color="#B7FF72" emissive="#B7FF72" emissiveIntensity={2.0} />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[position[0], 0.05, position[2]]}>
        <ringGeometry args={[0.42, 0.54, 24]} />
        <meshBasicMaterial color="#B7FF72" side={THREE.DoubleSide} />
      </mesh>
      <Html position={[position[0], position[1] + 0.42, position[2]]} center distanceFactor={10}>
        <div className="whitespace-nowrap border-2 border-[#111512] bg-[#B7FF72] px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#111512] shadow-[2px_2px_0px_#111512]">
          {label}
        </div>
      </Html>
    </group>
  );
}

function ActivityBeacon({
  label,
  position,
  active,
  onClick,
}: {
  id: ActivityId;
  label: string;
  position: [number, number, number];
  active: boolean;
  onClick: () => void;
}) {
  const markerRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!markerRef.current) return;
    const t = state.clock.getElapsedTime();
    markerRef.current.rotation.y = t * 1.4;
    markerRef.current.position.y = position[1] + Math.sin(t * 2.5) * 0.08;
  });

  return (
    <group>
      <mesh ref={markerRef} position={position} onClick={(e) => { e.stopPropagation(); onClick(); }}>
        <octahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial
          color={active ? '#B7FF72' : '#737B70'}
          emissive={active ? '#B7FF72' : '#18251D'}
          emissiveIntensity={active ? 1.2 : 0.3}
          roughness={0.3}
        />
      </mesh>
      <Html position={[position[0], position[1] + 0.36, position[2]]} center distanceFactor={11}>
        <button
          onClick={onClick}
          className={`whitespace-nowrap border px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
            active
              ? 'border-[#111512] bg-[#B7FF72] text-[#111512]'
              : 'border-[#737B70] bg-[#18251D]/90 text-[#F1F2E9] hover:border-[#B7FF72] hover:text-[#B7FF72]'
          }`}
        >
          {label}
        </button>
      </Html>
    </group>
  );
}
