import {
  BellOff,
  BellRing,
  CheckCircle2,
  Circle,
  Clock,
  Flag,
  Pause,
  Shirt,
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
  const toast = useGameStore((s) => s.toast);
  const coins = useGameStore((s) => s.coins);
  const character = useGameStore((s) => s.character);

  const requestActivity = useGameStore((s) => s.requestActivity);
  const setPaused = useGameStore((s) => s.setPaused);
  const setScreen = useGameStore((s) => s.setScreen);
  const dismissAlarm = useGameStore((s) => s.dismissAlarm);
  const snoozeAlarm = useGameStore((s) => s.snoozeAlarm);
  const finishScenario = useGameStore((s) => s.finishScenario);

  const scenario = SCENARIO_MAP[scenarioId];
  const remaining = deadlineMinutes - clockMinutes;
  const isLate = remaining < 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 md:p-4">
      {/* TOP BAR */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        {/* Left: Clock + Status compact brutalist strip */}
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
          <StatBar label="HEALTH" value={status.health} accent="#F1F2E9" />
          <StatBar label="STUDY" value={status.studyProgress} accent="#B7FF72" />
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

      {/* MIDDLE AREA: Schedule card (left) + Active Activity Panel (right) */}
      <div className="my-auto flex items-center justify-between gap-3">
        {/* Compact Schedule (hidden when full-screen car game is up) */}
        {!(activityOpen && activeActivity === 'car_game') && (
          <div className="hidden brutal-panel w-52 p-3 lg:block">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7FF72]">
              {scenario.title}
            </p>
            <div className="mt-2 space-y-1.5">
              {schedule.map((item) => (
                <button
                  key={item.id}
                  onClick={() => requestActivity(item.activity)}
                  className="pointer-events-auto flex w-full items-center justify-between gap-1 text-left font-mono text-[10px] hover:text-[#B7FF72]"
                >
                  <span className="flex items-center gap-1.5 truncate">
                    {item.completed ? (
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-[#B7FF72]" />
                    ) : (
                      <Circle className="h-3 w-3 shrink-0 text-[#737B70]" />
                    )}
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

        {/* Active alarm banner for Scenario 1 */}
        {alarmActive && (
          <div className="pointer-events-auto brutal-panel-lime mx-auto w-full max-w-sm p-5 text-center">
            <BellRing className="mx-auto h-7 w-7 text-[#B7FF72]" />
            <p className="mt-2 font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
              {formatClock(clockMinutes)} · ALARM RINGING
            </p>
            <h3 className="mt-1 text-xl font-bold uppercase">Just Five More Minutes?</h3>
            <p className="mt-1 font-mono text-[11px] text-[#737B70]">
              Snoozed {snoozes}x so far. Each snooze adds +5m to the clock.
            </p>
            <div className="mt-4 flex gap-2">
              <button onClick={snoozeAlarm} className="brutal-btn flex-1 py-2 text-xs">
                Snooze (+5m)
              </button>
              <button onClick={dismissAlarm} className="brutal-btn brutal-btn-primary flex-1 py-2 text-xs">
                <BellOff className="h-3.5 w-3.5" /> Get Up
              </button>
            </div>
          </div>
        )}

        {/* Activity interactive overlays when character arrives */}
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

      {/* Playable 3D Car Racing Mini-Game Modal */}
      {activityOpen && activeActivity === 'car_game' && <CarGameHUD />}

      {/* BOTTOM BAR: Quick Activity Switch + Mobile Touch Controls */}
      <div className="flex items-end justify-between gap-2">
        {/* Compact mobile D-pad */}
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

        {/* Activity Switch Dock */}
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
