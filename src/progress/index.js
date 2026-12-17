// Long-term progression: the Historical Codex, achievements and hidden
// discoveries. Everything the rest of the game needs is here.
//
//   initProgress()        once, in main.js
//   attachWorld(scene)    in WorldScene.create (Codex triggers, secrets)
//   attachHub(scene)      in HubScene.create (C opens the Codex)
//   openCodex(scene)      from any scene: the Memory Tree calls this one
//   litUnits()            unit numbers whose every chapter is sealed (tree lanterns)
//   openAchievements(scene)
//   progressHook(name, scene, info)   small reports from scenes (see hooks.js)
import { loadProgressData } from './data.js';
import { setProgressHandler } from './hooks.js';
import { handle } from './engine.js';
import { PD } from './data.js';
import { progress } from './store.js';
import { openCodex, openAchievements } from './ui.js';

export { attachWorld } from './world.js';
export { progressHook } from './hooks.js';
export { openCodex, openAchievements };

export function initProgress() {
  setProgressHandler(handle);
  loadProgressData().catch(e => console.warn('[progress] data did not load', e));
}

export function attachHub(S) {
  loadProgressData().then(() => {
    if (!S.sys.isActive() || S.__progressHub) return;
    S.__progressHub = true;
    const key = ev => { if ((ev.key === 'c' || ev.key === 'C') && !S.busy()) openCodex(S); };
    S.input.keyboard.on('keydown', key);
    S.events.once('shutdown', () => { S.input.keyboard.off('keydown', key); S.__progressHub = null; });
  }).catch(() => {});
}

// The Memory Tree lights one lantern for each unit the player has restored.
export function litUnits() {
  const sealed = progress().stats.sealed;
  const units = [...new Set(PD.shelf.map(c => c.unit))];
  return units.filter(n => PD.shelf.filter(c => c.unit === n).every(c => sealed[c.id]));
}
