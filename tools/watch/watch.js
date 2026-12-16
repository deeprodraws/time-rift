// A page that plays the co-op boss fights (ch16, 17, 20, 22, 23, 27, 28, 29) by itself, for watching
// on a phone. Two heroes: YOU (a bot steering the real arena hero) and FRIEND
// (a second player, played by a bot that writes into a pretend room, the way a
// real player's computer writes into Firebase). Only for showing the fights, not
// part of the game. Build: node tools/watch/build.mjs
import BootScene from '../../src/scenes/BootScene.js';
import ArenaScene from '../../src/fight/arena.js';
import { calcZoom, installScaling, fitCamera } from '../../src/core/pixel.js';
import { W, H } from '../../src/config.js';
import { install, newFight, pick, FIGHTS } from './bots.js';

const cap = document.getElementById('cap');
install(ArenaScene, t => { if (cap.textContent !== t) cap.textContent = t; });

class Director extends Phaser.Scene {
  constructor() { super('Menu'); }
  create() {
    fitCamera(this);
    this.scene.start('Arena', newFight());
  }
}
const z = calcZoom();
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W * z,
  height: H * z,
  backgroundColor: '#0b0816',
  pixelArt: true,
  scale: { mode: Phaser.Scale.NONE },
  fps: { target: 60 },
  render: { antialias: false },
  banner: false,
  scene: [BootScene, Director, ArenaScene]
});
installScaling(game);
window.timeRift = game;

// A button per boss, so you can jump straight to any fight.
const picks = document.getElementById('picks');
FIGHTS.forEach((f, i) => {
  const b = document.createElement('button');
  b.textContent = 'Ch ' + f.id.slice(2) + ': ' + f.script.name.replace(/^The /, '');
  b.onclick = () => {
    pick(i);
    const a = game.scene.getScene('Arena');
    if (a && a.sys.isActive()) a.scene.start('Menu'); else game.scene.start('Menu');
  };
  picks.appendChild(b);
});
