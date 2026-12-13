// Connects to Firebase the first time multiplayer is used. Solo play never
// loads any of this. The SDK is vendored in /vendor/firebase so the only
// outside hosts the game talks to are Firebase's own (auth + database).

import { firebaseConfig } from './firebase-config.js';

let ready = null;

// Resolves to { api, db, uid }: the database module, the database, and this tab's player id.
export function connect() {
  if (!ready) {
    ready = (async () => {
      const [appMod, authMod, dbMod] = await Promise.all([
        import('../../vendor/firebase/firebase-app.js'),
        import('../../vendor/firebase/firebase-auth.js'),
        import('../../vendor/firebase/firebase-database.js')
      ]);
      const app = appMod.initializeApp(firebaseConfig);
      const auth = authMod.getAuth(app);
      // One anonymous identity per browser tab: it survives a reload, and two
      // tabs on the same computer count as two players.
      await authMod.setPersistence(auth, authMod.browserSessionPersistence);
      const cred = await authMod.signInAnonymously(auth);
      return { api: dbMod, db: dbMod.getDatabase(app), uid: cred.user.uid };
    })();
    ready.catch(() => { ready = null; });   // let the player retry after a network error
  }
  return ready;
}
