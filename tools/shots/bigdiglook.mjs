// node bigdiglook.mjs : rules of the Big Dig, by hand-stepped time with real keys: nobody gets stuck anywhere, also under a landslide or a rising crate; brushing past a
// crate is no answer; pushing is, from every side; the right crate always stands; a long pause does no harm; quitting in the middle.
import { open, ev, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=19&k=uncle`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.P=__learn.party;var G=window.G=timeRift;G.loop.sleep();G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;G.step(T,1000/60)}};window.K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.walk=(x,y,s)=>{const w=[[x<0,'ArrowLeft'],[x>0,'ArrowRight'],[y<0,'ArrowUp'],[y>0,'ArrowDown']];w.forEach(([q,c])=>q&&K(c,1));adv(s);w.forEach(([q,c])=>q&&K(c,0))};
while(P.pages)P.pages.key('Space');P.lobbyAt=0;P.go();adv(3.6);window.me=P.me;P.game.bot=()=>{};window.put=(x,y)=>Object.assign(me,{x,y,vx:0,vy:0,kx:0,ky:0,stun:0,dash:0,cool:0})`);
console.log(await ev(`const out=[];
 // anywhere in any shift: at least one of the four arrows moves the shovel, and two seconds of driving toward the middle gets it somewhere
 for(const [set,t] of [[0,5],[1,35],[2,65]]){P.t=t;adv(.1);let n=0,bad=[];for(let x=18;x<=462;x+=37)for(let y=118;y<=245;y+=21){P.t=t;put(x,y);me.q=null;me.lock=999;adv(.4);let best=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=me.x,v=me.y;walk(a,b,.35);best=Math.max(best,Math.hypot(me.x-u,me.y-v))}n++;if(best<9||!Number.isFinite(me.x+me.y))bad.push([x,y,best.toFixed(0)])}let shut=0;if(set)for(let x=18;x<=462;x+=24)for(let y=150;y<=245;y+=12){if(P.crates.some(c=>Math.abs(x-c.x)<66&&Math.abs(y-13-c.y)<32))continue;for(let i=0;i<4;i++)if(!P.game.way(P,x,y,i))shut++}out.push('ways that lead nowhere '+shut);out.push('shift '+(set+1)+': '+n+' places, stuck '+bad.length+' '+bad.slice(0,5).join(' ')+' earth '+P.soil.ep+' crates '+P.set)}return out.join('\\n')`));
console.log(await ev(`const out=[];const got=[];const s0=P.game.show;P.game.show=function(Q,p,set,i,ok,h){if(p===me)got.push(i+(ok?' right':' wrong'));return s0.call(this,Q,p,set,i,ok,h)};
 const fresh=()=>{me.lock=0;me.q=null;me.hint=false;me.push=0;got.length=0;adv(.05)};P.t=65;const c=P.crates[2];
 for(const [n,x,y,a,b] of [['left',c.x-75,c.y+13,1,0],['right',c.x+75,c.y+13,-1,0],['above',c.x,c.y-38+13,0,1],['below',c.x-10,c.y+40+13,0,-1]]){P.t=65;put(x,y);fresh();walk(a,b,1.2);out.push('push from the '+n+': '+got.join(', '))}
 P.t=65;put(c.x-75,c.y-32+13);fresh();walk(1,0,1.6);out.push('drive along its top: answers '+got.length);
 P.t=65;put(c.x-60,c.y-34+13);fresh();walk(1,1,.45);out.push('brush over its corner at a slant for half a second: answers '+got.length);
 P.t=65;put(c.x-75,c.y+13);fresh();walk(1,0,3.5);out.push('push and keep holding for 3 seconds: answers '+got.length);
 P.t=61;adv(.1);let ok=true;for(let s=0;s<3;s++)for(const p of P.players)for(const k of p.decks[s].cards)if(!P.sets[s].includes(k.item))ok=false;out.push('the right crate stands in every shift for every name of every player: '+ok);
 K('ArrowUp',1);adv(.2);P.leave(false);adv(2);out.push('quit in the middle: closed '+P.dead);return out.join('\\n')`));
await done();
