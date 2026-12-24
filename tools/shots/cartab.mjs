// Old street drawing against new, taking turns in one race. node cartab.mjs [slowdown 1]
// "script" leaves out the graphics card (which is faked in software here); "whole" waits for it.
import { open, ev, sleep, done, cmd } from './play.mjs';
const slow = +(process.argv[2] || 1); setTimeout(async () => { console.log('took too long'); await done(); }, 57000);
await open('http://127.0.0.1:8172/tools/party.html?ch=1&k=cuneiform');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`window.P=__learn.party;window.G=timeRift;G.loop.sleep();window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);const R=G.scene.render;G.scene.render=()=>{};P.lobbyAt=0;P.go();window.st=n=>{for(let i=0;i<n;i++){T+=16.7;G.step(T,16.7)}};st(900);G.scene.render=R;window.SH=P.V.sheets;window.mode=m=>{P.V.sheets=m==='old'?null:SH;st(8)};
window.fin=()=>{const g=G.renderer.gl;g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))}`);
await cmd('Emulation.setCPUThrottlingRate', { rate: slow }); await cmd('Profiler.enable');
const sum = { old: [0, 0, 0], new: [0, 0, 0] };
for (let r = 0; r < 12; r++) for (const m of ['old', 'new']) {
  await ev(`mode('${m}');fin()`); await cmd('Profiler.start'); const ms = await ev('const t=performance.now();st(20);fin();return performance.now()-t');
  const q = await cmd('Profiler.stop'), p = (q.result || q).profile, by = new Map(p.nodes.map(n => [n.id, n.callFrame])); let js = 0;
  p.samples.forEach((s, i) => { const f = by.get(s); if (f.functionName[0] !== '(' && !/readPixels/.test(f.functionName)) js += p.timeDeltas[i] / 1000; }); sum[m][0] += js; sum[m][1] += ms; sum[m][2] += 20;
}
for (const m in sum) console.log(`x${slow} ${m}: script ${(sum[m][0] / sum[m][2]).toFixed(2)} ms, whole ${(sum[m][1] / sum[m][2]).toFixed(2)} ms a frame`); await done();
