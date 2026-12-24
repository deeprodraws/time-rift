// Chapter 2's own code: the painted ports. Sailing between them is in SailScene.js.
import { paintWorlds, buildWorld, tickWorld } from '../../core/worldkit.js';
import { WORLDS } from './worlds.js';

export function boot(scene) {
  paintWorlds(scene, WORLDS);
  // each port paints its own ground, so the shared scene only needs a speck to stand in for it
  if (!scene.textures.exists('ch2_ground')) scene.textures.createCanvas('ch2_ground', 8, 8);
}

export function enterArea(S, id) { S.c2 = WORLDS[id] ? buildWorld(S, WORLDS[id]) : null; }

export function update(S, time) { if (S.c2) tickWorld(S, S.c2, time); }
