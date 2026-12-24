// Drawing a ride: the picture behind the rider, the rider in the saddle and the
// picture in front of him. Used for you and for the other players in a room.
import { horseFace, RIDER_LEGS } from '../../chapters/ch3/horse.js';
import { heroFrame } from '../heroanim.js';

const kinds = {};   // kind -> its module, once loaded
const broken = {};

// One picture of a ride, as its two textures.
function paintOne(S, R, kind, cls, face, f) {
  const d = R.draw(face, f, cls);
  for (const [buf, top] of [[d.base, false], [d.top, true]]) {
    const k = key(kind, cls, face, f, top);
    if (S.textures.exists(k)) continue;
    const t = S.textures.createCanvas(k, d.w, d.h);
    t.getContext().putImageData(new ImageData(buf, d.w, d.h), 0, 0);
    t.refresh();
  }
}

// Paint a ride a few milliseconds at a time, so the game never stops for it. The standing
// side view goes last: rideReady looks for it to know that everything else is there.
async function paint(S, R, kind, cls) {
  const jobs = R.dressed ? [['none', 'side', 0]] : [];   // standing empty: side on, no legs
  for (const face of ['down', 'up', 'side']) for (let f = R.frames - 1; f >= 0; f--) jobs.push([cls, face, f]);
  let from = performance.now();
  for (const [c, face, f] of jobs) {
    if (performance.now() - from > 3) { await new Promise(r => setTimeout(r, 12)); from = performance.now(); }
    paintOne(S, R, kind, c, face, f);
  }
  return true;
}

// Fetch a ride's art and paint its textures. Resolves false when it cannot be had.
const painting = {};
export function loadRide(S, kind, cls) {
  if (broken[kind]) return Promise.resolve(false);
  if (rideReady(S, kind, cls)) return Promise.resolve(true);
  const k = key(kind, cls, 'side', 0) + cls;
  return painting[k] = painting[k] || (kinds[kind] ? Promise.resolve() : import(`../rides/${kind}.js`).then(m => { kinds[kind] = m.default; }))
    .then(() => paint(S, kinds[kind], kind, cls))
    .catch(err => { broken[kind] = true; console.error('Ride:', kind, err); return false; })
    .finally(() => { delete painting[k]; });
}
export const rideReady = (S, kind, cls) => !!kinds[kind] && S.textures.exists(key(kind, cls, 'side', 0));

const key = (kind, cls, face, f, top) => `ride_${kind}${kinds[kind] && kinds[kind].dressed ? '_' + cls : ''}_${face}_${f}${top ? '_top' : ''}`;

export function makeRide(S, layer, kind, cls, x, y) {
  const r = { kind, cls, face: 'side', left: false, t: 0, lift: 0 };
  r.base = S.add.image(x, y, key(kind, cls, 'side', 0)).setOrigin(0.5, 1);
  r.top = S.add.image(x, y, key(kind, cls, 'side', 0, true)).setOrigin(0.5, 1);
  layer.add([r.base, r.top]);
  return r;
}

export function turnRide(r, dx, dy) {
  r.face = horseFace(dx, dy);
  if (Math.abs(dx) > 0.2) r.left = dx < 0;
}

// Put the ride at (x, y) and, if given, the rider on it.
export function placeRide(r, x, y, moving, dt, rider, sheet) {
  if (!rider) r.face = 'side';            // nobody on it: it stands side on
  const cls = rider ? r.cls : 'none';
  const R = kinds[r.kind], side = r.face === 'side', flip = side && r.left;
  r.t = moving ? r.t + dt : 0;
  const f = moving ? 1 + Math.floor(r.t / R.beat) % (R.frames - 1) : 0;
  r.base.setTexture(key(r.kind, cls, r.face, f)).setFlipX(flip).setPosition(x, y + 1);
  r.top.setTexture(key(r.kind, cls, r.face, f, true)).setFlipX(flip).setPosition(x, y + 1);
  r.base.zy = y - 0.4; r.top.zy = y + 0.4;
  r.lift = R.lift[r.face] + (moving ? R.bob(f) : 0);
  if (rider) {
    const dir = side ? (r.left ? 4 : 0) : r.face === 'up' ? 6 : 2;
    if (sheet) rider.setTexture(sheet, heroFrame(dir, 0)).setFlipX(false);
    rider.setPosition(x + R.seat[r.face] * (flip ? -1 : 1), y - r.lift);
    rider.zy = y;
    sit(rider, true);
  }
}
// The ride draws the rider's legs, so the ones in his own picture are cut off.
export function sit(img, on) {
  if (on) img.setCrop(0, 0, img.frame.width, img.frame.height - RIDER_LEGS); else img.setCrop();
}
export const rideShadow = r => kinds[r.kind].shadow[r.face];
export function dropRide(r) { if (r.base.scene) r.base.destroy(); if (r.top.scene) r.top.destroy(); }
