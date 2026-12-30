// node nationload.mjs : how long painting the city takes, with the processor slowed 4 times.
import { open, ev, cmd, sleep, done } from './play.mjs';
setTimeout(done, 56000);
await open(`http://127.0.0.1:8172/tools/party.html?ch=28&k=ghana`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.timeRift&&timeRift.scene.scenes.length&&window.__learn)`)); i++) await sleep(150);
await cmd('Emulation.setCPUThrottlingRate', { rate: 4 });
console.log(await ev(`const m=await import('/src/minigames/party/nation-art.js'),S=timeRift.scene.getScenes(true)[0],t=performance.now();m.paintAll(S);return Math.round(performance.now()-t)+' ms'`));
await done();
