// node echo_look.mjs CH : one picture of each echo, with the hero standing beside it
import { chapter, ev, shot, done, sleep } from './play.mjs'; import fs from 'node:fs';
process.on('uncaughtException', async e => { console.log('CRASH ' + String(e.stack).slice(0, 300)); await done(); });
const id = process.argv[2], n = id.split('-')[0]; await chapter(id);
for (const a of Object.keys(JSON.parse(fs.readFileSync(new URL(`../../data/echoes/${id}.json`, import.meta.url))))) {
  await ev(`const ex=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to==='${a}');s.enterArea('${a}',null,ex&&ex.at)`); await sleep(600);
  await ev(`s.dialog.root.setVisible(false);if(s.banner){s.banner.destroy(true);s.banner=null}const e=s.echoes[0];s.px=e.x+(s.free(e.x+24,e.y+4)?24:-24);s.py=e.y+4`); await sleep(500); await shot(`${n}_${a}`);
}
await done();
