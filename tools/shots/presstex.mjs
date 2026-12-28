// node presstex.mjs out key,key,...  [scale] : puts Press Photographer pictures side by side, saved in SHOTS/lf
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [out, keys, scale = '1', wide = '1100'] = process.argv.slice(2);
setTimeout(async () => { console.log('took too long', errs.slice(0, 3)); await done(); }, 50000);
for (const w of ['unhandledRejection', 'uncaughtException']) process.on(w, async e => { console.log('failed:', String(e).slice(0, 900), errs.slice(0, 3)); await done(); });
await open('http://127.0.0.1:8172/tools/party.html?ch=24&k=zones');
for (let i = 0; i < 200 && !(await ev('return !!(window.timeRift&&timeRift.scene.getScenes(true)[0])')); i++) await sleep(150);
await sleep(800);
const r = await ev(`const S=timeRift.scene.getScenes(true)[0],A=await import('/src/minigames/party/press-art.js');const t0=performance.now();A.titleTex(S);for(let i=0;i<3;i++)A.pageTex(S,i);const ms=A.BITES.map(f=>{const t=performance.now();f(S);return Math.round(performance.now()-t)});const ks='${keys}'.split(',').flatMap(k=>k.endsWith('*')?S.textures.getTextureKeys().filter(q=>q.startsWith(k.slice(0,-1))):[k]);
let x=4,y=4,rh=0;const c=document.createElement('canvas');c.width=${wide};c.height=1400;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#8a94a4';g.fillRect(0,0,c.width,c.height);const z=${scale};
for(const k of ks){const im=S.textures.get(k).getSourceImage();const w=im.width*z,h=im.height*z;if(x+w>c.width){x=4;y+=rh+4;rh=0}g.drawImage(im,x,y,w,h);x+=w+4;rh=Math.max(rh,h)}const o=document.createElement('canvas');o.width=c.width;o.height=Math.min(1400,y+rh+4);o.getContext('2d').drawImage(c,0,0);return [JSON.stringify(ms),o.toDataURL('image/png')]`);
console.log(r[0]); fs.writeFileSync(DIR + out + '.png', Buffer.from(r[1].split(',')[1], 'base64')); await done();
