import { ArrowLeft, Check } from 'lucide-react';
import { OUTFITS } from '../../data/customisation';
import { useGameStore } from '../../store/useGameStore';
import { CharacterId } from '../../types/game';

export function CharacterSelect() {
  const character = useGameStore((s) => s.character);
  const setCharacter = useGameStore((s) => s.setCharacter);
  const selectedOutfit = useGameStore((s) => s.selectedOutfit);
  const unlockedOutfits = useGameStore((s) => s.unlockedOutfits);
  const buyOrEquipOutfit = useGameStore((s) => s.buyOrEquipOutfit);
  const setScreen = useGameStore((s) => s.setScreen);

  const options: { id: CharacterId; label: string; style: string }[] = [
    { id: 'male', label: 'Male Identity', style: 'Textured crop · Oversized hoodie · Cargos' },
    { id: 'female', label: 'Female Identity', style: 'High ponytail · Oversized hoodie · Cargos' },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 md:p-8">
      <div className="pointer-events-auto flex items-center justify-between">
        <button onClick={() => setScreen('title')} className="brutal-btn px-3 py-2 text-xs">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <span className="brutal-tag brutal-tag-lime">EQUAL STATS · SWITCH ANYTIME</span>
      </div>

      {/* Side control panel so the live 3D character stays visible in center */}
      <div className="pointer-events-auto brutal-panel-lime ml-auto w-full max-w-sm p-5">
        <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#B7FF72]">
          Character Setup
        </p>
        <h2 className="mt-1 text-2xl font-bold uppercase">Choose Your Character</h2>
        <p className="mt-1 font-mono text-[11px] text-[#737B70]">
          Both characters share identical speed, skills, rewards, and progress.
        </p>

        <div className="mt-4 space-y-2">
          {options.map((opt) => {
            const active = character === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setCharacter(opt.id)}
                className={`flex w-full items-center justify-between border-2 p-3 text-left transition ${
                  active
                    ? 'border-[#B7FF72] bg-[#B7FF72] text-[#111512]'
                    : 'border-[#737B70] bg-[#111512] text-[#F1F2E9] hover:border-[#B7FF72]'
                }`}
              >
                <div>
                  <p className="font-mono text-xs font-bold uppercase">{opt.label}</p>
                  <p className={`mt-0.5 text-[11px] ${active ? 'text-[#18251D]' : 'text-[#737B70]'}`}>
                    {opt.style}
                  </p>
                </div>
                {active && <Check className="h-4 w-4" />}
              </button>
            );
          })}
        </div>

        <p className="mt-4 font-mono text-[11px] font-bold uppercase text-[#737B70]">
          Unlocked Outfits
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {OUTFITS.filter((o) => unlockedOutfits.includes(o.id)).map((outfit) => {
            const eq = selectedOutfit === outfit.id;
            return (
              <button
                key={outfit.id}
                onClick={() => buyOrEquipOutfit(outfit.id)}
                className={`border-2 px-2 py-2 text-left font-mono text-[10px] font-bold uppercase ${
                  eq
                    ? 'border-[#B7FF72] bg-[#18251D] text-[#B7FF72]'
                    : 'border-[#737B70] bg-[#111512] text-[#F1F2E9]'
                }`}
              >
                <span
                  className="mr-1.5 inline-block h-2.5 w-2.5 border border-[#737B70]"
                  style={{ backgroundColor: outfit.hoodieColor }}
                />
                {outfit.name}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setScreen('scenario_select')}
          className="brutal-btn brutal-btn-primary mt-5 w-full py-2.5 text-xs"
        >
          Confirm & Choose Scenario
        </button>
      </div>

      <div className="pointer-events-none text-center font-mono text-[10px] uppercase tracking-widest text-[#737B70]">
        Drag anywhere left / right to rotate 3D character
      </div>
    </div>
  );
}
