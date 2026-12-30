// Harbor Crane robots, with real key events: node crane.mjs guess|learn|know|slow [rounds]
// guess: follows the glow, else sets the box on any ship. learn: remembers a thing it has seen once 70% of the time, twice or more 90%.
// know: always right. slow: like learn, but thinks 3 to 5 seconds, overshoots, taps SPACE at the wrong moment, stops short and starts again.
import { open, ev, sleep, done, errs } from './play.mjs';
const [kind = 'know', runs = '6'] = process.argv.slice(2);
const quit = setTimeout(async () => { console.log('took too long'); await done(); }, 55000);
for (const w of ['unhandledRejection', 'uncaughtException']) process.on(w, async e => { console.log('failed:', String(e).slice(0, 500), errs.slice(0, 2)); await done(); });
await open('http://127.0.0.1:8172/tools/party.html?ch=25&k=lanes');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`window.P=__learn.party;const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true})),kind='${kind}',slow=kind==='slow';let m={},seen={};window.trips=[];
const hold=(c,w)=>{if(!!P.keys[c]!==!!w)K(c,w)},tap=c=>{K(c,1);K(c,0)},stop=()=>{for(const c of ['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'])hold(c,0)};window.fresh=()=>{stop();m={};seen={};trips=[]};
const go=(x,tol)=>{const d=x-P.hx-P.hv*.12;hold('ArrowRight',d>tol);hold('ArrowLeft',d<-tol);return Math.abs(d)<=tol};
window.think=()=>{if(P.phase!=='play'||P.t<0)return;if(P.mode==='sail'||P.mode==='grab'||P.mode==='fall'){stop();return}
 const wait=slow?2.5:kind==='know'?.2:1.6;
 if(P.mode==='free'){if(P.note.visible&&P.t<P.noteAt+wait){stop();return}if(slow&&Math.random()<.004)tap('Space');if(go(62+(slow?m.off||0:0),12)&&P.trainBox&&P.train>-8){stop();m={off:(Math.random()-.5)*50};tap('Space')}return}
 if(m.k!==P.k||m.item!==P.now.item){const it=P.now.item,s=seen[it.t]||0,sure=kind==='know'||(kind!=='guess'&&s&&Math.random()<(s>1?.9:.7)),n=P.hint||sure?it.n:Math.floor(Math.random()*3);seen[it.t]=s+1;
  m={...m,k:P.k,item:it,at:P.t+(slow?3+Math.random()*2:.9),born:P.t,x:P.ships[n].x+(slow?30+Math.random()*100:92+(Math.random()<.5?-28:28)),tour:slow?[P.ships[(n+1)%3].x+70]:[],down:Math.random()<.5}}
 if(P.t<m.at){stop();return}if(slow&&Math.random()<.01&&P.hx<100)tap('Space');
 if(m.tour.length){if(go(m.tour[0],26))m.tour.shift();return}
 if(go(m.x,slow?24:10)){if(m.down&&!m.low){m.low=P.t+.5}hold('ArrowDown',m.low>P.t);if(m.low>P.t)return;stop();if(!P.over_){m.x+=m.x<P.ships[1].x+70?9:-9;return}trips.push(P.t-m.born);tap('Space')}};
var G=window.G=timeRift;G.loop.sleep();G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);let F=0;window.adv=s=>{for(let i=0;i<Math.round(s*40);i++){T+=25;if(++F%3===0)think();G.step(T,25);if(P.phase==='results')break}}`);
const out = [];
for (let r = 0; r < +runs; r++) {
  if (r) await ev('P.resAt=0;P.again();window.P=__learn.party;adv(.1)');
  await ev('fresh();P.lobbyAt=0;P.pages=null;P.go()'); for (let i = 0; i < 120; i++) { await ev('adv(5)'); if (await ev(`return P.phase==='results'`)) break; }
  out.push(await ev(`return {won:P.won,own:P.me.pts,right:P.right,wrong:P.wrong,soft:P.soft,secs:Math.round(P.t),score:P.me.score,done:P.done,trip:+(trips.reduce((a,b)=>a+b,0)/trips.length).toFixed(1),objs:P.actors.length}`));
}
console.log(`${kind}: passed ${out.filter(o => o.won).length} of ${out.length}`); out.forEach(o => console.log(JSON.stringify(o))); clearTimeout(quit); await done();
