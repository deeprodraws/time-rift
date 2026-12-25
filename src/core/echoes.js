// Echoes: lost memories you can choose to help. The calm answer to rift wisps.
//
// An echo floats in one spot and never comes after you. Walk up and press E (or
// SPACE, or click it) and it asks one review question about the place it is in.
//   right  it becomes the ghost of someone from that time, who says one line. The
//          team gets the same combo as from a wisp, and the echo is gone for good.
//   wrong  it tells you the answer and why. Nothing is lost, and the next try
//          asks a different question.
//   Esc    leaves at any time.
//
// A chapter's world.module turns them on with three calls: attachEchoes(S) in
// create, placeEchoes(S) in enterArea and updateEchoes(S, time) in update.
// The echoes are data, on each area of the chapter JSON:
//   "echoes": [{ "id": "baker", "at": [x, y], "sprite": "c17_echo_baker",
//                "name": "A Paris baker", "line": "What the ghost says.",
//                "questions": [
//                  { "term": "<a vocab term>", "wrong": ["", "", ""], "why": "One sentence." },
//                  { "cause": "<a causeEffect cause>", "why": "One sentence." }] }]
// An echo with an "asker" ("The baker") is one person from start to finish instead of
// a light: a faint figure who says the question's "lead", asks it, turns clear when you
// are right and says that question's own "said" (no "line" then). "ask" rewords a prompt.
// The right answers always come from the chapter's own vocab and causeEffect lists.

import { txt, burst, floatText } from './ui.js';
import { sfx } from './sfx.js';
import { hover } from './ghost.js';
import { makeChoices } from '../data/choices.js';
import { W } from '../config.js';

const TILE = 16, REACH = 24;
const FAR = 30;     // a person can be spoken to from a little further off
const COMBO = 12;   // the same as a wisp

const eidOf = (area, def) => `echo:${area}:${def.id}`;

// ---------- how it looks ----------

// A small drooping light with its eyes closed, drawn in a few hard steps.
function orbTexture(scene) {
  if (scene.textures.exists('echo_orb')) return;
  const rows = [
    '.......a.........',
    '......aa.........',
    '......aba........',
    '.....abba........',
    '.....abbba.......',
    '....abbccba......',
    '...abbccccbaa....',
    '..abbccddccbba...',
    '.abbccddddccbba..',
    '.abccddddddccba..',
    'abbccddddddccbba.',
    'abccdeddddedccba.',
    'abccdeeddeedccba.',
    'abbccddddddccbba.',
    '.abccdddddtccba..',
    '.abbcccddccctba..',
    '..abbbccccbbba...',
    '....abbbbbba.....',
    '......aaaa.......'];
  const col = { a: 'rgba(110,180,235,0.45)', b: 'rgba(140,205,245,0.7)', c: 'rgba(185,230,255,0.88)', d: 'rgba(236,250,255,0.96)', e: '#3f5f96', t: '#5fa8e8' };
  const t = scene.textures.createCanvas('echo_orb', 17, rows.length), c = t.getContext();
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (col[ch]) { c.fillStyle = col[ch]; c.fillRect(x, y, 1, 1); } }));
  t.refresh();
}

function addOrb(S, e) {
  e.glow = S.add.image(e.x, e.y - 12, 'glow').setTint(0x8fd8ff).setBlendMode('ADD');
  e.pool = S.add.image(e.x, e.y - 1, 'glow').setTint(0x7fc8ff).setBlendMode('ADD').setScale(0.8, 0.3);
  S.shadows.add([e.pool, e.glow]);
  e.orb = S.add.image(e.x, e.y - 6, 'echo_orb').setOrigin(0.5, 1).setInteractive({ useHandCursor: true }).on('pointerdown', () => help(S, e));
  // tiny lights that let go and sink, like tears
  e.tears = [0, 1, 2].map(() => S.add.rectangle(e.x, e.y, 1, 2, 0xbfeaff));
  S.layer.add([e.orb, ...e.tears]);
}

// A person who has almost been forgotten: faint, and flickering now and then.
function addFaint(S, e) {
  e.ghost = { x: e.x, y: e.y, img: S.add.image(e.x, e.y, e.def.sprite).setOrigin(0.5, 1) };
  e.ghost.img.setInteractive({ useHandCursor: true }).on('pointerdown', () => help(S, e));
  S.layer.add(e.ghost.img);
}

function flicker(g, time) {
  const dip = Math.sin(time / 310) * Math.sin(time / 1370) > 0.72 ? 0.15 : 0;
  g.img.setAlpha(0.74 + Math.sin(time / 900) * 0.06 - dip);
}

function drawOrb(e, time) {
  const slow = Math.sin(time / 900 + e.x), beat = (Math.sin(time / 1100) + 1) / 2;
  e.orb.setPosition(e.x, Math.round(e.y - 7 + slow * 2));
  e.orb.zy = e.y;
  e.glow.setScale(1.1 + beat * 0.3).setAlpha((0.35 + beat * 0.3) * e.orb.alpha);
  e.pool.setAlpha((0.4 + beat * 0.25) * e.orb.alpha);
  e.tears.forEach((m, i) => {
    const u = (time / 2600 + i / 3) % 1;
    m.setPosition(e.x - 5 + i * 5, e.y - 9 + u * 9).setAlpha(0.8 * (1 - u) * e.orb.alpha);
    m.zy = e.y + 0.1;
  });
}

function removeOrb(e) {
  [e.orb, e.glow, e.pool, ...e.tears].forEach(o => o.destroy());
  e.orb = null;
}

// ---------- the three calls a chapter makes ----------

export function attachEchoes(S) {
  S.echoes = [];
  S.echoHint = txt(S, 0, 0, 'Press E', { ox: 0.5, oy: 0.5, color: '#dff6ff' }).setDepth(99).setVisible(false).setBackgroundColor('#101828').setPadding(6, 1, 6, 2);
  const kb = S.input.keyboard;
  const press = () => { const e = nearEcho(S); if (e) help(S, e); };
  // Key objects fire before every "keydown-" listener, so near an echo no other use of the
  // same key gets a turn (the game is busy by then). false: typing in text boxes still works.
  ['E', 'SPACE', 'ENTER'].forEach(k => kb.addKey(k, false).on('down', press));
  kb.on('keydown-ESC', () => leave(S));
}

export function placeEchoes(S) {
  orbTexture(S);
  S.echoHint.setVisible(false);
  S.echoes = (S.area.echoes || []).map(def => ({ def, eid: eidOf(S.state.area, def), x: def.at[0] * TILE + 8, y: def.at[1] * TILE + 14 }))
    .filter(e => !S.state.taken[e.eid]);
  S.echoes.forEach(e => (e.def.asker ? addFaint(S, e) : addOrb(S, e)));
}

export function updateEchoes(S, time) {
  for (const e of S.echoes) {
    if (e.orb) drawOrb(e, time);
    if (e.ghost) { if (!e.solved) flicker(e.ghost, time); drawGhost(S, e); }
    if (!e.solved && S.state.taken[e.eid]) { e.solved = true; if (e.orb) fadeOrb(S, e); else fadeGhost(S, e); }   // a teammate helped this one
  }
  const e = S.busy() ? null : nearEcho(S);
  S.echoHint.setVisible(!!e);
  if (e) S.echoHint.setPosition(Math.round(S.sx(e.x)), Math.round(S.sy(e.y - (e.def.asker ? 48 : 38))));
}

const reach = e => (e.def.asker ? FAR : REACH);

// The echo you could help right now. People standing nearer come first.
function nearEcho(S) {
  if (S.npcs.some(n => S.near(n, REACH))) return null;
  return S.echoes.find(e => !e.solved && S.near(e, reach(e))) || null;
}

// ---------- asking ----------

function question(S, e) {
  const ch = S.chapter, tried = (S.state.echoTries || {})[e.eid] || 0;
  const list = e.def.questions.map(q => {
    const pool = q.cause ? ch.causeEffect : ch.vocab;
    const it = pool.find(o => (q.cause ? o.cause === q.cause : o.term === q.term));
    return it && { q, it, pool };
  }).filter(Boolean);
  if (!list.length) return null;
  const { q, it, pool } = list[tried % list.length];
  const key = q.cause ? o => o.effect : o => o.definition;
  const { options, answer } = makeChoices(q.wrong ? { ...it, wrong: q.wrong } : it, pool, key);
  const prompt = q.cause ? 'What did this lead to?  ' + it.cause : 'What is: ' + it.term + '?';
  return { title: `${e.def.asker || 'An echo'} asks`, lead: q.lead, said: q.said, prompt: q.ask || prompt, options, answer, term: q.term, why: q.why, soft: true };
}

function help(S, e) {
  if (e.solved || S.busy() || !S.near(e, reach(e))) return;
  const q = question(S, e);
  if (!q) return;
  sfx.play('talk');
  if (q.lead) S.dialog.say([{ name: e.def.name, text: q.lead }], () => ask(S, e, q));
  else ask(S, e, q);
}

function ask(S, e, q) {
  S.ask(q, ok => (ok ? solve(S, e, q) : explain(S, e, q)));
  S.quiz.echo = e;
  sameSize(S.quiz);
  const out = txt(S, W - 66, 32, '[Esc] Leave', { ox: 1, color: '#bfeaff' });
  out.setInteractive({ useHandCursor: true }).on('pointerdown', () => leave(S));
  S.quiz.root.add(out);
}

// Long answers take two close lines instead of shrinking, and all four are the same size.
function sameSize(z) {
  const fits = size => z.labels.every((l, i) => l.setFontSize(size).setLineSpacing(-5).height <= z.rows[i].height);
  for (const size of [16, 14, 12]) if (fits(size)) return;
}

function leave(S) {
  const z = S.quiz;
  if (!z || !z.echo || z.done) return;
  z.root.destroy(true);
  S.quiz = null;
}

function explain(S, e, q) {
  S.state.echoTries = { ...S.state.echoTries, [e.eid]: ((S.state.echoTries || {})[e.eid] || 0) + 1 };
  S.save();
  const name = e.def.asker ? e.def.name : 'The echo';
  S.dialog.say([{ name, text: `${e.def.asker ? 'No, that is not how it was' : 'Not this time'}. The answer is: ${q.options[q.answer]}.` }, { name, text: q.why }]);
}

// ---------- helped ----------

function solve(S, e, q) {
  e.solved = true;
  S.state.taken[e.eid] = 1;
  S.apply({ charge: COMBO });   // also saves
  sfx.play('heal');
  burst(S, S.sx(e.x), S.sy(e.y - 14), 0xbfeaff, 10, 26);
  if (e.orb) {
    fadeOrb(S, e);
    e.ghost = { x: e.x, y: e.y, img: S.add.image(e.x, e.y, e.def.sprite).setOrigin(0.5, 1).setAlpha(0) };
    S.layer.add(e.ghost.img);
    drawGhost(S, e);
  }
  S.tweens.add({ targets: e.ghost.img, alpha: 1, duration: 900 });
  S.dialog.say([{ name: e.def.name, text: q.said || e.def.line }], () => {
    floatText(S, S.sx(S.px), S.sy(S.py - 22), `Combo +${COMBO}%`, '#ffd75e');
    fadeGhost(S, e);
  });
}

function fadeGhost(S, e) {
  S.tweens.add({ targets: e.ghost, y: e.y - 12, duration: 2200 });
  S.tweens.add({ targets: e.ghost.img, alpha: 0, duration: 2200, onComplete: () => removeGhost(e) });
}

function fadeOrb(S, e) {
  S.tweens.add({ targets: e.orb, alpha: 0, scale: 1.7, duration: 600, onComplete: () => { if (e.orb) removeOrb(e); } });
}

function drawGhost(S, e) {
  const g = e.ghost;
  g.img.setFlipX(S.px < g.x);
  hover(S, g, S.frame(e.def.sprite, false, false));
  g.img.zy = e.y;
  [g.aura.glow, ...g.aura.motes].forEach(o => o.setAlpha(o.alpha * g.img.alpha));
}

function removeGhost(e) {
  if (!e.ghost) return;
  const { img, aura } = e.ghost;
  [img, aura.glow, ...aura.motes].forEach(o => o.destroy());
  e.ghost = null;
}
