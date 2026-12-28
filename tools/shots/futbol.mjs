// node paper.mjs [guess|learn|0..1] [rounds] [shot times, e.g. 2,8,15] [tag] : a robot plays Street Football by hand-stepped time, with real keys.
//   guess  knows nothing and follows only the glow   learn  remembers a fact seen once 70% of the time, seen twice 90%   0.8  knows 80%
// SLOW=1.2 makes the robot take that many seconds longer over every question, like a person who still looks for the goal.
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
const [skill = 'learn', rounds = '3', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=27&k=regimes`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.P=__learn.party;let held={};const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.tap=c=>{K(c,1);K(c,0)};
const hold=(x,y)=>{const w={ArrowLeft:x<-.38,ArrowRight:x>.38,ArrowUp:y<-.38,ArrowDown:y>.38};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){K(c,w[c]);held[c]=w[c]}};
let m={},SK='${skill}',tick=0,seen={},last=[0,0,0];window.resetRobot=()=>{held={};m={};tick=0;seen={};last=[0,0,0];P.__s={thrown:0,saved:0,slip:0,stuck:0,bad:0,ask:0,hints:0,noRight:0,ride:0,n:0}};
const D0=P.game.deliver;P.game.deliver=function(Q,p,i){if(p.me&&m.n===p.n&&i!==m.g)Q.__s.slip++;if(p.me){Q.__s.ride+=Q.t-m.at;Q.__s.n++}return D0.call(this,Q,p,i)};
const V0=P.game.saved;P.game.saved=function(Q,p,i){if(p.me)Q.__s.saved++;return V0.call(this,Q,p,i)};
window.think=()=>{if(P.dead||P.phase!=='play'||P.t<0)return;const me=P.me,s=P.__s;
 for(const p of P.players){if(!Number.isFinite(p.x+p.y)||p.x<60||p.x>420||p.y<150||p.y>222||!Number.isFinite(p.ball.x+p.ball.y+p.ball.z))s.bad++;if(p.q&&P.set>=0&&P.goals.filter(c=>c.item===p.q).length!==1)s.noRight++}
 if((me.ix||me.iy)&&Math.hypot(me.x-last[0],me.y-last[1])<3){last[2]+=1/60;s.stuck=Math.max(s.stuck,last[2])}else last=[me.x,me.y,0];
 if(P.t<tick)return;tick=P.t+.08;if(!me.q||P.set<0){hold(0,0);return}
 if(m.n!==me.n){const q=me.q,right=P.goals.findIndex(c=>c.item===q),k=seen[q.a]||0;s.ask++;if(me.hint)s.hints++;const know=me.hint||(SK==='guess'?false:SK==='learn'?Math.random()<(k>=2?.9:k?.7:0):Math.random()<+SK);
  m={n:me.n,at:P.t+${+process.env.SLOW || 0}+(me.hint?1.6:1.3)+Math.random()*1.4,g:know?right:SK==='guess'||SK==='learn'?Math.floor(Math.random()*4):(right+1+Math.floor(Math.random()*3))%4};seen[q.a]=k+1}
 if(P.t<m.at){hold(0,0);return}
 const x=me.ix,y=me.iy,go=P.game.steer(P,me,m.g),a=me.ix,b=me.iy;me.ix=x;me.iy=y;hold(a,b);if(go&&me.cool<=0&&me.ball.st==='feet'&&Math.random()<.5){tap('Space');s.thrown++}};
var G0=window.GG=timeRift;G0.loop.sleep();const R0=G0.scene.render;G0.scene.render=()=>{};window.T=performance.now();const D1=Date.now()-T;Date.now=()=>Math.round(D1+T);
window.adv=(sec,until)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){T+=1000/60;think();G0.step(T,1000/60);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G0.scene.render=R0;T+=1;G0.step(T,1);G0.scene.render=()=>{};return G0.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}fb_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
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
  const o = await ev(`const p=P.me,s=P.__s;return {won:P.won,place:P.players.filter(q=>q.score>p.score).length,s:'build '+buildMs+'ms '+P.won+' me '+p.right+'-'+p.wrong+' asked '+s.ask+' glowing '+s.hints+' kicks '+s.thrown+' stopped '+s.saved+' wrong goal by accident '+s.slip+' run+kick '+(s.ride/s.n).toFixed(1)+'s stuck '+s.stuck.toFixed(1)+' outside '+s.bad+' not one right goal '+s.noRight+' | '+P.players.map(q=>q.score+' ('+q.right+'-'+q.wrong+')').join('  ')}`);
  all.push(o.s); won += o.won ? 1 : 0; places[o.place]++;
}
console.log(skill, 'passed', won, 'of', r, 'places', places.join('/'), '\n ' + all.join('\n '));
await done();
