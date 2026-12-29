// The rift tearing open and the four heroes flying out, over any Blender world whose
// camera ends level with the rift at (240, 80) and the ground at y = 214 (tools/blender_cutscene/rift/town.py).
// `key` is the world's reel; c16_sparks holds the falling lights and is shared by every chapter.

import { hero, HERO_FRAMES, HERO_FOOT } from './heroes.js';
import { reel, beatOf } from './reel.js';

const T0 = 5, OUT = 17;      // beats: when the tear starts, and how long after it the heroes fly out
const names = ['knight', 'archer', 'mage', 'healer'], spots = [96, 168, 264, 336], facing = [1, 1, -1, -1], lands = [33, 31, 29, 35];

// tick(t): t is counted from the moment this world appears. tint: the light the heroes stand in.
export function riftOver(A, key, tint = 0xd4c0ec) {
  const back = reel(A, key);
  const shade = names.map((n, i) => A.add(A.scene.add.ellipse(spots[i] + 40, 217, 50, 9, 0x0c0420, 0.6).setVisible(false)));
  const heroes = names.map((n, i) => A.image(hero(A, n, facing[i], 0), spots[i] - 8, 214 - HERO_FOOT).setVisible(false));
  const sparks = reel(A, 'c16_sparks').setVisible(false);
  const cam = A.scene.cameras.main, hit = [0, 0, 0, 0];
  let shook = false;
  return {
    back,
    tick(t) {
      const b = beatOf(t) - T0, c = b - OUT;
      back.setVisible(true).show(beatOf(t));
      sparks.setVisible(c >= 0 && c < sparks.length).show(c);
      heroes.forEach((h, i) => {
        const a = b - lands[i];
        if (a < 0) return;
        h.setVisible(true); shade[i].setVisible(true);
        h.setTexture(hero(A, names[i], facing[i], (Math.floor(t / 110) + i * 2) % HERO_FRAMES)).setY(214 - HERO_FOOT + (a < 1 ? 4 : a < 2 ? 2 : 0));
        if (a < 1) h.setTintFill(0xfffaff); else if (a < 2) h.setTintFill(0xe8c0ff); else h.setTint(a < 5 ? 0xf0d8ff : tint);
        if (!hit[i]) { hit[i] = 1; cam.shake(140, 0.004); }
      });
      if (!shook && b >= 3) { shook = true; cam.flash(300, 200, 170, 255); cam.shake(650, 0.008); }
    }
  };
}
