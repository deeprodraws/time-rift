// The sound of a place: wind, sea, crowds, birds. A recipe is a line of words,
//   'sea wind.5 crowd gull creak'
// A word is either a bed, which runs all the time (BEDS below), or any sound
// from foley.js, which is heard now and then (how often is in EVERY). A number
// after a dot is the loudness. Which place has which recipe is in soundscape.js.
//
// Kept light for Chromebooks: a bed is one looping noise and a few filters.

import { FOLEY, REMAKES } from './foley.js';
import { playBed, load, hasClip } from './clips.js';

const VOLUME = 0.5;
const FADE = 1.4;          // seconds to swap one place for another
let hiss = null;           // seven seconds of noise, shared by every bed

function noise(ac) {
  if (hiss && hiss.sampleRate === ac.sampleRate) return hiss;
  const n = ac.sampleRate * 7;
  hiss = ac.createBuffer(1, n, ac.sampleRate);
  const d = hiss.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return hiss;
}

// The parts a bed is made of. `B` collects what must be stopped later.
const start = (B, node, offset) => { offset === undefined ? node.start() : node.start(0, offset); B.nodes.push(node); return node; };
function sway(B, param, rate, depth, type = 'sine') {
  const o = B.ac.createOscillator(), g = B.ac.createGain();
  o.type = type; o.frequency.value = rate; g.gain.value = depth;
  o.connect(g).connect(param);
  start(B, o);
}
// Filtered noise. sways: [[rate, depth as a share of the loudness, wave], ...]
function air(B, type, f, q, vol, sways = [], fSway) {
  const src = B.ac.createBufferSource(), filt = B.ac.createBiquadFilter(), g = B.ac.createGain();
  src.buffer = noise(B.ac); src.loop = true;
  filt.type = type; filt.frequency.value = f; filt.Q.value = q;
  g.gain.value = vol;
  for (const [rate, depth, wave] of sways) sway(B, g.gain, rate, vol * depth, wave);
  if (fSway) sway(B, filt.frequency, fSway[0], fSway[1]);
  src.connect(filt).connect(g).connect(B.out);
  start(B, src, Math.random() * 6);
}
function hum(B, f, vol, type = 'sine', cut = 400, sways = []) {
  const o = B.ac.createOscillator(), filt = B.ac.createBiquadFilter(), g = B.ac.createGain();
  o.type = type; o.frequency.value = f; filt.type = 'lowpass'; filt.frequency.value = cut; g.gain.value = vol;
  for (const [rate, depth, wave] of sways) sway(B, g.gain, rate, vol * depth, wave);
  o.connect(filt).connect(g).connect(B.out);
  start(B, o);
}

export const BEDS = {
  wind: B => { air(B, 'bandpass', 420, 0.9, 0.16, [[0.09, 0.4], [0.23, 0.25]], [0.07, 180]); },
  gale: B => { air(B, 'bandpass', 520, 1.4, 0.3, [[0.13, 0.4], [0.31, 0.25]], [0.11, 260]); air(B, 'bandpass', 1100, 7, 0.07, [[0.17, 0.7]], [0.08, 320]); },
  leaves: B => { air(B, 'bandpass', 2900, 0.5, 0.035, [[0.11, 0.6], [0.37, 0.3]]); },
  sea: B => { air(B, 'lowpass', 480, 0.5, 0.2, [[0.1, 0.55]]); air(B, 'bandpass', 2300, 0.5, 0.05, [[0.1, 0.8], [0.063, 0.2]]); },
  river: B => { air(B, 'bandpass', 820, 0.8, 0.09, [[2.3, 0.2], [0.7, 0.2]]); air(B, 'bandpass', 2100, 1.2, 0.035, [[3.7, 0.3]]); },
  rain: B => { air(B, 'highpass', 2200, 0.4, 0.065, [[0.15, 0.2]]); air(B, 'bandpass', 700, 0.5, 0.05); },
  crowd: B => {   // three bands of voices, each rising and falling at the speed of speech
    air(B, 'bandpass', 420, 2.2, 0.21, [[2.7, 0.35], [0.43, 0.3]]);
    air(B, 'bandpass', 760, 3, 0.12, [[3.9, 0.45], [0.31, 0.3]]);
    air(B, 'bandpass', 1500, 3, 0.05, [[4.7, 0.5], [0.57, 0.3]]);
  },
  fire: B => { air(B, 'lowpass', 260, 0.6, 0.17, [[5.3, 0.2], [0.9, 0.25]]); air(B, 'bandpass', 1500, 0.7, 0.018, [[7.1, 0.6], [2.3, 0.4]]); },
  crickets: B => { hum(B, 4150, 0.0075, 'sine', 9000, [[23, 0.9], [1.4, 0.6, 'square']]); hum(B, 4620, 0.005, 'sine', 9000, [[27, 0.9], [1.05, 0.6, 'square']]); },
  cicadas: B => { air(B, 'bandpass', 5200, 9, 0.035, [[14, 0.4], [0.12, 0.6]]); },
  machines: B => { hum(B, 55, 0.1, 'sawtooth', 240, [[2.4, 0.4]]); air(B, 'bandpass', 900, 1.5, 0.06, [[2.4, 0.95, 'square'], [4.8, 0.3]]); },
  traffic: B => { air(B, 'lowpass', 230, 0.6, 0.26, [[0.12, 0.4], [0.07, 0.25]]); air(B, 'bandpass', 900, 0.6, 0.025, [[0.17, 0.7]]); },
  engines: B => { hum(B, 73, 0.06, 'sawtooth', 300, [[0.8, 0.3]]); hum(B, 75.2, 0.06, 'sawtooth', 260); },
  hall: () => {},            // indoors is just quiet
  cave: B => { air(B, 'bandpass', 170, 1.5, 0.22, [[0.06, 0.5]]); },
  static: B => { air(B, 'highpass', 3000, 0.5, 0.02, [[6.1, 0.5], [0.4, 0.4]]); },
  space: B => { hum(B, 98, 0.05, 'triangle', 500, [[0.09, 0.6]]); hum(B, 147, 0.04, 'triangle', 500, [[0.13, 0.7]]); air(B, 'bandpass', 1900, 6, 0.012, [[0.07, 0.8]], [0.05, 700]); },
  rift: B => { hum(B, 73, 0.08, 'triangle', 500, [[3.1, 0.3]]); air(B, 'bandpass', 700, 4, 0.06, [[0.3, 0.5]], [0.21, 380]); },
  snore: B => { air(B, 'bandpass', 240, 3, 0.05, [[0.27, 1]]); },
};

// Seconds between two of the same sound, from and to. Anything not here: 9 to 22.
const EVERY = {
  chirp: [3, 9], songbird: [7, 18], gull: [6, 16], drip: [1.5, 5], creak: [5, 13], hammer: [5, 13], chop: [6, 15], pick: [4, 9],
  coins: [5, 13], mug: [4, 10], farGuns: [4, 10], machinegun: [9, 20], churchbell: [28, 60], gong: [30, 60], thunder: [12, 28],
  trainWhistle: [22, 45], shipHorn: [24, 50], carHorn: [8, 22], siren: [24, 45], plane: [16, 34], rooster: [25, 55], neigh: [16, 38],
  elephant: [18, 40], steam: [5, 13], typewriter: [6, 14], camera: [4, 11], crowdRoar: [10, 22], bubbles: [4, 9], windchime: [8, 18],
  hoof: [6, 14], gallop: [14, 30], dog: [14, 34], goat: [9, 22], sail: [7, 15], tuning: [9, 18], beep: [6, 9], drum: [2, 5],
};

// 'sea wind.5 gull' -> [{ name: 'sea', vol: 1 }, { name: 'wind', vol: 0.5 }, ...]
export const parse = recipe => (recipe || '').trim().split(/\s+/).filter(Boolean).map(w => {
  const at = w.indexOf('.');
  return at < 0 ? { name: w, vol: 1 } : { name: w.slice(0, at), vol: Number('0' + w.slice(at)) };
});

let now = null;    // what is playing: { recipe, out, nodes, events }
let duck = 1;

function build(ac, recipe) {
  const B = { ac, recipe, nodes: [], events: [], top: ac.createGain() };
  B.top.gain.value = 0;
  B.top.connect(ac.destination);
  for (const { name, vol } of parse(recipe)) {
    if (BEDS[name]) {
      B.out = ac.createGain();
      B.out.gain.value = vol;
      B.out.connect(B.top);
      const clip = name === 'rift' ? 'riftBed' : name;
      if (!playBed(B, clip)) {
        BEDS[name](B);
        if (hasClip(clip)) (B.late = B.late || []).push(clip);
      }
    } else if (FOLEY[name] || REMAKES[name]) {
      const [a, b] = EVERY[name] || [9, 22];
      B.events.push({ name, vol, a, b, at: ac.currentTime + 1.5 + Math.random() * b * 0.7 });
    }
  }
  return B;
}

function level(B, to, secs) {
  const g = B.top.gain, t = B.ac.currentTime;
  g.cancelScheduledValues(t);
  g.setValueAtTime(g.value, t);
  g.linearRampToValueAtTime(to, t + secs);
}

function drop(B, secs) {
  level(B, 0, secs);
  setTimeout(() => { B.nodes.forEach(n => { try { n.stop(); } catch (e) { /* already */ } }); B.top.disconnect(); }, secs * 1000 + 80);
}

export const ambience = {
  // Swap to a recipe ('' for silence). Asking for the one already on does nothing.
  play(ac, recipe) {
    if ((now ? now.recipe : '') === (recipe || '') && (!now || now.ac === ac)) return;
    if (now) drop(now, FADE);
    now = null;
    if (!recipe) return;
    const B = now = build(ac, recipe);
    level(now, VOLUME * duck, FADE);
    // Recordings still on their way? Swap to them once they are here.
    if (B.late) Promise.all(B.late.map(n => load(ac, n))).then(l => {
      if (now !== B || !l.some(Boolean)) return;
      drop(B, FADE);
      now = build(ac, recipe);
      now.events = B.events;
      level(now, VOLUME * duck, FADE);
    });
  },
  stop() { if (now) drop(now, 0.15); now = null; },
  // Quieter while something is open on top of the place.
  duck(k) { if (k === duck) return; duck = k; if (now) level(now, VOLUME * duck, 0.5); },
  // Call a few times a second: plays the now-and-then sounds that are due.
  // play(name, loudness) makes the sound.
  tick(play) {
    if (!now || now.ac.state !== 'running') return;
    const t = now.ac.currentTime;
    for (const e of now.events) {
      if (t < e.at) continue;
      e.at = t + e.a + Math.random() * (e.b - e.a);
      play(e.name, e.vol * duck);
    }
  },
  recipe: () => (now ? now.recipe : ''),
};
