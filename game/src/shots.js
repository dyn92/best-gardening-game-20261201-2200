// The screenshot scenes behind ?shot=start|play|end. Each one sets the world
// to a real, reachable garden state — beds planted and watered by the same
// fields the rules use — so the frame is what a season really looks like,
// and the same seed always gives the same frame.
import { CROPS } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function plant(state, index, crop, stage, wet, growth = 0) {
  const bed = state.beds[index];
  bed.crop = crop;
  bed.stage = stage;
  bed.wet = wet;
  bed.growth = growth;
  bed.weed = false;
  if (state.seeds[crop] > 0) state.seeds[crop] -= 1;
}

/** Set `world` to the named scene and return the screen to draw and the best score to show. */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  if (name === 'play') {
    // Day 4, mid-morning: beds at every stage of growth, one ripe radish,
    // one weed, and the gardener at a dry corn bed with the can in hand.
    plant(state, 0, 0, 3, false); // radish, ripe
    plant(state, 1, 1, 2, true, 4); // corn, growing, watered
    plant(state, 2, 2, 1, true); // melon, sprout, watered
    plant(state, 3, 0, 1, false); // radish, sprout, dry
    plant(state, 4, 1, 0, false); // corn, just planted
    plant(state, 7, 2, 2, false, 6); // melon, growing, dry
    plant(state, 8, 0, 2, true, 2); // radish, growing, watered
    plant(state, 10, 1, 3, false); // corn, ripe
    state.beds[5].weed = true;
    state.day = 4;
    state.dayTime = 17;
    state.coins = 47;
    state.basket = [3, 1, 0];
    state.harvested = 4;
    state.gardener.x = 470;
    state.gardener.y = 300;
    state.gardener.faceX = 1;
    state.gardener.faceY = 0;
    state.gardener.tool = 1; // the watering can
    state.gardener.seedSel = 1;
    state.note = 'Watered. The crop drinks and grows.';
    state.noteTime = 2.6;
    state.tended = world.tendedBed();
    return { screen: SCREEN_PLAY, best: 47 };
  }
  if (name === 'end') {
    // The season is over: the cart has paid out, a few ripe crops and weeds
    // are left in the beds, and the basket tallies are the season's story.
    plant(state, 0, 0, 3, false);
    plant(state, 3, 1, 3, false);
    plant(state, 8, 2, 2, true, 5);
    state.beds[6].weed = true;
    state.beds[11].weed = true;
    state.day = 10;
    state.dayTime = 0;
    state.seasonOver = true;
    state.basket = [9, 6, 3];
    state.coins = 9 * CROPS[0].price + 6 * CROPS[1].price + 3 * CROPS[2].price;
    state.harvested = 18;
    state.gardener.x = 640;
    state.gardener.y = 620;
    state.gardener.tool = 2; // the harvest basket
    state.tended = -1;
    return { screen: SCREEN_OVER, best: state.coins };
  }
  // start: a fresh garden with the first sprouts up, under the title card.
  plant(state, 1, 0, 1, true);
  plant(state, 2, 1, 1, false);
  plant(state, 7, 2, 0, false);
  plant(state, 8, 0, 2, true, 3);
  state.gardener.x = 640;
  state.gardener.y = 620;
  state.tended = -1;
  return { screen: SCREEN_TITLE, best: 0 };
}
