// Long-term progression: the Historical Codex, achievements and hidden
// discoveries. Everything the rest of the game needs is here.
//
//   initProgress()        once, in main.js
//   attachWorld(scene)    in WorldScene.create (Codex triggers, secrets)
//   attachHub(scene)      in HubScene.create (C opens the Codex)
//   openCodex(scene)      from any scene, e.g. the tavern's Codex corner
//   openAchievements(scene)
//   progressHook(name, scene, info)   small reports from scenes (see hooks.js)
import { loadProgressData } from './data.js';
import { setProgressHandler } from './hooks.js';
import { handle } from './engine.js';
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
