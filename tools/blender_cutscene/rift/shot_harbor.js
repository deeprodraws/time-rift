// Test version of chapter 16's rift shot with the harbour made in Blender too. Only record.mjs uses it; it is not in the game.
// One Blender picture sheet holds the lit harbour and the rift; the heroes are the game's own drawings.
function rift(A) {
  const R = window.RIFT, BEAT = 1000 / 12, T0 = 5;
  const sheet = (key, i) => A.add(A.scene.add.sprite(0, 0, 'blender_' + key, i).setOrigin(0).setScale(2));
  const back = sheet('harbor', 0);
  const names = ['knight', 'archer', 'mage', 'healer'], spots = [96, 168, 264, 336], facing = [1, 1, -1, -1], lands = [33, 31, 29, 35];
  const shade = names.map((n, i) => A.add(A.scene.add.ellipse(spots[i] + 40, 217, 50, 9, 0x0c0420, 0.6).setVisible(false)));
  const heroes = names.map((n, i) => A.image(hero(A, n, facing[i], 0), spots[i] - 8, 214 - HERO_FOOT).setVisible(false));
  const sparks = sheet('sparks', 0).setVisible(false);
  const cam = A.scene.cameras.main, hit = [0, 0, 0, 0];
  let shook = false;
  return {
    tick(t) {
      const f = Math.floor(t / BEAT), b = f - T0, H_ = R.harbor, c = b - R.sparks.first;
      back.setFrame(f < H_.n ? f : H_.intro + (f - H_.intro) % (H_.n - H_.intro));
      sparks.setVisible(c >= 0 && c < R.sparks.n); if (c >= 0 && c < R.sparks.n) sparks.setFrame(c);
      heroes.forEach((h, i) => {
        const a = b - lands[i];
        if (a < 0) return;
        h.setVisible(true); shade[i].setVisible(true);
        h.setTexture(hero(A, names[i], facing[i], (Math.floor(t / 110) + i * 2) % HERO_FRAMES)).setY(214 - HERO_FOOT + (a < 1 ? 4 : a < 2 ? 2 : 0));
        if (a < 1) h.setTintFill(0xfffaff); else if (a < 2) h.setTintFill(0xe8c0ff); else h.setTint(a < 5 ? 0xf0d8ff : 0xd4c0ec);      // then the dusk colour of the beach
        if (!hit[i]) { hit[i] = 1; cam.shake(140, 0.004); }
      });
      if (!shook && b >= 3) { shook = true; cam.flash(300, 200, 170, 255); cam.shake(650, 0.008); }
    }
  };
}
