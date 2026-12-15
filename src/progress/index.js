// Long-term progression: the Historical Codex, achievements, cosmetics and
// hidden discoveries. Everything the rest of the game needs is here.
//
//   initProgress()        once, in main.js
//   attachWorld(scene)    in WorldScene.create (Codex triggers, secrets, cosmetics)
//   attachHub(scene)      in HubScene.create (cosmetics, title tag, C for the Codex)
//   openCodex(scene)      from any scene, e.g. the tavern's Codex corner
//   openAchievements(scene), openWardrobe(scene)
//   progressHook(name, scene, info)   small reports from scenes (see hooks.js)
import { loadProgressData } from './data.js';
import { setProgressHandler } from './hooks.js';
import { handle } from './engine.js';
import { Dresser } from './cosmetics.js';
import { openCodex, openAchievements, openWardrobe } from './ui.js';

export { attachWorld } from './world.js';
export { progressHook } from './hooks.js';
export { openCodex, openAchievements, openWardrobe };
export { myLook } from './cosmetics.js';

export function initProgress() {
  setProgressHandler(handle);
  loadProgressData().catch(e => console.warn('[progress] data did not load', e));
}

export function attachHub(S) {
  loadProgressData().then(() => {
    if (!S.sys.isActive() || S.__progressHub) return;
    const dresser = new Dresser(S, { titleTag: true });
    S.__progressHub = dresser;
    const post = (t, d) => { try { dresser.update(Math.min(d, 100)); } catch (e) { S.events.off('postupdate', post); console.warn('[progress] hub', e); } };
    const key = ev => { if ((ev.key === 'c' || ev.key === 'C') && !S.busy()) openCodex(S); };
    S.events.on('postupdate', post);
    S.input.keyboard.on('keydown', key);
    S.events.once('shutdown', () => { S.events.off('postupdate', post); S.input.keyboard.off('keydown', key); dresser.destroy(); S.__progressHub = null; });
  }).catch(() => {});
}
