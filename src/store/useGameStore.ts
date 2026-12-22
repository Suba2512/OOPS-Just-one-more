import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ACTIVITIES } from '../data/activities';
import { ACHIEVEMENTS, DECOR_ITEMS, OUTFITS } from '../data/customisation';
import { SCENARIO_MAP } from '../data/scenarios';
import { sound } from '../systems/audio';
import {
  ActivityId,
  CharacterId,
  DistractionPing,
  PlayerStatus,
  ScenarioId,
  ScenarioRunStats,
  ScheduleItem,
  ScreenId,
  StrategyId,
} from '../types/game';

interface PersistentProgress {
  xp: number;
  level: number;
  coins: number;
  character: CharacterId;
  selectedOutfit: string;
  unlockedOutfits: string[];
  unlockedDecor: string[];
  enabledDecor: string[];
  unlockedAchievements: string[];
  bestScores: Partial<Record<ScenarioId, number>>;
  carAllTimeBest: number;
  runsCompleted: number;
  muted: boolean;
  cameraSensitivity: number;
  reduceMotion: boolean;
}

interface GameState extends PersistentProgress {
  screen: ScreenId;
  paused: boolean;
  settingsOpen: boolean;

  // Active scenario state
  scenarioId: ScenarioId;
  strategy: StrategyId;
  clockMinutes: number;
  deadlineMinutes: number;
  schedule: ScheduleItem[];
  status: PlayerStatus;
  studyStartUnlocked: boolean;
  studyMomentum: number;
  timeBlindnessRate: number;
  loopBreakerCount: number;
  distractionPing: DistractionPing | null;

  // Character world state
  activeActivity: ActivityId;
  targetActivity: ActivityId | null;
  characterArrived: boolean;
  activitySessionMinutes: number;
  activityOpen: boolean; // True when character arrives and activity overlay/mini-game is active
  alarmActive: boolean;
  toast: { id: number; text: string; tone: 'lime' | 'warn' | 'neutral' } | null;

  // Run telemetry
  timeOnTaskMinutes: number;
  timeOnDistractionMinutes: number;
  timeOnRestMinutes: number;
  postponements: number;
  snoozes: number;
  reelsScrolled: number;
  episodesWatched: number;
  carRoundsPlayed: number;
  carBestScore: number;
  getReadyDone: string[];
  lastRun: ScenarioRunStats | null;

  // Actions
  setScreen: (screen: ScreenId) => void;
  setPaused: (paused: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setCharacter: (character: CharacterId) => void;
  toggleMuted: () => void;
  setCameraSensitivity: (val: number) => void;
  toggleReduceMotion: () => void;
  setStrategy: (strategy: StrategyId) => void;
  unlockStudyStart: () => void;
  claimLoopBreaker: (sourceLabel: string) => void;
  triggerDistractionPing: (source: DistractionPing['source']) => void;
  dismissDistractionPing: () => void;
  acceptDistractionPing: () => void;

  startScenario: (scenarioId: ScenarioId) => void;
  restartScenario: () => void;
  requestActivity: (activity: ActivityId) => void;
  confirmCharacterArrived: () => void;
  cancelActivity: () => void;

  // Core time + consequence engine
  advanceTime: (minutes: number, kind: 'task' | 'distraction' | 'rest', label?: string) => void;
  dismissAlarm: () => void;
  snoozeAlarm: () => void;
  recordStudyBlock: (minutes: number, progressGain: number, energyCost: number, answeredCorrectly?: boolean) => void;
  recordReadBlock: (minutes: number, progressGain: number) => void;
  recordScrollCard: (minutes: number, energyDelta: number, funDelta: number) => void;
  recordWatchEpisode: (minutes: number, energyDelta: number, funDelta: number) => void;
  recordCarRound: (minutes: number, score: number) => void;
  recordRestBlock: (minutes: number) => void;
  completeGetReadyStep: (stepId: string, minutes: number) => void;
  recordPostponement: (label?: string) => void;
  finishScenario: () => void;

  // Shop / Customisation
  buyOrEquipOutfit: (id: string) => void;
  buyOrToggleDecor: (id: string) => void;
  resetSave: () => void;
  showToast: (text: string, tone?: 'lime' | 'warn' | 'neutral') => void;
  clearToast: () => void;
}

const DEFAULT_STATUS: PlayerStatus = {
  energy: 80,
  health: 90,
  studyProgress: 0,
  readProgress: 0,
  funScore: 55,
  routineScore: 60,
  focusMeter: 75,
};

const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(v)));

const DEFAULT_PERSIST: PersistentProgress = {
  xp: 0,
  level: 1,
  coins: 100, // modest starter balance so player can explore shop early
  character: 'male',
  selectedOutfit: 'forest_std',
  unlockedOutfits: ['forest_std'],
  unlockedDecor: ['decor_lamp'],
  enabledDecor: ['decor_lamp'],
  unlockedAchievements: [],
  bestScores: {},
  carAllTimeBest: 0,
  runsCompleted: 0,
  muted: false,
  cameraSensitivity: 1,
  reduceMotion: false,
};

let toastSeq = 1;
let pingSeq = 1;

const PING_CONTENT: Record<DistractionPing['source'], Omit<DistractionPing, 'id'>> = {
  scroll: {
    source: 'scroll',
    title: 'LOOPR · 1 NEW CLIP',
    body: '"Just 10 seconds" — someone reorganised their desk with tape.',
    ctaLabel: 'Open LOOPR',
  },
  car_game: {
    source: 'car_game',
    title: 'APEX SLAB · BEATEN?',
    body: 'The rig is glowing. One quick round to test your lane speed?',
    ctaLabel: 'Play Round',
  },
  watch: {
    source: 'watch',
    title: 'SECTOR NINE · NEXT EP',
    body: 'Auto-play preview queued. Resume where the door clicked shut.',
    ctaLabel: 'Watch TV',
  },
};

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_PERSIST,
      screen: 'title',
      paused: false,
      settingsOpen: false,

      scenarioId: 'daily_routine',
      strategy: 'none',
      clockMinutes: 420,
      deadlineMinutes: 780,
      schedule: [],
      status: { ...DEFAULT_STATUS },
      studyStartUnlocked: false,
      studyMomentum: 1,
      timeBlindnessRate: 1,
      loopBreakerCount: 0,
      distractionPing: null,

      activeActivity: 'idle',
      targetActivity: null,
      characterArrived: true,
      activitySessionMinutes: 0,
      activityOpen: false,
      alarmActive: false,
      toast: null,

      timeOnTaskMinutes: 0,
      timeOnDistractionMinutes: 0,
      timeOnRestMinutes: 0,
      postponements: 0,
      snoozes: 0,
      reelsScrolled: 0,
      episodesWatched: 0,
      carRoundsPlayed: 0,
      carBestScore: 0,
      getReadyDone: [],
      lastRun: null,

      setScreen: (screen) => {
        sound.click();
        set({ screen, paused: false });
      },
      setPaused: (paused) => {
        sound.click();
        set({ paused });
      },
      setSettingsOpen: (settingsOpen) => {
        sound.click();
        set({ settingsOpen });
      },
      setCharacter: (character) => {
        sound.confirm();
        set({ character });
      },
      toggleMuted: () => {
        const next = !get().muted;
        sound.setMuted(next);
        set({ muted: next });
        if (!next) sound.click();
      },
      setCameraSensitivity: (cameraSensitivity) => set({ cameraSensitivity }),
      toggleReduceMotion: () => set((s) => ({ reduceMotion: !s.reduceMotion })),
      setStrategy: (strategy) => {
        sound.click();
        set({ strategy });
      },
      unlockStudyStart: () => {
        sound.confirm();
        set((s) => ({
          studyStartUnlocked: true,
          studyMomentum: Math.max(s.studyMomentum, s.strategy === 'five_min_rule' ? 1.5 : 1.25),
          status: { ...s.status, focusMeter: clamp(s.status.focusMeter + 12) },
        }));
        get().showToast('5-MIN BARRIER BROKEN · FLOW ACTIVE', 'lime');
      },
      claimLoopBreaker: (sourceLabel) => {
        sound.coin();
        set((s) => ({
          loopBreakerCount: s.loopBreakerCount + 1,
          xp: s.xp + 15,
          coins: s.coins + 10,
          timeBlindnessRate: 1,
          status: {
            ...s.status,
            focusMeter: clamp(s.status.focusMeter + 14),
            routineScore: clamp(s.status.routineScore + 6),
          },
        }));
        get().showToast(`LOOP BROKEN (${sourceLabel}) · +15 XP`, 'lime');
      },
      triggerDistractionPing: (source) => {
        const s = get();
        if (s.screen !== 'playing' || s.paused || s.distractionPing) return;
        if (s.activeActivity === source && s.activityOpen) return;
        sound.warning();
        set({
          distractionPing: { id: ++pingSeq, ...PING_CONTENT[source] },
          status: {
            ...s.status,
            focusMeter: clamp(s.status.focusMeter - (s.strategy === 'phone_away' ? 3 : 7)),
          },
        });
      },
      dismissDistractionPing: () => {
        sound.confirm();
        set((s) => ({
          distractionPing: null,
          status: { ...s.status, focusMeter: clamp(s.status.focusMeter + 10) },
        }));
        get().showToast('Ping muted · Focus protected (+10%)', 'lime');
      },
      acceptDistractionPing: () => {
        const ping = get().distractionPing;
        if (!ping) return;
        set((s) => ({
          distractionPing: null,
          postponements: s.postponements + 1,
          studyMomentum: 1,
          status: { ...s.status, focusMeter: clamp(s.status.focusMeter - 10) },
        }));
        get().requestActivity(ping.source);
      },

      showToast: (text, tone = 'neutral') => {
        const id = ++toastSeq;
        set({ toast: { id, text, tone } });
        setTimeout(() => {
          if (get().toast?.id === id) {
            set({ toast: null });
          }
        }, 2800);
      },
      clearToast: () => set({ toast: null }),

      startScenario: (scenarioId) => {
        const def = SCENARIO_MAP[scenarioId];
        sound.confirm();
        const initialActivity: ActivityId =
          scenarioId === 'just_one_reel'
            ? 'scroll'
            : scenarioId === 'one_more_episode'
            ? 'watch'
            : scenarioId === 'five_more_minutes'
            ? 'rest'
            : 'idle';

        set({
          screen: 'playing',
          paused: false,
          scenarioId,
          clockMinutes: def.startTimeMinutes,
          deadlineMinutes: def.deadlineMinutes,
          schedule: def.schedule.map((item) => ({ ...item, completed: false })),
          status: { ...DEFAULT_STATUS, ...def.startingStatus },
          studyStartUnlocked: def.id === 'just_one_reel' ? true : false,
          studyMomentum: 1,
          timeBlindnessRate: 1,
          loopBreakerCount: 0,
          distractionPing: null,
          activeActivity: initialActivity,
          targetActivity: initialActivity === 'idle' ? null : initialActivity,
          characterArrived: true,
          activityOpen: initialActivity !== 'idle' && scenarioId !== 'five_more_minutes',
          alarmActive: scenarioId === 'five_more_minutes',
          activitySessionMinutes: 0,
          timeOnTaskMinutes: 0,
          timeOnDistractionMinutes: 0,
          timeOnRestMinutes: 0,
          postponements: 0,
          snoozes: 0,
          reelsScrolled: 0,
          episodesWatched: 0,
          carRoundsPlayed: 0,
          carBestScore: 0,
          getReadyDone: [],
          lastRun: null,
        });
        if (scenarioId === 'five_more_minutes') {
          sound.alarm();
        }
        get().showToast(`SCENARIO ${def.indexLabel}: ${def.title.toUpperCase()}`, 'lime');
      },

      restartScenario: () => {
        get().startScenario(get().scenarioId);
      },

      requestActivity: (activity) => {
        if (activity === 'idle') {
          set({ activeActivity: 'idle', targetActivity: null, activityOpen: false, characterArrived: true });
          return;
        }
        sound.click();
        const state = get();
        if (state.activeActivity === activity && state.characterArrived) {
          set({ activityOpen: true });
          return;
        }
        set({
          targetActivity: activity,
          activeActivity: activity,
          characterArrived: false,
          activityOpen: false,
          activitySessionMinutes: 0,
        });
      },

      confirmCharacterArrived: () => {
        const { targetActivity, alarmActive } = get();
        if (!targetActivity || targetActivity === 'idle') return;
        set({
          characterArrived: true,
          activityOpen: !(targetActivity === 'rest' && alarmActive),
        });
      },

      cancelActivity: () => {
        sound.click();
        set({
          activityOpen: false,
          activeActivity: 'idle',
          targetActivity: null,
          characterArrived: true,
        });
      },

      advanceTime: (minutes, kind, label) => {
        set((s) => {
          const nextClock = s.clockMinutes + minutes;
          const timeOnTaskMinutes = s.timeOnTaskMinutes + (kind === 'task' ? minutes : 0);
          const timeOnDistractionMinutes = s.timeOnDistractionMinutes + (kind === 'distraction' ? minutes : 0);
          const timeOnRestMinutes = s.timeOnRestMinutes + (kind === 'rest' ? minutes : 0);
          const latePenalty = nextClock > s.deadlineMinutes ? 4 : 0;
          // Context-sensitive routine score impact (never punishing health just for having fun)
          const routineDelta = kind === 'task' ? 3 : kind === 'distraction' ? -4 : 1;
          const healthDelta =
            kind === 'rest'
              ? 3
              : s.status.energy < 25
              ? -3
              : 0;
          return {
            clockMinutes: nextClock,
            activitySessionMinutes: s.activitySessionMinutes + minutes,
            timeOnTaskMinutes,
            timeOnDistractionMinutes,
            timeOnRestMinutes,
            status: {
              ...s.status,
              routineScore: clamp(s.status.routineScore + routineDelta - latePenalty),
              health: clamp(s.status.health + healthDelta),
            },
          };
        });
        if (label) {
          get().showToast(label, kind === 'distraction' ? 'warn' : 'lime');
        }
      },

      dismissAlarm: () => {
        sound.confirm();
        set({ alarmActive: false, activeActivity: 'idle', targetActivity: null, activityOpen: false });
        get().showToast('Alarm off. Morning started.', 'lime');
      },

      snoozeAlarm: () => {
        sound.alarm();
        const nextSnooze = get().snoozes + 1;
        // Escalating snooze time blindness: 5m -> 8m -> 12m
        const snoozeCost = nextSnooze <= 1 ? 5 : nextSnooze === 2 ? 8 : 12;
        const nextBlindness = nextSnooze <= 1 ? 1.25 : nextSnooze === 2 ? 1.5 : 2;
        set((s) => ({
          snoozes: nextSnooze,
          postponements: s.postponements + 1,
          timeBlindnessRate: Math.max(s.timeBlindnessRate, nextBlindness),
          status: {
            ...s.status,
            energy: clamp(s.status.energy + 2),
            focusMeter: clamp(s.status.focusMeter - 6),
          },
        }));
        get().advanceTime(snoozeCost, 'distraction', `SNOOZE #${nextSnooze} (+${snoozeCost}m) · Time accelerates`);
      },

      recordStudyBlock: (minutes, progressGain, energyCost, answeredCorrectly) => {
        const s0 = get();
        const bonus = answeredCorrectly ? 6 : 0;
        const multGain = Math.round((progressGain + bonus) * s0.studyMomentum);
        sound.confirm();
        set((s) => {
          const nextStudy = clamp(s.status.studyProgress + multGain);
          const nextMomentum = Math.min(2, Number((s.studyMomentum + 0.25).toFixed(2)));
          const schedule = s.schedule.map((item) =>
            item.activity === 'study' && nextStudy >= 25 ? { ...item, completed: true } : item
          );
          return {
            schedule,
            studyMomentum: nextMomentum,
            timeBlindnessRate: 1,
            status: {
              ...s.status,
              studyProgress: nextStudy,
              energy: clamp(s.status.energy - energyCost),
              routineScore: clamp(s.status.routineScore + 6),
              focusMeter: clamp(s.status.focusMeter + 5),
              funScore: clamp(s.status.funScore - 1),
            },
          };
        });
        get().advanceTime(minutes, 'task', `STUDY +${multGain}% (${s0.studyMomentum}x FLOW) · +${minutes}m`);
      },

      recordReadBlock: (minutes, progressGain) => {
        sound.confirm();
        set((s) => {
          const nextRead = clamp(s.status.readProgress + progressGain);
          const schedule = s.schedule.map((item) =>
            item.activity === 'read' && nextRead >= 20 ? { ...item, completed: true } : item
          );
          return {
            schedule,
            status: {
              ...s.status,
              readProgress: nextRead,
              energy: clamp(s.status.energy - 2),
              funScore: clamp(s.status.funScore + 4),
              health: clamp(s.status.health + 1),
              routineScore: clamp(s.status.routineScore + 4),
            },
          };
        });
        get().advanceTime(minutes, 'task', `READ +${progressGain}% · +${minutes}m`);
      },

      recordScrollCard: (minutes, energyDelta, funDelta) => {
        sound.swipe();
        const prevScrolled = get().reelsScrolled;
        const rate = prevScrolled >= 3 ? 2 : prevScrolled >= 1 ? 1.5 : 1;
        const realMinutes = Math.round(minutes * rate);
        set((s) => ({
          reelsScrolled: s.reelsScrolled + 1,
          postponements: s.reelsScrolled >= 1 ? s.postponements + 1 : s.postponements,
          timeBlindnessRate: rate,
          studyMomentum: 1,
          status: {
            ...s.status,
            energy: clamp(s.status.energy + energyDelta),
            funScore: clamp(s.status.funScore + funDelta),
            focusMeter: clamp(s.status.focusMeter - 6),
          },
        }));
        get().advanceTime(
          realMinutes,
          'distraction',
          rate > 1
            ? `TIME BLINDNESS ${rate}x · +${realMinutes}m lost`
            : `LOOPR +${realMinutes}m · "${minutes} min clip"`
        );
      },

      recordWatchEpisode: (minutes, energyDelta, funDelta) => {
        sound.warning();
        const prevEps = get().episodesWatched;
        const rate = prevEps >= 2 ? 1.5 : prevEps >= 1 ? 1.25 : 1;
        const realMinutes = Math.round(minutes * rate);
        set((s) => ({
          episodesWatched: s.episodesWatched + 1,
          postponements: s.episodesWatched >= 1 ? s.postponements + 1 : s.postponements,
          timeBlindnessRate: rate,
          studyMomentum: 1,
          status: {
            ...s.status,
            energy: clamp(s.status.energy + energyDelta),
            funScore: clamp(s.status.funScore + funDelta),
            focusMeter: clamp(s.status.focusMeter - 5),
          },
        }));
        get().advanceTime(realMinutes, 'distraction', `EPISODE +${realMinutes}m · Cliffhanger hit`);
      },

      recordCarRound: (minutes, score) => {
        sound.coin();
        const prevRounds = get().carRoundsPlayed;
        const rate = prevRounds >= 2 ? 2 : prevRounds >= 1 ? 1.5 : 1;
        const realMinutes = Math.round(minutes * rate);
        set((s) => ({
          carRoundsPlayed: s.carRoundsPlayed + 1,
          carBestScore: Math.max(s.carBestScore, score),
          carAllTimeBest: Math.max(s.carAllTimeBest, score),
          postponements: s.carRoundsPlayed >= 1 ? s.postponements + 1 : s.postponements,
          timeBlindnessRate: rate,
          studyMomentum: 1,
          status: {
            ...s.status,
            funScore: clamp(s.status.funScore + 12),
            energy: clamp(s.status.energy - 5),
            focusMeter: clamp(s.status.focusMeter - 7),
          },
        }));
        get().advanceTime(
          realMinutes,
          'distraction',
          rate > 1
            ? `CAR ROUND +${realMinutes}m (${rate}x TIME BLINDNESS)`
            : `CAR ROUND +${realMinutes}m · Score ${score}`
        );
      },

      recordRestBlock: (minutes) => {
        sound.confirm();
        set((s) => {
          const schedule = s.schedule.map((item) =>
            item.activity === 'rest' ? { ...item, completed: true } : item
          );
          return {
            schedule,
            status: {
              ...s.status,
              energy: clamp(s.status.energy + 22),
              health: clamp(s.status.health + 6),
              routineScore: clamp(s.status.routineScore + 2),
            },
          };
        });
        get().advanceTime(minutes, 'rest', `REST +${minutes}m · Energy restored`);
      },

      completeGetReadyStep: (stepId, minutes) => {
        const current = get().getReadyDone;
        if (current.includes(stepId)) return;
        sound.coin();
        set((s) => {
          const next = [...s.getReadyDone, stepId];
          const schedule = s.schedule.map((item) =>
            item.activity === 'get_ready' && next.length >= 2 ? { ...item, completed: true } : item
          );
          return {
            getReadyDone: next,
            schedule,
            status: {
              ...s.status,
              routineScore: clamp(s.status.routineScore + 7),
              health: clamp(s.status.health + 1),
            },
          };
        });
        get().advanceTime(minutes, 'task', `PREP STEP DONE · +${minutes}m`);
      },

      recordPostponement: (label) => {
        set((s) => ({ postponements: s.postponements + 1 }));
        if (label) get().showToast(label, 'warn');
      },

      finishScenario: () => {
        const s = get();
        const def = SCENARIO_MAP[s.scenarioId];
        const finishedLate = s.clockMinutes > s.deadlineMinutes;
        const studyGoalMet = !def.targetStudy || s.status.studyProgress >= def.targetStudy;
        const readGoalMet = !def.targetRead || s.status.readProgress >= def.targetRead;
        const prepGoalMet = !def.targetGetReadySteps || s.getReadyDone.length >= def.targetGetReadySteps;

        const goalsMetCount = [
          def.targetStudy ? studyGoalMet : null,
          def.targetRead ? readGoalMet : null,
          def.targetGetReadySteps ? prepGoalMet : null,
        ].filter((x) => x !== null);
        const tasksCompleted = goalsMetCount.filter(Boolean).length;
        const totalTasks = Math.max(1, goalsMetCount.length);

        const taskRatio =
          s.timeOnTaskMinutes + s.timeOnDistractionMinutes > 0
            ? s.timeOnTaskMinutes / (s.timeOnTaskMinutes + s.timeOnDistractionMinutes)
            : 0.5;

        const outcome: ScenarioRunStats['outcome'] =
          !finishedLate && tasksCompleted === totalTasks && taskRatio >= 0.45
            ? 'balanced'
            : tasksCompleted >= Math.ceil(totalTasks / 2)
            ? 'pushed'
            : 'slipped';

        const score = Math.max(
          10,
          Math.round(
            tasksCompleted * 35 +
              taskRatio * 40 +
              (finishedLate ? 0 : 25) +
              (s.status.energy >= 40 ? 10 : 0)
          )
        );
        const xpEarned = 40 + Math.round(score * 0.9);
        const coinsEarned = 30 + Math.round(score * 0.65);

        const newlyUnlocked: string[] = [];
        const has = (id: string) => s.unlockedAchievements.includes(id);
        if (!has('first_run')) newlyUnlocked.push('first_run');
        if (!has('study_grinder') && s.status.studyProgress >= 80) newlyUnlocked.push('study_grinder');
        if (!has('loop_breaker') && s.reelsScrolled > 0 && s.reelsScrolled < 6) newlyUnlocked.push('loop_breaker');
        if (!has('apex_driver') && s.carBestScore >= 120) newlyUnlocked.push('apex_driver');
        if (!has('balanced_day') && outcome === 'balanced') newlyUnlocked.push('balanced_day');
        if (!has('morning_runner') && s.getReadyDone.length >= 4) newlyUnlocked.push('morning_runner');

        const achievementCoins = newlyUnlocked.reduce((acc, id) => {
          const a = ACHIEVEMENTS.find((x) => x.id === id);
          return acc + (a?.rewardCoins ?? 0);
        }, 0);

        const totalXp = s.xp + xpEarned;
        const level = Math.floor(totalXp / 200) + 1;

        const reflection =
          outcome === 'balanced'
            ? def.reflectionGood
            : outcome === 'pushed'
            ? def.reflectionMixed
            : def.reflectionLate;

        const run: ScenarioRunStats = {
          scenarioId: s.scenarioId,
          timeOnTaskMinutes: s.timeOnTaskMinutes,
          timeOnDistractionMinutes: s.timeOnDistractionMinutes,
          timeOnRestMinutes: s.timeOnRestMinutes,
          postponements: s.postponements,
          snoozes: s.snoozes,
          reelsScrolled: s.reelsScrolled,
          episodesWatched: s.episodesWatched,
          carRoundsPlayed: s.carRoundsPlayed,
          carBestScore: s.carBestScore,
          tasksCompleted,
          totalTasks,
          getReadyDone: s.getReadyDone,
          finishedLate,
          completedAtClock: s.clockMinutes,
          score,
          xpEarned,
          coinsEarned: coinsEarned + achievementCoins,
          outcome,
          reflection,
          takeaway: def.takeaway,
        };

        sound.complete();

        set({
          screen: 'results',
          paused: false,
          activityOpen: false,
          activeActivity: 'idle',
          targetActivity: null,
          lastRun: run,
          xp: totalXp,
          level,
          coins: s.coins + coinsEarned + achievementCoins,
          runsCompleted: s.runsCompleted + 1,
          unlockedAchievements: [...s.unlockedAchievements, ...newlyUnlocked],
          bestScores: {
            ...s.bestScores,
            [s.scenarioId]: Math.max(s.bestScores[s.scenarioId] ?? 0, score),
          },
        });
      },

      buyOrEquipOutfit: (id) => {
        const s = get();
        const item = OUTFITS.find((o) => o.id === id);
        if (!item) return;
        if (s.unlockedOutfits.includes(id)) {
          sound.click();
          set({ selectedOutfit: id });
          s.showToast(`Equipped ${item.name}`, 'lime');
          return;
        }
        if (s.coins < item.cost) {
          sound.warning();
          s.showToast(`Need ${item.cost - s.coins} more coins`, 'warn');
          return;
        }
        sound.complete();
        set({
          coins: s.coins - item.cost,
          unlockedOutfits: [...s.unlockedOutfits, id],
          selectedOutfit: id,
        });
        s.showToast(`Unlocked ${item.name}!`, 'lime');
      },

      buyOrToggleDecor: (id) => {
        const s = get();
        const item = DECOR_ITEMS.find((d) => d.id === id);
        if (!item) return;
        if (s.unlockedDecor.includes(id)) {
          sound.click();
          const enabled = s.enabledDecor.includes(id)
            ? s.enabledDecor.filter((x) => x !== id)
            : [...s.enabledDecor, id];
          set({ enabledDecor: enabled });
          return;
        }
        if (s.coins < item.cost) {
          sound.warning();
          s.showToast(`Need ${item.cost - s.coins} more coins`, 'warn');
          return;
        }
        sound.complete();
        set({
          coins: s.coins - item.cost,
          unlockedDecor: [...s.unlockedDecor, id],
          enabledDecor: [...s.enabledDecor, id],
        });
        s.showToast(`Placed ${item.name} in apartment!`, 'lime');
      },

      resetSave: () => {
        sound.warning();
        set({
          ...DEFAULT_PERSIST,
          screen: 'title',
          paused: false,
          settingsOpen: false,
          activityOpen: false,
          activeActivity: 'idle',
          targetActivity: null,
          lastRun: null,
        });
      },
    }),
    {
      name: 'oops-just-one-more-save-v1',
      partialize: (s) => ({
        xp: s.xp,
        level: s.level,
        coins: s.coins,
        character: s.character,
        selectedOutfit: s.selectedOutfit,
        unlockedOutfits: s.unlockedOutfits,
        unlockedDecor: s.unlockedDecor,
        enabledDecor: s.enabledDecor,
        unlockedAchievements: s.unlockedAchievements,
        bestScores: s.bestScores,
        carAllTimeBest: s.carAllTimeBest,
        runsCompleted: s.runsCompleted,
        muted: s.muted,
        cameraSensitivity: s.cameraSensitivity,
        reduceMotion: s.reduceMotion,
      }),
    }
  )
);

// Helper export for station lookup
export { ACTIVITIES };
