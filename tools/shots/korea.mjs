// node korea.mjs [skill 0..1 | idle] [rounds] [times for pictures, e.g. 3,20,45] [tag] </dev/null
// A robot drives Last Truck South with real keys and hand-stepped time. skill = how often it knows which camp will stay safe.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [skill = '0.8', rounds = '2', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
// the helper waits for an answer from a browser that is already closed: do not wait with it
const bye = async m => { if (m) console.log(m); console.log(errs.length ? 'ERRORS ' + [...new Set(errs)].slice(0, 3).join(' | ') : 'no errors'); spawnSync('taskkill', ['/T', '/F', '/PID', String(process.pid)], { stdio: 'ignore' }); };
setTimeout(() => bye('took too long'), 50000); process.on('unhandledRejection', e => bye('failed: ' + String(e).slice(0, 700)));
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=29&k=korea`);
for (let i = 0; i < 130 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150); if (!(await ev(`return !!(window.__learn&&window.__learn.party)`))) await bye('page not ready: ' + await ev(`return document.readyState+' '+document.body.innerText.slice(0,200)`)); await sleep(700); console.log('page ready');
await ev(`window.KR=await import('/src/minigames/party/korea-rules.js');window.P=__learn.party;let held={};const SK=${JSON.stringify(skill)};const key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));
const hold=(x,y)=>{const w={ArrowLeft:x<0,ArrowRight:x>0,ArrowUp:y<0,ArrowDown:y>0};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){key(c,w[c]);held[c]=w[c]}};
let nxt=0,wt=0,camp=null,ix=0,iy=0;window.reset=()=>{nxt=wt=0;camp=null};
window.think=()=>{const p=window.P;if(p.dead||p.phase!=='play'||p.t<0||SK==='idle'){hold(0,0);return}const R=p.R,F=KR.front(R.t);if(R.t<nxt)return;nxt=R.t+.36+Math.random()*.12;ix=iy=0;
 const open=R.camps.filter(c=>c.x>F+60),nr=L=>L.sort((a,b)=>Math.abs(a.x-R.x)-Math.abs(b.x-R.x))[0],pick=()=>Math.random()<+SK?nr(open.filter(c=>!KR.doomed(c.x,R.t+1)))||R.camps[3]:open[Math.floor(Math.random()*open.length)]||R.camps[3];
 if(!R.load.length)camp=null;else if(!camp||camp.x<F+40)camp=pick();const g=nr(R.groups.filter(q=>q.x>F+70)),left=KR.TIME-R.t,full=R.load.length>=5||(camp&&Math.abs(camp.x-R.x)/160>left-3)||(KR.heading(R.t)>0&&R.x-F<150&&R.load.length);
 const to=camp&&(full||!g||Math.abs(g.x-camp.x)>Math.abs(R.x-camp.x)+260)?camp:g||camp;let tx=to?to.x:F+330;if(R.x-F<90&&KR.heading(R.t)>=0)tx=R.x+200;const d=tx-R.x;if(Math.abs(d)>24)ix=Math.sign(d);
 const s=R.shells.find(q=>Math.abs(q.x-(R.x+R.vx*q.t))<60&&Math.abs(q.y-R.y)<14)||R.rocks.find(q=>(q.x-R.x)*ix>0&&Math.abs(q.x-R.x)<130&&Math.abs(q.y-R.y)<11);if(s&&Math.random()<.55)iy=s.y>215?-1:1;hold(ix,iy);if(to&&Math.abs(d)<48&&R.t>wt){wt=R.t+.3;if(Math.random()<.75){key('Space',1);key('Space',0)}}};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;G.loop.rawDelta=25;think();G.step(T,25);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}kr_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) { await ev('adv(.4)'); await snap('00card'); } const all = [];
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`); await ev(`reset();P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a)`); await sleep(60);
  if (!r) for (const s of at) { await ev(`adv(130,${s})`); await snap(String(s).padStart(2, '0')); }
  await ev(`adv(130)`); if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('99end'); }
  all.push(await ev(`return 'build '+buildMs+'ms won '+P.won+' safe '+KR.people(P.R)+' lost '+P.R.lostOnce+' score '+P.me.score+' t '+P.t.toFixed(1)+' fam '+P.fam.size`));
}
console.log('skill', skill, '\n ' + all.join('\n ')); await bye();
