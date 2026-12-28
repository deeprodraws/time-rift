// node dragonload.mjs : speed with four dragons at full length, all running: script and graphics per frame, then what a computer
// four times slower waits for: the title card, each story page, and pressing start.
import { open, ev, sleep, done, cmd } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 55000);
await open(`http://127.0.0.1:8172/tools/party.html?ch=20&k=names`);
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`window.P=__learn.party;P.pages=null;window.G=timeRift;G.loop.sleep();window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);window.R=G.scene.render;G.scene.render=()=>{};P.lobbyAt=0;P.go();
window.st=n=>{for(let i=0;i<n;i++){T+=16.7;const k=P.keys,s=Math.floor(P.t/1.1)%4;k.ArrowRight=s===0;k.ArrowDown=s===1;k.ArrowLeft=s===2;k.ArrowUp=s===3;P.players.forEach(p=>{p.len=10;p.lit=0x5a5a});G.step(T,16.7)}};st(420);G.scene.render=R;st(20)`);
await cmd('Profiler.enable'); await cmd('Profiler.start'); const t0 = Date.now(); await ev('st(250)'); const ms = Date.now() - t0;
const r = await cmd('Profiler.stop'), p = (r.result || r).profile, self = new Map(), by = new Map(p.nodes.map(n => [n.id, n])); let js = 0;
p.samples.forEach((s, i) => { const f = by.get(s).callFrame, q = f.functionName + ' ' + f.url.split('/').pop() + ':' + f.lineNumber, d = p.timeDeltas[i] / 1000; if (f.functionName[0] !== '(') js += d; self.set(q, (self.get(q) || 0) + d); });
console.log('four long dragons: per frame', (ms / 250).toFixed(2), 'ms, script', (js / 250).toFixed(2), '|', [...self].filter(a => a[0][0] !== '(').sort((a, b) => b[1] - a[1]).slice(0, 6).map(([q, v]) => (v / 250).toFixed(2) + ' ' + q).join(', '));
console.log('graphics', await ev(`const g=G.renderer.gl,fin=()=>g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));st(5);fin();const t=performance.now();st(80);fin();return ((performance.now()-t)/80).toFixed(1)+' ms a frame, pieces on screen '+P.actors.list.filter(m=>m.visible).length`));
await ev(`P.leave(false);const S=timeRift.scene.getScenes(true)[0],T=S.textures;for(const k of T.getTextureKeys())if(/^dr_|^drc/.test(k))T.remove(k);window.S=S;window.A=await import('/src/minigames/party/dragon-art.js');window.E=(await import('/src/minigames/party/dragon.js')).dragon`);
await cmd('Emulation.setCPUThrottlingRate', { rate: 4 });
console.log('slowed x4', await ev(`const o=[],m=(n,f)=>{const t=performance.now();f();o.push(n+' '+Math.round(performance.now()-t)+' ms')};m('title card',()=>E.sky(S));for(let i=0;i<4;i++)m('page '+(i+1),()=>E.picture(S,i));return o.join(', ')`)); await done();
