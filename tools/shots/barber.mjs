// Peter's Beard Shop: node barber.mjs skill runs [clumsy 0..1] [shots: seconds between pictures, first run] [read seconds]
// A robot with real key events. It reads for a while, knows the answer with chance `skill`, and shaves like a
// person: it heads for the nearest hair, changes its mind a few times a second, and, the clumsier, wanders and pokes noses.
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = process.env.SHOTS.replace(/\\/g, '/') + '/lf/', [skill = '1', runs = '3', clumsy = '0.3', every = '0', read = '1.4', from = '0', to = '999'] = process.argv.slice(2);
const out = [], tell = () => { const o = out.map(JSON.parse); console.log(`skill ${skill} clumsy ${clumsy}: won ${o.filter(q => q.won).length}/${o.length}\n` + out.join('\n')); };
const quit = setTimeout(async () => { tell(); await done(); }, 52000);      // what is finished by then counts
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600), errs.slice(0, 2)); await done(); });
await open('http://127.0.0.1:8172/tools/party.html?ch=14&k=beards');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`window.P=__learn.party;const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,keyCode:{ArrowLeft:37,ArrowRight:39,ArrowUp:38,ArrowDown:40,Space:32}[c],bubbles:true}));
let F=0,m={},held={};const Q=[],later=(n,f)=>Q.push([F+n,f]),tap=c=>{K(c,1);later(3,()=>K(c,0))};
const go=(x,y)=>{for(const [c,w] of [['ArrowLeft',x<0],['ArrowRight',x>0],['ArrowUp',y<0],['ArrowDown',y>0]])if(!!held[c]!==w){K(c,w);held[c]=w}};
const SK=${skill},CL=${clumsy};window.stat={shave:[],ouch:0,rounds:0};
window.think=()=>{if(P.dead||P.phase!=='play'||P.t<0||!P.fact){go(0,0);return}
 if(P.mode==='pick'){go(0,0);if(m.n!==P.asked){m={n:P.asked,at:P.t+${read}*(.6+Math.random()*.8),b:Math.random()<SK?P.fact.b:1-P.fact.b}}
  if(P.t>m.at&&!(m.c>P.t)){m.c=P.t+.25;if(P.side!==m.b)tap(m.b?'ArrowRight':'ArrowLeft');else tap('Space')}return}
 if(P.mode==='shave'){m.sh=1;if(P.t<(m.next||0))return;m.next=P.t+.1+.14*CL+Math.random()*.08;const {cu,sh}=P,ear=40;let best=1e9,t=null;
  for(const q of cu.cells){if(q.cut)continue;const x=cu.x+q.a.x,y=cu.y+20+q.a.y;if(P.found&&Math.random()>CL*.5&&Math.hypot(q.x-P.found.x,q.y-P.found.y)<34)continue;const d=Math.hypot(x-sh.x,y-sh.y)+(q.tache?40:0)+(q.y<0?25:0);if(d<best){best=d;t=[x,y,q]}}
  if(!t){go(0,0);return}let [x,y,q]=t;const lx=q.a.x,ly=20+q.a.y;
  if(Math.random()>CL*.6){if(Math.abs(lx)<20&&ly<32)y=cu.y+30;else if(ly<16&&Math.abs(lx)>20)x=cu.x+Math.sign(lx)*54,y=Math.max(y,cu.y-2)}
  x+=(Math.random()-.5)*50*CL;y+=(Math.random()-.5)*50*CL;const dx=x-sh.x,dy=y-sh.y;go(Math.abs(dx)<4?0:Math.sign(dx),Math.abs(dy)<4?0:Math.sign(dy));
  const n=cu.cells.filter(q=>!q.cut&&Math.hypot(cu.x+q.a.x-sh.x,cu.y+20+q.a.y-sh.y)<26).length,safe=Math.hypot(sh.x-cu.x,sh.y-cu.y-9)>22&&(!P.found||Math.hypot(sh.x-cu.x-P.found.x,sh.y-cu.y-20-P.found.y)>30);if(n>4&&(safe||Math.random()<CL*.15)&&Math.random()<.6)tap('Space');return}
 if(m.sh&&P.mode==='reveal'){m.sh=0;stat.shave.push(+P.shaveT.toFixed(1));stat.ouch+=P.ouch}go(0,0)};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=sec=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;F++;if(F%2)think();for(let j=Q.length-1;j>=0;j--)if(Q[j][0]<=F)Q.splice(j,1)[0][1]();const a=performance.now();G.step(T,25);stat.sum=(stat.sum||0)+performance.now()-a;stat.n=(stat.n||0)+1;if(P.phase==='results')break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async name => fs.writeFileSync(DIR + name + '.png', Buffer.from((await ev('return grab()')).split(',')[1], 'base64'));
if (+every) { await ev('adv(1.6)'); await snap('g_00'); }
for (let r = 0; r < +runs; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`);
  await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.built=performance.now()-a;stat.shave=[];stat.ouch=0;m={}`);
  let n = 1; const step = !r && +every ? +every : 6;
  for (let i = 0; i < 900; i++) { await ev(`adv(${step})`); const t = await ev('return P.t'); if (!r && +every && t > +from && t < +to) await snap('g_' + String(n++).padStart(3, '0') + '_' + (await ev('return P.mode'))); if (await ev(`return P.phase==='results'`)) break; }
  if (!r && +every) { await ev('for(let i=0;i<50;i++){T+=25;G.step(T,25)}'); await snap('g_99'); }
  out.push(await ev(`return JSON.stringify({won:P.won,lvl:P.level,w:P.wrong,clock:Math.round(P.clock),score:P.me.score,ouch:stat.ouch,shave:+(stat.shave.reduce((a,b)=>a+b,0)/stat.shave.length).toFixed(1),worst:Math.max(0,...stat.shave),build:Math.round(built)})`));
}
tell(); console.log('ms a step', await ev('return (stat.sum/stat.n).toFixed(2)')); clearTimeout(quit); await done().catch(() => {});
