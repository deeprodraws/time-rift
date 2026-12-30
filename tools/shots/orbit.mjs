// node orbit.mjs [guess|learn|slow|0..1] [rounds] [shot times, e.g. 2,8,15] [tag] : a robot plays Space Race by hand-stepped time, with real keys.
//   guess  knows nothing and follows only the glow   learn  remembers an event seen once 70% of the time, seen twice 90%
//   slow   as learn, but needs 2.4 to 3.4 seconds     0.8    knows 80%. RIVALS=3: four capsules. COMET=1: a picture of the comet
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
const [skill = 'learn', rounds = '3', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=26&k=thaw`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
if (process.env.RIVALS) await ev(`__learn.party.game.rivals=${+process.env.RIVALS}`);
await ev(`window.P=__learn.party;let held={};const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.tap=c=>{K(c,1);K(c,0)};
const hold=(x,y)=>{const w={ArrowLeft:x<-.38,ArrowRight:x>.38,ArrowUp:y<-.38,ArrowDown:y>.38};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){K(c,w[c]);held[c]=w[c]}};
let m={},SK='${skill}',tick=0,seen=new Map();window.resetRobot=()=>{held={};m={};tick=0;seen=new Map();P.__s={ask:0,slip:0,bad:0,two:0}};
const A0=P.game.answer;P.game.answer=function(Q,p,i){if(p.me&&m.g!==i&&P===Q)Q.__s.slip++;return A0.call(this,Q,p,i)};
window.think=()=>{if(P.dead||P.phase!=='play'||P.t<0||P.last){if(P.last)hold(0,0);return}const me=P.me,s=P.__s;
 for(const p of P.players)if(!Number.isFinite(p.x+p.y)||p.x<10||p.x>470||p.y<70||p.y>245)s.bad++;
 if(P.t<tick)return;tick=P.t+.07;const q=me.plan[me.q],id=me.q+'/'+me.tries;
 if(!q||P.t<me.lock){hold(0,me.y<222?.5:0);return}
 if(m.id!==id){const st=q.s.steps[q.k],from=q.s.steps[q.k-1].y,k=seen.get(st)||0,L=SK==='learn'||SK==='slow',know=q.hint||me.tries||(SK==='guess'?false:L?Math.random()<(k>=2?.9:k?.7:0):Math.random()<+SK);s.ask++;
  if(q.set.filter(e=>e.y>=from&&e.y<=st.y+1).length!==1)s.two++;
  m={id,at:P.t+(SK==='slow'?2.4+Math.random():q.hint?.9+Math.random()*.9:1.3+Math.random()*1.3),g:know?q.good:SK==='guess'||L?Math.floor(Math.random()*3):(q.good+1+Math.floor(Math.random()*2))%3};seen.set(st,k+1)}
 if(P.t<m.at){hold(0,0);return}
 const x=me.ix,y=me.iy;P.game.steer(me,m.g);const a=me.ix,b=me.iy;me.ix=x;me.iy=y;hold(a,b)};
var G0=window.GG=timeRift;G0.loop.sleep();const R0=G0.scene.render;G0.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){T+=1000/60;think();G0.step(T,1000/60);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G0.scene.render=R0;T+=1;G0.step(T,1);G0.scene.render=()=>{};return G0.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}ob_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) for (let i = 0; i < 3; i++) { await ev('adv(.4)'); await snap('page' + i); await ev(`tap('Space')`); }
else await ev(`for(let i=0;i<3;i++){adv(.1);tap('Space')}`);
if (at.length) { await ev('adv(.4)'); await snap('card'); }
const all = []; let won = 0; const places = [0, 0, 0, 0], T0 = Date.now(); let r = 0;
for (; r < +rounds && Date.now() - T0 < 38000; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`);
  await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a);resetRobot()`);
  if (!at.length) await ev(`P.globe.paint=()=>{}`);
  if (!r) for (const s of at) { await ev(`adv(120,${s})`); await snap(String(s).padStart(5, '0')); }
  if (!r && process.env.COMET) { await ev(`adv(120,P.cometAt-2)`); await snap('comet0'); await ev(`adv(120,P.cometAt+3)`); await snap('comet'); }
  if (at.length && !r) { await ev(`while(!P.last&&P.phase==='play')adv(.1);adv(3.4)`); await snap('last'); }
  await ev(`adv(130)`);
  if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;GG.step(T,25)}`); await snap('zend'); }
  const o = await ev(`const p=P.me,s=P.__s;return {won:P.won,place:P.players.filter(q=>q.score>p.score).length,s:'build '+buildMs+'ms '+P.won+' right '+p.right+' wrong '+p.wrong+' docked '+p.q+'/'+p.plan.length+' at '+(p.done||'-')+' s, other satellite than meant '+s.slip+' outside '+s.bad+' two right answers '+s.two+' | '+P.players.map(q=>q.score+' ('+q.right+' right, '+q.q+' docked)').join('  ')+' '+P.stories.map(c=>c.title.split(' ').pop())}`);
  all.push(o.s); won += o.won ? 1 : 0; places[o.place]++;
}
console.log(skill, 'passed', won, 'of', r, 'places', places.join('/'), '\n ' + all.join('\n '));
await done();
