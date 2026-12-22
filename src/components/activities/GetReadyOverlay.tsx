import { CheckSquare, Square, X } from 'lucide-react';
import { GET_READY_STEPS } from '../../data/content';
import { useGameStore } from '../../store/useGameStore';

export function GetReadyOverlay() {
  const getReadyDone = useGameStore((s) => s.getReadyDone);
  const completeGetReadyStep = useGameStore((s) => s.completeGetReadyStep);
  const cancelActivity = useGameStore((s) => s.cancelActivity);
  const finishScenario = useGameStore((s) => s.finishScenario);

  const allDone = getReadyDone.length >= GET_READY_STEPS.length;

  return (
    <div className="pointer-events-auto brutal-panel-lime w-full max-w-md p-4">
      <div className="flex items-center justify-between border-b border-[#737B70] pb-2">
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
          Morning Prep · {getReadyDone.length}/{GET_READY_STEPS.length}
        </span>
        <button
          onClick={cancelActivity}
          className="border border-[#737B70] p-1 text-[#F1F2E9] hover:border-[#B7FF72] hover:text-[#B7FF72]"
          aria-label="Leave prep area"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="mt-2 font-mono text-[11px] text-[#737B70]">
        Run these quick physical steps in sequence to leave on time.
      </p>

      <div className="relative mt-3 space-y-2 pl-5">
        {/* Step-by-step connecting line */}
        <div className="absolute bottom-4 left-[7px] top-4 w-[2px] bg-[#2A3A2F]" />
        {GET_READY_STEPS.map((step) => {
          const done = getReadyDone.includes(step.id);
          return (
            <button
              key={step.id}
              disabled={done}
              onClick={() => completeGetReadyStep(step.id, step.minutes)}
              className={`relative flex w-full items-center justify-between border-b-2 px-2 py-2.5 font-mono text-xs font-bold transition ${
                done
                  ? 'border-[#B7FF72] bg-[#18251D]/60 text-[#B7FF72]'
                  : 'border-[#737B70] bg-transparent text-[#F1F2E9] hover:border-[#B7FF72]'
              }`}
            >
              <span
                className={`absolute -left-[18px] h-3 w-3 border-2 ${
                  done ? 'border-[#B7FF72] bg-[#B7FF72]' : 'border-[#737B70] bg-[#111512]'
                }`}
              />
              <span className="flex items-center gap-2">
                {done ? <CheckSquare className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
                {step.label}
              </span>
              <span className="text-[10px] text-[#737B70]">{done ? 'DONE' : `+${step.minutes}m`}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex gap-2">
        {allDone ? (
          <button onClick={finishScenario} className="brutal-btn brutal-btn-primary flex-1 py-2 text-xs">
            Head Out / Finish Run
          </button>
        ) : (
          <button onClick={cancelActivity} className="brutal-btn flex-1 py-2 text-xs">
            Back to Room
          </button>
        )}
      </div>
    </div>
  );
}
