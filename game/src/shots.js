// The Lantern Keeper's Study — the screenshot scenes behind ?shot=cover|painting|lamp|radio.
// Each one sets the flags, inventory, dialogue, and Wren's place directly, then pins the
// clock to a fixed value, so the frame is what a real evening looks like at that moment
// and the same scene always gives the same frame.
import { refreshObjective, setDialogue } from './state.js';

/** The fixed clock each staged scene paints at (rain mid-fall, flame mid-flicker). */
export const SHOT_TIME = 1.7;

/**
 * Set `state` to the named scene and return the screen to draw over it.
 * cover: the opening, Elias's first warning. painting: the key behind the painting.
 * lamp: the lamp lit, Elias awake. radio: the storm warning on the tuned radio.
 */
export function stageShot(name, state) {
  const f = state.flags;
  const w = state.wren;
  if (name === 'painting') {
    f.talkedElias = 1;
    f.paintingOpen = true;
    f.hasKey = true;
    if (!state.inventory.includes('key')) state.inventory.push('key');
    w.x = 445;
    w.targetX = 445;
    w.facing = 1;
    setDialogue(state, [{ speaker: 'Wren', text: 'Behind the painting — a small brass key! It fits the desk drawer, surely.' }]);
  } else if (name === 'lamp') {
    f.talkedElias = 2;
    f.paintingOpen = true;
    f.hasKey = true;
    f.drawerOpen = true;
    f.hasOil = true;
    f.lampOiled = true;
    f.lampLit = true;
    state.inventory = ['notebook', 'key'];
    w.x = 910;
    w.targetX = 910;
    w.facing = -1;
    setDialogue(state, [
      { speaker: 'Wren', text: 'The match flares — the wick catches — and warm light fills the study.' },
      { speaker: 'Elias', text: 'There she burns. Well done, apprentice.' },
    ]);
  } else if (name === 'radio') {
    f.talkedElias = 2;
    f.paintingOpen = true;
    f.hasKey = true;
    f.drawerOpen = true;
    f.hasOil = true;
    f.lampOiled = true;
    f.lampLit = true;
    f.radioTuned = true;
    state.inventory = ['notebook', 'key'];
    w.x = 680;
    w.targetX = 680;
    w.facing = 1;
    setDialogue(state, [
      { speaker: 'Radio', text: '“…storm warning… gale force nine by midnight. All shipping, keep clear of the rocks…”' },
      { speaker: 'Elias', text: 'There it is. The storm is coming — but the light is lit, and that is what matters.' },
    ]);
  } else {
    // cover: the opening evening, Elias's warning on the bar.
    w.x = 300;
    w.targetX = 300;
    w.facing = 1;
    setDialogue(state, [
      { speaker: 'Elias', text: 'The lamp is dark, Wren, and the storm will not wait. The oil is in the desk drawer.' },
      { speaker: 'Elias', text: 'The drawer key hides behind the painting of the old lighthouse. You know the way of it.' },
    ]);
  }
  state.time = SHOT_TIME;
  state.selected = null;
  refreshObjective(state);
  return 'play';
}
