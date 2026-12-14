import { W, H } from './config.js';
import { calcZoom, installScaling } from './core/pixel.js';
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import BattleScene from './scenes/BattleScene.js';
import ResultsScene from './scenes/ResultsScene.js';
import CutsceneScene from './scenes/CutsceneScene.js';
import WorldScene from './scenes/WorldScene.js';
import LobbyScene from './scenes/LobbyScene.js';
import Ch1WorldScene, { Ch1ArtScene } from './chapters/ch1/Ch1WorldScene.js';
import { music } from './core/music.js';
import { sfx } from './core/sfx.js';

function start() {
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
    render: { antialias: false, powerPreference: 'high-performance' },
    banner: false,
    scene: [BootScene, MenuScene, LobbyScene, CutsceneScene, WorldScene, BattleScene, ResultsScene, Ch1WorldScene, Ch1ArtScene]
  });
  installScaling(game);
  window.timeRift = game;   // handy in the dev console
}

// Browsers only allow sound after a click or key press. M mutes everything.
window.addEventListener('pointerdown', () => music.unlock());
window.addEventListener('keydown', ev => {
  music.unlock();
  if (ev.key === 'm' || ev.key === 'M') sfx.toggleMute();
});

// Wait briefly for the pixel fonts so the first text is not drawn in a fallback.
const fonts = document.fonts
  ? Promise.all([document.fonts.load('16px VT323'), document.fonts.load('8px "Press Start 2P"')])
  : Promise.resolve();
Promise.race([fonts, new Promise(r => setTimeout(r, 2500))]).then(start, start);
