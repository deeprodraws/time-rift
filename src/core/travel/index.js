// Getting around faster, in every open-world chapter:
//   dash     SHIFT or E (or a double tap): a short burst with a cooldown
//   roads    paths and paving are a little faster to walk on
//   rides    a horse, camel, rickshaw, bicycle or scooter to find; R gets on and off
//   anchors  standing stones you wake, then jump between (anchors.js)
// WorldScene owns one Travel and calls it from create, update and interact.
import { TILE } from '../tiles.js';
import { H } from '../../config.js';
import { floatText, burst } from '../ui.js';
import { sfx } from '../sfx.js';
import { heroFrame } from '../heroanim.js';
import { Anchors, openSpots } from './anchors.js';
import { jumpBetween, jumpToEra } from './jump.js';
import { markVisit, snapshot, canLeaveEra } from './eras.js';
import { roadsIn, rideIn, onTheClock, RIDE_INFO } from './where.js';
import { loadRide, rideReady, makeRide, turnRide, placeRide, rideShadow, dropRide, sit } from './rides.js';

const DASH_MS = 170, DASH_WAIT = 2000, DASH_SPEED = 3.4, ROAD = 1.2, RIDE_REACH = 24;

export class Travel {
  constructor(S, { rides = true } = {}) {
    this.S = S;
    this.anchors = new Anchors(S);
    this.layer = null;
    this.dashLeft = 0; this.readyAt = 0;
    this.dir = { x: 0, y: 1 };
    this.ride = null; this.riding = false;
    this.useRides = rides;
    const kb = S.input.keyboard, dash = () => this.dash();
    if (rides) kb.on('keydown-SHIFT', dash);                                  // chapter 3 gallops with SHIFT
    if (!/^ch5-/.test(S.cfg.chapter.id)) kb.on('keydown-E', dash);            // chapter 5 talks with E
    if (rides) kb.on('keydown-R', () => this.toggle());
    let tapAt = 0;
    S.input.on('pointerdown', p => {
      if (p.worldY < 16 || p.worldY > H - 15) return;
      const now = performance.now();
      if (now - tapAt < 280) { this.dash(p); tapAt = 0; } else tapAt = now;
    });
    this.bar = S.add.graphics().setDepth(59);
  }

  // Real time, so the dash also recharges while you talk, read or play a small game.
  get wait() { return Math.max(0, this.readyAt - performance.now()); }
  set wait(ms) { this.readyAt = performance.now() + ms; }

  get dashing() { return this.dashLeft > 0; }

  // ---------- once per area ----------

  // Just before another area opens.
  leave() { try { snapshot(this.S); } catch (err) { console.error('Era picture:', err); } }

  enter() {
    const S = this.S;
    this.layer = S.layer;
    this.ride = null; this.dashLeft = 0;
    this.roads = roadsIn(S);
    markVisit(S, !this.entered); this.entered = true;
    this.anchors.build();
    const trial = S.cfg.trial, kind = this.useRides ? rideIn(S) : null, had = this.riding || !!trial;
    if (trial && trial.wake && this.anchors.list.length) {   // the test menu's anchor visit: all awake, and you beside one
      this.anchors.wakeAll();
      trial.wake = false;
      const v = this.anchors.list[0];
      if (S.free(v.x, v.y + 14)) { S.px = v.x; S.py = v.y + 14; }
    }
    this.riding = false;
    this.kind = kind;
    if (!kind) return;
    const layer = S.layer;
    loadRide(S, kind, S.myCls).then(ok => {
      if (!ok || S.layer !== layer || !S.sys.isActive()) return;
      if (had && this.found(kind) && !onTheClock(S)) { this.ride = makeRide(S, layer, kind, S.myCls, S.px, S.py); this.mount(true); return; }
      const near = openSpots(S, 26).filter(t => t.d >= 3 && this.anchors.list.every(a => Math.hypot(a.x - t.x, a.y - t.y) > 34));
      const at = near.sort((a, b) => a.d - b.d)[0];
      if (at) this.park(at.x, at.y);
      else if (!this.found(kind)) this.learn(kind);     // no room to stand one: it can still be called
    });
  }

  found(kind) { return !!(this.S.state.rides && this.S.state.rides[kind]); }
  learn(kind) { this.S.state.rides = { ...this.S.state.rides, [kind]: 1 }; }

  park(x, y) {
    if (!this.ride) this.ride = makeRide(this.S, this.S.layer, this.kind, this.S.myCls, x, y);
    if (this.ride.sh) this.ride.sh.destroy();
    this.ride.x = x; this.ride.y = y;
    this.ride.sh = this.S.shadow(x, y).setScale(1.6, 1.1);
    placeRide(this.ride, Math.round(x), Math.round(y), false, 0);
  }

  // ---------- rides ----------

  nearRide() { return !!this.ride && !this.riding && this.S.near(this.ride, RIDE_REACH); }

  toggle() {
    const S = this.S;
    if (S.busy() || !this.kind || !rideReady(S, this.kind, S.myCls)) return;
    if (this.riding) { this.dismount(); return; }
    if (this.nearRide()) { this.mount(); return; }
    if (!this.found(this.kind)) return;
    if (onTheClock(S)) { this.no(); return; }
    // it comes to you
    if (!this.ride) this.ride = makeRide(S, S.layer, this.kind, S.myCls, S.px, S.py);
    burst(S, S.sx(S.px), S.sy(S.py - 8), 0xd8c8a8, 8, 22);
    this.mount();
  }

  mount(quiet) {
    const S = this.S, r = this.ride, kind = this.kind;
    if (!quiet && onTheClock(S)) { this.no(); return; }
    if (r.sh) { r.sh.destroy(); r.sh = null; }
    this.riding = true;
    turnRide(r, this.dir.x || 1, 0);      // side on, its best look, until you move
    if (!quiet) sfx.play(kind);   // foley.js has a sound for each ride
    if (!this.found(kind)) {
      this.learn(kind);
      const info = RIDE_INFO[kind];
      S.dialog.say([{ name: info.name, text: info.text }, { name: info.name, text: 'Press R to get on or off. In places like this one, it comes when you call.' }]);
      S.save();
    }
    this.draw(false, 0);
  }

  dismount() {
    const S = this.S;
    if (!this.riding) return;
    this.riding = false;
    sit(S.player, false); S.player.zy = undefined;
    if (S.through) sit(S.through, false);
    sfx.play('getOff');
    S.playerSh.setScale(1);
    S.player.setPosition(S.snap(S.px), S.snap(S.py));
    this.park(S.px, S.py - 1);
  }

  no() { floatText(this.S, this.S.sx(this.S.px), this.S.sy(this.S.py - 34), 'Not during this job!', '#ff9b8a'); }

  // ---------- moving ----------

  dash(pointer) {
    const S = this.S;
    if (this.wait > 0 || this.dashing || S.busy() || S.px == null) return;
    if (onTheClock(S)) { this.no(); return; }
    if (pointer) {
      const x = pointer.worldX / S.Z + S.camX - S.px, y = pointer.worldY / S.Z + S.camY - (S.py - 6), d = Math.hypot(x, y);
      if (d < 12) return;
      this.dir = { x: x / d, y: y / d };
    }
    this.dashLeft = DASH_MS; this.wait = DASH_WAIT; this.ghostAt = 0;
    S.state.told = { ...S.state.told, dash: 1 };
    sfx.play('zip');
  }

  onRoad() {
    const S = this.S, ty = Math.floor((S.py - 3) / TILE), row = S.rows[ty];
    if (!row || !this.roads) return false;
    // a person or item stands on the ground to its left
    for (let tx = Math.floor(S.px / TILE); tx >= 0; tx--) if (S.tiles.chars.has(row[tx])) return this.roads.includes(row[tx]);
    return false;
  }

  // Called with the direction asked for. Returns the direction and how much faster to go.
  steer(dx, dy, base, dt) {
    const S = this.S;
    if (this.layer !== S.layer) this.enter();
    const clock = onTheClock(S);
    if (clock && this.riding) this.dismount();
    if (dx || dy) { const d = Math.hypot(dx, dy); this.dir = { x: dx / d, y: dy / d }; }
    let k = this.riding ? Math.max(base, RIDE_INFO[this.kind].speed) : base;
    this.road = !clock && this.onRoad();
    if (this.road) k *= ROAD;
    if (this.dashing) {
      if (clock) this.dashLeft = 0;
      else { k = Math.max(k * 1.5, DASH_SPEED) * Math.min(1, this.dashLeft / dt); dx = this.dir.x; dy = this.dir.y; }   // the last frame counts only for its share
      this.dashLeft = Math.max(0, this.dashLeft - dt);
    }
    return { dx, dy, k };
  }

  // After the scene has drawn the hero for this frame.
  draw(moving, dt) {
    const S = this.S, r = this.ride;
    if (this.riding && r) {
      if (moving) turnRide(r, this.dir.x, this.dir.y);
      if (!S.sheet8) S.player.setFlipX(r.left);
      placeRide(r, S.snap(S.px), S.snap(S.py), moving, dt, S.player, S.sheet8);
      S.playerSh.setScale(rideShadow(r), 1.2);
      if (S.through) S.through.setCrop(0, 0, S.player.frame.width, 17);   // only head and shoulders show through a roof
      this.liftLoad();
    }
    if (this.dashing || this.ghostAt > 0) this.ghosts(dt);
    else if (moving && this.road) this.dust(dt);
  }

  // Goods carried overhead ride up with you.
  liftLoad() {
    if (!this.riding || !this.ride) return;
    const n = (/^ch(\d+)-/.exec(this.S.cfg.chapter.id) || [])[1], st = this.S['c' + n], img = st && st.carryImg;
    if (img && img.scene && img.visible) img.y = this.S.snap(this.S.py) - 30 - this.ride.lift + 4;
  }

  ghosts(dt) {
    const S = this.S;
    this.ghostAt = this.dashing ? (this.ghostAt || 0) - dt : 0;
    if (!this.dashing || this.ghostAt > 0) return;
    this.ghostAt = 34;
    const parts = this.riding ? [this.ride.base, S.player, this.ride.top] : [S.player];
    for (const p of parts) {
      const g = S.add.image(p.x, p.y, p.texture.key, p.frame.name).setOrigin(0.5, 1).setFlipX(p.flipX).setTintFill(0x5fd8ff).setAlpha(0.45);
      if (p === S.player && this.riding) sit(g, true);
      g.zy = g.sortY = S.py - 1;
      S.layer.add(g);
      S.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() });
    }
  }

  dust(dt) {
    const S = this.S;
    this.dustAt = (this.dustAt || 0) - dt;
    if (this.dustAt > 0) return;
    this.dustAt = 230;
    const d = S.add.ellipse(S.px - this.dir.x * 5 + (Math.random() * 4 - 2), S.py - 1, 4, 3, 0xe8dcc0, 0.4);
    S.shadows.add(d);
    S.tweens.add({ targets: d, scale: 2, alpha: 0, y: d.y - 3, duration: 380, onComplete: () => d.destroy() });
  }

  // ---------- every frame ----------

  // Also runs while someone is talking.
  always() {
    this.liftLoad();
    if (this.S.busy()) { this.drawBar(); this.anchors.notice(true); }
  }

  // Last thing in the frame: stones, the dash bar and the hint line.
  update(time, talkTo) {
    const S = this.S;
    this.anchors.update(time);
    this.anchors.notice(!!talkTo || this.nearRide());
    this.drawBar();
    if (talkTo) return;
    if (this.nearRide()) S.hint.setText(`SPACE: ride the ${RIDE_INFO[this.kind].name.toLowerCase()}`);
    else if (!S.state.told?.dash && S.state.told?.anchor) S.hint.setText((this.useRides ? 'SHIFT' : 'E') + ': dash     ' + S.hint.text);
  }

  drawBar() {
    const S = this.S;
    this.bar.clear();
    if (this.wait > 0 && !S.leaving && !S.overlay) {
      const x = Math.round(S.sx(S.px)) - 9, y = Math.round(S.sy(S.py)) + 3;
      this.bar.fillStyle(0x0d0a12, 0.7).fillRect(x - 1, y - 1, 20, 4).fillStyle(0x5fd8ff, 1).fillRect(x, y, Math.round(18 * (1 - this.wait / DASH_WAIT)), 2);
    }
  }

  // SPACE with nobody to talk to. True if it did something.
  interact() {
    if (this.nearRide()) { this.mount(); return true; }
    const at = this.anchors.here();
    if (!at) return false;
    if (this.anchors.awake().length < 2 && !canLeaveEra(this.S)) { this.anchors.sign.nudge(); sfx.play('talk'); return true; }
    if (onTheClock(this.S)) { this.no(); return true; }
    this.anchors.open(at, (era, to) => this.warp(at, to, era));
    return true;
  }

  // Everything that makes up the hero right now.
  parts() {
    const S = this.S, r = this.ride, st = S['c' + (/^ch(\d+)-/.exec(S.cfg.chapter.id) || [])[1]];
    return [S.player, S.playerSh, S.through, ...(this.riding && r ? [r.base, r.top] : []), S.horse, S.horseTop, S.carried, st && st.carryImg]
      .filter((p, i, a) => p && p.scene && a.indexOf(p) === i);
  }

  // Which player of the room you are, 0 to 3.
  seat() { const p = this.S.peers; return p ? Math.max(0, Object.keys(p.room.players).sort().indexOf(p.uid)) % 4 : 0; }

  // At an entrance, too, the second to fourth player each stand a step to the side.
  stepAside() {
    const S = this.S, seat = this.seat(), x = S.px, y = S.py;
    if (!seat) return;
    const at = [[16, 0], [0, 16], [0, -16], [-16, 0], [16, 16], [16, -16]].map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
      .filter(p => S.free(p.x, p.y) && !(S.area.exits || {})[S.tileAt(p.x, p.y)])[seat - 1];
    if (!at) return;
    S.px = at.x; S.py = at.y;
    S.player.setPosition(S.snap(S.px), S.snap(S.py)); S.playerSh.setPosition(S.snap(S.px), S.snap(S.py) - 1);
  }

  // Stand just in front of a stone, facing us. In a room everyone has a spot of their own,
  // so friends who jump to the same stone do not land on top of each other.
  standAt(to) {
    const S = this.S, mine = [[0, 14], [18, 8], [-18, 8], [0, 26]][this.seat()];
    const at = [mine, [0, 14], [14, 4], [-14, 4], [0, 0]].map(([x, y]) => ({ x: to.x + x, y: to.y + y })).find(p => S.free(p.x, p.y)) || to;
    S.px = at.x; S.py = at.y; S.dir8 = 2; this.dir = { x: 0, y: 1 };
    if (S.sheet8 && !this.riding) S.player.setTexture(S.sheet8, heroFrame(2, 0));
    S.player.setPosition(S.snap(S.px), S.snap(S.py));
    S.playerSh.setPosition(S.snap(S.px), S.snap(S.py) - 1);
    if (this.riding && this.ride) { turnRide(this.ride, 1, 0); this.draw(false, 0); }
  }

  // Jump to a stone here, or (era: an area id) to a place in another era.
  warp(from, to, era) {
    const S = this.S;
    if (S.leaving) return;                // already on the way to somewhere, or to the boss
    if (onTheClock(S)) { this.no(); return; }
    S.leaving = true;                     // nobody can talk to you or move you on the way
    this.bar.clear();
    S.hint.setText('');
    const trip = era ? jumpToEra(S, {
      parts: () => this.parts(), from, name: S.world.areas[era].name,
      arrive: () => {
        S.enterArea(era, to.a ? { x: to.x, y: to.y + 14 } : null, to.at || undefined);
        this.enter();                    // stones and rides stand there before anyone sees it
        if (to.a) this.standAt(to); else this.stepAside();
        S.moveCamera();
        return this.anchors.list.find(v => v.x === to.x && v.y === to.y) || null;
      }
    }) : jumpBetween(S, {
      parts: this.parts(), from, to,
      place: () => this.standAt(to),
      look: (x, y) => { const px = S.px, py = S.py; S.px = x; S.py = y; S.moveCamera(); S.px = px; S.py = py; }
    });
    trip.catch(err => console.error('Rift Anchor:', err)).then(() => {
      // The boss fight may have begun meanwhile (a friend walked into the rift): stay out of its way.
      if (!S.sys.isActive() || (S.peers && S.peers.going)) return;
      S.leaving = false;
      S.closedOverlayAt = 0;
      S.moveCamera();
      S.save();
    });
  }
}
