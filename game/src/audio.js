// The Lantern Keeper's Study — sound: a small WebAudio synth, no audio files.
// A click, a page turn, a key's jingle, the lamp's whoosh, and the radio's static
// and warning beeps. Everything starts on a user gesture, so nothing is blocked.
let context = null;

function ac() {
  if (!context) {
    try {
      context = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      context = null;
    }
  }
  if (context && context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

/** A short tone: frequency, seconds, shape, and how loud. */
function tone(freq, dur, type, gain, when = 0) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Filtered noise: the radio's static and the lamp's whoosh. */
function noise(dur, filterFreq, gain, when = 0) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const length = Math.max(1, Math.floor(c.sampleRate * dur));
  const buffer = c.createBuffer(1, length, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, t0);
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(c.destination);
  src.start(t0);
  src.stop(t0 + dur);
}

/** Unlock the audio context on the first gesture (browsers require one). */
export function unlockAudio() {
  ac();
}

/** Play one named sound; silent when muted or when audio is unavailable. */
export function playSound(name, muted) {
  if (muted) return;
  switch (name) {
    case 'click':
      tone(660, 0.07, 'triangle', 0.12);
      break;
    case 'walk':
      noise(0.08, 900, 0.05);
      break;
    case 'page':
      noise(0.18, 2400, 0.08);
      tone(320, 0.1, 'sine', 0.04);
      break;
    case 'key':
      tone(880, 0.09, 'sine', 0.12);
      tone(1174, 0.12, 'sine', 0.1, 0.08);
      break;
    case 'drawer':
      noise(0.25, 500, 0.12);
      tone(180, 0.2, 'sine', 0.08);
      break;
    case 'pour':
      noise(0.5, 1400, 0.1);
      tone(220, 0.4, 'sine', 0.05);
      break;
    case 'lamp':
      noise(0.7, 700, 0.14);
      tone(523, 0.5, 'sine', 0.08);
      tone(784, 0.6, 'sine', 0.06, 0.15);
      break;
    case 'radio':
      noise(0.9, 1800, 0.1);
      tone(1046, 0.12, 'square', 0.05, 0.3);
      tone(1046, 0.12, 'square', 0.05, 0.55);
      tone(1318, 0.2, 'square', 0.05, 0.8);
      break;
    case 'chime':
      tone(523, 0.4, 'sine', 0.1);
      tone(659, 0.4, 'sine', 0.1, 0.12);
      tone(784, 0.6, 'sine', 0.1, 0.24);
      break;
    default:
      break;
  }
}
