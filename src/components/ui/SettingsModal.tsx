import { Volume2, VolumeX, X } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

export function SettingsModal() {
  const settingsOpen = useGameStore((s) => s.settingsOpen);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const muted = useGameStore((s) => s.muted);
  const toggleMuted = useGameStore((s) => s.toggleMuted);
  const reduceMotion = useGameStore((s) => s.reduceMotion);
  const toggleReduceMotion = useGameStore((s) => s.toggleReduceMotion);
  const resetSave = useGameStore((s) => s.resetSave);

  if (!settingsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111512]/85 p-4">
      <div className="brutal-panel-lime w-full max-w-sm p-5">
        <div className="flex items-center justify-between border-b border-[#737B70] pb-2">
          <h2 className="font-mono text-sm font-bold uppercase tracking-widest text-[#B7FF72]">
            Settings
          </h2>
          <button
            onClick={() => setSettingsOpen(false)}
            className="border border-[#737B70] p-1 hover:border-[#B7FF72] hover:text-[#B7FF72]"
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <button
            onClick={toggleMuted}
            className="flex w-full items-center justify-between border-2 border-[#737B70] bg-[#111512] p-3 font-mono text-xs font-bold uppercase"
          >
            <span className="flex items-center gap-2">
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#B7FF72]" />}
              Sound Effects
            </span>
            <span className={muted ? 'text-[#737B70]' : 'text-[#B7FF72]'}>
              {muted ? 'OFF' : 'ON'}
            </span>
          </button>

          <button
            onClick={toggleReduceMotion}
            className="flex w-full items-center justify-between border-2 border-[#737B70] bg-[#111512] p-3 font-mono text-xs font-bold uppercase"
          >
            <span>Reduce Camera Motion</span>
            <span className={reduceMotion ? 'text-[#B7FF72]' : 'text-[#737B70]'}>
              {reduceMotion ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            onClick={() => {
              if (window.confirm('Reset all local progress, coins, outfits, and best scores?')) {
                resetSave();
              }
            }}
            className="brutal-btn w-full py-2 text-xs text-[#F1F2E9]"
          >
            Reset Local Save
          </button>
        </div>
      </div>
    </div>
  );
}
