// Rift Island check in the real game: can you walk to every gate, door, sign and person, and pictures.
//   SHOTS=<folder> PORT=<port> node tools/shots/hub.mjs
import { open, ev, shot, sleep, key, done, cmd } from './play.mjs';
setTimeout(() => { console.log('TIMEOUT'); process.exit(1); }, 400000);
await open(`http://127.0.0.1:${process.env.PORT || 8099}/`);
await cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 810, deviceScaleFactor: 1, mobile: false });
for (let i = 0; i < 100 && !(await ev(`const b=document.getElementById('sound-off');if(!b)return false;b.click();return document.getElementById('sound-gate').classList.contains('hidden')`)); i++) await sleep(150);
for (let i = 0; i < 400 && !(await ev(`return !!(window.timeRift&&timeRift.scene.isActive('Menu'))`)); i++) await sleep(200);
await ev(`localStorage.setItem('timeRift.hubSeen','1')`);
const hub = async (data = {}) => { await ev(`const m=timeRift.scene.getScenes(true)[0];m.scene.start('Hub',Object.assign({cls:'mage'},${JSON.stringify(data)}))`); for (let i = 0; i < 80 && !(await ev(`const s=timeRift.scene.getScene('Hub');window.s=s;return timeRift.scene.isActive('Hub')&&!!s.player&&!!s.keys`)); i++) await sleep(150); await sleep(900); };
await hub();
// flood the island in 2 pixel steps from the start, with the game's own rule for where feet fit
console.log(JSON.stringify(await ev(`
  const seen=new Set(),q=[[Math.round(s.px/2)*2,Math.round(s.py/2)*2]],k=(x,y)=>x+','+y;seen.add(k(...q[0]));
  // gates count as walls here, so this proves you can get round them
  const gate=(x,y)=>s.portals.some(p=>Math.abs(x-p.cx)<11&&y>p.base-12&&y<p.base+3);
  while(q.length){const [x,y]=q.pop();for(const [a,b] of [[2,0],[-2,0],[0,2],[0,-2]]){const n=k(x+a,y+b);if(seen.has(n)||!s.free(x+a,y+b)||gate(x+a,y+b))continue;seen.add(n);q.push([x+a,y+b]);}}
  const pts=[...seen].map(t=>t.split(',').map(Number)),near=(x,y,d)=>pts.some(p=>Math.hypot(p[0]-x,p[1]-y)<d),bad=[];
  for(const p of s.portals)if(!near(p.cx,p.base-4,15))bad.push('gate '+p.id);
  for(const g of s.signs)if(!near(g.x,g.y,g.door&&!['codex','honors'].includes(g.door)?10:18))bad.push('sign '+g.name);
  for(const n of s.npcs){if(!near(n.x,n.y,20))bad.push('person '+n.def.name);if(!s.free(n.x,n.y))bad.push('person stands badly '+n.def.name)}
  const V=s.portals.filter(p=>p.p.gate).map(p=>{const o=p.p.gate.out||{x:p.cx,y:p.base+22};return [p.id,o]}).filter(([i,o])=>!near(o.x,o.y,4));
  return {reached:pts.length,bad,badExit:V}`)));
const at = async (x, y, name) => { await ev(`s.px=${x};s.py=${y};s.portals.forEach(p=>p.armed=false)`); await sleep(700); await shot(name); };
await at(418, 244, 'hub-centre'); await at(160, 178, 'hub-west'); await at(640, 208, 'hub-east'); await at(440, 372, 'hub-south'); await at(440, 98, 'hub-north'); await at(742, 306, 'hub-tree');
// really walk with the keys: court to the tavern door, then into the south gate
const where = () => ev(`return timeRift.scene.getScenes(true).map(x=>x.scene.key).join()`);
await hub(); await ev(`s.px=420;s.py=400`); await key('ArrowDown', 3500); console.log('feet', await ev(`return [s.px,s.py,s.busy(),s.leaving]`)); await sleep(2500); console.log('stairs lead to', await where());
await hub({ from: 'tavern' }); console.log('back from the tavern at', await ev(`return [s.px,s.py]`)); await sleep(1500);
await ev(`s.px=420;s.py=362`); await key('ArrowUp', 900); await sleep(2500); console.log('south gate leads to', await where()); await shot('hub-unit1');
await hub({ from: 'unit9b' }); await ev(`s.px=503;s.py=345`); await sleep(300); await key('ArrowUp', 900); await sleep(900); await shot('hub-list');
await hub(); await ev(`s.px=648;s.py=158`); await key('ArrowUp', 900); await sleep(2500); console.log('arena door leads to', await where());
for (const [x, y, n] of [[740, 306, 'codex'], [152, 156, 'honors']]) { await hub(); await ev(`s.px=${x};s.py=${y}`); await sleep(400); await key(' '); await sleep(900); console.log(n, 'opened', await ev(`return !!s.overlay||s.busy()`), await where()); }
// the whole island in one picture
await hub(); await cmd('Emulation.setDeviceMetricsOverride', { width: 1672, height: 940, deviceScaleFactor: 1, mobile: false }); await sleep(600);
await ev(`s.scale.resize(1672,940);s.cameras.main.setViewport(0,0,1672,940).setZoom(2).centerOn(418,235);s.moveCamera=()=>{[s.layer,s.top,s.night,s.fx].forEach(c=>c.setPosition(0,0))};s.hint.setVisible(false);s.children.list.filter(o=>o.depth>=71).forEach(o=>o.setVisible(false))`);
await sleep(1200); await shot('hub-whole');
await done();
