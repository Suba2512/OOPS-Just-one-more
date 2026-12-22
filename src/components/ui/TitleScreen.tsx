import { Play, Settings } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

interface TitleScreenProps {
  onStartNightCheck?: () => void;
}

export function TitleScreen({ onStartNightCheck }: TitleScreenProps) {
  const setScreen = useGameStore((s) => s.setScreen);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-12">
      {/* Minimal top bar */}
      <div className="pointer-events-auto flex items-center justify-between">
        <span className="brutal-tag brutal-tag-lime">2:47 AM · APARTMENT 4B</span>
        <button
          onClick={() => setSettingsOpen(true)}
          className="brutal-btn px-3 py-2 text-xs"
          aria-label="Open settings"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>

      {/* Single razor-sharp hero focus — zero clutter */}
      <div className="pointer-events-auto max-w-xl">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-[#B7FF72]">
          OOPS! I FORGOT.
        </p>
        <h1 className="mt-2 font-display text-5xl font-bold uppercase leading-[0.9] tracking-tight text-[#F1F2E9] md:text-7xl">
          NO
          <br />
          <span className="bg-[#B7FF72] px-2 text-[#111512]">GHOSTS.</span>
        </h1>
        <p className="mt-4 max-w-md border-l-4 border-[#B7FF72] bg-[#18251D]/90 px-3 py-2 font-mono text-xs leading-relaxed text-[#F1F2E9] md:text-sm">
          The lights are flickering and something is dripping in the dark. Walk the apartment. Fix what you forgot before Panic hits 100%.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <button
            onClick={() => (onStartNightCheck ? onStartNightCheck() : setScreen('scenario_select'))}
            className="brutal-btn brutal-btn-primary px-8 py-4 text-base"
          >
            <Play className="h-5 w-5 fill-current" /> Play
          </button>
          <button
            onClick={() => setScreen('scenario_select')}
            className="font-mono text-xs font-bold uppercase tracking-wider text-[#737B70] underline decoration-[#737B70] underline-offset-4 hover:text-[#B7FF72]"
          >
            Day Scenarios
          </button>
        </div>
      </div>

      <div className="font-mono text-[11px] uppercase tracking-wider text-[#737B70]">
        WASD / Arrows to move · Press E when near a sound · Headphones recommended
      </div>
    </div>
  );
}
