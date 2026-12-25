// Finds every animal standing or walking in the running game and photographs it where it is.
//   [AREA=a,b] SHOTS=<folder> PORT=<port> node tools/shots/wild.mjs <chapter id>
// Pictures go to lf/w-<chapter>-<area>-<view>.png, and lf/w-<chapter>.json says where the animals are in them (contact.py style crops).
import fs from 'node:fs';
import { chapter, ev, shot, sleep, done, hush } from './play.mjs';
const cid = process.argv[2], n = cid.split('-')[0], out = [];
setTimeout(() => { console.log('TIMEOUT', cid); process.exit(1); }, 80000);
const areas = Object.keys(JSON.parse(fs.readFileSync(`data/chapters/${cid}.json`, 'utf8')).world.areas).filter(a => !process.env.AREA || process.env.AREA.split(',').includes(a));
await chapter(cid);
const [VW, VH] = JSON.parse(await ev(`return JSON.stringify([s.VW,s.VH])`)); console.log(n, 'view', VW, VH);
for (const a of areas) {
  try {
    if (await ev(`return s.state.area`) !== a) { await ev(`const ex=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to==='${a}');s.enterArea('${a}',null,ex&&ex.at)`); await sleep(700); }
    await hush(); await sleep(300);
    const list = JSON.parse(await ev(`const rx=/^(k_(ox|sheep|goat|pig|mule)|n_(dog|donkey)|ch1_goat|q_(sheep|cow|horse)|m_(camel|ox|game)|v_buffalo|[il]_llama|r_(horse|grey|cow|sleigh|carriage)|y_polo|la_pen|z_donkey|h_camel|c4_(pony|horse)|c7_(camel|goat|cow)|c9_(giraffe|zebra|ostrich)|c10_sheep|c12_llama|c14_horse|c18_cattle|c19_(mules|cattle)|c20_camel|camel|sheep|goat|ox|game)(B|_w|_a|_b|_s|_1)?$/;
      return JSON.stringify([...s.layer.list,...s.topLayer.list].filter(o=>o.visible&&o.texture&&rx.test(o.texture.key)).map(o=>({k:o.texture.key,x:Math.round(o.x),y:Math.round(o.y),w:o.width,h:o.height})))`));
    const hid = await ev(`const L=s.layer.list,A=/^(k_(ox|sheep|goat|pig|mule)|n_donkey|q_(sheep|cow|horse)|m_(camel|ox)|v_buffalo|[il]_llama|r_(horse|grey|cow)|la_pen|z_donkey|c7_camel|c14_horse|c12_llama)(_w)?$/,W=new Set(s.walkers.map(w=>w.img)),B=o=>({x0:o.x-o.width*o.originX+3,x1:o.x+o.width*(1-o.originX)-3,y0:o.y-o.height*o.originY+4,y1:o.y});
      return L.filter(o=>o.visible&&o.texture&&!W.has(o)&&o.width<34&&o.height<44&&o.height>24&&s.textures.exists(o.texture.key.replace(/_w$/,'')+'_u')&&o!==s.player).map(o=>{const b=B(o);let c=0;L.filter(q=>q.visible&&q.texture&&A.test(q.texture.key)&&!W.has(q)&&(q.zy||q.y)>(o.zy||o.y)).forEach(q=>{const d=B(q),w=Math.min(b.x1,d.x1)-Math.max(b.x0,d.x0),h=Math.min(b.y1,d.y1)-Math.max(b.y0,d.y0);if(w>0&&h>0)c=Math.max(c,w*h/((b.x1-b.x0)*(b.y1-b.y0)))});return c>0.35?o.texture.key+'@'+Math.round(o.x)+','+Math.round(o.y)+' '+Math.round(c*100)+'%':''}).filter(Boolean).join(' ')`);
    if (hid) console.log(n, a, 'HIDDEN BEHIND AN ANIMAL:', hid);
    let left = list.slice(), v = 0;
    while (left.length && v < 6 && !process.env.QUICK) {   // as few views as will show them all
      const f = left[0], cx = Math.max(0, f.x - VW / 2), cy = Math.max(0, f.y - VH * 0.6), here = left.filter(o => o.x > cx + 40 && o.x < cx + VW - 40 && o.y > cy + 60 && o.y < cy + VH - 12 || o === f);
      await ev(`s._m=s._m||s.moveCamera;s.moveCamera=function(){const p=[this.px,this.py];this.px=${cx + VW / 2};this.py=${cy + VH / 2 + 8};s._m.call(this);[this.px,this.py]=p}`);
      await sleep(160); const at = JSON.parse(await ev(`return JSON.stringify([s.camX,s.camY])`)); await shot(`w-${n}-${a}-${v}`);
      here.forEach(o => out.push({ pic: `w-${n}-${a}-${v}.png`, a, ...o, vw: VW, vh: VH, x: o.x - at[0], y: o.y - at[1] })); left = left.filter(o => !here.includes(o)); v++;
    }
    await ev(`if(s._m){s.moveCamera=s._m;s._m=null}`); console.log(n, a, list.length ? [...new Set(list.map(o => o.k.replace(/_[wabs1]$/, '')))].join(' ') : '-');
  } catch (e) { console.log(n, a, 'FAIL', String(e.message).slice(0, 200)); }
}
fs.writeFileSync(`${process.env.SHOTS}/lf/w-${n}.json`, JSON.stringify(out)); await done();
