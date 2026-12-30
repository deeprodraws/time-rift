// node newin.mjs 21|fog|22|23|24|25 : the new minigame of that chapter, opened from inside the chapter by the person who gives it. Losing leaves the quest open,
// winning moves it on. The game itself is cut short here; NAME.mjs plays it for real.
import { chapter, ev, sleep, done, errs } from './play.mjs';
const T = { 21: ['ch21-russia-and-japan', 'tokyo', 'oldsam', { set: ['silk_won'] }, 'meiji_played'], fog: ['ch21-russia-and-japan', 'tokyo', 'fukuzawa', { set: ['fuku_met', 'silk_won', 'meiji_played', 'meiji_won'] }, 'compare_played'], map: ['ch22-world-war-one', 'cairo', 'arabofficer', { set: ['c22_cairo_met', 'nile_played', 'c22_cairo_done'], add: { c22_griev: 3 } }, 'mapcut_played'], 22: ['ch22-world-war-one', 'front', 'french', { set: ['c22_wf_met', 'c22_supply_done'] }, 'trench_played'], 23: ['ch23-between-the-wars', 'jazz', 'ford', { set: ['c23_ny_met'], add: { c23_boom: 3 } }, 'line_played'], 24: ['ch24-second-world-war', 'accra', 'teacher', { set: ['c24_acc_met', 'c24_flags_done'], add: { c24_roads: 3 } }, 'roads_played'], rick: ['ch25-globalization', 'kerala', 'rickdriver', { set: ['c25_ker_met', 'relay_played', 'c25_tv_job', 'c25_tv_done', 'c25_ker_done'], add: { c25_voices: 3 } }, 'rickshaw_played'], 25: ['ch25-globalization', 'seattle', 'writer', { set: ['c25_sea_met'], add: { c25_mix: 3 } }, 'order_played'] };
const n = process.argv[2], [file, area, who, give, flag] = T[n], T0 = Date.now(), log = (...a) => console.log('ch' + n, ((Date.now() - T0) / 1000).toFixed(0) + 's', ...a);
setTimeout(async () => { log('took too long', errs.slice(0, 2)); await done(); process.exit(1); }, 110000); process.on('unhandledRejection', async e => { log('failed:', String(e).slice(0, 400)); await done(); process.exit(1); });
const till = async (js, k = 60) => { for (let i = 0; i < k; i++) { if (await ev(`return !!(${js})`)) return true; await sleep(150); } log('never:', js); return false; };
await chapter(file, area); await ev(`s.apply(${JSON.stringify(give)})`);
for (const how of ['lost', 'won']) {
  await ev(`const n=s.npcs.find(n=>n.def.id==='${who}');s.px=n.x;s.py=n.y+18;window.adv=n`); const said = new Set();
  for (let i = 0; i < 50 && !(await ev(`return !!(window.__learn&&__learn.party)`)); i++) { await ev(`if(s.dialog.active){s.dialog.openedAt=0;s.dialog.advance()}else if(!s.overlay)s.talk(adv)`); await sleep(250); }
  const name = await ev(`window.P=__learn.party;return P.game.name`); await sleep(600); let pages = 0; while (pages < 6 && await ev('return !!P.pages')) { pages++; await ev(`P.pages.key('Space')`); await sleep(350); }
  await sleep(900); await ev('P.lobbyAt=0;P.askGo()'); await sleep(300); await ev('if(P.t<-0.2)P.t=-0.2'); await till('P.t>0.6'); await sleep(800);
  await ev(`const g=Object.create(P.game);g.over=()=>true;g.passed=()=>${how === 'won'};P.game=g`); await till(`P.phase==='results'`, 100); const won = await ev('return !!P.won'); await ev('P.leave(P.won)'); await till('!window.__learn&&!s.overlay', 40); await till('s.dialog.active', 40); void said;
  log(how, '|', name, '| story pages', pages, '| game says won:', won, '|', flag + ':', await ev(`return !!s.ok('${flag}')`), '| talking:', await ev('return s.dialog.active'), '| panel closed:', await ev('return !s.overlay'));
  for (let i = 0; i < 12 && await ev('return s.dialog.active'); i++) { await ev('s.dialog.openedAt=0;s.dialog.advance()'); await sleep(200); }
}
await done(); process.exit(0);
