// Turns a description of a place into a painted, lived-in area.
//
// A world is an object:
//   ground(S)   paints the map-sized ground picture and returns its key (painted once, then kept)
//   art, folk   extra pictures and people of its own, like PROPS and PEOPLE_AT_WORK in props.js
//   set         [picture, x, foot y, blocked tiles col0, row0, col1, row1, {flip, hide, zy, flat, fade}]
//   tiles       {map letter: picture}   draws a picture on every such tile (old trees, stalls, lamps, fences)
//   walls       [[col0, row0, col1, row1]]   tiles blocked by things painted on the ground
//   walks       {sprite, path, speed, beat, pause, hide}   people and animals going to and fro, in tiles
//   busy        [person, x, foot y, face left, hide]   someone at work on one spot
//   hens, smoke [[x, y, tint]], fires [[x, y, radius]], lamps [[x, y, options]]
//   spins, sways, under   things that turn, drift, or drift flat on the ground
//   after(S)    last changes to what the chapter itself put down
//   more        extra PROPS to paint, for pictures made from them
//   rise        raised ground with drops and stairs, see height.js (give the same list to land())
//   drop        ['picture@col']   things from the chapter data to leave out
//   front       [[picture, x, foot y, {flip, k}]]   close to the camera: drawn over everything, slides a little faster, clears when you are behind it
//   haze        [height, colour, strength]   far ground fades into the air at the top of the map
//   flakes      how many snowflakes drift past
//   behind(S)   others (animals to catch) that make a {fade: 1} thing see-through when they pass behind it
//   swap        {'picture@col': 'other picture'}   replaces a building set by the chapter data
// "hide" is a story flag (or !flag) that takes the thing away.

import { STRIDE } from './herd.js';
import { tex } from './paintkit.js';
import { PROPS, PEOPLE_AT_WORK } from './town.js';
import { paintPeople } from './people.js';
import { softKey, lamp } from './light.js';
import { hash } from './land.js';
import { blockRise } from './height.js';

const T = 16;

// drawn while the chapter loads, so walking in is quick
export function paintWorlds(scene, worlds) {
  for (const w of Object.values(worlds)) {
    const art = { ...PROPS, ...w.art }, folk = { ...PEOPLE_AT_WORK, ...w.folk }, want = new Set();
    Object.keys(w.art || {}).forEach(k => want.add(k));   // its own pictures, painted first, may stand in for older ones
    for (const s of [...(w.set || []), ...(w.busy || []), ...(w.front || [])]) want.add(s[0]);
    (w.more || []).forEach(k => want.add(k));
    const going = [...(w.walks || []).map(s => s.sprite), ...Object.values(w.sprites || {})]; going.forEach(k => want.add(k));
    for (const k of going) if (STRIDE[k]) for (const n in STRIDE[k]) tex(scene, k + n, ...STRIDE[k][n]);   // animals on the move
    for (const s of [...(w.spins || []), ...(w.sways || [])]) want.add(s.key);
    for (const k of [...Object.values(w.tiles || {}).flat(), ...Object.values(w.swap || {}), ...(w.hens ? ['k_hen'] : [])]) want.add(k);
    for (const k of want) {
      for (const n of [k, k + '_w']) if (art[n]) tex(scene, n, ...art[n]);
      if (folk[k]) paintPeople(scene, { [k]: folk[k] });
    }
  }
}

export function buildWorld(S, w) {
  const st = { flips: [], smoke: [], hides: [], fades: [], flakes: [], front: [], behind: w.behind, swap: w.swap || {}, at: 0 }, tw = [], twoStep = k => S.textures.exists(k + '_w');
  const ground = w.ground(S);
  S.shadows.addAt(S.add.image(0, 0, ground).setOrigin(0), 0);
  const top = S.topLayer.list[0];
  if (top && top.texture.key === S.groundKey + '_top') top.setVisible(false);   // tall parts of the old map
  S.groundKey = ground;   // so the Rift Anchor map shows this ground, not the old one
  const block = (a, b, c, d) => { for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) S.solid.add(x + ',' + y); };
  const hide = (flag, ...o) => { if (flag) st.hides.push([flag, o]); };
  const put = (key, x, y, o = {}) => { const i = S.add.image(x, y, key).setOrigin(0.5, 1).setFlipX(!!o.flip); if (o.zy) i.zy = o.zy; (o.flat ? S.shadows : S.layer).add(i); hide(o.hide, i); return i; };
  const tween = (o) => tw.push(S.tweens.add({ yoyo: true, repeat: -1, ease: 'Sine.easeInOut', ...o }));
  (w.walls || []).forEach(b => block(...b));
  if (w.rise) blockRise(w.rise, S.rows[0].length, S.rows.length, (x, y) => S.solid.add(x + ',' + y));
  for (const s of w.set || []) {
    const o = typeof s[s.length - 1] === 'object' ? s[s.length - 1] : {}, b = s.slice(3).filter(n => typeof n === 'number'), img = put(s[0], s[1], s[2], o);
    if (b.length) block(...b);
    if (o.fade) st.fades.push(img);
    if (twoStep(s[0])) st.flips.push({ img, key: s[0], ms: 420 + (s[1] % 7) * 20 });
  }
  if (w.tiles) S.rows.forEach((row, y) => [...row].forEach((ch, x) => {
    const k = w.tiles[ch]; if (!k) return;
    const key = Array.isArray(k) ? k[Math.floor(hash(x, y, 77) * k.length)] : k;
    put(key, x * T + 8, y * T + 16);
    if (key === 'k_lamp') lamp(S, x * T + 8, y * T - 17, { drop: 32 });
  }));
  for (const [key, x, y, left, flag] of w.busy || []) { const img = put(key, x, y, { flip: left, hide: flag }), sh = S.shadow(x, y); hide(flag, sh); st.flips.push({ img, key, ms: /wright|smith|mason|digger/.test(key) ? 340 : 700 + (x % 5) * 60 }); }
  for (const [x, y] of w.hens || []) { S.shadow(x, y, 'shadow_s'); st.flips.push({ img: put('k_hen', x, y), key: 'k_hen', ms: 500 + x % 300 }); }
  for (const def of w.walks || []) {
    const pts = def.path.map(([a, b]) => ({ x: a * T + 8, y: b * T + 14 })), img = put(def.sprite, pts[0].x, pts[0].y), sh = S.shadow(pts[0].x, pts[0].y, img.width < 24 ? 'shadow_s' : 'shadow');
    hide(def.hide, img, sh);
    S.walkers.push({ def, img, pts, x: pts[0].x, y: pts[0].y, to: 1, dir: 1, wait: 300 + (pts[0].x % 9) * 200, t: 0, up: false, sh });
  }
  for (const s of w.spins || []) { const i = put(s.key, s.x, s.y, { zy: s.zy }).setOrigin(0.5); tw.push(S.tweens.add({ targets: i, angle: 360, duration: s.ms, repeat: -1 })); }
  for (const s of w.sways || []) tween({ targets: put(s.key, s.x, s.y, s), ...s.to, duration: s.ms });
  for (const u of w.under || []) { const i = S.add.image(0, 0, u.make(S)).setOrigin(0); S.shadows.add(i); tween({ targets: i, ...u.to, duration: u.ms }); }
  for (const [x, y, tint] of w.smoke || []) for (let i = 0; i < 3; i++) { const img = S.add.image(x, y, softKey(S)).setTint(tint || 0xd8d0cc); S.topLayer.add(img); st.smoke.push({ img, x, y, ph: i / 3 }); }
  for (const [x, y, r] of w.fires || []) lamp(S, x, y, { r: r * 1.6, drop: 3, halo: r / 3 });
  for (const [x, y, o] of w.lamps || []) lamp(S, x, y, o);
  if (w.after) w.after(S);
  if (w.haze) {
    const [h, col, a] = w.haze, key = 'haze' + h + col;
    if (!S.textures.exists(key)) { const t = S.textures.createCanvas(key, 4, h), c = t.getContext(), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, 4, h); t.refresh(); }
    const i = S.add.image(0, 0, key).setOrigin(0).setDisplaySize(S.map.width, h).setAlpha(a); i.zy = 1e6; S.layer.add(i);
  }
  for (const [key, x, y, o = {}] of w.front || []) { const i = S.add.image(x, y, key).setOrigin(0.5, 1).setFlipX(!!o.flip).setScale(o.s || 1).setTint(o.tint || 0x8088a8); S.topLayer.addAt(i, 0); st.front.push({ i, x, y, k: o.k || 0.18 }); }
  if (w.flakes) for (let i = 0; i < w.flakes; i++) { const o = S.add.rectangle(0, 0, 1 + i % 2, 1 + i % 2, 0xffffff).setAlpha(0.6 + (i % 4) * 0.1); S.topLayer.add(o); st.flakes.push(o); }
  S.layer.once('destroy', () => tw.forEach(t => t.remove()));
  // an older save may stand where something is built now: step to the nearest open spot
  for (let r = 8; r < 160 && !S.free(S.px, S.py); r += 8) for (let a = 0; a < 16; a++) { const x = S.px + Math.cos(a * Math.PI / 8) * r, y = S.py + Math.sin(a * Math.PI / 8) * r; if (S.free(x, y)) { S.px = x; S.py = y; break; } }
  return st;
}

export function tickWorld(S, st, time) {
  if (time > st.at) {
    st.at = time + 300;
    for (const [flag, list] of st.hides) { const on = !S.ok(flag); list.forEach(o => o.setVisible(on)); }
  }
  for (const f of st.front) {
    const x = f.x + (f.x - S.camX - S.VW / 2) * f.k, i = f.i, y = f.y + Math.max(0, f.y - S.camY - S.VH) * f.k; i.setPosition(Math.round(x), Math.round(y));
    const hid = o => Math.abs(o.x - x) < i.displayWidth / 2 + 6 && o.y > y - i.displayHeight - 4 && o.y - 26 < y;
    const to = hid({ x: S.px, y: S.py }) || S.npcs.some(hid) ? 0.22 : 1; i.alpha += (to - i.alpha) * 0.12;
  }
  for (const i of st.fades) {
    const hid = o => o.y < i.y - 4 && o.y > i.y - i.height && Math.abs(o.x - i.x) < i.width / 2;
    const to = hid({ x: S.px, y: S.py }) || (st.behind && (st.behind(S) || []).some(hid)) ? 0.45 : 1;
    i.alpha += (to - i.alpha) * 0.15;
  }
  st.flakes.forEach((o, i) => { const v = 14 + (i % 5) * 4, x = i * 53.7 + Math.sin(time / 900 + i) * 7 + time * 0.004, y = i * 37.3 + time * v / 1000; o.setPosition(S.px - 170 + (((x - S.px) % 340) + 340) % 340, S.py - 100 + (((y - S.py) % 200) + 200) % 200); });   // falling snow, wrapped round the player
  for (const f of st.flips) f.img.setTexture(Math.floor(time / f.ms) % 2 ? f.key + '_w' : f.key);
  for (const s of st.smoke) { const t = (time / 3600 + s.ph) % 1; s.img.setPosition(s.x + t * 12, s.y - t * 30).setScale(0.07 + t * 0.15).setAlpha(0.6 * Math.sin(t * Math.PI)); }
}
