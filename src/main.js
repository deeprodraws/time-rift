import './core/textguard.js';
import { W, H } from './config.js';
import { calcZoom, installScaling } from './core/pixel.js';
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import BattleScene from './scenes/BattleScene.js';
import ArenaScene from './fight/arena.js';
import ResultsScene from './scenes/ResultsScene.js';
import CutsceneScene from './scenes/CutsceneScene.js';
import WorldScene from './scenes/WorldScene.js';
import InteriorScene from './scenes/InteriorScene.js';
import LobbyScene from './scenes/LobbyScene.js';
import HubScene, { Unit1Scene, Unit2Scene, Unit3Scene, Unit4Scene, Unit5Scene, Unit6Scene, Unit7Scene, Unit8Scene, Unit9Scene, Unit9bScene } from './scenes/HubScene.js';
import TavernScene from './scenes/TavernScene.js';
import Ch1WorldScene, { Ch1ArtScene } from './chapters/ch1/Ch1WorldScene.js';
import SailScene from './chapters/ch2/SailScene.js';
import C4FieldScene from './chapters/ch4/FieldScene.js';
import Ch3World, { Ch3Art } from './chapters/ch3/Ch3World.js';
import ArchiveScene from './arena/ArchiveScene.js';
import { music } from './core/music.js';
import { sfx } from './core/sfx.js';
import { installSoundscape } from './core/soundscape.js';
import { testOn, testAllowed, toggleTest } from './core/testmode.js';
import { rideTestButton } from './core/ridetest.js';

// A right click, a menu or switching window can swallow a key or button coming
// back up, and the hero then walks on by himself. So the menu is blocked, and
// whenever the game might have missed something it lets go of everything.
const held = new Map();   // code -> the keydown that is still waiting for its keyup
window.addEventListener('keydown', ev => held.set(ev.code, ev), true);
window.addEventListener('keyup', ev => held.delete(ev.code), true);

function installRelease(game) {
  const release = () => {
    // a real keyup for each held key, so minigames that track keys hear it too
    for (const { key, code, keyCode } of [...held.values()]) window.dispatchEvent(new KeyboardEvent('keyup', { key, code, keyCode }));
    held.clear();
    for (const s of game.scene.getScenes(false)) {
      if (s.input && s.input.keyboard) s.input.keyboard.resetKeys();
      if (s.target && 'x' in s.target) s.target = null;       // click-to-move in the arena
      if (s.hold) Object.assign(s.hold, { l: 0, r: 0 });     // on-screen arrows
    }
    if (game.input) for (const p of game.input.pointers) Object.assign(p, { isDown: false, primaryDown: false, buttons: 0 });
  };
  window.addEventListener('contextmenu', ev => { ev.preventDefault(); release(); });
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', release);
}
import { initProgress } from './progress/index.js';
import { installReport } from './core/report.js';

function start() {
  window.trLoad && window.trLoad(40, 'Starting...');
  initProgress();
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
    scene: [BootScene, MenuScene, LobbyScene, HubScene, TavernScene, CutsceneScene, WorldScene, BattleScene, ArenaScene, ResultsScene, Ch1WorldScene, Ch1ArtScene, SailScene, C4FieldScene, Ch3World, Ch3Art, InteriorScene, Unit1Scene, Unit2Scene, Unit3Scene, Unit4Scene, Unit5Scene, Unit6Scene, Unit7Scene, Unit8Scene, Unit9Scene, Unit9bScene, ArchiveScene]
  });
  installScaling(game);
  installRelease(game);
  installReport(game);
  installSoundscape(game);
  window.timeRift = game;   // handy in the dev console
}

// Sound. The game starts silent and the sound screen in index.html asks first,
// so a Chromebook with the volume up never blasts music on page load. The
// button last picked is focused, so Enter repeats it. While the screen is up,
// keys go to its buttons only, not to the game behind it.
const gate = document.getElementById('sound-gate');
const btn = document.getElementById('sound-btn');
const ICON_ON = '<svg viewBox="0 0 11 11" shape-rendering="crispEdges"><path fill="#e8e2ff" d="M1 4h2l3-3v9L3 7H1z"/><path fill="#ffd66b" d="M7 4h1v3H7zM9 2h1v7H9z"/></svg>';
const ICON_OFF = '<svg viewBox="0 0 11 11" shape-rendering="crispEdges"><path fill="#6d6796" d="M1 4h2l3-3v9L3 7H1z"/><path fill="#e0566b" d="M7 3h1v1h1V3h1v1H9v1h1v1H9v1h1v1H9V7H8v1H7V7h1V6H7V5h1V4H7z"/></svg>';
function showSound(m) {
  btn.innerHTML = m ? ICON_OFF : ICON_ON;
  btn.setAttribute('aria-label', m ? 'Turn sound on' : 'Turn sound off');
}
sfx.onChange(showSound);
showSound(true);
function choose(muted) {
  sfx.setMuted(muted);
  music.unlock();
  gate.classList.add('hidden');
  btn.blur();
}
document.getElementById('sound-on').addEventListener('click', () => choose(false));
document.getElementById('sound-off').addEventListener('click', () => choose(true));
document.getElementById(sfx.savedChoice() === 'on' ? 'sound-on' : 'sound-off').focus();
btn.addEventListener('click', ev => { sfx.toggleMute(); music.unlock(); btn.blur(); ev.stopPropagation(); });
btn.addEventListener('pointerdown', ev => ev.stopPropagation());
const gateOpen = () => !gate.classList.contains('hidden');
window.addEventListener('keydown', ev => {
  if (gateOpen()) ev.stopImmediatePropagation();   // capture phase: runs before the game sees it
}, true);

// Enter does what Space does inside minigames, boss arenas and battles, so
// every game can be played with either key. One fix here instead of in each
// game: Enter is swallowed and a Space press (and release) goes out in its place.
// Never while typing a name or room code, and never on the menus.
const GAME_SCENES = ['Arena', 'Battle'];
function inMinigame() {
  const g = window.timeRift;
  if (!g || gateOpen()) return false;
  if (window.__learn) return true;
  return g.scene.getScenes(true).some(s => GAME_SCENES.includes(s.sys.settings.key) || (s.mod && s.mod.busy && s.mod.busy()));
}
let enterSwap = false;
for (const type of ['keydown', 'keyup']) {
  window.addEventListener(type, ev => {
    if (ev.code !== 'Enter') return;
    if (type === 'keydown' && !inMinigame()) { enterSwap = false; return; }
    if (type === 'keydown') enterSwap = true;
    else if (!enterSwap) return;   // this Enter did not start as a swap
    else enterSwap = false;
    ev.stopImmediatePropagation();
    ev.preventDefault();
    window.dispatchEvent(new KeyboardEvent(type, { key: ' ', code: 'Space', keyCode: 32, which: 32, repeat: ev.repeat, bubbles: true, cancelable: true }));
  }, true);
}

// TEMPORARY test mode switch (see core/testmode.js). Remove before release.
if (testAllowed()) {
  const t = document.createElement('button');
  t.type = 'button';
  t.style.cssText = 'position:fixed;top:50px;left:8px;z-index:5;height:34px;border:2px solid;cursor:pointer;background:rgba(20,14,40,0.85);font:18px VT323,monospace;padding:0 10px';
  const show = () => { const on = testOn(); t.textContent = on ? 'TEST: ON' : 'TEST: OFF'; t.style.color = t.style.borderColor = on ? '#ffd66b' : '#6d6796'; };
  t.addEventListener('pointerdown', ev => ev.stopPropagation());
  t.addEventListener('click', () => { toggleTest(); show(); t.blur(); });
  show();
  document.body.appendChild(t);
  rideTestButton(gateOpen);
}

// Browsers only allow sound after a click or key press. M mutes everything.
window.addEventListener('pointerdown', () => { if (!gateOpen()) music.unlock(); });
// While a name or room code is being typed, M is just a letter.
// Is the player typing? An answer box on the page (even while it is switched off
// for the other player's turn), or a name or room code typed onto the game screen.
const typing = ev => !!ev?.target?.matches?.('input, textarea') || !!document.querySelector('input[type=text], textarea')
  || (() => {
    const g = window.timeRift;
    return !!g && g.scene.isActive('Lobby') && ['name', 'code'].includes(g.scene.getScene('Lobby').stage);
  })();
window.addEventListener('keydown', ev => {
  if (gateOpen()) return;
  music.unlock();
  if ((ev.key === 'm' || ev.key === 'M') && !typing(ev)) sfx.toggleMute();
});

// Wait briefly for the pixel fonts so the first text is not drawn in a fallback.
const fonts = document.fonts
  ? Promise.all([document.fonts.load('16px VT323'), document.fonts.load('8px "Press Start 2P"')])
  : Promise.resolve();
Promise.race([fonts, new Promise(r => setTimeout(r, 1200))]).then(start, start);
