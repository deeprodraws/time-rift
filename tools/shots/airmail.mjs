// Air Mail robots, with real key events: node airmail.mjs guess|learn|know [rounds]
// guess: follows the glow, else picks any land. learn: remembers a fact it has seen once 70% of the time, twice or more 90%. know: always right.
import { open, ev, sleep, done, errs } from './play.mjs';
const [kind = 'know', runs = '6', read = '1.2'] = process.argv.slice(2);
const quit = setTimeout(async () => { console.log('took too long'); await done(); }, 55000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 500), errs.slice(0, 2)); await done(); });
await open('http://127.0.0.1:8172/tools/party.html?ch=17&k=lanes');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`window.P=__learn.party;const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));let held={},m={},seen={};
const hold=(c,w)=>{if(!!held[c]!==!!w){K(c,w);held[c]=w}},go=(x,y=0)=>{hold('ArrowLeft',x<0);hold('ArrowRight',x>0);hold('ArrowUp',y<0);hold('ArrowDown',y>0)};
window.fresh=()=>{m={};seen={};held={}};window.tap=c=>{K(c,1);K(c,0)};
window.think=()=>{if(P.phase!=='play'||P.t<0){go(0);return}const me=P.me;let up=0;const f=P.flocks.find(q=>q.on&&!q.done);if(f&&Math.random()<.9)up=f.y<120?(me.y<138?1:0):(me.y>104?-1:0);
 if(P.mode!=='fly'){go(0,up);return}
 if(m.n!==P.seen){const it=P.mail.item,s=seen[it.t]||0,known='${kind}'==='know'||('${kind}'==='learn'&&s&&Math.random()<(s>1?.9:.7));m={n:P.seen,at:P.t+${read}+Math.random()*.8,l:P.hint||known?it.land:Math.floor(Math.random()*4),e:(Math.random()-.5)*90};seen[it.t]=s+1}
 if(P.t<m.at){go(0,up);return}
 let d=(m.l*480+m.e-me.wx)%1920;if(d>960)d-=1920;if(d<-960)d+=1920;if(Math.abs(d)<26){go(0,up);tap('Space')}else go(Math.sign(d),up)};
var G=window.G=timeRift;G.loop.sleep();G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);let F=0;window.adv=s=>{for(let i=0;i<Math.round(s*40);i++){T+=25;if(++F%3===0)think();G.step(T,25);if(P.phase==='results')break}}`);
const out = [];
for (let r = 0; r < +runs; r++) {
  if (r) await ev('P.resAt=0;P.again();window.P=__learn.party;adv(.1)');
  await ev('fresh();P.lobbyAt=0;P.pages=null;P.go()'); for (let i = 0; i < 40; i++) { await ev('adv(5)'); if (await ev(`return P.phase==='results'`)) break; }
  out.push(await ev(`return {won:P.won,own:P.me.pts,right:P.right,wrong:P.wrong,letters:P.seen,score:P.me.score,hits:P.flocks.filter(f=>f.hit).length,met:P.deck.cards.filter(c=>c.met).length}`));
}
console.log(`${kind}: passed ${out.filter(o => o.won).length} of ${out.length}`); out.forEach(o => console.log(JSON.stringify(o))); clearTimeout(quit); await done();
