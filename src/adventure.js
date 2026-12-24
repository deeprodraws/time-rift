// Everything behind "Enter the Rift": the chapters, Rift Island, the tavern, the
// bosses and their art. The front page does not import this file. core/stages.js
// brings it in once the front page is up, so a quick dive never waits for it.

import MenuScene from './scenes/MenuScene.js';
import BattleScene from './scenes/BattleScene.js';
import ArenaScene from './fight/arena.js';
import ResultsScene from './scenes/ResultsScene.js';
import CutsceneScene from './scenes/CutsceneScene.js';
import WorldScene from './scenes/WorldScene.js';
import InteriorScene from './scenes/InteriorScene.js';
import LobbyScene from './scenes/LobbyScene.js';
import HubScene, { Unit1Scene, Unit2Scene, Unit3Scene, Unit4Scene, Unit5Scene, Unit6Scene, Unit7Scene, Unit8Scene, Unit9Scene, Unit9bScene } from './scenes/HubScene.js';
import TavernScene from './scenes/TavernScene.js';
import Ch1WorldScene, { Ch1ArtScene } from './chapters/ch1/Ch1WorldScene.js';
import SailScene from './chapters/ch2/SailScene.js';
import C4FieldScene from './chapters/ch4/FieldScene.js';
import Ch3World, { Ch3Art } from './chapters/ch3/Ch3World.js';
import { placeholderSteps } from './core/textures.js';
import { peopleSteps } from './core/people.js';
import { initProgress } from './progress/index.js';

// In drawing order: a later scene is drawn over an earlier one.
export const SCENES = [MenuScene, LobbyScene, HubScene, TavernScene, CutsceneScene, WorldScene, BattleScene, ArenaScene, ResultsScene, Ch1WorldScene, SailScene, C4FieldScene, Ch3World, InteriorScene, Unit1Scene, Unit2Scene, Unit3Scene, Unit4Scene, Unit5Scene, Unit6Scene, Unit7Scene, Unit8Scene, Unit9Scene, Unit9bScene];

// These paint their chapter's art once, as soon as they are added, and leave. They
// go before all other painting, which skips what is there.
export const PAINTERS = [Ch1ArtScene, Ch3Art];

export { initProgress };

// All the painting the adventure needs before it opens, a little per step, so it
// can go on behind a dive without making it stutter.
export function* paintSteps(scene, npcs) {
  if (npcs) yield* characterSteps(scene, npcs);   // before any painted art, which skips keys that exist
  yield* peopleSteps(scene);                      // first, so these win over the older 16x16 placeholders
  yield* placeholderSteps(scene);
}

// One picture holds every character, a row each, so hundreds cost one download.
// A row that is missing or cut off is skipped and the chapter paints its own.
function* characterSteps(scene, { w, h, keys }) {
  if (!scene.textures.exists('npcSheet')) return;
  const sheet = scene.textures.get('npcSheet').getSourceImage();
  for (const [row, key] of keys.entries()) {
    if ((row + 1) * h > sheet.height) return;
    ['', '_w', '_u', '_uw'].forEach((suffix, col) => {
      if (scene.textures.exists(key + suffix)) return;
      const t = scene.textures.createCanvas(key + suffix, w, h);
      t.getContext().drawImage(sheet, col * w, row * h, w, h, 0, 0, w, h);
      t.refresh();
    });
    yield;
  }
}
