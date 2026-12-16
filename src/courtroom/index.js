// One call opens a courtroom case from any scene, and the case returns to that
// scene when the player leaves. The Court scene adds itself the first time, so
// main.js needs no change.
//
//   import { openCourt } from '../../courtroom/index.js';
//   openCourt(this, 'ch12');                       // solo, or the room this scene is in
//   openCourt(this, 'ch12', { onDone: r => ... });  // r = { won, scale }

import CourtScene from './CourtScene.js';

export function openCourt(scene, caseId, opts = {}) {
  const sm = scene.scene;
  if (!sm.get('Court')) sm.add('Court', CourtScene, false);
  const cfg = scene.cfg || {};
  sm.start('Court', Object.assign({
    caseId,
    back: { key: sm.key, data: cfg },
    room: cfg.room
  }, opts));
}

export { CourtScene };
