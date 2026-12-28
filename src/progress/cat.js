// The black cat who sleeps on top of the Codex. Her pictures are painted ahead of
// time by tools/paint-cat.mjs; this only plays them.
import { CAT, ENTRANCE } from './catframes.js';

const KEY = 'prog_cat', BEAT = 52;
let arrived = false;                             // she makes her entrance once each time you play

// Puts the cat on the book with the top edge at y.
export function sleepingCat(scene, x, y) {
  const c = scene.add.container(x - CAT.ox, y - CAT.edge);
  let beat = null, gone = false;
  c.once('destroy', () => { gone = true; if (beat) beat.remove(); });

  const start = () => {
    if (gone || !scene.textures.exists(KEY)) return;
    const face = (e, r) => CAT.faces[`${e}${r}`];
    const tail = scene.add.image(0, 0, KEY, CAT.tails[0]).setOrigin(0), body = scene.add.image(0, 0, KEY, face(0, 0)).setOrigin(0);
    c.add([tail, body]);
    let n = 0;
    const rest = () => {
      n++;
      tail.setFrame(CAT.tails[n % CAT.tails.length]);
      const k = n % 150;                         // dozes, looks at you, dozes again
      const eyes = k < 60 ? 0 : k < 63 ? 0.5 : k < 90 ? 1 : k < 92 ? 0 : k < 118 ? 1 : 0.5;
      body.setFrame(face(eyes, k === 40 || k === 42 || k === 104 ? 1 : 0));
    };
    const settle = () => { tail.setVisible(true); body.setX(0).setFrame(face(0, 0)); beat = scene.time.addEvent({ delay: 130, loop: true, callback: rest }); };
    if (arrived) { settle(); return; }
    arrived = true;
    tail.setVisible(false);
    let i = 0, left = 0;
    const show = () => { const [f, beats, dx] = ENTRANCE[i]; body.setFrame(f).setX(dx); left = beats; };
    show();
    beat = scene.time.addEvent({ delay: BEAT, loop: true, callback: () => {
      if (--left > 0) return;
      if (++i < ENTRANCE.length) { show(); return; }
      beat.remove();
      settle();
    } });
  };
  // The first time, her pictures load while the book opens. If they do not, the page works without her.
  if (scene.textures.exists(KEY)) start();
  else {
    scene.load.once(`filecomplete-spritesheet-${KEY}`, start);
    scene.load.spritesheet(KEY, 'assets/progress/cat.png', { frameWidth: CAT.w, frameHeight: CAT.h });
    scene.load.start();
  }
  return c;
}
