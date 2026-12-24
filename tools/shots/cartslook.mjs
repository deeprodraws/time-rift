// node cartslook.mjs : close looks at the moments that matter (ox, wrong arch, great gate), and how long building and drawing take
import fs from 'node:fs';
const DIR = process.env.SHOTS.replace(/\\/g, '/') + '/lf/';
import { open, ev, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 400)); await done(); });
await open('http://127.0.0.1:8172/tools/party.html?ch=1&k=cuneiform');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`const P=window.P=__learn.party;window.G=timeRift;G.loop.sleep();P.lobbyAt=0;P.go();window.T=performance.now();window.R0=G.scene.render;G.scene.render=()=>{};
window.adv=s=>{for(let i=0;i<s*60;i++){T+=1000/60;G.step(T,1000/60)}};window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};adv(3.6)`);
const snap = async n => fs.writeFileSync(DIR + n + '.png', Buffer.from((await ev('return grab()')).split(',')[1], 'base64'));
const jump = (s, x, n) => ev(`P.me.s=${s};P.me.lx=${x};P.me.vx=0;P.me.next=${n};P.me.spin=P.me.slowT=0;P.game.deal(P,P.me);P.game.words(P);P.note.setVisible(false);P.players.forEach((p,i)=>{if(!p.me){p.s=${s}+60+i*90;p.lx=[-130,0,130,60][i];p.next=${n};p.spin=0;P.game.deal(P,p)}});P.camx=${x}`);
await jump('P.course.traps.find(h=>h.k==="ox").s-560', 'P.course.traps.find(h=>h.k==="ox").x', 2); for (let i = 0; i < 4; i++) { await ev('adv(.33)'); await snap('k_ox' + i); }
for (const g of [3, 4, 5]) { await jump(`P.gates[${g}].s-150`, '0', g); await ev(`P.me.opts=P.me.opts.filter(o=>o!==P.asks[${g}]);P.me.opts.splice(${g % 2 ? 2 : 0},0,P.asks[${g}]);`); await ev('adv(.75)'); await snap('k_wrong' + g); await ev('adv(.6)'); await snap('k_wrong' + g + 'b'); }
await jump('P.gates[6].s-260', '136', 6); await ev(`P.me.opts=P.me.opts.filter(o=>o!==P.asks[6]);P.me.opts.push(P.asks[6]);adv(.5)`); await snap('k_r0'); await ev('adv(.5)'); await snap('k_r1');
await ev('P.t=70'); await jump('P.course.END-900', '0', 10); await ev('adv(.6)'); await snap('k_end0'); await ev('adv(1)'); await snap('k_end1'); await ev('adv(2)'); await snap('k_end2');
console.log(await ev(`const a=performance.now();for(let i=0;i<120;i++){T+=16;P.t=30;P.game.draw(P,.016)}const d=(performance.now()-a)/120;const sh=P.V.show;P.V.show=()=>{};const a2=performance.now();for(let i=0;i<120;i++)P.game.draw(P,.016);const js=(performance.now()-a2)/120;P.V.show=sh;return 'js only '+js.toFixed(2)+' draw ms '+d.toFixed(2)+' pictures '+P.V.n`));
// how long painting everything takes, from nothing
console.log(await ev(`const m=await import('./src/minigames/party/carts-art.js');const S=P.S;const ks=S.textures.getTextureKeys().filter(k=>k.startsWith('carts_'));ks.forEach(k=>S.textures.remove(k));const T0={};let last=performance.now();const a=last;const add=S.textures.createCanvas;S.textures.createCanvas=function(k,w,h){const n=performance.now();T0[this._k]=(n-last);last=n;this._k=k;return add.call(this,k,w,h)};m.paintAll(S);console.log(1);return 'paint ms '+Math.round(performance.now()-a)+' textures '+ks.length+' '+Object.entries(T0).sort((a,b)=>b[1]-a[1]).slice(0,14).map(e=>e[0]+':'+e[1].toFixed(0)).join(' ')`));
await done();
