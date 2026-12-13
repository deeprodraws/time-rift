// Small engine-free helpers (safe to use from the net/ and data/ layers).

export const rand = (min, max) => min + Math.random() * (max - min);
export const randInt = (min, max) => Math.floor(rand(min, max + 1));
export const pick = arr => arr[Math.floor(Math.random() * arr.length)];
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function truncate(str, max) {
  return str.length > max ? str.slice(0, max - 3) + '...' : str;
}

// Minimal event emitter so the session layer does not depend on Phaser.
export class Emitter {
  constructor() { this._l = {}; }
  on(evt, fn) { (this._l[evt] || (this._l[evt] = [])).push(fn); return this; }
  off(evt, fn) {
    const l = this._l[evt];
    if (l) this._l[evt] = l.filter(f => f !== fn);
    return this;
  }
  emit(evt, data) {
    const l = this._l[evt];
    if (l) l.slice().forEach(fn => fn(data));
  }
  removeAllListeners() { this._l = {}; }
}
