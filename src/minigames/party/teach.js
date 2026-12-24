// Learning before testing, for chapters the player has not read yet.
//
// study: a few story pages before the round. A chapter's spec carries them:
//   teach: [{ h: 'heading', t: 'two or three plain sentences', facts: [['Name', 'what it is'], ...] }, ...]
// and a game can add a small picture to a page with  picture(S, i) -> texture key (up to 120 x 96).
//
// Deck: deals one player's facts so they are taught first. A new fact comes with hint = true (the
// game makes the right answer glow, and it earns points but does not count toward passing). It
// comes back soon without the hint, and a missed one comes back sooner, with the hint again.
import { W, H } from '../../config.js';
import { txt, button } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { plate } from './art.js';

const read = new Set();           // specs whose pages were read since the game was opened

export const mustStudy = spec => !!(spec.teach && spec.teach.length && !read.has(spec));

// Shows the pages over the lobby. P.pages.key(code) turns them; done() runs after the last one.
export function study(P, done) {
  const S = P.S, spec = P.spec, box = S.add.container(0, 0); P.card.add(box);
  let i = 0;
  const show = () => {
    box.removeAll(true);
    const pg = spec.teach[i], last = i === spec.teach.length - 1, pic = P.game.picture && P.game.picture(S, i), facts = pg.facts || [];
    box.add(S.add.rectangle(0, 0, W, H, 0x120a20, 0.6).setOrigin(0).setInteractive());
    box.add(S.add.image(240, 122, plate(S, 424, 204, 'paper')));
    box.add(txt(S, 240, 38, pg.h, { title: true, size: 14, color: '#7a3fc0', ox: 0.5, oy: 0.5 }).setStroke('#fff8e2', 4));
    const left = pic ? 172 : 48, wide = pic ? 272 : 384;
    if (pic) box.add(S.add.image(102, 106, pic));
    const story = P.text(left, 54, pg.t, 14, '#2a1828', { ox: 0, oy: 0, align: 'left' });
    box.add(P.fit(story, wide, facts.length ? 74 : 150, 14));
    let y = 54 + story.height + 8;
    facts.forEach(([name, line]) => {
      const n = P.text(left, y, name, 14, '#8a2a50', { ox: 0, oy: 0, align: 'left' }); box.add(n);
      const d = P.text(left + 8, y + 13, line, 12, '#2a1828', { ox: 0, oy: 0, align: 'left' }); box.add(P.fit(d, wide - 8, 26, 12));
      y = d.y + d.height + 4;
    });
    spec.teach.forEach((_, k) => box.add(S.add.circle(240 + (k - (spec.teach.length - 1) / 2) * 10, 214, 2.5, k === i ? 0x7a3fc0 : 0xc8b090)));
    if (i) box.add(button(S, 40, 236, 70, 18, 'Back', () => turn(-1), { size: 13 }));
    box.add(button(S, 170, 236, 140, 20, last ? 'SPACE: got it' : 'SPACE: next', () => turn(1), { fill: 0x1f6b3a, hover: 0x2f8f52, stroke: 0xffd75e, size: 15 }));
    box.add(button(S, W - 58, 6, 50, 14, 'Leave', () => P.leave(false), { size: 11 }));
  };
  const turn = d => {
    sfx.play('select');
    if (i + d >= spec.teach.length) { read.add(spec); P.pages = null; box.destroy(true); done(); return; }
    i = Math.max(0, i + d); show();
  };
  P.pages = { key(c) { if (c === 'Space' || c === 'Enter' || c === 'KeyE' || c === 'ArrowRight' || c === 'KeyD') turn(1); else if (c === 'ArrowLeft' || c === 'KeyA') turn(-1); else if (c === 'Escape') P.leave(false); } };
  show();
}

export class Deck {
  // rnd: P.rnd inside build, so every screen deals alike. size: how many facts one round teaches.
  constructor(items, rnd, size = 8) {
    const a = [...items];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    this.cards = a.slice(0, size).map(item => ({ item, hint: true, met: 0, due: 0 }));
    this.n = 0;
  }
  // The next { item, hint }. Facts that are due come first, then a new one, then whichever is nearest.
  next() {
    this.n++;
    const met = this.cards.filter(c => c.met && c !== this.now).sort((a, b) => a.due - b.due);
    const pick = met[0] && met[0].due <= this.n ? met[0] : this.cards.find(c => !c.met) || met[0] || this.now;
    pick.met++;
    return this.now = pick;
  }
  // Tell the deck how the last one went.
  answer(ok) {
    const c = this.now; if (!c) return;
    if (!ok) { c.hint = true; c.good = 0; c.due = this.n + 2; return; }
    c.good = c.hint ? 0 : (c.good || 0) + 1; c.hint = false; c.due = this.n + 3 + c.good * 3;
  }
}
