// The game's one-shot sounds: menus, talking, footsteps, finding things, quests
// and fights. All synthesized with the tools in transitions.js, no audio files.
//
// Each sound is  name(ac, t)  and may use a little chance, so a sound heard many
// times (a footstep, a sword) is never exactly the same twice.
// REMAKES are new versions of the first beeps in sfx.js. Minigames still use the
// old beeps (see sfx.inGame). Hear them all in tools/sounds.html.

import { note, hit, whoosh, warp, sparkle } from './transitions.js';

const vary = (v, by = 0.06) => v * (1 + (Math.random() * 2 - 1) * by);
// A struck or plucked thing: starts at once, rings away.
const ding = (ac, t, f, dur, vol, type = 'sine', o) => note(ac, t, dur, f, f, vol, 0.004, type, o);
// A small bell: the note with two fainter ones above it, as real bells have.
const bell = (ac, t, f, dur, vol, o = { wet: 0.4 }) => {
  ding(ac, t, f, dur, vol, 'sine', o);
  ding(ac, t, f * 2.76, dur * 0.5, vol * 0.3, 'sine', o);
  ding(ac, t, f * 5.4, dur * 0.2, vol * 0.12, 'sine', o);
};
// A short burst of filtered noise: the body of taps, steps and scrapes.
const puff = (ac, t, dur, f, vol, o = {}) => whoosh(ac, t, dur, [[0, f], [dur, o.to || f * 0.6]], vol, o.peak || 0.004, { q: 1, ...o });
const clang = (ac, t, f, dur, vol, o = { wet: 0.4 }) => [1, 1.51, 2.37, 3.13].forEach((k, i) => ding(ac, t, f * k, dur / (1 + i * 0.4), vol / (1 + i * 0.7), 'triangle', o));

export const REMAKES = {
  select(ac, t) { ding(ac, t, vary(880), 0.06, 0.13, 'triangle'); puff(ac, t, 0.03, 3200, 0.16, { q: 2 }); },
  ok(ac, t) { bell(ac, t, 659, 0.45, 0.13); bell(ac, t + 0.09, 988, 0.7, 0.13); },
  // wrong, but kind about it: two soft falling notes and a muffled bump
  bad(ac, t) {
    note(ac, t, 0.2, 247, 233, 0.17, 0.01, 'triangle'); note(ac, t + 0.15, 0.36, 185, 165, 0.19, 0.01, 'triangle', { wet: 0.2 });
    puff(ac, t + 0.15, 0.12, 420, 0.22, { type: 'lowpass' });
  },
  hit(ac, t) { hit(ac, t, 0.55); puff(ac, t, 0.06, 2400, 0.25); },
  heal(ac, t) { [392, 523, 659].forEach((f, i) => ding(ac, t + i * 0.07, f, 0.6, 0.09, 'sine', { wet: 0.6 })); sparkle(ac, t + 0.16, [1319, 1568, 2093], 0.06, 0.03); },
  pulse(ac, t) { warp(ac, t, 0.5, [[0, 210], [0.5, 60]], 0.2, 0.05, { wobble: [14, 5], depth: 0.1, wet: 0.4 }); hit(ac, t, 0.35, { wet: 0.3 }); },
  // a job well done
  phase(ac, t) {
    [523, 659, 784].forEach((f, i) => { bell(ac, t + i * 0.1, f, 0.5, 0.1); });
    [523, 784, 1046].forEach(f => ding(ac, t + 0.32, f, 1.1, 0.075, 'triangle', { wet: 0.5 }));
    sparkle(ac, t + 0.36, [2093, 2637, 3136], 0.07, 0.025);
  },
  super(ac, t) {
    whoosh(ac, t, 0.4, [[0, 300], [0.4, 4200]], 0.4, 0.36, { q: 1.5, wet: 0.3, p0: -0.6, p1: 0.4 });
    warp(ac, t, 0.42, [[0, 165], [0.42, 660]], 0.13, 0.38, { wobble: [6, 20], depth: 0.05 });
    hit(ac, t + 0.38, 0.9, { wet: 0.5 });
    [523, 784, 1046].forEach(f => ding(ac, t + 0.4, f, 0.9, 0.07, 'triangle', { wet: 0.6 }));
  },
  pickup(ac, t) { ding(ac, t, 988, 0.09, 0.1, 'triangle'); bell(ac, t + 0.06, 1319, 0.4, 0.09); },
  talk(ac, t) { const f = vary(330, 0.08); note(ac, t, 0.07, f, f * 1.15, 0.13, 0.01, 'triangle'); note(ac, t + 0.08, 0.08, f * 1.2, f, 0.1, 0.01, 'triangle'); },
  boom(ac, t) {
    hit(ac, t, 1, { wet: 0.5 });
    whoosh(ac, t, 1.1, [[0, 1800], [0.2, 500], [1.1, 90]], 0.6, 0.01, { type: 'lowpass', q: 0.6, wet: 0.4 });
    puff(ac, t, 0.1, 3400, 0.25);
  },
  crack(ac, t) { puff(ac, t, 0.09, 2600, 0.5, { q: 0.7, to: 700, wet: 0.35 }); note(ac, t, 0.08, 620, 120, 0.22, 0.002, 'square'); },
  rumble(ac, t) {
    whoosh(ac, t, 1.2, [[0, 130], [0.5, 240], [1.2, 90]], 0.8, 0.3, { type: 'lowpass', q: 1.2, swirl: [9, 40] });
    note(ac, t, 1.1, 82, 52, 0.22, 0.2, 'triangle');
  },
  drum(ac, t) { note(ac, t, 0.4, vary(150, 0.03), 58, 0.42, 0.004, 'sine', { wet: 0.25 }); note(ac, t, 0.1, 310, 170, 0.14, 0.003, 'triangle'); puff(ac, t, 0.05, 1300, 0.2); },
  whoosh(ac, t) { whoosh(ac, t, 0.32, [[0, 420], [0.14, 2300], [0.32, 600]], 0.36, 0.13, { q: 1.5, p0: -0.4, p1: 0.4 }); },
  alert(ac, t) { [784, 1046].forEach((f, i) => { ding(ac, t + i * 0.1, f, 0.16, 0.12, 'triangle', { wet: 0.2 }); ding(ac, t + i * 0.1, f * 2, 0.08, 0.04, 'square'); }); },
  find(ac, t) { [523, 659, 784, 1046].forEach((f, i) => bell(ac, t + i * 0.08, f, 0.7, 0.085, { wet: 0.6 })); },
  tick(ac, t) { puff(ac, t, 0.025, 2600, 0.3, { q: 4 }); ding(ac, t, 1500, 0.03, 0.05, 'triangle'); },
  explode(ac, t) { REMAKES.boom(ac, t); REMAKES.rumble(ac, t + 0.15); },
};

export const FOLEY = {
  // ---------- menus ----------
  hover(ac, t) { ding(ac, t, vary(1250, 0.02), 0.03, 0.035, 'sine'); },
  back(ac, t) { note(ac, t, 0.09, 700, 480, 0.12, 0.004, 'triangle'); puff(ac, t, 0.03, 2200, 0.12); },
  page(ac, t) { whoosh(ac, t, 0.2, [[0, 1700], [0.1, 4200], [0.2, 2300]], 0.17, 0.09, { q: 0.8, p0: 0.4, p1: -0.4 }); puff(ac, t + 0.17, 0.05, 900, 0.12); },
  book(ac, t) { puff(ac, t, 0.09, 520, 0.4, { type: 'lowpass' }); FOLEY.page(ac, t + 0.06); FOLEY.page(ac, t + 0.2); },
  bookClose(ac, t) { FOLEY.page(ac, t); puff(ac, t + 0.14, 0.12, 420, 0.5, { type: 'lowpass', wet: 0.2 }); note(ac, t + 0.14, 0.12, 170, 80, 0.2, 0.004); },
  type(ac, t) { puff(ac, t, 0.03, vary(2100, 0.15), 0.26, { q: 2 }); ding(ac, t, vary(430), 0.03, 0.07, 'triangle'); },
  erase(ac, t) { puff(ac, t, 0.05, 1200, 0.2, { to: 700 }); },
  click(ac, t) { puff(ac, t, 0.03, 2400, 0.3, { q: 3 }); note(ac, t + 0.03, 0.05, 520, 360, 0.12, 0.003, 'triangle'); },
  error(ac, t) { REMAKES.bad(ac, t); },
  // the skiff between chapter islands: a dip of the oar
  oar(ac, t) { whoosh(ac, t, 0.36, [[0, 500], [0.12, 1500], [0.36, 420]], 0.24, 0.1, { q: 1.2, p0: -0.3, p1: 0.3 }); note(ac, t + 0.06, 0.12, 380, 620, 0.05, 0.03); },
  begin(ac, t) { [262, 392, 523].forEach((f, i) => ding(ac, t + i * 0.06, f, 0.9, 0.09, 'triangle', { wet: 0.5 })); sparkle(ac, t + 0.15, [1046, 1568, 2093], 0.06, 0.03); },
  joined(ac, t) { ding(ac, t, 587, 0.18, 0.12, 'triangle'); ding(ac, t + 0.11, 880, 0.4, 0.12, 'triangle', { wet: 0.4 }); },
  left(ac, t) { ding(ac, t, 587, 0.18, 0.1, 'triangle'); ding(ac, t + 0.11, 392, 0.36, 0.1, 'triangle', { wet: 0.4 }); },
  locked(ac, t) { clang(ac, t, 190, 0.35, 0.13); clang(ac, t + 0.11, 175, 0.4, 0.1); puff(ac, t, 0.05, 1500, 0.25); },

  // ---------- out in the world ----------
  question(ac, t) { ding(ac, t, 440, 0.3, 0.1, 'triangle', { wet: 0.5 }); ding(ac, t + 0.12, 554, 0.3, 0.1, 'triangle', { wet: 0.5 }); ding(ac, t + 0.24, 740, 0.7, 0.1, 'triangle', { wet: 0.6 }); },
  // a wisp catches you: a cold flutter
  wisp(ac, t) { warp(ac, t, 0.7, [[0, 420], [0.25, 830], [0.7, 520]], 0.1, 0.2, { type: 'triangle', wobble: [9, 17], depth: 0.1, wet: 0.8, p0: -0.7, p1: 0.7 }); whoosh(ac, t, 0.6, [[0, 900], [0.6, 2600]], 0.12, 0.25, { q: 5, wet: 0.7 }); },
  wispGone(ac, t) { warp(ac, t, 0.5, [[0, 520], [0.5, 1500]], 0.08, 0.1, { type: 'triangle', wobble: 15, depth: 0.08, wet: 0.8 }); sparkle(ac, t + 0.15, [1175, 1480, 1760, 2349, 2960], 0.05, 0.035); },
  // a time shard: glass that rings as if from far away
  shard(ac, t) {
    bell(ac, t, 1175, 1.0, 0.1, { wet: 0.8 }); bell(ac, t + 0.1, 1760, 1.1, 0.09, { wet: 0.9 });
    warp(ac, t, 0.8, [[0, 294], [0.8, 588]], 0.05, 0.4, { type: 'triangle', wobble: [5, 14], depth: 0.04, wet: 0.7 });
    sparkle(ac, t + 0.2, [2349, 2794, 3520], 0.09, 0.025);
  },
  // the last shard: the rift answers
  riftStirs(ac, t) { FOLEY.shard(ac, t); warp(ac, t + 0.3, 1.5, [[0, 73], [0.8, 147], [1.5, 98]], 0.2, 0.6, { wobble: [3, 11], depth: 0.12, wet: 0.7 }); REMAKES.rumble(ac, t + 0.4); },
  scroll(ac, t) { FOLEY.page(ac, t); FOLEY.page(ac, t + 0.11); },
  sign(ac, t) { note(ac, t, 0.07, 380, 260, 0.2, 0.003, 'triangle'); note(ac, t + 0.09, 0.08, 340, 230, 0.16, 0.003, 'triangle'); puff(ac, t, 0.04, 1400, 0.16); },
  secret(ac, t) { [659, 831, 988, 1245, 1319].forEach((f, i) => bell(ac, t + i * 0.09, f, 0.8, 0.07, { wet: 0.8 })); },
  honor(ac, t) {   // an achievement: brass and a cymbal
    [392, 392, 523].forEach((f, i) => warp(ac, t + i * 0.12, i === 2 ? 0.8 : 0.13, [[0, f], [i === 2 ? 0.8 : 0.13, f]], 0.1, 0.03, { q: 2, wet: 0.4, cut: [[0, 900], [0.04, 2600], [0.13, 1800]] }));
    [659, 784].forEach(f => warp(ac, t + 0.24, 0.8, [[0, f], [0.8, f]], 0.06, 0.03, { q: 2, wet: 0.4, cut: [[0, 900], [0.05, 3000], [0.8, 1200]] }));
    whoosh(ac, t + 0.24, 0.9, [[0, 7000], [0.9, 5000]], 0.1, 0.01, { type: 'highpass', q: 0.5, wet: 0.4 });
  },
  zip(ac, t) { whoosh(ac, t, 0.22, [[0, 700], [0.08, 3200], [0.22, 900]], 0.3, 0.06, { q: 1.6, p0: -0.5, p1: 0.5 }); note(ac, t, 0.18, 330, 760, 0.05, 0.05); },

  // ---------- getting on a ride ----------
  horse(ac, t) {   // a snort
    whoosh(ac, t, 0.42, [[0, 900], [0.1, 1500], [0.42, 500]], 0.34, 0.07, { q: 1.3, swirl: [27, 420] });
  },
  camel(ac, t) { warp(ac, t, 0.8, [[0, 120], [0.3, 185], [0.8, 105]], 0.2, 0.25, { wobble: [21, 13], depth: 0.16, cut: [[0, 420], [0.3, 1000], [0.8, 380]], q: 4 }); FOLEY.hoof(ac, t + 0.8); },
  bicycle(ac, t) { [0, 0.13].forEach(d => { for (let i = 0; i < 4; i++) bell(ac, t + d + i * 0.028, 2100, 0.09, 0.05, { wet: 0 }); }); },
  scooter(ac, t) { for (let i = 0; i < 9; i++) note(ac, t + i * (0.11 - i * 0.006), 0.07, 105 + i * 9, 62, 0.2, 0.005, 'sawtooth'); puff(ac, t, 0.8, 500, 0.2, { peak: 0.5 }); },
  rickshaw(ac, t) { FOLEY.creak(ac, t); bell(ac, t + 0.16, 1500, 0.4, 0.07); },
  getOff(ac, t) { puff(ac, t, 0.1, 480, 0.4, { type: 'lowpass' }); puff(ac, t + 0.1, 0.08, 600, 0.26); },
  hoof(ac, t) { note(ac, t, 0.05, vary(430, 0.1), 250, 0.16, 0.002, 'triangle'); puff(ac, t, 0.05, vary(900, 0.15), 0.24, { q: 1.6 }); },
  pad(ac, t) { puff(ac, t, 0.09, vary(330, 0.1), 0.3, { type: 'lowpass' }); },
  wheel(ac, t) { for (let i = 0; i < 3; i++) puff(ac, t + i * 0.045, 0.016, vary(3000), 0.07, { q: 4 }); },
  putt(ac, t) { note(ac, t, 0.09, vary(125), 70, 0.12, 0.005, 'sawtooth'); note(ac, t + 0.1, 0.09, vary(125), 70, 0.1, 0.005, 'sawtooth'); },

  // ---------- footsteps, by what is underfoot ----------
  stepGrass(ac, t) { puff(ac, t, 0.09, vary(2300, 0.2), 0.075, { q: 0.7, peak: 0.02 }); puff(ac, t, 0.05, 300, 0.1, { type: 'lowpass' }); },
  stepDirt(ac, t) { puff(ac, t, 0.08, vary(700, 0.2), 0.15, { q: 0.8 }); },
  stepSand(ac, t) { puff(ac, t, 0.13, vary(1500, 0.2), 0.08, { q: 0.5, peak: 0.035 }); },
  stepStone(ac, t) { note(ac, t, 0.035, vary(520, 0.1), 300, 0.055, 0.002, 'triangle'); puff(ac, t, 0.045, vary(1500, 0.15), 0.12, { q: 1.4 }); },
  stepWood(ac, t) { note(ac, t, 0.07, vary(230, 0.1), 130, 0.13, 0.003, 'triangle'); puff(ac, t, 0.05, vary(700, 0.1), 0.1); },
  stepSnow(ac, t) { for (let i = 0; i < 4; i++) puff(ac, t + i * 0.025, 0.035, vary(2700, 0.25), 0.07, { q: 1.5 }); puff(ac, t, 0.1, 400, 0.1, { type: 'lowpass' }); },
  stepWater(ac, t) { whoosh(ac, t, 0.17, [[0, 500], [0.05, 1500], [0.17, 700]], 0.11, 0.04, { q: 1.6 }); note(ac, t + 0.03, 0.08, vary(420, 0.2), 760, 0.035, 0.02); },
  stepSoft(ac, t) { puff(ac, t, 0.08, vary(260, 0.1), 0.16, { type: 'lowpass' }); },
  stepMetal(ac, t) { clang(ac, t, vary(340), 0.12, 0.035, {}); puff(ac, t, 0.04, 1700, 0.1); },

  // ---------- fights ----------
  sword(ac, t) { whoosh(ac, t, 0.16, [[0, 1100], [0.08, 4300], [0.16, 1800]], 0.32, 0.07, { q: 1.6, p0: -0.4, p1: 0.4 }); clang(ac, t + 0.1, vary(880), 0.4, 0.06); },
  arrow(ac, t) { note(ac, t, 0.12, vary(210), 330, 0.17, 0.003, 'triangle'); whoosh(ac, t + 0.02, 0.18, [[0, 2600], [0.18, 5200]], 0.17, 0.05, { q: 3, p0: -0.5, p1: 0.5 }); puff(ac, t + 0.18, 0.06, 900, 0.35); },
  spell(ac, t) { warp(ac, t, 0.3, [[0, 300], [0.2, 1100], [0.3, 800]], 0.11, 0.16, { wobble: [12, 30], depth: 0.12, wet: 0.4, p0: -0.5, p1: 0.5 }); sparkle(ac, t + 0.18, [1568, 2217, 1865], 0.04, 0.04); },
  holy(ac, t) { [523, 784].forEach(f => ding(ac, t, f, 0.5, 0.08, 'sine', { wet: 0.6 })); sparkle(ac, t + 0.1, [1568, 2093], 0.07, 0.035); },
  bossHurt(ac, t) { hit(ac, t, 0.42); warp(ac, t, 0.22, [[0, vary(150)], [0.22, 82]], 0.13, 0.03, { wobble: 24, depth: 0.12, q: 3 }); },
  bossHurtBig(ac, t) { hit(ac, t, 1, { wet: 0.4 }); warp(ac, t, 0.7, [[0, 210], [0.7, 62]], 0.24, 0.05, { wobble: [28, 12], depth: 0.2, q: 4, wet: 0.4 }); },
  bossPhase(ac, t) {   // the boss gets angrier: a long rising snarl
    warp(ac, t, 1.4, [[0, 68], [0.6, 150], [1.4, 75]], 0.3, 0.5, { wobble: [12, 25], depth: 0.2, cut: [[0, 350], [0.6, 2400], [1.4, 300]], q: 5, wet: 0.5 });
    warp(ac, t, 1.3, [[0, 72], [0.6, 160], [1.3, 79]], 0.18, 0.5, { type: 'square', wobble: [15, 22], depth: 0.2, cut: [[0, 300], [0.6, 1500], [1.3, 260]], q: 3, wet: 0.5 });
    hit(ac, t + 0.62, 0.9, { wet: 0.6 });
  },
  hurt(ac, t) { hit(ac, t, 0.6); note(ac, t, 0.16, 330, 190, 0.12, 0.005, 'triangle'); },
  down(ac, t) { [392, 330, 262, 196].forEach((f, i) => note(ac, t + i * 0.13, 0.3, f, f * 0.97, 0.13, 0.01, 'triangle', { wet: 0.4 })); puff(ac, t + 0.5, 0.18, 340, 0.5, { type: 'lowpass' }); },
  revive(ac, t) { REMAKES.heal(ac, t); ding(ac, t + 0.24, 784, 0.8, 0.1, 'triangle', { wet: 0.6 }); },
  strike(ac, t) { warp(ac, t, 0.6, [[0, 196], [0.35, 392], [0.6, 392]], 0.14, 0.3, { wobble: [5, 15], depth: 0.03, wet: 0.5 }); bell(ac, t + 0.3, 784, 0.8, 0.13, { wet: 0.7 }); bell(ac, t + 0.42, 1046, 0.8, 0.12, { wet: 0.7 }); },
  shield(ac, t) { clang(ac, t, 440, 0.7, 0.09, { wet: 0.5 }); warp(ac, t, 0.4, [[0, 300], [0.4, 520]], 0.07, 0.2, { type: 'triangle', wobble: 9, depth: 0.04, wet: 0.5 }); },
  opening(ac, t) { clang(ac, t, 620, 0.5, 0.1); [659, 988].forEach((f, i) => ding(ac, t + 0.08 + i * 0.09, f, 0.35, 0.13, 'triangle', { wet: 0.4 })); },
  foeDown(ac, t) { hit(ac, t, 0.4); note(ac, t + 0.03, 0.3, 360, 95, 0.13, 0.01, 'triangle'); puff(ac, t + 0.26, 0.12, 420, 0.32, { type: 'lowpass' }); },
  march(ac, t) { [0, 0.09, 0.18].forEach(d => puff(ac, t + d, 0.07, vary(430, 0.2), 0.3)); note(ac, t, 0.3, 120, 60, 0.3, 0.005); },
  drain(ac, t) { warp(ac, t, 0.7, [[0, 330], [0.7, 110]], 0.13, 0.15, { wobble: [6, 3], depth: 0.1, wet: 0.5 }); whoosh(ac, t, 0.6, [[0, 1500], [0.6, 300]], 0.13, 0.2, { q: 3, wet: 0.5 }); },
  shot(ac, t) { whoosh(ac, t, 0.15, [[0, 1600], [0.15, 4200]], 0.24, 0.03, { q: 2 }); note(ac, t, 0.1, 480, 260, 0.13, 0.003, 'triangle'); },
  cannon(ac, t) { note(ac, t, 0.5, 170, 34, 0.5, 0.004, 'sine', { wet: 0.4 }); whoosh(ac, t, 0.6, [[0, 2300], [0.12, 700], [0.6, 120]], 0.5, 0.005, { type: 'lowpass', q: 0.6, wet: 0.5 }); },
  splash(ac, t) { whoosh(ac, t, 0.5, [[0, 700], [0.1, 2600], [0.5, 900]], 0.34, 0.07, { q: 0.7, wet: 0.2 }); [0.1, 0.17, 0.27].forEach(d => note(ac, t + d, 0.07, vary(500, 0.3), 900, 0.04, 0.01)); },
  victory(ac, t) {
    [[0, 392], [0.14, 392], [0.28, 392], [0.42, 523]].forEach(([d, f], i) => { const n = i === 3 ? 1.3 : 0.13; [f, f * 1.26].forEach(g => warp(ac, t + d, n, [[0, g], [n, g]], 0.085, 0.03, { q: 2, wet: 0.4, cut: [[0, 900], [0.05, 2800], [n, 1100]] })); });
    [523, 659, 784, 1046].forEach(f => ding(ac, t + 0.42, f, 1.5, 0.05, 'triangle', { wet: 0.6 }));
    sparkle(ac, t + 0.5, [2093, 2637, 3136, 4186], 0.09, 0.025);
  },
  defeat(ac, t) { [[0, 294], [0.28, 262], [0.56, 233], [0.84, 147]].forEach(([d, f], i) => ding(ac, t + d, f, i === 3 ? 1.4 : 0.5, 0.13, 'triangle', { wet: 0.5 })); },

  // ---------- things heard in places and cutscenes ----------
  chirp(ac, t) { const f = vary(2900, 0.25), n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) note(ac, t + i * 0.12, 0.08, f * vary(1), f * 1.3, 0.045, 0.02, 'sine', { wet: 0.5 }); },
  songbird(ac, t) { const f = vary(2300, 0.12); [1, 1.25, 1.12, 1.5, 1.25].forEach((k, i) => note(ac, t + i * 0.15, 0.12, f * k, f * k * vary(1.05), 0.035, 0.03, 'sine', { wet: 0.6 })); },
  parrot(ac, t) { for (let i = 0; i < 3; i++) warp(ac, t + i * 0.2, 0.15, [[0, 900], [0.06, 1700], [0.15, 1000]], 0.035, 0.05, { wobble: 45, depth: 0.1, q: 3, wet: 0.5 }); },
  gull(ac, t) { for (let i = 0; i < 3; i++) warp(ac, t + i * 0.32, 0.26, [[0, 1050], [0.08, 1500], [0.26, 880]], 0.045 - i * 0.01, 0.07, { type: 'triangle', q: 2, cut: [[0, 2500], [0.26, 1800]], wet: 0.6 }); },
  crow(ac, t) { for (let i = 0; i < 2; i++) warp(ac, t + i * 0.36, 0.24, [[0, 520], [0.24, 410]], 0.06, 0.04, { wobble: 60, depth: 0.16, q: 3, cut: [[0, 1500], [0.24, 1000]], wet: 0.6 }); },
  eagle(ac, t) { warp(ac, t, 0.9, [[0, 2100], [0.15, 2700], [0.9, 1600]], 0.035, 0.12, { type: 'triangle', q: 2, wobble: 22, depth: 0.02, wet: 0.9, cut: [[0, 4000], [0.9, 2500]] }); },
  owl(ac, t) { [[0, 0.18], [0.3, 0.12], [0.45, 0.4]].forEach(([d, n]) => note(ac, t + d, n, 370, 340, 0.09, 0.05, 'sine', { wet: 0.7 })); },
  frog(ac, t) { for (let i = 0; i < 2; i++) warp(ac, t + i * 0.28, 0.2, [[0, 150], [0.2, 190]], 0.06, 0.1, { wobble: 38, depth: 0.3, q: 6, cut: [[0, 700], [0.2, 1100]] }); },
  dog(ac, t) { [0, 0.26].forEach(d => { warp(ac, t + d, 0.13, [[0, 330], [0.04, 520], [0.13, 260]], 0.07, 0.03, { q: 4, cut: [[0, 1400], [0.13, 700]], wet: 0.6 }); }); },
  goat(ac, t) { warp(ac, t, 0.55, [[0, 430], [0.55, 370]], 0.055, 0.08, { wobble: 11, depth: 0.12, q: 5, cut: [[0, 1300], [0.55, 1000]], wet: 0.4 }); },
  rooster(ac, t) { [[0, 0.12, 620, 700], [0.15, 0.12, 700, 720], [0.3, 0.16, 760, 1000], [0.47, 0.6, 1000, 640]].forEach(([d, n, a, b]) => warp(ac, t + d, n, [[0, a], [n, b]], 0.045, n * 0.3, { q: 4, cut: [[0, 2000], [n, 1500]], wet: 0.7 })); },
  neigh(ac, t) { warp(ac, t, 0.9, [[0, 700], [0.2, 1000], [0.9, 420]], 0.05, 0.15, { wobble: [16, 10], depth: 0.15, q: 4, cut: [[0, 2400], [0.9, 900]], wet: 0.6 }); },
  elephant(ac, t) { warp(ac, t, 0.9, [[0, 330], [0.2, 560], [0.6, 610], [0.9, 380]], 0.13, 0.25, { wobble: 34, depth: 0.09, q: 3, cut: [[0, 1100], [0.3, 2800], [0.9, 900]], wet: 0.6 }); },
  hammer(ac, t) { const n = 2 + Math.floor(Math.random() * 2); for (let i = 0; i < n; i++) clang(ac, t + i * 0.42, vary(1150, 0.02), 0.35, 0.05, { wet: 0.6 }); },
  chop(ac, t) { [0, 0.5].forEach(d => { note(ac, t + d, 0.09, 300, 170, 0.16, 0.003, 'triangle', { wet: 0.4 }); puff(ac, t + d, 0.05, 1300, 0.18, { wet: 0.3 }); }); },
  pick(ac, t) { [0, 0.55, 1.1].forEach(d => { clang(ac, t + d, vary(1700), 0.16, 0.045, { wet: 0.9 }); puff(ac, t + d + 0.05, 0.12, 1000, 0.12, { wet: 0.7 }); }); },
  creak(ac, t) { warp(ac, t, 0.6, [[0, vary(150, 0.15)], [0.3, 210], [0.6, 165]], 0.055, 0.3, { wobble: [19, 9], depth: 0.16, q: 12, cut: [[0, 700], [0.3, 1300], [0.6, 800]], wet: 0.3 }); },
  sail(ac, t) { [0, 0.09, 0.2].forEach((d, i) => puff(ac, t + d, 0.12, vary(520, 0.2), 0.22 - i * 0.05, { q: 0.7, wet: 0.2 })); },
  drip(ac, t) { note(ac, t, 0.09, vary(900, 0.25), 1700, 0.07, 0.005, 'sine', { wet: 1 }); },
  coins(ac, t) { for (let i = 0; i < 4; i++) bell(ac, t + i * 0.055, vary(3100, 0.14), 0.18, 0.022); },
  mug(ac, t) { note(ac, t, 0.06, 420, 250, 0.12, 0.003, 'triangle'); clang(ac, t, vary(1500, 0.1), 0.18, 0.03, { wet: 0.3 }); },
  pour(ac, t) { whoosh(ac, t, 0.8, [[0, 700], [0.8, 1700]], 0.16, 0.2, { q: 3, swirl: [13, 260] }); for (let i = 0; i < 6; i++) note(ac, t + i * 0.12, 0.06, 420 + i * 70, 620 + i * 80, 0.035, 0.02); FOLEY.mug(ac, t + 0.84); },
  churchbell(ac, t) { [1, 2, 2.4, 3, 4.2].forEach((k, i) => ding(ac, t, 220 * k, 3 / (1 + i * 0.5), 0.09 / (1 + i * 0.6), 'sine', { wet: 0.7 })); },
  gong(ac, t) { [1, 1.48, 2.13, 2.9].forEach((k, i) => note(ac, t, 3.2 / (1 + i * 0.4), 98 * k, 96 * k, 0.12 / (1 + i * 0.6), 0.03 + i * 0.04, 'sine', { wet: 0.7 })); },
  windchime(ac, t) { for (let i = 0; i < 4; i++) bell(ac, t + i * vary(0.17, 0.5), [1319, 1568, 1760, 2093, 2349][Math.floor(Math.random() * 5)], 1.0, 0.022, { wet: 0.9 }); },
  thunder(ac, t) { whoosh(ac, t, 2.6, [[0, 500], [0.3, 180], [2.6, 60]], 0.6, 0.12, { type: 'lowpass', q: 0.8, swirl: [5, 40], wet: 0.7 }); puff(ac, t, 0.2, 1800, 0.12, { wet: 0.8 }); },
  farGuns(ac, t) { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) whoosh(ac, t + i * vary(0.4, 0.4), 0.9, [[0, 240], [0.9, 60]], 0.35, 0.02, { type: 'lowpass', q: 0.8, wet: 0.7, p0: Math.random() - 0.5 }); },
  volley(ac, t) { for (let i = 0; i < 7; i++) puff(ac, t + i * vary(0.06, 0.6), 0.09, vary(1700, 0.3), 0.26, { to: 500, wet: 0.5, p0: Math.random() - 0.5 }); },
  machinegun(ac, t) { for (let i = 0; i < 8; i++) puff(ac, t + i * 0.085, 0.06, 1100, 0.12, { to: 400, wet: 0.7 }); },
  crowdRoar(ac, t) { whoosh(ac, t, 2.4, [[0, 500], [0.8, 950], [2.4, 520]], 0.3, 0.8, { q: 0.8, swirl: [6, 160], wet: 0.6 }); whoosh(ac, t + 0.1, 2.2, [[0, 1100], [0.8, 1900], [2.2, 1100]], 0.13, 0.8, { q: 1.4, swirl: [8, 300], wet: 0.6 }); },
  gallop(ac, t) { for (let i = 0; i < 4; i++) [0, 0.1, 0.2].forEach(d => FOLEY.hoof(ac, t + i * 0.38 + d)); },
  steam(ac, t) { whoosh(ac, t, 0.9, [[0, 3600], [0.9, 2400]], 0.14, 0.08, { type: 'highpass', q: 0.5, wet: 0.3 }); },
  trainWhistle(ac, t) { [[0, 0.35], [0.45, 1.1]].forEach(([d, n]) => [466, 587, 698].forEach(f => warp(ac, t + d, n, [[0, f * 0.96], [0.08, f], [n, f * 0.97]], 0.045, 0.08, { type: 'triangle', q: 1, wet: 0.7, cut: [[0, 2400], [n, 1800]] }))); },
  shipHorn(ac, t) { [110, 138.6].forEach(f => warp(ac, t, 1.7, [[0, f], [1.7, f * 0.985]], 0.11, 0.25, { q: 1, cut: [[0, 420], [0.3, 900], [1.7, 400]], wet: 0.7 })); },
  carHorn(ac, t) { [0, 0.22].forEach(d => [415, 523].forEach(f => warp(ac, t + d, 0.15, [[0, f], [0.15, f]], 0.03, 0.02, { type: 'square', q: 1, cut: [[0, 1500], [0.15, 1500]], wet: 0.6 }))); },
  siren(ac, t) { warp(ac, t, 3.4, [[0, 230], [1.4, 470], [2.2, 470], [3.4, 230]], 0.06, 1.4, { q: 1, cut: [[0, 700], [1.4, 1500], [3.4, 600]], wet: 0.8 }); },
  plane(ac, t) { warp(ac, t, 3, [[0, 92], [1.5, 100], [3, 78]], 0.14, 1.5, { wobble: 9, depth: 0.03, q: 1, cut: [[0, 260], [1.5, 700], [3, 220]], wet: 0.4, p0: -0.9, p1: 0.9 }); },
  typewriter(ac, t) { for (let i = 0; i < 8; i++) FOLEY.type(ac, t + i * vary(0.1, 0.35)); bell(ac, t + 0.95, 2300, 0.4, 0.04); },
  beep(ac, t) { [0, 0.45, 0.9].forEach(d => ding(ac, t + d, 1480, 0.2, 0.06, 'sine', { wet: 0.6 })); },
  tuning(ac, t) { whoosh(ac, t, 0.9, [[0, 1400], [0.3, 3000], [0.9, 1800]], 0.12, 0.3, { q: 5, swirl: [11, 700] }); note(ac, t + 0.2, 0.6, 1900, 700, 0.025, 0.2); },
  jazz(ac, t) { [[0, 392], [0.2, 466], [0.32, 523], [0.52, 587]].forEach(([d, f]) => warp(ac, t + d, 0.2, [[0, f], [0.2, f * 0.99]], 0.05, 0.03, { q: 3, wobble: 6, depth: 0.01, cut: [[0, 1200], [0.2, 1900]], wet: 0.5 })); },
  bubbles(ac, t) { for (let i = 0; i < 5; i++) note(ac, t + i * vary(0.11, 0.5), 0.07, vary(420, 0.3), 800, 0.045, 0.015); },
  crumble(ac, t) { REMAKES.boom(ac, t); [0.25, 0.4, 0.52, 0.7, 0.95].forEach(d => puff(ac, t + d, 0.14, vary(600, 0.4), 0.3, { type: 'lowpass', wet: 0.3 })); },
  camera(ac, t) { puff(ac, t, 0.03, 3000, 0.25, { q: 2 }); puff(ac, t + 0.07, 0.04, 2000, 0.2, { q: 2 }); },
};

// Loudness, evened out by measuring (checkSounds() in tools/sounds.html), so
// taps and footsteps are heard over the music and big hits do not drown it.
export const GAIN = {
  select: 3, talk: 2, crack: 2.6, tick: 6, whoosh: 1.8, alert: 1.5, pickup: 1.6, hover: 2.2, back: 2.6, page: 2.2, book: 2.4, type: 4.5, erase: 4, click: 2.4, sign: 1.6, scroll: 2, zip: 1.8,
  oar: 1.5, getOff: 3, hoof: 2.4, pad: 5, wheel: 9, putt: 2.6, horse: 1.6,
  stepGrass: 4.5, stepDirt: 5, stepSand: 3.5, stepStone: 5, stepWood: 2.6, stepSnow: 4.5, stepWater: 2.6, stepSoft: 6, stepMetal: 3.6,
  arrow: 2.4, sword: 1.7, spell: 1.4, holy: 1.5, shot: 2.4, splash: 1.3, bossPhase: 0.7,
  farGuns: 2.6, machinegun: 2.8, volley: 2.4, drip: 2.2, sail: 2.6, coins: 1.7, mug: 2.4, chirp: 1.6, songbird: 1.6, camera: 3, pick: 1.7, bubbles: 1.7, jazz: 1.7, tuning: 1.7, gallop: 1.4, gong: 0.7,
};

// One syllable of somebody talking. Every name has its own pitch, so you can
// tell people apart by ear. Used by the text box as the words appear.
export function syllable(ac, t, name) {
  if (!name) { puff(ac, t, 0.025, vary(1900, 0.15), 0.05, { q: 1.5 }); return; }   // the story itself: a pen on paper
  let h = 7;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const f = 150 + (h % 13) * 13, k = vary(1, 0.12);
  note(ac, t, 0.055, f * k, f * k * 0.93, 0.05, 0.012, h % 3 ? 'triangle' : 'sine');
  note(ac, t, 0.045, f * k * 3, f * k * 2.8, 0.012, 0.01, 'triangle');
}
