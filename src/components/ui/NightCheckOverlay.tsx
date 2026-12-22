import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Droplets, LampDesk, RotateCcw, Smartphone, Tv, Volume2 } from 'lucide-react';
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
    ghostHint: 'Dripping echo in the dark near the front mirror...',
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

interface NightCheckOverlayProps {
  fixedIds: string[];
  onFix: (id: string) => void;
  onRestart: () => void;
  onExit: () => void;
}

export function NightCheckOverlay({ fixedIds, onFix, onRestart, onExit }: NightCheckOverlayProps) {
  const [panic, setPanic] = useState(18);
  const [peakPanic, setPeakPanic] = useState(18);
  const [elapsed, setElapsed] = useState(0);

  const remaining = HAUNT_ITEMS.filter((i) => !fixedIds.includes(i.id));
  const allFixed = remaining.length === 0;
  const activeHint = remaining[0];

  // Live timer + panic meter + periodic eerie sound cue while things remain forgotten
  useEffect(() => {
    if (allFixed) return;
    const tId = window.setInterval(() => {
      setElapsed((e) => e + 1);
      setPanic((p) => {
        const next = Math.min(100, p + remaining.length * 0.9);
        setPeakPanic((pk) => Math.max(pk, next));
        return next;
      });
    }, 1000);
    const sId = window.setInterval(() => {
      if (activeHint?.id === 'tap') sound.drip();
      else sound.flickerBuzz();
    }, 3600);
    return () => {
      window.clearInterval(tId);
      window.clearInterval(sId);
    };
  }, [allFixed, remaining.length, activeHint?.id]);

  const handleFix = (id: string) => {
    if (fixedIds.includes(id)) return;
    sound.confirm();
    setPanic((p) => Math.max(0, p - 18));
    onFix(id);
    if (remaining.length === 1) {
      sound.complete();
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4">
      {/* Top minimal brutalist bar */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="pointer-events-auto brutal-panel-lime flex flex-wrap items-center gap-4 px-3 py-2">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7FF72]">
              Night Check · {allFixed ? 'CALM' : 'STRANGE SOUNDS'}
            </p>
            <p className="font-mono text-sm font-bold text-[#F1F2E9]">
              {fixedIds.length}/{HAUNT_ITEMS.length} Fixed · {elapsed}s
            </p>
          </div>
          <div className="w-28">
            <div className="flex justify-between font-mono text-[9px] uppercase text-[#737B70]">
              <span>Panic</span>
              <span className="font-bold text-[#B7FF72]">{Math.round(panic)}%</span>
            </div>
            <div className="mt-0.5 h-2 w-full border border-[#737B70] bg-[#111512]">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${panic}%`,
                  backgroundColor: panic > 70 ? '#F1F2E9' : '#B7FF72',
                }}
              />
            </div>
          </div>
        </div>

        <button onClick={onExit} className="pointer-events-auto brutal-btn px-3 py-2 text-xs">
          <ArrowLeft className="h-3.5 w-3.5" /> Menu
        </button>
      </div>

      {/* Bottom eerie hint OR calm reveal */}
      {!allFixed ? (
        <div className="pointer-events-auto mx-auto w-full max-w-2xl">
          {activeHint && (
            <div className="mb-2 flex items-center gap-2 border-l-4 border-[#B7FF72] bg-[#18251D]/95 px-3 py-2 font-mono text-xs text-[#F1F2E9]">
              <Volume2 className="h-4 w-4 shrink-0 text-[#B7FF72]" />
              <span>{activeHint.ghostHint}</span>
            </div>
          )}
          <div className="brutal-panel flex flex-wrap gap-2 p-2">
            {HAUNT_ITEMS.map((item) => {
              const done = fixedIds.includes(item.id);
              const Icon =
                item.icon === 'tap'
                  ? Droplets
                  : item.icon === 'lamp'
                  ? LampDesk
                  : item.icon === 'tv'
                  ? Tv
                  : Smartphone;
              return (
                <button
                  key={item.id}
                  disabled={done}
                  onClick={() => handleFix(item.id)}
                  className={`flex flex-1 min-w-[130px] items-center justify-center gap-1.5 border-2 px-2.5 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    done
                      ? 'border-[#2A3A2F] bg-[#111512] text-[#737B70] line-through'
                      : 'border-[#B7FF72] bg-[#18251D] text-[#B7FF72] hover:bg-[#B7FF72] hover:text-[#111512]'
                  }`}
                >
                  {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                  {done ? item.label : `Check ${item.label}`}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-center font-mono text-[10px] uppercase tracking-wider text-[#737B70]">
            Use WASD to walk the dark room or click the glowing beacon to fix it
          </p>
        </div>
      ) : (
        <div className="pointer-events-auto brutal-panel-lime mx-auto mb-6 w-full max-w-md p-6 text-center">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
            All Clear · Lights Steady
          </p>
          <h2 className="mt-2 text-3xl font-bold uppercase text-[#F1F2E9]">
            No Ghosts.
          </h2>
          <p className="mt-1 text-sm text-[#737B70]">
            Just 4 little things you forgot before going to bed.
          </p>
          <div className="mt-4 space-y-1 border-y border-[#2A3A2F] py-3 text-left font-mono text-[11px] text-[#F1F2E9]">
            {HAUNT_ITEMS.map((item) => (
              <p key={item.id} className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#B7FF72]" /> {item.reveal}
              </p>
            ))}
          </div>
          <p className="mt-3 font-mono text-[11px] text-[#737B70]">
            Cleared in <strong className="text-[#F1F2E9]">{elapsed}s</strong> · Peak panic{' '}
            <strong className="text-[#B7FF72]">{Math.round(peakPanic)}%</strong>
          </p>
          <div className="mt-4 flex gap-2">
            <button onClick={onRestart} className="brutal-btn brutal-btn-primary flex-1 py-2.5 text-xs">
              <RotateCcw className="h-3.5 w-3.5" /> Play Again
            </button>
            <button onClick={onExit} className="brutal-btn flex-1 py-2.5 text-xs">
              Back to Menu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
