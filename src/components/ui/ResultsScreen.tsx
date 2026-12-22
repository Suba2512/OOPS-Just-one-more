import { Award, List, RotateCcw } from 'lucide-react';
import { formatClock } from '../../data/activities';
import { SCENARIO_MAP } from '../../data/scenarios';
import { useGameStore } from '../../store/useGameStore';

export function ResultsScreen() {
  const lastRun = useGameStore((s) => s.lastRun);
  const restartScenario = useGameStore((s) => s.restartScenario);
  const setScreen = useGameStore((s) => s.setScreen);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);

  if (!lastRun) return null;
  const scenario = SCENARIO_MAP[lastRun.scenarioId];

  const totalTracked = Math.max(
    1,
    lastRun.timeOnTaskMinutes + lastRun.timeOnDistractionMinutes + lastRun.timeOnRestMinutes
  );
  const taskPct = Math.round((lastRun.timeOnTaskMinutes / totalTracked) * 100);
  const distPct = Math.round((lastRun.timeOnDistractionMinutes / totalTracked) * 100);
  const restPct = Math.max(0, 100 - taskPct - distPct);

  const outcomeLabel =
    lastRun.outcome === 'balanced'
      ? 'BALANCED RUN'
      : lastRun.outcome === 'pushed'
      ? 'MADE IT THROUGH'
      : 'TIME SLIPPED';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#111512]/90 p-4 overflow-y-auto">
      <div className="brutal-panel-lime w-full max-w-2xl p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#737B70] pb-3">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
              {scenario.title} · {formatClock(lastRun.completedAtClock)}
            </p>
            <h2 className="mt-1 text-3xl font-bold uppercase">{outcomeLabel}</h2>
          </div>
          <div className="text-right font-mono">
            <p className="text-xs text-[#737B70]">RUN SCORE</p>
            <p className="text-3xl font-extrabold text-[#B7FF72]">{lastRun.score}</p>
          </div>
        </div>

        {/* Time split bar */}
        <div className="mt-5">
          <div className="flex justify-between font-mono text-[11px] uppercase">
            <span className="text-[#B7FF72]">Task {lastRun.timeOnTaskMinutes}m</span>
            <span className="text-[#F1F2E9]">Distraction {lastRun.timeOnDistractionMinutes}m</span>
            <span className="text-[#737B70]">Rest {lastRun.timeOnRestMinutes}m</span>
          </div>
          <div className="mt-1.5 flex h-4 w-full border-2 border-[#737B70] bg-[#111512]">
            <div style={{ width: `${taskPct}%` }} className="h-full bg-[#B7FF72]" />
            <div style={{ width: `${distPct}%` }} className="h-full bg-[#F1F2E9]" />
            <div style={{ width: `${restPct}%` }} className="h-full bg-[#737B70]" />
          </div>
        </div>

        {/* Metrics grid */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono">
          <Metric label="Goals Met" value={`${lastRun.tasksCompleted}/${lastRun.totalTasks}`} />
          <Metric label="Postponed" value={`${lastRun.postponements}x`} />
          <Metric label="XP Earned" value={`+${lastRun.xpEarned}`} lime />
          <Metric label="Coins Earned" value={`+${lastRun.coinsEarned}`} lime />
        </div>

        {/* Secondary breakdown */}
        <div className="mt-3 flex flex-wrap gap-2 font-mono text-[10px] uppercase text-[#737B70]">
          <span className="brutal-tag">Snoozes: {lastRun.snoozes}</span>
          <span className="brutal-tag">LOOPR Cards: {lastRun.reelsScrolled}</span>
          <span className="brutal-tag">Episodes: {lastRun.episodesWatched}</span>
          <span className="brutal-tag">Car Rounds: {lastRun.carRoundsPlayed}</span>
          <span className="brutal-tag">LVL {level} · {coins} COINS</span>
        </div>

        {/* Habit awareness reflection — non-judgmental */}
        <div className="mt-5 border-l-4 border-[#B7FF72] bg-[#111512] p-3.5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7FF72]">
            Reflection
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#F1F2E9]">{lastRun.reflection}</p>
          <p className="mt-2 font-mono text-xs text-[#737B70]">
            <strong className="text-[#F1F2E9]">Takeaway:</strong> {lastRun.takeaway}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            onClick={restartScenario}
            className="brutal-btn brutal-btn-primary flex-1 py-2.5 text-xs"
          >
            <RotateCcw className="h-4 w-4" /> Replay Scenario
          </button>
          <button onClick={() => setScreen('scenario_select')} className="brutal-btn flex-1 py-2.5 text-xs">
            <List className="h-4 w-4" /> Scenarios
          </button>
          <button onClick={() => setScreen('progress')} className="brutal-btn px-4 py-2.5 text-xs">
            <Award className="h-4 w-4" /> Progress
          </button>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, lime }: { label: string; value: string; lime?: boolean }) {
  return (
    <div className="border-2 border-[#737B70] bg-[#111512] p-2.5">
      <p className="text-[10px] uppercase text-[#737B70]">{label}</p>
      <p className={`mt-0.5 text-lg font-bold ${lime ? 'text-[#B7FF72]' : 'text-[#F1F2E9]'}`}>
        {value}
      </p>
    </div>
  );
}
