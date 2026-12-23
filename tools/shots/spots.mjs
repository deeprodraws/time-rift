// Pictures of chosen places: SHOTS=.. PORT=.. TAG=before node tools/shots/spots.mjs <chapter id> area:x,y [area:x,y ...]   (tiles; a last arg DO=<js> runs first in each area)
import { chapter, ev, shot, sleep, done, hush } from './play.mjs';
const [cid, ...spots] = process.argv.slice(2), n = cid.split('-')[0], tag = process.env.TAG ? '-' + process.env.TAG : '';
setTimeout(() => { console.log('TIMEOUT', cid); process.exit(1); }, 170000);
await chapter(cid);
let i = 0;
for (const sp of spots) {
  const [a, at] = sp.split(':'), [x, y] = at.split(',').map(Number);
  if (await ev(`return s.state.area`) !== a) { await ev(`const ex=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to==='${a}');s.enterArea('${a}',null,ex&&ex.at)`); await sleep(900); }
  if (process.env.DO) await ev(process.env.DO);
  await hush(); await ev(`s.enemies=s.enemies||[];s.px=${x * 16 + 8};s.py=${y * 16 + 12}`); await sleep(1500); await hush(); await sleep(300);
  const f = `${n}-${a}-${++i}${tag}`; await shot(f); console.log(f);
}
await done();
