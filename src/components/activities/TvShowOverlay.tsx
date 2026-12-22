import { useState } from 'react';
import { Tv, X } from 'lucide-react';
import { formatClock } from '../../data/activities';
import { TV_EPISODES } from '../../data/content';
import { useGameStore } from '../../store/useGameStore';

export function TvShowOverlay() {
  const clockMinutes = useGameStore((s) => s.clockMinutes);
  const episodesWatched = useGameStore((s) => s.episodesWatched);
  const recordWatchEpisode = useGameStore((s) => s.recordWatchEpisode);
  const cancelActivity = useGameStore((s) => s.cancelActivity);
  const requestActivity = useGameStore((s) => s.requestActivity);

  const [epIdx, setEpIdx] = useState(0);
  const [watchedCurrent, setWatchedCurrent] = useState(false);

  const ep = TV_EPISODES[epIdx % TV_EPISODES.length];
  const hasMore = epIdx < TV_EPISODES.length - 1;

  const handleWatch = () => {
    recordWatchEpisode(ep.durationMinutes, ep.energyDelta, ep.funDelta);
    setWatchedCurrent(true);
  };

  const handleNextEp = () => {
    setEpIdx((i) => i + 1);
    setWatchedCurrent(false);
  };

  return (
    <div className="pointer-events-auto brutal-panel-lime w-full max-w-md p-4">
      <div className="flex items-center justify-between border-b border-[#737B70] pb-2">
        <div className="flex items-center gap-2">
          <Tv className="h-4 w-4 text-[#B7FF72]" />
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
            {ep.series} · {ep.episode}
          </span>
        </div>
        <button
          onClick={cancelActivity}
          className="border border-[#737B70] p-1 text-[#F1F2E9] hover:border-[#B7FF72] hover:text-[#B7FF72]"
          aria-label="Turn off TV"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Brutalist TV frame */}
      <div className="mt-3 border-2 border-[#737B70] bg-[#111512] p-4">
        <p className="font-mono text-[10px] uppercase tracking-widest text-[#737B70]">
          {watchedCurrent ? 'END CREDITS · CLIFFHANGER' : `RUNTIME ${ep.durationMinutes} MIN · CLOCK ${formatClock(clockMinutes)}`}
        </p>
        <h3 className="mt-1 text-xl font-bold uppercase text-[#F1F2E9]">{ep.title}</h3>
        <p className="mt-2 text-xs leading-relaxed text-[#737B70]">
          {watchedCurrent ? ep.cliffhanger : ep.synopsis}
        </p>
      </div>

      <p className="mt-2 font-mono text-[11px] text-[#737B70]">
        Episodes watched this run: <strong className="text-[#F1F2E9]">{episodesWatched}</strong>
      </p>

      <div className="mt-3 flex flex-col gap-2">
        {!watchedCurrent ? (
          <button onClick={handleWatch} className="brutal-btn brutal-btn-primary w-full py-2 text-xs">
            Watch Episode (+{ep.durationMinutes}m)
          </button>
        ) : hasMore ? (
          <button onClick={handleNextEp} className="brutal-btn brutal-btn-primary w-full py-2 text-xs">
            One More Episode (Auto-Play Trap)
          </button>
        ) : (
          <div className="border-l-4 border-[#B7FF72] bg-[#111512] p-2 font-mono text-[11px] text-[#F1F2E9]">
            Season finished. Notice how late it got?
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => requestActivity('read')} className="brutal-btn py-2 text-xs">
            Switch to Read
          </button>
          <button onClick={cancelActivity} className="brutal-btn py-2 text-xs">
            Stop TV
          </button>
        </div>
      </div>
    </div>
  );
}
