// node cranelook.mjs [set all|pages|play|day|end|odd] [tag] : Harbor Crane pictures, saved in SHOTS/lf
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [set = 'all', tag = 'look'] = process.argv.slice(2), on = s => set === 'all' || set === s;
setTimeout(async () => { console.log('took too long', errs.slice(0, 3)); await done(); }, 55000);
for (const w of ['unhandledRejection', 'uncaughtException']) process.on(w, async e => { console.log('failed:', String(e).slice(0, 700), errs.slice(0, 3)); await done(); });
await open('http://127.0.0.1:8172/tools/party.html?ch=25&k=lanes');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await sleep(700);
await ev(`window.P=__learn.party;var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;G.step(T,1000/60)}};window.key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.tap=c=>{key(c,1);key(c,0)};
window.until=(f,m=30)=>{for(let i=0;i<m*20&&!f();i++)adv(.05);return f()};window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};
window.to=x=>{const k=x>P.hx?'ArrowRight':'ArrowLeft',s=Math.sign(x-P.hx);key(k,1);until(()=>(x-P.hx)*s<14,8);key(k,0);adv(.7)};
window.fetchBox=()=>{until(()=>P.trainBox&&P.train>-8);to(62);tap('Space');until(()=>P.mode==='carry');adv(.4)};window.ship=n=>to(P.ships[n].x+(P.ships[n].cols[0].length>P.ships[n].cols[1].length?121:63));
window.one=(right=true)=>{fetchBox();const n=P.now.item.n;ship(right?n:(n+1)%3);tap('Space');until(()=>P.mode==='free')};`);
const snap = async n => fs.writeFileSync(`${DIR}${tag}_${n}.png`, Buffer.from((await ev('return grab()')).split(',')[1], 'base64'));
if (on('pages')) { for (let i = 0; i < 3; i++) { await ev('adv(.4)'); await snap('p' + i); await ev(`tap('Space')`); } await ev('adv(1)'); await snap('p9'); }
await ev(`const a=performance.now();P.lobbyAt=0;P.pages=null;P.go();window.built=performance.now()-a;adv(3.5)`); console.log('build ms', await ev('return Math.round(built)'), 'phase', await ev('return P.phase+(P.dead?" dead":"")+" at "+P.t.toFixed(1)'));
if (on('play')) {
  await ev('adv(1.6)'); await snap('a_train'); await ev('fetchBox()'); await snap('b_carry'); await ev('ship(P.now.item.n);key("ArrowDown",1);adv(.45);key("ArrowDown",0)'); await snap('c_lower'); await ev('tap("Space");until(()=>P.mode==="free");adv(.7)'); await snap('d_right');
  await ev('fetchBox();ship((P.now.item.n+1)%3);tap("Space");until(()=>P.mode==="free");adv(1.9)'); await snap('e_tug'); await ev('adv(1.2)'); await snap('f_away'); await ev('one();one();one();adv(1)'); await snap('g_five'); await ev('fetchBox();key("ArrowRight",1);adv(.9)'); await snap('h_swing'); await ev('key("ArrowRight",0);ship(P.now.item.n);tap("Space");adv(1)');
}
if (on('day')) { for (let i = await ev('return P.done'); i < 14; i++) { await ev('one();adv(1.2)'); if ([4, 7, 8, 10, 12, 13].includes(i)) { await ev('fetchBox&&0;adv(2)'); await snap('k' + String(i).padStart(2, '0')); } } }
if (on('end')) { for (let i = await ev('return P.done'); i < 14; i++) await ev('one()'); await ev('until(()=>P.sailT);adv(2.6)'); await snap('x_sail1'); await ev('adv(2.6)'); await snap('x_sail2'); await ev('until(()=>P.phase==="results");adv(1.5)'); await snap('z_res'); console.log(await ev('return JSON.stringify({pts:P.me.pts,k:P.k,score:P.me.score,t:P.t|0})')); }
if (set === 'odd') {
  await ev('fetchBox();tap("Space");adv(.3)'); console.log('let go over the pier keeps it:', await ev('return P.mode'));
  await ev('to(596);tap("Space");until(()=>P.job);adv(.9)'); await snap('splash'); await ev('until(()=>!P.job);until(()=>P.trainBox&&P.train>-8)'); console.log('after a splash: counted', await ev('return P.done'), 'box', await ev('return P.k'), 'same', await ev('return P.trainBox.item===P.now.item'));
  await ev('for(let i=0;i<8;i++){until(()=>P.trainBox);P.now.item={...P.now.item,n:1};fetchBox();ship(1);tap("Space");until(()=>P.mode==="free");until(()=>!P.job)}'); console.log('eight on one ship, heights', await ev('return P.ships.map(s=>s.cols.map(c=>c.length).join("/")).join(" ")')); await snap('full');
  await ev('for(let i=0;i<500;i++){tap("Space");key(i%60<30?"ArrowRight":"ArrowLeft",1);key(i%60<30?"ArrowLeft":"ArrowRight",0);if(i%7===0)tap("ArrowDown");adv(.05)}'); console.log('hammering: done', await ev('return P.done'), 'mode', await ev('return P.mode'));
  await ev('P.leave(false);adv(2)'); console.log('left', await ev('return P.dead'));
}
await done();
