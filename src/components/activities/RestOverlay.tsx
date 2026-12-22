import { BatteryCharging, Moon, X } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

export function RestOverlay() {
  const status = useGameStore((s) => s.status);
  const recordRestBlock = useGameStore((s) => s.recordRestBlock);
  const cancelActivity = useGameStore((s) => s.cancelActivity);
  const requestActivity = useGameStore((s) => s.requestActivity);

  return (
    <div className="pointer-events-auto brutal-panel-lime w-full max-w-sm p-4">
      <div className="flex items-center justify-between border-b border-[#737B70] pb-2">
        <div className="flex items-center gap-2">
          <Moon className="h-4 w-4 text-[#B7FF72]" />
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
            Rest Mode
          </span>
        </div>
        <button
          onClick={cancelActivity}
          className="border border-[#737B70] p-1 text-[#F1F2E9] hover:border-[#B7FF72] hover:text-[#B7FF72]"
          aria-label="Get up"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[#F1F2E9]">
        Rest is part of a good routine—not a failure. Take an intentional recharge block before burning out.
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs">
        <div className="border border-[#737B70] bg-[#111512] p-2">
          <span className="text-[10px] uppercase text-[#737B70]">Energy</span>
          <p className="text-lg font-bold text-[#B7FF72]">{status.energy}%</p>
        </div>
        <div className="border border-[#737B70] bg-[#111512] p-2">
          <span className="text-[10px] uppercase text-[#737B70]">Health</span>
          <p className="text-lg font-bold text-[#F1F2E9]">{status.health}%</p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <button
          onClick={() => recordRestBlock(15)}
          className="brutal-btn brutal-btn-primary w-full py-2 text-xs"
        >
          <BatteryCharging className="h-4 w-4" /> Power Rest (+15m)
        </button>
        <button onClick={() => requestActivity('study')} className="brutal-btn w-full py-2 text-xs">
          Get Up & Study
        </button>
      </div>
    </div>
  );
}
