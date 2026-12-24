// The robot that plays Lantern Dragons with real keys and hand-stepped time; used by the dragon*.mjs tests. ROBOT(skill):
//   guess  knows nothing and follows only the glow   learn  remembers a fact seen once 70% of the time, seen twice 90%   0.8  knows 80%
import { open, ev, sleep } from './play.mjs';
export async function start(skill) {
  await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=20&k=names`);
  for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
  await ev(`window.M=await import('/src/minigames/party/dragon.js');window.A=await import('/src/minigames/party/dragon-art.js');window.P=__learn.party;let held={};window.K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.tap=c=>{K(c,1);K(c,0)};
const hold=(x,y)=>{const w={ArrowLeft:x<-.38,ArrowRight:x>.38,ArrowUp:y<-.38,ArrowDown:y>.38};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){K(c,w[c]);held[c]=w[c]}};window.hold=hold;
let m={},SK='${skill}',tick=0,rest=0,seen={};window.resetRobot=()=>{held={};m={};tick=0;rest=0;seen={};P.__s={leaps:0,ask:0,hints:0,bumps:0,bad:0,still:0,most:0,missing:0};const b=P.game.bumped;P.game.bumped=function(Q,p,o){if(p===Q.me)Q.__s.bumps++;return (this.__b||b).call(this,Q,p,o)};if(!P.game.__b)P.game.__b=b};
window.think=()=>{if(P.dead||P.phase!=='play'||P.t<0)return;const me=P.me,s=P.__s,D=P.game,turn=M.turnAt(P.t);
 for(const p of P.players){if(!Number.isFinite(p.x+p.y+p.z)||p.x<A.FIELD.x0||p.x>A.FIELD.x1||p.y<A.FIELD.y0||p.y>A.FIELD.y1)s.bad++;if(p.q&&turn>=0&&!P.hung[turn].includes(p.q))s.missing++;s.most=Math.max(s.most,p.len)}
 if(P.t<tick)return;tick=P.t+.08;if(me.stun>0||P.t<rest||!me.q||turn<0){hold(0,0);return}if(Math.random()<.015)rest=P.t+.3+Math.random()*.6;
 if(m.n!==me.n){const q=me.q,all=P.sets[P.half],right=all.indexOf(q),k=seen[q.a]||0;s.ask++;if(me.hint)s.hints++;const know=me.hint||(SK==='guess'?false:SK==='learn'?Math.random()<(k>=2?.9:k?.7:0):Math.random()<+SK);
  m={n:me.n,at:P.t+(me.hint?1.6:1.2)+Math.random()*1.4,g:know?right:SK==='guess'||SK==='learn'?Math.floor(Math.random()*4):(right+1+Math.floor(Math.random()*3))%4};seen[q.a]=k+1}
 if(P.t<m.at){hold(0,0);return}
 const to=P.hung[turn].indexOf(P.sets[P.half][m.g]),g=A.SPOTS[to];let dx=g.x-me.x,dy=g.y-me.y;if(me.shut===to){dx=252-me.x;dy=165-me.y}
 A.SPOTS.forEach((o,i)=>{if(i===to)return;const u=me.x-o.x,w=(me.y-o.y)*1.7,q=Math.hypot(u,w);if(q<46){dx+=u/(q||1)*(46-q)*4;dy+=w/(q||1)*(46-q)*4}});
 const d=Math.hypot(dx,dy)||1;hold(Math.abs(dx)<4?0:dx/d,Math.abs(dy)<3?0:dy/d);
 if(me.cool<=0&&P.t>me.free){const x=me.x,y=me.y;me.x+=dx/d*24;me.y+=dy/d*24;const o=D.meets(P,me);me.x=x;me.y=y;if(o&&Math.random()<.3){tap('Space');s.leaps++}}};
// painting every third step keeps the robots quick; the trails are laid in between all the same
let pt=0;const draw=P.game.draw;P.game.draw=function(Q,dt){if(++pt%3===0||window.slow)draw.call(this,Q,window.slow?dt:dt*3)};
var G0=window.GG=timeRift;G0.loop.sleep();const R0=G0.scene.render;G0.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){T+=1000/60;think();G0.step(T,1000/60);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G0.scene.render=R0;T+=1;G0.step(T,1);G0.scene.render=()=>{};return G0.canvas.toDataURL('image/png')}`);
}
