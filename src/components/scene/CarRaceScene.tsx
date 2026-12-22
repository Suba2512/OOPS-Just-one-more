import { useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sound } from '../../systems/audio';

export interface CarRaceStats {
  score: number;
  speed: number;
  timeLeft: number;
  crashed: boolean;
  finished: boolean;
  lane: number;
}

interface CarRaceSceneProps {
  running: boolean;
  roundKey: number;
  steerInputRef: React.MutableRefObject<number>; // -1 left, 0 none, 1 right
  onStats: (stats: CarRaceStats) => void;
  onRoundEnd: (score: number, crashed: boolean) => void;
}

interface ObstacleData {
  id: number;
  lane: number; // -1, 0, 1
  z: number;
  type: 'block' | 'coin';
  collected?: boolean;
}

const LANE_WIDTH = 2.1;
const ROUND_SECONDS = 25;

function RaceWorld({
  running,
  roundKey,
  steerInputRef,
  onStats,
  onRoundEnd,
}: CarRaceSceneProps) {
  const carRef = useRef<THREE.Group>(null);
  const roadMarkRef = useRef<THREE.Group>(null);
  const obsGroupRef = useRef<THREE.Group>(null);

  const stateRef = useRef({
    lane: 0,
    carX: 0,
    speed: 14,
    score: 0,
    timeLeft: ROUND_SECONDS,
    crashed: false,
    finished: false,
    spawnTimer: 0,
    steerCooldown: 0,
    reportTimer: 0,
    nextId: 1,
    obstacles: [] as ObstacleData[],
  });

  // Reset round
  useEffect(() => {
    stateRef.current = {
      lane: 0,
      carX: 0,
      speed: 14,
      score: 0,
      timeLeft: ROUND_SECONDS,
      crashed: false,
      finished: false,
      spawnTimer: 0.4,
      steerCooldown: 0,
      reportTimer: 0,
      nextId: 1,
      obstacles: [],
    };
    onStats({
      score: 0,
      speed: 14,
      timeLeft: ROUND_SECONDS,
      crashed: false,
      finished: false,
      lane: 0,
    });
  }, [roundKey, onStats]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const st = stateRef.current;

    if (!running || st.crashed || st.finished) {
      if (carRef.current) carRef.current.position.x = THREE.MathUtils.lerp(carRef.current.position.x, st.carX, dt * 10);
      return;
    }

    // Handle discrete lane steering cleanly
    st.steerCooldown = Math.max(0, st.steerCooldown - dt);
    if (steerInputRef.current !== 0 && st.steerCooldown <= 0) {
      const nextLane = THREE.MathUtils.clamp(st.lane + steerInputRef.current, -1, 1);
      if (nextLane !== st.lane) {
        st.lane = nextLane;
        sound.click();
      }
      st.steerCooldown = 0.16;
    }
    st.carX = THREE.MathUtils.lerp(st.carX, st.lane * LANE_WIDTH, dt * 14);

    // Speed ramp + timer
    st.speed = Math.min(28, 14 + (ROUND_SECONDS - st.timeLeft) * 0.55);
    st.timeLeft = Math.max(0, st.timeLeft - dt);
    st.score += dt * 4.5;

    // Move road markings
    if (roadMarkRef.current) {
      roadMarkRef.current.position.z += st.speed * dt;
      if (roadMarkRef.current.position.z > 4) {
        roadMarkRef.current.position.z -= 4;
      }
    }

    // Spawn obstacles / lime pickups
    st.spawnTimer -= dt;
    if (st.spawnTimer <= 0) {
      st.spawnTimer = Math.max(0.55, 1.15 - (st.speed - 14) * 0.035);
      const lane = Math.floor(Math.random() * 3) - 1;
      const isCoin = Math.random() < 0.34;
      st.obstacles.push({ id: st.nextId++, lane, z: -48, type: isCoin ? 'coin' : 'block' });
      // Occasionally spawn a second blocker so dodging stays exciting (always leaves >=1 lane open)
      if (!isCoin && Math.random() < 0.4) {
        const other = [-1, 0, 1].filter((l) => l !== lane)[Math.floor(Math.random() * 2)];
        st.obstacles.push({ id: st.nextId++, lane: other, z: -48, type: 'block' });
      }
    }

    // Advance obstacles & collision check
    for (const o of st.obstacles) {
      o.z += st.speed * dt;
      if (o.collected) continue;
      if (o.z > -1.3 && o.z < 1.3 && Math.abs(o.lane * LANE_WIDTH - st.carX) < 1.05) {
        if (o.type === 'coin') {
          o.collected = true;
          st.score += 18;
          sound.coin();
        } else {
          st.crashed = true;
          sound.crash();
          onStats({
            score: Math.round(st.score),
            speed: Math.round(st.speed * 5),
            timeLeft: st.timeLeft,
            crashed: true,
            finished: false,
            lane: st.lane,
          });
          onRoundEnd(Math.round(st.score), true);
          return;
        }
      }
    }
    st.obstacles = st.obstacles.filter((o) => o.z < 8 && !o.collected);

    // Sync car mesh
    if (carRef.current) {
      carRef.current.position.x = st.carX;
      carRef.current.rotation.z = (st.carX - st.lane * LANE_WIDTH) * 0.08;
    }

    // Sync obstacle meshes directly
    if (obsGroupRef.current) {
      const children = obsGroupRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const obs = st.obstacles[i];
        const mesh = children[i] as THREE.Mesh;
        if (!obs) {
          mesh.visible = false;
          continue;
        }
        mesh.visible = true;
        mesh.position.set(obs.lane * LANE_WIDTH, obs.type === 'coin' ? 0.65 : 0.72, obs.z);
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (obs.type === 'coin') {
          mat.color.set('#B7FF72');
          mat.emissive.set('#B7FF72');
          mat.emissiveIntensity = 1.0;
          mesh.scale.set(0.6, 0.6, 0.6);
          mesh.rotation.y += dt * 4;
        } else {
          mat.color.set('#F1F2E9');
          mat.emissive.set('#18251D');
          mat.emissiveIntensity = 0.25;
          mesh.scale.set(1.25, 1.0, 1.0);
          mesh.rotation.y = 0;
        }
      }
    }

    // Finish round
    if (st.timeLeft <= 0) {
      st.finished = true;
      sound.complete();
      onStats({
        score: Math.round(st.score + 40),
        speed: Math.round(st.speed * 5),
        timeLeft: 0,
        crashed: false,
        finished: true,
        lane: st.lane,
      });
      onRoundEnd(Math.round(st.score + 40), false);
      return;
    }

    st.reportTimer += dt;
    if (st.reportTimer >= 0.08) {
      st.reportTimer = 0;
      onStats({
        score: Math.round(st.score),
        speed: Math.round(st.speed * 5),
        timeLeft: st.timeLeft,
        crashed: false,
        finished: false,
        lane: st.lane,
      });
    }
  });

  // Pre-allocate obstacle pool for crisp 60fps performance
  const poolIndices = Array.from({ length: 24 }, (_, i) => i);
  const stripIndices = Array.from({ length: 16 }, (_, i) => i);

  return (
    <>
      <color attach="background" args={['#111512']} />
      <fog attach="fog" args={['#111512', 14, 52]} />
      <ambientLight intensity={0.7} color="#F1F2E9" />
      <directionalLight position={[5, 12, 6]} intensity={1.3} color="#F1F2E9" />

      {/* Brutalist highway slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]}>
        <planeGeometry args={[7.4, 70]} />
        <meshStandardMaterial color="#18251D" roughness={0.92} />
      </mesh>

      {/* Road edge lime rails */}
      <mesh position={[-3.75, 0.22, -20]}>
        <boxGeometry args={[0.22, 0.44, 70]} />
        <meshStandardMaterial color="#B7FF72" emissive="#B7FF72" emissiveIntensity={0.45} />
      </mesh>
      <mesh position={[3.75, 0.22, -20]}>
        <boxGeometry args={[0.22, 0.44, 70]} />
        <meshStandardMaterial color="#B7FF72" emissive="#B7FF72" emissiveIntensity={0.45} />
      </mesh>

      {/* Architectural brutalist pylons framing the highway */}
      {[-12, -24, -36, -48].map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[-5.2, 3, 0]}>
            <boxGeometry args={[1.1, 6, 1.1]} />
            <meshStandardMaterial color="#252E28" />
          </mesh>
          <mesh position={[5.2, 3, 0]}>
            <boxGeometry args={[1.1, 6, 1.1]} />
            <meshStandardMaterial color="#252E28" />
          </mesh>
        </group>
      ))}

      {/* Moving lane dashed markings */}
      <group ref={roadMarkRef}>
        {stripIndices.map((i) => (
          <group key={i} position={[0, 0.02, -i * 4 + 4]}>
            <mesh position={[-1.05, 0, 0]}>
              <boxGeometry args={[0.1, 0.02, 1.6]} />
              <meshStandardMaterial color="#737B70" />
            </mesh>
            <mesh position={[1.05, 0, 0]}>
              <boxGeometry args={[0.1, 0.02, 1.6]} />
              <meshStandardMaterial color="#737B70" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Player Brutalist Wedge Car */}
      <group ref={carRef} position={[0, 0, 0]}>
        <mesh position={[0, 0.36, 0]} castShadow>
          <boxGeometry args={[1.32, 0.42, 2.3]} />
          <meshStandardMaterial color="#B7FF72" roughness={0.35} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.72, 0.12]}>
          <boxGeometry args={[1.02, 0.34, 1.15]} />
          <meshStandardMaterial color="#111512" roughness={0.3} />
        </mesh>
        {/* Taillights */}
        <mesh position={[-0.44, 0.42, 1.16]}>
          <boxGeometry args={[0.28, 0.1, 0.05]} />
          <meshStandardMaterial color="#F1F2E9" emissive="#F1F2E9" emissiveIntensity={1.4} />
        </mesh>
        <mesh position={[0.44, 0.42, 1.16]}>
          <boxGeometry args={[0.28, 0.1, 0.05]} />
          <meshStandardMaterial color="#F1F2E9" emissive="#F1F2E9" emissiveIntensity={1.4} />
        </mesh>
        {/* Wheels */}
        {[
          [-0.68, 0.22, -0.7],
          [0.68, 0.22, -0.7],
          [-0.68, 0.22, 0.7],
          [0.68, 0.22, 0.7],
        ].map((p, idx) => (
          <mesh key={idx} position={p as [number, number, number]}>
            <boxGeometry args={[0.24, 0.44, 0.5]} />
            <meshStandardMaterial color="#111512" />
          </mesh>
        ))}
      </group>

      {/* Obstacle & Coin Pool */}
      <group ref={obsGroupRef}>
        {poolIndices.map((idx) => (
          <mesh key={idx} visible={false}>
            <boxGeometry args={[1.1, 1.35, 1.1]} />
            <meshStandardMaterial color="#F1F2E9" />
          </mesh>
        ))}
      </group>
    </>
  );
}

export function CarRaceCanvas(props: CarRaceSceneProps) {
  return (
    <Canvas camera={{ position: [0, 3.8, 6.4], fov: 56 }} dpr={[1, 1.5]}>
      <RaceWorld {...props} />
    </Canvas>
  );
}
