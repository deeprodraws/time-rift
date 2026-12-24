// The Frozen Siege: node siege.mjs skill runs [aim error 0..1] [shots: seconds between pictures, first run]
// A robot that plays with real key events. It reads for 1.3 to 2.3 s, then knows the answer with chance `skill`.
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = process.env.SHOTS.replace(/\\/g, '/') + '/lf/', [skill = '1', runs = '3', sloppy = '0.3', every = '0', read = '1.3'] = process.argv.slice(2);
const quit = setTimeout(async () => { console.log('took too long'); await done(); }, 54000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 400), errs.slice(0, 2)); await done(); });
await open('http://127.0.0.1:8172/tools/party.html?ch=3&k=catapult');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`window.P=__learn.party;const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,keyCode:{ArrowLeft:37,ArrowRight:39,Space:32}[c],bubbles:true}));
let F=0,m={},held={};const Q=[],later=(n,f)=>Q.push([F+n,f]),go=d=>{for(const [c,w] of [['ArrowLeft',d<0],['ArrowRight',d>0]])if(!!held[c]!==w){K(c,w);held[c]=w}},tap=()=>{K('Space',1);later(2,()=>K('Space',0))};
const SK=${skill},SL=${sloppy};window.stat={hot:0,cycles:[],bull:0,shots:0};
window.think=()=>{if(P.dead||P.phase!=='play'||P.t<0||!P.fact){go(0);return}const me=P.me;
 if(me.stun>0.8&&!m.h){m.h=1;stat.hot++}if(!me.stun)m.h=0;
 if(P.mode==='pick'){if(m.n!==P.asked){if(m.at0&&P.t>m.at0)stat.cycles.push(+(P.t-m.at0).toFixed(1));m={n:P.asked,at0:P.t,at:P.t+${read}+Math.random(),b:Math.random()<SK?P.fact.b:1-P.fact.b}}
  const pot=P.pots.find(q=>q.t<q.T&&Math.abs(q.x-me.x)<24),ready=P.t>m.at,X=[62,168][m.b];
  if(ready&&Math.abs(me.x-X)<30&&me.stun<=0){go(0);if(!(m.c>P.t)){m.c=P.t+.3;if(m.b===P.fact.b&&m.b===1){K('Space',1);m.hold=1}else tap()}return}
  if(ready){go(Math.sign(X-me.x));return}if(pot){go(me.x>240?-1:me.x<30?1:me.x>=pot.x?1:-1);return}go(0);return}
 go(0);
 if(P.mode==='draw'){if(m.err==null){m.err=(Math.random()-.5)*2*SL*60;stat.shots++}if(P.now!=null&&Math.abs(290+320*P.now-P.aim[0]-m.err)<9){K('Space',0)}}
 if(P.mode==='ride'&&P.poles){const x=P.horses[0].x+58,q=P.poles.find(s=>!s.hit&&!s.tried&&x>s.x-6+(s.e??(s.e=(Math.random()-.5)*2*SL*40)));if(q){q.tried=1;tap()}}
};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=sec=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;F++;if(F%2)think();for(let j=Q.length-1;j>=0;j--)if(Q[j][0]<=F)Q.splice(j,1)[0][1]();const a=performance.now();G.step(T,25);const q=performance.now()-a;stat.n=(stat.n||0)+1;stat.sum=(stat.sum||0)+q;stat.max=Math.max(stat.max||0,q);if(P.phase==='results')break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async name => fs.writeFileSync(DIR + name + '.png', Buffer.from((await ev('return grab()')).split(',')[1], 'base64'));
const out = []; if (+every) { await ev('adv(.2)'); await snap('g_00'); }
for (let r = 0; r < +runs; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`);
  await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.built=performance.now()-a;stat.hot=0;stat.cycles=[];m={}`);
  let n = 1; const step = !r && +every ? +every : 6;
  for (let i = 0; i < 400; i++) { await ev(`adv(${step})`); if (!r && +every && i * step > 3) { const md = await ev('return P.mode+(P.mode==="oops"?P.oopsArm:"")'); await snap('g_' + String(n++).padStart(3, '0') + '_' + md); }; if (await ev(`return P.phase==='results'`)) break; }
  if (!r && +every) { await ev('for(let i=0;i<50;i++){T+=25;G.step(T,25)}'); await snap('g_99'); }
  out.push(await ev(`return JSON.stringify({won:P.won,lvl:P.level,r:P.right,w:P.wrong,clock:Math.round(P.clock),t:Math.round(P.t),score:P.me.score,bull:P.bull||0,hot:stat.hot,cyc:+(stat.cycles.reduce((a,b)=>a+b,0)/stat.cycles.length).toFixed(1),build:Math.round(built)})`));
}
const o = out.map(JSON.parse); console.log('ms a step, rendering off:', await ev('return [stat.sum/stat.n, stat.max].map(v=>v.toFixed(1)).join(" worst ")'));console.log(`skill ${skill}: won ${o.filter(q => q.won).length}/${o.length}\n` + out.join('\n'));
clearTimeout(quit); await done().catch(() => {});
