// Peter's Beard Shop: how long each picture takes on a slowed-down processor, then the start itself. node barberload.mjs [slowdown 4]
import { open, ev, sleep, done, cmd } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 50000);
await open('http://127.0.0.1:8172/tools/party.html?ch=1&k=firedrill');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await sleep(2500); await cmd('Emulation.setCPUThrottlingRate', { rate: +(process.argv[2] || 4) });
console.log(await ev(`const S=__learn.party.S,A=await import('/src/minigames/party/barber-art.js'),{barber}=await import('/src/minigames/party/barber.js');let t=performance.now();A.skyTex(S);const o=['sky '+Math.round(performance.now()-t)];let sum=0;A.jobs(S).forEach((f,i)=>{t=performance.now();f();const d=performance.now()-t;sum+=d;o.push(i+' '+Math.round(d))});return 'jobs '+Math.round(sum)+' ms | '+o.join(', ')`));
await cmd('Emulation.setCPUThrottlingRate', { rate: 1 }); await ev(`__learn.party.leave(false)`).catch(() => {});
await open('http://127.0.0.1:8172/tools/party.html?ch=14&k=beards');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await sleep(5000); await cmd('Emulation.setCPUThrottlingRate', { rate: +(process.argv[2] || 4) });
console.log('pressing start', await ev(`const P=__learn.party;P.lobbyAt=0;const t=performance.now();P.go();return Math.round(performance.now()-t)+' ms'`));
await done();
