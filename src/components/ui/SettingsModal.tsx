import { useEffect, useState } from 'react';
import { type User } from 'firebase/auth';
import { Cloud, LogOut, Volume2, VolumeX, X } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import {
  isFirebaseConfigured,
  loadProgressFromCloud,
  saveProgressToCloud,
  signInEmail,
  signInGoogle,
  signOutCloud,
  subscribeAuthUser,
} from '../../systems/cloudSync';

export function SettingsModal() {
  const settingsOpen = useGameStore((s) => s.settingsOpen);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const muted = useGameStore((s) => s.muted);
  const toggleMuted = useGameStore((s) => s.toggleMuted);
  const reduceMotion = useGameStore((s) => s.reduceMotion);
  const toggleReduceMotion = useGameStore((s) => s.toggleReduceMotion);
  const resetSave = useGameStore((s) => s.resetSave);
  const showToast = useGameStore((s) => s.showToast);

  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const cloudReady = isFirebaseConfigured();

  useEffect(() => {
    if (!settingsOpen || !cloudReady) return;
    return subscribeAuthUser((u) => setUser(u));
  }, [settingsOpen, cloudReady]);

  if (!settingsOpen) return null;

  const handleSaveCloud = async () => {
    setBusy(true);
    const s = useGameStore.getState();
    const res = await saveProgressToCloud({
      xp: s.xp,
      level: s.level,
      coins: s.coins,
      character: s.character,
      selectedOutfit: s.selectedOutfit,
      unlockedOutfits: s.unlockedOutfits,
      unlockedDecor: s.unlockedDecor,
      enabledDecor: s.enabledDecor,
      unlockedAchievements: s.unlockedAchievements,
      bestScores: s.bestScores as Record<string, number>,
      carAllTimeBest: s.carAllTimeBest,
      runsCompleted: s.runsCompleted,
      updatedAt: Date.now(),
    });
    setStatusMsg(res.message);
    if (res.ok) showToast('Cloud save updated', 'lime');
    setBusy(false);
  };

  const handleLoadCloud = async () => {
    setBusy(true);
    const res = await loadProgressFromCloud();
    if (res.ok && res.data) {
      const d = res.data;
      const cur = useGameStore.getState();
      useGameStore.setState({
        xp: Math.max(cur.xp, d.xp ?? 0),
        level: Math.max(cur.level, d.level ?? 1),
        coins: Math.max(cur.coins, d.coins ?? 0),
        character: d.character ?? cur.character,
        selectedOutfit: d.selectedOutfit ?? cur.selectedOutfit,
        unlockedOutfits: Array.from(new Set([...cur.unlockedOutfits, ...(d.unlockedOutfits ?? [])])),
        unlockedDecor: Array.from(new Set([...cur.unlockedDecor, ...(d.unlockedDecor ?? [])])),
        enabledDecor: Array.from(new Set([...cur.enabledDecor, ...(d.enabledDecor ?? [])])),
        unlockedAchievements: Array.from(
          new Set([...cur.unlockedAchievements, ...(d.unlockedAchievements ?? [])])
        ),
        bestScores: { ...cur.bestScores, ...(d.bestScores ?? {}) },
        carAllTimeBest: Math.max(cur.carAllTimeBest, d.carAllTimeBest ?? 0),
        runsCompleted: Math.max(cur.runsCompleted, d.runsCompleted ?? 0),
      });
      showToast('Cloud save merged', 'lime');
    }
    setStatusMsg(res.message);
    setBusy(false);
  };

  const handleGoogle = async () => {
    setBusy(true);
    setStatusMsg(null);
    const res = await signInGoogle();
    setStatusMsg(res.message);
    setBusy(false);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    const res = await signInEmail(email, password, authMode);
    setStatusMsg(res.message);
    if (res.ok) {
      setPassword('');
    }
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111512]/85 p-4">
      <div className="brutal-scroll brutal-panel-lime max-h-[90vh] w-full max-w-sm overflow-y-auto p-5">
        <div className="flex items-center justify-between border-b border-[#737B70] pb-2">
          <h2 className="font-mono text-sm font-bold uppercase tracking-widest text-[#B7FF72]">
            Settings
          </h2>
          <button
            onClick={() => setSettingsOpen(false)}
            className="border border-[#737B70] p-1 hover:border-[#B7FF72] hover:text-[#B7FF72]"
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <button
            onClick={toggleMuted}
            className="flex w-full items-center justify-between border-2 border-[#737B70] bg-[#111512] p-3 font-mono text-xs font-bold uppercase"
          >
            <span className="flex items-center gap-2">
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#B7FF72]" />}
              Sound Effects
            </span>
            <span className={muted ? 'text-[#737B70]' : 'text-[#B7FF72]'}>
              {muted ? 'OFF' : 'ON'}
            </span>
          </button>

          <button
            onClick={toggleReduceMotion}
            className="flex w-full items-center justify-between border-2 border-[#737B70] bg-[#111512] p-3 font-mono text-xs font-bold uppercase"
          >
            <span>Reduce Camera Motion</span>
            <span className={reduceMotion ? 'text-[#B7FF72]' : 'text-[#737B70]'}>
              {reduceMotion ? 'ON' : 'OFF'}
            </span>
          </button>

          {/* Optional Cloud Sync — never blocks gameplay */}
          <div className="border-t-2 border-[#2A3A2F] pt-3">
            <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase text-[#B7FF72]">
              <span className="flex items-center gap-1.5">
                <Cloud className="h-3.5 w-3.5" /> Optional Cloud Sync
              </span>
              <span className="text-[9px] text-[#737B70]">
                {cloudReady ? (user ? 'CONNECTED' : 'LOCAL ONLY') : 'LOCAL ONLY'}
              </span>
            </div>

            {!cloudReady ? (
              <p className="mt-1.5 font-mono text-[10px] text-[#737B70]">
                Progress is auto-saved on this device. No sign-in required to play.
              </p>
            ) : user ? (
              <div className="mt-2.5 space-y-2">
                <p className="truncate font-mono text-[11px] text-[#F1F2E9]">
                  {user.email ?? 'Signed-in player'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    disabled={busy}
                    onClick={handleSaveCloud}
                    className="brutal-btn brutal-btn-primary py-2 text-[10px]"
                  >
                    Save Cloud
                  </button>
                  <button
                    disabled={busy}
                    onClick={handleLoadCloud}
                    className="brutal-btn py-2 text-[10px]"
                  >
                    Load Cloud
                  </button>
                </div>
                <button
                  disabled={busy}
                  onClick={async () => {
                    await signOutCloud();
                    setStatusMsg('Signed out. Local save remains active.');
                  }}
                  className="brutal-btn w-full py-1.5 text-[10px]"
                >
                  <LogOut className="h-3 w-3" /> Sign Out
                </button>
              </div>
            ) : (
              <div className="mt-2.5 space-y-2">
                <button
                  disabled={busy}
                  onClick={handleGoogle}
                  className="brutal-btn brutal-btn-primary w-full py-2 text-[11px]"
                >
                  Continue with Google
                </button>

                <div className="flex border-b border-[#2A3A2F] font-mono text-[10px] uppercase">
                  <button
                    type="button"
                    onClick={() => setAuthMode('signup')}
                    className={`flex-1 py-1.5 font-bold ${
                      authMode === 'signup'
                        ? 'border-b-2 border-[#B7FF72] text-[#B7FF72]'
                        : 'text-[#737B70]'
                    }`}
                  >
                    Create Account
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode('signin')}
                    className={`flex-1 py-1.5 font-bold ${
                      authMode === 'signin'
                        ? 'border-b-2 border-[#B7FF72] text-[#B7FF72]'
                        : 'text-[#737B70]'
                    }`}
                  >
                    Sign In
                  </button>
                </div>

                <form onSubmit={handleEmailSubmit} className="space-y-2">
                  <input
                    type="email"
                    required
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border-2 border-[#737B70] bg-[#111512] px-2.5 py-1.5 font-mono text-xs text-[#F1F2E9] placeholder:text-[#737B70] focus:border-[#B7FF72] focus:outline-none"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Password (6+ chars)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full border-2 border-[#737B70] bg-[#111512] px-2.5 py-1.5 font-mono text-xs text-[#F1F2E9] placeholder:text-[#737B70] focus:border-[#B7FF72] focus:outline-none"
                  />
                  <button disabled={busy} type="submit" className="brutal-btn w-full py-2 text-[11px]">
                    {busy ? 'Working...' : authMode === 'signup' ? 'Create Account' : 'Sign In'}
                  </button>
                </form>
              </div>
            )}

            {statusMsg && (
              <p className="mt-2 border-l-2 border-[#B7FF72] bg-[#111512] px-2 py-1 font-mono text-[10px] text-[#F1F2E9]">
                {statusMsg}
              </p>
            )}
          </div>

          <button
            onClick={() => {
              if (window.confirm('Reset all local progress, coins, outfits, and best scores?')) {
                resetSave();
              }
            }}
            className="brutal-btn w-full py-2 text-xs text-[#F1F2E9]"
          >
            Reset Local Save
          </button>
        </div>
      </div>
    </div>
  );
}
