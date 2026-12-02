// KEBUN NENEK — field, beds, crops and seasons. Everything the world and
// the renderer share lives here so a staged screenshot and a live game
// can never disagree about the garden.

export const FIELD = { width: 960, height: 540 };
export const STEP = 1 / 60;

export const DAY_SECONDS = 14; // one in-game day
export const DAYS_PER_SEASON = 7;

/** Beds: 3 columns × 2 rows of soil plots (centres). */
export const BED_W = 158;
export const BED_H = 94;
export const BEDS = [
  { x: 300, y: 172 }, { x: 480, y: 172 }, { x: 660, y: 172 },
  { x: 300, y: 300 }, { x: 480, y: 300 }, { x: 660, y: 300 },
];

/** The four crops: growth seconds to ripen (before season/water factors),
 * the season each loves, and its colours. */
export const CROPS = {
  cabai: { name: 'Cabai', seconds: 46, loves: 'SEMI', plant: '#3f9e4d', fruit: '#e23b2e', seedPrice: 3 },
  tomat: { name: 'Tomat', seconds: 58, loves: 'KEMARAU', plant: '#4caf50', fruit: '#ef3f36', seedPrice: 4 },
  wortel: { name: 'Wortel', seconds: 40, loves: 'GUGUR', plant: '#57a639', fruit: '#f07f1a', seedPrice: 3 },
  kubis: { name: 'Kubis', seconds: 64, loves: 'HUJAN', plant: '#6db56d', fruit: '#a5d6a7', seedPrice: 4 },
};
export const CROP_KEYS = ['cabai', 'tomat', 'wortel', 'kubis'];

/** Seasons in order, with their palettes and weather. */
export const SEASONS = [
  { name: 'SEMI', sky: ['#a8dcb2', '#e6f6d8'], grass: '#79b657', soil: '#7a5230', rain: false },
  { name: 'KEMARAU', sky: ['#ffd98f', '#fff3d0'], grass: '#a9bd58', soil: '#86603a', rain: false },
  { name: 'GUGUR', sky: ['#ffc98a', '#f9e7c8'], grass: '#b3a05a', soil: '#755431', rain: false },
  { name: 'HUJAN', sky: ['#9db8d6', '#d9e8f5'], grass: '#5d9c6c', soil: '#644628', rain: true },
];

export const PEST_SECONDS = 9; // a pest's patience before it eats a stage
export const START_SEEDS = 3; // of each crop
export const SELL_PRICE = { cabai: 6, tomat: 8, wortel: 5, kubis: 9 };

export const COLORS = {
  panel: '#2e4a2a',
  panelDark: '#22371f',
  cream: '#fff7e0',
  ink: '#2c2a26',
  dim: '#6d7263',
  accent: '#ffb52e',
  danger: '#e23b2e',
  water: '#3d9bd6',
  gold: '#f2b01e',
};
