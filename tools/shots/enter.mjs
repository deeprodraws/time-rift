// How long each area of a chapter takes to open, first and second time, and the frame rate there.  node tools/shots/enter.mjs <chapter id>
import { chapter, ev, sleep, done } from './play.mjs';
const cid = process.argv[2]; setTimeout(() => process.exit(1), 170000); await chapter(cid);
for (const a of await ev(`return Object.keys(s.world.areas)`)) {
  const go = `const ex=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to==='${a}');const t=performance.now();s.enterArea('${a}',null,ex&&ex.at);return Math.round(performance.now()-t)`;
  const t = await ev(go); await sleep(900); console.log(a.padEnd(14), t + 'ms', 'fps', await ev(`return Math.round(s.game.loop.actualFps)`), 'things', await ev(`return s.layer.list.length`));
}
await done();
