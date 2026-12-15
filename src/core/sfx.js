// Tiny WebAudio beeps so the game needs no audio files. Press M in game to mute
// (the mute also covers the music in music.js).
//
// The game starts silent. The sound screen in index.html asks the player to
// pick sound on or muted before anything plays (school Chromebooks often have
// the volume up), and the last pick is remembered in localStorage.

import { music } from './music.js';
import { TRANSITIONS } from './transitions.js';

let ctx = null;
let muted = true;
const KEY = 'timeRiftSound';
const listeners = [];

// name: [startHz, seconds, wave, endHz]
const DEFS = {
  select: [440, 0.05, 'square', 440],
  ok: [660, 0.09, 'square', 990],
  bad: [160, 0.2, 'sawtooth', 90],
  hit: [110, 0.12, 'square', 60],
  heal: [520, 0.15, 'sine', 780],
  pulse: [200, 0.25, 'triangle', 80],
  phase: [90, 0.5, 'sawtooth', 45],
  super: [330, 0.6, 'sawtooth', 1320],
  pickup: [880, 0.12, 'square', 1760],
  talk: [300, 0.04, 'square', 320],
  // cutscenes (the fifth number is loudness)
  boom: [120, 0.45, 'sawtooth', 28, 0.16],
  crack: [1400, 0.07, 'square', 180, 0.07],
  rumble: [60, 0.9, 'sawtooth', 38, 0.1],
  drum: [110, 0.35, 'sine', 42, 0.22],
  whoosh: [180, 0.22, 'triangle', 900, 0.07],
  alert: [880, 0.1, 'square', 1320, 0.06],
  // layered sounds: a list of [delay s, startHz, seconds, wave, endHz, loudness]
  riftpull: [[0, 90, 1.1, 'sawtooth', 600, 0.06], [0, 200, 1.1, 'triangle', 1600, 0.05]],
  seal: [
    [0, 150, 1.1, 'sawtooth', 30, 0.16], [0, 70, 1.6, 'sine', 32, 0.3], [0, 2400, 0.25, 'square', 300, 0.04],
    [0.05, 523, 2.2, 'triangle', 523, 0.06], [0.05, 784, 2.2, 'triangle', 784, 0.05],
    [0.05, 1046, 2.4, 'sine', 1046, 0.05], [0.05, 1568, 2.6, 'sine', 1568, 0.03]
  ]
  // The sounds for moving between places are in transitions.js.
};

function tone(ac, delay, f0, dur, type, f1, vol = 0.05) {
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur);
}

// Puts one sound on an audio context (also used to check them offline).
export function schedule(ac, name) {
  if (TRANSITIONS[name]) return TRANSITIONS[name](ac, ac.currentTime + 0.01);
  const def = DEFS[name];
  if (Array.isArray(def[0])) def.forEach(l => tone(ac, ...l));
  else tone(ac, 0, ...def);
}

export const sfx = {
  play(name) {
    if (muted || !(DEFS[name] || TRANSITIONS[name])) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      schedule(ctx, name);
    } catch (e) { /* audio is optional */ }
  },
  setMuted(m) {
    muted = !!m;
    music.setMuted(muted);
    try { localStorage.setItem(KEY, muted ? 'off' : 'on'); } catch (e) { /* private mode */ }
    listeners.forEach(f => f(muted));
    return muted;
  },
  toggleMute() { return sfx.setMuted(!muted); },
  isMuted() { return muted; },
  // What the player picked last time: 'on', 'off', or null on a first visit.
  savedChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
  onChange(f) { listeners.push(f); }
};
