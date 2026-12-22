import { useRef, useState } from 'react';
import {
  BellOff,
  BellRing,
  Clock,
  Flag,
  Pause,
  Shirt,
  Smartphone,
  Users,
} from 'lucide-react';
import { ACTIVITY_LIST, formatClock } from '../../data/activities';
import { SCENARIO_MAP } from '../../data/scenarios';
import { useGameStore } from '../../store/useGameStore';
import { CarGameHUD } from '../activities/CarGameHUD';
import { GetReadyOverlay } from '../activities/GetReadyOverlay';
import { ReadPanel } from '../activities/ReadPanel';
import { RestOverlay } from '../activities/RestOverlay';
import { SocialFeedOverlay } from '../activities/SocialFeedOverlay';
import { StudyPanel } from '../activities/StudyPanel';
import { TvShowOverlay } from '../activities/TvShowOverlay';

interface GameHUDProps {
  mobileMoveRef: React.MutableRefObject<{ x: number; z: number }>;
}

export function GameHUD({ mobileMoveRef }: GameHUDProps) {
  const scenarioId = useGameStore((s) => s.scenarioId);
  const clockMinutes = useGameStore((s) => s.clockMinutes);
  const deadlineMinutes = useGameStore((s) => s.deadlineMinutes);
  const status = useGameStore((s) => s.status);
  const schedule = useGameStore((s) => s.schedule);
  const activeActivity = useGameStore((s) => s.activeActivity);
  const characterArrived = useGameStore((s) => s.characterArrived);
  const activityOpen = useGameStore((s) => s.activityOpen);
  const alarmActive = useGameStore((s) => s.alarmActive);
  const snoozes = useGameStore((s) => s.snoozes);
  const timeBlindnessRate = useGameStore((s) => s.timeBlindnessRate);
  const distractionPing = useGameStore((s) => s.distractionPing);
  const toast = useGameStore((s) => s.toast);
  const coins = useGameStore((s) => s.coins);
  const character = useGameStore((s) => s.character);

  const requestActivity = useGameStore((s) => s.requestActivity);
  const setPaused = useGameStore((s) => s.setPaused);
  const setScreen = useGameStore((s) => s.setScreen);
  const dismissAlarm = useGameStore((s) => s.dismissAlarm);
  const snoozeAlarm = useGameStore((s) => s.snoozeAlarm);
  const dismissDistractionPing = useGameStore((s) => s.dismissDistractionPing);
  const acceptDistractionPing = useGameStore((s) => s.acceptDistractionPing);
  const claimLoopBreaker = useGameStore((s) => s.claimLoopBreaker);
  const finishScenario = useGameStore((s) => s.finishScenario);

  // Hold-to-wake-up alarm resistance state
  const [wakeHold, setWakeHold] = useState(0);
  const holdTimerRef = useRef<number | null>(null);

  const startWakeHold = () => {
    if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
    holdTimerRef.current = window.setInterval(() => {
      setWakeHold((prev) => {
        const next = Math.min(100, prev + 12);
        if (next >= 100) {
          if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
          holdTimerRef.current = null;
          if (snoozes > 0) claimLoopBreaker('ALARM');
          dismissAlarm();
          return 0;
        }
        return next;
      });
    }, 60);
  };

  const cancelWakeHold = () => {
    if (holdTimerRef.current) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setWakeHold(0);
  };

  const scenario = SCENARIO_MAP[scenarioId];
  const remaining = deadlineMinutes - clockMinutes;
  const isLate = remaining < 0;
  const nextSnoozeCost = snoozes === 0 ? 5 : snoozes === 1 ? 8 : 12;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 md:p-4">
      {/* TOP BAR */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="pointer-events-auto brutal-panel flex flex-wrap items-center gap-3 px-3 py-2">
          <div className="flex items-center gap-2 border-r border-[#737B70] pr-3">
            <Clock className={`h-4 w-4 ${isLate ? 'text-[#F1F2E9]' : 'text-[#B7FF72]'}`} />
            <div>
              <p className="font-mono text-base font-extrabold leading-none text-[#F1F2E9]">
                {formatClock(clockMinutes)}
              </p>
              <p className={`font-mono text-[10px] uppercase ${isLate ? 'text-[#B7FF72]' : 'text-[#737B70]'}`}>
                {isLate ? `LATE +${Math.abs(remaining)}m` : `${remaining}m LEFT`}
              </p>
            </div>
          </div>

          <StatBar label="ENERGY" value={status.energy} accent="#B7FF72" />
          <StatBar label="FOCUS" value={status.focusMeter} accent="#B7FF72" />
          <StatBar label="STUDY" value={status.studyProgress} accent="#F1F2E9" />

          {timeBlindnessRate > 1 && (
            <span className="brutal-tag brutal-tag-lime">{timeBlindnessRate}x CLOCK</span>
          )}

          <div className="hidden border-l border-[#737B70] pl-3 sm:block">
            <p className="font-mono text-[10px] uppercase text-[#737B70]">ACTIVITY</p>
            <p className="font-mono text-xs font-bold uppercase text-[#B7FF72]">
              {activeActivity === 'idle'
                ? 'ROAMING'
                : !characterArrived
                ? `WALK → ${activeActivity}`
                : activeActivity.replace('_', ' ')}
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <span className="brutal-tag hidden md:inline">{coins} COINS</span>
          <button
            onClick={() => setScreen('character_select')}
            className="brutal-btn px-2.5 py-2 text-[11px]"
            title="Switch character"
          >
            <Users className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{character === 'male' ? 'M' : 'F'}</span>
          </button>
          <button
            onClick={() => setScreen('customise')}
            className="brutal-btn px-2.5 py-2 text-[11px]"
            title="Customise"
          >
            <Shirt className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={finishScenario}
            className="brutal-btn brutal-btn-primary px-3 py-2 text-[11px]"
          >
            <Flag className="h-3.5 w-3.5" /> End Day
          </button>
          <button
            onClick={() => setPaused(true)}
            className="brutal-btn px-2.5 py-2 text-[11px]"
            aria-label="Pause game"
          >
            <Pause className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Live Real-Time Distraction Notification Pull */}
      {distractionPing && (
        <div className="pointer-events-auto fixed right-4 top-20 z-30 w-72 brutal-panel-lime p-3">
          <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase text-[#B7FF72]">
            <Smartphone className="h-3.5 w-3.5" /> {distractionPing.title}
          </div>
          <p className="mt-1 text-xs text-[#F1F2E9]">{distractionPing.body}</p>
          <div className="mt-2.5 flex gap-2">
            <button onClick={acceptDistractionPing} className="brutal-btn brutal-btn-primary flex-1 py-1.5 text-[10px]">
              {distractionPing.ctaLabel}
            </button>
            <button onClick={dismissDistractionPing} className="brutal-btn flex-1 py-1.5 text-[10px]">
              Mute (+Focus)
            </button>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className="pointer-events-none mx-auto mt-1">
          <div
            className={`border-2 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider shadow-[3px_3px_0px_#111512] ${
              toast.tone === 'lime'
                ? 'border-[#111512] bg-[#B7FF72] text-[#111512]'
                : toast.tone === 'warn'
                ? 'border-[#B7FF72] bg-[#111512] text-[#B7FF72]'
                : 'border-[#737B70] bg-[#18251D] text-[#F1F2E9]'
            }`}
          >
            {toast.text}
          </div>
        </div>
      )}

      {/* MIDDLE AREA */}
      <div className="my-auto flex items-center justify-between gap-3">
        {!(activityOpen && activeActivity === 'car_game') && (
          <div className="hidden brutal-panel w-52 p-3 lg:block">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7FF72]">
              {scenario.title}
            </p>
            <div className="relative mt-2.5 space-y-2.5 pl-4">
              {/* Vertical brutalist timeline connector */}
              <div className="absolute bottom-2 left-[5px] top-2 w-[2px] bg-[#2A3A2F]" />
              {schedule.map((item) => (
                <button
                  key={item.id}
                  onClick={() => requestActivity(item.activity)}
                  className="pointer-events-auto relative flex w-full items-center justify-between gap-1 text-left font-mono text-[10px] hover:text-[#B7FF72]"
                >
                  <span
                    className={`absolute -left-[15px] h-2.5 w-2.5 border ${
                      item.completed
                        ? 'border-[#B7FF72] bg-[#B7FF72]'
                        : 'border-[#737B70] bg-[#111512]'
                    }`}
                  />
                  <span className="truncate">
                    <span className={item.completed ? 'line-through text-[#737B70]' : 'text-[#F1F2E9]'}>
                      {item.label}
                    </span>
                  </span>
                  <span className="text-[#737B70]">{formatClock(item.timeMinutes)}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 border-t border-[#2A3A2F] pt-1.5 font-mono text-[10px] text-[#737B70]">
              Deadline: <strong className="text-[#F1F2E9]">{formatClock(deadlineMinutes)}</strong>
            </p>
          </div>
        )}

        {/* Upgraded Interactive Snoozing Alarm: instant tempting Snooze vs Hold-to-Wake-Up */}
        {alarmActive && (
          <div className="pointer-events-auto brutal-panel-lime mx-auto w-full max-w-sm p-5 text-center">
            <BellRing className="mx-auto h-7 w-7 text-[#B7FF72]" />
            <p className="mt-2 font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
              {formatClock(clockMinutes)} · ALARM RINGING
            </p>
            <h3 className="mt-1 text-2xl font-bold uppercase">Just Five More Minutes?</h3>
            <p className="mt-1 font-mono text-[11px] text-[#737B70]">
              Snoozed {snoozes}x · Next snooze escalates to +{nextSnoozeCost}m!
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              <button
                onClick={snoozeAlarm}
                className="brutal-btn brutal-btn-primary w-full py-3.5 text-sm"
              >
                SNOOZE (+{nextSnoozeCost}m)
              </button>

              <button
                onPointerDown={startWakeHold}
                onPointerUp={cancelWakeHold}
                onPointerLeave={cancelWakeHold}
                className="relative w-full overflow-hidden border-2 border-[#737B70] bg-[#111512] py-2.5 font-mono text-xs font-bold uppercase text-[#F1F2E9] hover:border-[#B7FF72]"
              >
                <span
                  className="absolute inset-y-0 left-0 bg-[#B7FF72]/35 transition-all duration-75"
                  style={{ width: `${wakeHold}%` }}
                />
                <span className="relative z-10 flex items-center justify-center gap-1.5">
                  <BellOff className="h-3.5 w-3.5" />
                  {wakeHold > 0 ? `HOLDING TO WAKE... ${wakeHold}%` : 'Hold to Get Up'}
                </span>
              </button>
            </div>
          </div>
        )}

        {activityOpen && activeActivity === 'study' && (
          <div className="ml-auto">
            <StudyPanel />
          </div>
        )}
        {activityOpen && activeActivity === 'read' && (
          <div className="ml-auto">
            <ReadPanel />
          </div>
        )}
        {activityOpen && activeActivity === 'scroll' && (
          <div className="ml-auto">
            <SocialFeedOverlay />
          </div>
        )}
        {activityOpen && activeActivity === 'watch' && (
          <div className="ml-auto">
            <TvShowOverlay />
          </div>
        )}
        {activityOpen && activeActivity === 'rest' && !alarmActive && (
          <div className="ml-auto">
            <RestOverlay />
          </div>
        )}
        {activityOpen && activeActivity === 'get_ready' && (
          <div className="ml-auto">
            <GetReadyOverlay />
          </div>
        )}
      </div>

      {activityOpen && activeActivity === 'car_game' && <CarGameHUD />}

      {/* BOTTOM BAR */}
      <div className="flex items-end justify-between gap-2">
        <div className="pointer-events-auto grid grid-cols-3 gap-1 md:hidden">
          <div />
          <button
            onPointerDown={() => (mobileMoveRef.current = { x: 0, z: -1 })}
            onPointerUp={() => (mobileMoveRef.current = { x: 0, z: 0 })}
            onPointerLeave={() => (mobileMoveRef.current = { x: 0, z: 0 })}
            className="brutal-btn h-9 w-9 p-0 text-xs"
            aria-label="Move up"
          >
            W
          </button>
          <div />
          <button
            onPointerDown={() => (mobileMoveRef.current = { x: -1, z: 0 })}
            onPointerUp={() => (mobileMoveRef.current = { x: 0, z: 0 })}
            onPointerLeave={() => (mobileMoveRef.current = { x: 0, z: 0 })}
            className="brutal-btn h-9 w-9 p-0 text-xs"
            aria-label="Move left"
          >
            A
          </button>
          <button
            onPointerDown={() => (mobileMoveRef.current = { x: 0, z: 1 })}
            onPointerUp={() => (mobileMoveRef.current = { x: 0, z: 0 })}
            onPointerLeave={() => (mobileMoveRef.current = { x: 0, z: 0 })}
            className="brutal-btn h-9 w-9 p-0 text-xs"
            aria-label="Move down"
          >
            S
          </button>
          <button
            onPointerDown={() => (mobileMoveRef.current = { x: 1, z: 0 })}
            onPointerUp={() => (mobileMoveRef.current = { x: 0, z: 0 })}
            onPointerLeave={() => (mobileMoveRef.current = { x: 0, z: 0 })}
            className="brutal-btn h-9 w-9 p-0 text-xs"
            aria-label="Move right"
          >
            D
          </button>
        </div>

        <div className="pointer-events-auto brutal-panel mx-auto flex max-w-full gap-1.5 overflow-x-auto p-1.5">
          {ACTIVITY_LIST.map((act) => {
            const isSelected = activeActivity === act.id;
            return (
              <button
                key={act.id}
                onClick={() => requestActivity(act.id)}
                className={`whitespace-nowrap border-2 px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase transition ${
                  isSelected
                    ? 'border-[#111512] bg-[#B7FF72] text-[#111512]'
                    : 'border-[#737B70] bg-[#111512] text-[#F1F2E9] hover:border-[#B7FF72] hover:text-[#B7FF72]'
                }`}
              >
                <span className="mr-1 opacity-60">{act.keyHint}</span>
                {act.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatBar({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="w-16 sm:w-20">
      <div className="flex justify-between font-mono text-[9px] uppercase text-[#737B70]">
        <span>{label}</span>
        <span className="font-bold text-[#F1F2E9]">{value}%</span>
      </div>
      <div className="mt-0.5 h-1.5 w-full bg-[#111512]">
        <div className="h-full transition-all duration-200" style={{ width: `${value}%`, backgroundColor: accent }} />
      </div>
    </div>
  );
}
