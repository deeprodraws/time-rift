// pictures for the chapter 30 play-test items: flags, trees, wall paintings, chart, reason panel
import { chapter, ev, shot, sleep, key, done, hush } from './play.mjs';
setTimeout(() => { console.log('TIMEOUT'); process.exit(1); }, 170000);
const go = to => ev(`const ex=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to==='${to}');s.enterArea('${to}',null,ex.at)`);
const at = (x, y) => ev(`s.px=${x}*16+8;s.py=${y}*16+12`);
const look = async (name, x, y) => { await at(x, y); await sleep(1500); await hush(); await sleep(400); await shot(name); };
await chapter('ch30-power-conflict');
await look('flags1', 16, 13); await look('flags2', 28, 13);
await ev(`s.state.flags.c30_chair_met=true;s.refresh();const n=s.npcs.find(q=>q.def.id==='scientist');s.px=n.x-14;s.py=n.y+12`); await sleep(600);
await ev(`s.talk(s.npcs.find(q=>q.def.id==='scientist'))`);
for (let i = 1; i <= 4; i++) {
  await sleep(3600); await shot('chart' + i);
  console.log('chart' + i, await ev(`const d=s.dialog;return d.active?d.i+' '+d.pages[d.i].name+': '+d.pages[d.i].text:'closed'`));
  await ev(`s.dialog.openedAt=0;s.dialog.advance()`); await sleep(200);
}
await hush(); console.log('chart after close', await ev(`return !!s.c30.chart`));
await go('newyork'); await sleep(900); await hush();
await look('ny1', 8, 12); await look('ny2', 27, 18);
await go('berlin'); await sleep(900); await hush();
console.log('berlin walls', await ev(`return JSON.stringify(s.world.areas.berlin.c30.walls.filter(w=>w[0]==='berlinwall'))`));
await go('guatemala'); await sleep(900); await hush();
await ev(`s.code.act(s,'game:vote')`); await sleep(1800);
let p = await ev(`return __learn.peek()`); await key(p.answer ? 'ArrowLeft' : 'ArrowRight'); await sleep(350); await shot('why1'); await sleep(1500); await shot('why2');
await key(' '); await sleep(1200); await shot('why3'); console.log('after space', JSON.stringify(await ev(`return __learn.peek()`)));
// too slow: let the card fall
await sleep(13000); await shot('slow'); console.log('slow', JSON.stringify(await ev(`return __learn.peek()`)));
await done();
