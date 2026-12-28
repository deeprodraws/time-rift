// Unit island check in the real game: a whole-island picture of each, and can you
// walk to every gate, sign and person with the gates counted as walls.
//   SHOTS=<folder> PORT=<port> node tools/shots/islands.mjs [Unit1 Unit2 ...]
import { open, ev, shot, sleep, done, cmd } from './play.mjs';
setTimeout(() => { console.log('TIMEOUT'); process.exit(1); }, 500000);
const names = process.argv.slice(2).length ? process.argv.slice(2) : [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => 'Unit' + n);
await open(`http://127.0.0.1:${process.env.PORT || 8099}/?menu`);
for (let i = 0; i < 100 && !(await ev(`const b=document.getElementById('sound-off');if(!b)return false;b.click();return document.getElementById('sound-gate').classList.contains('hidden')`)); i++) await sleep(150);
for (let i = 0; i < 400 && !(await ev(`return !!(window.timeRift&&timeRift.scene.isActive('Menu'))`)); i++) await sleep(200);
await ev(`localStorage.setItem('timeRift.hubSeen','1')`);
for (const name of names) {
  const ok = await ev(`if(!timeRift.scene.keys['${name}'])return false;timeRift.scene.getScenes(true)[0].scene.start('${name}',{cls:'mage',from:'home'});return true`);
  if (!ok) { console.log(name, 'no such island'); continue; }
  for (let i = 0; i < 80 && !(await ev(`const s=timeRift.scene.getScene('${name}');if(!timeRift.scene.isActive('${name}')||!s.portals)return false;window.s=s;return true`)); i++) await sleep(150);
  await sleep(600);
  console.log(name, JSON.stringify(await ev(`
    const seen=new Set(),q=[[Math.round(s.px/2)*2,Math.round(s.py/2)*2]],k=(x,y)=>x+','+y;seen.add(k(...q[0]));
    const gate=(x,y)=>s.portals.some(p=>p.p.circle?Math.abs(x-p.cx)<16&&Math.abs(y-p.base+4)<9:Math.abs(x-p.cx)<11&&y>p.base-12&&y<p.base+3);
    while(q.length){const [x,y]=q.pop();for(const [a,b] of [[2,0],[-2,0],[0,2],[0,-2]]){const n=k(x+a,y+b);if(seen.has(n)||!s.free(x+a,y+b)||gate(x+a,y+b))continue;seen.add(n);q.push([x+a,y+b]);}}
    const pts=[...seen].map(t=>t.split(',').map(Number)),near=(x,y,d)=>pts.some(p=>Math.hypot(p[0]-x,p[1]-y)<d),bad=[];
    for(const p of s.portals)if(!near(p.cx,p.base+(p.p.circle?10:5),9))bad.push('cannot get to the front of gate '+p.id);
    for(const g of s.signs)if(!near(g.x,g.y,18))bad.push('sign '+g.name);
    for(const n of s.npcs)if(!near(n.x,n.y,20))bad.push('person '+n.def.name);
    const P=s.portals.map(p=>[p.id,p.cx,p.base]);
    return {reached:pts.length,bad,gates:P,size:[s.mapW,s.mapH]}`)));
  const [w, h] = await ev(`return [s.mapW*2,s.mapH*2]`);
  await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await sleep(500);
  await ev(`s.scale.resize(${w},${h});s.cameras.main.setViewport(0,0,${w},${h}).setZoom(1).setScroll(0,0);s.moveCamera=()=>{const z=2/s.Z;[s.layer,s.top,s.night,s.fx].forEach(c=>c&&c.setPosition(0,0));};s.hint.setVisible(false);s.children.list.forEach(o=>{if(o.depth>=60)o.setVisible(false)});s.cameras.main.setZoom(2/s.Z).centerOn(${w}/2*s.Z/2,${h}/2*s.Z/2)`);
  await sleep(1500);
  await shot('isl-' + name);
  await cmd('Emulation.setDeviceMetricsOverride', { width: 960, height: 540, deviceScaleFactor: 1, mobile: false });
  await ev(`s.scale.resize(480,270)`);
}
await done();
