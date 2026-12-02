// Keyboard and pointer input for Sunpatch Garden. Held keys give a walking
// direction; one-shot presses (use a tool, swap tool, pick a seed, pause,
// confirm) are queued as bit flags and taken once by the loop, so a press
// between two frames is never lost and never counted twice. A pointer press
// is remembered with its field position: the loop walks the gardener there
// and uses the held tool on arrival, so the whole game plays by mouse too.

export const ACTION_USE = 1;
export const ACTION_TOOL = 2;
export const ACTION_PAUSE = 4;
export const ACTION_CONFIRM = 8;
export const ACTION_SEED1 = 16;
export const ACTION_SEED2 = 32;
export const ACTION_SEED3 = 64;

const KEYS = {
  left: new Set(['ArrowLeft', 'KeyA']),
  right: new Set(['ArrowRight', 'KeyD']),
  up: new Set(['ArrowUp', 'KeyW']),
  down: new Set(['ArrowDown', 'KeyS']),
};

export function createInput(target, toField) {
  const held = { left: false, right: false, up: false, down: false };
  let actions = 0;
  let click = null;

  window.addEventListener('keydown', (event) => {
    for (const name of Object.keys(KEYS)) {
      if (KEYS[name].has(event.code)) {
        held[name] = true;
        event.preventDefault();
        return;
      }
    }
    if (!event.repeat) {
      if (event.code === 'Space') actions |= ACTION_USE | ACTION_CONFIRM;
      else if (event.code === 'Enter') actions |= ACTION_CONFIRM;
      else if (event.code === 'KeyQ' || event.code === 'Tab') actions |= ACTION_TOOL;
      else if (event.code === 'Digit1') actions |= ACTION_SEED1;
      else if (event.code === 'Digit2') actions |= ACTION_SEED2;
      else if (event.code === 'Digit3') actions |= ACTION_SEED3;
      else if (event.code === 'KeyP' || event.code === 'Escape') actions |= ACTION_PAUSE;
      else return;
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    for (const name of Object.keys(KEYS)) {
      if (KEYS[name].has(event.code)) held[name] = false;
    }
  });
  // A key released while the tab is hidden never sends keyup: let go on blur.
  window.addEventListener('blur', () => {
    held.left = held.right = held.up = held.down = false;
  });
  target.addEventListener('pointerdown', (event) => {
    click = toField(event.clientX, event.clientY);
    actions |= ACTION_CONFIRM;
  });

  return {
    /** The held walking direction, each axis -1, 0 or 1. */
    move() {
      return {
        x: (held.right ? 1 : 0) - (held.left ? 1 : 0),
        y: (held.down ? 1 : 0) - (held.up ? 1 : 0),
      };
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The last pointer press in field coordinates, taken once. */
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
  };
}
