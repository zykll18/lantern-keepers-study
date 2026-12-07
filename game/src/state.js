// The Lantern Keeper's Study — the game's state: flags, inventory, dialogue, Wren.
// Everything the renderer paints and the world advances lives here, in one plain object.
import { ITEMS, WREN } from './config.js';

/** A fresh evening: nothing solved yet, two objects in the strip. */
export function createState() {
  return {
    // Puzzle flags, in the order the story solves them.
    flags: {
      talkedElias: 0, // 0 never, 1 asked for help, 2 after the lamp is lit
      paintingOpen: false,
      hasKey: false,
      drawerOpen: false,
      hasOil: false,
      lampOiled: false,
      lampLit: false,
      radioTuned: false,
      ending: false,
    },
    // The inventory strip: matches and the notebook from the start.
    inventory: ['matches', 'notebook'],
    selected: null, // the id of the item held over a hotspot, or null
    // Wren, the apprentice: where she stands, where she is walking to, and why.
    wren: {
      x: WREN.startX,
      targetX: WREN.startX,
      walking: false,
      facing: 1, // 1 right, -1 left
      bob: 0,
      pending: null, // { kind: 'hotspot'|'slot', id, item } run when she arrives
    },
    // Dialogue: a queue of { speaker, text } lines; the bar shows the first.
    dialogue: [],
    // The line the bar shows when no one is speaking: the current objective.
    objective: 'Light the lamp before nightfall.',
    // Hover: the hotspot id under the mouse, or null. The cursor answers back.
    hover: null,
    // Animation clock, seconds. Shots pin it to a fixed value.
    time: 0,
    muted: false,
    // One-shot chime when the ending card appears.
    endingShown: false,
  };
}

/** Give the player an item (once) and say so in the dialogue bar. */
export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  return ITEMS[id];
}

/** Take an item away (the oil is poured, the key stays in the lock). */
export function takeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at >= 0) state.inventory.splice(at, 1);
  if (state.selected === id) state.selected = null;
}

/** Replace the dialogue bar with a queue of lines; the first shows at once. */
export function setDialogue(state, lines) {
  state.dialogue = lines.map((line) =>
    typeof line === 'string' ? { speaker: '', text: line } : line,
  );
}

/** The line on the bar right now, or null when no one is speaking. */
export function currentLine(state) {
  return state.dialogue.length > 0 ? state.dialogue[0] : null;
}

/** Move to the next queued line; true when a line is still showing. */
export function advanceDialogue(state) {
  if (state.dialogue.length > 0) state.dialogue.shift();
  return state.dialogue.length > 0;
}

/** The objective line, rewritten as the evening's work advances. */
export function refreshObjective(state) {
  const f = state.flags;
  if (f.ending) state.objective = 'The light is lit. The ships will find their way home.';
  else if (f.radioTuned) state.objective = 'Tell Elias what the sea said.';
  else if (f.lampLit) state.objective = 'Tune the radio to the storm frequency — 87.5.';
  else if (f.lampOiled) state.objective = 'The lamp is oiled. It needs a flame.';
  else if (f.hasOil) state.objective = 'Carry the oil to the lamp on the desk.';
  else if (f.drawerOpen) state.objective = 'Take the oil can from the drawer.';
  else if (f.hasKey) state.objective = 'The drawer key is in hand. Unlock the desk drawer.';
  else if (f.paintingOpen) state.objective = 'Take the small brass key from the niche.';
  else if (f.talkedElias > 0) state.objective = 'Find the drawer key — Elias says it hides behind the painting.';
  else state.objective = 'Light the lamp before nightfall.';
}
