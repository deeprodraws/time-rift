// Tiny WebAudio beeps so the game needs no audio files. Press M in game to mute
// (the mute also covers the music in music.js).
//
// The game starts silent. The sound screen in index.html asks the player to
// pick sound on or muted before anything plays (school Chromebooks often have
// the volume up), and the last pick is remembered in localStorage.

import { music } from './music.js';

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
  alert: [880, 0.1, 'square', 1320, 0.06]
};

export const sfx = {
  play(name) {
    if (muted || !DEFS[name]) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      const [f0, dur, type, f1, vol = 0.05] = DEFS[name];
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur);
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
