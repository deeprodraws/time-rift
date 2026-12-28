// Rift Slash, for one player. Shards of the past fly up out of the rift. Slice
// the ones that fit the call, leave the rest alone. Two in one stroke pays more.
// Uses the categories of a "lanes" chapter spec. Mouse, trackpad or number keys.
import { shardTex, slab } from './art.js';
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { W } from '../../config.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';

const NEED = 5, HEARTS = 3, COLS = ['#7a5cd8', '#3f8fc8', '#c8683f', '#4fa35a', '#c04f86'];
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const slash = {
  id: 'slash', solo: true, name: 'Rift Slash', line: 'Slice what fits, spare the rest',
  how: [['Mouse', 'Sweep across a shard to slice it'], ['1 2 3 4', 'Or press the number on the shard'], ['Combo', 'Two in one stroke pays more']],
  goal: { text: `slice ${NEED} right shards in each of 3 waves` },

  build(P) {
    const S = P.S;
    P.waves = mix(P.spec.cats, P.rnd).slice(0, P.spec.waves || 3);
    P.wave = -1; P.lives = HEARTS; P.shards = []; P.trail = []; P.hits = [];
    P.floor.add(S.add.image(240, 224, slab(S, P.land, 90, 18, '', 5)).setOrigin(0.5, 0));
    // the tear the shards fly out of
    P.glows = [0, 1, 2].map(i => { const g = S.add.image(240, 262, 'fx_glow').setTint([0x6a2ab0, 0xb070ff, 0xffe0ff][i]).setBlendMode('ADD').setScale([9, 7.4, 6][i], [1.9, 1.1, 0.35][i]); P.floor.addAt(g, 0); return g; });
    P.me.x = 240; P.me.y = 238;
    P.heartIcons = Array.from({ length: HEARTS }, (_, i) => { const h = S.add.image(27 + i * 11, 21, 'pt_heart'); P.hud.add(h); return h; });
    P.blade = S.add.graphics(); P.fx.add(P.blade);
    P.onMove = q => { const x = q.worldX, y = q.worldY; this.stroke(P, x, y); };
    S.input.on('pointermove', P.onMove);
    P.color = [0, 0xff9a8a, 0x9cff9a, 0x9cc4ff, 0xffe27a][['', 'knight', 'archer', 'mage', 'healer'].indexOf(P.me.cls)] || 0xffffff;
  },
  close(P) { if (P.onMove) P.S.input.off('pointermove', P.onMove); },

  next(P) {
    P.wave++; P.got = 0; P.rest = P.t + 1.7;
    if (P.wave >= P.waves.length) { P.done = true; return; }
    const c = P.waves[P.wave];
    P.yes = mix(c.items, P.rnd); P.no = mix(P.spec.cats.filter(q => q !== c).flatMap(q => q.items.map(i => ({ ...i, cat: q.name }))), P.rnd);
    P.yi = P.ni = 0; P.run = 0;
    P.shout('Wave ' + (P.wave + 1)); sfx.play('alert');
    P.ask('Slice only what fits', c.name, GOLD);
  },

  throwUp(P) {
    const S = P.S, good = P.run <= -2 || (P.run < 2 && P.rnd() < 0.55); P.run = good ? Math.max(1, P.run + 1) : Math.min(-1, P.run - 1);
    const it = good ? P.yes[P.yi++ % P.yes.length] : P.no[P.ni++ % P.no.length];
    if (P.shards.some(s => s.it.t === it.t)) return;
    const nums = [1, 2, 3, 4].filter(n => !P.shards.some(s => s.n === n)), n = nums[0]; if (!n) return;
    // keep it away from the others, so labels never cover each other
    const lanes = [84, 188, 292, 396].filter(x => !P.shards.some(s => Math.abs(s.x + s.vx * 1.2 - x) < 78 && s.t < 2.4)); if (!lanes.length) return;
    const x = lanes[Math.floor(P.rnd() * lanes.length)] + (P.rnd() - 0.5) * 14, id = Math.floor(P.rnd() * COLS.length), t = P.text(0, 1, it.t, 16, '#ffffff');
    P.fit(t, 98, 29, 16); t.setStroke('#1a1028', 3);
    const w = Math.ceil(t.width / 4) * 4 + 26, key = shardTex(S, w, COLS[id], id);
    const c = S.add.container(x, 262, [S.add.image(0, 0, key), t]);
    const b = P.text(-w / 2 + 4, -15, String(n), 12, GOLD); b.setStroke('#1a1028', 4); c.add(b);
    P.actors.add(c);
    const life = 3.7 - P.wave * 0.3, top = 88 + P.rnd() * 34, g = 8 * (262 - top) / (life * life);
    P.shards.push({ it, good, n, c, key, w, x, y: 262, vx: (240 - x) * 0.05, vy: -g * life / 2, g, t: 0, a: (P.rnd() - 0.5) * 7, col: parseInt(COLS[id].slice(1), 16) });
    sfx.play('talk');
  },

  step(P, dt) {
    if (P.wave < 0) this.next(P);
    if (P.done) return;
    if (P.got >= NEED && !P.clear) { P.clear = P.t + 1.1; P.shout('Clear!', GOOD); sfx.play('pickup'); for (const s of P.shards) { P.puff(s.x, s.y, s.col, 8, 80); s.c.destroy(); } P.shards = []; }
    if (P.clear) { if (P.t > P.clear) { P.clear = 0; this.next(P); } return; }
    if (P.t > (P.hold || 0)) P.ask('Slice only what fits', P.waves[P.wave].name, GOLD);
    if (P.t > P.rest) { if (P.shards.length < 3 + (P.wave > 1 ? 1 : 0)) this.throwUp(P); P.rest = P.t + (1.15 - P.wave * 0.12) * (0.8 + P.rnd() * 0.5); }
    P.bar.scaleX = clamp(P.got / NEED, 0.001, 1);
    P.passText.setText(`Wave ${P.wave + 1}/${P.waves.length}`);
    for (let i = P.shards.length - 1; i >= 0; i--) {
      const s = P.shards[i]; s.t += dt; s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      s.c.setPosition(s.x, s.y).setAngle(Math.sin(s.t * 1.5) * s.a); s.c.sy = 100 + i;
      if (s.y > 268 && s.vy > 0) { if (s.good) { P.me.streak = 0; P.float(clamp(s.x, 40, 440), 236, 'That one fit!', CREAM, 13); P.remember(s.it.why); } s.c.destroy(); P.shards.splice(i, 1); }
    }
  },

  stroke(P, x, y) {
    if (P.t < 0 || P.phase !== 'play') return;
    const last = P.trail[P.trail.length - 1];
    P.trail.push({ x, y, t: P.t }); if (P.trail.length > 14) P.trail.shift();
    P.me.dir = clamp(Math.round((Math.atan2(y - 220, x - 240) / Math.PI + 1) * 4) + 4, 4, 8) % 8;
    if (!last || P.t - last.t > 0.12) return;
    const len = Math.hypot(x - last.x, y - last.y), v = len / Math.max(0.008, P.t - last.t);
    if (v < 170) return;           // drifting over a shard to read it does not cut it
    for (const s of P.shards.slice()) for (let k = 0; k <= 1; k += 0.2) {
      const px = last.x + (x - last.x) * k, py = last.y + (y - last.y) * k;
      if (Math.abs(px - s.x) < s.w / 2 - 3 && Math.abs(py - s.y) < 15) { this.cut(P, s, Math.atan2(y - last.y, x - last.x)); break; }
    }
  },
  key(P, c) { const m = /^(?:Digit|Numpad)([1-4])$/.exec(c); if (!m) return false; const s = P.shards.find(q => q.n === +m[1]); if (s) this.cut(P, s, -0.5); return true; },
  act() {},

  cut(P, s, ang) {
    const i = P.shards.indexOf(s); if (i < 0 || P.phase !== 'play' || P.clear) return;
    P.shards.splice(i, 1);
    const S = P.S, me = P.me; sfx.play('crack');
    // two halves fly apart
    for (const d of [-1, 1]) {
      const h = S.add.image(s.x, s.y, s.key).setAngle(s.c.angle); h.setCrop(d < 0 ? 0 : h.width / 2, 0, h.width / 2, 40); P.fx.add(h);
      P.tween({ targets: h, x: s.x + d * 46, y: s.y + 96, angle: d * 70, alpha: 0, duration: 640, ease: 'Quad.easeIn' });
    }
    s.c.destroy();
    const line = S.add.rectangle(s.x, s.y, s.w + 60, 2, 0xffffff).setRotation(ang); P.fx.add(line); P.tween({ targets: line, scaleX: 1.4, scaleY: 0, duration: 200, onComplete: () => line.destroy() });
    me.dash = 0; me.z = 0; P.tween({ targets: me, z: 14, yoyo: true, duration: 110 });
    if (s.good) {
      P.got++; me.pts++; me.streak++;
      P.hits = P.hits.filter(t => P.t - t < 0.45); P.hits.push(P.t);
      const combo = P.hits.length > 1, got = 10 + Math.min(10, (me.streak - 1) * 2) + (combo ? 15 : 0); me.score += got;
      P.puff(s.x, s.y, s.col, 14, 110); P.puff(s.x, s.y, 0xffffff, 6, 80, 'pt_star', 0.5, 0);
      P.float(s.x, s.y - 8, '+' + got + (combo ? ' Combo!' : ''), GOLD, combo ? 18 : 15); sfx.play(combo ? 'pickup' : 'ok');
      P.ask('Yes!', s.it.why, GOOD); P.hold = P.t + 1.9;
    } else {
      me.streak = 0; P.lives--; P.shake(0.4); P.puff(s.x, s.y, 0xff5a4a, 18, 130, 'pt_puff', 0.6, 0); sfx.play('bad');
      const h = P.heartIcons[P.lives]; if (h) P.tween({ targets: h, scale: 0, duration: 250 });
      P.ask(`Not ${P.waves[P.wave].name}. That is ${s.it.cat}`, s.it.why, BAD); P.hold = P.t + 3.2; P.rest = Math.max(P.rest, P.t + 1.2); P.remember(s.it.why);
    }
  },

  mine(P, p) { p.x = 240; p.y = 238; p.vx = p.vy = 0; p.ix = p.iy = 0; p.mv = false; },
  bot() {},
  draw(P, dt) {
    P.glows.forEach((q, i) => q.setAlpha(0.7 + Math.sin(P.t * (3 + i)) * 0.2));
    if (Math.random() < dt * 14) P.puff(20 + Math.random() * 440, 262, 0xe0b0ff, 1, 50, 'pt_star', 1.1, -40);
    const g = P.blade; g.clear();
    P.trail = P.trail.filter(q => P.t - q.t < 0.16);
    for (let i = 1; i < P.trail.length; i++) { const a = P.trail[i - 1], b = P.trail[i], k = i / P.trail.length; g.lineStyle(1 + k * 5, P.color, 0.35 + k * 0.4); g.lineBetween(a.x, a.y, b.x, b.y); g.lineStyle(k * 2.4, 0xffffff, 0.9); g.lineBetween(a.x, a.y, b.x, b.y); }
    P.fx.bringToTop(g);
  },

  over(P) { return P.done || P.lives <= 0; },
  passed(P) { return !!P.done && P.lives > 0; },
  stars(P) { return P.lives; },
};
