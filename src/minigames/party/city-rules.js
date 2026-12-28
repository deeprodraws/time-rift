// The rules of Save the City, without pictures, so a test can play a thousand winters (tools/shots/citysim.mjs).
//
// Nobody is the referee. Everything here follows from three things all computers share: the clock, the list of
// orders [time, kind], and the list of crates that arrived [time, kind]. So every screen works out the same city.
// The game's year has twelve parts. The seasons are the game's own; the book only says blockade, airlift and 1948-1949.
export const MONTH = 11.5, FIN = MONTH * 12, START = 62, LOAD = 27, KINDS = ['coal', 'food'];
export const FIRST = 3, EVERY = 9.2, AHEAD = 9, PLANES = Math.floor((FIN - 9 - FIRST) / EVERY) + 1;      // when planes come over the field, and how long before that they are loaded
const WINTER = [MONTH * 5, MONTH * 9];                                       // November to February
export const winter = t => t >= WINTER[0] && t < WINTER[1];
export const foggy = k => { const t = lands(k); return t >= MONTH * 4.6 && t < MONTH * 8; };
export const lands = k => FIRST + k * EVERY;
export const month = t => Math.max(0, Math.min(11, Math.floor(t / MONTH)));
export const burn = (kind, t) => (kind === 'food' ? 1.2 : winter(t) ? 3 : 0.87);

// What plane k carries: whatever was on the board when it was loaded far away.
export function cargo(k, orders) { let best = orders.find(o => o[0] <= 1) || null; for (const o of orders) if (o[0] <= lands(k) - AHEAD && (!best || best[0] > lands(k) - AHEAD || o[0] > best[0] || (o[0] === best[0] && o[1] > best[1]))) best = o; return best ? best[1] : 'food'; }

// How much coal and food the city has at time t. `came`: [time, kind], `worth`: what one crate adds.
export class City {
  constructor(worth, coal = START, food = START) { this.worth = worth; this.from = [coal, food]; this.reset(); }
  reset() { this.t = 0; [this.coal, this.food] = this.from; this.low = START; this.out = null; this.used = 0; }
  to(t, came) {
    const list = came.slice().sort((a, b) => a[0] - b[0]);
    if (this.used > list.length || (list[this.used] && list[this.used][0] < this.t - 1e-3) || (this.used && this.sig !== String(list.slice(0, this.used)))) this.reset();      // a crate was told about late: work it all out again
    t = Math.min(t, FIN);
    while (this.t < t - 1e-6 && !this.out) {
      const next = list[this.used], h = Math.min(0.1, t - this.t, next ? Math.max(1e-4, next[0] - this.t) : 1);
      for (const k of KINDS) { this[k] = this[k] - burn(k, this.t) * h; if (this[k] <= 0) { this[k] = 0; this.out = k; } this.low = Math.min(this.low, this[k]); }
      this.t += h; while (list[this.used] && list[this.used][0] <= this.t + 1e-6) { const k = list[this.used][1]; this[k] = Math.min(100, this[k] + this.worth); this.used++; }
    }
    this.sig = String(list.slice(0, this.used)); return this;
  }
}
