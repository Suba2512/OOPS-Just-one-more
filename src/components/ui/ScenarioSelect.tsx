import { ArrowLeft, Check, Clock, Play, Shield } from 'lucide-react';
import { formatClock } from '../../data/activities';
import { SCENARIOS } from '../../data/scenarios';
import { useGameStore } from '../../store/useGameStore';
import { StrategyId } from '../../types/game';

const STRATEGIES: { id: StrategyId; title: string; detail: string }[] = [
  { id: 'none', title: 'No Strategy', detail: 'Raw willpower. Default ping & temptation rates.' },
  { id: 'phone_away', title: 'Phone Away', detail: 'Cuts notification pull frequency & focus drain.' },
  { id: 'round_cap', title: '1-Round Cap', detail: 'Locks Car Game prompt after 1 round (overrideable).' },
  { id: 'five_min_rule', title: '5-Min Rule', detail: 'Faster Study start resistance & 1.5x initial flow.' },
];

export function ScenarioSelect() {
  const setScreen = useGameStore((s) => s.setScreen);
  const startScenario = useGameStore((s) => s.startScenario);
  const bestScores = useGameStore((s) => s.bestScores);
  const strategy = useGameStore((s) => s.strategy);
  const setStrategy = useGameStore((s) => s.setStrategy);

  return (
    <div className="pointer-events-auto fixed inset-0 z-20 flex flex-col bg-[#111512]/88 p-5 md:p-8 overflow-y-auto">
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
        <p className="mt-2 font-mono text-xs text-[#737B70]">
          Choose a pre-commit strategy first, then drop into the 3D apartment with a ticking clock.
        </p>

        {/* Pre-Commit Strategy Selector */}
        <div className="mt-5 border-2 border-[#737B70] bg-[#18251D] p-3">
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-[#B7FF72]">
            <Shield className="h-3.5 w-3.5" /> Pre-Commit Strategy (How You Solve It)
          </div>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {STRATEGIES.map((st) => {
              const active = strategy === st.id;
              return (
                <button
                  key={st.id}
                  onClick={() => setStrategy(st.id)}
                  className={`border-2 p-2.5 text-left transition ${
                    active
                      ? 'border-[#B7FF72] bg-[#B7FF72] text-[#111512]'
                      : 'border-[#737B70] bg-[#111512] text-[#F1F2E9] hover:border-[#B7FF72]'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase">
                    <span>{st.title}</span>
                    {active && <Check className="h-3.5 w-3.5" />}
                  </div>
                  <p className={`mt-1 text-[11px] leading-snug ${active ? 'text-[#18251D]' : 'text-[#737B70]'}`}>
                    {st.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SCENARIOS.map((sc) => {
            const best = bestScores[sc.id];
            return (
              <div
                key={sc.id}
                className="brutal-panel flex flex-col justify-between p-4 transition hover:border-[#B7FF72]"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="font-bold text-[#B7FF72]">SCENARIO {sc.indexLabel}</span>
                    <span className="flex items-center gap-1 text-[#737B70]">
                      <Clock className="h-3 w-3" />
                      {formatClock(sc.startTimeMinutes)} → {formatClock(sc.deadlineMinutes)}
                    </span>
                  </div>
                  <h3 className="mt-2 text-xl font-bold uppercase leading-tight text-[#F1F2E9]">
                    {sc.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#737B70]">{sc.description}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#2A3A2F] pt-3">
                  <span className="font-mono text-[10px] uppercase text-[#737B70]">
                    {best !== undefined ? `BEST ${best}` : 'UNPLAYED'}
                  </span>
                  <button
                    onClick={() => startScenario(sc.id)}
                    className="brutal-btn brutal-btn-primary px-3 py-1.5 text-[11px]"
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
