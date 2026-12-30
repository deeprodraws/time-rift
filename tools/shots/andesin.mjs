// node andesin.mjs [lost|won] : Over the Andes from inside chapter 19: the scout opens it, losing leaves the quest open, winning sets la_riders_played. PORT=8172
import { chapter, ev, shot, sleep, done } from './play.mjs';
const T0 = Date.now(), log = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(0) + 's', ...a);
setTimeout(async () => { log('took too long'); await done(); process.exit(1); }, 100000); process.on('unhandledRejection', async e => { log('failed:', String(e).slice(0, 500)); await done(); process.exit(1); });
const till = async (js, n = 60) => { for (let i = 0; i < n; i++) { if (await ev(`return !!(${js})`)) return true; await sleep(150); } log('never:', js); return false; };
await chapter('ch19-consolidation-of-latin-america', 'andes'); log('in the chapter');
await ev(`s.apply({set:['la_sm_met','la_packs_done','la_packs_won']})`);
for (const how of process.argv[2] ? [process.argv[2]] : ['lost', 'won']) {
  await ev(`const n=s.npcs.find(n=>n.def.id==='scout');s.px=n.x;s.py=n.y+18;window.adv=n;window.asked=0`);
  for (let i = 0; i < 100 && !(await ev(`return !!(window.__learn&&__learn.party)`)); i++) { await ev(`if(s.dialog.active){s.dialog.openedAt=0;s.dialog.advance()}else if(!s.overlay&&!window.__learn&&Date.now()-window.asked>4000){window.asked=Date.now();s.talk(adv)}`); await sleep(250); }
  if (!(await ev(`return !!window.__learn`))) { await shot('anin_stuck'); log('did not open:', await ev(`return JSON.stringify({forces:s.ok('la_packs_won'),played:s.ok('la_riders_played'),overlay:!!s.overlay,talking:!!s.dialog.active,asked:window.asked})`)); await done(); process.exit(1); }
  log('opens:', await ev(`window.P=__learn.party;return P.game.name`)); await till(`timeRift.textures.exists('andes_pics')`); await sleep(400);
  let pages = 0; while (pages < 6 && await ev('return !!P.pages')) { if (how === 'lost') await shot('anin_page' + pages); pages++; await ev(`P.pages.key('Space')`); await sleep(400); }
  await sleep(900); await ev('P.lobbyAt=0;P.askGo()'); await sleep(300); await ev('if(P.t<-0.2)P.t=-0.2'); await till('P.t>0.3');
  await ev(how === 'won' ? 'P.n=P.crew.length;P.home=P.t;P.game.end(P,true)' : 'P.lateAt=P.t;P.game.end(P,false)'); await till(`P.phase==='results'`, 160); const won = await ev('return P.won'); await ev('P.leave(P.won)');
  await till('!window.__learn&&!s.overlay', 40); await till('s.dialog.active', 40);   // the panel closes a moment after the game ends
  log(how, '| story pages', pages, '| game says won:', won, '| la_riders_played:', await ev(`return !!s.ok('la_riders_played')`), '| talking:', await ev('return s.dialog.active'), '| panel closed:', await ev('return !s.overlay'));
  if (how === 'won') { await shot('anin_talk'); log('says:', await ev(`const d=s.dialog,o=[];for(const k in d){const v=d[k];if(typeof v==='string'||(v&&typeof v.text==='string'))o.push(k+': '+(v.text||v))}return JSON.stringify(o).slice(0,300)+JSON.stringify(d.lines||d.queue||0).slice(0,300)`)); }
  for (let i = 0; i < 12 && await ev('return s.dialog.active'); i++) { await ev('s.dialog.openedAt=0;s.dialog.advance()'); await sleep(200); }
}
await done(); process.exit(0);
