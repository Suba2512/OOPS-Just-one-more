import { ArrowLeft, Check, Clock, Play, Shield } from 'lucide-react';
import { formatClock } from '../../data/activities';
import { SCENARIOS } from '../../data/scenarios';
import { useGameStore } from '../../store/useGameStore';
import { StrategyId } from '../../types/game';

const STRATEGIES: { id: StrategyId; title: string; detail: string }[] = [
  { id: 'none', title: 'No Strategy', detail: 'Default ping & temptation rates.' },
  { id: 'phone_away', title: 'Phone Away', detail: 'Cuts notification pulls & focus drain.' },
  { id: 'round_cap', title: '1-Round Cap', detail: 'Locks Car Game after 1 round.' },
  { id: 'five_min_rule', title: '5-Min Rule', detail: 'Faster start & 1.5x initial flow.' },
];

export function ScenarioSelect() {
  const setScreen = useGameStore((s) => s.setScreen);
  const startScenario = useGameStore((s) => s.startScenario);
  const bestScores = useGameStore((s) => s.bestScores);
  const strategy = useGameStore((s) => s.strategy);
  const setStrategy = useGameStore((s) => s.setStrategy);

  return (
    <div className="brutal-scroll pointer-events-auto fixed inset-0 z-20 flex flex-col overflow-y-auto bg-[#111512]/90 p-5 md:p-10">
      <div className="mx-auto w-full max-w-5xl">
        <div className="flex items-center justify-between">
          <button onClick={() => setScreen('title')} className="brutal-btn px-3 py-2 text-xs">
            <ArrowLeft className="h-4 w-4" /> Menu
          </button>
          <span className="brutal-tag brutal-tag-lime">5 SCENARIOS + SANDBOX</span>
        </div>

        <h2 className="mt-6 text-3xl font-bold uppercase tracking-tight md:text-5xl">
          Pick a <span className="text-[#B7FF72]">Trap</span> to Play
        </h2>

        {/* Minimal inline strategy strip — no nested card boxes */}
        <div className="mt-5 border-y-2 border-[#737B70] py-3">
          <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7FF72]">
            <Shield className="h-3.5 w-3.5" /> Pre-Commit Strategy
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {STRATEGIES.map((st) => {
              const active = strategy === st.id;
              return (
                <button
                  key={st.id}
                  onClick={() => setStrategy(st.id)}
                  title={st.detail}
                  className={`flex items-center gap-1.5 border-2 px-3 py-1.5 font-mono text-[11px] font-bold uppercase transition ${
                    active
                      ? 'border-[#B7FF72] bg-[#B7FF72] text-[#111512]'
                      : 'border-[#737B70] bg-transparent text-[#F1F2E9] hover:border-[#B7FF72]'
                  }`}
                >
                  {active && <Check className="h-3 w-3" />}
                  {st.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sharp editorial brutalist index list (replaces generic card grid) */}
        <div className="mt-4 divide-y-2 divide-[#2A3A2F] border-b-2 border-[#737B70]">
          {SCENARIOS.map((sc) => {
            const best = bestScores[sc.id];
            return (
              <div
                key={sc.id}
                className="group flex flex-col gap-3 py-4 transition hover:bg-[#18251D]/70 sm:flex-row sm:items-center sm:justify-between sm:px-3"
              >
                <div className="flex items-start gap-4">
                  <span className="font-mono text-2xl font-extrabold leading-none text-[#737B70] group-hover:text-[#B7FF72]">
                    {sc.indexLabel}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold uppercase tracking-tight text-[#F1F2E9] group-hover:text-[#B7FF72] md:text-xl">
                      {sc.title}
                    </h3>
                    <p className="mt-0.5 max-w-xl text-xs text-[#737B70]">{sc.description}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 pl-10 sm:justify-end sm:pl-0">
                  <div className="font-mono text-[10px] uppercase text-[#737B70] sm:text-right">
                    <p className="flex items-center gap-1 text-[#F1F2E9] sm:justify-end">
                      <Clock className="h-3 w-3 text-[#B7FF72]" />
                      {formatClock(sc.startTimeMinutes)} → {formatClock(sc.deadlineMinutes)}
                    </p>
                    <p className="mt-0.5">{best !== undefined ? `BEST ${best}` : 'UNPLAYED'}</p>
                  </div>
                  <button
                    onClick={() => startScenario(sc.id)}
                    className="brutal-btn brutal-btn-primary px-4 py-2 text-[11px]"
                  >
                    <Play className="h-3 w-3 fill-current" /> Launch
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
