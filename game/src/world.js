// Sunpatch Garden — the simulation. A grid of raised beds, one gardener with
// three tools (plant, water, harvest), crops that grow only while their bed
// is wet, a day that ends and rolls the weather, and a season of SEASON_DAYS
// days to make as many coins as the garden will give.

import { CROPS, DAY_SECONDS, FIELD, GARDENER, GRID, RAIN_CHANCE, SEASON_DAYS, TOOLS, WEED_CHANCE } from './config.js';

export const EVENT_SEASON_OVER = 1;
export const EVENT_HARVEST = 2;
export const EVENT_DAY = 4;

/** The rectangle of bed `index` in field coordinates. */
export function bedRect(index) {
  const col = index % GRID.cols;
  const row = Math.floor(index / GRID.cols);
  return {
    x: GRID.left + col * (GRID.bedW + GRID.gapX),
    y: GRID.top + row * (GRID.bedH + GRID.gapY),
    w: GRID.bedW,
    h: GRID.bedH,
  };
}

function emptyBed() {
  return { crop: -1, stage: 0, growth: 0, wet: false, weed: false };
}

export function createWorld(random) {
  const state = {
    beds: [],
    gardener: { x: FIELD.width / 2, y: 640, faceX: 0, faceY: 1, tool: 0, seedSel: 0 },
    seeds: CROPS.map((crop) => crop.seeds),
    basket: CROPS.map(() => 0),
    coins: 0,
    harvested: 0,
    day: 1,
    dayTime: 0,
    raining: false,
    seasonOver: false,
    note: '',
    noteTime: 0,
  };

  function reset() {
    state.beds = Array.from({ length: GRID.cols * GRID.rows }, emptyBed);
    state.gardener.x = FIELD.width / 2;
    state.gardener.y = 640;
    state.gardener.faceX = 0;
    state.gardener.faceY = 1;
    state.gardener.tool = 0;
    state.gardener.seedSel = 0;
    state.seeds = CROPS.map((crop) => crop.seeds);
    state.basket = CROPS.map(() => 0);
    state.coins = 0;
    state.harvested = 0;
    state.day = 1;
    state.dayTime = 0;
    state.raining = false;
    state.seasonOver = false;
    state.note = '';
    state.noteTime = 0;
  }

  /** The bed the gardener is tending: the one under their feet, else the nearest centre. */
  function tendedBed() {
    const gx = state.gardener.x;
    const gy = state.gardener.y + GARDENER.radius;
    let best = -1;
    let bestDist = Infinity;
    for (let index = 0; index < state.beds.length; index += 1) {
      const rect = bedRect(index);
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      const dist = (cx - gx) * (cx - gx) + (cy - gy) * (cy - gy);
      if (gx >= rect.x - 14 && gx <= rect.x + rect.w + 14 && gy >= rect.y - 14 && gy <= rect.y + rect.h + 14) return index;
      if (dist < bestDist) {
        bestDist = dist;
        best = index;
      }
    }
    return bestDist <= 110 * 110 ? best : -1;
  }

  function say(note) {
    state.note = note;
    state.noteTime = 2.6;
  }

  /** Use the held tool on the tended bed. Returns EVENT_* flags for sounds and announcements. */
  function useTool() {
    if (state.seasonOver) return 0;
    const index = tendedBed();
    if (index < 0) return 0;
    const bed = state.beds[index];
    const tool = TOOLS[state.gardener.tool];
    if (bed.weed) {
      bed.weed = false;
      say('Weeds cleared.');
      return 0;
    }
    if (tool === 'plant') {
      if (bed.crop >= 0) {
        say('That bed is already planted.');
        return 0;
      }
      const sel = state.gardener.seedSel;
      if (state.seeds[sel] <= 0) {
        say(`No ${CROPS[sel].name} seeds left.`);
        return 0;
      }
      state.seeds[sel] -= 1;
      bed.crop = sel;
      bed.stage = 0;
      bed.growth = 0;
      bed.wet = false;
      say(`${CROPS[sel].name} planted. It needs water.`);
      return 0;
    }
    if (tool === 'water') {
      if (bed.crop < 0) {
        say('Nothing grows there yet.');
        return 0;
      }
      if (bed.wet) {
        say('That bed is already watered.');
        return 0;
      }
      bed.wet = true;
      say('Watered. The crop drinks and grows.');
      return 0;
    }
    // harvest
    if (bed.crop < 0) {
      say('Nothing to harvest there.');
      return 0;
    }
    if (bed.stage < 3) {
      say('Not ripe yet — it is still growing.');
      return 0;
    }
    const crop = CROPS[bed.crop];
    state.basket[bed.crop] += 1;
    state.coins += crop.price;
    state.harvested += 1;
    state.beds[index] = emptyBed();
    say(`Harvested ${crop.name}: +${crop.price} coins at the village cart.`);
    return EVENT_HARVEST;
  }

  function newDay() {
    state.day += 1;
    state.dayTime = 0;
    if (state.day > SEASON_DAYS) {
      state.seasonOver = true;
      return EVENT_SEASON_OVER;
    }
    for (const bed of state.beds) bed.wet = false;
    state.raining = random() < RAIN_CHANCE;
    if (state.raining) {
      for (const bed of state.beds) if (bed.crop >= 0) bed.wet = true;
    }
    for (const bed of state.beds) {
      if (bed.crop < 0 && !bed.weed && random() < WEED_CHANCE) bed.weed = true;
    }
    say(state.raining ? `Day ${state.day}: rain! Every bed is watered.` : `Day ${state.day} of ${SEASON_DAYS}.`);
    return EVENT_DAY;
  }

  /**
   * Advance the world by dt seconds. `move` is the gardener's steering
   * ({x, y}, each -1..1). On the title screen `idle` is true: days do not
   * pass and nothing grows, the garden just sits in the sun.
   */
  function step(dt, move, idle) {
    if (state.noteTime > 0) state.noteTime -= dt;
    if (idle || state.seasonOver) return 0;
    const g = state.gardener;
    if (move.x !== 0 || move.y !== 0) {
      const len = Math.hypot(move.x, move.y) || 1;
      g.x += (move.x / len) * GARDENER.speed * dt;
      g.y += (move.y / len) * GARDENER.speed * dt;
      g.faceX = move.x;
      g.faceY = move.y;
      g.x = Math.min(FIELD.width - 30, Math.max(30, g.x));
      g.y = Math.min(FIELD.height - 26, Math.max(GRID.top - 64, g.y));
    }
    for (const bed of state.beds) {
      if (bed.crop < 0 || !bed.wet || bed.stage >= 3) continue;
      bed.growth += dt;
      const need = CROPS[bed.crop].stages[bed.stage];
      if (bed.growth >= need) {
        bed.stage += 1;
        bed.growth = 0;
        bed.wet = false;
      }
    }
    state.dayTime += dt;
    if (state.dayTime >= DAY_SECONDS) return newDay();
    return 0;
  }

  reset();
  return { state, reset, step, useTool, tendedBed };
}
