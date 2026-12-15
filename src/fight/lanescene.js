// A painted, moving backdrop for the "lanes" learning game (src/minigames/learn.js).
//
// A spec with scene: '<theme>' gets the theme's sky, far hills and middle layer
// above three tracks of its own ground (or water), all sliding past at the
// game's speed, so the rider really rides. The learning part (the cards to
// catch or dodge) is untouched. sprite picks who rides: 'hero' (the player),
// or a fight sprite such as 'ff_rider', 'ff_ship', 'ff_spear', or 'canoe'.

import { canvasTex, paintSky, rng, num, sh, LINE } from './paint.js';
import { themeOf, paintGround, LAYER_H } from './themes.js';
import { paintFoes } from './sprites.js';
import { sheetFor, heroFrame } from '../core/heroanim.js';
import { heroKey, myTone } from '../core/skin.js';

export const SCENE_LANES = [130, 158, 186];
export const SCENE_LANE_H = 26;

function paintLaneTextures(S, id) {
  const th = themeOf(id), k = part => 'ln_' + id + '_' + part;
  if (S.textures.exists(k('ground'))) return k;
  canvasTex(S, k('sky'), 480, 60, (p, w, h) => paintSky(p, w, h, th.sky[0], th.sky[1], 8));
  canvasTex(S, k('far'), 480, LAYER_H, (p, w, h) => th.far(p, w, h, rng(3)));
  canvasTex(S, k('mid'), 480, LAYER_H, (p, w, h) => th.mid(p, w, h, rng(5)));
  canvasTex(S, k('ground'), 480, 30, (p, w, h) => {
    const g = th.ground;
    p.R(g.c, 0, 0, w, h);
    const r = rng(17);
    for (let i = 0; i < 120; i++) {
      const x = Math.floor(r() * w), y = 2 + Math.floor(r() * (h - 4));
      if (g.water) p.A('#e8f8ff', 0.28, x, y, 4 + Math.floor(r() * 6), 1);
      else p.R(r() < 0.5 ? sh(g.c, -0.4) : sh(g.c, 0.35), x, y, 2, 1);
    }
    p.R(g.top, 0, 0, w, 1);
    p.A('#120a18', 0.35, 0, h - 3, w, 3);
  });
  if (!S.textures.exists('ln_canoe')) canvasTex(S, 'ln_canoe', 34, 14, p => {
    p.R(LINE, 1, 8, 32, 5); p.R('#8a5a3a', 2, 9, 30, 3); p.R('#b07a4a', 2, 9, 30, 1); p.R('#5a3a22', 4, 11, 26, 1);
    p.R(LINE, 9, 4, 3, 5); p.R('#e8d8b0', 10, 5, 1, 3); p.R(LINE, 21, 4, 3, 5); p.R('#e8d8b0', 22, 5, 1, 3);
    p.R(LINE, 26, 1, 1, 9); p.R('#c8a870', 27, 2, 1, 7);
  });
  return k;
}

// Builds the backdrop into the game's layer. Returns { rider sprite maker, update }.
export function laneScene(E, L, R, top) {
  const { S, spec } = E;
  const id = spec.scene;
  const th = themeOf(id);
  const k = paintLaneTextures(S, id);
  paintFoes(S);
  const w = R - L, horizon = SCENE_LANES[0] - SCENE_LANE_H / 2 - 1;
  const skyH = horizon - top;
  const sky = E.add(S.add.tileSprite(L, top, w, skyH, k('sky')).setOrigin(0));
  const far = E.add(S.add.tileSprite(L, top, w, skyH, k('far')).setOrigin(0));
  far.tilePositionY = LAYER_H - skyH - 6;
  const mid = E.add(S.add.tileSprite(L, top, w, skyH, k('mid')).setOrigin(0));
  mid.tilePositionY = LAYER_H - skyH;
  E.add(S.add.rectangle(L, horizon - 2, w, 3, num(th.ground.top)).setOrigin(0));
  const strips = SCENE_LANES.map((ly, i) => {
    const t = E.add(S.add.tileSprite(L, ly - SCENE_LANE_H / 2, w, SCENE_LANE_H, k('ground')).setOrigin(0));
    t.setTint(i === 0 ? 0xc8c8d8 : i === 1 ? 0xe4e4ec : 0xffffff);   // nearer tracks are brighter
    E.add(S.add.rectangle(L, ly + SCENE_LANE_H / 2 - 1, w, 1, 0x120a18, 0.5).setOrigin(0));
    return t;
  });
  const vig = E.add(S.add.rectangle(L, top, w, SCENE_LANES[2] + SCENE_LANE_H / 2 - top).setOrigin(0).setStrokeStyle(2, 0x120a18, 0.8));
  vig.setFillStyle(0x000000, 0);

  // who rides
  const makeRider = () => {
    const want = spec.sprite || 'hero';
    let img;
    if (want === 'hero') {
      const me = E.S.cfg && E.S.cfg.players && E.S.cfg.players.find(p => p.id === E.S.cfg.localPlayerId);
      const cls = (me && me.cls) || 'knight';
      const mine = heroKey(S, cls, myTone());
      const sheet = sheetFor(S, mine);
      img = S.add.sprite(0, 12, sheet || mine, sheet ? heroFrame(0, 0) : undefined).setOrigin(0.5, 1);
      img.walkSheet = !!sheet;
    } else {
      const key = want === 'canoe' ? 'ln_canoe' : want;
      img = S.add.image(0, 12, S.textures.exists(key) ? key : 'ff_rider').setOrigin(0.5, 1);
      if (key.startsWith('ff_')) img.setFlipX(true);   // fight sprites face left; riders go right
    }
    return img;
  };

  let t = 0;
  const update = (dt, speed, rider) => {
    t += dt;
    const step = speed * dt / 1000;
    strips.forEach((s, i) => { s.tilePositionX += step * (0.85 + i * 0.1); });
    mid.tilePositionX += step * 0.35;
    far.tilePositionX += step * 0.12;
    sky.tilePositionX += step * 0.02;
    if (rider) {
      if (rider.walkSheet) rider.setFrame(heroFrame(0, t));
      else rider.y = 12 - (Math.floor(t / 140) % 2);
    }
  };
  return { makeRider, update, wake: th.ground.water };
}
