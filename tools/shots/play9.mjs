// A picture of an island at the zoom you play at. PORT=<port> node tools/shots/play9.mjs Unit9 x y name
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(() => process.exit(1), 120000);
const [island, x, y, name] = process.argv.slice(2);
await open(`http://127.0.0.1:${process.env.PORT || 8099}/?menu`);
for (let i = 0; i < 100 && !(await ev(`const b=document.getElementById('sound-off');if(!b)return false;b.click();return document.getElementById('sound-gate').classList.contains('hidden')`)); i++) await sleep(150);
for (let i = 0; i < 400 && !(await ev(`return !!(window.timeRift&&timeRift.scene.isActive('Menu'))`)); i++) await sleep(200);
await ev(`timeRift.scene.getScenes(true)[0].scene.start('${island}',{cls:'mage',from:'home'})`);
for (let i = 0; i < 80 && !(await ev(`const s=timeRift.scene.getScene('${island}');if(!s.portals)return false;window.s=s;return true`)); i++) await sleep(150);
await sleep(800); await ev(`s.px=${x};s.py=${y}`); await sleep(2500); await shot(name); await done();
