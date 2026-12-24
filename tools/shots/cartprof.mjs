// Where does a cart race frame go? node cartprof.mjs : a processor profile of 200 frames, plus pictures by kind.
import { open, ev, sleep, done, cmd } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 57000);
await open('http://127.0.0.1:8172/tools/party.html?ch=1&k=cuneiform');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`window.P=__learn.party;window.G=timeRift;G.loop.sleep();window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);const R=G.scene.render;G.scene.render=()=>{};P.lobbyAt=0;P.go();window.st=n=>{for(let i=0;i<n;i++){T+=16.7;G.step(T,16.7)}};st(1200);G.scene.render=R;st(20)`);
await cmd('Profiler.enable'); await cmd('Profiler.start'); const t0 = Date.now(); await ev('st(200)'); const ms = Date.now() - t0;
const r = await cmd('Profiler.stop'), p = (r.result || r).profile, self = new Map(), by = new Map(p.nodes.map(n => [n.id, n]));
p.samples.forEach((s, i) => { const f = by.get(s).callFrame, k = f.functionName + ' ' + f.url.split('/').pop() + ':' + f.lineNumber; self.set(k, (self.get(k) || 0) + p.timeDeltas[i] / 1000); });
console.log('per frame', (ms / 200).toFixed(2), 'ms'); [...self].sort((a, b) => b[1] - a[1]).slice(0, 16).forEach(([k, v]) => console.log((v / 200).toFixed(3), k));
console.log(await ev(`const n={};P.V.out.forEach(i=>{const k=i.texture.key.replace(/_w_.*/,'_wall').replace(/road.*/,'road');n[k]=(n[k]||0)+1});return JSON.stringify({all:P.V.out.length,wall:n.carts_wall,road:n.carts_road})`)); await done();
