// node congoin.mjs [lost|won] : The Rubber King's Secret from inside chapter 18, in one page load (loading takes most of the time): the boatman opens it, losing
// leaves the quest open, winning sets c18_congo_played. Story page pictures go to lf/cin_page0 and 1. PORT=8172
import { chapter, ev, shot, sleep, done } from './play.mjs';
const T0 = Date.now(), log = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(0) + 's', ...a);
setTimeout(async () => { log('took too long'); await done(); process.exit(1); }, 100000); process.on('unhandledRejection', async e => { log('failed:', String(e).slice(0, 500)); await done(); process.exit(1); });
const till = async (js, n = 60) => { for (let i = 0; i < n; i++) { if (await ev(`return !!(${js})`)) return true; await sleep(150); } log('never:', js); return false; };
await chapter('ch18-industrialization-imperialism', 'natal'); log('in the chapter');
await ev(`s.apply({set:['c18_rising_won','c18_zulu_met','c18_veld_played','c18_veld_won']})`);
await shot('cin_road').catch(() => 0);
for (const how of process.argv[2] ? [process.argv[2]] : ['lost', 'won']) {
  await ev(`const n=s.npcs.find(n=>n.def.id==='boatman');s.px=n.x;s.py=n.y+18;window.adv=n`);
  for (let i = 0; i < 40 && !(await ev(`return !!(window.__learn&&__learn.party)`)); i++) { await ev(`if(s.dialog.active){s.dialog.openedAt=0;s.dialog.advance()}else if(!s.overlay&&!window.talked){window.talked=1;s.talk(adv)}`); await sleep(250); }
  await ev('window.talked=0');
  log('opens:', await ev(`window.P=__learn.party;return P.game.name`)); await till(`timeRift.textures.exists('congo_pics')`); await sleep(400);
  let pages = 0; while (pages < 6 && await ev('return !!P.pages')) { if (how === 'lost') await shot('cin_page' + pages); pages++; await ev(`P.pages.key('Space')`); await sleep(400); }
  await sleep(900); await ev('P.lobbyAt=0;P.askGo()'); await sleep(300); await ev('if(P.t<-0.2)P.t=-0.2'); await till('P.t>0.3');
  await ev(`${how === 'won' ? 'P.home=P.t' : 'P.lost_=P.t'}`); await till(`P.phase==='results'`, 100); const won = await ev('return P.won'); await ev('P.leave(P.won)');
  await till('!window.__learn&&!s.overlay', 40); await till('s.dialog.active', 40);   // the panel closes a moment after the game ends
  log(how, '| story pages', pages, '| game says won:', won, '| c18_congo_played:', await ev(`return !!s.ok('c18_congo_played')`), '| talking:', await ev('return s.dialog.active'), '| says:', await ev(`const o=s.dialog,q=JSON.stringify(Object.values(o).filter(v=>typeof v==='string'||Array.isArray(v)).map(v=>typeof v==='string'?v:v.map(x=>x&&x.text||'').join(' ')));return q.slice(0,160)`), '| panel closed:', await ev('return !s.overlay'));
  if (how === 'won') await shot('cin_talk');
  for (let i = 0; i < 12 && await ev('return s.dialog.active'); i++) { await ev('s.dialog.openedAt=0;s.dialog.advance()'); await sleep(200); }
}
await done(); process.exit(0);
