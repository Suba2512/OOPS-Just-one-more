import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Flag, Gamepad2, Lock, RotateCcw, X } from 'lucide-react';
import { formatClock } from '../../data/activities';
import { useGameStore } from '../../store/useGameStore';
import { CarRaceCanvas, CarRaceStats } from '../scene/CarRaceScene';

export function CarGameHUD() {
  const clockMinutes = useGameStore((s) => s.clockMinutes);
  const strategy = useGameStore((s) => s.strategy);
  const carRoundsPlayed = useGameStore((s) => s.carRoundsPlayed);
  const carBestScore = useGameStore((s) => s.carBestScore);
  const timeBlindnessRate = useGameStore((s) => s.timeBlindnessRate);
  const activitySessionMinutes = useGameStore((s) => s.activitySessionMinutes);
  const recordCarRound = useGameStore((s) => s.recordCarRound);
  const claimLoopBreaker = useGameStore((s) => s.claimLoopBreaker);
  const cancelActivity = useGameStore((s) => s.cancelActivity);
  const requestActivity = useGameStore((s) => s.requestActivity);

  const steerInputRef = useRef(0);
  const [roundKey, setRoundKey] = useState(1);
  const [running, setRunning] = useState(true);
  const [stats, setStats] = useState<CarRaceStats>({
    score: 0,
    speed: 70,
    timeLeft: 25,
    crashed: false,
    finished: false,
    lane: 0,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') steerInputRef.current = -1;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') steerInputRef.current = 1;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if ((e.code === 'ArrowLeft' || e.code === 'KeyA') && steerInputRef.current === -1) {
        steerInputRef.current = 0;
      }
      if ((e.code === 'ArrowRight' || e.code === 'KeyD') && steerInputRef.current === 1) {
        steerInputRef.current = 0;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const handleStats = useCallback((next: CarRaceStats) => setStats(next), []);
  const handleRoundEnd = useCallback(
    (score: number, crashed: boolean) => {
      setRunning(false);
      recordCarRound(crashed ? 10 : 15, score);
    },
    [recordCarRound]
  );

  const startAnotherRound = () => {
    setRoundKey((k) => k + 1);
    setRunning(true);
  };

  const stopAndStudy = () => {
    claimLoopBreaker('CAR GAME');
    requestActivity('study');
  };

  const roundOver = stats.crashed || stats.finished;
  const hitCap = strategy === 'round_cap' && carRoundsPlayed >= 1;

  return (
    <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#111512]/90 p-3 md:p-6">
      <div className="brutal-panel-lime flex h-full max-h-[640px] w-full max-w-4xl flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#737B70] bg-[#18251D] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Gamepad2 className="h-4 w-4 text-[#B7FF72]" />
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
              APEX SLAB · 3D CAR MINI-GAME
            </span>
          </div>
          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="text-[#737B70]">
              CLOCK <strong className="text-[#F1F2E9]">{formatClock(clockMinutes)}</strong>
            </span>
            <span className="text-[#737B70]">
              SESSION <strong className="text-[#B7FF72]">{activitySessionMinutes}m</strong>
            </span>
            <span className="text-[#737B70]">
              RATE <strong className={timeBlindnessRate > 1 ? 'text-[#B7FF72]' : 'text-[#F1F2E9]'}>{timeBlindnessRate}x</strong>
            </span>
            <button
              onClick={cancelActivity}
              className="border border-[#737B70] p-1 text-[#F1F2E9] hover:border-[#B7FF72] hover:text-[#B7FF72]"
              aria-label="Exit car game"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Playable 3D viewport */}
        <div className="relative flex-1 bg-[#111512]">
          <CarRaceCanvas
            running={running}
            roundKey={roundKey}
            steerInputRef={steerInputRef}
            onStats={handleStats}
            onRoundEnd={handleRoundEnd}
          />

          <div className="pointer-events-none absolute left-3 top-3 flex gap-2 font-mono text-xs">
            <div className="border border-[#737B70] bg-[#18251D]/90 px-2.5 py-1">
              <span className="text-[#737B70]">SCORE </span>
              <span className="font-bold text-[#B7FF72]">{stats.score}</span>
            </div>
            <div className="border border-[#737B70] bg-[#18251D]/90 px-2.5 py-1">
              <span className="text-[#737B70]">TIME </span>
              <span className="font-bold text-[#F1F2E9]">{stats.timeLeft.toFixed(1)}s</span>
            </div>
            <div className="border border-[#737B70] bg-[#18251D]/90 px-2.5 py-1">
              <span className="text-[#737B70]">KM/H </span>
              <span className="font-bold text-[#F1F2E9]">{stats.speed}</span>
            </div>
          </div>

          {roundOver && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#111512]/80 p-4">
              <div className="brutal-panel-lime w-full max-w-sm p-5 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center border-2 border-[#B7FF72] bg-[#111512] text-[#B7FF72]">
                  {hitCap ? <Lock className="h-5 w-5" /> : stats.crashed ? <RotateCcw className="h-5 w-5" /> : <Flag className="h-5 w-5" />}
                </div>
                <p className="mt-3 font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
                  {hitCap ? '1-ROUND CAP REACHED' : stats.crashed ? 'WALL HIT' : 'ROUND CLEARED'} · {timeBlindnessRate}x CLOCK
                </p>
                <h2 className="mt-1 text-2xl font-bold uppercase">Score {stats.score}</h2>
                <p className="mt-1 font-mono text-xs text-[#737B70]">
                  Best this run: {carBestScore} · Rounds: {carRoundsPlayed}
                </p>
                <p className="mt-3 border-l-4 border-[#B7FF72] bg-[#111512] p-2 text-left font-mono text-[11px] text-[#F1F2E9]">
                  {hitCap
                    ? 'You pre-committed to 1 round. Stopping now honors your rule (+15 XP).'
                    : `Clock moved to ${formatClock(clockMinutes)}. Next round drains time ${carRoundsPlayed >= 2 ? '2x' : '1.5x'} faster.`}
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  {hitCap ? (
                    <>
                      <button onClick={stopAndStudy} className="brutal-btn brutal-btn-primary w-full py-2.5 text-xs">
                        Honor the Cap &amp; Study (+15 XP)
                      </button>
                      <button onClick={startAnotherRound} className="font-mono text-[10px] uppercase text-[#737B70] underline hover:text-[#F1F2E9]">
                        Break promise &amp; play one more anyway
                      </button>
                    </>
                  ) : (
                    <>
                      <button onClick={startAnotherRound} className="brutal-btn brutal-btn-primary w-full py-3 text-sm">
                        Just One More Round
                      </button>
                      <button
                        onClick={stopAndStudy}
                        className="mx-auto px-3 py-1 font-mono text-[10px] uppercase text-[#737B70] underline hover:text-[#B7FF72]"
                      >
                        Stop &amp; Back to Study (+15 XP Loop Breaker)
                      </button>
                    </>
                  )}
                  <button onClick={cancelActivity} className="font-mono text-[10px] uppercase text-[#737B70] hover:text-[#F1F2E9]">
                    Return to Apartment
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom controls */}
        <div className="flex items-center justify-between border-t-2 border-[#737B70] bg-[#18251D] px-4 py-2">
          <p className="font-mono text-[11px] text-[#737B70]">
            A/D or Left/Right to steer · Grab lime cubes · Dodge white blocks
          </p>
          <div className="flex gap-2">
            <button
              onPointerDown={() => (steerInputRef.current = -1)}
              onPointerUp={() => (steerInputRef.current = 0)}
              onPointerLeave={() => (steerInputRef.current = 0)}
              className="brutal-btn px-3 py-1.5 text-xs"
              aria-label="Steer left"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onPointerDown={() => (steerInputRef.current = 1)}
              onPointerUp={() => (steerInputRef.current = 0)}
              onPointerLeave={() => (steerInputRef.current = 0)}
              className="brutal-btn px-3 py-1.5 text-xs"
              aria-label="Steer right"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
