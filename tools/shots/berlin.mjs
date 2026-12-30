// node berlin.mjs [skill 0..1 | idle] [rounds] [times for pictures, e.g. 3,20,45] [tag] </dev/null
// A robot drives Jump to Freedom with real keys and hand-stepped time. skill = how often it knows who is a guard.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [skill = '0.8', rounds = '2', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
// the helper waits for an answer from a browser that is already closed: do not wait with it
const bye = async m => { if (m) console.log(m); console.log(errs.length ? 'ERRORS ' + [...new Set(errs)].slice(0, 3).join(' | ') : 'no errors');  spawnSync('taskkill', ['/T', '/F', '/PID', String(process.pid)], { stdio: 'ignore' }); };
let where = 'opening'; setTimeout(() => bye('took too long: ' + where), 50000); process.on('unhandledRejection', e => bye('failed: ' + String(e).slice(0, 700)));
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=26&k=berlin`);
for (let i = 0; i < 130 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150); if (!(await ev(`return !!(window.__learn&&window.__learn.party)`))) await bye('page not ready: ' + await ev(`return document.readyState+' '+document.body.innerText.slice(0,200)`)); await sleep(700); console.log('page ready'); where = 'playing';
await ev(`window.HR=await import('/src/minigames/party/berlin-rules.js');window.P=__learn.party;let held={};const SK=${JSON.stringify(skill)};const key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));
const hold=x=>{const w={ArrowLeft:x<0,ArrowRight:x>0};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){key(c,w[c]);held[c]=w[c]}};
let nxt=0,goal=null,wait=0,plan=null,up=0,mind=new Map();window.reset=()=>{nxt=wait=up=0;goal=plan=null;mind=new Map()};
window.think=()=>{const p=window.P;if(up&&!--up)key('Space',false);if(p.dead||p.phase!=='play'||p.t<0||SK==='idle'){hold(0);return}const R=p.R,K=SK==='mash'?.9:+SK===0?.5:+SK;
 if(SK==='mash'){if(!up&&Math.random()<.2){key('Space',true);up=2}}else if(R.air){const a=R.air;if(!plan||plan.a!==a||plan.b!==a.bounce)plan={a,b:a.bounce,hit:Math.random()<(K>.85?.9:K>.6?.6:.35),off:Math.random()*.1};if(!plan.done&&plan.hit&&!up&&a.T-a.t<.16-plan.off){key('Space',true);up=2;plan.done=1}}
 if(R.t<nxt)return;nxt=R.t+.14;for(const w of R.open)if(!mind.has(w)){const k=w.plain?K:Math.max(K===.5?.5:.95,K);mind.set(w,{bad:Math.random()<k?!!w.guard:!w.guard,at:R.t+.35+Math.random()*.4})}
 const L=R.open.filter(w=>R.t>=mind.get(w).at&&!mind.get(w).bad),need=w=>Math.abs(w.x-R.x)/HR.RUN+.2;if(!goal||!L.includes(goal)){if(goal)wait=R.t+.25;goal=L.filter(w=>w.p-w.t>need(w)).sort((a,b)=>(a.p-a.t-b.p+b.t)+(need(a)-need(b))*2)[0]}
 const d=goal?goal.x-R.x:0;hold(goal&&R.t>wait&&Math.abs(d)>8?Math.sign(d):0)};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.BC={n:0,words:0,faces:0};window.adv=(sec,until)=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;G.loop.rawDelta=25;think();G.step(T,25);if(i%8===0&&P.win){const q=[...P.win.values()],v=q.filter(o=>o.box.visible);BC.n+=v.length;for(const o of v){for(const m of v)if(m!==o&&Math.abs(m.at[0]-o.at[0])<(m.W+o.W)/2&&Math.abs(m.at[1]-o.at[1])<20)BC.words++;for(const m of q)if(Math.abs(m.w.x-o.at[0])<o.W/2+7&&o.at[1]+10>HR.SY[m.w.row]-22&&o.at[1]-10<HR.SY[m.w.row]-6)BC.faces++}}if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}bl_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) { await ev('adv(.4)'); await snap('00card'); } const all = [];
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`); await ev(`reset();P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a)`); await sleep(60);
  if (!r) for (const s of at) { await ev(`adv(130,${s})`); await snap(String(s).padStart(2, '0')); }
  await ev(`adv(130)`); if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('99end'); }
  all.push(await ev(`return 'build '+buildMs+'ms won '+P.won+' saved '+P.R.saved+' guards '+P.R.fooled+' lost '+P.R.lost+' bounces '+P.R.bounced+' t '+P.t.toFixed(1)+' notes '+P.review.length+' windows '+P.win.size`));
}
console.log('bubbles', JSON.stringify(await ev('return BC')));  console.log('skill', skill, '\n ' + all.join('\n ')); await bye();
