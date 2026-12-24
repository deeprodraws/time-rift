// The Knowledge Arena's sounds. Each is a short file in assets/sfx/hall/, and
// each also has a version made in code (SOUNDS, below), which plays if its file
// is still loading or will not load. They obey the game's own sound switch in
// core/sfx.js, and nothing is fetched while the sound is off.

import { sfx } from '../core/sfx.js';

// file name: loudness
const FILES = { accept: 0.28, uncommon: 0.28, deep: 0.4, reject: 0.3, vague: 0.2, turn: 0.2, question: 0.3, warn: 0.38, hurt: 0.5, pillar: 0.32, rise: 0.32, fall: 0.42, win: 0.45, lose: 0.26, ambience: 0.55 };
const LOOP = 13.3333;       // the ambience repeats after this long; its file runs on a little further
const clips = {};           // name: AudioBuffer, once loaded
let loading = null;

function load() {
  loading = loading || Promise.all(Object.keys(FILES).map(async name => {
    try {
      const got = await fetch(`assets/sfx/hall/${name}.mp3`);
      if (got.ok) clips[name] = await ac.decodeAudioData(await got.arrayBuffer());
    } catch (e) { /* its code version plays instead */ }
  }));
  return loading;
}

// Plays a loaded clip. Returns false if there is none.
function clip(name) {
  if (!clips[name]) return false;
  const n = ac.createBufferSource(), g = ac.createGain();
  n.buffer = clips[name];
  g.gain.value = FILES[name];
  n.connect(g).connect(ac.destination);
  n.start();
  return true;
}

let ac = null, dry = null, hall = null, hiss = null, room = null, wantRoom = false;

function start() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    build(ac);
    load();
  }
  if (ac.state === 'suspended') ac.resume();
}

// Decaying noise: what a clap leaves behind in a big stone room.
function build(ctx) {
  const rate = ctx.sampleRate;
  const echo = ctx.createBuffer(1, Math.floor(rate * 1.3), rate), e = echo.getChannelData(0);
  let low = 0;
  for (let i = 0; i < e.length; i++) { low += ((Math.random() * 2 - 1) - low) * 0.35; e[i] = low * (1 - i / e.length) ** 3; }
  hiss = ctx.createBuffer(1, rate, rate);
  const h = hiss.getChannelData(0);
  for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
  dry = ctx.createGain();
  dry.gain.value = 0.6;               // level with the game's other sounds
  hall = ctx.createConvolver();
  hall.buffer = echo;
  const wet = ctx.createGain();
  wet.gain.value = 0.35;
  dry.connect(ctx.destination);
  dry.connect(hall).connect(wet).connect(ctx.destination);
}

function shape(node, t, vol, len, attack = 0.004) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  node.connect(g).connect(dry);
}

function tone(at, f0, f1, len, vol, type = 'sine', attack) {
  const t = ac.currentTime + at, o = ac.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + len);
  shape(o, t, vol, len, attack);
  o.start(t); o.stop(t + len + 0.02);
}

// A struck bell: partials that are not quite in tune, the high ones dying first.
const bell = (at, f, len, vol) => [[1, 1, 1], [2.01, 0.5, 0.7], [2.76, 0.32, 0.5], [5.4, 0.14, 0.25]]
  .forEach(([k, v, l]) => tone(at, f * k, f * k, len * l, vol * v));

// Noise through a filter that slides from f0 to f1: paper, grit, wind.
function brush(at, f0, f1, len, vol, type = 'bandpass', attack = 0.01) {
  const t = ac.currentTime + at, n = ac.createBufferSource(), f = ac.createBiquadFilter();
  n.buffer = hiss; n.loop = true;
  f.type = type; f.Q.value = type === 'bandpass' ? 1.2 : 0.7;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + len);
  n.connect(f);
  shape(f, t, vol, len, attack);
  n.start(t, Math.random() * 0.5); n.stop(t + len + 0.02);
}

const SOUNDS = {
  accept() { brush(0, 2400, 900, 0.07, 0.14); bell(0.02, 784, 0.6, 0.1); bell(0.1, 1175, 0.7, 0.08); },
  uncommon() { brush(0, 2400, 900, 0.07, 0.14); [784, 988, 1319].forEach((f, i) => bell(0.02 + i * 0.08, f, 0.8, 0.09)); },
  deep() {
    tone(0, 98, 98, 1.6, 0.16, 'sine', 0.05); tone(0, 147, 147, 1.4, 0.07, 'triangle', 0.08);
    [587, 740, 880, 1175, 1480, 1760].forEach((f, i) => bell(0.05 + i * 0.075, f, 1.4, 0.07));
    brush(0.1, 3000, 9000, 0.9, 0.03, 'highpass', 0.3);
  },
  reject() { [[0, 880], [0.13, 659]].forEach(([t, f]) => { tone(t, f, f, 0.11, 0.24); tone(t, f * 2.7, f * 2.7, 0.04, 0.1); brush(t, 3200, 2400, 0.02, 0.1); }); },   // two wooden knocks, stepping down
  vague() { bell(0, 440, 0.3, 0.06); bell(0.12, 466, 0.35, 0.06); },
  turn() { brush(0, 1200, 3600, 0.12, 0.08); bell(0.05, 523, 0.7, 0.08); },
  question() { brush(0, 900, 5200, 0.3, 0.13, 'bandpass', 0.12); brush(0.22, 5000, 1600, 0.16, 0.09); tone(0.3, 130, 90, 0.3, 0.12); },
  warn() { tone(0, 1900, 1500, 0.04, 0.08, 'triangle'); brush(0, 3200, 2400, 0.03, 0.12); tone(0.01, 72, 46, 0.22, 0.32); },
  hurt() { tone(0, 130, 38, 0.6, 0.4); brush(0, 900, 120, 0.35, 0.32, 'lowpass'); bell(0.02, 196, 0.9, 0.06); bell(0.02, 208, 0.9, 0.06); },
  pillar() { for (let i = 0; i < 6; i++) brush(i * 0.085, 420 + 90 * (i % 2), 150, 0.11, 0.26, 'lowpass'); tone(0.5, 82, 34, 0.5, 0.36); },
  rise() { brush(0, 120, 420, 1.0, 0.26, 'lowpass', 0.3); tone(0, 44, 62, 1.0, 0.16, 'sine', 0.3); },
  fall() { tone(0, 420, 60, 1.1, 0.07, 'triangle'); brush(0, 1500, 120, 1.2, 0.2, 'lowpass', 0.1); tone(1.05, 60, 30, 0.7, 0.34); },
  win() {
    [[0, 392], [0.14, 523], [0.28, 659], [0.42, 784]].forEach(([t, f]) => { bell(t, f, 1.2, 0.09); tone(t, f / 2, f / 2, 0.3, 0.06, 'triangle'); });
    [523, 659, 784, 1046].forEach(f => { bell(0.62, f, 2, 0.06); tone(0.62, f / 2, f / 2, 1.3, 0.045, 'triangle', 0.03); });
    [0, 0.14, 0.28, 0.42, 0.62].forEach(t => tone(t, 120, 48, 0.3, 0.3));
    brush(0.6, 1100, 1700, 1.9, 0.09, 'bandpass', 0.35);         // the stands cheering
  },
  lose() { [[0, 330], [0.26, 262], [0.52, 220]].forEach(([t, f]) => bell(t, f, 1.1, 0.09)); tone(0.5, 82, 55, 1.2, 0.2, 'sine', 0.05); }
};

// The empty hall: air moving in the well and fires crackling. Six seconds are
// made once and looped, so it costs nothing while you play.
function roomTone() {
  const rate = ac.sampleRate, n = rate * 6, over = Math.floor(rate * 0.5);
  const raw = new Float32Array(n + over);
  let low = 0, crack = 0;
  for (let i = 0; i < raw.length; i++) {
    const white = Math.random() * 2 - 1;
    low += (white - low) * 0.018;
    if (Math.random() < 7 / rate) crack = 0.1 + Math.random() * 0.4;
    crack *= 0.994;
    raw[i] = low * (1.5 + 0.7 * Math.sin(i / n * Math.PI * 4)) + white * crack * 0.35;
  }
  const buf = ac.createBuffer(1, n, rate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = i < over ? raw[i] * (i / over) + raw[n + i] * (1 - i / over) : raw[i];   // no seam
  return buf;
}

async function syncRoom() {
  const wanted = () => wantRoom && !sfx.isMuted();
  try {
    if (wanted() && !room) {
      start();
      await load();
      if (!wanted() || room) return;         // left, muted or already started meanwhile
      const src = ac.createBufferSource(), g = ac.createGain(), file = clips.ambience;
      src.buffer = file || (roomTone.buf = roomTone.buf || roomTone());
      src.loop = true;
      if (file) { src.loopStart = 0.2; src.loopEnd = 0.2 + LOOP; }
      g.gain.setValueAtTime(0.0001, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(file ? FILES.ambience : 0.22, ac.currentTime + 1.2);
      src.connect(g).connect(ac.destination);
      src.start();
      room = { src, g };
    } else if (!wanted() && room) {
      room.g.gain.setTargetAtTime(0, ac.currentTime, 0.12);
      room.src.stop(ac.currentTime + 0.8);
      room = null;
    }
  } catch (e) { /* audio is optional */ }
}
sfx.onChange(syncRoom);

export const hallSfx = {
  names: Object.keys(SOUNDS),
  play(name) {
    if (sfx.isMuted() || !SOUNDS[name]) return;
    try { start(); if (!clip(name)) SOUNDS[name](); } catch (e) { /* audio is optional */ }
  },
  // The sound of the room itself, while a scene is open.
  ambience(on) { wantRoom = on; syncRoom(); },
  loaded: () => Object.keys(clips),
  // Renders the code version of one sound offline, to check it without a speaker.
  async render(name, seconds = 3) {
    const keep = [ac, dry, hall, hiss];
    ac = new OfflineAudioContext(1, 44100 * seconds, 44100);
    build(ac);
    if (name === 'ambience') { const s = ac.createBufferSource(); s.buffer = roomTone(); s.connect(ac.destination); s.start(); }
    else SOUNDS[name]();
    const done = ac.startRendering();
    [ac, dry, hall, hiss] = keep;
    return (await done).getChannelData(0);
  }
};
