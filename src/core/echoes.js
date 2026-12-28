// Echoes: people from the past who have forgotten part of their own story. The calm
// answer to rift wisps.
//
// An echo is a faint, flickering figure in one spot. It never comes after you. Walk up
// and press E (or SPACE, or click it): it tells you what it lost and asks one review
// question about the place it is in.
//   right  it turns clear, remembers, and fades away for good. The team gets the same
//          combo as from a wisp.
//   wrong  it tells you the answer and why. Nothing is lost, and the next try asks a
//          different question.
//   Esc    leaves the question at any time.
//
// WorldScene calls attachEchoes(S) once and every chapter with a file in data/echoes
// has them. data/echoes/<chapter id>.json lists, per area:
//   { "<area>": [{ "id": "baker", "at": [tileX, tileY], "name": "A Paris baker", "asker": "The baker",
//       "sprite": "c17_echo_baker",     a picture the chapter paints, or
//       "look": { "skin": "tan" },      a person description (see core/people.js)
//       "questions": [
//         { "term": "<a vocab term>", "wrong": ["", "", ""], "why": "One sentence.",
//           "lead": "Said before the question.", "said": "Said once they remember.",
//           "ask": "The question in other words (optional)" },
//         { "cause": "<a causeEffect cause>", "why": "", "lead": "", "said": "" }] }] }
// The right answers always come from the chapter's own vocab and causeEffect lists.
// tools/check_echoes.py checks the files.

import { txt, burst, floatText } from './ui.js';
import { sfx } from './sfx.js';
import { hover } from './ghost.js';
import { makePerson } from './people.js';
import { makeChoices } from '../data/choices.js';
import { W } from '../config.js';

const TILE = 16, REACH = 30;
const HEAR = 76, AWAY = 150;   // you hear one from HEAR, and again only after you have been AWAY
const COMBO = 12;   // the same as a wisp

const eidOf = (area, def) => `echo:${area}:${def.id}`;

// ---------- how it looks ----------

// A person who has almost been forgotten: faint, and flickering now and then.
function addFaint(S, e) {
  e.ghost = { x: e.x, y: e.y, img: S.add.image(e.x, e.y, e.key).setOrigin(0.5, 1) };
  e.ghost.img.setInteractive({ useHandCursor: true }).on('pointerdown', () => help(S, e));
  S.layer.add(e.ghost.img);
  // Its own faint light, above the darkness of a night scene.
  e.ghost.shine = S.add.image(e.x, e.y, e.key).setOrigin(0.5, 1).setBlendMode('ADD');
  S.topLayer.add(e.ghost.shine);
}

function flicker(g, time) {
  const dip = Math.sin(time / 310) * Math.sin(time / 1370) > 0.72 ? 0.15 : 0;
  g.img.setAlpha(0.74 + Math.sin(time / 900) * 0.06 - dip);
}

// ---------- set up ----------

const loaded = new Map();   // chapter id -> echoes by area (or null)

function fetchEchoes(id) {
  if (!loaded.has(id)) {
    loaded.set(id, null);
    fetch(`data/echoes/${id}.json`).then(r => (r.ok ? r.json() : null)).then(j => loaded.set(id, j)).catch(() => {});
  }
  return loaded.get(id);
}

export function attachEchoes(S) {
  S.echoes = [];
  S.echoesFor = null;
  const tick = time => updateEchoes(S, time);
  S.events.on('update', tick);
  S.events.once('shutdown', () => S.events.off('update', tick));
  S.echoHint = txt(S, 0, 0, 'Press E', { ox: 0.5, oy: 0.5, color: '#dff6ff' }).setDepth(99).setVisible(false).setBackgroundColor('#101828').setPadding(6, 1, 6, 2);
  const kb = S.input.keyboard;
  const press = () => { const e = nearEcho(S); if (e) help(S, e); };
  // Key objects fire before every "keydown-" listener, so near an echo no other use of the
  // same key gets a turn (the game is busy by then). false: typing in text boxes still works.
  ['E', 'SPACE', 'ENTER'].forEach(k => kb.addKey(k, false).on('down', press));
  kb.on('keydown-ESC', () => leave(S));
}

// A new area, or the file arrived a little late.
function placeEchoes(S, all) {
  S.echoesFor = S.layer;
  S.echoes = (all[S.state.area] || []).map(def => ({ def, key: def.sprite || `echo_${S.chapter.id}_${def.id}`, eid: eidOf(S.state.area, def), x: def.at[0] * TILE + 8, y: def.at[1] * TILE + 14 }))
    .filter(e => !S.state.taken[e.eid]);
  S.echoes.forEach(e => { if (e.def.look) makePerson(S, e.key, e.def.look); addFaint(S, e); });
}

function updateEchoes(S, time) {
  const all = fetchEchoes(S.chapter.id);
  if (!all || !S.layer) return;
  if (S.echoesFor !== S.layer) placeEchoes(S, all);
  for (const e of S.echoes) {
    if (e.ghost) { if (!e.solved) flicker(e.ghost, time); drawGhost(S, e); }
    if (!e.solved && S.state.taken[e.eid]) { e.solved = true; fadeGhost(S, e); }   // a teammate helped this one
  }
  if (!S.busy()) S.echoes.forEach(o => listen(S, o));
  const e = S.busy() ? null : nearEcho(S);
  S.echoHint.setVisible(!!e);
  if (e) S.echoHint.setPosition(Math.round(S.sx(e.x)), Math.round(S.sy(e.y - 48)));
}

// A faint shimmer as you come close, once a visit.
function listen(S, e) {
  if (e.heard) e.heard = S.near(e, AWAY);
  else if (!e.solved && S.near(e, HEAR)) { e.heard = true; sfx.play('echoNear'); }
}

// The echo you could help right now. People standing nearer come first.
function nearEcho(S) {
  if (S.npcs.some(n => S.near(n, 24))) return null;
  return S.echoes.find(e => !e.solved && S.near(e, REACH)) || null;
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
  return { title: `${e.def.asker} asks`, lead: q.lead, said: q.said, prompt: q.ask || prompt, options, answer, term: q.term, why: q.why, soft: true };
}

function help(S, e) {
  if (e.solved || S.busy() || !S.near(e, REACH)) return;
  const q = question(S, e);
  if (!q) return;
  sfx.play('echoSpeak');
  S.dialog.say([{ name: e.def.name, text: q.lead }], () => ask(S, e, q));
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
  const name = e.def.name;
  S.dialog.say([{ name, text: `No, that is not how it was. The answer is: ${q.options[q.answer]}.` }, { name, text: q.why }]);
}

// ---------- helped ----------

function solve(S, e, q) {
  e.solved = true;
  S.state.taken[e.eid] = 1;
  S.apply({ charge: COMBO });   // also saves
  sfx.play('echoRemember');
  burst(S, S.sx(e.x), S.sy(e.y - 14), 0xbfeaff, 10, 26);
  S.tweens.add({ targets: e.ghost.img, alpha: 1, duration: 900 });
  S.dialog.say([{ name: e.def.name, text: q.said }], () => {
    floatText(S, S.sx(S.px), S.sy(S.py - 22), `Combo +${COMBO}%`, '#ffd75e');
    fadeGhost(S, e);
  });
}

function fadeGhost(S, e) {
  if (S.near(e, AWAY)) sfx.play('echoFade');     // not when a teammate far away helped it
  S.tweens.add({ targets: e.ghost, y: e.y - 12, duration: 2200 });
  S.tweens.add({ targets: e.ghost.img, alpha: 0, duration: 2200, onComplete: () => removeGhost(e) });
}

function drawGhost(S, e) {
  const g = e.ghost;
  g.img.setFlipX(S.px < g.x);
  hover(S, g, S.frame(e.key, false, false));
  g.img.zy = e.y;
  g.shine.setTexture(g.img.texture.key).setPosition(g.img.x, g.img.y).setFlipX(g.img.flipX).setAlpha(g.img.alpha * 0.4);
  [g.aura.glow, ...g.aura.motes].forEach(o => o.setAlpha(o.alpha * g.img.alpha));
}

function removeGhost(e) {
  if (!e.ghost) return;
  const { img, shine, aura } = e.ghost;
  [img, shine, aura.glow, ...aura.motes].forEach(o => o.destroy());
  e.ghost = null;
}
