// node spots_look.mjs CH area:x,y area:x,y ... : a picture of the hero standing just below each tile
import { chapter, ev, shot, done, sleep } from './play.mjs';
process.on('uncaughtException', async e => { console.log('CRASH ' + String(e.stack).slice(0, 300)); await done(); });
const id = process.argv[2], n = id.split('-')[0]; await chapter(id); let at = '';
for (const p of process.argv.slice(3)) { const [a, xy] = p.split(':'), [x, y] = xy.split(',').map(Number);
  if (a !== at) { await ev(`const ex=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to==='${a}');s.enterArea('${a}',null,ex&&ex.at)`); await sleep(500); at = a; }
  await ev(`s.dialog.root.setVisible(false);if(s.banner){s.banner.destroy(true);s.banner=null}s.px=${x * 16 + 8};s.py=${y * 16 + 14}`); await sleep(400); await shot(`${n}_${a}_${x}_${y}`); }
await done();
