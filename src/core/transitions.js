// The sounds for moving from place to place. Each one is several layers played
// at once: moving air, warping tones, hits and sparkle, with a room echo. All
// synthesized, no audio files. sfx.js plays them like any other sound.
//
// Small laptop speakers can't play deep bass, so every hit also has a part
// above 200 Hz.

const rigs = new WeakMap();   // audio context -> its mixer, echo and noise

function rig(ac) {
  if (rigs.has(ac)) return rigs.get(ac);
  // everything goes through a limiter, so stacked layers never crackle
  const out = ac.createDynamicsCompressor();
  out.threshold.value = -10; out.knee.value = 8; out.ratio.value = 8; out.attack.value = 0.003; out.release.value = 0.2;
  const master = ac.createGain();
  master.gain.value = 0.8;
  out.connect(master).connect(ac.destination);

  const rate = ac.sampleRate;
  const hiss = ac.createBuffer(1, rate * 2, rate);
  const h = hiss.getChannelData(0);
  for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;

  // the echo: a burst of noise that dies away, one side unlike the other
  const room = ac.createBuffer(2, Math.floor(rate * 1.4), rate);
  for (let c = 0; c < 2; c++) {
    const d = room.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  }
  const verb = ac.createConvolver();
  verb.buffer = room;
  verb.connect(out);

  const r = { out, verb, hiss };
  rigs.set(ac, r);
  return r;
}

// Runs make() with every layer in it `k` times as loud. For sounds heard from a distance.
let loud = 1;
export function atLevel(k, make) {
  loud = k;
  try { make(); } finally { loud = 1; }
}

// A gain that swells to `vol` at `peak` seconds and is silent at `dur`,
// wired to the mixer (and the echo, `wet` of it), panned from p0 to p1.
function voice(ac, t, dur, vol, peak, o = {}) {
  const R = rig(ac);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * loud), t + Math.max(0.004, peak));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let end = g;
  if (ac.createStereoPanner && (o.p0 || o.p1)) {
    end = ac.createStereoPanner();
    end.pan.setValueAtTime(o.p0 || 0, t);
    end.pan.linearRampToValueAtTime(o.p1 || 0, t + dur);
    g.connect(end);
  }
  end.connect(R.out);
  if (o.wet) { const s = ac.createGain(); s.gain.value = o.wet; end.connect(s).connect(R.verb); }
  return g;
}

const glide = (param, t, points) => {
  param.setValueAtTime(points[0][1], t + points[0][0]);
  for (const [at, v] of points.slice(1)) param.exponentialRampToValueAtTime(v, t + at);
};

function hissSource(ac, t, dur) {
  const src = ac.createBufferSource();
  src.buffer = rig(ac).hiss;
  src.loop = true;
  src.start(t, Math.random());
  src.stop(t + dur);
  return src;
}

// Moving air. `f` is the path of its pitch: [[seconds, Hz], ...].
// o.swirl: [beats a second, depth in Hz] makes it spin like a flanger.
function whoosh(ac, t, dur, f, vol, peak = dur * 0.55, o = {}) {
  const src = hissSource(ac, t, dur);
  const band = ac.createBiquadFilter();
  band.type = o.type || 'bandpass';
  band.Q.value = o.q ?? 1.4;
  glide(band.frequency, t, f);
  if (o.swirl) lfo(ac, t, dur, o.swirl[0], o.swirl[1], band.frequency);
  src.connect(band).connect(voice(ac, t, dur, vol, peak, o));
}

// A wobble added to some setting. `rate` may be [from, to] to speed up or slow.
function lfo(ac, t, dur, rate, depth, target) {
  const osc = ac.createOscillator(), amt = ac.createGain();
  const [r0, r1] = Array.isArray(rate) ? rate : [rate, rate];
  glide(osc.frequency, t, [[0, r0], [dur, r1]]);
  amt.gain.value = depth;
  osc.connect(amt).connect(target);
  osc.start(t);
  osc.stop(t + dur);
}

// Warping space: two slightly out of tune tones that bend, wobble and pass
// through a filter that opens and shuts.
// o: { type, wobble: rate or [from, to], depth (share of pitch), cut: [[s, Hz]], q }
function warp(ac, t, dur, f, vol, peak = dur * 0.5, o = {}) {
  const cut = ac.createBiquadFilter();
  cut.type = 'lowpass';
  cut.Q.value = o.q ?? 9;
  glide(cut.frequency, t, o.cut || [[0, 600], [peak, 3200], [dur, 500]]);
  cut.connect(voice(ac, t, dur, vol, peak, o));
  for (const det of [-14, 14]) {
    const osc = ac.createOscillator();
    osc.type = o.type || 'sawtooth';
    osc.detune.value = det;
    glide(osc.frequency, t, f);
    if (o.wobble) lfo(ac, t, dur, o.wobble, f[0][1] * (o.depth ?? 0.12), osc.frequency);
    osc.connect(cut);
    osc.start(t);
    osc.stop(t + dur);
  }
}

// One plain tone that may slide.
function note(ac, t, dur, f0, f1, vol, peak = 0.01, type = 'sine', o = {}) {
  const osc = ac.createOscillator();
  osc.type = type;
  glide(osc.frequency, t, [[0, f0], [dur, f1]]);
  osc.connect(voice(ac, t, dur, vol, peak, o));
  osc.start(t);
  osc.stop(t + dur);
}

// A hit: a dropping thump, a knock speakers can play, and a slap of noise.
function hit(ac, t, vol = 1, o = {}) {
  note(ac, t, 0.55, 190, 38, 0.5 * vol, 0.006, 'sine', o);
  note(ac, t, 0.22, 420, 130, 0.22 * vol, 0.004, 'triangle', o);
  whoosh(ac, t, 0.35, [[0, 3000], [0.35, 200]], 0.3 * vol, 0.005, { ...o, type: 'lowpass', q: 0.7 });
}

// A spray of little bells, all echo.
function sparkle(ac, t, freqs, gap, vol, o = {}) {
  freqs.forEach((f, i) => note(ac, t + i * gap, 0.5, f * (1 + (Math.random() - 0.5) * 0.012), f, vol, 0.008, 'sine',
    { wet: 0.9, p0: i % 2 ? 0.6 : -0.6, p1: i % 2 ? 0.2 : -0.2, ...o }));
}

export const TRANSITIONS = {
  // Sucked into a portal: air rushes up and spins, space bends, a thump as you
  // go through, then it all falls away behind you.
  portal(ac, t) {
    whoosh(ac, t, 0.85, [[0, 220], [0.75, 3600], [0.85, 4200]], 0.55, 0.72, { q: 2.2, swirl: [[5, 24], 380], wet: 0.4, p0: -0.7, p1: 0.5 });
    warp(ac, t, 0.9, [[0, 95], [0.72, 520], [0.9, 640]], 0.17, 0.68, { wobble: [4, 26], depth: 0.35, wet: 0.35 });
    warp(ac, t, 0.8, [[0, 190], [0.7, 1040], [0.8, 1100]], 0.06, 0.65, { type: 'triangle', wobble: [7, 34], depth: 0.25, wet: 0.5, p0: 0.6, p1: -0.6 });
    hit(ac, t + 0.74, 0.75, { wet: 0.5 });
    whoosh(ac, t + 0.74, 1.0, [[0, 3800], [1.0, 180]], 0.42, 0.04, { q: 1.1, swirl: [[20, 4], 240], wet: 0.6, p0: 0.5, p1: -0.5 });
    sparkle(ac, t + 0.78, [1568, 2093, 1319, 2637, 1760], 0.07, 0.05);
  },

  // Coming home: the same bend running backwards and settling down.
  portalBack(ac, t) {
    sparkle(ac, t, [2637, 2093, 1568, 1319], 0.06, 0.05);
    whoosh(ac, t, 1.25, [[0, 4200], [0.35, 1600], [1.25, 160]], 0.5, 0.12, { q: 2, swirl: [[24, 4], 330], wet: 0.45, p0: 0.7, p1: -0.4 });
    warp(ac, t, 1.2, [[0, 760], [1.2, 82]], 0.16, 0.18, { wobble: [26, 3], depth: 0.22, wet: 0.35, cut: [[0, 4000], [1.2, 320]] });
    hit(ac, t + 0.78, 0.5, { wet: 0.6 });
    [262, 392, 523].forEach(f => note(ac, t + 0.82, 0.9, f, f, 0.07, 0.12, 'triangle', { wet: 0.7 }));
  },

  // A gate waking up with its choices: a short swell of air and a wobbling hum.
  portalOpen(ac, t) {
    whoosh(ac, t, 0.6, [[0, 350], [0.28, 2400], [0.6, 700]], 0.3, 0.24, { q: 2.5, swirl: [[8, 18], 260], wet: 0.6, p0: -0.5, p1: 0.5 });
    warp(ac, t, 0.75, [[0, 147], [0.3, 220], [0.75, 208]], 0.09, 0.25, { wobble: [6, 14], depth: 0.1, wet: 0.5 });
    sparkle(ac, t + 0.16, [880, 1319, 1760], 0.07, 0.045);
  },

  // Time tearing: a crackling rip, two bends crossing, a clock racing
  // backwards, and the hole snapping shut.
  rift(ac, t) {
    // the rip: hiss chopped into crackles
    const src = hissSource(ac, t, 0.5), chop = ac.createGain(), band = ac.createBiquadFilter();
    band.type = 'highpass'; glide(band.frequency, t, [[0, 900], [0.5, 2800]]);
    chop.gain.value = 0.5; lfo(ac, t, 0.5, [31, 77], 0.5, chop.gain);
    src.connect(band).connect(chop).connect(voice(ac, t, 0.5, 0.4, 0.05, { wet: 0.5 }));
    warp(ac, t, 1.5, [[0, 900], [0.7, 130], [1.5, 620]], 0.13, 0.6, { wobble: [30, 6], depth: 0.2, wet: 0.5, p0: -0.8, p1: 0.8 });
    warp(ac, t, 1.5, [[0, 140], [0.7, 780], [1.5, 110]], 0.11, 0.8, { type: 'square', wobble: [5, 32], depth: 0.3, wet: 0.5, p0: 0.8, p1: -0.8, q: 12 });
    // ticks, faster and faster
    let at = 0.15, gap = 0.16;
    for (let i = 0; i < 13; i++) {
      note(ac, t + at, 0.05, 2400 - i * 70, 1400 - i * 40, 0.09, 0.002, 'square', { wet: 0.4, p0: i % 2 ? 0.5 : -0.5 });
      at += gap; gap = Math.max(0.04, gap * 0.85);
    }
    whoosh(ac, t + 0.45, 1.0, [[0, 250], [0.9, 4000], [1.0, 4500]], 0.45, 0.92, { q: 1.8, swirl: [[6, 30], 500], wet: 0.5 });
    hit(ac, t + 1.42, 0.9, { wet: 0.8 });
    whoosh(ac, t + 1.42, 0.7, [[0, 2600], [0.7, 150]], 0.3, 0.03, { wet: 0.7 });
  },

  // The fight starts: a rising rush, a huge hit, a snarling dark chord.
  boss(ac, t) {
    whoosh(ac, t, 0.68, [[0, 180], [0.68, 5000]], 0.55, 0.66, { q: 1.2, swirl: [[8, 36], 420], wet: 0.3 });
    warp(ac, t, 0.68, [[0, 110], [0.68, 440]], 0.12, 0.66, { wobble: [6, 30], depth: 0.2 });
    hit(ac, t + 0.66, 1.2, { wet: 0.8 });
    // two notes a half step apart, which grates
    for (const [f, v] of [[110, 0.17], [116.5, 0.13], [220, 0.09], [330, 0.05]]) {
      warp(ac, t + 0.68, 1.35, [[0, f], [1.35, f * 0.94]], v, 0.04, { wobble: [13, 7], depth: 0.025, cut: [[0, 3600], [0.3, 1500], [1.35, 260]], q: 5, wet: 0.45 });
    }
    hit(ac, t + 1.02, 0.55, { wet: 0.6 });
    hit(ac, t + 1.2, 0.85, { wet: 0.8 });
    whoosh(ac, t + 1.2, 0.9, [[0, 5200], [0.9, 300]], 0.22, 0.02, { type: 'highpass', q: 0.6, wet: 0.9 });
  },

  // A latch, a groaning hinge, air moving through.
  door(ac, t) {
    whoosh(ac, t, 0.07, [[0, 3200], [0.07, 1400]], 0.5, 0.004, { q: 3 });
    note(ac, t + 0.02, 0.14, 320, 140, 0.3, 0.004, 'triangle', { wet: 0.3 });
    warp(ac, t + 0.09, 0.45, [[0, 230], [0.2, 330], [0.45, 470]], 0.1, 0.18, { wobble: [23, 11], depth: 0.14, cut: [[0, 700], [0.45, 2000]], q: 14, wet: 0.35 });
    whoosh(ac, t + 0.15, 0.55, [[0, 300], [0.3, 1500], [0.55, 700]], 0.22, 0.3, { wet: 0.45, p0: -0.4, p1: 0.4 });
  },

  // The hinge swings back and the door booms shut.
  doorClose(ac, t) {
    warp(ac, t, 0.28, [[0, 450], [0.28, 240]], 0.09, 0.1, { wobble: [14, 26], depth: 0.12, cut: [[0, 1800], [0.28, 600]], q: 14 });
    whoosh(ac, t, 0.3, [[0, 1300], [0.3, 350]], 0.2, 0.22, {});
    hit(ac, t + 0.27, 0.6, { wet: 0.55 });
    whoosh(ac, t + 0.36, 0.06, [[0, 3400], [0.06, 2000]], 0.4, 0.004, { q: 4, wet: 0.25 });
  },

  // Off down the road: air sweeping past you and two footfalls.
  exit(ac, t) {
    whoosh(ac, t, 0.75, [[0, 260], [0.36, 2600], [0.75, 320]], 0.5, 0.36, { q: 1.6, wet: 0.35, p0: -0.9, p1: 0.9 });
    whoosh(ac, t + 0.05, 0.6, [[0, 700], [0.3, 4600], [0.6, 900]], 0.16, 0.3, { q: 3, p0: -0.7, p1: 0.7 });
    for (const at of [0.06, 0.27]) {
      note(ac, t + at, 0.12, 260, 90, 0.24, 0.004);
      whoosh(ac, t + at, 0.1, [[0, 1500], [0.1, 500]], 0.22, 0.004, { q: 1 });
    }
  },

  // Between eras (Japan to Beijing): just moving air. A soft rush sweeps from
  // one ear to the other and settles, with a light second layer on top.
  eraWhoosh(ac, t) {
    whoosh(ac, t, 1.0, [[0, 200], [0.4, 2200], [1.0, 260]], 0.5, 0.4, { q: 1.4, wet: 0.35, p0: -0.9, p1: 0.9 });
    whoosh(ac, t + 0.05, 0.8, [[0, 600], [0.35, 4200], [0.8, 700]], 0.18, 0.32, { q: 2.5, wet: 0.3, p0: -0.6, p1: 0.7 });
  },

  // A rift being drawn shut: air rushing in, no whine.
  riftpull(ac, t) {
    whoosh(ac, t, 1.1, [[0, 2600], [0.9, 300], [1.1, 200]], 0.4, 0.5, { q: 1.2, swirl: [[10, 3], 300], wet: 0.5, p0: -0.5, p1: 0.5 });
  },

  // The rift closing for good: a soft thump, a breath out, then a warm bell chord.
  seal(ac, t) {
    note(ac, t, 0.6, 150, 55, 0.4, 0.01, 'sine', { wet: 0.4 });
    whoosh(ac, t, 0.9, [[0, 3000], [0.9, 250]], 0.28, 0.03, { q: 1, wet: 0.7 });
    for (const [f, p] of [[392, -0.4], [494, 0.4], [587, -0.2], [784, 0.2]]) {
      note(ac, t + 0.15, 1.8, f, f, 0.05, 0.05, 'sine', { wet: 0.8, p0: p, p1: p });
    }
    sparkle(ac, t + 0.3, [1568, 2093, 2637], 0.12, 0.03);
  },

  // Arriving: a breath drawing in that opens into a warm, shimmering chord.
  arrive(ac, t) {
    whoosh(ac, t, 0.55, [[0, 250], [0.55, 3200]], 0.3, 0.52, { q: 2, swirl: [[5, 18], 300], wet: 0.6 });
    for (const [f, p] of [[262, -0.4], [330, 0.4], [392, -0.2], [523, 0.2]]) {
      warp(ac, t + 0.4, 1.1, [[0, f * 0.97], [0.18, f], [1.1, f]], 0.055, 0.12, { type: 'triangle', wobble: 5, depth: 0.008, wet: 0.8, p0: p, p1: p });
    }
    sparkle(ac, t + 0.52, [1046, 1319, 1568, 2093], 0.08, 0.04);
  }
};
export { rig, voice, lfo, note, hit, whoosh, warp, sparkle, hissSource, glide };
