// The one thing the rest of the game imports from the progression system.
// Scenes call progressHook('name', scene, info) at a few moments (a right
// answer, a minigame won, a fight over). If progression is not loaded, or it
// throws, nothing happens: progress must never break the game.
let handler = null;

export function setProgressHandler(fn) { handler = fn; }

export function progressHook(name, scene, info) {
  if (!handler) return;
  try { handler(name, scene, info || {}); } catch (e) { console.warn('[progress]', name, e); }
}
