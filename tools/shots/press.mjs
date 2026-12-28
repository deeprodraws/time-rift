// Press Photographer robots, with real key events: node press.mjs guess|learn|know|slow [rounds] [seconds of reading]
// guess: follows the glow, else snaps any exhibit. learn: remembers a name it has seen once 70% of the time, twice or more 90%.
// (Phaser drops one of two key events made in the same instant, so hold() looks at what the game heard and tries again.)
// know: always right. slow: like learn, but needs 3 seconds an answer (it stops at every exhibit) and never skips the reason.
import { open, ev, sleep, done, errs } from './play.mjs';
const [kind = 'know', runs = '6', read = kind === 'slow' ? '3' : '1'] = process.argv.slice(2);
const quit = setTimeout(async () => { console.log('took too long'); await done(); }, 55000);
for (const w of ['unhandledRejection', 'uncaughtException']) process.on(w, async e => { console.log('failed:', String(e).slice(0, 500), errs.slice(0, 2)); await done(); });
await open('http://127.0.0.1:8172/tools/party.html?ch=24&k=zones');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`window.P=__learn.party;const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true})),kind='${kind}';let held={},m={},seen={};window.bad=0;window.opts=[];
const hold=(c,w)=>{if(!!P.keys[c]!==!!w){K(c,w);held[c]=w}},tap=c=>{K(c,1);K(c,0)},stop=()=>{for(const c in held)hold(c,0)};window.fresh=()=>{stop();m={};seen={};bad=0;opts=[]};
const go=(x,y)=>{const dx=x-P.ax-P.vx*.08,dy=y-P.ay-P.vy*.08;hold('ArrowRight',dx>9);hold('ArrowLeft',dx<-9);hold('ArrowDown',dy>9);hold('ArrowUp',dy<-9);return Math.abs(dx)<14&&Math.abs(dy)<14};
window.think=()=>{if(P.phase!=='play'||P.t<0)return;
 if(P.mode==='front'){stop();if(P.page&&P.t>P.pageAt+3)tap('Space');return}
 if(P.mode==='arrive'||P.mode==='show'){stop();if(kind!=='slow'&&P.t>P.noteAt+(kind==='know'?1.2:3.2))tap('Space');return}
 if(P.mode!=='ask')return;
 if(m.k!==P.k){const a=P.now.item.a,s=seen[a]||0,sure=kind==='know'||(kind!=='guess'&&s&&Math.random()<(s>1?.9:.7)),full=P.slots.filter(q=>q.item);opts.push(full.length);if(!P.slots[P.good]||P.slots[P.good].item!==P.now.item)bad++;
  const T=P.hint||sure?P.good:full[Math.floor(Math.random()*full.length)].i;m={k:P.k,at:P.t+${read},T,tour:kind==='slow'&&!P.hint?full.map(q=>q.i).filter(i=>i!==T):[]};seen[a]=s+1}
 if(P.t<m.at){stop();return}const i=m.tour.length?m.tour[0]:m.T,s=P.slots[i];if(go(s.x,s.y-52)){if(m.tour.length){m.tour.shift();m.at=P.t+${read}}else if(P.see&&P.see.s===s){stop();tap('Space')}}};
var G=window.G=timeRift;G.loop.sleep();G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);let F=0;window.adv=s=>{for(let i=0;i<Math.round(s*40);i++){T+=25;if(++F%3===0)think();G.step(T,25);if(P.phase==='results')break}}`);
const out = [];
for (let r = 0; r < +runs; r++) {
  if (r) await ev('P.resAt=0;P.again();window.P=__learn.party;adv(.1)');
  await ev('fresh();P.lobbyAt=0;P.pages=null;P.go()'); for (let i = 0; i < 90; i++) { await ev('adv(5)'); if (await ev(`return P.phase==='results'`)) break; }
  out.push(await ev(`return {won:P.won,own:P.me.pts,right:P.right,wrong:P.wrong,secs:Math.round(P.home||P.t),score:P.me.score,calls:P.k,bad,opts:opts.join('')}`));
}
console.log(`${kind}: passed ${out.filter(o => o.won).length} of ${out.length}`); out.forEach(o => console.log(JSON.stringify(o))); clearTimeout(quit); await done();
