// Which chapter quizzes are played as party games, how one starts, and how friends
// in the same room are asked to join. The facts stay in src/minigames/learn/.
import { Shell } from './shell.js';
import { PartyNet, readOrder } from './net.js';
import { floor } from './floor.js';
import { dash } from './dash.js';
import { haul } from './haul.js';
import { slash } from './slash.js';
import { camps } from './camps.js';
import { canals } from './canals.js';
import { carts } from './carts.js';
import { siege } from './siege.js';
import { stars } from './stars.js';
import { fleet } from './fleet.js';
import { coffee } from './coffee.js';
import { barber } from './barber.js';
import { snow } from './snow.js';
import { castle } from './castle.js';
import { airmail } from './airmail.js';
import { elephants } from './elephants.js';
import { bigdig } from './bigdig.js';
import { dragon } from './dragon.js';
import { express } from './express.js';
import { paper } from './paper.js';
import { mural } from './mural.js';
import { press } from './press.js';
import { crane } from './crane.js';
import { orbit } from './orbit.js';
import { futbol } from './futbol.js';
import { canoe } from './canoe.js';
import { homer } from './homer.js';
import { wall } from './wall.js';
import { nation } from './nation.js';
import { city } from './city.js';
import { spy } from './spy.js';
import { march } from './march.js';
import { britain } from './britain.js';
import { harbor } from './harbor.js';
import { tower } from './tower.js';
import { rider } from './rider.js';
import { taxi } from './taxi.js';
import { wayang } from './wayang.js';
import { live } from './live.js';
import { fog } from './fog.js';
import { mapcut } from './mapcut.js';
import { rickshaw } from './rickshaw.js';
import { korea } from './korea.js';
import { sparrows } from './sparrows.js';
import { midnight } from './midnight.js';
import { moscow } from './moscow.js';
import { oil } from './oil.js';
import { havana } from './havana.js';
import { berlin } from './berlin.js';
import { flight } from './flight.js';
import { canton } from './canton.js';
import { andes } from './andes.js';
import { bikes } from './bikes.js';
import { gaucho } from './gaucho.js';
import { congo } from './congo.js';
import { bastille } from './bastille.js';
import { txt, button } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { W } from '../../config.js';

// One game at a time: only a chapter spec that names its game (party: 'camps') is
// played this way. The rest stay on their cards until D has tried and liked each one.
// barber (Peter's Beard Shop) is parked: D found it too goofy. No chapter names it.
const GAMES = { tower, rider, taxi, wayang, live, fog, mapcut, rickshaw, canton, andes, bikes, congo, bastille, gaucho, korea, sparrows, midnight, moscow, oil, havana, berlin, flight, harbor, spy, march, britain, camps, canals, carts, siege, stars, fleet, coffee, barber, snow, castle, airmail, elephants, bigdig, dragon, express, crane, orbit, futbol, canoe, homer, wall, nation, city, paper, mural, press };
// First drafts, parked. The dev page tools/party.html?all=1 can still open them.
const DRAFTS = { match: () => floor, spot: () => floor, order: () => dash, sort: () => haul, lanes: s => (s.scene ? null : slash) };
export const partyFor = spec => {
  if (!spec) return null;
  if (spec.party) return GAMES[spec.party] || null;
  const f = globalThis.partyDrafts && DRAFTS[spec.mode];
  return f ? f(spec) : null;
};

const chapterNo = S => +(((S.cfg && S.cfg.chapter && S.cfg.chapter.id) || '').match(/\d+/) || [0])[0];
const facts = n => import(`../learn/ch${n}.js`).then(m => m.LEARN);
const roomOf = S => { const r = S.cfg && S.cfg.room; return r && !r.migrating && Object.keys(r.players || {}).length > 1 ? r : null; };

// cards: () => start the slow card version instead
export function playParty(S, root, spec, onEnd, cards) {
  const game = partyFor(spec);
  let current = null, closed = false;
  root.once('destroy', () => { closed = true; });
  const open = key => {
    if (closed) return;
    const room = !game.solo && key && roomOf(S);
    const net = room ? new PartyNet(room, room.uid.slice(0, 6) + Date.now().toString(36), room.uid) : null;
    current = new Shell(S, root, game, spec, onEnd, { net, key, cards });
    current.rematch = () => open(key);
  };
  if (game.solo || !roomOf(S)) { open(null); return; }
  // friends need the name of the facts, not the facts themselves
  const n = chapterNo(S);
  facts(n).then(L => { const k = Object.keys(L).find(q => L[q] === spec); open(k ? [n, k] : null); }).catch(() => open(null));
}

// Watches the room for a friend starting a game, and offers to join it.
export function watchInvites(scene) {
  const room = scene.cfg.room, no = new Set();
  let box = null, now = null;
  const clear = () => { if (box) box.destroy(true); box = null; now = null; };
  const check = () => {
    const seats = room.players || {};
    let found = null;
    for (const uid in seats) { if (uid === room.uid) continue; const o = readOrder(seats[uid]); if (o && o.st === 'lobby' && o.key && !no.has(o.g) && Date.now() - (o.at || 0) < 90000) found = { ...o, uid, name: seats[uid].name }; }
    if (!found) { if (now) clear(); return; }
    if (now && now.g === found.g) return;
    clear(); now = found;
    const [n, k] = found.key;
    facts(n).then(L => {
      const spec = L[k], game = partyFor(spec);
      if (!game || !now || now.g !== found.g) return;
      now.spec = spec; now.game = game;
      box = scene.add.container(W / 2, 62).setDepth(300);
      const t = txt(scene, 0, -9, `${found.name} wants to play ${game.name}!`, { ox: 0.5, oy: 0.5, size: 15, color: '#ffd75e' });
      box.add(scene.add.rectangle(0, 0, Math.max(210, t.width + 24), 44, 0x1a1030, 0.95).setStrokeStyle(1, 0xffd75e));
      box.add(t);
      box.add(button(scene, -82, 2, 100, 15, '[Y] Join in', join, { fill: 0x1f6b3a, hover: 0x2f8f52, size: 13 }));
      box.add(button(scene, 26, 2, 56, 15, 'No', () => { no.add(found.g); clear(); }, { size: 13 }));
      box.setScale(0.6); scene.tweens.add({ targets: box, scale: 1, duration: 180, ease: 'Back.easeOut' });
      sfx.play('alert');
    }).catch(() => {});
  };
  const join = () => {
    if (!now || !now.spec || scene.busy()) return;
    const { g, uid, spec, game } = now;
    no.add(g); clear();
    const root = scene.panel(game.name);
    const net = new PartyNet(room, g, uid);
    new Shell(scene, root, game, spec, () => { if (scene.overlay === root) scene.closeOverlay(); }, { net });
  };
  const key = e => { if (e.code === 'KeyY') join(); };
  room.on('change', check);
  scene.input.keyboard.on('keydown', key);
  check();
  return () => { room.off('change', check); scene.input.keyboard.off('keydown', key); clear(); };
}
