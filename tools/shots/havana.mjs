// node havana.mjs [skill 0..1 | idle] [rounds] [times for pictures, e.g. 3,20,45] [tag] </dev/null
// A robot drives Road to Havana with real keys and hand-stepped time. skill = how often it knows who is a spy.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [skill = '0.8', rounds = '2', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
// the helper waits for an answer from a browser that is already closed: do not wait with it
const bye = async m => { if (m) console.log(m); console.log(errs.length ? 'ERRORS ' + [...new Set(errs)].slice(0, 3).join(' | ') : 'no errors');  spawnSync('taskkill', ['/T', '/F', '/PID', String(process.pid)], { stdio: 'ignore' }); };
let where = 'opening'; setTimeout(() => bye('took too long: ' + where), 50000); process.on('unhandledRejection', e => bye('failed: ' + String(e).slice(0, 700)));
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=27&k=havana`);
for (let i = 0; i < 130 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150); if (!(await ev(`return !!(window.__learn&&window.__learn.party)`))) await bye('page not ready: ' + await ev(`return document.readyState+' '+document.body.innerText.slice(0,200)`)); await sleep(700); console.log('page ready'); where = 'playing';
await ev(`window.HR=await import('/src/minigames/party/havana-rules.js');window.P=__learn.party;let held={};const SK=${JSON.stringify(skill)};const key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));
const hold=(x,y,low)=>{const w={ArrowLeft:x<0,ArrowRight:x>0,ArrowUp:y<0,ArrowDown:y>0,Space:!!low};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){key(c,w[c]);held[c]=w[c]}};
let nxt=0,seen=0,mind=new Map();window.reset=()=>{nxt=seen=0;mind=new Map()};
window.think=()=>{const p=window.P;if(p.dead||p.phase!=='play'||p.t<0||SK==='idle'){hold(0,0,0);return}const R=p.R;if(R.t<nxt)return;nxt=R.t+.2;const C=HR.cam(R.t);let ix=0,iy=0;
 const L=R.who.filter(w=>!w.gone&&w.x>R.x-14&&w.x<C+400).sort((a,b)=>a.x-b.x);for(const w of L)if(!mind.has(w))mind.set(w,SK==='all'?true:Math.random()<(+SK===0?.5:+SK)?!w.spy:w.spy);
 const f=L.find(w=>mind.get(w)),foe=L.find(w=>!mind.get(w)&&Math.hypot(w.x-R.x,w.y-R.y)<62);let tx=C+215,ty=200;if(f){tx=f.x;ty=f.y}if(foe&&(!f||Math.abs(f.y-foe.y)>20))ty=foe.y<197?236:158;if(Math.abs(tx-R.x)>7)ix=Math.sign(tx-R.x);if(Math.abs(ty-R.y)>5)iy=Math.sign(ty-R.y);
 const near=R.jeeps.some(j=>HR.shining(R,j)&&[R,...R.line].some(q=>Math.hypot((q.x-j.px)/(HR.RX+14),(q.y-j.py)/(HR.RY+11))<1&&!HR.hidden(R,q.x,q.y)));if(near&&!seen)seen=R.t+.26+(Math.random()<.22?.7:0);if(!near)seen=0;hold(ix,iy,seen&&R.t>=seen)};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;G.loop.rawDelta=25;think();G.step(T,25);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}hv_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) { await ev('adv(.4)'); await snap('00card'); } const all = [];
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`); await ev(`reset();P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a)`); await sleep(60);
  if (!r) for (const s of at) { await ev(`adv(130,${s})`); await snap(String(s).padStart(2, '0')); }
  await ev(`adv(130)`); if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('99end'); }
  all.push(await ev(`return 'build '+buildMs+'ms won '+P.won+' line '+HR.count(P.R)+' spies '+P.R.spies+' ran '+P.R.ran+' t '+P.t.toFixed(1)+' notes '+P.review.length+' sprites '+P.line.size`));
}
console.log('skill', skill, '\n ' + all.join('\n ')); await bye();
