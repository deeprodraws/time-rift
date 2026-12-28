// node elephantsload.mjs [slowdown 4] : what a slow computer waits for: the title card, each story page, and pressing start.
import { open, ev, sleep, done, cmd } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 40000);
await open(`http://127.0.0.1:8172/tools/party.html?ch=1`);
for (let i = 0; i < 100 && !(await ev('return !!(window.timeRift&&window.timeRift.scene.scenes.length)')); i++) await sleep(150);
await sleep(1500); await ev(`window.A=await import('/src/minigames/party/elephants-art.js');window.E=(await import('/src/minigames/party/elephants.js')).elephants;window.S=timeRift.scene.getScenes(true)[0]`);
await cmd('Emulation.setCPUThrottlingRate', { rate: +(process.argv[2] || 4) });
console.log('slowed x' + (process.argv[2] || 4), await ev(`const o=[],m=(n,f)=>{const t=performance.now();f();o.push(n+' '+Math.round(performance.now()-t)+' ms')};m('people and props',()=>A.propTex(S));m('court',()=>A.landTex(S));for(let i=0;i<4;i++)m('page '+(i+1),()=>E.picture(S,i));return o.join(', ')`)); await done();
