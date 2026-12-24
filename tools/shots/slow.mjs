// How heavy is a party game on a slow computer? node slow.mjs ch key [slowdown 6] [seconds into the game, 20]
// Slows the processor down with Chrome's own throttle and times whole frames: game code and drawing commands.
import { open, ev, sleep, done, cmd } from './play.mjs';
const quit = setTimeout(async () => { console.log('took too long'); await done(); }, 57000), [ch, k, slow = '6', at = '20'] = process.argv.slice(2);
await open(`http://127.0.0.1:8172/tools/party.html?ch=${ch}&k=${k}`);
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`window.P=__learn.party;window.G=timeRift;G.loop.sleep();window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);const R=G.scene.render;G.scene.render=()=>{};P.lobbyAt=0;P.go();
const real=P.frame.bind(P);window.st=n=>{for(let i=0;i<n;i++){T+=16.7;G.step(T,16.7)}};st(${at}*60);G.scene.render=R;st(20);
const gl=G.renderer.gl;window.calls=0;if(gl)for(const f of ['drawArrays','drawElements']){const o=gl[f].bind(gl);gl[f]=(...a)=>{calls++;return o(...a)}}`);
await cmd('Emulation.setCPUThrottlingRate', { rate: +slow });
const r = JSON.parse(await ev(`const R=G.scene.render,time=async n=>{const a=[];for(let i=0;i<n;i++){const t=performance.now();T+=16.7;G.step(T,16.7);a.push(performance.now()-t);if(i%20===19)await new Promise(r=>setTimeout(r,0))}a.mean=a.reduce((x,y)=>x+y,0)/n;a.sort((x,y)=>x-y);return a};
calls=0;const all=await time(120),c=calls/120;G.scene.render=()=>{};const code=await time(120);G.scene.render=R;let live=0;const count=o=>{if(o.visible===false||o.alpha===0)return;if(o.list)o.list.forEach(count);else live++};P.S.children.list.forEach(count);
const q=(a,p)=>+a[Math.floor(a.length*p)].toFixed(1);return JSON.stringify({gl:!!G.renderer.gl,all:+all.mean.toFixed(1),all95:q(all,.95),code:+code.mean.toFixed(1),code95:q(code,.95),calls:Math.round(c),live})`));
console.log(`${k.padEnd(10)} x${slow}: frame ${r.all} ms (bad ones ${r.all95}), game code ${r.code} (${r.code95}), ${r.calls} draw calls, ${r.live} pictures shown${r.gl ? '' : ', canvas'}`);
clearTimeout(quit); await cmd('Emulation.setCPUThrottlingRate', { rate: 1 }); await done();
