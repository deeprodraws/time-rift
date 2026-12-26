// The inside of one building: a small room with someone to talk to. It runs on
// top of the paused overworld, so nothing in the chapter changes while you visit.
import { W, H } from '../config.js';
import { txt } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { DialogBox } from '../core/dialog.js';
import { paintMap, tilesFor } from '../core/tiles.js';
import { dirOf, heroFrame, sheetFor } from '../core/heroanim.js';
import { fitCamera, snap } from '../core/pixel.js';
import { RoomQuest } from '../core/roomquest.js';
import { indoorQuest } from '../core/indoor.js';

const TILE = 16, Z = 2, SPEED = 70;

// 13 by 7. Numbers are where people stand. The door is in the bottom wall.
export const ROOM_PLANS = {
  home: ['#############', '#WVWHWSWAWVW#', '#B.J.....PL.#', '#B...aTa....#', '#K...aaa.1..#', '#J.C..C....K#', '######D######'],
  shop: ['#############', '#SSWSVSHSWSS#', '#K....1....J#', '#..NNNNNNN..#', '#J.......2.K#', '#KJ.......JJ#', '######D######'],
  hall: ['#############', '#HWAWHWHWAWH#', '#.I..aOa..I.#', '#....a1a....#', '#.I..aaa..I.#', '#..2.aaa....#', '######D######'],
  temple: ['#############', '#AWVWAAAWVWA#', '#.L..1.....L#', '#.I.aaaaa.I.#', '#...C.a.C...#', '#PI.C.a.C.IP#', '######D######'],
  school: ['#############', '#SWVWHWHWVWS#', '#K....1....J#', '#.T.C...T.C.#', '#.C...2...C.#', '#.T.C...T.C.#', '######D######'],
  workshop: ['#############', '#SWVWSWHWVWS#', '#JJ.....1.KK#', '#..TT.......#', '#..TT...NNN.#', '#K.......2.J#', '######D######'],
  guard: ['#############', '#HWVWHWHWVWH#', '#R.R..1..R.R#', '#...........#', '#B.B....TTK.#', '#B.B..CC.2K.#', '######D######'],
  store: ['#############', '#SSWVWSWVWSS#', '#KK.J..J..KK#', '#...........#', '#JJ..1..JJ..#', '#KK.......KK#', '######D######']
};

export default class InteriorScene extends Phaser.Scene {
  constructor() { super('Interior'); }

  init(data) {
    this.data_ = data;
    this.cfg = this.scene.get(data.from)?.cfg;   // so faces are found indoors too
  }

  create() {
    fitCamera(this);
    const { room, heroKey } = this.data_;
    this.room = room;
    this.heroKey = heroKey;
    this.leaving = false;
    const plan = ROOM_PLANS[room.room] || ROOM_PLANS.home;
    // Every other room is mirrored, so neighbours do not look alike.
    const flip = (room.at[0] + room.at[1]) % 2 === 1;
    const rows = plan.map(r => (flip ? [...r].reverse().join('') : r));
    const spots = {};
    this.rows = rows.map((r, ty) => r.replace(/[0-9]/g, (n, tx) => { spots[n] = [tx, ty]; return '.'; }));
    this.tiles = tilesFor(true);
    this.solid = new Set();
    paintMap(this, 'interior', this.rows, { indoor: true, style: room.style });

    this.add.rectangle(0, 0, W, H, 0x0d0a12).setOrigin(0);
    const mapW = rows[0].length * TILE, mapH = rows.length * TILE;
    const ox = Math.round((W - mapW * Z) / 2), oy = 18;
    this.ox = ox; this.oy = oy;
    this.layer = this.add.container(ox, oy).setScale(Z);
    this.layer.add(this.add.image(0, 0, 'interior').setOrigin(0));
    this.add.container(ox, oy).setScale(Z).setDepth(50).add(this.add.image(0, 0, 'interior_top').setOrigin(0));

    this.people = (room.people || []).slice(0, 2).map((def, i) => {
      const [tx, ty] = def.at ? [flip ? rows[0].length - 1 - def.at[0] : def.at[0], def.at[1]] : spots[i + 1] || (i ? [spots[1][0] + (flip ? 3 : -3), spots[1][1]] : spots[1]);
      const x = tx * TILE + 8, y = ty * TILE + 14;
      const sh = this.add.image(x, y - 1, 'shadow').setAlpha(0.6);
      const img = this.add.image(x, y, this.textures.exists(def.sprite) ? def.sprite : 'healer').setOrigin(0.5, 1);
      this.solid.add(tx + ',' + ty);
      this.layer.add([sh, img]);
      return { def, x, y, img };
    });

    const door = this.rows.length - 1, dx = this.rows[door].indexOf('D');
    this.px = dx * TILE + 8; this.py = door * TILE + 2;
    this.dir8 = 6; this.walkT = 0;
    this.sheet8 = sheetFor(this, heroKey);
    this.sh = this.add.image(this.px, this.py, 'shadow').setAlpha(0.6);
    this.player = this.add.image(this.px, this.py, this.sheet8 || heroKey, this.sheet8 ? heroFrame(6, 0) : undefined).setOrigin(0.5, 1);
    this.layer.add([this.sh, this.player]);

    this.add.rectangle(0, 0, W, 15, 0x000000, 0.6).setOrigin(0).setDepth(100);
    txt(this, W / 2, 2, room.name, { ox: 0.5, color: '#ffd75e' }).setDepth(101);
    this.add.rectangle(0, H - 17, W, 17, 0x000000, 0.6).setOrigin(0).setDepth(100);
    this.hint = txt(this, W / 2, H - 16, '', { ox: 0.5 }).setDepth(101);

    this.dialog = new DialogBox(this, { y: H - 92, h: 72, faceIn: true });
    const world = this.scene.get(this.data_.from);
    const quest = room.quest || (world.world && indoorQuest(world.world, world.state.area, room.name));
    this.quest = quest ? new RoomQuest(this, world, quest, flip) : null;
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.input.keyboard.on('keydown-SPACE', () => this.talk());
    this.input.keyboard.on('keydown-ENTER', () => this.talk());
    this.input.keyboard.on('keydown-ESC', () => this.leave());
    this.cameras.main.fadeIn(250, 0, 0, 0);
  }

  nearPerson() { return this.people.find(p => Math.hypot(p.x - this.px, p.y - this.py) < 26); }

  talk() {
    if (this.dialog.active || this.dialog.justClosed || this.leaving || this.quest?.choice) return;
    const thing = this.quest?.near(this.px, this.py);
    if (thing) { sfx.play('talk'); this.quest.look(thing); return; }
    const p = this.nearPerson();
    if (!p) return;
    sfx.play('talk');
    // Someone with a part in the quest says that while it is on.
    const q = this.quest?.active && this.quest.def;
    const lines = (q && (q.intro && p === this.people[q.who] ? q.intro : p.def.during)) || p.def.lines;
    this.dialog.say(lines.map(text => ({ name: p.def.name, text })));
  }

  free(x, y) {
    return [[x - 4, y - 6], [x + 4, y - 6], [x - 4, y - 1], [x + 4, y - 1]].every(([a, b]) => {
      const tx = Math.floor(a / TILE), ty = Math.floor(b / TILE);
      const ch = this.rows[ty]?.[tx];
      return ch !== undefined && !this.tiles.blocked(ch) && !this.solid.has(tx + ',' + ty);
    });
  }

  leave() {
    if (this.leaving) return;
    this.leaving = true;
    sfx.play('doorClose');
    this.cameras.main.fadeOut(220, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.resume(this.data_.from);
      this.scene.stop();
    });
  }

  update(time, delta) {
    const dt = Math.min(delta, 50);
    this.dialog.update(dt);
    if (this.leaving) return;
    this.quest?.refresh();
    const k = this.keys;
    let dx = 0, dy = 0;
    if (!this.dialog.active && !this.quest?.choice) {
      dx = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0);
      dy = (k.DOWN.isDown || k.S.isDown ? 1 : 0) - (k.UP.isDown || k.W.isDown ? 1 : 0);
      const p = this.input.activePointer;
      if (!dx && !dy && p.primaryDown && !this.dialog.justClosed) {
        const mx = (p.worldX - this.ox) / Z - this.px, my = (p.worldY - this.oy) / Z - (this.py - 6);
        if (Math.hypot(mx, my) > 5) { dx = Math.abs(mx) > 4 ? Math.sign(mx) : 0; dy = Math.abs(my) > 4 ? Math.sign(my) : 0; }
      }
    }
    const step = SPEED * dt / 1000 / (dx && dy ? 1.4 : 1);
    const nx = this.px + dx * step, ny = this.py + dy * step;
    if (dx && this.free(nx, this.py)) this.px = nx;
    if (dy && this.free(this.px, ny)) this.py = ny;
    const moving = !!(dx || dy);
    this.walkT = moving ? this.walkT + dt : 0;
    if (moving) this.dir8 = dirOf(dx, dy);
    const x = snap(this.px, Z), y = snap(this.py, Z);
    if (this.sheet8) this.player.setTexture(this.sheet8, heroFrame(this.dir8, this.walkT));
    else if (dx) this.player.setFlipX(dx < 0);
    this.player.setPosition(x, y);
    this.sh.setPosition(x, y - 1);
    // Draw order by feet.
    [...this.people, ...(this.quest?.things.filter(t => t.img) || [])].forEach(p => { this.layer.moveTo(p.img, this.layer.length - 1); if (p.y < this.py) this.layer.moveBelow(p.img, this.player); });

    const near = this.nearPerson();
    const thing = this.quest?.near(this.px, this.py);
    this.hint.setText(thing ? thing.img ? `SPACE: look at ${thing.d.name.replace(/^A /, 'a ')}` : `SPACE: talk to ${this.people[thing.d.person].def.name}` : near ? `SPACE: talk to ${near.def.name}` : this.quest?.active ? `Left to do here: ${this.quest.left}` : 'Walk out of the door to leave');
    if ((thing || near) && this.input.activePointer.primaryDown && !dx && !dy && !this.dialog.justClosed) this.talk();
    // Out through the door.
    if (dy > 0 && this.py > (this.rows.length - 1) * TILE + 8) this.leave();
  }
}
