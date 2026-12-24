// Siberian Express robots, with real key events: node express.mjs guess|learn|know|slow [rounds] [seconds of reading]
// guess: follows the glow, else picks any track. learn: remembers a name it has seen once 70% of the time, twice or more 90%.
// know: always right, at full steam once it has read. slow: like learn, but needs 3 seconds a board, and holds the left arrow while reading.
import { open, ev, sleep, done, errs } from './play.mjs';
const [kind = 'know', runs = '6', read = kind === 'slow' ? '9' : '1.6'] = process.argv.slice(2);
const quit = setTimeout(async () => { console.log('took too long'); await done(); }, 55000);
for (const w of ['unhandledRejection', 'uncaughtException']) process.on(w, async e => { console.log('failed:', String(e).slice(0, 500), errs.slice(0, 2)); await done(); });
await open('http://127.0.0.1:8172/tools/party.html?ch=21&k=who');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`window.P=__learn.party;const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true})),kind='${kind}';let held={},m={},seen={},late=0;
const hold=(c,w)=>{if(!!held[c]!==!!w){K(c,w);held[c]=w}};window.fresh=()=>{for(const c in held)hold(c,0);m={};seen={};late=0};window.late=()=>late;const tap=c=>{K(c,1);K(c,0)};
window.think=()=>{if(P.phase!=='play'||P.t<0)return;
 if(P.beast&&P.beast.st==='on'&&P.X===undefined&&P.beast.t>1.1&&Math.random()<.2)tap('Space');
 if(P.mode!=='ask'){if(m.k===P.k-1&&!m.ready){late++;m.ready=1}hold('ArrowLeft',0);hold('ArrowRight',P.pileOn&&kind!=='slow'||kind==='know'&&!P.beast);return}
 if(m.k!==P.k){const a=P.now.item.a,s=seen[a]||0,sure=kind==='know'||(kind!=='guess'&&s&&Math.random()<(s>1?.9:.7));m={k:P.k,at:P.t+${read}*(P.hint&&kind==='slow'?.5:1)+Math.random()*.6,l:P.hint||sure?P.good:Math.floor(Math.random()*3)};seen[a]=s+1}
 if(P.t<m.at){hold('ArrowLeft',kind==='slow');hold('ArrowRight',0);return}
 m.ready=1;hold('ArrowLeft',0);hold('ArrowRight',kind==='know');if(P.lane!==m.l)tap(P.lane>m.l?'ArrowUp':'ArrowDown')};
var G=window.G=timeRift;G.loop.sleep();G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);let F=0;window.adv=s=>{for(let i=0;i<Math.round(s*40);i++){T+=25;if(++F%3===0)think();G.step(T,25);if(P.phase==='results')break}}`);
const out = [];
for (let r = 0; r < +runs; r++) {
  if (r) await ev('P.resAt=0;P.again();window.P=__learn.party;adv(.1)');
  await ev('fresh();P.lobbyAt=0;P.pages=null;P.go()'); for (let i = 0; i < 70; i++) { await ev('adv(5)'); if (await ev(`return P.phase==='results'`)) break; }
  out.push(await ev(`return {won:P.won,own:P.me.pts,right:P.right,wrong:P.wrong,secs:Math.round(P.home||P.t),score:P.me.score,halts:P.halts,shooed:P.shooed,late:late(),wagons:P.cars.length}`));
}
console.log(`${kind}: passed ${out.filter(o => o.won).length} of ${out.length}`); out.forEach(o => console.log(JSON.stringify(o))); clearTimeout(quit); await done();
