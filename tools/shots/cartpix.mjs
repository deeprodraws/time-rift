// Exact pictures of the cart race street at fixed places, to compare drawing changes. node cartpix.mjs name
import fs from 'node:fs'; import { open, ev, sleep, done } from './play.mjs';
const [name] = process.argv.slice(2), dir = process.env.SHOTS;
setTimeout(async () => { console.log('took too long'); await done(); }, 50000);
await open('http://127.0.0.1:8172/tools/party.html?ch=1&k=cuneiform');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`timeRift.loop.sleep()`);
const list = JSON.parse(await ev(`const A=await import('/src/minigames/party/carts-art.js'),{carts}=await import('/src/minigames/party/carts.js'),S=__learn.party.S;let r=5;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
const R=Math.random;Math.random=rnd;const P0=carts.course?0:0;const C=carts.plan(rnd);const V=new A.Street(S,C),T=S.textures.addDynamicTexture('cmp',480,270),out=[];
for(const s of [640,3500,7400,12000,17000,21000,27000,31000]){V.cam={s,x:s%90-45,y:0,dx:0};carts.scene(V,s/400,[],.4);V.show(T);out.push(await new Promise(k=>T.snapshot(i=>k(i.src))))}Math.random=R;return JSON.stringify(out)`));
list.forEach((d, i) => fs.writeFileSync(`${dir}/${name}_${i}.png`, Buffer.from(d.split(',')[1], 'base64'))); console.log(list.length, 'pictures'); await done();
