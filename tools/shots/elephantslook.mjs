// node elephantslook.mjs : rules of the Elephant Cup, checked by hand-stepped time with real keys: a ball in every corner and against every
// wall comes out when the elephant walks away; a ball only swinging past a gate does not go in; holding a key after a goal does no harm;
// a ball knocked by a rival cannot go through a gate; the right gate always stands; quitting in the middle.
import { open, ev, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 54000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=18&k=reform`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.A=await import('/src/minigames/party/elephants-art.js');window.P=__learn.party;var G=window.G=timeRift;G.loop.sleep();G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;G.step(T,1000/60)}};window.K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.walk=(x,y,s)=>{const w=[[x<0,'ArrowLeft'],[x>0,'ArrowRight'],[y<0,'ArrowUp'],[y>0,'ArrowDown']];w.forEach(([q,c])=>q&&K(c,1));adv(s);w.forEach(([q,c])=>q&&K(c,0))};
while(P.pages)P.pages.key('Space');P.lobbyAt=0;P.go();adv(3.6);window.me=P.me;window.b=me.ball;P.game.bot=()=>{};P.players.slice(1).forEach((p,i)=>{p.x=200+i*30;p.y=228;p.ball.x=200+i*30;p.ball.y=212});P.jets.forEach(j=>j.t=999);
window.put=(x,y,u,v)=>{Object.assign(me,{x,y,vx:0,vy:0,kx:0,ky:0,stun:0,dash:0});Object.assign(b,{x:u,y:v,vx:0,vy:0,z:0,back:null,own:true,free:0,idle:0,shut:null})}`);
console.log(await ev(`const out=[],spots=[[24,190],[24,212],[44,232],[436,232],[456,212],[456,190],[122,112],[358,112],[240,232],[240,112],[90,132],[390,132],[240,170],[240,206]];let bad=0,n=0;
P.t0=0;for(const [x,y] of spots)for(let d=0;d<8;d++){const a=d*Math.PI/4;if(Math.hypot((x+Math.cos(a)*25-240)/40,(y+Math.sin(a)*20-188)/22)<1)continue;P.players.slice(1).forEach((p,i)=>{p.x=x<240?390:90;p.y=170+i*24;p.ball.x=p.x;p.ball.y=p.y+12});P.t=5;put(x+Math.cos(a)*25,y+Math.sin(a)*20,x,y);me.q=null;me.lock=999;adv(.05);const cx=240-x,cy=(y>200?150:215)-y;walk(Math.abs(cx)>20?Math.sign(cx):0,Math.sign(cy),.9);n++;const far=Math.hypot(b.x-me.x,b.y-me.y);if(far>46||!Number.isFinite(far)){bad++;out.push('left behind at '+x+','+y+' side '+d+' by '+far.toFixed(0))}}
P.t=5;out.push('balls in corners and against walls: '+n+' tries, left behind '+bad);return out.join('\\n')`));
console.log(await ev(`const out=[],g=A.GATES[1];P.t=6;const goals=[];const s0=P.game.show;P.game.show=function(Q,p,gi,ok,h){if(p===me)goals.push(gi+(ok?' right':' wrong'));return s0.call(this,Q,p,gi,ok,h)};
const fresh=()=>{me.lock=0;me.q=null;adv(.05)};
put(152,122,152,108);fresh();me.dir=6;walk(0,1,.6);out.push('ball in front of a gate, walk away: goals '+goals.length);
put(110,122,132,112);fresh();walk(1,0,1);out.push('walk along the wall past the gate: goals '+goals.length);
put(152,150,152,130);fresh();walk(0,-1,4);out.push('walk in and keep holding the key for 4 s: goals '+goals.join(', '));goals.length=0;
fresh();put(300,200,152,125);fresh();b.own=false;b.vy=-230;adv(.6);out.push('knocked at a gate by a rival: goals '+goals.length+', ball y '+b.y.toFixed(0));
put(152,170,152,150);fresh();me.dir=6;K('Space',1);K('Space',0);adv(.6);out.push('kicked at a gate: goals '+goals.join(', '));
let ok=true;for(const t of [10,30,50,70]){P.t=t;adv(.3);P.game.step(P,.01);const set=P.half?1:0;for(const p of P.players){for(const c of p.decks[set].cards)if(!P.gates.some(q=>q.item===c.item))ok=false}}out.push('the right gate stands for every name of every player: '+ok);
K('ArrowUp',1);adv(.2);P.leave(false);adv(2);out.push('quit in the middle: closed '+P.dead);return out.join('\\n')`));
await done();
