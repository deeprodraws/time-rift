// node snow.mjs [skill 0..1] [rounds] [shot times, e.g. 2,8,15] [tag] : a robot plays Snowball Square by hand-stepped time, with real keys
// (eight directions only, reads for a second or two, reacts late, sometimes rests, aims a little off).
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
setTimeout(async () => { console.log('took too long'); await done(); }, 54000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
const [skill = '1', rounds = '3', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=14&k=beards`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.M=await import('/src/minigames/party/snow.js');window.P=__learn.party;let held={};const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));
const hold=(x,y)=>{const w={ArrowLeft:x<-.35,ArrowRight:x>.35,ArrowUp:y<-.35,ArrowDown:y>.35};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){K(c,w[c]);held[c]=w[c]}};
let m={},SK=${skill},rest=0,tick=0;window.tot=[0,0,0];window.resetRobot=()=>{held={};m={};rest=0;tick=0;P.__c=[0,0];const h=P.hit;P.hit=function(o,...a){if(o===P.me&&!(o.safe>P.t))P.__c[1]++;return h.call(this,o,...a)}};
window.think=()=>{if(P.dead||P.phase!=='play'||P.t<0)return;const G=P.game,me=P.me;if(me.stun>0){hold(0,0);return}
 if(P.t<tick)return;tick=P.t+.09;if(P.t<rest){hold(0,0);return}if(rest>P.t+5)rest=0;if(Math.random()<.02)rest=P.t+.3+Math.random()*.7;
 if(m.n!==me.n){const it=G.item(P,me);m={n:me.n,at:Math.max(P.t,me.lock)+(SK===.5?.4+Math.random()*.6:1.6+Math.random()*1.6),i:Math.random()<SK?it.b:1-it.b,off:(Math.random()-.5)*30}}
 const roll=P.rolls.find(r=>!r.over&&P.t>r.t-1.5);if(roll&&Math.abs(me.y-roll.y)<18){hold(0,roll.y>172?-1:1);return}
 if(P.t<m.at){hold(0,0);return}
 const i=m.i,y=i?188:154;let b=null,bt=99;for(let k=0;k<3;k++)for(let w=0;w<5;w+=.25){const x=M.sleighX(i,k,P.t+w+.3);if(x>44&&x<436&&Math.abs(x-me.x)/104<=w+.3&&w<bt){bt=w;b=x}}
 const lined=[0,1,2].some(k=>Math.abs(M.sleighX(i,k,P.t+.3)+m.off-me.x)<20);
 if(lined&&Math.abs(me.y-y)<22){if(me.dir===(i?2:6)){hold(0,0);if(me.cool<=0){K('Space',1);K('Space',0);P.__c[0]++;m.off=(Math.random()-.5)*50}}else hold(0,i?1:-1);return}
 const w=[[100,176],[200,160],[282,186],[388,170]].find(w=>Math.abs(me.x-w[0])<32&&Math.abs(me.y-w[1]+2)<11);
 const dx=(b==null?240:b+m.off)-me.x,dy=y-me.y;hold(w?0:Math.abs(dx)>7?Math.sign(dx):0,w?(me.y>w[1]-2?1:-1):Math.abs(dy)>8?Math.sign(dy):0)};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){T+=1000/60;think();G.step(T,1000/60);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}sn_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) { await ev('adv(.4)'); await snap('card'); }
const all = []; let won = 0; const places = [0, 0, 0, 0];
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`);
  await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a);resetRobot()`);
  if (!r) for (const s of at) { await ev(`adv(120,${s})`); await snap(String(s).padStart(2, '0')); }
  await ev(`adv(120)`);
  if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('end'); }
  const o = await ev(`const p=P.me;return {won:P.won,place:P.players.filter(q=>q.score>p.score).length,s:'build '+buildMs+'ms '+P.won+' me '+p.right+'-'+p.wrong+' ('+P.__c[0]+' thrown, hit '+P.__c[1]+') | '+P.players.map(q=>q.score+' ('+q.right+'-'+q.wrong+')').join('  ')}`);
  all.push(o.s); won += o.won ? 1 : 0; places[o.place]++;
}
console.log('skill', skill, 'passed', won, 'of', rounds, 'places', places.join('/'), '\n ' + all.join('\n '));
await done();
