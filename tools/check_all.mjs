// Opens every area of the chapters FROM to TO in the real game and reports script errors, missing pictures and failed downloads.
//   BASE=https://some-site.web.app node tools/check_all.mjs FROM TO        (without BASE: http://127.0.0.1:8099)
// Three lookups are meant to fail: chapters 2 and 5 have no learning games, chapter 16 no faces file.
import { open, ev, sleep, done, errs } from './shots/play.mjs';
const BASE = (process.env.BASE || 'http://127.0.0.1:8099').replace(/\/$/, ''), [A, B] = process.argv.slice(2).map(Number); let bad = 0, areas = 0;
const quit = async code => { process.exitCode = code; console.log(`chapters ${A} to ${B}: ${areas} areas, ${bad} problems`); await done(); };
setTimeout(() => { bad++; console.log('TIMED OUT'); quit(1); }, (process.env.LIMIT_ALL || 270) * 1000);
process.on('unhandledRejection', e => { bad++; console.log('FAILED', String(e).slice(0, 300)); quit(1); });
const till = async (js, n = 300) => { for (let i = 0; i < n; i++) { if (await ev(`return !!(${js})`)) return true; await sleep(150); } return false; };
const problems = async where => {
  const list = await ev(`const out=[];for(const e of performance.getEntriesByType('resource'))if(e.responseStatus>=400&&!/favicon.ico|learn.ch(2|5).js|cast.ch16-/.test(e.name))out.push('download '+e.responseStatus+' '+e.name.split('/').slice(3).join('/'));performance.clearResourceTimings();
    const seen=o=>{if(o.texture&&o.texture.key==='__MISSING')out.push('missing picture at '+Math.round(o.x)+','+Math.round(o.y));(o.list||[]).forEach(seen)};for(const q of timeRift.scene.getScenes(true))q.children.list.forEach(seen);return [...new Set(out)]`);
  for (const p of [...list, ...errs.splice(0).map(e => 'error ' + e.slice(0, 260))]) { bad++; console.log(where, p); }
};
for (let n = A; n <= B; n++) {
  await open(BASE + '/?menu&test=0'); await sleep(500);
  await till(`(()=>{performance.setResourceTimingBufferSize(9000);const b=document.getElementById('sound-off');if(b)b.click();return document.getElementById('sound-gate')?.classList.contains('hidden')})()`);
  if (!await till(`window.timeRift&&timeRift.scene.isActive('Menu')`)) { bad++; console.log('ch' + n, 'menu never opened'); continue; }
  await sleep(400);
  await ev(`const g=timeRift,m=g.scene.getScene('Menu'),meta=g.cache.json.get('chapterIndex').chapters.find(c=>c.id.startsWith('ch${n}-'));m.story=true;m.begin(meta,'mage')`);
  const up = await till(`(()=>{const g=timeRift,c=g.scene.getScene('Cutscene');if(g.scene.isActive('Cutscene')&&c.next){c.scene.start(c.next.key,c.next.data);return false}const w=g.scene.getScenes(true).find(q=>q.state&&q.layer&&q.dialog);if(w)window.s=w;return !!w})()`);
  if (!up) { bad++; console.log('ch' + n, 'never started'); await problems('ch' + n); continue; }
  await sleep(700); await problems(`ch${n} start`);
  const list = await ev(`return s.world&&s.world.areas?Object.keys(s.world.areas):[]`); if (!list.length) console.log(`ch${n}: no area list, start only`);
  for (const a of list) { areas++; await ev(`const ex=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to==='${a}');s.enterArea('${a}',null,ex&&ex.at)`); await sleep(450); await problems(`ch${n} ${a}`); }
}
await quit(bad ? 1 : 0);
