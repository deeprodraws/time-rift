// The robot of Castle Climb: real keys, time stepped by hand.
// kind: 'guess' (glow helps, otherwise picks blindly), 'blind' (never looks at the glow), 'learn'
// (remembers an event it has seen once 70% of the time, twice 90%), or a number 0 to 1.
// slow: 0 robot pace, 1 a quick reader, 1.5 a slow one.
export const ROBOT = (kind, slow) => `window.P=__learn.party;let held={};const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));
const KIND='${kind}',SLOW=${slow};let m={},met={};window.resetRobot=()=>{held={};m={};met={}};window.stuck=0;
const run=d=>{const w={ArrowLeft:d<0,ArrowRight:d>0};for(const c in w)if(!!P.keys[c]!==w[c])K(c,w[c])};
const go=(x,d)=>{const dx=x-P.me.x;run(Math.abs(dx)<d?0:Math.sign(dx));return Math.abs(dx)<d};const hop=()=>{K('Space',1);K('Space',0)};
const X=[191,292,393];
window.think=()=>{if(P.dead||P.phase!=='play'||P.t<0||window.idle)return;const p=P.me,R=Math.random;if(p.stun>0||p.done){run(0);return}
 if(!p.on){run(m.x!=null&&Math.abs(m.x-p.x)>6?Math.sign(m.x-p.x):0);return}
 if(P.t<(m.rest||0)){run(0);return}
 if(p.rail||p.lv<p.q){const x=X[p.open[p.lv]];m.x=x;if(go(x,p.rail?40:30)){run(0);if(m.rq!==p.lv+'/'+p.rail){m.rq=p.lv+'/'+p.rail;m.rest=P.t+(SLOW?.12+R()*.35:0);return}m.rq=0;hop()}return}
 const q=p.plan[p.q];if(!q||P.t<p.lock){run(0);return}const id=p.q+'/'+p.tries;
 if(m.id!==id){const lit=q.hint||p.tries>0,name=q.s.steps[q.k].t,n=met[name]||0,know=KIND==='guess'||KIND==='blind'?0:KIND==='learn'?[0,.7,.9][Math.min(2,n)]:+KIND;
  const i=(lit&&KIND!=='blind')||R()<know?q.good:Math.floor(R()*3);met[name]=n+1;m={id,i,off:(R()-.5)*44,at:P.t+(SLOW?SLOW*(lit?1.1+R()*1.2:KIND==='learn'||+KIND?2+R()*2:1+R()*1.5):.2)}}
 if(P.t<m.at){run(0);m.x=null;return}m.x=X[m.i]+m.off;if(go(m.x,9)){hop()}};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){T+=1000/60;think();G.step(T,1000/60);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};`;
