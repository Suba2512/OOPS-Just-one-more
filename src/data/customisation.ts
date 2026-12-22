import { AchievementDef, DecorItem, OutfitItem } from '../types/game';

export const OUTFITS: OutfitItem[] = [
  {
    id: 'forest_std',
    name: 'Forest Issue',
    cost: 0,
    hoodieColor: '#18251D',
    pantsColor: '#111512',
    shoeColor: '#F1F2E9',
    accentColor: '#B7FF72',
    description: 'Default heavyweight oversized hoodie with lime drawcords.',
  },
  {
    id: 'concrete_ops',
    name: 'Concrete Ops',
    cost: 80,
    hoodieColor: '#737B70',
    pantsColor: '#18251D',
    shoeColor: '#B7FF72',
    accentColor: '#F1F2E9',
    description: 'Washed concrete sage shell jacket with dark cargo trousers.',
  },
  {
    id: 'lime_pulse',
    name: 'Lime Signal',
    cost: 140,
    hoodieColor: '#B7FF72',
    pantsColor: '#111512',
    shoeColor: '#18251D',
    accentColor: '#111512',
    description: 'High-visibility electric lime fleece for zero-excuse mornings.',
  },
  {
    id: 'warm_chalk',
    name: 'Chalk Brutalist',
    cost: 180,
    hoodieColor: '#F1F2E9',
    pantsColor: '#252B26',
    shoeColor: '#111512',
    accentColor: '#B7FF72',
    description: 'Crisp warm-white boxy hoodie with matte charcoal cargos.',
  },
];

export const DECOR_ITEMS: DecorItem[] = [
  {
    id: 'decor_lamp',
    name: 'Industrial Floor Lamp',
    cost: 70,
    slot: 'lamp',
    description: 'Adds a warm architectural uplight corner beside the reading chair.',
  },
  {
    id: 'decor_rug',
    name: 'Woven Concrete Rug',
    cost: 90,
    slot: 'rug',
    description: 'Minimal geometric sage-and-lime floor runner in the living room.',
  },
  {
    id: 'decor_plant',
    name: 'Monstera Planter',
    cost: 110,
    slot: 'plant',
    description: 'Brutalist square concrete pot with architectural foliage.',
  },
  {
    id: 'decor_poster',
    name: 'Typographic Wall Slab',
    cost: 120,
    slot: 'poster',
    description: 'High-contrast framed brutalist print behind the desk zone.',
  },
  {
    id: 'decor_shelf_light',
    name: 'Shelf Lime Strip',
    cost: 150,
    slot: 'shelf_light',
    description: 'Subtle electric lime linear accent along the study shelving.',
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_run',
    title: 'First Clock-In',
    description: 'Finish any scenario from start to reflection.',
    rewardCoins: 40,
  },
  {
    id: 'study_grinder',
    title: 'Momentum Found',
    description: 'Reach 80%+ Study Progress in a single run.',
    rewardCoins: 60,
  },
  {
    id: 'loop_breaker',
    title: 'Loop Breaker',
    description: 'Close the LOOPR feed before finishing card #6.',
    rewardCoins: 50,
  },
  {
    id: 'apex_driver',
    title: 'Apex Driver',
    description: 'Score 120+ points in the 3D Car Game mini-game.',
    rewardCoins: 70,
  },
  {
    id: 'balanced_day',
    title: 'Balanced Human',
    description: 'Finish a scenario with the Balanced outcome.',
    rewardCoins: 80,
  },
  {
    id: 'morning_runner',
    title: 'Out The Door',
    description: 'Complete all 4 Get Ready steps in one run.',
    rewardCoins: 60,
  },
];
