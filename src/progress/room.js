// A sealed room: a small hidden interior that opens when the player knows
// enough of the chapter (see "needs" in the chapter's progress file). It is
// drawn as one overlay on top of the world, so the chapter's own map, save and
// code are never touched. Walk with the usual keys, SPACE at a pedestal reads
// what lies there, walk out the bottom door (or press ESC) to leave.
import { W, H } from '../config.js';
import { txt } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { heroFrame, dirOf } from '../core/heroanim.js';
import { roomTex, pedestalTex, iconTex } from './art.js';
import { glowTexture, dyedSheet } from './cosmetics.js';
import * as E from './engine.js';
const worn = () => E.worn();

const SC = 1.5;                       // the room is drawn a little bigger than the world
const RW = 240, RH = 144;
const OX = Math.round((W - RW * SC) / 2), OY = Math.round((H - RH * SC) / 2) + 6;
const SPEED = 62;

export function openRoom(S, secret, first) {
  if (S.overlay) return;
  sfx.play('riftpull');
  S.cameras.main.flash(240, 180, 120, 255);
  const root = S.add.container(0, 0).setDepth(250);
  root.add(S.add.rectangle(0, 0, W, H, 0x07040c, 0.92).setOrigin(0).setInteractive());
  const room = S.add.container(OX, OY).setScale(SC);
  root.add(room);
  room.add(S.add.image(0, 0, roomTex(S)).setOrigin(0));

  // Torches flicker.
  const flames = [64, RW - 68].map(tx => S.add.image(tx + 2, 17, glowTexture(S, 'prog_torchglow', '#ffb050', 26, 22)).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.6));
  flames.forEach(f => room.add(f));

  // Pedestals with what the room holds.
  const things = S.add.container(0, 0);
  room.add(things);
  const items = (secret.items || []).slice(0, 3);
  const slots = items.length === 1 ? [RW / 2] : items.length === 2 ? [RW / 2 - 44, RW / 2 + 44] : [RW / 2 - 70, RW / 2, RW / 2 + 70];
  const peds = items.map((it, i) => {
    const x = slots[i], y = 70;
    things.add(S.add.image(x, y + 1, 'shadow').setAlpha(0.8));
    const base = S.add.image(x, y, pedestalTex(S)).setOrigin(0.5, 1);
    const icon = S.add.image(x, y - 14, iconTex(S, it.sprite)).setOrigin(0.5, 1);
    const halo = S.add.image(x, y - 18, glowTexture(S, 'prog_pedglow', '#c98aff', 22, 16)).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.5);
    things.add([halo, base, icon]);
    base.sortY = y; icon.sortY = y + 0.1; halo.sortY = y - 0.1;
    return { it, x, y, icon, halo, base };
  });

  // The hero.
  const pl = { x: RW / 2, y: RH - 14, dir: 6, walk: 0 };
  const sheet = S.sheet8;
  const sh = S.add.image(pl.x, pl.y, 'shadow');
  const hero = S.add.image(pl.x, pl.y, sheet || S.player.texture.key, sheet ? heroFrame(6, 0) : undefined).setOrigin(0.5, 1);
  things.add([sh, hero]);
  sh.sortY = -1;

  // Words along the top and bottom.
  root.add(txt(S, W / 2, OY - 9, secret.name, { title: true, size: 8, ox: 0.5, oy: 0.5, color: '#e0b8ff' }));
  const hint = txt(S, W / 2, OY + RH * SC + 6, '', { ox: 0.5, oy: 0.5, color: '#ffffff' });
  root.add(hint);

  S.overlay = root;
  root.isProgressRoom = true;
  if (secret.intro && first) S.dialog.say([{ name: secret.name, text: secret.intro }]);

  let near = null, t = 0, leaving = false;
  const leave = () => {
    if (leaving) return;
    leaving = true;
    S.events.off('update', tick);
    S.input.keyboard.off('keydown', onKey);
    sfx.play('riftpull');
    if (S.overlay === root) S.closeOverlay(); else root.destroy(true);
  };

  const read = p => {
    sfx.play('pickup');
    S.dialog.say([{ name: p.it.name, text: p.it.text }], () => {
      if (p.it.codex) E.unlockEntry(p.it.codex, S);
    });
  };

  const onKey = ev => {
    if (leaving || S.dialog.active || S.dialog.justClosed) return;
    if (ev.key === 'Escape') leave();
    else if ((ev.key === ' ' || ev.key === 'Enter') && near) read(near);
  };
  S.input.keyboard.on('keydown', onKey);
  root.on('destroy', () => { if (!leaving) { leaving = true; S.events.off('update', tick); S.input.keyboard.off('keydown', onKey); } });

  const tick = (time, delta) => {
    if (leaving) return;
    const dt = Math.min(delta, 100);
    t += dt;
    flames.forEach((f, i) => f.setAlpha(0.5 + 0.15 * Math.sin(t / 90 + i * 2) + 0.08 * Math.sin(t / 37 + i)));
    peds.forEach((p, i) => {
      const done = p.it.codex && E.hasEntry(p.it.codex);
      p.icon.y = p.y - 14 - 1 - Math.sin(t / 420 + i) * 1.2;
      p.halo.setAlpha(done ? 0.18 : 0.4 + 0.2 * Math.sin(t / 300 + i));
    });
    // Walk.
    const k = S.keys || {};
    const down = o => o && o.isDown;
    let dx = 0, dy = 0;
    if (!S.dialog.active) {
      if (down(k.A) || down(k.LEFT)) dx -= 1;
      if (down(k.D) || down(k.RIGHT)) dx += 1;
      if (down(k.W) || down(k.UP)) dy -= 1;
      if (down(k.S) || down(k.DOWN)) dy += 1;
    }
    if (dx || dy) {
      const n = Math.hypot(dx, dy);
      let nx = pl.x + dx / n * SPEED * dt / 1000, ny = pl.y + dy / n * SPEED * dt / 1000;
      nx = Math.max(16, Math.min(RW - 16, nx));
      ny = Math.max(58, Math.min(RH - 8, ny));
      // Bump around the pedestals.
      peds.forEach(p => { if (Math.abs(nx - p.x) < 9 && Math.abs(ny - p.y) < 5) { nx = pl.x; ny = pl.y; } });
      pl.x = nx; pl.y = ny;
      pl.dir = dirOf(dx, dy);
      pl.walk += dt;
    } else pl.walk = 0;
    if (pl.y >= RH - 9 && Math.abs(pl.x - RW / 2) < 12 && dy > 0) { leave(); return; }

    // The hero wears the same dye as in the world.
    let key = sheet;
    if (sheet && worn().dye) key = dyedSheet(S, sheet, worn().dye) || sheet;
    if (sheet) hero.setTexture(key, heroFrame(pl.dir, pl.walk));
    hero.setPosition(Math.round(pl.x), Math.round(pl.y));
    hero.sortY = pl.y;
    sh.setPosition(Math.round(pl.x), Math.round(pl.y) - 1);
    things.sort('sortY');

    near = null;
    let best = 22;
    peds.forEach(p => { const d = Math.hypot(p.x - pl.x, p.y + 6 - pl.y); if (d < best) { best = d; near = p; } });
    if (S.dialog.active) hint.setText('');
    else if (near) hint.setText(`SPACE: look at ${near.it.name.toLowerCase()}`);
    else hint.setText('Walk out the door at the bottom, or press ESC, to leave');
  };
  S.events.on('update', tick);
}
