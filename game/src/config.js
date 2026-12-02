// Sunpatch Garden — every tuning number and colour in one place.
// The field is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** The bed grid: COLS x ROWS raised beds in the middle of the field. */
export const GRID = { cols: 6, rows: 3, bedW: 150, bedH: 118, gapX: 26, gapY: 24, top: 168, left: 70 };

/** One in-game day, in seconds of play, and the length of the season. */
export const DAY_SECONDS = 42;
export const SEASON_DAYS = 10;

/** The gardener: a circle of this radius walking at this speed (px/s). */
export const GARDENER = { radius: 21, speed: 265 };

/** Tools, in the order the tool key cycles through them. */
export const TOOLS = ['plant', 'water', 'harvest'];

/**
 * The three crops. stages: seconds of watered growth to reach the next
 * stage (seed -> sprout -> growing -> mature). price: coins per harvested
 * crop. seeds: how many seeds of it the season starts with.
 */
export const CROPS = [
  { id: 'radish', name: 'Ember Radish', stages: [5, 7, 9], price: 6, seeds: 8, fruit: '#e5534b', leaf: '#3f9e4d' },
  { id: 'corn', name: 'Sun Corn', stages: [8, 11, 13], price: 13, seeds: 6, fruit: '#f2c94c', leaf: '#57a639' },
  { id: 'melon', name: 'Moon Melon', stages: [12, 15, 18], price: 26, seeds: 4, fruit: '#7ec850', leaf: '#2e7d46' },
];

/** Chance per new day that rain waters every bed for free. */
export const RAIN_CHANCE = 0.28;

/** Chance per new day that a weed sprouts on each empty bed. */
export const WEED_CHANCE = 0.16;

export const PALETTE = {
  sky: '#ffe9b8',
  skyLow: '#ffd98f',
  grass: '#79b657',
  grassDark: '#6aa84c',
  soil: '#8a5a33',
  soilWet: '#5f3d20',
  soilEdge: '#6f4525',
  path: '#d9b77c',
  panel: '#fff6e3',
  panelEdge: '#b98a4a',
  ink: '#3d2c17',
  muted: '#8a7355',
  water: '#4aa3e8',
  coin: '#e8a91c',
  white: '#ffffff',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best season's coins are kept between visits. */
export const BEST_KEY = 'sunpatch-garden.best';
