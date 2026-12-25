// node spots_dump.mjs CH out.json : every tile you can really walk to, per area, by the game's own collision test
import { chapter, ev, done, sleep } from './play.mjs'; import fs from 'node:fs';
process.on('uncaughtException', async e => { console.log('CRASH ' + String(e.stack).slice(0, 300)); await done(); });
const id = process.argv[2], out = {};
await chapter(id);
for (const a of await ev('return Object.keys(s.world.areas)')) {
  await ev(`const ex=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to==='${a}');s.enterArea('${a}',null,ex&&ex.at)`); await sleep(500);
  out[a] = await ev(`const q=[[Math.floor(s.px/16),Math.floor((s.py-1)/16)]],seen=new Set();while(q.length){const [x,y]=q.pop(),k=x+','+y;if(seen.has(k)||!s.free(x*16+8,y*16+14))continue;seen.add(k);
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let ok=true;for(let i=4;i<16;i+=4)if(!s.free(x*16+8+dx*i,y*16+14+dy*i))ok=false;if(ok)q.push([x+dx,y+dy])}}
    return {start:[Math.floor(s.px/16),Math.floor((s.py-1)/16)],free:[...seen],npcs:s.npcs.map(n=>[Math.floor(n.x/16),Math.floor((n.y-1)/16)]).filter(n=>n[0]>=0),shards:s.shards.map(n=>[Math.floor(n.x/16),Math.floor((n.y-1)/16)]),exits:Object.values(s.exits).flat().map(e=>[e.tx,e.ty]),plaques:(s.plaques||[]).map(n=>[Math.floor(n.x/16),Math.floor((n.y-1)/16)]),gate:s.gate?[Math.floor(s.gate.x/16),Math.floor((s.gate.y-1)/16)]:null,w:s.map.cols,h:s.map.rows}`);
}
fs.writeFileSync(process.argv[3], JSON.stringify(out)); await done();
