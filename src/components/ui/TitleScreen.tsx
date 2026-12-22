import { Award, Flashlight, Play, Settings, Shirt, UserCheck } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

interface TitleScreenProps {
  onStartNightCheck?: () => void;
}

export function TitleScreen({ onStartNightCheck }: TitleScreenProps) {
  const setScreen = useGameStore((s) => s.setScreen);
  const startScenario = useGameStore((s) => s.startScenario);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);
  const runsCompleted = useGameStore((s) => s.runsCompleted);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 md:p-10">
      {/* Top strip */}
      <div className="pointer-events-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="brutal-tag brutal-tag-lime">3D LIFE SIM</span>
          <span className="brutal-tag">LVL {level}</span>
          <span className="brutal-tag">{coins} COINS</span>
        </div>
        <button
          onClick={() => setSettingsOpen(true)}
          className="brutal-btn px-3 py-2 text-xs"
          aria-label="Open settings"
        >
          <Settings className="h-4 w-4" /> Settings
        </button>
      </div>

      {/* Main bold brutalist title lockup */}
      <div className="pointer-events-auto max-w-xl">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#B7FF72]">
          OOPS! SERIES · EDITION 02
        </p>
        <h1 className="mt-2 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight text-[#F1F2E9] md:text-7xl">
          OOPS!
          <br />
          <span className="bg-[#B7FF72] px-2 text-[#111512]">JUST ONE</span>
          <br />
          MORE.
        </h1>
        <p className="mt-4 max-w-md border-l-4 border-[#B7FF72] bg-[#18251D]/90 px-3 py-2 font-mono text-xs text-[#F1F2E9] md:text-sm">
          One more minute. One more reel. There goes your time.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={() => setScreen('scenario_select')}
            className="brutal-btn brutal-btn-primary px-6 py-3 text-sm"
          >
            <Play className="h-4 w-4 fill-current" /> Play
          </button>
          {onStartNightCheck && (
            <button
              onClick={onStartNightCheck}
              className="brutal-btn border-[#B7FF72] px-4 py-3 text-xs text-[#B7FF72]"
            >
              <Flashlight className="h-4 w-4" /> Night Check
            </button>
          )}
          <button
            onClick={() => startScenario('daily_routine')}
            className="brutal-btn px-4 py-3 text-xs"
          >
            {runsCompleted > 0 ? 'Continue Day' : 'Quick Start'}
          </button>
          <button
            onClick={() => setScreen('character_select')}
            className="brutal-btn px-4 py-3 text-xs"
          >
            <UserCheck className="h-4 w-4" /> Character
          </button>
          <button
            onClick={() => setScreen('customise')}
            className="brutal-btn px-4 py-3 text-xs"
          >
            <Shirt className="h-4 w-4" /> Style & Room
          </button>
          <button
            onClick={() => setScreen('progress')}
            className="brutal-btn px-4 py-3 text-xs"
          >
            <Award className="h-4 w-4" /> Progress
          </button>
        </div>
      </div>

      {/* Bottom minimal note */}
      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#737B70]">
        <span>WASD / Click beacons to move · 3D Car Mini-Game inside</span>
        <span className="hidden md:inline">No real social feeds · Local save</span>
      </div>
    </div>
  );
}
