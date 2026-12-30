// node flight.mjs [skill 0..1 | idle] [rounds] [times for pictures, e.g. 3,20,45] [tag] </dev/null
// A robot drives Voting Day Flight with real keys and hand-stepped time. skill = how often it knows an old law.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [skill = '0.8', rounds = '2', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
// the helper waits for an answer from a browser that is already closed: do not wait with it
const bye = async m => { if (m) console.log(m); console.log(errs.length ? 'ERRORS ' + [...new Set(errs)].slice(0, 3).join(' | ') : 'no errors');  spawnSync('taskkill', ['/T', '/F', '/PID', String(process.pid)], { stdio: 'ignore' }); };
let where = 'opening'; setTimeout(() => bye('took too long: ' + where), 50000); process.on('unhandledRejection', e => bye('failed: ' + String(e).slice(0, 700)));
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=28&k=flight`);
for (let i = 0; i < 130 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150); if (!(await ev(`return !!(window.__learn&&window.__learn.party)`))) await bye('page not ready: ' + await ev(`return document.readyState+' '+document.body.innerText.slice(0,200)`)); await sleep(700); console.log('page ready'); where = 'playing';
await ev(`window.HR=await import('/src/minigames/party/flight-rules.js');window.P=__learn.party;let held={};const SK=${JSON.stringify(skill)};const key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));
const hold=(x,y)=>{const w={ArrowLeft:x<0,ArrowRight:x>0,ArrowUp:y<0,ArrowDown:y>0};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){key(c,w[c]);held[c]=w[c]}};
let nxt=0,up=0,mind=new Map(),sent=new Map(),off=new Map();const gs=()=>Math.sqrt(-2*Math.log(Math.random()+1e-9))*Math.cos(6.283*Math.random());window.reset=()=>{nxt=up=0;mind=new Map();sent=new Map();off=new Map()};
window.think=()=>{const p=window.P;if(up&&!--up)key('Space',false);if(p.dead||p.phase!=='play'||p.t<0||SK==='idle'){hold(0,0);return}const R=p.R,K=SK==='all'?1:+SK===0?.5:+SK;if(R.t<nxt)return;nxt=R.t+.12;const C=HR.cam(R.t);for(const s of R.st)if(!mind.has(s.i))mind.set(s.i,SK==='all'||s.last?true:Math.random()<(s.i<4&&K>.6?Math.max(K,.9):K)?!s.fake:s.fake);
 const s=R.st.find(s=>!s.got&&mind.get(s.i)&&s.x>C+40&&s.x<C+400&&!(sent.get(s.i)>R.t)&&R.boxes>0&&(!s.last||R.t>HR.STOP-1)),g=s&&s.last?HR.LY:HR.GY,h=s&&s.last?100:112;let ix=0,iy=R.y>h+6?-1:R.y<h-6?1:0;
 if(s&&!(R.truck&&R.truck.on&&(R.boxes===0||K>.75))){if(!off.has(s.i))off.set(s.i,gs()*(K>.85?6:18));const w=R.wind;R.wind=w*(K>.85?1:.7);const l=HR.lands(R,R.x,R.y,R.vx,g);R.wind=w;const d=s.x+off.get(s.i)-l;if(Math.abs(d)<6&&s.x<C+380&&!R.cool){key('Space',true);up=2;sent.set(s.i,R.t+5);off.delete(s.i)}else ix=Math.abs(d)>4?Math.sign(d):0}
 const q=R.truck&&R.truck.on&&(R.boxes===0||K>.75)?R.truck:null;if(q){ix=Math.abs(q.x-R.x)>10?Math.sign(q.x-R.x):0;iy=1}
 if(R.bolt&&Math.abs(R.bolt.x-R.x)<34&&Math.random()<K)ix=R.x>R.bolt.x?1:-1;hold(ix,iy)};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;G.loop.rawDelta=25;think();G.step(T,25);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}fl_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) { await ev('adv(.4)'); await snap('00card'); } const all = [];
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`); await ev(`reset();P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a)`); await sleep(60);
  if (!r) for (const s of at) { await ev(`adv(130,${s})`); await snap(String(s).padStart(2, '0')); }
  await ev(`adv(130)`); if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('99end'); }
  all.push(await ev(`return 'build '+buildMs+'ms won '+P.won+' saved '+P.R.saved+' wasted '+P.R.wasted+' loads '+P.R.loads+' missed '+P.R.missed+' struck '+P.R.zapped+' last '+P.R.st[HR.COUNT].got+' t '+P.t.toFixed(1)+' notes '+P.review.length+' air '+P.boxes.size`));
}
console.log('skill', skill, '\n ' + all.join('\n ')); await bye();
