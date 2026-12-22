import { Home, Play, RotateCcw, Settings } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

export function PauseMenu() {
  const paused = useGameStore((s) => s.paused);
  const setPaused = useGameStore((s) => s.setPaused);
  const restartScenario = useGameStore((s) => s.restartScenario);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const setScreen = useGameStore((s) => s.setScreen);

  if (!paused) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#111512]/80 p-4">
      <div className="brutal-panel-lime w-full max-w-sm p-6">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
          Clock Paused
        </p>
        <h2 className="mt-1 text-3xl font-bold uppercase">Paused</h2>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            onClick={() => setPaused(false)}
            className="brutal-btn brutal-btn-primary w-full py-2.5 text-xs"
          >
            <Play className="h-4 w-4 fill-current" /> Resume
          </button>
          <button onClick={restartScenario} className="brutal-btn w-full py-2.5 text-xs">
            <RotateCcw className="h-4 w-4" /> Restart Scenario
          </button>
          <button onClick={() => setSettingsOpen(true)} className="brutal-btn w-full py-2.5 text-xs">
            <Settings className="h-4 w-4" /> Settings
          </button>
          <button onClick={() => setScreen('title')} className="brutal-btn w-full py-2.5 text-xs">
            <Home className="h-4 w-4" /> Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
