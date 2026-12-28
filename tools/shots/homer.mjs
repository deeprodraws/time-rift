// node homer.mjs [guess|learn|0..1] [rounds] [shot times, e.g. 2,8,15] [tag] : a robot plays Home Run Night by hand-stepped time, with real keys.
//   guess  knows nothing and follows only the glow   learn  remembers a fact seen once 70% of the time, seen twice 90%   0.8  knows 80%
//   mash   never reads and presses SPACE all the time
// SLOW=1.6 makes the robot take that many times longer to read. It lets balls go by until it is ready.
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
const [skill = 'learn', rounds = '3', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=29&k=rim`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.P=__learn.party;const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.tap=c=>{K(c,1);K(c,0)};
let m={},SK='${skill}',seen={};window.resetRobot=()=>{m={};seen={};P.__s={hits:0,sharp:0,passed:0,ask:0,hints:0,bad:0,moved:0,rush:9,wait:0}};
const C0=P.game.crack;P.game.crack=function(Q,p,...a){if(p.me){Q.__s.hits++;Q.__s.sharp+=a[1];Q.__s.wait+=Q.t-m.t0}return C0.call(this,Q,p,...a)};
window.think=()=>{if(P.dead||P.phase!=='play'||P.t<0)return;const me=P.me,s=P.__s,b=me.ball;
 for(const p of P.players){if(!Number.isFinite(p.ball.x+p.ball.y))s.bad++;if(P.fly&&p.ball.st==='hit')s.moved++}
 if(SK==='mash'){if(Math.random()<.2)tap('Space');if(m.n!==me.n){m={n:me.n,t0:P.t};s.ask++;if(me.hint)s.hints++}return}
 if(!me.q)return;
 if(m.n!==me.n){const q=me.q,k=seen[q.t]||0;s.ask++;if(me.hint)s.hints++;const know=me.hint||(SK==='guess'?false:SK==='learn'?Math.random()<(k>=2?.9:k?.7:0):Math.random()<+SK);
  m={n:me.n,t0:P.t,at:P.t+${+process.env.SLOW || 1}*(1.6+q.t.length*.03+Math.random()*1.2),know,g:Math.floor(Math.random()*3),w:1+Math.floor(Math.random()*2)};seen[q.t]=k+1}
 if(b.st==='pitch'&&m.last!=='pitch')s.rush=Math.min(s.rush,P.t-m.t0);if(m.last==='pitch'&&b.st==='none')s.passed++;m.last=b.st;
 if(P.t<m.at||P.fly||b.st!=='pitch')return;
 const right=P.order.indexOf(me.q.b),to=m.know?right:SK==='guess'||SK==='learn'?m.g:(right+m.w)%3;if(me.aim!==to)tap(['ArrowLeft','ArrowUp','ArrowRight'][to]);
 if(m.off==null)m.off=(Math.random()+Math.random()-1)*.22;if(b.t>=1.1+m.off){tap('Space');m.off=null}};
var G0=window.GG=timeRift;G0.loop.sleep();const R0=G0.scene.render;G0.scene.render=()=>{};window.T=performance.now();const D1=Date.now()-T;Date.now=()=>Math.round(D1+T);
window.adv=(sec,until)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){T+=1000/60;think();G0.step(T,1000/60);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G0.scene.render=R0;T+=1;G0.step(T,1);G0.scene.render=()=>{};return G0.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}hr_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) for (let i = 0; i < 3; i++) { await ev('adv(.4)'); await snap('page' + i); await ev(`tap('Space')`); }
else await ev(`for(let i=0;i<3;i++){adv(.1);tap('Space')}`);
if (at.length) { await ev('adv(.4)'); await snap('card'); }
const all = []; let won = 0; const places = [0, 0, 0, 0], T0 = Date.now(); let r = 0;
for (; r < +rounds && Date.now() - T0 < 38000; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`);
  await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a);resetRobot()`);
  if (!r) for (const s of at) { await ev(`adv(120,${s})`); await snap(String(s).padStart(4, '0')); }
  await ev(`adv(120)`);
  if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;GG.step(T,25)}`); await snap('end'); }
  const o = await ev(`const p=P.me,s=P.__s;return {won:P.won,place:P.players.filter(q=>q.score>p.score).length,s:'build '+buildMs+'ms '+P.won+' me '+p.right+'-'+p.wrong+' asked '+s.ask+' glowing '+s.hints+' hits '+s.hits+' perfect '+s.sharp+' let go '+s.passed+' question to hit '+(s.wait/s.hits).toFixed(1)+'s soonest ball '+s.rush.toFixed(1)+'s bad '+s.bad+' in the air while signs move '+s.moved+' | '+P.players.map(q=>q.score+' ('+q.right+'-'+q.wrong+')').join('  ')}`);
  all.push(o.s); won += o.won ? 1 : 0; places[o.place]++;
}
console.log(skill, 'passed', won, 'of', r, 'places', places.join('/'), '\n ' + all.join('\n '));
await done();
