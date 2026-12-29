// node lastin.mjs 26|27|28|29|30 : the action games of that chapter, opened from inside the chapter by the person who gives them. The first try is lost (the quest
// stays open), the second is won (the quest moves on). The games themselves are cut short here. SHOTS=folder saves one picture of each person.
import fs from 'node:fs';
import { chapter, ev, sleep, done, errs } from './play.mjs';
const T = { 26: ['ch26-cold-war-west-east', ['wall', 'catcher', 'berlin', 'wall']], 27: ['ch27-latin-america', ['coast', 'rider', 'midnight', 'guate'], ['cuba', 'cubadriver', 'havana', 'cuba']], 28: ['ch28-era-of-independence', ['southafrica', 'pilot', 'flight', 'sa']], 29: ['ch29-east-asia-pacific-rim', ['shipyard', 'trucker', 'korea', 'yard'], ['commune', 'birdgirl', 'sparrows', 'com']], 30: ['ch30-power-conflict', ['moscow', 'manager', 'moscow', 'moscow'], ['newyork', 'captain', 'oil', 'newyork']] };
const n = process.argv[2], [file, ...list] = T[n], T0 = Date.now(), log = (...a) => console.log('ch' + n, ((Date.now() - T0) / 1000).toFixed(0) + 's', ...a), DIR = process.env.SHOTS;
setTimeout(async () => { log('took too long', errs.slice(0, 2)); await done(); process.exit(1); }, 110000); process.on('unhandledRejection', async e => { log('failed:', String(e).slice(0, 400)); await done(); process.exit(1); });
const till = async (js, k = 60) => { for (let i = 0; i < k; i++) { if (await ev(`return !!(${js})`)) return true; await sleep(100); } log('never:', js); return false; };
const hush = async () => { for (let i = 0; i < 16 && await ev('return !!(s.dialog&&s.dialog.active)'); i++) { await ev('s.dialog.openedAt=0;s.dialog.advance()'); await sleep(120); } };
await chapter(file, list[0][0]);
for (const [area, who, key, quest] of list) {
  // everything of this quest and the ones before it is done, except the new game
  await ev(`const to='${area}',ex=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to===to);const set=[],add={};for(const q of s.world.quests){if(q.id==='rift')continue;for(const p of q.steps){if(/^${key}_/.test(p.done))break;const m=/^(.*)>=(\\d+)$/.exec(p.done);if(m)add[m[1]]=+m[2];else set.push(p.done)}if(q.id==='${quest}')break}s.apply({set,add});if(s.areaId!==to)s.enterArea(to,null,ex&&ex.at)`); await sleep(900); await hush();
  await ev(`const n=s.npcs.find(n=>n.def.id==='${who}');s.px=n.x;s.py=n.y+18;window.adv=n`); await sleep(700); log(who, '| goal line:', await ev('return s.goalText'), '| hero moved by walls:', await ev('return Math.round(Math.hypot(s.px-adv.x,s.py-adv.y-18))'));
  if (DIR) { const u = await ev(`return await new Promise(ok=>timeRift.renderer.snapshot(im=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);ok(c.toDataURL())}))`); fs.writeFileSync(`${DIR}/in_${n}_${who}.png`, Buffer.from(u.split(',')[1], 'base64')); }
  for (const how of ['lost', 'won']) {
    for (let i = 0; i < 60 && !(await ev(`return !!(window.__learn&&__learn.party)`)); i++) { await ev(`if(s.dialog.active){s.dialog.openedAt=0;s.dialog.advance()}else if(!s.overlay)s.talk(adv)`); await sleep(150); }
    const name = await ev(`window.P=__learn.party;return P.game.name`); await sleep(500); let pages = 0; while (pages < 6 && await ev('return !!P.pages')) { pages++; await ev(`P.pages.key('Space')`); await sleep(300); }
    await sleep(500); await ev('P.lobbyAt=0;P.askGo()'); await sleep(250); await ev('if(P.t<-0.2)P.t=-0.2'); await till('P.t>0.3', 90);
    await ev(`const g=Object.create(P.game);g.over=()=>true;g.passed=()=>${how === 'won'};P.game=g`); await till(`P.phase==='results'`, 100); await ev('P.leave(P.won)'); await till('!window.__learn&&!s.overlay', 40); await till('s.dialog.active', 40); await hush(); await sleep(300); await hush();
    log(how, '|', name, '| pages', pages, '| played', await ev(`return !!s.ok('${key}_played')`), '| thanked', await ev(`return !!s.ok('${key}_won')`), '| next goal:', await ev('return s.goalText'));
  }
}
console.log(errs.length ? 'ERRORS ' + [...new Set(errs)].slice(0, 3).join(' | ') : 'no errors'); await done(); process.exit(0);
