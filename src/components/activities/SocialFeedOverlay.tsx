import { useState } from 'react';
import { ArrowDown, Clock, Smartphone, X } from 'lucide-react';
import { formatClock } from '../../data/activities';
import { LOOPR_FEED } from '../../data/content';
import { useGameStore } from '../../store/useGameStore';

export function SocialFeedOverlay() {
  const clockMinutes = useGameStore((s) => s.clockMinutes);
  const deadlineMinutes = useGameStore((s) => s.deadlineMinutes);
  const reelsScrolled = useGameStore((s) => s.reelsScrolled);
  const recordScrollCard = useGameStore((s) => s.recordScrollCard);
  const cancelActivity = useGameStore((s) => s.cancelActivity);
  const requestActivity = useGameStore((s) => s.requestActivity);

  const [index, setIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [feedStarted, setFeedStarted] = useState(false);

  const card = LOOPR_FEED[index];
  const isLast = index >= LOOPR_FEED.length - 1;
  const remaining = deadlineMinutes - clockMinutes;

  const handleScrollNext = () => {
    if (!feedStarted) {
      setFeedStarted(true);
    }
    recordScrollCard(card.minutesCost, card.energyDelta, card.funDelta);
    setPickedOption(null);
    if (!isLast) {
      setIndex((i) => i + 1);
    }
  };

  const handlePick = (opt: string) => {
    setPickedOption(opt);
    if (!feedStarted) {
      setFeedStarted(true);
      recordScrollCard(card.minutesCost, card.energyDelta, card.funDelta);
    }
  };

  return (
    <div className="pointer-events-auto brutal-panel-lime w-full max-w-sm p-4">
      <div className="flex items-center justify-between border-b border-[#737B70] pb-2">
        <div className="flex items-center gap-2">
          <Smartphone className="h-4 w-4 text-[#B7FF72]" />
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
            LOOPR · {index + 1}/{LOOPR_FEED.length}
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <Clock className="h-3 w-3 text-[#737B70]" />
          <span className={remaining < 30 ? 'font-bold text-[#B7FF72]' : 'text-[#F1F2E9]'}>
            {formatClock(clockMinutes)}
          </span>
          <button
            onClick={cancelActivity}
            className="border border-[#737B70] p-1 text-[#F1F2E9] hover:border-[#B7FF72] hover:text-[#B7FF72]"
            aria-label="Put phone down"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Original fictional short-video card */}
      <div className="mt-3 border-2 border-[#737B70] bg-[#111512] p-3.5">
        <div className="flex items-center justify-between">
          <span className="brutal-tag brutal-tag-lime">{card.category}</span>
          <span className="font-mono text-[11px] text-[#737B70]">{card.handle}</span>
        </div>
        <h3 className="mt-3 text-lg font-bold leading-tight text-[#F1F2E9]">{card.title}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#737B70]">{card.caption}</p>

        {/* Interactive micro-prompt inside each video */}
        {card.options && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {card.options.map((opt) => (
              <button
                key={opt}
                onClick={() => handlePick(opt)}
                className={`border px-2 py-1.5 font-mono text-[11px] font-bold uppercase transition ${
                  pickedOption === opt
                    ? 'border-[#B7FF72] bg-[#B7FF72] text-[#111512]'
                    : 'border-[#737B70] bg-[#18251D] text-[#F1F2E9] hover:border-[#B7FF72]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}

        <p className="mt-3 border-t border-[#18251D] pt-2 font-mono text-[10px] uppercase text-[#737B70]">
          {card.hookNext}
        </p>
      </div>

      <div className="mt-2 flex justify-between font-mono text-[11px] text-[#737B70]">
        <span>Scrolled: {reelsScrolled}</span>
        <span>Cost: +{card.minutesCost}m clock</span>
      </div>

      <div className="mt-3 flex flex-col gap-2">
        {!isLast ? (
          <button onClick={handleScrollNext} className="brutal-btn brutal-btn-primary w-full py-2 text-xs">
            <ArrowDown className="h-3.5 w-3.5" /> Just One More Loop (+{card.minutesCost}m)
          </button>
        ) : (
          <div className="border-l-4 border-[#B7FF72] bg-[#111512] p-2 font-mono text-[11px] text-[#F1F2E9]">
            End of finite LOOPR queue. Time to switch gears.
          </div>
        )}
        <button
          onClick={() => requestActivity('study')}
          className="brutal-btn w-full py-2 text-xs"
        >
          Close Phone & Go Study
        </button>
      </div>
    </div>
  );
}
