// node midnight.mjs [skill 0..1 | idle] [rounds] [times for pictures, e.g. 3,20,45] [tag] </dev/null
// A robot drives The Midnight Ride with real keys and hand-stepped time. skill = how often it knows the field.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [skill = '0.8', rounds = '2', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
// the helper waits for an answer from a browser that is already closed: do not wait with it
const bye = async m => { if (m) console.log(m); console.log(errs.length ? 'ERRORS ' + [...new Set(errs)].slice(0, 3).join(' | ') : 'no errors');  spawnSync('taskkill', ['/T', '/F', '/PID', String(process.pid)], { stdio: 'ignore' }); };
let where = 'opening'; setTimeout(() => bye('took too long: ' + where), 100000); process.on('unhandledRejection', e => bye('failed: ' + String(e).slice(0, 700)));
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=27&k=midnight&cls=${process.env.CLS || 'knight'}`);
for (let i = 0; i < 130 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150); if (!(await ev(`return !!(window.__learn&&window.__learn.party)`))) await bye('page not ready: ' + await ev(`return document.readyState+' '+document.body.innerText.slice(0,200)`)); await sleep(700); console.log('page ready'); where = 'playing';
await ev(`window.HR=await import('/src/minigames/party/midnight-rules.js');window.P=__learn.party;let held={};const SK=${JSON.stringify(skill)};const key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));
const hold=(x,y)=>{const w={ArrowLeft:x<0,ArrowRight:x>0,ArrowUp:y<0,ArrowDown:y>0};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){key(c,w[c]);held[c]=w[c]}};
let nxt=0,up=0,mind=new Map();window.reset=()=>{nxt=up=0;mind=new Map()};
window.think=()=>{const p=window.P;if(up&&!--up)key('Space',false);if(p.dead||p.phase!=='play'||p.t<0||SK==='idle'){hold(0,0);return}const R=p.R,K=SK==='all'?1:+SK===0?.5:+SK,D=Math.max(.8,K);if(R.t<nxt)return;nxt=R.t+.1;hold(0,0);let turn=0,hit=false;
 if(SK==='mash'){turn=Math.floor(Math.random()*3)-1;hit=Math.random()<.4}else{const f=R.ask;if(f&&!f.state&&R.x>f.x-40){if(!mind.has(f))mind.set(f,SK==='all'?true:f.i<2&&+SK>.5||Math.random()<K?f.good:!f.good);if(mind.get(f))hit=true}
  const a=R.things.filter(o=>o.x>R.x-5&&o.x<R.x+170);if(a.length){const o=a[0];if(!mind.has(o))mind.set(o,Math.random()<D);if(mind.get(o)){if(o.kind==='wall'){if(o.x-R.x<75)hit=true}else{const bad=a.filter(q=>Math.abs(q.x-o.x)<40).map(q=>q.lane),go=[0,1,2].filter(l=>!bad.includes(l)).sort((x,y)=>Math.abs(x-R.lane)-Math.abs(y-R.lane))[0];turn=Math.sign(go-R.lane)}}}}
 hold(0,turn);if(hit&&!up){key('Space',true);up=2}};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;G.loop.rawDelta=25;think();G.step(T,25);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}sp_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) { await ev('adv(.4)'); await snap('00card'); } const all = [];
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`); await ev(`reset();P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a)`); await sleep(60);
  if (!r) for (const s of at) { await ev(`adv(130,${s})`); await snap(String(s).padStart(2, '0')); }
  await ev(`adv(130)`); if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('99end'); }
  all.push(await ev(`return 'build '+buildMs+'ms won '+P.won+' flags '+P.R.flags+' wrong '+P.R.wrong+' missed '+P.R.missed+' hits '+P.R.hits+' caught '+P.R.caught+' t '+P.R.t.toFixed(1)+' notes '+P.review.length`));
}
console.log('skill', skill, '\n ' + all.join('\n ')); await bye();
