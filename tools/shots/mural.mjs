// node mural.mjs [guess|learn|0..1] [rounds] [shot times, e.g. 2,8,15] [tag] : a robot plays Mural Masters by hand-stepped time, with real keys.
//   guess  knows nothing and follows only the glow   learn  remembers a fact seen once 70% of the time, seen twice 90%   0.8  knows 80%
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
const [skill = 'learn', rounds = '3', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=23&k=demands`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
if (process.env.RIVALS) await ev(`__learn.party.game.rivals=${+process.env.RIVALS}`);      // RIVALS=3: four painters at once
await ev(`window.P=__learn.party;let held={};const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.tap=c=>{K(c,1);K(c,0)};
const hold=(x,y)=>{const w={ArrowLeft:x<-.38,ArrowRight:x>.38,ArrowUp:y<-.38,ArrowDown:y>.38};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){K(c,w[c]);held[c]=w[c]}};
let m={},SK='${skill}',tick=0,rest=0,seen=new Map(),roam=[240,150,0];window.resetRobot=()=>{if(!${at.length})for(const r of [P.wetRt,P.dryRt])r.erase=r.draw=r.clear=()=>r;held={};m={};tick=0;rest=0;seen=new Map();P.__s={ask:0,hints:0,bad:0,slip:0,full:0}};
const L0=P.game.land;P.game.land=function(Q,p,s){if(p.me&&s.n&&p.q&&Math.floor((s.x-36)/136)!==m.g)Q.__s.slip++;return L0.call(this,Q,p,s)};
window.think=()=>{if(P.dead||P.phase!=='play'||P.t<0)return;const me=P.me,s=P.__s;
 for(const p of P.players)if(!Number.isFinite(p.x+p.y)||p.x<10||p.x>470||p.y<90||p.y>250)s.bad++;
 if(!s.full&&P.wall.g.every(v=>v))s.full=P.t;
 if(P.t<tick)return;tick=P.t+.08;if(P.t<rest){hold(0,0);return}if(Math.random()<.012)rest=P.t+.3+Math.random()*.5;
 // between questions, and while it thinks, it wanders and paints
 const wander=()=>{if(P.t>roam[2]||Math.hypot(roam[0]-me.x,roam[1]-me.y)<8)roam=[50+Math.random()*380,120+Math.random()*105,P.t+3];hold((roam[0]-me.x)/60,(roam[1]-me.y)/60)};
 if(!me.q){wander();return}
 if(m.n!==me.n){const q=me.q,k=seen.get(q)||0;s.ask++;if(me.hint)s.hints++;const know=me.hint||(SK==='guess'?false:SK==='learn'?Math.random()<(k>=2?.9:k?.7:0):Math.random()<+SK);
  m={n:me.n,at:P.t+1.3+Math.random()*1.3,g:know?q.b:SK==='guess'||SK==='learn'?Math.floor(Math.random()*3):(q.b+1+Math.floor(Math.random()*2))%3};seen.set(q,k+1)}
 if(P.t<m.at){wander();return}
 const x=me.ix,y=me.iy,ok=P.game.steer(P,me,m.g),a=me.ix,b=me.iy;me.ix=x;me.iy=y;hold(a,b);if(ok)tap('Space')};
var G0=window.GG=timeRift;G0.loop.sleep();const R0=G0.scene.render;G0.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){T+=1000/60;think();G0.step(T,1000/60);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G0.scene.render=R0;T+=1;G0.step(T,1);G0.scene.render=()=>{};return G0.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}mm_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) for (let i = 0; i < 4; i++) { await ev('adv(.4)'); await snap('page' + i); await ev(`tap('Space')`); }
else await ev(`for(let i=0;i<4;i++){adv(.1);tap('Space')}`);
if (at.length) { await ev('adv(.4)'); await snap('card'); }
const all = []; let won = 0; const places = [0, 0, 0, 0], T0 = Date.now(); let r = 0;
for (; r < +rounds && Date.now() - T0 < 36000; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`);
  await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a);resetRobot()`);
  if (!r) for (const s of at) { await ev(`adv(120,${s})`); await snap(String(s).padStart(4, '0')); }
  await ev(`adv(120)`);
  if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;GG.step(T,25)}`); await snap('end'); }
  const o = await ev(`const p=P.me,s=P.__s;return {won:P.won,place:P.players.filter(q=>q.score>p.score).length,s:'build '+buildMs+'ms '+P.won+' me '+p.right+'-'+p.wrong+' asked '+s.ask+' glowing '+s.hints+' landed elsewhere '+s.slip+' outside '+s.bad+' all painted at '+s.full.toFixed(0)+' | '+P.players.map(q=>q.score+' ('+q.right+'-'+q.wrong+')').join('  ')}`);
  all.push(o.s); won += o.won ? 1 : 0; places[o.place]++;
}
console.log(skill, 'passed', won, 'of', r, 'places', places.join('/'), '\n ' + all.join('\n '));
await done();
