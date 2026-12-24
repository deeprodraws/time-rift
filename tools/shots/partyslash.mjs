// Real mouse on Rift Slash: a slow move over a shard must not cut it, a fast sweep must.
import { open, ev, sleep, done, cmd } from './play.mjs';
setTimeout(done, 55000);
await open('http://127.0.0.1:8172/tools/party.html?ch=26&k=plan');
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.P=__learn.party;P.lobbyAt=0;P.go()`);
const mv = (x, y) => cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(x * 2), y: Math.round(y * 2) });
const shard = async () => { for (let i = 0; i < 200; i++) { const s = JSON.parse(await ev(`const s=P.shards.find(s=>s.t>1&&s.t<2.2&&s.good);return JSON.stringify(s?{x:s.x,y:s.y,n:P.got,left:P.lives}:null)`)); if (s) return s; await sleep(60); } };
const box = await ev(`const r=timeRift.canvas.getBoundingClientRect();return [r.left,r.top,r.width]+''`); console.log('canvas', box);
let s = await shard(); await mv(s.x, s.y); await sleep(300); s = JSON.parse(await ev(`return JSON.stringify({n:P.got,x:${s.x},y:${s.y}})`));
for (let i = 0; i < 12; i++) { const q = JSON.parse(await ev(`const s=P.shards.find(s=>s.good);return JSON.stringify(s?{x:s.x,y:s.y}:null)`)); if (q) await mv(q.x + (i % 2) * 2, q.y); await sleep(110); }
console.log('slow move cuts:', (await ev('return P.got')) - s.n);
s = await shard(); await mv(s.x - 80, s.y); await sleep(20); const y = +(await ev(`const q=P.shards.find(q=>q.good);return q?q.y:${s.y}`)), x = +(await ev(`const q=P.shards.find(q=>q.good);return q?q.x:${s.x}`));
for (let i = -3; i <= 3; i++) await mv(x + i * 28, y);
await sleep(100); console.log('fast sweep cuts:', (await ev('return P.got')) - s.n, 'score', await ev('return P.me.score'));
await done();
