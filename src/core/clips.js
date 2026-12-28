// The recorded sounds (made with ElevenMusic, in assets/sfx/game). A sound that
// has no file yet, or whose file is still loading, is played by its code version
// in foley.js, transitions.js or ambience.js instead. cliplist.js says which
// files there are. Nothing is fetched while the sound is off.

import { CLIPS } from './cliplist.js';

const IN = 0.1;           // a background loops from here, clear of the file's edge (its file runs on half a second further)
const STEADY = new Set(['ok', 'bad', 'heal', 'find', 'secret', 'honor', 'victory', 'defeat', 'joined', 'left', 'question', 'begin', 'down', 'revive', 'churchbell', 'gong']);
const SAME = { scroll: 'find', ok: 'find', error: 'bad', explode: 'boom', chirp: 'songbird' };   // two names, one recording
const got = {};           // name -> its sound, once loaded
const asked = {};

export function load(ac, name) {
  if (!(name in CLIPS)) return Promise.resolve(null);
  return asked[name] = asked[name] || fetch(`${new URL('../../assets/sfx/game/', import.meta.url)}${name}.mp3`)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then(b => ac.decodeAudioData(b))
    .then(b => (got[name] = b))
    .catch(() => null);
}

// Fetch the short ones one after another, so the first use is already the real sound.
let warmed = false;
export async function warm(ac, beds) {
  if (warmed) return;
  warmed = true;
  for (const n of Object.keys(CLIPS)) if (!beds[n] && n !== 'riftBed') await load(ac, n);
}

// Plays one. False if it cannot yet, so the caller plays the code version.
export function playClip(ac, name, vol = 1, rate) {
  name = SAME[name] || name;
  if (!(name in CLIPS)) return false;
  if (!got[name]) { load(ac, name); return false; }
  const n = ac.createBufferSource(), g = ac.createGain();
  n.buffer = got[name];
  if (rate) n.playbackRate.value = rate;
  else if (!STEADY.has(name)) n.playbackRate.value = 0.95 + Math.random() * 0.1;   // no two footsteps alike
  const long = Array.isArray(CLIPS[name]);
  g.gain.value = (long ? CLIPS[name][0] : CLIPS[name]) * vol;
  n.connect(g).connect(ac.destination);
  n.start();
  if (long) {   // a looping recording played once: a few seconds of it, then away
    g.gain.setValueAtTime(g.gain.value, ac.currentTime + 1.8);
    g.gain.linearRampToValueAtTime(0, ac.currentTime + 3);
    n.stop(ac.currentTime + 3.1);
  }
  return true;
}

// Steam that just keeps hissing: small pieces of the recording laid over each
// other in a ring, so it has no beginning or end to hear.
let hiss = null;
function steady(ac, from) {
  if (hiss) return hiss;
  const R = from.sampleRate, len = R * 6, size = Math.round(R * 0.5), hop = Math.round(R * 0.1), src = from.getChannelData(0);
  hiss = ac.createBuffer(1, len, R);
  const d = hiss.getChannelData(0);
  for (let at = 0; at < len; at += hop) {
    const s = Math.round(R * (0.15 + Math.random() * 0.8));
    for (let i = 0; i < size; i++) d[(at + i) % len] += src[s + i] * Math.sin(Math.PI * i / size) * 0.6;
  }
  return hiss;
}

// The same sound for as long as something is on screen: each one starts before
// the last has faded. Call what it returns to fade it out.
const OVERLAP = { siren: 0.5, tuning: 0.7 };
export function holdClip(ac, name, vol = 1) {
  let on = true, timer = 0, loop = null;
  const out = ac.createGain();
  out.gain.value = vol;
  out.connect(ac.destination);
  const next = async () => {
    if (!on) return;
    await load(ac, name);
    if (!on || !got[name]) return;
    const n = ac.createBufferSource(), g = ac.createGain(), loud = [].concat(CLIPS[name])[0];
    n.connect(g).connect(out);
    if (name === 'steam') {
      n.buffer = steady(ac, got[name]); n.loop = true; loop = n;
      g.gain.setValueAtTime(0, ac.currentTime);
      g.gain.linearRampToValueAtTime(loud, ac.currentTime + 0.25);
      n.start();
      return;
    }
    n.buffer = got[name];
    g.gain.value = loud;
    if (Array.isArray(CLIPS[name])) {   // a looping recording: no gaps
      n.loop = true; n.loopStart = IN; n.loopEnd = IN + CLIPS[name][1]; loop = n;
      g.gain.setValueAtTime(0, ac.currentTime);
      g.gain.linearRampToValueAtTime(loud, ac.currentTime + 0.15);
      n.start(0, IN);
      return;
    }
    n.start();
    timer = setTimeout(next, Math.max(0.5, n.buffer.duration - (OVERLAP[name] || 0.2)) * 1000);
  };
  next();
  return () => {
    if (!on) return;
    on = false; clearTimeout(timer);
    out.gain.setValueAtTime(vol, ac.currentTime);
    out.gain.linearRampToValueAtTime(0, ac.currentTime + 0.6);
    setTimeout(() => { if (loop) loop.stop(); out.disconnect(); }, 800);
  };
}

// A speaker's voice: the same small blip, higher or lower for each name.
export function playVoice(ac, who) {
  let h = 7;
  for (const c of who) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return playClip(ac, 'blip', 1, (0.75 + (h % 13) * 0.06) * (0.96 + Math.random() * 0.08));
}

// A looping background into B.out (see ambience.js). `B.nodes` collects what to stop later.
export function playBed(B, name) {
  if (!got[name]) return false;
  const [loud, secs] = CLIPS[name];
  const n = B.ac.createBufferSource(), g = B.ac.createGain();
  n.buffer = got[name];
  n.loop = true; n.loopStart = IN; n.loopEnd = IN + secs;
  g.gain.value = loud;
  n.connect(g).connect(B.out);
  n.start(0, IN + Math.random() * secs);
  B.nodes.push(n);
  return true;
}
export const hasClip = name => name in CLIPS;
