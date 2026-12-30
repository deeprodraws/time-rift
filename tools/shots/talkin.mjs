// node talkin.mjs 17 18 19 ...  (several chapters share one browser) : has every conversation that took the place of an old card game (tools/convert/games_to_talk.py), inside the real chapter.
// Checks: the right words come up, no game opens, the quest flag is set, "more" goes straight on, and the shards of the follow-up arrive. One picture per chapter (longest page).
import fs from 'node:fs';
import { chapter, ev, sleep, done, errs, shot } from './play.mjs';
const list = process.argv.slice(2), T0 = Date.now(), src = fs.readFileSync(new URL('../convert/games_to_talk.py', import.meta.url), 'utf8');
// the next chapter inside the same page: back to the menu, then begin it the way chapter() in play.mjs does
async function next(cid) {
  await ev(`window.s=null;const g=timeRift;g.scene.getScenes(true).forEach(x=>g.scene.stop(x.scene.key));g.scene.start('Menu')`);
  for (let i = 0; i < 100 && !(await ev(`return timeRift.scene.isActive('Menu')`)); i++) await sleep(100);
  await sleep(300); await ev(`const g=timeRift,m=g.scene.getScene('Menu'),meta=g.cache.json.get('chapterIndex').chapters.find(c=>c.id==='${cid}');m.story=true;m.begin(meta,'mage')`);
  for (let i = 0; i < 160; i++) { if (await ev(`const g=timeRift,c=g.scene.getScene('Cutscene');if(g.scene.isActive('Cutscene')&&c.next)c.scene.start(c.next.key,c.next.data);const w=g.scene.getScenes(true).find(q=>q.state&&q.layer&&q.dialog&&q.world);if(w){window.s=w;return true}return false`)) break; await sleep(150); }
  await sleep(500); await ev(`for(let i=0;i<20&&s.dialog.active;i++){s.dialog.openedAt=0;s.dialog.advance();await new Promise(r=>setTimeout(r,50))}`);
}
let first = true;
setTimeout(async () => { console.log('took too long', errs.slice(0, 2)); await done(); process.exit(1); }, 170000); process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 300)); await done(); process.exit(1); });
for (const n of list) {
const keys = [...src.matchAll(new RegExp(`^'${n}:(\\w+)':`, 'gm'))].map(m => m[1]), pre = { 17: 'c17_', 18: 'c18_', 19: 'la_' }[n] || '';
const file = fs.readdirSync('data/chapters').find(f => f.startsWith(`ch${n}-`)).replace('.json', ''), d = JSON.parse(fs.readFileSync(`data/chapters/${file}.json`, 'utf8'));
const jobs = []; for (const [area, a] of Object.entries(d.world.areas)) (function walk(o, who) { if (!o || typeof o !== 'object') return; if (o.talk) who = o.id || o.name; if (o.lines && o.do && o.do.set && o.do.set.length === 1) { const k = keys.find(k => o.do.set[0] === pre + k + '_played'); if (k) jobs.push({ area, who, k, e: o }); } Object.values(o).forEach(v => walk(v, who)); })(a, '');
if (jobs.length !== keys.length) console.log(n, 'PROBLEM: found', jobs.length, 'of', keys.length);
if (first) await chapter(file, jobs[0].area); else await next(file);
first = false; let best = 0;
for (const j of jobs) {
  const r = await ev(`const j=${JSON.stringify(j)};if(s.areaId!==j.area&&s.state.area!==j.area){const ex=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to===j.area);s.enterArea(j.area,null,ex&&ex.at)}
    const Z=ms=>new Promise(r=>setTimeout(r,ms));await Z(700);for(let i=0;i<20&&s.dialog.active;i++){s.dialog.openedAt=0;s.dialog.advance();await Z(60)}
    const set=[],clear=[],add={};for(const c of j.e.if||[]){const m=/^(.*)>=(\\d+)$/.exec(c);if(m)add[m[1]]=+m[2]-(s.state.flags[m[1]]||0);else if(c[0]==='!')clear.push(c.slice(1));else set.push(c)}s.apply({set,clear,add});await Z(150);
    for(let i=0;i<20&&s.dialog.active;i++){s.dialog.openedAt=0;s.dialog.advance();await Z(60)}
    const npc=s.npcs.find(x=>x.def.id===j.who||x.def.name===j.who);if(!npc)return 'NO PERSON '+j.who;s.px=npc.x;s.py=npc.y+18;await Z(150);
    // earlier things this person says first in a fresh game (hello, an errand) count as done
    const want=JSON.stringify(j.e.lines);for(let i=0;i<8;i++){const t=s.pickTalk(npc);if(JSON.stringify(t.lines)===want)break;const f=(t.if||[]).find(c=>c[0]==='!'&&!(j.e.if||[]).includes(c));if(!f)break;s.apply({set:[f.slice(1)]});await Z(60)}
    const right=JSON.stringify(s.pickTalk(npc).lines)===JSON.stringify(j.e.lines),sh=s.state.shards;let w=0;for(;w<60&&s.busy();w++){if(s.dialog.active){s.dialog.openedAt=0;s.dialog.advance()}await Z(100)}const why=()=>JSON.stringify({waited:w,dialog:!!s.dialog.active,closed:!!s.dialog.justClosed,quiz:!!s.quiz,overlay:!!s.overlay,leaving:!!s.leaving,mod:!!(s.mod&&s.mod.busy()),era:s.areaId});const b0=why();s.talk(npc);await Z(250);window.J={npc,right,sh};return s.dialog.active?'':'NOTHING SAID '+b0+why()`);
  if (r) { console.log(n, j.k, r); continue; }
  const L = Math.max(...j.e.lines.map(x => x.length)), at = j.e.lines.findIndex(x => x.length === L); let game = false, pages = 0;
  for (; pages < 14 && await ev('return !!s.dialog.active'); pages++) { if (pages === at && L > best) { best = L; await sleep(900); await shot('talkin_' + n); } game = game || await ev('return !!s.overlay'); await ev('s.dialog.openedAt=0;s.dialog.advance()'); await sleep(90); await ev('if(s.dialog.active&&s.dialog.typing){s.dialog.openedAt=0;s.dialog.advance()}'); if (!(await ev('return !!s.dialog.active'))) await sleep(420); }
  const [played, shards, over] = await ev(`return [!!s.state.flags['${pre + j.k}_played'],s.state.shards-J.sh,!!s.overlay]`); const right = await ev('return J.right');
  const ok = right && played && !game && !over && pages >= j.e.lines.length + (j.e.more ? 1 : 0);
  console.log(n, j.k.padEnd(9), ok ? 'ok' : 'PROBLEM', '| right words', right, '| flag', played, '| pages', pages, 'of', j.e.lines.length, j.e.more ? '+more' : '', '| shards', shards, game || over ? '| A GAME OPENED' : '');
}
console.log(n, 'done at', ((Date.now() - T0) / 1000).toFixed(0) + 's');
}
await done(); process.exit(0);
