// One game view and one whole map picture of every area of a chapter.
//   [AREA=a,b] [AT=x,y in tiles] SHOTS=<folder> PORT=<port> node tools/shots/survey.mjs <chapter id>
import fs from 'node:fs';
import { chapter, ev, shot, sleep, done, hush } from './play.mjs';
const cid = process.argv[2], n = cid.split('-')[0];
setTimeout(() => { console.log('TIMEOUT', cid); process.exit(1); }, 420000);
const areas = Object.keys(JSON.parse(fs.readFileSync(`data/chapters/${cid}.json`, 'utf8')).world.areas).filter(a => !process.env.AREA || process.env.AREA.split(',').includes(a));
await chapter(cid);
for (const a of areas) {
  try {
    if (await ev(`return s.state.area`) !== a) { await ev(`const ex=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to==='${a}');s.enterArea('${a}',null,ex&&ex.at)`); await sleep(1000); }
    await hush();
    // stand on the free tile nearest the middle of the map, away from people
    await ev(`const at=${process.env.AT ? `[${process.env.AT}]` : 'null'};let b=null,bd=1e9;const T=16,cx=at?at[0]:s.map.cols/2,cy=at?at[1]:s.map.rows/2;
      for(let y=2;y<s.map.rows-2;y++)for(let x=2;x<s.map.cols-2;x++){const px=x*T+8,py=y*T+12;if(!s.canStep(px,py))continue;let d=Math.hypot(x-cx,y-cy);if(s.npcs.some(p=>Math.hypot((p.x||0)-px,(p.y||0)-py)<22))d+=4;if(d<bd){bd=d;b=[px,py]}}
      if(b){s.px=b[0];s.py=b[1]}`);
    await sleep(900); await hush(); await sleep(250);
    await shot(`${n}-${a}`);
    // whole map: shrink the camera, hide everything that is not part of the map
    await ev(`const c=s.cameras.main,mw=s.map.width*s.Z,mh=s.map.height*s.Z;s._z=c.zoom;s._v=[c.scrollX,c.scrollY];const vw=c.width/c.zoom,vh=c.height/c.zoom;
      s._hid=s.children.list.filter(o=>o.visible&&o.type!=='Container');s._hid.forEach(o=>o.setVisible(false));
      const k=Math.min(vw/mw,vh/mh);c.setZoom(c.zoom*k);s._u=s.moveCamera;s.moveCamera=function(){this.camX=0;this.camY=0;this.layer.setPosition(0,0);this.topLayer.setPosition(0,0)};
      s._f=()=>{c.setZoom(s._z*k);c.centerOn(mw/2,mh/2)};s.events.on('postupdate',s._f)`);
    await sleep(500); await shot(`${n}-${a}-map`);
    await ev(`s.events.off('postupdate',s._f);s.moveCamera=s._u;const c=s.cameras.main;c.setZoom(s._z);c.setScroll(s._v[0],s._v[1]);s._hid.forEach(o=>o.active&&o.setVisible(true))`);
    console.log(cid, a, 'ok');
  } catch (e) { console.log(cid, a, 'FAIL', String(e.message).slice(0, 200)); }
}
await done();
