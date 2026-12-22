import { useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { READ_CHAPTERS } from '../../data/content';
import { useGameStore } from '../../store/useGameStore';

export function ReadPanel() {
  const status = useGameStore((s) => s.status);
  const recordReadBlock = useGameStore((s) => s.recordReadBlock);
  const cancelActivity = useGameStore((s) => s.cancelActivity);
  const [chapterIdx, setChapterIdx] = useState(0);

  const chapter = READ_CHAPTERS[chapterIdx % READ_CHAPTERS.length];

  const handleRead = () => {
    recordReadBlock(15, 25);
    setChapterIdx((i) => i + 1);
  };

  return (
    <div className="pointer-events-auto brutal-panel-lime w-full max-w-md p-4">
      <div className="flex items-center justify-between border-b border-[#737B70] pb-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#B7FF72]" />
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#B7FF72]">
            Reading Corner
          </span>
        </div>
        <button
          onClick={cancelActivity}
          aria-label="Leave reading corner"
          className="border border-[#737B70] p-1 text-[#F1F2E9] hover:border-[#B7FF72] hover:text-[#B7FF72]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-3">
        <div className="flex justify-between font-mono text-[11px] uppercase">
          <span className="text-[#737B70]">Reading Progress</span>
          <span className="font-bold text-[#B7FF72]">{status.readProgress}%</span>
        </div>
        <div className="mt-1 h-2.5 w-full border border-[#737B70] bg-[#111512]">
          <div
            className="h-full bg-[#B7FF72] transition-all duration-200"
            style={{ width: `${status.readProgress}%` }}
          />
        </div>
      </div>

      <div className="mt-4 border-2 border-[#737B70] bg-[#111512] p-3.5">
        <p className="font-mono text-[11px] font-bold uppercase text-[#B7FF72]">{chapter.title}</p>
        <p className="mt-2 text-sm leading-relaxed text-[#F1F2E9]">{chapter.excerpt}</p>
      </div>

      <p className="mt-3 font-mono text-[11px] text-[#737B70]">
        Calm focus: +25% reading, +4 fun, +1 health, -2 energy.
      </p>

      <div className="mt-4 flex gap-2">
        <button onClick={handleRead} className="brutal-btn brutal-btn-primary flex-1 px-3 py-2 text-xs">
          Read Chapter (+15m)
        </button>
        <button onClick={cancelActivity} className="brutal-btn px-3 py-2 text-xs">
          Stop
        </button>
      </div>
    </div>
  );
}
