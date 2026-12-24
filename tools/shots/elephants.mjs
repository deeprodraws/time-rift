// node elephants.mjs [guess|learn|0..1] [rounds] [shot times, e.g. 2,8,15] [tag] : a robot plays the Elephant Cup by hand-stepped time, with
// real keys (eight directions, reads for a second or two, reacts late, sometimes rests).
//   guess  knows nothing and follows only the glow   learn  remembers a fact seen once 70% of the time, seen twice 90%   0.8  knows 80%
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
setTimeout(async () => { console.log("took too long"); await done(); }, 54000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
const [skill = 'learn', rounds = '3', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=18&k=reform`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.M=await import('/src/minigames/party/elephants.js');window.A=await import('/src/minigames/party/elephants-art.js');window.P=__learn.party;let held={};const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.tap=c=>{K(c,1);K(c,0)};
const hold=(x,y)=>{const w={ArrowLeft:x<-.38,ArrowRight:x>.38,ArrowUp:y<-.38,ArrowDown:y>.38};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){K(c,w[c]);held[c]=w[c]}};
let m={},SK='${skill}',tick=0,rest=0,seen={},last=[0,0,0];window.resetRobot=()=>{held={};m={};tick=0;rest=0;seen={};last=[0,0,0];P.__s={kicks:0,stuck:0,edge:0,ask:0,hints:0}};
const G=A.GATES,PO=A.POOL;
window.think=()=>{if(P.dead||P.phase!=='play'||P.t<0)return;const me=P.me,b=me.ball,s=P.__s;
 // how long does a ball lie still, away from its rider?
 if(Math.hypot(b.x-last[0],b.y-last[1])<1&&Math.hypot(b.x-me.x,b.y-me.y)>50){last[2]+=1/60;s.stuck=Math.max(s.stuck,last[2])}else last=[b.x,b.y,0];
 if(!Number.isFinite(b.x+b.y+me.x+me.y)||b.x<10||b.x>470||b.y<100||b.y>240)s.edge++;
 if(P.t<tick)return;tick=P.t+.08;if(me.stun>0||P.t<rest||!me.q){hold(0,0);return}if(Math.random()<.015)rest=P.t+.3+Math.random()*.6;
 if(m.n!==me.n){const q=me.q,right=P.gates.findIndex(g=>g.item===q),k=seen[q.a]||0;s.ask++;if(me.hint)s.hints++;const know=me.hint||(SK==='guess'?false:SK==='learn'?Math.random()<(k>=2?.9:k?.7:0):Math.random()<+SK);
  m={n:me.n,at:P.t+(me.hint?1.6:1.2)+Math.random()*1.4,g:know?right:SK==='guess'||SK==='learn'?Math.floor(Math.random()*4):(right+1+Math.floor(Math.random()*3))%4};seen[q.a]=k+1}
 if(P.t<m.at){hold(0,0);return}
 const j=P.jets.find(k=>!k.done&&P.t>k.t-1.8&&P.t<k.t);if(j&&Math.hypot((me.x-PO.x)/98,(me.y-PO.y)/56)<1){hold(me.x-PO.x,me.y-PO.y);return}
 const g=G[m.g],to=(x,y)=>{let dx=x-me.x,dy=y-me.y;const ux=PO.x-me.x,uy=(PO.y-me.y)*1.5,q=Math.hypot(dx,dy*1.5)||1,nx=dx/q,ny=dy*1.5/q,on=ux*nx+uy*ny,off=ux*ny-uy*nx;if(on>0&&on<q&&Math.abs(off)<52){const z=off>0?-1:1;dx=ux+ny*z*60;dy=(uy-nx*z*60)/1.5}const w=Math.hypot(dx,dy)||1;if(w<4)hold(0,0);else hold(dx/w,dy/w)};
 if(Math.hypot(b.x-me.x,(b.y-me.y)*1.25)>36){to(b.x,b.y);return}
 const dx=g.x-me.x,dy=g.y-me.y,d=Math.hypot(dx,dy),dir=(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8,ang=Math.abs(Math.atan2(Math.sin(Math.atan2(dy,dx)-dir*Math.PI/4),Math.cos(Math.atan2(dy,dx)-dir*Math.PI/4)));
 if(me.dir===dir&&ang<.12&&d<150&&me.cool<=0&&Math.random()<.12){tap('Space');s.kicks++;return}
 const off=Math.abs((me.x-g.x)*g.n[1]-(me.y-g.y)*g.n[0]);if(off>16&&d<62)to(g.x+g.n[0]*58,g.y+g.n[1]*52);else to(g.x-g.n[0]*14,g.y-g.n[1]*14)};
var G0=window.GG=timeRift;G0.loop.sleep();const R0=G0.scene.render;G0.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){T+=1000/60;think();G0.step(T,1000/60);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G0.scene.render=R0;T+=1;G0.step(T,1);G0.scene.render=()=>{};return G0.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}el_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) for (let i = 0; i < 4; i++) { await ev('adv(.4)'); await snap('page' + i); await ev(`tap('Space')`); }
else await ev(`for(let i=0;i<4;i++){adv(.1);tap('Space')}`);
if (at.length) { await ev('adv(.4)'); await snap('card'); }
const all = []; let won = 0; const places = [0, 0, 0, 0];
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`);
  await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a);resetRobot()`);
  if (!r) for (const s of at) { await ev(`adv(120,${s})`); await snap(String(s).padStart(4, '0')); }
  await ev(`adv(120)`);
  if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;GG.step(T,25)}`); await snap('end'); }
  const o = await ev(`const p=P.me,s=P.__s;return {won:P.won,place:P.players.filter(q=>q.score>p.score).length,s:'build '+buildMs+'ms '+P.won+' me '+p.right+'-'+p.wrong+' asked '+s.ask+' glowing '+s.hints+' kicks '+s.kicks+' knocked '+(p.knocks||0)+' longest still '+s.stuck.toFixed(1)+' outside '+s.edge+' | '+P.players.map(q=>q.score+' ('+q.right+'-'+q.wrong+')').join('  ')}`);
  all.push(o.s); won += o.won ? 1 : 0; places[o.place]++;
}
console.log(skill, 'passed', won, 'of', rounds, 'places', places.join('/'), '\n ' + all.join('\n '));
await done();
