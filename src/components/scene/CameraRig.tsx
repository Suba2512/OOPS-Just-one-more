import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ACTIVITIES } from '../../data/activities';
import { useGameStore } from '../../store/useGameStore';

interface CameraRigProps {
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  nightMode?: boolean;
}

export function CameraRig({ playerPosRef, nightMode = false }: CameraRigProps) {
  const { camera } = useThree();
  const targetRef = useRef(new THREE.Vector3(0, 1, 0));
  const desiredPos = useRef(new THREE.Vector3(0, 5.5, 9));
  const screen = useGameStore((s) => s.screen);
  const activeActivity = useGameStore((s) => s.activeActivity);
  const characterArrived = useGameStore((s) => s.characterArrived);
  const reduceMotion = useGameStore((s) => s.reduceMotion);

  useFrame((state, rawDelta) => {
    const dt = reduceMotion ? 1 : Math.min(rawDelta, 0.05) * 4.2;
    const t = state.clock.getElapsedTime();
    const p = playerPosRef.current;

    if (!nightMode && (screen === 'title' || screen === 'scenario_select' || screen === 'progress' || screen === 'results')) {
      // Architectural slow drift overlooking the brutalist apartment
      desiredPos.current.set(Math.sin(t * 0.12) * 3.5, 6.2, 10.2 + Math.cos(t * 0.12) * 1.1);
      targetRef.current.lerp(new THREE.Vector3(0, 0.6, -0.4), dt);
    } else if (screen === 'character_select' || screen === 'customise') {
      // Tight portrait showcase on the streetwear character
      desiredPos.current.set(p.x + 1.2, p.y + 1.45, p.z + 3.1);
      targetRef.current.lerp(new THREE.Vector3(p.x, p.y + 0.95, p.z), dt);
    } else if (activeActivity !== 'idle' && characterArrived) {
      // Activity-focused framing so player clearly sees their character performing the activity
      const def = ACTIVITIES[activeActivity];
      desiredPos.current.set(
        def.stationPos[0] + def.cameraOffset[0],
        def.stationPos[1] + def.cameraOffset[1],
        def.stationPos[2] + def.cameraOffset[2]
      );
      targetRef.current.lerp(
        new THREE.Vector3(
          (def.stationPos[0] + def.stationLookAt[0]) * 0.5,
          1.0,
          (def.stationPos[2] + def.stationLookAt[2]) * 0.5
        ),
        dt
      );
    } else {
      // Smooth third-person follow camera inside the apartment
      desiredPos.current.set(p.x * 0.65, 5.4, p.z + 6.9);
      targetRef.current.lerp(new THREE.Vector3(p.x, 0.9, p.z - 0.6), dt);
    }

    camera.position.lerp(desiredPos.current, dt);
    camera.lookAt(targetRef.current);
  });

  return null;
}
