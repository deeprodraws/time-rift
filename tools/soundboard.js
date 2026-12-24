// Temporary: every Knowledge Arena sound beside the effect it goes with.
// Open /tools/soundboard.html on a local server. Not deployed (tools/ is ignored).
import ArchiveScene from '../src/arena/ArchiveScene.js';
import { hallSfx } from '../src/arena/hallsfx.js';
import { sfx } from '../src/core/sfx.js';

const wait = ms => new Promise(r => setTimeout(r, ms));
let a, warnUntil = 0;

async function table() {
  const g = window.timeRift;
  g.scene.getScenes(true).forEach(s => g.scene.stop(s.scene.key));
  if (!g.scene.getScene('Archive')) g.scene.add('Archive', ArchiveScene);
  g.scene.start('Archive', { cls: 'knight' });
  await wait(900);
  a = g.scene.getScene('Archive');
  a.mode = 'archive';
  a.humans = 2;
  a.begin();
}

const say = (type, more = {}) => a.hear([{ type, seat: 0, ...more }]);
const answer = (name, rarity) => { a.match.used.push({ id: name, name, rarity, seat: 0 }); say('accept', { name, rarity }); };

const BUTTONS = [
  ['Pillars rise', () => table()],
  ['New question', () => say('prompt')],
  ['Your turn', () => say('turn')],
  ['Answer', () => answer('Luther', 'common')],
  ['Uncommon answer', () => answer('Galileo', 'uncommon')],
  ['Deep answer', () => answer('Kepler', 'deep')],
  ['Already used', () => say('used')],
  ['Too vague', () => say('vague')],
  ['Last 5 seconds', () => { warnUntil = a.clock + 5200; a.live.tick = 6; }],
  ['Lose a life + pillar drops', () => { const p = a.match.players[0]; p.lives = Math.max(1, p.lives - 1); say('hurt', { lives: p.lives, why: 'wrong' }); }],
  ['Player falls', () => { a.match.players[1].lives = 0; say('out', { seat: 1 }); }],
  ['Win', () => { a.match.winner = 0; say('over'); }],
  ['Lose', () => hallSfx.play('lose')],
  ['Background loop on', () => hallSfx.ambience(true)],
  ['Background loop off', () => hallSfx.ambience(false)]
];

const bar = document.createElement('div');
bar.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;display:flex;flex-wrap:wrap;justify-content:center;gap:4px;padding:6px;background:#120e1c';
for (const [label, fn] of BUTTONS) {
  const b = document.createElement('button');
  b.textContent = label;
  b.style.cssText = 'font:14px sans-serif;padding:4px 8px;cursor:pointer';
  b.onclick = async () => {
    sfx.setMuted(false);
    if (label !== 'Background loop on') hallSfx.ambience(false);
    if (!a || !a.scene.isActive() || !a.live) await table();
    if (label !== 'Pillars rise') fn(); else await table();
    b.blur();
  };
  bar.appendChild(b);
}
document.body.appendChild(bar);

// Hold the match still, so it only does what a button asks.
setInterval(() => {
  const s = a && a.match;
  if (!s || s.phase === 'over') return;
  const warning = a.clock < warnUntil;
  s.phase = 'turn';
  {
    s.deadline = warning ? warnUntil : a.clock + 18000;
    s.turnStart = s.deadline - 20000;
    if (!warning && warnUntil) { warnUntil = 0; }
  }
}, 100);
