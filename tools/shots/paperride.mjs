// node paperride.mjs : pictures of the four riders in all eight directions, big, plus the dog, people and small things.
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 50000);
await open(`http://127.0.0.1:8172/tools/party.html?ch=22&k=peace`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
const d = await ev(`const S=__learn.party.S,A=await import('/src/minigames/party/paper-art.js');A.propTex(S);const c=document.createElement('canvas');c.width=960;c.height=700;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#8c92ba';g.fillRect(0,0,960,700);
const im=k=>S.textures.get(k).getSourceImage(),Z=2.5;['knight','archer','mage','healer'].forEach((cl,j)=>{const b=im(A.bikeTex(S,j,cl)),h=im('hero_'+cl+'_8');for(let d=0;d<8;d++){const flip=d>2&&d<6,pose=[2,3,4,3,2,1,0,1][d],f=(d+j)%4;const X=60+d*118,Y=110+j*118;const part=fr=>{g.save();g.translate(X,Y);g.scale(flip?-Z:Z,Z);g.drawImage(b,pose*48,(f+fr*4)*44,48,44,-24,-40,48,44);g.restore()};part(0);const w=h.width/5,q=h.height/8;const ox=pose===2?(flip?2:-2):0;g.drawImage(h,0,d*q,w,q-7,X+(ox-w/2)*Z,Y-(7+q)*Z,w*Z,(q-7)*Z);part(1)}});
let x=6;const row=(ks,y,z)=>{x=6;for(const k of ks){const i=im(k);g.drawImage(i,x,y,i.width*z,i.height*z);x+=i.width*z+8}};row(['pp_dog0','pp_dog1','pp_dog2','pp_dove0','pp_dove1','pp_dove2','pp_t0','pp_t1','pp_t2','pp_t3','pp_t4','pp_roll0','pp_flat','pp_tram'],500,2.5);row([0,1,2,3,4,5,6,7].map(i=>'pp_man'+i+'_'+i%2),580,2.5);row(['Clemenceau','Lloyd George','Woodrow Wilson','German delegates','Japan','Ho Chi Minh','China','Arabs','U.S. Congress','Russian Bolsheviks'].map(n=>A.iconTex(S,n)),672-70,0.01);
let k=0;for(const n of ['Lloyd George','Japan','China','Arabs','U.S. Congress','Russian Bolsheviks']){const i=im(A.iconTex(S,n));g.drawImage(i,500+k++*76,590,70,70)}return c.toDataURL()`);
fs.writeFileSync(process.env.SHOTS + '/lf/pp_ride.png', Buffer.from(d.split(',')[1], 'base64')); 
// four riders in the square, and the longest explanation
const f = await ev(`const P=__learn.party;P.game.rivals=3;while(P.pages)P.pages.key('Space');P.lobbyAt=0;P.go();const G=timeRift;G.loop.sleep();let T=performance.now();for(let i=0;i<620;i++){T+=16.7;G.step(T,16.7)}P.game.say(P,P.spec.pairs.map(q=>q.why).sort((a,b)=>b.length-a.length)[0],'#1f5a34',9);for(let i=0;i<20;i++){T+=16.7;G.step(T,16.7)}const u=G.canvas.toDataURL();P.game.rivals=1;return u`);
fs.writeFileSync(process.env.SHOTS + '/lf/pp_four.png', Buffer.from(f.split(',')[1], 'base64')); await done();
