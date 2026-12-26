// Every sound effect goes through here. The recorded ones (clips.js) come first;
// a sound without a recording is made in code by the files below. Press M in game to mute (the mute also covers the
// music in music.js).
//
//   DEFS below       the first simple beeps. Only minigames still use them.
//   foley.js         menus, talking, footsteps, quests, fights
//   transitions.js   moving from place to place
//   ambience.js      wind, sea, crowds. soundscape.js says what is heard where.
//
// The game starts silent. The sound screen in index.html asks the player to
// pick sound on or muted before anything plays (school Chromebooks often have
// the volume up), and the last pick is remembered in localStorage.

import { music } from './music.js';
import { TRANSITIONS, atLevel } from './transitions.js';
import { ambience, BEDS } from './ambience.js';
import { FOLEY, REMAKES, GAIN, syllable } from './foley.js';
import { playClip, playVoice, holdClip, warm } from './clips.js';
import { CLIPS } from './cliplist.js';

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
  // the tavern and the Knowledge Arena
  gulp: [260, 0.09, 'sine', 110, 0.12],
  tick: [1500, 0.035, 'square', 1500, 0.04],
  alarm: [[0, 880, 0.13, 'square', 880, 0.09], [0.15, 620, 0.13, 'square', 620, 0.09]],
  heartbeat: [[0, 80, 0.12, 'sine', 45, 0.3], [0.16, 70, 0.12, 'sine', 40, 0.24]],
  explode: [[0, 160, 0.7, 'sawtooth', 24, 0.2], [0, 1800, 0.22, 'square', 90, 0.08], [0.02, 70, 1.1, 'sine', 26, 0.3]],
  pass: [[0, 300, 0.16, 'triangle', 900, 0.08], [0.1, 900, 0.07, 'square', 1300, 0.04]],
  find: [[0, 523, 0.14, 'triangle', 523, 0.08], [0.1, 659, 0.14, 'triangle', 659, 0.08], [0.2, 784, 0.22, 'triangle', 784, 0.08]],
  treasure: [[0, 523, 0.12, 'square', 523, 0.05], [0.09, 659, 0.12, 'square', 659, 0.05], [0.18, 784, 0.12, 'square', 784, 0.05], [0.27, 1046, 0.5, 'square', 1046, 0.05], [0.27, 1568, 0.6, 'sine', 1568, 0.04]],
  win: [[0, 392, 0.14, 'square', 392, 0.06], [0.13, 523, 0.14, 'square', 523, 0.06], [0.26, 659, 0.14, 'square', 659, 0.06], [0.39, 784, 0.55, 'square', 784, 0.06], [0.39, 523, 0.55, 'triangle', 523, 0.08]],
  lose: [[0, 330, 0.25, 'triangle', 310, 0.1], [0.24, 262, 0.25, 'triangle', 247, 0.1], [0.48, 196, 0.6, 'triangle', 110, 0.12]],
  // cutscenes (the fifth number is loudness)
  boom: [120, 0.45, 'sawtooth', 28, 0.16],
  crack: [1400, 0.07, 'square', 180, 0.07],
  rumble: [60, 0.9, 'sawtooth', 38, 0.1],
  drum: [110, 0.35, 'sine', 42, 0.22],
  anchorland: [[0, 1240, 0.09, 'triangle', 620, 0.1], [0.05, 659, 0.22, 'triangle', 659, 0.08], [0.12, 988, 0.34, 'sine', 988, 0.08]],   // out of a Rift Anchor
  whoosh: [180, 0.22, 'triangle', 900, 0.07],
  alert: [880, 0.1, 'square', 1320, 0.06],
  // layered sounds: a list of [delay s, startHz, seconds, wave, endHz, loudness]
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

// Finds the recipe for a name: a minigame gets the old beep, everything else the new sound.
const known = name => FOLEY[name] || REMAKES[name] || TRANSITIONS[name];

// Puts one sound on an audio context (also used to check them offline).
export function schedule(ac, name, old = false) {
  const make = !(old && DEFS[name]) && known(name);
  if (make) return atLevel(GAIN[name] || 1, () => make(ac, ac.currentTime + 0.01));
  const def = DEFS[name];
  if (Array.isArray(def[0])) def.forEach(l => tone(ac, ...l));
  else tone(ac, 0, ...def);
}

// The audio, or null while muted or before the first click has let it start.
function audio() {
  if (muted) return null;
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  warm(ctx, BEDS);
  return ctx;
}

const SILENT = new Set(['talk']);   // walking up to somebody makes no sound (minigames still use it)
const last = {};   // name -> when it last played, so one event heard twice in a frame is not twice as loud

export const sfx = {
  // Is a minigame on screen? main.js sets this. Until minigames get their own
  // sounds they keep the old beeps.
  inGame: () => true,
  audio,
  play(name) {
    if (muted || !name || !(DEFS[name] || known(name) || name in CLIPS)) return;
    try {
      const ac = audio(), t = performance.now();
      if (t - (last[name] || -99) < 30) return;
      last[name] = t;
      const old = sfx.inGame();
      if (!old && SILENT.has(name)) return;
      if (old || !playClip(ac, name)) schedule(ac, name, old);
    } catch (e) { /* audio is optional */ }
  },
  // The same sound, but far away or quiet: for places and footsteps.
  playAt(name, vol) {
    if (muted || !(known(name) || name in CLIPS) || vol <= 0) return;
    try {
      const ac = audio();
      if (!playClip(ac, name, vol)) atLevel(vol * (GAIN[name] || 1), () => known(name)(ac, ac.currentTime + 0.01));
    } catch (e) { /* audio is optional */ }
  },
  // Goes on until the function it returns is called: for what stays on screen in a cutscene.
  hold(name, vol) {
    if (muted) return () => {};
    try { return holdClip(audio(), name, vol); } catch (e) { return () => {}; }
  },
  // One syllable of a speaker, as their words appear (dialog.js).
  syllable(name) {
    if (muted) return;
    try { const ac = audio(); if (!name || !playVoice(ac, name)) syllable(ac, ac.currentTime + 0.005, name); } catch (e) { /* audio is optional */ }
  },
  setMuted(m) {
    muted = !!m;
    if (muted) ambience.stop();   // soundscape.js starts it again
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
