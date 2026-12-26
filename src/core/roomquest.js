// A quest step that happens inside a building. Flags live on the paused
// chapter, so they save and are shared in a room of friends like any other step.
//
// quest: { if: [conds], done: flag, note, who: person index, intro: [lines],
//          choices: [a, b], things: [...], ask: { q, options, answer, wrong }, end: [lines] }
// thing: { flag, needs, art, name, look, answer: 0|1, right, wrong, person: index }
// A thing with no `answer` is just looked at (or heard). See core/indoor.js.
import { W, H } from '../config.js';
import { txt } from './ui.js';
import { sfx } from './sfx.js';
import { ART as A1 } from './indoor_early/g1.js';
import { ART as A2 } from './indoor_early/g2.js';
import { ART as A3 } from './indoor_early/g3.js';
import { ART as A4 } from './indoor_early/g4.js';
import { ART as A5 } from './indoor_early/g5.js';

const TILE = 16, REACH = 24;

// Small floor things, 14 by 12, drawn once.
const ART = {
  prayerbook: R => { R('#2a1418', 2, 2, 10, 9); R('#6a2430', 3, 2, 8, 7); R('#e8d8b0', 3, 9, 9, 1); R('#e8b84a', 6, 3, 2, 5); R('#e8b84a', 4, 4, 6, 2); },
  medbook: R => { R('#3a2418', 0, 3, 14, 8); R('#f4f1e8', 1, 2, 6, 8); R('#e4dcc8', 7, 2, 6, 8); R('#3a2418', 3, 3, 2, 2); R('#8c1c28', 3, 5, 2, 4); R('#5a4a3a', 8, 4, 4, 1); R('#5a4a3a', 8, 6, 4, 1); R('#5a4a3a', 8, 8, 3, 1); },
  silk: R => { for (const [y, a, b] of [[1, '#c83a50', '#f08a94'], [5, '#2f7a8c', '#7fc8d0'], [8, '#d8a02a', '#f4d878']]) { R(a, 1, y, 12, 3); R(b, 1, y, 12, 1); R('#f4f1e8', 12, y, 1, 3); } },
  pepper: R => { R('#e8d8b0', 2, 4, 9, 8); R('#c8b488', 9, 5, 2, 7); R('#f4ead0', 1, 3, 11, 2); R('#14100c', 3, 1, 7, 3); R('#14100c', 4, 0, 4, 1); R('#5a4a3a', 4, 1, 1, 1); R('#5a4a3a', 7, 2, 1, 1); R('#14100c', 5, 7, 2, 2); R('#14100c', 11, 10, 2, 2); R('#14100c', 13, 8, 1, 1); R('#14100c', 0, 10, 2, 2); },
  paper: R => { R('#2a2018', 2, 0, 10, 12); R('#f4f1e8', 3, 1, 8, 10); for (const y of [3, 5, 7]) R('#5a4a3a', 4, y, 6, 1); R('#8c1c28', 8, 9, 2, 2); },
  book: R => { R('#14181c', 2, 1, 10, 11); R('#3a6a5a', 3, 2, 8, 8); R('#e8d8b0', 3, 10, 9, 1); R('#e8b84a', 5, 4, 4, 1); },
  redbook: R => { R('#2a0c10', 3, 1, 8, 11); R('#d8242c', 4, 2, 6, 9); R('#f4d040', 6, 4, 2, 2); R('#f4d040', 5, 8, 4, 1); },
  loom: R => { R('#3a2418', 0, 0, 2, 12); R('#3a2418', 12, 0, 2, 12); R('#8a5a30', 0, 1, 14, 2); R('#8a5a30', 0, 8, 14, 2); for (let x = 3; x < 12; x += 2) R('#e8d8b0', x, 3, 1, 5); R('#4a6a9a', 2, 6, 10, 2); },
  coins: R => { for (const [x, y] of [[2, 7], [6, 5], [8, 8], [4, 9]]) { R('#6a4a18', x, y, 4, 3); R('#e8b84a', x, y, 4, 2); R('#fff3b8', x + 1, y, 1, 1); } },
  cartridge: R => { for (const x of [2, 6, 10]) { R('#4a3418', x, 2, 3, 9); R('#e8d8a8', x, 4, 3, 6); R('#8a8a94', x, 1, 3, 3); R('#fff8d8', x, 6, 1, 3); } },
  photo: R => { R('#6a4a28', 1, 1, 12, 10); R('#e8dcc0', 2, 2, 10, 8); R('#5a4a3a', 4, 4, 2, 2); R('#5a4a3a', 8, 4, 2, 2); R('#5a4a3a', 3, 6, 4, 4); R('#5a4a3a', 7, 6, 4, 4); },
  crate: R => { R('#2a1a0c', 1, 2, 12, 10); R('#a8743a', 2, 3, 10, 8); R('#6a4420', 2, 6, 10, 1); R('#6a4420', 4, 3, 1, 8); R('#6a4420', 9, 3, 1, 8); },
  bundle: R => { R('#3a2a1a', 1, 3, 12, 9); R('#d8c8a0', 2, 4, 10, 7); R('#8c1c28', 6, 4, 2, 7); R('#8c1c28', 2, 7, 10, 1); },
  sack: R => { R('#4a3018', 3, 3, 8, 9); R('#b08a58', 4, 4, 6, 7); R('#8a6a40', 5, 1, 4, 3); R('#f4f1e8', 5, 6, 4, 2); },
  boots: R => { for (const x of [2, 8]) { R('#14100c', x, 2, 4, 9); R('#5a3a24', x + 1, 3, 2, 7); R('#14100c', x, 9, 5, 3); R('#7a6a50', x, 8, 4, 2); } },
  key: R => { R('#6a4a18', 1, 3, 6, 6); R('#e8b84a', 2, 4, 4, 4); R('#2a2018', 3, 5, 2, 2); R('#e8b84a', 6, 5, 7, 2); R('#e8b84a', 10, 7, 1, 2); R('#e8b84a', 12, 7, 1, 3); },
  tin: R => { R('#2a2a34', 3, 2, 8, 10); R('#b8bcc8', 4, 3, 6, 8); R('#c83a30', 4, 5, 6, 4); R('#f4f1e8', 5, 6, 4, 2); },
  radio: R => { R('#24140c', 0, 2, 14, 10); R('#8a5a30', 1, 3, 12, 8); R('#2a2018', 2, 4, 6, 6); for (const x of [3, 5]) R('#a89878', x, 4, 1, 6); R('#f4d878', 9, 4, 3, 2); R('#2a2018', 9, 8, 1, 1); R('#2a2018', 11, 8, 1, 1); R('#8a8a94', 11, 0, 1, 2); },
  tool: R => { R('#6a4420', 2, 9, 2, 2); R('#8a5a30', 3, 7, 2, 2); R('#8a5a30', 5, 5, 2, 2); R('#8a5a30', 7, 3, 2, 2); R('#b8bcc8', 8, 1, 5, 3); R('#8a8a94', 11, 4, 2, 2); },
};
Object.assign(ART, A1, A2, A3, A4, A5);   // chapters 1 to 15

function texture(scene, art) {
  const key = 'thing_' + art;
  if (scene.textures.exists(key)) return key;
  const t = scene.textures.createCanvas(key, 14, 12), c = t.getContext();
  (ART[art] || ART.paper)((col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); });
  t.refresh();
  return key;
}

// Floor spots, best first, for things that do not say where they lie.
const SPOTS = [[3, 3], [9, 3], [3, 5], [9, 5], [3, 4], [9, 4], [5, 2], [8, 2], [2, 3], [10, 3], [2, 4], [10, 4], [4, 2], [7, 2], [4, 3], [8, 3]];

export class RoomQuest {
  // room: the InteriorScene. world: the paused chapter.
  constructor(room, world, def, flip) {
    this.scene = room; this.world = world; this.def = def;
    const width = room.rows[0].length;
    const real = ([x, y]) => [flip ? width - 1 - x : x, y];
    const free = ([x, y]) => '.a'.includes(room.rows[y][x]) && !room.solid.has(x + ',' + y);
    const spare = SPOTS.map(real).filter(free);
    this.things = def.things.map(d => {
      let x, y, img = null;
      if (d.person != null) ({ x, y } = room.people[d.person]);
      else {
        const [tx, ty] = d.at ? real(d.at) : spare.shift();
        x = tx * TILE + 8; y = ty * TILE + 14;
        img = room.add.image(x, y, texture(room, d.art)).setOrigin(0.5, 1);
        room.layer.add(img);
        room.solid.add(tx + ',' + ty);
      }
      const mark = txt(room, x, y - (img ? 24 : 40), '!', { ox: 0.5, color: '#ffd75e', title: true });
      room.layer.add(mark);
      return { d, x, y, img, mark };
    });
    this.choice = null;
    this.speaker = def.who != null && room.people[def.who] ? room.people[def.who].def.name : def.who;
    const k = room.input.keyboard;
    ['ONE', 'TWO', 'THREE'].forEach((n, i) => k.on('keydown-' + n, () => this.pick(i)));
    this.refresh();
  }

  get left() { return this.things.filter(t => !this.world.ok(t.d.flag)).length; }

  get active() { return this.world.ok(this.def.if) && !this.world.ok(this.def.done); }

  // Friends in the same room of the game may do things while you are here, so
  // what is on screen follows the shared flags every frame.
  refresh() {
    const on = this.active, done = this.world.ok(this.def.done);
    for (const t of this.things) {
      const settled = this.world.ok(t.d.flag);
      t.mark.setVisible(on && !settled);
      if (t.img && t.d.answer === 0) t.img.setAlpha(settled ? 0.3 : 1);   // taken away
    }
    // Buttons for something that has been settled meanwhile are put away.
    const c = this.choice;
    if (c && (!on || (c.thing && this.world.ok(c.thing.d.flag)))) {
      this.choice = null;
      c.root.destroy();
      if (on) this.say('That one is already dealt with.');
    }
    if (!done) this.told = false;   // also after "Start over"
    if (this.choice || this.scene.dialog.active) return;
    // A friend finished it while you were here: hear how it ends too.
    if (done && this.was && !this.told) { this.ending(); return; }
    if (!on) return;
    this.was = true;
    if (this.left) return;
    if (this.def.ask) this.question();
    else this.finish();
  }

  near(px, py) {
    if (!this.active) return null;
    const reach = t => (t.img ? REACH : 28);
    const open = this.things.filter(t => !this.world.ok(t.d.flag) && Math.hypot(t.x - px, t.y - py) < reach(t));
    return open.sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0] || null;
  }

  look(t) {
    const d = t.d, say = (name, text, then) => this.scene.dialog.say([{ name, text }], then);
    if (d.needs && !this.world.ok(d.needs)) { say(this.speaker, 'Not that one yet. Start from the beginning and take them in order.'); return; }
    const name = d.person != null ? this.scene.people[d.person].def.name : d.name;
    if (d.answer == null) say(name, d.look, () => { sfx.play('pickup'); this.world.apply({ set: [d.flag] }); });
    else say(name, d.look, () => { if (this.active && !this.world.ok(d.flag)) this.buttons(d.name, this.def.choices, i => this.judge(t, i), t); });
  }

  judge(t, i) {
    const d = t.d, ok = i === d.answer;
    if (ok) {
      sfx.play('pickup');
      this.world.apply({ set: [d.flag] });
    }
    this.scene.dialog.say([{ name: this.speaker, text: ok ? d.right : d.wrong }]);
  }

  question() {
    const a = this.def.ask;
    this.buttons(a.q, a.options, i => {
      if (i === a.answer) this.finish();
      else this.scene.dialog.say([{ name: this.speaker, text: a.wrong }]);
    });
  }

  // Two or three answers over the bottom of the room.
  buttons(title, labels, then, thing) {
    const s = this.scene, h = 26, top = H - 20 - labels.length * (h + 3) - 30;
    const root = s.add.container(0, 0).setDepth(200);
    root.add(s.add.rectangle(0, top, W, H - 17 - top, 0x000000, 0.92).setOrigin(0));
    root.add(txt(s, W / 2, top + 14, title, { ox: 0.5, oy: 0.5, color: '#ffd75e', wrap: W - 24, align: 'center', spacing: -3 }));
    labels.forEach((label, i) => {
      const y = top + 29 + i * (h + 3);
      const bg = s.add.rectangle(20, y, W - 40, h, 0x14102a).setOrigin(0).setStrokeStyle(1, 0x8a84b8);
      bg.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.pick(i));
      const t = txt(s, W / 2, y + h / 2, `${i + 1}  ${label}`, { ox: 0.5, oy: 0.5 });
      if (t.width > W - 48) t.setFontSize(12);
      root.add([bg, t]);
    });
    this.choice = { root, then, thing, n: labels.length, at: s.time.now };
  }

  pick(i) {
    const c = this.choice;
    if (!c || i >= c.n || this.scene.time.now - c.at < 350) return;
    this.choice = null;
    c.root.destroy();
    c.then(i);
  }

  finish() {
    this.world.apply({ set: [this.def.done], note: this.def.note });
    this.ending();
  }

  ending() {
    this.told = true;
    sfx.play('phase');
    this.scene.dialog.say(this.def.end.map(text => ({ name: this.speaker, text })));
  }

  say(text) { this.scene.dialog.say([{ name: this.speaker, text }]); }
}
