// node cityload.mjs [nation|spy|march|britain] : with the processor slowed 4 times, how long does painting Save the City or Run the Country take, and one frame of its own work?
import { open, ev, cmd, sleep, done } from './play.mjs';
const G = process.argv[2] === 'britain' ? [24, 'britain', 'britain', 'bb'] : process.argv[2] === 'march' ? [23, 'march', 'march', 'lm'] : process.argv[2] === 'spy' ? [18, 'spy', 'spy', 'sp'] : process.argv[2] === 'nation' ? [28, 'lead', 'nation', 'nat'] : [26, 'airlift', 'city', 'cb'];
setTimeout(async () => { console.log('took too long'); await done(); }, 110000);
await open(`http://127.0.0.1:8172/tools/party.html?ch=${G[0]}&k=${G[1]}`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.G=timeRift;G.loop.sleep();window.R0=G.scene.render;G.scene.render=()=>{};window.P=__learn.party`); await sleep(500);
for (let i = 0; i < 20 && !(await ev(`P.askGo();return P.phase==='play'`)); i++) await sleep(100);
await cmd('Emulation.setCPUThrottlingRate', { rate: 4 });
console.log(await ev(`P.t+=${{ march: 12, britain: 36 }[G[1]] || 62};let T=performance.now();for(let i=0;i<30;i++)P.frame(1/60);let t=performance.now();for(let i=0;i<300;i++)P.frame(1/60);return P.phase+' one frame, slowed: '+((performance.now()-t)/300).toFixed(2)+' ms at '+P.t.toFixed(0)+' s'`));
console.log(await ev(`const m=await import('/src/minigames/party/${G[2]}-art.js'),S=P.S;S.textures.getTextureKeys().filter(k=>/^${G[3]}_/.test(k)&&!/kid|folk|soldier|lender|speaker|title|m\\d$|sol|_f\d/.test(k)).forEach(k=>S.textures.remove(k));const t=performance.now();m.paintAll(S);return 'painting, slowed: '+Math.round(performance.now()-t)+' ms'`));
await done();
