// The Lantern Keeper's Study — the world: hotspots, the puzzle chain, and Wren's walk.
// Clicking a hotspot sends Wren there first; the action runs when she arrives. Using an
// inventory item on a hotspot is the same walk with the item in hand. Elias remembers
// everything: his lines change with the flags, and the ending only comes after the lamp.
import { HOTSPOTS, ITEMS, WREN } from './config.js';
import { advanceDialogue, currentLine, giveItem, refreshObjective, setDialogue, takeItem } from './state.js';

/** The hotspot under a point, topmost first (Elias and the lamp sit over the desk). */
const ORDER = ['elias', 'lamp', 'radio', 'drawer', 'painting', 'window', 'bookshelf', 'desk'];
export function hotspotAt(x, y) {
  for (const id of ORDER) {
    const h = HOTSPOTS[id];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return id;
  }
  return null;
}

/** The verb the cursor shows over a hotspot, with the item in hand or empty-handed. */
export function verbFor(state, id) {
  const f = state.flags;
  if (state.selected) return `Use ${ITEMS[state.selected].name} on ${HOTSPOTS[id].name}`;
  switch (id) {
    case 'elias': return 'Talk to Elias';
    case 'painting': return f.paintingOpen ? 'Take the brass key' : 'Look at the painting';
    case 'drawer': return f.drawerOpen ? 'Take the oil can' : f.hasKey ? 'Unlock the drawer' : 'Look at the drawer';
    case 'lamp': return f.lampLit ? 'Look at the lamp' : f.lampOiled ? 'Light the lamp' : 'Look at the lamp';
    case 'radio': return f.lampLit ? 'Tune the radio' : 'Look at the radio';
    case 'window': return 'Look out the window';
    case 'bookshelf': return 'Look at the bookshelf';
    default: return `Look at ${HOTSPOTS[id].name}`;
  }
}

/** Send Wren walking to a hotspot; the action runs when she arrives. */
export function walkToHotspot(state, id) {
  const h = HOTSPOTS[id];
  const targetX = Math.max(WREN.walkRange.min, Math.min(WREN.walkRange.max, h.walkX));
  state.wren.targetX = targetX;
  state.wren.walking = true;
  state.wren.pending = { kind: 'hotspot', id, item: state.selected };
  state.selected = null;
}

/** Send Wren to the floor point that was clicked, with nothing to do there. */
export function walkToPoint(state, x) {
  state.wren.targetX = Math.max(WREN.walkRange.min, Math.min(WREN.walkRange.max, x));
  state.wren.walking = true;
  state.wren.pending = null;
}

/** Advance Wren one step; run the queued action the moment she arrives. */
export function update(state, dt) {
  const w = state.wren;
  if (w.walking) {
    const dx = w.targetX - w.x;
    const step = WREN.speed * dt;
    if (Math.abs(dx) <= step) {
      w.x = w.targetX;
      w.walking = false;
      w.bob = 0;
      const pending = w.pending;
      w.pending = null;
      if (pending) runAction(state, pending);
    } else {
      w.x += Math.sign(dx) * step;
      w.facing = Math.sign(dx);
      w.bob += dt * 11;
    }
  }
  state.time += dt;
}

/** What happens when Wren arrives: the hotspot's action, with or without an item. */
function runAction(state, pending) {
  if (pending.kind === 'hotspot') {
    if (pending.item) useItemOn(state, pending.item, pending.id);
    else interact(state, pending.id);
  }
}

/** Empty-handed: look, talk, take, open — each hotspot answers in its own way. */
function interact(state, id) {
  const f = state.flags;
  switch (id) {
    case 'elias': {
      if (f.ending) {
        setDialogue(state, [
          { speaker: 'Elias', text: 'The beam is out there sweeping the rain, Wren. You did that.' },
          { speaker: 'Wren', text: 'We did it, Elias. The ships will find their way home.' },
        ]);
      } else if (f.radioTuned) {
        setDialogue(state, [{ speaker: 'Elias', text: 'The gale is coming, then. But the light is lit — that is what matters.' }]);
      } else if (f.lampLit) {
        f.talkedElias = 2;
        setDialogue(state, [
          { speaker: 'Elias', text: 'You lit it. I knew you would. Now the radio — 87.5 — hear what the sea is saying.' },
          { speaker: 'Wren', text: '87.5. I wrote it in my notebook.' },
        ]);
      } else if (f.hasOil || f.drawerOpen) {
        setDialogue(state, [{ speaker: 'Elias', text: 'Oil in hand. The lamp is on the desk — mind the flame, apprentice.' }]);
      } else if (f.hasKey) {
        setDialogue(state, [{ speaker: 'Elias', text: 'Found the key, did you? The drawer, then. The oil is inside.' }]);
      } else if (f.paintingOpen) {
        setDialogue(state, [{ speaker: 'Elias', text: 'Behind the painting — aye, that is where I hid it. Take it, girl.' }]);
      } else if (f.talkedElias > 0) {
        setDialogue(state, [{ speaker: 'Elias', text: 'The drawer key hides behind the painting of the old light. Go on, now.' }]);
      } else {
        f.talkedElias = 1;
        setDialogue(state, [
          { speaker: 'Elias', text: 'The lamp is dark, Wren, and the storm will not wait. The oil is in the desk drawer.' },
          { speaker: 'Elias', text: 'The drawer key hides behind the painting of the old lighthouse. You know the way of it.' },
        ]);
      }
      break;
    }
    case 'painting': {
      if (f.paintingOpen) {
        if (f.hasKey) setDialogue(state, [{ speaker: 'Wren', text: 'The niche is empty now. Only dust and a nail where the key hung.' }]);
        else {
          f.hasKey = true;
          giveItem(state, 'key');
          setDialogue(state, [
            { speaker: 'Wren', text: 'Behind the painting — a small brass key! It fits the desk drawer, surely.' },
          ]);
        }
      } else {
        f.paintingOpen = true;
        setDialogue(state, [
          { speaker: 'Wren', text: 'The painting swings aside on a hidden hinge — a little niche behind it.' },
          { speaker: 'Wren', text: 'Something glints inside. A key.' },
        ]);
      }
      break;
    }
    case 'drawer': {
      if (f.drawerOpen) {
        if (f.hasOil) setDialogue(state, [{ speaker: 'Wren', text: 'The drawer stands open, empty but for dust and an old wick.' }]);
        else {
          f.hasOil = true;
          giveItem(state, 'oil');
          setDialogue(state, [{ speaker: 'Wren', text: 'Inside, wrapped in cloth: a can of lamp oil, heavy and full.' }]);
        }
      } else if (f.hasKey) {
        f.drawerOpen = true;
        setDialogue(state, [{ speaker: 'Wren', text: 'The little key turns with a soft click. The drawer slides open.' }]);
      } else {
        setDialogue(state, [{ speaker: 'Wren', text: 'Locked. The key must be somewhere in this room.' }]);
      }
      break;
    }
    case 'lamp': {
      if (f.lampLit) setDialogue(state, [{ speaker: 'Wren', text: 'The lamp burns steady, its beam turning out over the rain.' }]);
      else if (f.lampOiled) setDialogue(state, [{ speaker: 'Wren', text: 'The lamp is oiled and waiting. It needs a flame — the matches.' }]);
      else setDialogue(state, [{ speaker: 'Wren', text: 'The brass lamp is dry as bone. It needs oil first.' }]);
      break;
    }
    case 'radio': {
      if (f.radioTuned) {
        setDialogue(state, [{ speaker: 'Radio', text: '“…gale force nine by midnight. All shipping, keep clear of the rocks…”' }]);
      } else if (f.lampLit) {
        f.radioTuned = true;
        setDialogue(state, [
          { speaker: 'Radio', text: '“…storm warning… gale force nine by midnight. All shipping, keep clear of the rocks…”' },
          { speaker: 'Elias', text: 'There it is. The storm is coming — but the light is lit, and that is what matters.' },
        ]);
        f.ending = true;
      } else {
        setDialogue(state, [{ speaker: 'Wren', text: 'Only static. The lamp comes first — Elias said so.' }]);
      }
      break;
    }
    case 'window': {
      if (f.lampLit) setDialogue(state, [{ speaker: 'Wren', text: 'The beam sweeps the rain now, out over the black water. They will see it.' }]);
      else setDialogue(state, [{ speaker: 'Wren', text: 'Rain hammers the glass. Somewhere out there, ships are looking for our light.' }]);
      break;
    }
    case 'bookshelf': {
      setDialogue(state, [{ speaker: 'Wren', text: 'Logbooks, tide tables, a novel with a broken spine. The 1911 log is missing.' }]);
      break;
    }
    default: {
      setDialogue(state, [{ speaker: 'Wren', text: 'Elias’s desk. Ink, a brass compass, and yesterday’s tea gone cold.' }]);
      break;
    }
  }
  refreshObjective(state);
}

/** An inventory item on a hotspot: the puzzle's real moves, and its gentle refusals. */
function useItemOn(state, item, id) {
  const f = state.flags;
  if (id === 'drawer' && item === 'key') {
    if (f.drawerOpen) setDialogue(state, [{ speaker: 'Wren', text: 'The drawer is already open. The key has done its work.' }]);
    else {
      f.drawerOpen = true;
      setDialogue(state, [{ speaker: 'Wren', text: 'The little key turns with a soft click. The drawer slides open.' }]);
    }
  } else if (id === 'lamp' && item === 'oil') {
    if (f.lampLit) setDialogue(state, [{ speaker: 'Wren', text: 'The lamp is already burning. No more oil is needed.' }]);
    else if (f.lampOiled) setDialogue(state, [{ speaker: 'Wren', text: 'The lamp is already oiled. It needs a flame now.' }]);
    else {
      f.lampOiled = true;
      takeItem(state, 'oil');
      setDialogue(state, [{ speaker: 'Wren', text: 'Oil glugs into the reservoir. The wick drinks it up.' }]);
    }
  } else if (id === 'lamp' && item === 'matches') {
    if (f.lampLit) setDialogue(state, [{ speaker: 'Wren', text: 'The lamp is already burning bright.' }]);
    else if (!f.lampOiled) setDialogue(state, [{ speaker: 'Wren', text: 'Nothing to light — the lamp is dry. It needs oil first.' }]);
    else {
      f.lampLit = true;
      f.talkedElias = 2;
      takeItem(state, 'matches');
      setDialogue(state, [
        { speaker: 'Wren', text: 'The match flares — the wick catches — and warm light fills the study.' },
        { speaker: 'Elias', text: 'There she burns. Well done, apprentice.' },
      ]);
    }
  } else if (id === 'elias' && item === 'notebook') {
    setDialogue(state, [{ speaker: 'Elias', text: 'Write it down, apprentice. Every keeper does. The storm frequency is in there: 87.5.' }]);
  } else if (id === 'radio' && item === 'notebook') {
    setDialogue(state, [{ speaker: 'Wren', text: 'The notebook says it plainly: the storm frequency is 87.5.' }]);
  } else if (id === 'painting' && item === 'key') {
    setDialogue(state, [{ speaker: 'Wren', text: 'The key belongs to the drawer, not the painting.' }]);
  } else {
    setDialogue(state, [{ speaker: 'Wren', text: `The ${ITEMS[item].name.toLowerCase()} does nothing here.` }]);
  }
  refreshObjective(state);
}

/** Clicking the dialogue bar reads the next line; true when a line is still up. */
export function clickDialogue(state) {
  return advanceDialogue(state);
}

/** The bar's current line, or null. */
export function dialogueLine(state) {
  return currentLine(state);
}
