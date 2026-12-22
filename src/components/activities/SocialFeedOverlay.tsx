import { useState } from 'react';
import { ArrowDown, Clock, Smartphone, X } from 'lucide-react';
import { formatClock } from '../../data/activities';
import { LOOPR_FEED } from '../../data/content';
import { useGameStore } from '../../store/useGameStore';

export function SocialFeedOverlay() {
  const clockMinutes = useGameStore((s) => s.clockMinutes);
  const deadlineMinutes = useGameStore((s) => s.deadlineMinutes);
  const reelsScrolled = useGameStore((s) => s.reelsScrolled);
  const timeBlindnessRate = useGameStore((s) => s.timeBlindnessRate);
  const recordScrollCard = useGameStore((s) => s.recordScrollCard);
  const claimLoopBreaker = useGameStore((s) => s.claimLoopBreaker);
  const cancelActivity = useGameStore((s) => s.cancelActivity);
  const requestActivity = useGameStore((s) => s.requestActivity);

  const [index, setIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [feedStarted, setFeedStarted] = useState(false);
  const [pullOffset, setPullOffset] = useState(0);

  const card = LOOPR_FEED[index];
  const isLast = index >= LOOPR_FEED.length - 1;
  const remaining = deadlineMinutes - clockMinutes;
  const projectedCost = Math.round(card.minutesCost * (reelsScrolled >= 3 ? 2 : reelsScrolled >= 1 ? 1.5 : 1));

  const triggerRubberBand = (px: number) => {
    setPullOffset(px);
    window.setTimeout(() => setPullOffset(0), 180);
  };

  const handleScrollNext = () => {
    if (!feedStarted) setFeedStarted(true);
    recordScrollCard(card.minutesCost, card.energyDelta, card.funDelta);
    setPickedOption(null);
    triggerRubberBand(-12);
    if (!isLast) setIndex((i) => i + 1);
  };

  const handlePick = (opt: string) => {
    setPickedOption(opt);
    if (!feedStarted) {
      setFeedStarted(true);
      recordScrollCard(card.minutesCost, card.energyDelta, card.funDelta);
    }
  };

  const handleBreakOut = (goStudy: boolean) => {
    if (reelsScrolled > 0 && !isLast) {
      claimLoopBreaker('LOOPR');
    }
    if (goStudy) requestActivity('study');
    else cancelActivity();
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
            onClick={() => handleBreakOut(false)}
            className="border border-[#737B70] p-1 text-[#F1F2E9] hover:border-[#B7FF72] hover:text-[#B7FF72]"
            aria-label="Put phone down"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Original fictional short-video card with subtle rubber-band snap */}
      <div
        className="mt-3 border-2 border-[#737B70] bg-[#111512] p-3.5 transition-transform duration-200 ease-out"
        style={{ transform: `translateY(${pullOffset}px)` }}
      >
        <div className="flex items-center justify-between">
          <span className="brutal-tag brutal-tag-lime">{card.category}</span>
          <span className="font-mono text-[11px] text-[#737B70]">{card.handle}</span>
        </div>
        <h3 className="mt-3 text-lg font-bold leading-tight text-[#F1F2E9]">{card.title}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#737B70]">{card.caption}</p>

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

      <div className="mt-2 flex justify-between font-mono text-[10px] uppercase text-[#737B70]">
        <span>Scrolled: {reelsScrolled}</span>
        <span className={timeBlindnessRate > 1 ? 'font-bold text-[#B7FF72]' : ''}>
          Time Blindness: {timeBlindnessRate}x (+{projectedCost}m)
        </span>
      </div>

      {/* Deliberate Dark-Pattern UI: tempting button grows louder; Stop stays small */}
      <div className="mt-3 flex flex-col gap-2">
        {!isLast ? (
          <button
            onClick={handleScrollNext}
            className="brutal-btn brutal-btn-primary w-full py-3 text-sm"
          >
            <ArrowDown className="h-4 w-4" /> Just One More Loop (+{projectedCost}m)
          </button>
        ) : (
          <div className="border-l-4 border-[#B7FF72] bg-[#111512] p-2 font-mono text-[11px] text-[#F1F2E9]">
            End of finite LOOPR queue. Time slipped fast, didn&apos;t it?
          </div>
        )}
        <button
          onClick={() => handleBreakOut(true)}
          className="mx-auto px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#737B70] underline decoration-[#737B70] underline-offset-4 hover:text-[#B7FF72]"
        >
          Stop scrolling &amp; return to study {reelsScrolled > 0 && !isLast ? '(+15 XP Loop Breaker)' : ''}
        </button>
      </div>
    </div>
  );
}
