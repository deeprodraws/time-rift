// node coffeehash.mjs : a fingerprint and paint time (ms, processor slowed 4x) of the coffeehouse picture, to prove a faster painter draws the same thing.
import { open, ev, sleep, done, cmd } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 50000);
await open(`http://127.0.0.1:8172/tools/party.html?ch=1`);
await sleep(2500);
await cmd('Page.navigate', { url: 'http://127.0.0.1:8172/tools/party.html?ch=1&k=canals' });
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await cmd('Emulation.setCPUThrottlingRate', { rate: 4 });
console.log(await ev(`const S=timeRift.scene.getScenes(true)[0],A=await import('/src/minigames/party/coffee-art.js');const out=[],h=k=>{const s=S.textures.get(k).getSourceImage(),d=s.getContext('2d').getImageData(0,0,s.width,s.height).data;let v=7;for(let i=0;i<d.length;i++)v=(Math.imul(v,31)+d[i])|0;return v};
const T=(n,f)=>{const t=performance.now();f();out.push(n+' '+Math.round(performance.now()-t))};T('room',()=>A.roomTex(S));T('props',()=>A.propTex(S));T('title',()=>A.titleTex(S));out.push('hash '+h('cof_room')+' '+h('cof_title'));return out.join(', ')`));
await done();
