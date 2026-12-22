import { useEffect, useState } from 'react';
import { BookOpenCheck, Coffee, Flame, X } from 'lucide-react';
import { STUDY_PROMPTS } from '../../data/content';
import { useGameStore } from '../../store/useGameStore';

export function StudyPanel() {
  const status = useGameStore((s) => s.status);
  const strategy = useGameStore((s) => s.strategy);
  const studyStartUnlocked = useGameStore((s) => s.studyStartUnlocked);
  const studyMomentum = useGameStore((s) => s.studyMomentum);
  const unlockStudyStart = useGameStore((s) => s.unlockStudyStart);
  const recordStudyBlock = useGameStore((s) => s.recordStudyBlock);
  const triggerDistractionPing = useGameStore((s) => s.triggerDistractionPing);
  const cancelActivity = useGameStore((s) => s.cancelActivity);
  const requestActivity = useGameStore((s) => s.requestActivity);

  const [promptIndex, setPromptIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [resistance, setResistance] = useState(0);

  const prompt = STUDY_PROMPTS[promptIndex % STUDY_PROMPTS.length];

  // Occasional real-time distraction notification pull while studying
  useEffect(() => {
    const intervalMs = strategy === 'phone_away' ? 24000 : 13000;
    const id = window.setInterval(() => {
      const pool: ('scroll' | 'car_game' | 'watch')[] = ['scroll', 'car_game', 'watch'];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      triggerDistractionPing(pick);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [strategy, triggerDistractionPing]);

  const handlePushStart = () => {
    const step = strategy === 'five_min_rule' ? 50 : 25;
    const next = Math.min(100, resistance + step);
    setResistance(next);
    if (next >= 100) {
      unlockStudyStart();
    }
  };

  const handleAnswer = (idx: number) => {
    setSelected(idx);
    const correct = idx === prompt.correctIndex;
    setFeedback(correct ? `SOLID: ${prompt.note}` : `NOTED: ${prompt.note}`);
    recordStudyBlock(15, 22, 7, correct);
  };

  const handleNext = () => {
    setSelected(null);
    setFeedback(null);
    setPromptIndex((i) => i + 1);
  };

  return (
    <div className="pointer-events-auto brutal-panel-lime w-full max-w-md p-4">
      <div className="flex items-center justify-between border-b border-[#737B70] pb-2">
        <div className="flex items-center gap-2">
          <BookOpenCheck className="h-4 w-4 text-[#B7FF72]" />
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
            Study Mode · {studyStartUnlocked ? `${studyMomentum}x FLOW` : 'START LINE'}
          </span>
        </div>
        <button
          onClick={cancelActivity}
          aria-label="Leave study desk"
          className="border border-[#737B70] p-1 text-[#F1F2E9] hover:border-[#B7FF72] hover:text-[#B7FF72]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Progress bar */}
      <div className="mt-3">
        <div className="flex justify-between font-mono text-[11px] uppercase">
          <span className="text-[#737B70]">Study Progress</span>
          <span className="font-bold text-[#B7FF72]">{status.studyProgress}%</span>
        </div>
        <div className="mt-1 h-2.5 w-full border border-[#737B70] bg-[#111512]">
          <div
            className="h-full bg-[#B7FF72] transition-all duration-200"
            style={{ width: `${status.studyProgress}%` }}
          />
        </div>
      </div>

      {!studyStartUnlocked ? (
        <div className="mt-4 border-2 border-[#737B70] bg-[#111512] p-3.5">
          <p className="font-mono text-[11px] font-bold uppercase text-[#B7FF72]">
            5-Minute Start Resistance
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#F1F2E9]">
            Starting feels heavier than continuing. Push through the first 5 minutes to unlock{' '}
            <strong className="text-[#B7FF72]">Flow Multiplier</strong>.
          </p>
          <div className="mt-3 h-3 w-full border border-[#737B70] bg-[#18251D]">
            <div
              className="h-full bg-[#B7FF72] transition-all duration-150"
              style={{ width: `${resistance}%` }}
            />
          </div>
          <div className="mt-3 flex gap-2">
            <button onClick={handlePushStart} className="brutal-btn brutal-btn-primary flex-1 py-2.5 text-xs">
              <Flame className="h-4 w-4" /> Push Past Resistance ({resistance}%)
            </button>
          </div>
          {strategy === 'five_min_rule' && (
            <p className="mt-2 font-mono text-[10px] uppercase text-[#B7FF72]">
              5-Min Rule Active: 2x faster start & 1.5x initial flow!
            </p>
          )}
        </div>
      ) : (
        <>
          <p className="mt-4 text-sm font-bold leading-snug text-[#F1F2E9]">{prompt.question}</p>

          <div className="mt-3 space-y-2">
            {prompt.choices.map((choice, idx) => {
              const isPicked = selected === idx;
              const isRight = idx === prompt.correctIndex;
              let cls = 'border-[#737B70] bg-[#111512] text-[#F1F2E9] hover:border-[#B7FF72]';
              if (selected !== null) {
                if (isRight) cls = 'border-[#B7FF72] bg-[#B7FF72] text-[#111512]';
                else if (isPicked) cls = 'border-[#737B70] bg-[#18251D] text-[#737B70] line-through';
              }
              return (
                <button
                  key={choice}
                  disabled={selected !== null}
                  onClick={() => handleAnswer(idx)}
                  className={`w-full border-2 px-3 py-2 text-left font-mono text-xs font-semibold transition ${cls}`}
                >
                  {choice}
                </button>
              );
            })}
          </div>

          {feedback && (
            <div className="mt-3 border-l-4 border-[#B7FF72] bg-[#111512] p-2.5 font-mono text-[11px] text-[#F1F2E9]">
              {feedback}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {selected !== null ? (
              <button onClick={handleNext} className="brutal-btn brutal-btn-primary flex-1 px-3 py-2 text-xs">
                Study 15m More ({studyMomentum}x)
              </button>
            ) : (
              <button
                onClick={() => recordStudyBlock(20, 20, 8, false)}
                className="brutal-btn brutal-btn-primary flex-1 px-3 py-2 text-xs"
              >
                Focus Block (+20m)
              </button>
            )}
            <button onClick={() => requestActivity('rest')} className="brutal-btn px-3 py-2 text-xs">
              <Coffee className="h-3.5 w-3.5" /> Break
            </button>
          </div>
        </>
      )}
    </div>
  );
}
