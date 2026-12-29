// node sparrows.mjs [skill 0..1 | idle] [rounds] [times for pictures, e.g. 3,20,45] [tag] </dev/null
// A robot drives The Last Sparrows with real keys and hand-stepped time. skill = how often it picks the right gap.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [skill = '0.8', rounds = '2', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
// the helper waits for an answer from a browser that is already closed: do not wait with it
const bye = async m => { if (m) console.log(m); console.log(errs.length ? 'ERRORS ' + [...new Set(errs)].slice(0, 3).join(' | ') : 'no errors');  spawnSync('taskkill', ['/T', '/F', '/PID', String(process.pid)], { stdio: 'ignore' }); };
let where = 'opening'; setTimeout(() => bye('took too long: ' + where), 50000); process.on('unhandledRejection', e => bye('failed: ' + String(e).slice(0, 700)));
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=29&k=sparrows`);
for (let i = 0; i < 130 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150); if (!(await ev(`return !!(window.__learn&&window.__learn.party)`))) await bye('page not ready: ' + await ev(`return document.readyState+' '+document.body.innerText.slice(0,200)`)); await sleep(700); console.log('page ready'); where = 'playing';
await ev(`window.HR=await import('/src/minigames/party/sparrows-rules.js');window.P=__learn.party;let held={};const SK=${JSON.stringify(skill)};const key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));
const hold=(x,y)=>{const w={ArrowLeft:x<0,ArrowRight:x>0,ArrowUp:y<0,ArrowDown:y>0};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){key(c,w[c]);held[c]=w[c]}};
let nxt=0,up=0,mind=new Map(),sent=new Map(),off=new Map();const gs=()=>Math.sqrt(-2*Math.log(Math.random()+1e-9))*Math.cos(6.283*Math.random());window.reset=()=>{nxt=up=0;mind=new Map();sent=new Map();off=new Map()};
window.think=()=>{const p=window.P;if(up&&!--up)key('Space',false);if(p.dead||p.phase!=='play'||p.t<0||SK==='idle'){hold(0,0);return}const R=p.R,K=SK==='all'?1:+SK===0?.5:+SK;if(R.t<nxt)return;nxt=R.t+.12;const C=HR.cam(R.t),err=K>.75?10:18;let ty=100,tx=C+200;
 if(SK==='mash'){hold(Math.floor(Math.random()*3)-1,Math.floor(Math.random()*3)-1);if(Math.random()<.4){key('Space',true);up=2}return}
 if(R.t<HR.STOP-2){const n=R.nets.find(q=>q.x>R.x-75&&q.x<R.x+175),s=R.lost.find(q=>!q.got&&q.x>R.x-20&&q.x<R.x+130&&(!n||n.x>q.x+40));if(n){if(!mind.has(n))mind.set(n,(Math.random()<K?HR.GAP[n.kind]:75+Math.random()*110)+gs()*err);ty=mind.get(n)}if(s&&!(n&&n.x<R.x+90)){if(!mind.has(s))mind.set(s,Math.random()<K);if(mind.get(s))ty=s.y-8}}
 else{const q=R.blobs.filter(q=>q.x>C+20&&q.x<C+460).sort((a,b)=>(b.eating-a.eating)||Math.abs(a.x-R.x)-Math.abs(b.x-R.x))[0];if(q){if(!mind.has(q))mind.set(q,gs()*err);tx=q.x+mind.get(q)-14;ty=q.y-72;if(Math.abs(R.x-tx)<16&&Math.abs(R.y-ty)<26&&Math.random()<.6){key('Space',true);up=2}}}
 hold(Math.abs(tx-R.x)>8?Math.sign(tx-R.x):0,Math.abs(ty-R.y)>7?Math.sign(ty-R.y):0)};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;G.loop.rawDelta=25;think();G.step(T,25);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}sp_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) { await ev('adv(.4)'); await snap('00card'); } const all = [];
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`); await ev(`reset();P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a)`); await sleep(60);
  if (!r) for (const s of at) { await ev(`adv(130,${s})`); await snap(String(s).padStart(2, '0')); }
  await ev(`adv(130)`); if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('99end'); }
  all.push(await ev(`return 'build '+buildMs+'ms won '+P.won+' birds '+P.R.birds.length+' found '+P.R.found+' caught '+P.R.caught+' fled '+P.R.fled+' rice '+Math.round(P.R.rice)+' t '+P.t.toFixed(1)+' notes '+P.review.length`));
}
console.log('skill', skill, '\n ' + all.join('\n ')); await bye();
