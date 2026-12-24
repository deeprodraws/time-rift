// Rift Island check in the real game: can you walk to every gate, door, sign and person, and pictures.
//   SHOTS=<folder> PORT=<port> node tools/shots/hub.mjs
import { open, ev, shot, sleep, key, done, cmd } from './play.mjs';
setTimeout(() => { console.log('TIMEOUT'); process.exit(1); }, 400000);
await open(`http://127.0.0.1:${process.env.PORT || 8099}/?menu`);
await cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 810, deviceScaleFactor: 1, mobile: false });
for (let i = 0; i < 100 && !(await ev(`const b=document.getElementById('sound-off');if(!b)return false;b.click();return document.getElementById('sound-gate').classList.contains('hidden')`)); i++) await sleep(150);
for (let i = 0; i < 400 && !(await ev(`return !!(window.timeRift&&timeRift.scene.isActive('Menu'))`)); i++) await sleep(200);
await ev(`localStorage.setItem('timeRift.hubSeen','1')`);
const hub = async (data = {}) => { await ev(`const m=timeRift.scene.getScenes(true)[0];m.scene.start('Hub',Object.assign({cls:'mage'},${JSON.stringify(data)}))`); for (let i = 0; i < 80 && !(await ev(`const s=timeRift.scene.getScene('Hub');window.s=s;return timeRift.scene.isActive('Hub')&&!!s.player&&!!s.keys`)); i++) await sleep(150); await sleep(900); };
await hub();
// flood the island in 2 pixel steps from the start, with room to spare on both sides of the feet, so no way through is a squeeze
console.log(JSON.stringify(await ev(`
  const seen=new Set(),q=[[Math.round(s.px/2)*2,Math.round(s.py/2)*2]],k=(x,y)=>x+','+y;seen.add(k(...q[0]));
  // gates count as walls here, so this proves you can get round them
  const gate=(x,y)=>s.portals.some(p=>Math.abs(x-p.cx)<11&&y>p.base-12&&y<p.base+3);
  while(q.length){const [x,y]=q.pop();for(const [a,b] of [[2,0],[-2,0],[0,2],[0,-2]]){const n=k(x+a,y+b);if(seen.has(n)||!s.free(x+a-3,y+b)||!s.free(x+a+3,y+b)||gate(x+a,y+b))continue;seen.add(n);q.push([x+a,y+b]);}}
  const pts=[...seen].map(t=>t.split(',').map(Number)),near=(x,y,d)=>pts.some(p=>Math.hypot(p[0]-x,p[1]-y)<d),bad=[];
  for(const p of s.portals)if(!near(p.cx,p.base-4,15))bad.push('gate '+p.id);
  for(const g of s.signs)if(!near(g.x,g.y,g.door&&!['codex','honors'].includes(g.door)?10:18))bad.push('sign '+g.name);
  for(const n of s.npcs){if(!near(n.x,n.y,20))bad.push('person '+n.def.name);if(!s.free(n.x,n.y))bad.push('person stands badly '+n.def.name)}
  const V=s.portals.filter(p=>p.p.gate).map(p=>{const o=p.p.gate.out||{x:p.cx,y:p.base+22};return [p.id,o]}).filter(([i,o])=>!near(o.x,o.y,4));
  return {reached:pts.length,bad,badExit:V}`)));
// walk off the court between every two gates and back, with the game's own walking
console.log('steps:', JSON.stringify(await ev(`
  const go=(x,y)=>{const k=s.keys,up=()=>['LEFT','RIGHT','UP','DOWN'].forEach(q=>k[q].isDown=false);for(let i=0;i<900;i++){up();const dx=x-s.px,dy=y-s.py;if(Math.hypot(dx,dy)<3)return true;if(Math.abs(dx)>1)k[dx>0?'RIGHT':'LEFT'].isDown=true;if(Math.abs(dy)>1)k[dy>0?'DOWN':'UP'].isDown=true;s.walk(16);up();if(s.leaving||s.overlay)return 'pulled into a gate at '+Math.round(s.px)+','+Math.round(s.py);}return 'stuck at '+Math.round(s.px)+','+Math.round(s.py)};
  const out={},ways={southwest:[[306,270],[306,330]],southLeft:[[380,290],[380,362]],southRight:[[461,290],[461,362]],southeast:[[534,270],[534,330]],northwest:[[312,205],[290,194],[244,194]],northeast:[[524,205],[546,194],[592,196]],towerLeft:[[371,190],[371,130]],towerRight:[[465,190],[465,130]],board:[[380,290],[380,362],[240,362],[196,366]],tavern:[[461,290],[461,362],[432,380],[432,482]],pagoda:[[380,290],[380,362],[240,350],[225,320],[222,290],[226,250],[205,195],[154,178],[108,186],[130,162],[154,157]],arena:[[461,290],[461,362],[590,362],[610,330],[620,240],[648,205],[648,152]]};
  for(const w in ways){s.px=418;s.py=250;out[w]=[...ways[w],...ways[w].slice(0,-1).reverse(),[418,250]].map(p=>go(...p)).filter(r=>r!==true);if(!out[w].length)out[w]='ok'}
  // straight lines on one key: over the bridge from the east, and up the arena's stairs from well off the middle
  const hold=(x,y,k,n)=>{s.px=x;s.py=y;for(let i=0;i<n&&!s.leaving;i++){s.keys[k].isDown=true;s.walk(16)}s.keys[k].isDown=false;return [Math.round(s.px),Math.round(s.py)]};
  out.bridgeLeftKey=hold(215,192,'LEFT',95);out.bridgeBack=hold(100,190,'RIGHT',95);out.pagodaUpKey=hold(150,180,'UP',30);out.arenaUpLeft=hold(634,215,'UP',45);out.arenaUpRight=hold(664,215,'UP',45);
  // and into each gate from in front
  for(const p of s.portals){s.px=p.cx;s.py=p.base+12;p.armed=true;const u=s.usePortal;let hit='';s.usePortal=q=>{hit=q.id};for(let i=0;i<60&&!hit;i++){s.keys.UP.isDown=true;s.walk(16)}s.keys.UP.isDown=false;delete s.usePortal;out[p.id]=s.free(p.cx,p.base+12)?hit||'no':'no room in front'}
  return out`)));
if (process.env.QUICK) { await done(); process.exit(0); }
const at = async (x, y, name) => { await ev(`s.px=${x};s.py=${y};s.portals.forEach(p=>p.armed=false)`); await sleep(700); await shot(name); };
await at(418, 244, 'hub-centre'); await at(160, 178, 'hub-west'); await at(640, 208, 'hub-east'); await at(440, 372, 'hub-south'); await at(440, 98, 'hub-north'); await at(742, 306, 'hub-tree');
// really walk with the keys: court to the tavern door, then into the south gate
const where = () => ev(`return timeRift.scene.getScenes(true).map(x=>x.scene.key).join()`);
for (const x of [403, 431, 459]) { await hub(); await ev(`s.px=${x};s.py=400`); await key('ArrowDown', 8000); await sleep(3000); console.log('down the stairs from', x, 'to', await where()); }
await hub(); await ev(`s.px=420;s.py=400`); await key('ArrowDown', 9000); console.log('feet', await ev(`return [s.px,s.py,s.busy(),s.leaving]`)); await sleep(2500); console.log('stairs lead to', await where());
await hub({ from: 'tavern' }); console.log('back from the tavern at', await ev(`return [s.px,s.py]`)); await sleep(1500);
await shot('hub-tavern'); await ev(`s.px=420;s.py=362`); await key('ArrowUp', 5000); await sleep(2500); console.log('south gate leads to', await where()); await shot('hub-unit1');
for (const g of ['unit9', 'unit9b']) { await hub({ from: g }); await ev(`s.portals.find(p=>p.id==='${g}').armed=true;const p=s.portals.find(p=>p.id==='${g}');s.px=p.cx;s.py=p.base+12`); await key('ArrowUp', 900); await sleep(2500); console.log(g, 'gate leads to', await where()); }
await hub(); await ev(`s.px=648;s.py=175`); await key('ArrowUp', 4000); await sleep(4000); console.log('arena door leads to', await where());
for (const [x, y, n] of [[740, 306, 'codex'], [152, 156, 'honors']]) { await hub(); await ev(`s.px=${x};s.py=${y}`); await sleep(400); await key(' '); await sleep(900); console.log(n, 'opened', await ev(`return !!s.overlay||s.busy()`), await where()); }
// the whole island in one picture
await hub(); await cmd('Emulation.setDeviceMetricsOverride', { width: 1672, height: 1100, deviceScaleFactor: 1, mobile: false }); await sleep(3000);
await ev(`s.scale.resize(1672,1100);s.cameras.main.setViewport(0,0,1672,1100).setZoom(2).centerOn(418,275);s.moveCamera=()=>{[s.layer,s.top,s.night,s.fx].forEach(c=>c.setPosition(0,0))};s.hint.setAlpha(0);s.labels.forEach(l=>l.root.destroy());s.labels=[];s.children.list.filter(o=>o.depth>=100).forEach(o=>o.setAlpha(0));s.children.list.filter(o=>o.depth>=71).forEach(o=>o.setVisible(false))`);
await sleep(3500); await shot("hub-whole");
await done();
