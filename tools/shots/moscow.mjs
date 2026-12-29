// node moscow.mjs [skill 0..1 | idle] [rounds] [times for pictures, e.g. 3,20,45] [tag] </dev/null
// A robot drives First Burger in Moscow with real keys and hand-stepped time. skill = how often it knows who decides.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [skill = '0.8', rounds = '2', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
// the helper waits for an answer from a browser that is already closed: do not wait with it
const bye = async m => { if (m) console.log(m); console.log(errs.length ? 'ERRORS ' + [...new Set(errs)].slice(0, 3).join(' | ') : 'no errors');  spawnSync('taskkill', ['/T', '/F', '/PID', String(process.pid)], { stdio: 'ignore' }); };
let where = 'opening'; setTimeout(() => bye('took too long: ' + where), 50000); process.on('unhandledRejection', e => bye('failed: ' + String(e).slice(0, 700)));
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=30&k=moscow`);
for (let i = 0; i < 130 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150); if (!(await ev(`return !!(window.__learn&&window.__learn.party)`))) await bye('page not ready: ' + await ev(`return document.readyState+' '+document.body.innerText.slice(0,200)`)); await sleep(700); console.log('page ready'); where = 'playing';
await ev(`window.MR=await import('/src/minigames/party/moscow-rules.js');window.P=__learn.party;let held={};const SK=${JSON.stringify(skill)};const key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));
const hold=(x,y)=>{const w={ArrowLeft:x<0,ArrowRight:x>0,ArrowUp:y<0,ArrowDown:y>0};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){key(c,w[c]);held[c]=w[c]}};
let beat=-1,who='',nxt=0,wt=0,calm=0,aim=null;window.reset=()=>{beat=-1;nxt=wt=calm=0;aim=null};
window.think=()=>{const p=window.P;if(p.dead||p.phase!=='play'||p.t<0||SK==='idle'){hold(0,0);return}const R=p.R;if(R.beat!==beat){beat=R.beat;const b=R.news[beat].boss,o=b==='plan'?'people':'plan';who=SK==='wish'?'people':SK==='plan'?'plan':Math.random()<(+SK===0?.5:+SK)?b:o;nxt=R.t+1.8;aim=null;hold(0,0)}if(R.t<nxt||R.t<calm)return;nxt=R.t+.12;
 let tx,food=false;const at=c=>Math.abs(c.x-R.x),L=R.who.filter(q=>q.wait<.4);if(who==='plan'){if(R.held!==R.plan){tx=MR.FX[R.plan];food=true}else{const c=L.sort((a,b)=>at(a)-at(b))[0];tx=c?c.x:R.x}}
 else{if(R.held>=0)aim=L.filter(q=>q.want===R.held).sort((a,b)=>at(a)-at(b))[0];if(R.held<0||!aim){const f=a=>Math.abs(MR.FX[a.want]-R.x)+Math.abs(MR.FX[a.want]-a.x),c=L.sort((a,b)=>f(a)-f(b))[0];tx=c?MR.FX[c.want]:R.x;food=!!c}else tx=aim.x}
 const d=tx-R.x,ix=Math.abs(d)>20?Math.sign(d):0,iy=food?(R.y<238?1:0):(R.y>226?-1:0);hold(ix,iy);if(!ix&&!iy&&R.t>wt){wt=R.t+.25;if(Math.random()<.8){key('Space',1);key('Space',0);calm=R.t+.42*(.7+Math.random()*.6)}}};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;G.loop.rawDelta=25;think();G.step(T,25);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}mo_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) { await ev('adv(.4)'); await snap('00card'); } const all = [];
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`); await ev(`reset();P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a)`); await sleep(60);
  if (!r) for (const s of at) { await ev(`adv(130,${s})`); await snap(String(s).padStart(2, '0')); }
  await ev(`adv(130)`); if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('99end'); }
  all.push(await ev(`return 'build '+buildMs+'ms won '+P.won+' net '+MR.net(P.R)+' served '+P.R.served+' by beat '+P.R.past.map(q=>(q.good||0)+'-'+q.lost).join(' ')+' t '+P.t.toFixed(1)+' notes '+P.review.length`));
}
console.log('skill', skill, '\n ' + all.join('\n ')); await bye();
