// Graphics work per frame, for comparing games with each other (the graphics card is faked in software). node gpu.mjs ch key
import { open, ev, sleep, done } from './play.mjs';
const [ch, k] = process.argv.slice(2); setTimeout(async () => { console.log('took too long'); await done(); }, 40000);
await open(`http://127.0.0.1:8172/tools/party.html?ch=${ch}&k=${k}`);
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
console.log(k, await ev(`const P=__learn.party,G=timeRift;G.loop.sleep();let T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);const R=G.scene.render;G.scene.render=()=>{};P.lobbyAt=0;P.go();const st=n=>{for(let i=0;i<n;i++){T+=16.7;G.step(T,16.7)}};st(900);G.scene.render=R;
const g=G.renderer.gl,fin=()=>g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));st(10);fin();const t=performance.now();st(80);fin();return ((performance.now()-t)/80).toFixed(1)+' ms, canvas '+G.canvas.width+'x'+G.canvas.height`)); await done();
