import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Droplets, LampDesk, RotateCcw, Smartphone, Tv, Volume2 } from 'lucide-react';
import type * as THREE from 'three';
import { sound } from '../../systems/audio';

export interface HauntItem {
  id: 'tap' | 'lamp' | 'tv' | 'phone';
  label: string;
  ghostHint: string;
  reveal: string;
  icon: 'tap' | 'lamp' | 'tv' | 'phone';
  pos: [number, number, number];
}

export const HAUNT_ITEMS: HauntItem[] = [
  {
    id: 'tap',
    label: 'Bathroom Tap',
    ghostHint: 'Dripping echo in the dark near the mirror...',
    reveal: 'Tap left running in the restroom.',
    icon: 'tap',
    pos: [0.3, 0, 3.3],
  },
  {
    id: 'lamp',
    label: 'Study Monitor',
    ghostHint: 'Flickering shadow across the back-left desk...',
    reveal: 'Study screen left glowing.',
    icon: 'lamp',
    pos: [-4.1, 0, -2.15],
  },
  {
    id: 'tv',
    label: 'Living Room TV',
    ghostHint: 'Low static buzz near the front-right sofa...',
    reveal: 'TV left humming on standby.',
    icon: 'tv',
    pos: [3.2, 0, 2.6],
  },
  {
    id: 'phone',
    label: 'Unplugged Phone',
    ghostHint: 'Vibrating buzz echoing off the coffee table...',
    reveal: 'Phone left buzzing in the dark.',
    icon: 'phone',
    pos: [2.5, 0, 1.5],
  },
];

const INTERACT_RANGE = 2.05;
const TOTAL_SECONDS = 90;

interface NightCheckOverlayProps {
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  mobileMoveRef: React.MutableRefObject<{ x: number; z: number }>;
  fixedIds: string[];
  onFix: (id: string) => void;
  onRestart: () => void;
  onExit: () => void;
}

export function NightCheckOverlay({
  playerPosRef,
  mobileMoveRef,
  fixedIds,
  onFix,
  onRestart,
  onExit,
}: NightCheckOverlayProps) {
  const [panic, setPanic] = useState(14);
  const [peakPanic, setPeakPanic] = useState(14);
  const [timeLeft, setTimeLeft] = useState(TOTAL_SECONDS);
  const [blackoutFlash, setBlackoutFlash] = useState(false);
  const [nearest, setNearest] = useState<{ item: HauntItem; dist: number; dir: string } | null>(null);

  const remaining = HAUNT_ITEMS.filter((i) => !fixedIds.includes(i.id));
  const allFixed = remaining.length === 0;
  const failed = !allFixed && (panic >= 100 || timeLeft <= 0);
  const activeHint = nearest?.item ?? remaining[0];

  // Track real-time player distance & direction to nearest forgotten sound
  useEffect(() => {
    if (allFixed || failed) return;
    const poll = window.setInterval(() => {
      const p = playerPosRef.current;
      let best: { item: HauntItem; dist: number; dir: string } | null = null;
      for (const item of remaining) {
        const dx = item.pos[0] - p.x;
        const dz = item.pos[2] - p.z;
        const dist = Math.hypot(dx, dz);
        if (!best || dist < best.dist) {
          const ns = dz < -0.7 ? 'FRONT' : dz > 0.7 ? 'BACK' : '';
          const ew = dx < -0.7 ? 'LEFT' : dx > 0.7 ? 'RIGHT' : '';
          const dir = [ns, ew].filter(Boolean).join('-') || 'HERE';
          best = { item, dist, dir };
        }
      }
      setNearest(best);
    }, 100);
    return () => window.clearInterval(poll);
  }, [allFixed, failed, playerPosRef, fixedIds.length]);

  // Press E to fix when physically close!
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') && nearest && nearest.dist <= INTERACT_RANGE) {
        handleFix(nearest.item.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nearest]);

  // Rising panic, countdown timer, eerie audio cues & brief blackout glitch
  useEffect(() => {
    if (allFixed || failed) return;
    const tId = window.setInterval(() => {
      setTimeLeft((s) => Math.max(0, s - 1));
      setPanic((p) => {
        const next = Math.min(100, p + 0.75 + remaining.length * 0.48);
        setPeakPanic((pk) => Math.max(pk, next));
        return next;
      });
    }, 1000);
    const sId = window.setInterval(() => {
      if (activeHint?.id === 'tap') sound.drip();
      else sound.flickerBuzz();
      if (panic > 45 && Math.random() < 0.45) {
        setBlackoutFlash(true);
        window.setTimeout(() => setBlackoutFlash(false), 220);
      }
    }, 2800);
    return () => {
      window.clearInterval(tId);
      window.clearInterval(sId);
    };
  }, [allFixed, failed, remaining.length, activeHint?.id, panic]);

  const handleFix = (id: string) => {
    if (fixedIds.includes(id) || failed) return;
    sound.confirm();
    setPanic((p) => Math.max(0, p - 24));
    onFix(id);
    if (remaining.length === 1) {
      sound.complete();
    }
  };

  const canInteract = Boolean(nearest && nearest.dist <= INTERACT_RANGE);
  const panicEdgeOpacity = allFixed ? 0 : Math.min(0.65, panic / 145);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4">
      {/* Screen-edge tension vignette when Panic rises */}
      <div
        className="pointer-events-none fixed inset-0 transition-opacity duration-300"
        style={{
          boxShadow: `inset 0 0 ${40 + panic * 1.1}px rgba(183, 255, 114, ${panicEdgeOpacity * 0.45}), inset 0 0 140px rgba(0, 0, 0, ${0.45 + panic / 200})`,
        }}
      />
      {/* Brief electrical blackout flicker */}
      {blackoutFlash && (
        <div className="pointer-events-none fixed inset-0 z-30 bg-[#111512]/90" />
      )}

      {/* TOP BAR */}
      <div className="flex items-start justify-between gap-2">
        <div className="pointer-events-auto brutal-panel-lime flex flex-wrap items-center gap-4 px-3.5 py-2">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7FF72]">
              {allFixed ? 'LIGHTS STEADY' : failed ? 'BLACKOUT' : `TIME ${String(Math.floor(timeLeft / 60)).padStart(2, '0')}:${String(timeLeft % 60).padStart(2, '0')}`}
            </p>
            <p className="font-mono text-sm font-bold text-[#F1F2E9]">
              {fixedIds.length}/{HAUNT_ITEMS.length} Found
            </p>
          </div>
          <div className="w-32">
            <div className="flex justify-between font-mono text-[9px] uppercase text-[#737B70]">
              <span>Panic</span>
              <span className="font-bold text-[#B7FF72]">{Math.round(panic)}%</span>
            </div>
            <div className="mt-0.5 h-2 w-full border border-[#737B70] bg-[#111512]">
              <div
                className="h-full transition-all duration-200"
                style={{
                  width: `${panic}%`,
                  backgroundColor: panic > 75 ? '#F1F2E9' : '#B7FF72',
                }}
              />
            </div>
          </div>
        </div>

        <button onClick={onExit} className="pointer-events-auto brutal-btn px-3 py-2 text-xs">
          <ArrowLeft className="h-3.5 w-3.5" /> Menu
        </button>
      </div>

      {/* CENTER: Proximity Action Prompt when player physically walks near the sound */}
      {!allFixed && !failed && canInteract && nearest && (
        <div className="pointer-events-auto mx-auto my-auto">
          <button
            onClick={() => handleFix(nearest.item.id)}
            className="brutal-btn brutal-btn-primary animate-pulse px-6 py-4 text-sm shadow-[6px_6px_0px_#111512]"
          >
            [E] Turn Off {nearest.item.label}
          </button>
        </div>
      )}

      {/* END STATES: WIN OR BLACKOUT */}
      {allFixed && (
        <div className="pointer-events-auto brutal-panel-lime mx-auto my-auto w-full max-w-md p-6 text-center">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
            All Clear · Apartment Calm
          </p>
          <h2 className="mt-2 text-4xl font-bold uppercase text-[#F1F2E9]">No Ghosts.</h2>
          <p className="mt-1 text-sm text-[#737B70]">
            Just 4 little things you forgot before going to bed.
          </p>
          <div className="mt-4 space-y-1.5 border-y border-[#2A3A2F] py-3 text-left font-mono text-[11px] text-[#F1F2E9]">
            {HAUNT_ITEMS.map((item) => (
              <p key={item.id} className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#B7FF72]" /> {item.reveal}
              </p>
            ))}
          </div>
          <p className="mt-3 font-mono text-[11px] text-[#737B70]">
            Cleared with <strong className="text-[#F1F2E9]">{timeLeft}s</strong> left · Peak panic{' '}
            <strong className="text-[#B7FF72]">{Math.round(peakPanic)}%</strong>
          </p>
          <div className="mt-4 flex gap-2">
            <button onClick={onRestart} className="brutal-btn brutal-btn-primary flex-1 py-2.5 text-xs">
              <RotateCcw className="h-3.5 w-3.5" /> Play Again
            </button>
            <button onClick={onExit} className="brutal-btn flex-1 py-2.5 text-xs">
              Menu
            </button>
          </div>
        </div>
      )}

      {failed && (
        <div className="pointer-events-auto brutal-panel-lime mx-auto my-auto w-full max-w-md p-6 text-center">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
            Panic Maxed Out
          </p>
          <h2 className="mt-2 text-3xl font-bold uppercase text-[#F1F2E9]">Still No Ghosts.</h2>
          <p className="mt-2 text-sm text-[#737B70]">
            You froze in the dark over{' '}
            <strong className="text-[#F1F2E9]">{remaining.length} forgotten things</strong>. Check them faster next time.
          </p>
          <div className="mt-5 flex gap-2">
            <button onClick={onRestart} className="brutal-btn brutal-btn-primary flex-1 py-2.5 text-xs">
              <RotateCcw className="h-3.5 w-3.5" /> Try Again
            </button>
            <button onClick={onExit} className="brutal-btn flex-1 py-2.5 text-xs">
              Menu
            </button>
          </div>
        </div>
      )}

      {/* BOTTOM: Directional Sonar Cue + Mobile D-Pad */}
      {!allFixed && !failed && (
        <div className="flex items-end justify-between gap-3">
          {/* Mobile D-pad */}
          <div className="pointer-events-auto grid grid-cols-3 gap-1 md:hidden">
            <div />
            <button
              onPointerDown={() => (mobileMoveRef.current = { x: 0, z: -1 })}
              onPointerUp={() => (mobileMoveRef.current = { x: 0, z: 0 })}
              onPointerLeave={() => (mobileMoveRef.current = { x: 0, z: 0 })}
              className="brutal-btn h-10 w-10 p-0 text-xs"
            >
              W
            </button>
            <div />
            <button
              onPointerDown={() => (mobileMoveRef.current = { x: -1, z: 0 })}
              onPointerUp={() => (mobileMoveRef.current = { x: 0, z: 0 })}
              onPointerLeave={() => (mobileMoveRef.current = { x: 0, z: 0 })}
              className="brutal-btn h-10 w-10 p-0 text-xs"
            >
              A
            </button>
            <button
              onPointerDown={() => (mobileMoveRef.current = { x: 0, z: 1 })}
              onPointerUp={() => (mobileMoveRef.current = { x: 0, z: 0 })}
              onPointerLeave={() => (mobileMoveRef.current = { x: 0, z: 0 })}
              className="brutal-btn h-10 w-10 p-0 text-xs"
            >
              S
            </button>
            <button
              onPointerDown={() => (mobileMoveRef.current = { x: 1, z: 0 })}
              onPointerUp={() => (mobileMoveRef.current = { x: 0, z: 0 })}
              onPointerLeave={() => (mobileMoveRef.current = { x: 0, z: 0 })}
              className="brutal-btn h-10 w-10 p-0 text-xs"
            >
              D
            </button>
          </div>

          <div className="mx-auto w-full max-w-lg border-l-4 border-[#B7FF72] bg-[#18251D]/95 px-4 py-2.5">
            <div className="flex items-center justify-between gap-3 font-mono text-xs">
              <span className="flex items-center gap-2 text-[#F1F2E9]">
                <Volume2 className="h-4 w-4 shrink-0 text-[#B7FF72]" />
                {activeHint?.ghostHint}
              </span>
              {nearest && (
                <span className="shrink-0 font-bold text-[#B7FF72]">
                  {nearest.dist.toFixed(1)}m · {nearest.dir}
                </span>
              )}
            </div>
            <div className="mt-2 flex gap-3 font-mono text-[10px] uppercase text-[#737B70]">
              {HAUNT_ITEMS.map((it) => {
                const done = fixedIds.includes(it.id);
                const Icon =
                  it.icon === 'tap'
                    ? Droplets
                    : it.icon === 'lamp'
                    ? LampDesk
                    : it.icon === 'tv'
                    ? Tv
                    : Smartphone;
                return (
                  <span
                    key={it.id}
                    className={`flex items-center gap-1 ${done ? 'text-[#B7FF72] line-through opacity-70' : ''}`}
                  >
                    <Icon className="h-3 w-3" /> {it.label}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="hidden w-16 md:block" />
        </div>
      )}
    </div>
  );
}
