// Rift Island to both Unit 9 islands, into each chapter gate, and back again.
//   PORT=<port> node tools/shots/gates9.mjs
import { open, ev, sleep, done } from './play.mjs';
setTimeout(() => { console.log('TIMEOUT'); process.exit(1); }, 300000);
await open(`http://127.0.0.1:${process.env.PORT || 8099}/?menu`);
for (let i = 0; i < 100 && !(await ev(`const b=document.getElementById('sound-off');if(!b)return false;b.click();return document.getElementById('sound-gate').classList.contains('hidden')`)); i++) await sleep(150);
for (let i = 0; i < 400 && !(await ev(`return !!(window.timeRift&&timeRift.scene.isActive('Menu'))`)); i++) await sleep(200);
await ev(`localStorage.setItem('timeRift.hubSeen','1')`);
const on = async key => { for (let i = 0; i < 100 && !(await ev(`const s=timeRift.scene.getScene('${key}');if(!timeRift.scene.isActive('${key}')||!s.portals||s.leaving)return false;window.s=s;return true`)); i++) await sleep(150); await sleep(300); };
await ev(`timeRift.scene.getScenes(true)[0].scene.start('Hub',{cls:'mage'})`); await on('Hub');
for (const [gate, island] of [['unit9', 'Unit9'], ['unit9b', 'Unit9b']]) {
  await ev(`s.usePortal(s.portals.find(p=>p.id==='${gate}'))`); await on(island);
  const chapters = await ev(`return s.portals.filter(p=>!p.p.home).map(p=>p.id)`);
  for (const id of chapters) {
    await ev(`s.usePortal(s.portals.find(p=>p.id==='${id}'))`); await sleep(1500);
    console.log(island, id, await ev(`return s.overlay?s.overlay.list.map(o=>o.text||(o.list&&o.list.map(c=>c.text).filter(Boolean).join(''))).filter(Boolean).slice(0,3).join(' | '):'NOTHING OPENED'`));
    await ev(`s.closeOverlay()`); await sleep(300);
  }
  await ev(`s.usePortal(s.portals.find(p=>p.p.home))`); await on('Hub');
  console.log(island, 'home, back at', await ev(`const p=s.portals.find(p=>p.id==='${gate}');return Math.round(Math.hypot(s.px-p.cx,s.py-p.base))+' px from the ${gate} gate'`));
}
await done();
