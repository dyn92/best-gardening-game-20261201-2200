// Sunpatch Garden — boot and the one loop: input is read every frame, the
// world advances in fixed 1/60 s steps, and the renderer paints what is
// there. The game moves between four screens: title, play, paused and the
// season's end.
//
// ?seed=N fixes the weather and weeds. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STEP, TOOLS } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_DAY, EVENT_HARVEST, EVENT_SEASON_OVER, bedRect } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, ACTION_SEED1, ACTION_SEED2, ACTION_SEED3, ACTION_TOOL, ACTION_USE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best season lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, (x, y) => renderer.toField(x, y));
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let walkTarget = null;

  function announce(message) {
    status.textContent = message;
  }

  function startSeason() {
    world.reset();
    walkTarget = null;
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('The season begins. Day 1 of 10.');
  }

  function endSeason() {
    screen = SCREEN_OVER;
    if (world.state.coins > best) {
      best = world.state.coins;
      saveBest(best);
    }
    announce(`Season over. ${world.state.coins} coins, ${world.state.harvested} crops harvested.`);
  }

  /** Which bed, if any, a field point falls in. */
  function bedAt(point) {
    for (let index = 0; index < world.state.beds.length; index += 1) {
      const rect = bedRect(index);
      if (point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h) return index;
    }
    return -1;
  }

  function handleActions() {
    const actions = input.takeActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      if (actions & ACTION_CONFIRM) startSeason();
      return;
    }
    if (actions & ACTION_PAUSE) {
      screen = screen === SCREEN_PAUSED ? SCREEN_PLAY : SCREEN_PAUSED;
      announce(screen === SCREEN_PAUSED ? 'Paused.' : 'Playing.');
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    const g = world.state.gardener;
    if (actions & ACTION_TOOL) {
      g.tool = (g.tool + 1) % TOOLS.length;
      walkTarget = null;
    }
    if (actions & ACTION_SEED1) g.seedSel = 0;
    if (actions & ACTION_SEED2) g.seedSel = 1;
    if (actions & ACTION_SEED3) g.seedSel = 2;
    if (actions & ACTION_USE) {
      walkTarget = null;
      if (world.useTool() & EVENT_HARVEST) announce(world.state.note);
    }
    const click = input.takeClick();
    if (click) {
      const bed = bedAt(click);
      if (bed >= 0) {
        const rect = bedRect(bed);
        walkTarget = { x: rect.x + rect.w / 2, y: rect.y + rect.h + 30, tend: true };
      } else {
        walkTarget = { x: click.x, y: click.y, tend: false };
      }
    }
  }

  function moveForStep() {
    const move = input.move();
    if (move.x !== 0 || move.y !== 0) {
      walkTarget = null;
      return move;
    }
    if (!walkTarget) return { x: 0, y: 0 };
    const g = world.state.gardener;
    const dx = walkTarget.x - g.x;
    const dy = walkTarget.y - g.y;
    if (Math.hypot(dx, dy) < 8) {
      const tend = walkTarget.tend;
      walkTarget = null;
      if (tend) world.useTool();
      return { x: 0, y: 0 };
    }
    return { x: Math.sign(dx), y: Math.sign(dy) };
  }

  function step() {
    if (screen === SCREEN_TITLE) {
      world.step(STEP, { x: 0, y: 0 }, true);
      return;
    }
    const events = world.step(STEP, moveForStep(), false);
    if (events & EVENT_SEASON_OVER) endSeason();
    else if (events & EVENT_DAY) announce(`Day ${world.state.day} of 10.`);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    world.state.tended = screen === SCREEN_PLAY ? world.tendedBed() : -1;
    renderer.draw(world.state, screen, best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Sunpatch Garden. Press Enter or click to start the season.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
