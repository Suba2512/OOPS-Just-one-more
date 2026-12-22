import { ArrowLeft, Award, Lock } from 'lucide-react';
import { ACHIEVEMENTS } from '../../data/customisation';
import { SCENARIOS } from '../../data/scenarios';
import { useGameStore } from '../../store/useGameStore';

export function ProgressScreen() {
  const xp = useGameStore((s) => s.xp);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);
  const runsCompleted = useGameStore((s) => s.runsCompleted);
  const carAllTimeBest = useGameStore((s) => s.carAllTimeBest);
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements);
  const bestScores = useGameStore((s) => s.bestScores);
  const setScreen = useGameStore((s) => s.setScreen);

  const xpIntoLevel = xp % 200;

  return (
    <div className="pointer-events-auto fixed inset-0 z-20 overflow-y-auto bg-[#111512]/90 p-5 md:p-8">
      <div className="mx-auto w-full max-w-4xl">
        <div className="flex items-center justify-between">
          <button onClick={() => setScreen('title')} className="brutal-btn px-3 py-2 text-xs">
            <ArrowLeft className="h-4 w-4" /> Menu
          </button>
          <span className="brutal-tag brutal-tag-lime">LVL {level} · {xp} XP</span>
        </div>

        <h2 className="mt-5 text-3xl font-bold uppercase md:text-4xl">
          Progress & <span className="text-[#B7FF72]">Records</span>
        </h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-4 font-mono">
          <Stat label="Level" value={String(level)} lime />
          <Stat label="Coins" value={String(coins)} lime />
          <Stat label="Runs Done" value={String(runsCompleted)} />
          <Stat label="Car Best" value={String(carAllTimeBest)} />
        </div>

        <div className="mt-3">
          <div className="flex justify-between font-mono text-[11px] text-[#737B70]">
            <span>XP to Level {level + 1}</span>
            <span>{xpIntoLevel} / 200</span>
          </div>
          <div className="mt-1 h-2.5 w-full border border-[#737B70] bg-[#18251D]">
            <div className="h-full bg-[#B7FF72]" style={{ width: `${(xpIntoLevel / 200) * 100}%` }} />
          </div>
        </div>

        <h3 className="mt-6 font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
          Achievements ({unlockedAchievements.length}/{ACHIEVEMENTS.length})
        </h3>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {ACHIEVEMENTS.map((a) => {
            const done = unlockedAchievements.includes(a.id);
            return (
              <div
                key={a.id}
                className={`border-2 p-3 ${
                  done ? 'border-[#B7FF72] bg-[#18251D]' : 'border-[#737B70] bg-[#111512]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
                    {done ? (
                      <Award className="h-4 w-4 text-[#B7FF72]" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-[#737B70]" />
                    )}
                    {a.title}
                  </span>
                  <span className="font-mono text-[10px] text-[#B7FF72]">+{a.rewardCoins}</span>
                </div>
                <p className="mt-1 text-xs text-[#737B70]">{a.description}</p>
              </div>
            );
          })}
        </div>

        <h3 className="mt-6 font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
          Scenario Personal Bests
        </h3>
        <div className="mt-2 grid gap-2 sm:grid-cols-3 font-mono text-xs">
          {SCENARIOS.map((sc) => (
            <div key={sc.id} className="border-2 border-[#737B70] bg-[#111512] p-2.5">
              <p className="text-[10px] text-[#737B70]">{sc.indexLabel} · {sc.title}</p>
              <p className="mt-1 text-lg font-bold text-[#F1F2E9]">
                {bestScores[sc.id] !== undefined ? bestScores[sc.id] : '—'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, lime }: { label: string; value: string; lime?: boolean }) {
  return (
    <div className="brutal-panel p-3">
      <p className="text-[10px] uppercase text-[#737B70]">{label}</p>
      <p className={`text-2xl font-bold ${lime ? 'text-[#B7FF72]' : 'text-[#F1F2E9]'}`}>{value}</p>
    </div>
  );
}
