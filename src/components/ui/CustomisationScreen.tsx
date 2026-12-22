import { ArrowLeft, Check, Lock } from 'lucide-react';
import { DECOR_ITEMS, OUTFITS } from '../../data/customisation';
import { useGameStore } from '../../store/useGameStore';

export function CustomisationScreen() {
  const coins = useGameStore((s) => s.coins);
  const selectedOutfit = useGameStore((s) => s.selectedOutfit);
  const unlockedOutfits = useGameStore((s) => s.unlockedOutfits);
  const unlockedDecor = useGameStore((s) => s.unlockedDecor);
  const enabledDecor = useGameStore((s) => s.enabledDecor);
  const buyOrEquipOutfit = useGameStore((s) => s.buyOrEquipOutfit);
  const buyOrToggleDecor = useGameStore((s) => s.buyOrToggleDecor);
  const setScreen = useGameStore((s) => s.setScreen);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 md:p-8">
      <div className="pointer-events-auto flex items-center justify-between">
        <button onClick={() => setScreen('title')} className="brutal-btn px-3 py-2 text-xs">
          <ArrowLeft className="h-4 w-4" /> Menu
        </button>
        <span className="brutal-tag brutal-tag-lime">{coins} COINS</span>
      </div>

      {/* Right drawer so player sees outfit updates LIVE on their 3D character */}
      <div className="pointer-events-auto brutal-panel-lime ml-auto max-h-[82vh] w-full max-w-md overflow-y-auto p-5">
        <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#B7FF72]">
          Style & Brutalist Decor
        </p>
        <h2 className="mt-1 text-2xl font-bold uppercase">Customise</h2>

        <h3 className="mt-4 font-mono text-xs font-bold uppercase text-[#737B70]">Outfits</h3>
        <div className="mt-2 space-y-2">
          {OUTFITS.map((item) => {
            const owned = unlockedOutfits.includes(item.id);
            const equipped = selectedOutfit === item.id;
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 border-2 border-[#737B70] bg-[#111512] p-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 border border-[#737B70]">
                    <div className="h-full w-1/2" style={{ backgroundColor: item.hoodieColor }} />
                    <div className="h-full w-1/2" style={{ backgroundColor: item.accentColor }} />
                  </div>
                  <div>
                    <p className="font-mono text-xs font-bold uppercase">{item.name}</p>
                    <p className="text-[11px] text-[#737B70]">{item.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => buyOrEquipOutfit(item.id)}
                  className={`brutal-btn shrink-0 px-2.5 py-1.5 text-[10px] ${
                    equipped ? 'brutal-btn-primary' : ''
                  }`}
                >
                  {equipped ? (
                    <>
                      <Check className="h-3 w-3" /> On
                    </>
                  ) : owned ? (
                    'Equip'
                  ) : (
                    <>
                      <Lock className="h-3 w-3" /> {item.cost}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <h3 className="mt-5 font-mono text-xs font-bold uppercase text-[#737B70]">
          Apartment Decor
        </h3>
        <div className="mt-2 space-y-2">
          {DECOR_ITEMS.map((item) => {
            const owned = unlockedDecor.includes(item.id);
            const placed = enabledDecor.includes(item.id);
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 border-2 border-[#737B70] bg-[#111512] p-2.5"
              >
                <div>
                  <p className="font-mono text-xs font-bold uppercase">{item.name}</p>
                  <p className="text-[11px] text-[#737B70]">{item.description}</p>
                </div>
                <button
                  onClick={() => buyOrToggleDecor(item.id)}
                  className={`brutal-btn shrink-0 px-2.5 py-1.5 text-[10px] ${
                    placed ? 'brutal-btn-primary' : ''
                  }`}
                >
                  {owned ? (placed ? 'Placed' : 'Hidden') : `${item.cost} Coins`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div />
    </div>
  );
}
