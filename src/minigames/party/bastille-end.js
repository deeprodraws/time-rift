// The breaking in, at the end of Storm the Bastille, drawn the way the boss fights are: 480x270 pictures, 10 a second.
//   ram     the crowd waits with the ram, then swings it: three blows, and the doors crack a little more each time
//   burst   the doors fly open and everybody runs in, you first
//   top     up on the tower with Paris below, and you in the middle (repeats)
// Pictures: tools/blender/bastille_storm.py and bastille_gate.py (models), then tools/pixel/bastille_storm_px.py (paint).
import { GOLD } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { heroFrame } from '../../core/heroanim.js';

const SHOTS = { ram: 32, burst: 42, top: 12 }, FPS = 10, HIT = 0.2, ROOF = HIT + 4.2;      // HIT: from the key to the moment the ram lands
export const HEAVES = 3, LENGTH = ROOF + 6.6;      // LENGTH: from the last blow to the results
const key = n => 'bastille_storm_' + n;
export const filmReady = S => Object.keys(SHOTS).every(n => S.textures.exists(key(n)) && S.textures.get(key(n)).has('f0'));
// the pictures are fetched while the cart is still far away, so nobody waits for them
export function loadFilm(S) {
  const cut = () => { for (const n in SHOTS) { const t = S.textures.exists(key(n)) && S.textures.get(key(n)); if (t && !t.has('f0')) for (let i = 0; i < SHOTS[n]; i++) t.add('f' + i, 0, (i % 8) * 480, Math.floor(i / 8) * 270, 480, 270); } };
  if (filmReady(S)) return; for (const n in SHOTS) if (!S.textures.exists(key(n))) S.load.image(key(n), `assets/minigames/bastille-${n}.png`); S.load.once('complete', cut); S.load.start();
}

export function openFilm(P) {
  const S = P.S, F = P.film = S.add.container(0, 0); P.view.addAt(F, P.view.getIndex(P.world) + 1); F.at = P.t; F.landed = 0;
  F.im = S.add.image(0, 0, key('ram'), 'f0').setOrigin(0, 0); F.shade = S.add.ellipse(0, 0, 46, 9, 0x2c1420, 0.5); F.hero = S.add.image(0, 0, P.me.img.texture.key, P.me.img.frame.name).setOrigin(0.5, 1).setScale(2).setTint(0xf4d0b8);
  F.flash = S.add.rectangle(240, 135, 480, 270, 0xffd9a0).setAlpha(0); F.black = S.add.rectangle(240, 135, 480, 270, 0x07060a); F.bars = [0, 253].map(y => S.add.rectangle(0, y, 480, 17, 0x07060a).setOrigin(0, 0).setVisible(false)); F.add([F.im, F.shade, F.hero, F.flash, F.black, ...F.bars]);
}
// may the next blow happen yet?
export const canHeave = P => P.film && P.t > P.film.at + 0.9 && P.heave < HEAVES && P.t > (P.heaveT || 0) + 0.85;
export function heaveFx() { sfx.play('whoosh'); }

// the ram lands
function land(P, F) {
  const n = ++F.landed; sfx.play('hit'); sfx.play('crack'); P.shake(0.25 + n * 0.15); if (F.txt) F.txt.destroy();
  F.txt = P.text(200, 96, ['Boom!', 'It is cracking!', 'We are in!'][n - 1], 22, GOLD); if (F.txt.setStroke) F.txt.setStroke('#120c18', 5); F.add(F.txt); F.txtT = P.t;
  if (n === HEAVES) { sfx.play('explode'); sfx.play('boom'); sfx.play('drum'); F.flash.setAlpha(0.7); P.shake(1); }
}

export function playFilm(P, dt) {
  const F = P.film, T = P.t, n = P.heave, u = T - (P.heaveT || F.at), h = P.home ? T - P.home : -1, i = Math.floor(u * FPS); let shot = 'ram', f;
  if (h >= ROOF) { shot = 'top'; f = Math.floor((h - ROOF) * 8) % 12; } else if (h >= HIT) { shot = 'burst'; f = Math.min(41, Math.floor((h - HIT) * FPS)); }
  else if (n && i < 6) f = (n - 1) * 12 + 6 + (n === HEAVES ? Math.min(1, i) : i); else f = Math.min(n, 2) * 12 + Math.floor(T * 8) % 6;
  const cutTo = shot !== F.shot; F.shot = shot; F.im.setTexture(key(shot), 'f' + f); if (F.landed < n && u >= HIT) land(P, F);
  for (const q of [P.bar, P.barBack, P.passText, P.me.chip, P.duck, P.tag]) if (q) q.setVisible(false); const wide = h >= HIT && h < ROOF; P.plank.setVisible(!wide); F.bars.forEach(b => b.setVisible(wide));
  if (shot === 'burst' && Math.random() < dt * 6) P.shake(0.1);
  if (cutTo && shot === 'top') { sfx.play('treasure'); P.said = ''; P.ask('July 14, 1789: the Bastille has fallen', 'It is the symbol of the revolution', GOLD); }
  if (h > ROOF + 0.7 && !F.word) { F.word = true; P.shout('The Bastille falls!', GOLD, 74); } if (h > ROOF + 3.2 && !F.fact) { F.fact = true; P.ask('Almost no prisoners were inside', 'But now all of France is rising', GOLD); }
  F.flash.setAlpha(Math.max(0, F.flash.alpha - dt * 2.2)); if (F.txt) { const k = (T - F.txtT) / 0.9; F.txt.setAlpha(clamp(2 - k * 2, 0, 1)); F.txt.y = 96 - Math.round(k * 10); }
  F.black.setAlpha(Math.max(clamp(1 - (T - F.at) / 0.4, 0, 1), h > 0 ? clamp(1 - Math.abs(h - ROOF) / 0.28, 0, 1) : 0));
  // you, twice as big so your pixels match the picture: beside the ram, then first through the doors, then up on the wall
  let x = 62, y = 252, d = 0, w = 0, a = 1; const r = h - HIT - 0.55;
  if (shot === 'burst' && r > 0) { const k = clamp(r / 2.5, 0, 1); x = 62 + 288 * k; y = 252 - 20 * k * k; w = r * 1000 * 1.3; a = clamp((1 - k) * 9, 0, 1); }
  else if (shot === 'top') { x = 278; y = TOPY; d = 2; }
  P.me.dir = d; F.hero.setFrame(heroFrame(d, w)).setPosition(Math.round(x), Math.round(y - (w || (shot === 'ram' && i < 3) ? 0 : Math.abs(Math.sin(T * 4)) * 2))).setAlpha(a); F.shade.setPosition(x + 8, y - 3).setAlpha(shot === 'top' ? 0 : a * 0.5);
}
const TOPY = 191;
