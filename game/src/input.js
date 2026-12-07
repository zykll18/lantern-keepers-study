// The Lantern Keeper's Study — input: mouse, hover, inventory, and keys.
// Clicking a hotspot sends Wren there; clicking an inventory slot picks an object up;
// clicking the dialogue bar reads the next line. The cursor answers back on hover.
import { ROOM } from './config.js';
import { clickDialogue, hotspotAt, verbFor, walkToHotspot, walkToPoint } from './world.js';

/** The inventory slot under a point, or null. */
function slotAt(state, x, y) {
  const inv = ROOM.inventory;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = inv.x + 110 + i * 118;
    if (x >= sx && x <= sx + 106 && y >= inv.y + 6 && y <= inv.y + 54) return state.inventory[i];
  }
  return null;
}

/** The dialogue bar under a point, or null. */
function dialogueAt(x, y) {
  const d = ROOM.dialogue;
  return x >= d.x && x <= d.x + d.w && y >= d.y && y <= d.y + d.h;
}

/** Wire the canvas. Returns { mouse, takeActions } for the main loop. */
export function createInput(canvas, state) {
  const mouse = { x: 640, y: 360, inside: false };
  let clicked = null; // { x, y } of the last click, consumed by the loop
  let key = null; // the last key pressed, consumed by the loop

  function toGame(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toGame(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    const id = hotspotAt(p.x, p.y);
    state.hover = id;
    state.label = id ? verbFor(state, id) : null;
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
    state.hover = null;
    state.label = null;
  });
  canvas.addEventListener('click', (event) => {
    const p = toGame(event);
    mouse.x = p.x;
    mouse.y = p.y;
    clicked = p;
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' || event.key === 'm' || event.key === 'M' || event.key === 'r' || event.key === 'R' || event.key === ' ') {
      key = event.key.toLowerCase();
      event.preventDefault();
    }
  });

  /** Handle one click: dialogue first, then inventory, then the room. */
  function handleClick(p) {
    if (state.dialogue.length > 0 && dialogueAt(p.x, p.y)) {
      clickDialogue(state);
      return 'dialogue';
    }
    const slot = slotAt(state, p.x, p.y);
    if (slot) {
      state.selected = state.selected === slot ? null : slot;
      return 'select';
    }
    const id = hotspotAt(p.x, p.y);
    if (id) {
      walkToHotspot(state, id);
      return 'walk';
    }
    if (p.y > 500 && p.y < 560) {
      walkToPoint(state, p.x);
      return 'walk';
    }
    return null;
  }

  return {
    mouse,
    /** The click and key the loop has not handled yet; each is handed out once. */
    takeActions() {
      const actions = { click: null, key: null };
      if (clicked) {
        actions.click = clicked;
        clicked = null;
      }
      if (key) {
        actions.key = key;
        key = null;
      }
      return actions;
    },
    handleClick,
  };
}
