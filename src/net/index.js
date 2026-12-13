// The networking seam. Scenes only ever talk to a Session, never to FightState,
// bots or (later) Firebase directly.
//
// Session interface
// -----------------
//   session.localPlayerId            id of the player on this device
//   session.isHost                   true if this browser runs the FightState
//   session.state                    latest fight state (plain JSON, read-only)
//   session.start()                  begin the fight
//   session.send(action)             this player did something (see FightState.js)
//   session.update(nowMs)            call once per frame
//   session.on(event, fn) / off      fight events (see FightState.js)
//   session.destroy()
//
// Config passed to createSession
// ------------------------------
//   { mode: 'local' | 'firebase',
//     chapter,                       loaded chapter JSON
//     players: [{ id, name, cls, isBot }],
//     localPlayerId,
//     room }                         firebase only: the Room from ./Room.js

import { LocalSession } from './LocalSession.js';
import { FirebaseSession } from './FirebaseSession.js';

export function createSession(cfg) {
  switch (cfg.mode) {
    case 'local':
      return new LocalSession(cfg);
    case 'firebase':
      return new FirebaseSession(cfg);
    default:
      throw new Error('Unknown session mode: ' + cfg.mode);
  }
}
