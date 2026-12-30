// node still.mjs [name] : saves tools/stills/NAME.js as a picture, 3 times its size, in SHOTS
import fs from 'fs'; import { open, ev, sleep, done } from './play.mjs';
process.on('uncaughtException', async e => { console.log('failed:', String(e).slice(0, 500)); await done(); }); setTimeout(async () => { console.log('took too long'); await done(); }, 45000);
const n = process.argv[2] || 'london'; await open('http://127.0.0.1:8172/tools/party.html?ch=24&k=britain'); for (let i = 0; i < 80 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
const url = await ev(`const S=__learn.party.S,m=await import('/tools/stills/${n}.js');m.still(S);const im=S.textures.get('still_${n}').getSourceImage(),c=document.createElement('canvas');c.width=im.width*3;c.height=im.height*3;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/png')`);
fs.writeFileSync(process.env.SHOTS + '/' + n + '.png', Buffer.from(url.split(',')[1], 'base64')); await done();
