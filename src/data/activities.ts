import { ActivityDefinition } from '../types/game';

export const ACTIVITIES: Record<Exclude<ActivityDefinition['id'], 'idle'>, ActivityDefinition> = {
  study: {
    id: 'study',
    label: 'Study Desk',
    shortLabel: 'STUDY',
    zone: 'study',
    description: 'Sit at the brutalist desk, run focus prompts, build study progress and XP.',
    stationPos: [-4.1, 0, -2.15],
    stationLookAt: [-4.1, 1.0, -3.7],
    beaconPos: [-4.1, 1.85, -3.3],
    cameraOffset: [2.6, 2.2, 2.6],
    timeBlockMinutes: 25,
    isDistractionInStudy: false,
    keyHint: '1',
  },
  read: {
    id: 'read',
    label: 'Reading Corner',
    shortLabel: 'READ',
    zone: 'reading',
    description: 'Slow down with a chapter in the lounge chair. Calm focus and reading progress.',
    stationPos: [-4.6, 0, 2.4],
    stationLookAt: [-5.6, 0.9, 3.6],
    beaconPos: [-4.9, 1.8, 2.8],
    cameraOffset: [2.8, 2.1, 2.4],
    timeBlockMinutes: 20,
    isDistractionInStudy: false,
    keyHint: '2',
  },
  car_game: {
    id: 'car_game',
    label: 'Car Game Rig',
    shortLabel: 'CAR GAME',
    zone: 'study',
    description: 'Launch the playable 3D lane-racing mini-game. Fun spikes, clock keeps ticking.',
    stationPos: [-1.0, 0, -2.2],
    stationLookAt: [-1.0, 1.0, -3.7],
    beaconPos: [-1.0, 1.85, -3.3],
    cameraOffset: [2.3, 2.1, 2.6],
    timeBlockMinutes: 15,
    isDistractionInStudy: true,
    keyHint: '3',
  },
  scroll: {
    id: 'scroll',
    label: 'LOOPR Phone Feed',
    shortLabel: 'SCROLL',
    zone: 'living',
    description: 'Check a finite fictional short-video feed. Notice when "one more" turns into six.',
    stationPos: [2.5, 0, 1.5],
    stationLookAt: [2.5, 0.85, 3.4],
    beaconPos: [2.5, 1.75, 1.5],
    cameraOffset: [2.4, 2.0, -2.8],
    timeBlockMinutes: 10,
    isDistractionInStudy: true,
    keyHint: '4',
  },
  watch: {
    id: 'watch',
    label: 'Living Room TV',
    shortLabel: 'WATCH',
    zone: 'living',
    description: 'Watch a fictional show episode. Every episode ends on a cliffhanger.',
    stationPos: [3.2, 0, 2.6],
    stationLookAt: [3.2, 1.2, 4.4],
    beaconPos: [3.2, 1.95, 4.2],
    cameraOffset: [-2.6, 2.2, -2.8],
    timeBlockMinutes: 25,
    isDistractionInStudy: true,
    keyHint: '5',
  },
  rest: {
    id: 'rest',
    label: 'Bed / Rest',
    shortLabel: 'REST',
    zone: 'bedroom',
    description: 'Rest or snooze to restore energy and health. Intentional rest beats burnout.',
    stationPos: [3.9, 0, -2.2],
    stationLookAt: [4.6, 0.7, -3.6],
    beaconPos: [4.1, 1.85, -2.6],
    cameraOffset: [-2.8, 2.5, 2.8],
    timeBlockMinutes: 20,
    isDistractionInStudy: false,
    keyHint: '6',
  },
  get_ready: {
    id: 'get_ready',
    label: 'Bathroom / Prep',
    shortLabel: 'PREP',
    zone: 'bathroom',
    description: 'Complete morning prep steps: wash face, grab bag, pack charger, fill water.',
    stationPos: [0.3, 0, 3.3],
    stationLookAt: [0.3, 1.1, 4.5],
    beaconPos: [0.3, 1.9, 4.1],
    cameraOffset: [2.5, 2.3, -2.6],
    timeBlockMinutes: 15,
    isDistractionInStudy: false,
    keyHint: '7',
  },
};

export const ACTIVITY_LIST = Object.values(ACTIVITIES);

export const WORLD_BOUNDS = {
  minX: -6.0,
  maxX: 6.0,
  minZ: -4.1,
  maxZ: 4.1,
};

export function formatClock(totalMinutes: number): string {
  const normalized = ((Math.floor(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
