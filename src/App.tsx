import { Suspense, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ApartmentScene } from './components/scene/ApartmentScene';
import { CameraRig } from './components/scene/CameraRig';
import { PlayerCharacter } from './components/scene/PlayerCharacter';
import { CharacterSelect } from './components/ui/CharacterSelect';
import { CustomisationScreen } from './components/ui/CustomisationScreen';
import { GameHUD } from './components/ui/GameHUD';
import { PauseMenu } from './components/ui/PauseMenu';
import { ProgressScreen } from './components/ui/ProgressScreen';
import { ResultsScreen } from './components/ui/ResultsScreen';
import { ScenarioSelect } from './components/ui/ScenarioSelect';
import { SettingsModal } from './components/ui/SettingsModal';
import { TitleScreen } from './components/ui/TitleScreen';
import { ACTIVITY_LIST } from './data/activities';
import { useGameStore } from './store/useGameStore';
import { sound } from './systems/audio';

export function App() {
  const screen = useGameStore((s) => s.screen);
  const paused = useGameStore((s) => s.paused);
  const muted = useGameStore((s) => s.muted);
  const setPaused = useGameStore((s) => s.setPaused);
  const requestActivity = useGameStore((s) => s.requestActivity);

  const playerPosRef = useRef(new THREE.Vector3(0, 0, 0.2));
  const playerYawRef = useRef(0);
  const keysRef = useRef<Record<string, boolean>>({});
  const mobileMoveRef = useRef({ x: 0, z: 0 });

  useEffect(() => {
    sound.setMuted(muted);
  }, [muted]);

  // Global keyboard shortcuts (movement + Escape pause + 1-7 activity switch)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      if (e.code === 'Escape' && screen === 'playing') {
        setPaused(!paused);
      }
      if (screen === 'playing' && !paused) {
        const match = ACTIVITY_LIST.find((a) => `Digit${a.keyHint}` === e.code);
        if (match) requestActivity(match.id);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [screen, paused, setPaused, requestActivity]);

  return (
    <ErrorBoundary>
      <div className="relative h-full w-full overflow-hidden bg-[#111512]">
        {/* Persistent live 3D Brutalist Apartment World */}
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [0, 6.2, 10.2], fov: 46, near: 0.1, far: 80 }}
        >
          <Suspense fallback={null}>
            <ApartmentScene>
              <PlayerCharacter
                playerPosRef={playerPosRef}
                playerYawRef={playerYawRef}
                keysRef={keysRef}
                mobileMoveRef={mobileMoveRef}
              />
            </ApartmentScene>
            <CameraRig playerPosRef={playerPosRef} />
          </Suspense>
        </Canvas>

        {/* Active Screen Overlay */}
        {screen === 'title' && <TitleScreen />}
        {screen === 'character_select' && <CharacterSelect />}
        {screen === 'scenario_select' && <ScenarioSelect />}
        {screen === 'playing' && <GameHUD mobileMoveRef={mobileMoveRef} />}
        {screen === 'customise' && <CustomisationScreen />}
        {screen === 'progress' && <ProgressScreen />}
        {screen === 'results' && <ResultsScreen />}

        <PauseMenu />
        <SettingsModal />
      </div>
    </ErrorBoundary>
  );
}

export default App;
