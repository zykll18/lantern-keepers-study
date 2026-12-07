// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps, and the renderer paints what is there. The game moves between three screens:
// title, play, and the ending card. Flag changes play their sound.
//
// ?shot=cover|painting|lamp|radio stages that scene instead of running the loop, paints
// it twice and sets window.__shotReady for a screenshot.
import { createState, refreshObjective } from './state.js';
import { update } from './world.js';
import { createInput } from './input.js';
import { playSound, unlockAudio } from './audio.js';
import { createRenderer, SCREEN_ENDING, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
let state = createState();
const renderer = createRenderer(canvas);

function announce(message) {
  status.textContent = message;
}

/** The sounds for the flags that flipped since the last frame. */
let heard = { ...state.flags };
function playFlagSounds() {
  const f = state.flags;
  const sounds = [];
  if (f.paintingOpen && !heard.paintingOpen) sounds.push('page');
  if (f.hasKey && !heard.hasKey) sounds.push('key');
  if (f.drawerOpen && !heard.drawerOpen) sounds.push('drawer');
  if (f.lampOiled && !heard.lampOiled) sounds.push('pour');
  if (f.lampLit && !heard.lampLit) sounds.push('lamp');
  if (f.radioTuned && !heard.radioTuned) sounds.push('radio');
  if (f.ending && !heard.ending) sounds.push('chime');
  heard = { ...f };
  sounds.forEach((name) => playSound(name, state.muted));
}

function runShot(name) {
  const screen = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, screen, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, state);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function startGame() {
    screen = SCREEN_PLAY;
    unlockAudio();
    playSound('click', state.muted);
    announce('Playing. Click a hotspot to walk there.');
  }

  function restart() {
    state = createState();
    heard = { ...state.flags };
    screen = SCREEN_TITLE;
    announce('The Lantern Keeper’s Study. Click to begin.');
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const actions = input.takeActions();
    if (actions.key === 'm') {
      state.muted = !state.muted;
      announce(state.muted ? 'Sound off.' : 'Sound on.');
    } else if (actions.key === 'r' && screen === SCREEN_ENDING) {
      restart();
    } else if (actions.key === 'escape') {
      state.selected = null;
    } else if (actions.key === ' ') {
      if (state.dialogue.length > 0) state.dialogue.shift();
    }
    if (actions.click) {
      unlockAudio();
      if (screen === SCREEN_TITLE) {
        startGame();
      } else if (screen === SCREEN_ENDING) {
        // The ending card waits for R; clicks do nothing there.
      } else {
        const result = input.handleClick(actions.click);
        if (result === 'walk') playSound('click', state.muted);
        else if (result === 'select') playSound('click', state.muted);
      }
    }
    if (screen === SCREEN_PLAY) {
      accumulator += dt;
      while (accumulator >= STEP) {
        update(state, STEP);
        accumulator -= STEP;
      }
      playFlagSounds();
      refreshObjective(state);
      if (state.flags.ending && state.dialogue.length === 0) {
        screen = SCREEN_ENDING;
        announce('The light is lit. The ships will find their way home.');
      }
    } else {
      accumulator = 0;
      state.time += dt;
    }
    renderer.draw(state, screen, input.mouse.inside ? input.mouse : null);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) state.time += 0;
  });

  announce('The Lantern Keeper’s Study. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
