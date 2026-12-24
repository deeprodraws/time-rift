// Where does any party game's frame go? node gameprof.mjs ch key : 200 frames at full speed, 20 s in.
import { open, ev, sleep, done, cmd } from './play.mjs';
const [ch, k] = process.argv.slice(2); setTimeout(async () => { console.log('took too long'); await done(); }, 55000);
await open(`http://127.0.0.1:8172/tools/party.html?ch=${ch}&k=${k}`);
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`window.P=__learn.party;window.G=timeRift;G.loop.sleep();window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);const R=G.scene.render;G.scene.render=()=>{};P.lobbyAt=0;P.go();window.st=n=>{for(let i=0;i<n;i++){T+=16.7;G.step(T,16.7)}};st(1200);G.scene.render=R;st(20)`);
await cmd('Profiler.enable'); await cmd('Profiler.start'); const t0 = Date.now(); await ev('st(200)'); const ms = Date.now() - t0;
const r = await cmd('Profiler.stop'), p = (r.result || r).profile, self = new Map(), by = new Map(p.nodes.map(n => [n.id, n])); let js = 0;
p.samples.forEach((s, i) => { const f = by.get(s).callFrame, q = f.functionName + ' ' + f.url.split('/').pop() + ':' + f.lineNumber, d = p.timeDeltas[i] / 1000; if (f.functionName[0] !== '(') js += d; self.set(q, (self.get(q) || 0) + d); });
console.log(k, 'per frame', (ms / 200).toFixed(2), 'ms, script', (js / 200).toFixed(2), '|', [...self].filter(a => a[0][0] !== '(').sort((a, b) => b[1] - a[1]).slice(0, 5).map(([q, v]) => (v / 200).toFixed(2) + ' ' + q).join(', ')); await done();
