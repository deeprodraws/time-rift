// Chapter 2: from every port, walk onto the pier, sail out, land again. PORT=.. node tools/shots/sail2.mjs [port ...]
import { chapter, ev, shot, sleep, done, hush } from './play.mjs';
const ports = process.argv.slice(2); setTimeout(() => { console.log('TIMEOUT'); process.exit(1); }, 110000); await chapter('ch2-global-1200');
const G = `const g=window.timeRift;`;
for (const a of ports) {
  await ev(`s.enterArea('${a}',null,null)`); await sleep(500); await hush();
  await ev(`const r=s.rows, y=r.findIndex(q=>q.includes('+')), x=r[y].indexOf('+')+1; s.px=x*16+8; s.py=y*16+12`);
  let sea = false; for (let i = 0; i < 20 && !sea; i++) { await sleep(250); sea = await ev(`${G} return g.scene.isActive('Sail')`).catch(() => false); }
  const ok = sea && await ev(`${G} const q=g.scene.getScene('Sail'); q.scene.start('World',{...q.cfg,from:null,arrive:{area:'${a}',at:null}}); return true`);
  let back = ''; for (let i = 0; i < 20 && !back; i++) { await sleep(300); back = await ev(`${G} const w=g.scene.getScene('World'); return g.scene.isActive('World')&&w.state&&w.ground&&w.ground.texture.key+' '+w.state.area||''`).catch(() => ''); }
  await sleep(1500); await shot('ch2-sail-' + a);
  console.log(a, 'sea', sea, 'back', ok && back);
}
await done();
