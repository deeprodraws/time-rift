// Chiptune music, generated live with WebAudio (no audio files to download).
//
// A track is a few voices of note tokens ("A4", "F#5", "-" = rest) plus
// optional drum patterns ("x" = hit). To write your own tune, add an entry to
// TRACKS and call music.play('name').

import { TRACKS as PLACE_TRACKS, trackFor } from './soundtrack.js';
import { LOOP_ENDS } from './loopends.js';
import { LOOP_POINTS } from './looppoints.js';
import { LoopTape } from './looptape.js';

const TRACKS = {
  // Title + cutscenes: slow plucked arpeggios in the Japanese "in" scale (D Eb G A Bb).
  story: {
    bpm: 76, spb: 2, loop: true,
    voices: [
      { wave: 'triangle', vol: 0.20, len: 3, notes:
        'D4 A4 D5 Eb5 D5 A4 G4 A4  Bb3 G4 Bb4 D5 Bb4 A4 G4 Eb4 ' +
        'D4 A4 D5 G5 Eb5 D5 Bb4 A4  G4 A4 Bb4 A4 D4 - - -' },
      { wave: 'sine', vol: 0.22, len: 7, notes:
        'D2 - - - - - - -  G2 - - - - - - -  D2 - - - - - - -  G2 - - - D2 - - -' }
    ]
  },

  // Rift Island: a slow, dreamy arpeggio in C Lydian (the F# makes it float).
  hub: {
    bpm: 84, spb: 2, loop: true,
    voices: [
      { wave: 'triangle', vol: 0.17, len: 2.2, notes:
        'C4 G4 E5 G4 D5 G4 F#5 G4  A3 E4 C5 E4 B4 E4 C5 E4  F3 C4 A4 C4 G4 C4 A4 C4  G3 D4 B4 D4 F#5 D4 B4 D4 ' +
        'C4 G4 E5 G4 D5 G4 B5 G4  A3 E4 C5 E4 B4 E4 G5 E4  F3 C4 A4 C4 E5 C4 D5 C4  G3 D4 F#4 A4 B4 - - -' },
      { wave: 'sine', vol: 0.22, len: 7.5, notes:
        'C2 - - - - - - -  A1 - - - - - - -  F1 - - - - - - -  G1 - - - - - - - ' +
        'C2 - - - - - - -  A1 - - - - - - -  F1 - - - - - - -  G1 - - - D2 - - -' },
      { wave: 'sine', vol: 0.06, len: 6, notes:
        'E6 - - - - - - -  - - - - - - - -  C6 - - - - - - -  - - - - - - - - ' +
        'G6 - - - - - - -  - - - - - - - -  A5 - - - - - - -  B5 - - - - - - -' }
    ]
  },

  // The Lost Hour (tavern): a warm, bouncy folk tune in G major, like a lute by the fire.
  tavern: {
    bpm: 96, spb: 3, loop: true,
    voices: [
      { wave: 'triangle', vol: 0.18, len: 1.8, notes:
        'G4 - B4 D5 - B4  C5 - E5 D5 - B4  A4 - B4 C5 - A4  B4 - G4 D4 - - ' +
        'G4 - B4 D5 - G5  E5 - D5 C5 - B4  A4 - C5 B4 - A4  G4 - - - - - ' +
        'B4 - D5 G5 - D5  E5 - G5 D5 - B4  C5 - B4 A4 - G4  F#4 - A4 D5 - - ' +
        'G5 - F#5 E5 - D5  C5 - E5 D5 - B4  A4 - B4 C5 - F#4  G4 - - - - -' },
      { wave: 'square', vol: 0.05, len: 0.9, notes:
        '- - D4 - - D4  - - E4 - - E4  - - C4 - - C4  - - D4 - - D4 ' +
        '- - D4 - - D4  - - E4 - - E4  - - C4 - - D4  - - B3 - - B3 ' +
        '- - D4 - - D4  - - E4 - - E4  - - C4 - - C4  - - D4 - - D4 ' +
        '- - B4 - - B4  - - G4 - - G4  - - D4 - - C4  - - B3 - - -' },
      { wave: 'sine', vol: 0.22, len: 2.6, notes:
        'G2 - - D3 - -  C3 - - G2 - -  A2 - - D3 - -  G2 - - D2 - - ' +
        'G2 - - D3 - -  C3 - - G2 - -  D3 - - D2 - -  G2 - - D2 - - ' +
        'G2 - - D3 - -  C3 - - G2 - -  A2 - - E2 - -  D2 - - A2 - - ' +
        'E2 - - B2 - -  C3 - - G2 - -  D3 - - D2 - -  G2 - - - - -' }
    ],
    drums: { kick: 'x-----x-----', hat: '---x-----x--' }
  },

  // Overworld: a calm walking tune in the same family of scales (A B C E F).
  world: {
    bpm: 100, spb: 2, loop: true,
    voices: [
      { wave: 'square', vol: 0.09, len: 1.6, notes:
        'A4 - B4 C5 E5 - C5 B4  A4 - F4 E4 F4 A4 B4 -  C5 - E5 F5 E5 - C5 B4  A4 B4 C5 B4 A4 - - - ' +
        'E5 - F5 E5 C5 - B4 A4  B4 - C5 B4 A4 F4 E4 -  F4 - A4 B4 C5 - E5 C5  B4 A4 F4 E4 A4 - - -' },
      { wave: 'triangle', vol: 0.22, len: 3.5, notes:
        'A2 - - - E3 - - -  F2 - - - E2 - - -  A2 - - - C3 - - -  E2 - - - A2 - - - ' +
        'A2 - - - E3 - - -  E2 - - - E3 - - -  F2 - - - A2 - - -  E2 - - - A2 - - -' }
    ],
    drums: { kick: 'x-----x-', hat: '--x---x-' }
  },

  // Boss fight: driving E minor.
  // Chapter 15 cutscenes: a slow oud-like line in the Hijaz scale (D Eb F# G A Bb C).
  caravan: {
    bpm: 80, spb: 2, loop: true,
    voices: [
      { wave: 'triangle', vol: 0.21, len: 2.6, notes:
        'D4 - Eb4 F#4 G4 - F#4 Eb4  D4 - A4 - G4 F#4 Eb4 D4 ' +
        'A4 - Bb4 A4 G4 F#4 G4 A4  D5 - C5 Bb4 A4 - G4 F#4 ' +
        'G4 - A4 Bb4 C5 - Bb4 A4  G4 F#4 Eb4 F#4 D4 - - -' },
      { wave: 'sine', vol: 0.22, len: 7, notes:
        'D2 - - - - - - -  D2 - - - A2 - - -  D2 - - - - - - -  G2 - - - D2 - - - ' +
        'G2 - - - - - - -  D2 - - - - - - -' }
    ],
    drums: { kick: 'x-----x---------', hat: '----x-----x-x---' }
  },

  // Chapter 15 overworld: a brisk bazaar tune on the same scale, with a hand-drum pattern.
  bazaar: {
    bpm: 112, spb: 2, loop: true,
    voices: [
      { wave: 'square', vol: 0.085, len: 1.3, notes:
        'D5 - Eb5 D5 C5 Bb4 A4 -  G4 A4 Bb4 A4 G4 F#4 Eb4 D4  F#4 - G4 A4 Bb4 - A4 G4  A4 - - G4 F#4 Eb4 D4 - ' +
        'A4 - Bb4 C5 D5 - Eb5 D5  C5 Bb4 A4 Bb4 C5 - D5 -  Eb5 D5 C5 Bb4 A4 G4 F#4 G4  A4 - F#4 Eb4 D4 - - -' },
      { wave: 'triangle', vol: 0.22, len: 2.2, notes:
        'D3 - A2 - D3 - A2 -  G2 - D3 - G2 - D3 -  D3 - A2 - D3 - A2 -  A2 - E3 - D3 - A2 - ' +
        'D3 - A2 - D3 - A2 -  C3 - G2 - C3 - G2 -  G2 - D3 - G2 - D3 -  A2 - E3 - D3 - - -' }
    ],
    drums: { kick: 'x--x--x-', snare: '----x---', hat: '-xx-xx-x' }
  },

  // Regional tunes, so each chapter's world sounds like its own place.
  // The steppe (chapter 3): A minor pentatonic over a galloping drum.
  steppe: {
    bpm: 108, spb: 2, loop: true,
    voices: [
      { wave: 'sawtooth', vol: 0.05, len: 1.8, notes:
        'A4 - C5 D5 E5 - D5 C5  A4 - G4 A4 C5 - A4 -  E5 - G5 E5 D5 - C5 D5  E5 D5 C5 A4 G4 - A4 - ' +
        'A5 - G5 E5 D5 - E5 G5  A5 - E5 D5 C5 - D5 -  E5 - D5 C5 A4 - G4 A4  C5 A4 G4 E4 A4 - - -' },
      { wave: 'triangle', vol: 0.2, len: 6, notes:
        'A2 - - - E3 - - -  A2 - - - E3 - - -  A2 - - - E3 - - -  G2 - - - A2 - - - ' +
        'A2 - - - E3 - - -  A2 - - - E3 - - -  G2 - - - D3 - - -  G2 - - - A2 - - -' }
    ],
    drums: { kick: 'x-xxx-xx', hat: '--x---x-' }
  },

  // East Asia (chapter 4, Japan): a plucked five-note tune (D E G A B).
  eastasia: {
    bpm: 88, spb: 2, loop: true,
    voices: [
      { wave: 'triangle', vol: 0.2, len: 2.4, notes:
        'D5 - E5 G5 A5 - G5 E5  D5 - B4 A4 B4 D5 E5 -  G5 - A5 B5 A5 - G5 E5  D5 E5 G5 E5 D5 - - - ' +
        'A4 - B4 D5 E5 - D5 B4  A4 - G4 E4 G4 A4 B4 -  D5 - E5 G5 E5 - D5 B4  A4 B4 A4 G4 D4 - - -' },
      { wave: 'sine', vol: 0.2, len: 7, notes:
        'D3 - - - A2 - - -  G2 - - - D3 - - -  G2 - - - A2 - - -  D3 - - - - - - - ' +
        'A2 - - - E3 - - -  G2 - - - E2 - - -  D3 - - - G2 - - -  A2 - - - D3 - - -' },
      { wave: 'sine', vol: 0.05, len: 5, notes:
        'A5 - - - - - - -  - - - - B5 - - -  - - - - - - - -  D6 - - - - - - -' }
    ],
    drums: { hat: '------x-' }
  },

  // Medieval Europe (chapters 6 and 9): a round dance in D Dorian over a drone.
  europe: {
    bpm: 104, spb: 2, loop: true,
    voices: [
      { wave: 'square', vol: 0.075, len: 1.5, notes:
        'D5 - E5 F5 G5 - A5 -  G5 F5 E5 F5 D5 - - -  F5 - G5 A5 B5 - C6 -  A5 G5 F5 G5 A5 - - - ' +
        'A5 - G5 F5 E5 - F5 G5  A5 - D5 E5 F5 - E5 D5  C5 - D5 E5 F5 E5 D5 C5  D5 - A4 - D5 - - -' },
      { wave: 'triangle', vol: 0.2, len: 4, notes:
        'D3 - A3 - D3 - A3 -  D3 - A3 - D3 - A3 -  F3 - C4 - G3 - D4 -  A3 - E3 - A2 - - - ' +
        'D3 - A3 - C3 - G3 -  D3 - A3 - D3 - A3 -  C3 - G3 - F3 - C3 -  D3 - A2 - D3 - - -' }
    ],
    drums: { kick: 'x-----x-', hat: '--x-x---' }
  },

  // Africa (chapter 7): a thumb-piano pattern that loops against hand drums (F G A C D).
  africa: {
    bpm: 116, spb: 2, loop: true,
    voices: [
      { wave: 'sine', vol: 0.2, len: 1.6, notes:
        'F4 C5 A4 - D5 C5 A4 G4  F4 C5 A4 - G4 A4 C5 -  D4 A4 F4 - C5 A4 G4 F4  G4 D5 C5 - A4 G4 F4 - ' +
        'F4 C5 A4 - D5 C5 F5 D5  C5 A4 G4 - A4 C5 D5 -  D4 A4 F4 - C5 D5 C5 A4  G4 A4 G4 - F4 - - -' },
      { wave: 'triangle', vol: 0.2, len: 2.2, notes:
        'F2 - - F2 - - C3 -  F2 - - F2 - - C3 -  D2 - - D2 - - A2 -  G2 - - G2 - - C3 - ' +
        'F2 - - F2 - - C3 -  F2 - - F2 - - C3 -  D2 - - D2 - - A2 -  C3 - - G2 - F2 - -' }
    ],
    drums: { kick: 'x--x--x-', snare: '-----x--', hat: 'x-xx-xx-' }
  },

  // The Americas (chapter 8): a slow flute over a heartbeat drum (E G A B D).
  americas: {
    bpm: 84, spb: 2, loop: true,
    voices: [
      { wave: 'sine', vol: 0.2, len: 3.2, notes:
        'E5 - - G5 A5 - G5 E5  D5 - E5 - B4 - - -  A4 - B4 D5 E5 - G5 -  E5 - D5 B4 A4 - - - ' +
        'B5 - - A5 G5 - E5 G5  A5 - G5 - E5 - - -  D5 - E5 G5 E5 - D5 B4  A4 - B4 - E4 - - -' },
      { wave: 'triangle', vol: 0.19, len: 7, notes:
        'E2 - - - - - - -  E2 - - - B2 - - -  A2 - - - - - - -  E2 - - - - - - - ' +
        'E2 - - - - - - -  A2 - - - E2 - - -  G2 - - - - - - -  A2 - - - E2 - - -' }
    ],
    drums: { kick: 'x-x-----', hat: '------x-' }
  },

  // The open ocean (chapter 10): a rolling deck tune in G.
  ocean: {
    bpm: 100, spb: 2, loop: true,
    voices: [
      { wave: 'square', vol: 0.075, len: 1.6, notes:
        'G4 - B4 D5 G5 - D5 B4  C5 - E5 D5 B4 - G4 -  A4 - C5 E5 D5 - B4 G4  A4 B4 A4 F#4 G4 - - - ' +
        'D5 - E5 G5 B5 - A5 G5  E5 - G5 E5 D5 - B4 -  C5 - B4 A4 G4 - B4 D5  E5 D5 B4 A4 G4 - - -' },
      { wave: 'triangle', vol: 0.2, len: 3.5, notes:
        'G2 - D3 - G2 - D3 -  C3 - G2 - G2 - D3 -  A2 - E3 - G2 - D3 -  D3 - A2 - G2 - - - ' +
        'G2 - D3 - G2 - D3 -  C3 - G2 - G2 - D3 -  C3 - G2 - E3 - B2 -  D3 - A2 - G2 - - -' }
    ],
    drums: { kick: 'x---x---', hat: '--x---xx' }
  },

  battle: {
    bpm: 164, spb: 2, loop: true,
    voices: [
      { wave: 'square', vol: 0.085, len: 0.9, notes:
        'E5 B4 E5 G5 F#5 E5 D5 B4  C5 E5 G5 B5 A5 G5 F#5 D5 ' +
        'E5 B4 E5 G5 A5 B5 D6 B5  C6 B5 A5 G5 F#5 D5 B4 D#5' },
      { wave: 'triangle', vol: 0.26, len: 0.8, notes:
        'E2 E2 E3 E2 E2 E2 E3 E2  C2 C2 C3 C2 C2 C2 C3 C2 ' +
        'E2 E2 E3 E2 E2 E2 E3 E2  C2 C2 C3 C2 B1 B1 B2 B1' }
    ],
    drums: { kick: 'x---x---', snare: '--x---x-', hat: '-x-x-x-x' }
  },

  victory: {
    bpm: 150, spb: 4, loop: false,
    voices: [
      { wave: 'square', vol: 0.1, len: 2, notes: 'C5 E5 G5 C6 - G5 C6 - E6 - - - - - - -' },
      { wave: 'triangle', vol: 0.24, len: 4, notes: 'C3 - - - G2 - - - C3 - - - - - - -' }
    ]
  }
};

const SEMI = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
function freq(tok) {
  const m = /^([A-G][#b]?)(\d)$/.exec(tok);
  return m ? 440 * Math.pow(2, (SEMI[m[1]] + (m[2] - 4) * 12 - 9) / 12) : 0;
}

const VOLUME = 0.22;
let ctx = null, master = null, noise = null, timer = null;
let asked = null, watcher = null;   // the name the game asked for; `wanted` is what that means here
let wanted = null, cur = null, step = 0, nextT = 0, rate = 1, muted = true;   // silent until the player picks sound on (see sfx.js)

function parse(def) {
  const voices = def.voices.map(v => ({ ...v, freqs: v.notes.trim().split(/\s+/).map(freq) }));
  return { ...def, voices, len: Math.max(...voices.map(v => v.freqs.length)) };
}

function tone(v, f, t, stepDur) {
  const osc = ctx.createOscillator(), g = ctx.createGain();
  const dur = Math.max(0.05, v.len * stepDur);
  osc.type = v.wave;
  osc.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v.vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function drum(kind, t) {
  if (kind === 'kick') {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.frequency.setValueAtTime(130, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.12);
    g.gain.setValueAtTime(0.35, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(g).connect(master);
    osc.start(t); osc.stop(t + 0.15);
    return;
  }
  const src = ctx.createBufferSource(), filt = ctx.createBiquadFilter(), g = ctx.createGain();
  const snare = kind === 'snare';
  src.buffer = noise;
  filt.type = snare ? 'bandpass' : 'highpass';
  filt.frequency.value = snare ? 1800 : 7000;
  const dur = snare ? 0.12 : 0.04;
  g.gain.setValueAtTime(snare ? 0.16 : 0.06, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filt).connect(g).connect(master);
  src.start(t); src.stop(t + dur + 0.01);
}

function tick() {
  if (!cur || !ctx || ctx.state !== 'running') return;
  if (nextT < ctx.currentTime - 0.25) nextT = ctx.currentTime + 0.05;   // tab was asleep
  const stepDur = 60 / cur.bpm / cur.spb;
  while (cur && nextT < ctx.currentTime + 0.18) {
    for (const v of cur.voices) {
      const f = v.freqs[step % v.freqs.length];
      if (f) tone(v, f, nextT, stepDur / rate);
    }
    if (cur.drums) {
      for (const kind in cur.drums) {
        const pat = cur.drums[kind];
        if (pat[step % pat.length] === 'x') drum(kind, nextT);
      }
    }
    step++;
    nextT += stepDur / rate;
    if (!cur.loop && step >= cur.len) cur = null;
  }
}

function begin() {
  if (!ctx || !wanted || !TRACKS[wanted] || (typeof tape !== 'undefined' && tape)) return;
  cur = parse(TRACKS[wanted]);
  step = 0;
  rate = 1;
  nextT = ctx.currentTime + 0.08;
  if (!timer) timer = setInterval(tick, 40);
}

// Recorded tracks. A name listed here plays its file instead of the chiptune
// of the same name; if the file cannot load or play, the chiptune takes over.
// Names that share a file keep playing without a break when the game moves
// from one to the other (menu -> cutscene -> overworld), and a change of file
// fades across. Both recordings were made with ElevenMusic.
const ADVENTURE = 'assets/music/sands-of-home.mp3', BOSS = 'assets/music/boss-blitzfire.mp3';
// Cutscenes and menus get the big theme; walking around gets a calmer one
// written for the chapter's region; the fight has its own.
const FILES = { story: ADVENTURE, caravan: ADVENTURE, world: ADVENTURE, bazaar: 'assets/music/bazaar-stroll.mp3', battle: BOSS };
const FILE_VOLUME = 0.13;
let tape = null, tapeName = null, looper = null, ducked = 1;

// Walking and boss recordings loop inside the song (see looptape.js). The rest
// come round by how they end (see loopends.js). A quiet ending fades out
// and starts over. A loud one finishes, rests, then starts over. A file with no
// entry rests too.
const FADE_OUT = 3, REST_MS = 2500;
function restart(a) {
  a._rest = 0; a._fading = false;
  a.currentTime = 0;
  a.volume = muted ? 0 : FILE_VOLUME * ducked;
  a.play().catch(() => {});
}
function loopTick() {
  const a = tape;
  if (!a) return;
  if (a._rest) { if (performance.now() >= a._rest) restart(a); return; }
  const { fade: from, gap: end } = a._ends, t = a.currentTime;
  if (from !== undefined) {
    const k = (t - from) / FADE_OUT;
    if (k >= 1 || a.ended) restart(a);
    else if (k > 0) {
      clearInterval(a._fade);
      a._fading = true;
      a.volume = muted ? 0 : FILE_VOLUME * ducked * (1 - k);
    }
  } else if (a.ended || (end !== undefined && t >= end)) {
    a.pause();
    a._rest = performance.now() + REST_MS;
  }
}
// play() on a finished or resting track would cut the rest short.
const resume = a => { if (a.paused && !a._rest && !a.ended) a.play().catch(() => {}); };

function fade(a, to, ms, then) {
  const from = a.volume, t0 = performance.now();
  clearInterval(a._fade);
  a._fade = setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / ms);
    a.volume = Math.max(0, Math.min(1, from + (to - from) * k));
    if (k >= 1) { clearInterval(a._fade); if (then) then(); }
  }, 40);
}
function stopTape() {
  if (!tape) return;
  const old = tape;
  tape = null; tapeName = null;
  fade(old, 0, 450, () => old.pause());
}
function playTape(name) {
  const file = FILES[name];
  if (tape && tapeName === file) { tape.playbackRate = 1; resume(tape); return true; }
  stopTape();
  try {
    const points = LOOP_POINTS[file];
    const a = points ? new LoopTape(file, points, () => ctx) : new Audio(file);
    a.preload = 'auto'; a.volume = 0;
    if (!points) a._ends = LOOP_ENDS[file] || {};
    if (!looper) looper = setInterval(loopTick, 100);
    a.addEventListener('error', () => {
      Object.keys(FILES).forEach(k => { if (FILES[k] === file) delete FILES[k]; });
      if (tape === a) { tape = null; tapeName = null; begin(); }
    });
    tape = a; tapeName = file;
    a.play().catch(() => {});      // before the first click this is refused; unlock() tries again
    if (!muted) fade(a, FILE_VOLUME * ducked, 700);
    return true;
  } catch (e) { return false; }
}

function start(name) {
  if (FILES[name]) {
    wanted = name; cur = null;
    if (playTape(name)) return;
  }
  stopTape();
  if (wanted === name && cur) return;
  wanted = name;
  begin();
}

// Walking into another area does not call play(), so look again now and then.
let borrowed = null;      // a minigame has put its own track on
function follow() {
  if (borrowed) return;
  const name = asked && trackFor(asked);
  if (name && name !== wanted) start(name);
}

export const music = {
  // Safe to call before the first click: the track starts as soon as audio unlocks.
  // A chapter place with its own track (soundtrack.js) plays that instead of `name`.
  play(name) {
    asked = name;
    if (!borrowed) start(trackFor(name) || name);
    if (!watcher) watcher = setInterval(follow, 300);
  },
  // A minigame plays its own track; borrow(null) gives the music back to the place around it.
  borrow(name) {
    if (borrowed === name) return;
    borrowed = name;
    if (name) start(name); else if (asked) start(trackFor(asked) || asked); else this.stop();
  },
  stop() { borrowed = null; asked = null; wanted = null; cur = null; stopTape(); },
  // Chapters register their own recorded tracks: music.addFiles({ ch2_sail: 'assets/music/ch2/ch2-sail.mp3' }, { ch2_sail: 'caravan' })
  // If a file fails to load, the name falls back to that chiptune track.
  addFiles(map, fallbacks = {}) {
    Object.assign(FILES, map);
    for (const k in map) if (!TRACKS[k]) TRACKS[k] = TRACKS[fallbacks[k] || 'world'];
  },
  // For tests: what is playing right now.
  state() { return { wanted, file: tapeName, playing: !!tape && !tape.paused, resting: !!(tape && tape._rest), seconds: tape ? tape.currentTime : 0, chiptune: !!cur }; },
  setRate(r) { rate = r; if (tape) tape.playbackRate = Math.min(1.25, r); },
  // Quieter for a while, under a sound that would clash with it. 1 is back to normal.
  duck(k) {
    if (k === ducked) return;
    ducked = k;
    if (muted) return;
    if (tape) fade(tape, FILE_VOLUME * k, 500);
    if (master) master.gain.value = VOLUME * k;
  },
  setMuted(m) {
    muted = m;
    if (tape) { clearInterval(tape._fade); tape.volume = m ? 0 : FILE_VOLUME * ducked; if (tape._fading) loopTick(); }
    if (master) master.gain.value = m ? 0 : VOLUME * ducked;
  },
  // Browsers only allow sound after a user gesture; main.js calls this on the first one.
  unlock() {
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : VOLUME * ducked;
        master.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        begin();
      }
      if (ctx.state === 'suspended') ctx.resume();
      if (tape) resume(tape);
    } catch (e) { /* audio is optional */ }
  }
};

for (const [name, [file, fallback]] of Object.entries(PLACE_TRACKS)) music.addFiles({ [name]: file }, { [name]: fallback });
