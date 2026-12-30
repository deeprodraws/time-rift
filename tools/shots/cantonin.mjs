// node cantonin.mjs [lost|won] : Rooftops of Canton from inside chapter 20, in one page load (loading takes most of the time): the river pilot opens it, losing
// leaves the quest open, winning sets opium_played. Story page pictures go to lf/cin_page0 and 1. PORT=8172
import { chapter, ev, shot, sleep, done } from './play.mjs';
const T0 = Date.now(), log = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(0) + 's', ...a);
setTimeout(async () => { log('took too long'); await done(); process.exit(1); }, 150000); process.on('unhandledRejection', async e => { log('failed:', String(e).slice(0, 500)); await done(); process.exit(1); });
const till = async (js, n = 60) => { for (let i = 0; i < n; i++) { if (await ev(`return !!(${js})`)) return true; await sleep(150); } log('never:', js); return false; };
await chapter('ch20-civilizations-in-crisis', 'canton'); log('in the chapter');
await ev(`s.apply({set:['lin_met','chests_done','chests_won']})`);
for (const how of process.argv[2] ? [process.argv[2]] : ['lost', 'won']) {
  await ev(`const n=s.npcs.find(n=>n.def.id==='rpilot');s.px=n.x;s.py=n.y+18;window.adv=n`);
  for (let i = 0; i < 40 && !(await ev(`return !!(window.__learn&&__learn.party)`)); i++) { await ev(`if(s.dialog.active){s.dialog.openedAt=0;s.dialog.advance()}else if(!s.overlay)s.talk(adv)`); await sleep(250); }
  log('opens:', await ev(`window.P=__learn.party;return P.game.name`)); await till(`timeRift.textures.exists('canton_man')`); await sleep(400);
  let pages = 0; while (pages < 6 && await ev('return !!P.pages')) { if (how === 'lost') await shot('cin_page' + pages); pages++; await ev(`P.pages.key('Space')`); await sleep(400); }
  await sleep(900); await ev('P.lobbyAt=0;P.askGo()'); await sleep(300); await ev('if(P.t<-0.2)P.t=-0.2'); await till('P.t>0.3');
  await ev(`P.right=${how === 'won' ? 60 : 0};P.t=200`); await till(`P.phase==='results'`, 100); const won = await ev('return P.won'); await ev('P.leave(P.won)');
  await till('!window.__learn&&!s.overlay', 40); await till('s.dialog.active', 40);   // the panel closes a moment after the game ends
  log(how, '| story pages', pages, '| game says won:', won, '| opium_played:', await ev(`return !!s.ok('opium_played')`), '| talking:', await ev('return s.dialog.active'), '| panel closed:', await ev('return !s.overlay'));
  for (let i = 0; i < 12 && await ev('return s.dialog.active'); i++) { await ev('s.dialog.openedAt=0;s.dialog.advance()'); await sleep(200); }
}
await done(); process.exit(0);
