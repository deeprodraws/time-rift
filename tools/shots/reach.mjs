// Can every person, sign, shard, exit and door of an area be walked to?  SHOTS=.. PORT=.. [DO=js] node tools/shots/reach.mjs <chapter id> <area> [area ...]
import { chapter, ev, done, sleep, hush } from './play.mjs';
const [cid, ...areas] = process.argv.slice(2);
setTimeout(() => { console.log('TIMEOUT'); process.exit(1); }, 150000);
await chapter(cid);
for (const a of areas) {
  await ev(`const ex=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to==='${a}');s.enterArea('${a}',null,ex&&ex.at)`); await sleep(1200); await hush();
  if (process.env.DO) await ev(process.env.DO);
  console.log(a, JSON.stringify(await ev(`const q=[[Math.round(s.px),Math.round(s.py)]],seen=new Set([q[0].join()]),st=4,pts=[];
    while(q.length){const [x,y]=q.pop();pts.push([x,y]);for(const [dx,dy] of [[st,0],[-st,0],[0,st],[0,-st]]){const k=(x+dx)+','+(y+dy);if(!seen.has(k)&&s.free(x+dx,y+dy)){seen.add(k);q.push([x+dx,y+dy])}}}
    const want=[...s.npcs.filter(n=>n.home).map(n=>['person '+n.def.name,n.home.x,n.home.y,20]),...(s.plaques||[]).map(p=>['sign '+p.name,p.x,p.y,16]),...s.shards.map(o=>['shard',o.x,o.y,8]),...s.items.map(o=>['item',o.x,o.y,8]),...s.wisps.map(o=>['wisp',o.x,o.y,11]),...Object.values(s.exits).flat().map(o=>['exit',o.x,o.y,9]),...(s.gate?[['gate',s.gate.x,s.gate.y,12]]:[])];
    return {spots:pts.length,checked:want.length,missed:want.filter(([n,x,y,r])=>!pts.some(p=>Math.hypot(p[0]-x,p[1]-y)<=r)).map(w=>w.slice(0,3))}`)));
}
await done();
