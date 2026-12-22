export type ScreenId =
  | 'title'
  | 'character_select'
  | 'scenario_select'
  | 'playing'
  | 'customise'
  | 'progress'
  | 'results';

export type CharacterId = 'male' | 'female';

export type ActivityId =
  | 'idle'
  | 'study'
  | 'read'
  | 'car_game'
  | 'scroll'
  | 'watch'
  | 'rest'
  | 'get_ready';

export type ScenarioId =
  | 'daily_routine'
  | 'five_more_minutes'
  | 'just_one_reel'
  | 'start_in_five'
  | 'one_more_episode'
  | 'get_ready_already';

export type RoomZone = 'bedroom' | 'study' | 'living' | 'reading' | 'bathroom';

export type StrategyId = 'none' | 'phone_away' | 'round_cap' | 'five_min_rule';

export interface DistractionPing {
  id: number;
  source: 'scroll' | 'car_game' | 'watch';
  title: string;
  body: string;
  ctaLabel: string;
}

export interface PlayerStatus {
  energy: number; // 0-100
  health: number; // 0-100
  studyProgress: number; // 0-100
  readProgress: number; // 0-100
  funScore: number; // 0-100
  routineScore: number; // 0-100
  focusMeter: number; // 0-100
}

export interface ScheduleItem {
  id: string;
  timeMinutes: number; // minutes from midnight (e.g. 420 = 07:00)
  label: string;
  activity: ActivityId;
  durationMinutes: number;
  completed: boolean;
  optional?: boolean;
}

export interface ActivityDefinition {
  id: Exclude<ActivityId, 'idle'>;
  label: string;
  shortLabel: string;
  zone: RoomZone;
  description: string;
  stationPos: [number, number, number]; // Where the character stands/sits
  stationLookAt: [number, number, number]; // Direction/object the character faces
  beaconPos: [number, number, number]; // Interactable marker in world
  cameraOffset: [number, number, number];
  timeBlockMinutes: number; // Default "one session" / "one more" block
  isDistractionInStudy: boolean;
  keyHint: string;
}

export interface ScenarioDefinition {
  id: ScenarioId;
  indexLabel: string;
  title: string;
  tagline: string;
  zone: RoomZone;
  startTimeMinutes: number;
  deadlineMinutes: number;
  primaryActivity: Exclude<ActivityId, 'idle'>;
  secondaryTasks: string[];
  description: string;
  startingStatus: Partial<PlayerStatus>;
  schedule: Omit<ScheduleItem, 'completed'>[];
  targetStudy?: number;
  targetRead?: number;
  targetGetReadySteps?: number;
  reflectionGood: string;
  reflectionMixed: string;
  reflectionLate: string;
  takeaway: string;
}

export interface OutfitItem {
  id: string;
  name: string;
  cost: number;
  hoodieColor: string;
  pantsColor: string;
  shoeColor: string;
  accentColor: string;
  description: string;
}

export interface DecorItem {
  id: string;
  name: string;
  cost: number;
  slot: 'lamp' | 'rug' | 'plant' | 'poster' | 'shelf_light';
  description: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
}

export interface ScenarioRunStats {
  scenarioId: ScenarioId;
  timeOnTaskMinutes: number;
  timeOnDistractionMinutes: number;
  timeOnRestMinutes: number;
  postponements: number;
  snoozes: number;
  reelsScrolled: number;
  episodesWatched: number;
  carRoundsPlayed: number;
  carBestScore: number;
  tasksCompleted: number;
  totalTasks: number;
  getReadyDone: string[];
  finishedLate: boolean;
  completedAtClock: number;
  score: number;
  xpEarned: number;
  coinsEarned: number;
  outcome: 'balanced' | 'pushed' | 'slipped';
  reflection: string;
  takeaway: string;
}

export interface LooprCard {
  id: string;
  handle: string;
  category: string;
  title: string;
  caption: string;
  hookNext: string;
  minutesCost: number;
  interactiveType: 'poll' | 'tap_beat' | 'choice';
  options?: string[];
  energyDelta: number;
  funDelta: number;
}

export interface TvEpisode {
  id: string;
  series: string;
  episode: string;
  title: string;
  durationMinutes: number;
  synopsis: string;
  cliffhanger: string;
  funDelta: number;
  energyDelta: number;
}

export interface StudyPrompt {
  id: string;
  topic: string;
  question: string;
  choices: string[];
  correctIndex: number;
  note: string;
}
