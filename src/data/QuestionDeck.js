// Picks the next question with simple spaced repetition:
//  - a missed item comes back after 2-3 other questions (retry queue)
//  - a missed item's weight goes up, so it keeps showing up more often
//  - a correct answer lowers the weight again
// Engine-free, so bots and (later) remote clients can use the same class.

import { makeChoices } from './choices.js';

export class QuestionDeck {
  constructor(items) {
    this.entries = items.map((it, id) => ({ id, it, w: 1, last: -99 }));
    this.n = 0;
    this.retry = [];
  }

  // Returns { id, it } or null when everything is excluded.
  next(exclude = new Set()) {
    this.n++;
    let e = null;
    const ri = this.retry.findIndex(r => r.due <= this.n && !exclude.has(r.e.id));
    if (ri >= 0) {
      e = this.retry.splice(ri, 1)[0].e;
    } else {
      const open = this.entries.filter(x => !exclude.has(x.id));
      if (!open.length) return null;
      const gap = this.entries.length > 6 ? 3 : 0;
      let pool = open.filter(x => this.n - x.last > gap);
      if (!pool.length) pool = open;
      let roll = Math.random() * pool.reduce((s, x) => s + x.w, 0);
      e = pool[pool.length - 1];
      for (const x of pool) {
        roll -= x.w;
        if (roll <= 0) { e = x; break; }
      }
    }
    e.last = this.n;
    return e;
  }

  mark(id, correct) {
    const e = this.entries[id];
    if (!e) return;
    if (correct) {
      e.w = Math.max(0.5, e.w * 0.6);
    } else {
      e.w = Math.min(8, e.w * 2.5 + 1);
      if (!this.retry.some(r => r.e === e)) {
        this.retry.push({ e, due: this.n + 2 + Math.floor(Math.random() * 2) });
      }
    }
  }

  // { options, answer } for entry id: its right answer plus wrong ones that look
  // like it (its own `wrong` list, then the same `kind`, then a similar length).
  choices(id, keyFn, opts) {
    return makeChoices(this.entries[id].it, this.entries.map(x => x.it), keyFn, opts);
  }

  // Random other entries whose keyFn value differs from the target's (and from each other).
  distractors(id, count, keyFn) {
    const seen = new Set([keyFn(this.entries[id].it)]);
    const out = [];
    const others = this.entries.filter(e => e.id !== id).sort(() => Math.random() - 0.5);
    for (const e of others) {
      const k = keyFn(e.it);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(e);
      if (out.length >= count) break;
    }
    return out;
  }
}
