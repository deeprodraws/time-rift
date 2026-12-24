// node coffee.mjs [skill 0..1] [rounds] [shot times, e.g. 2,8,15] [tag] [bank at] : a robot plays Coffeehouse Rush by hand-stepped time, with real keys
// (eight directions only, reads for a second or two, reacts late, sometimes rests).
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
setTimeout(async () => { console.log('took too long'); await done(); }, 54000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
const [skill = '1', rounds = '3', times = '', tag = 'a', bank = '4'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=11&k=coffee`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.P=__learn.party;let held={};const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));
const hold=(x,y)=>{const w={ArrowLeft:x<-.35,ArrowRight:x>.35,ArrowUp:y<-.35,ArrowDown:y>.35};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){K(c,w[c]);held[c]=w[c]}};
let m={},SK=${skill},rest=0,tick=0,cr=0,sv=0,was=0,late=[0,0];window.resetRobot=()=>{held={};rest=0;m={};tick=0;cr=0;log.length=0};window.stat=()=>cr;window.peak=0;window.lean={};let wasE=0;window.log=[];
window.think=()=>{if(P.dead||P.phase!=='play'||P.t<0||window.idle)return;const G=P.game,me=P.me;if(!G.spy){G.spy=1;const c=G.crash;G.crash=function(Q,p){if(p.me&&p.tower){cr++;log.push(p.tower+(p.edge>.5?'lean':false?'dog?':'shove'))}return c.call(this,Q,p)}}window.peak=Math.max(window.peak,me.tower);
 {const l=Math.hypot(me.lx,me.ly),n=me.tower,q=lean[n]=lean[n]||{t:0,max:0,edge:0};q.t++;q.max=Math.max(q.max,l);q.sum=(q.sum||0)+l;if(me.edge&&!wasE)q.edge++;wasE=me.edge}
 if(me.edge){if(me.edge>.3&&me.lucky==null)me.lucky=Math.random()<.6;if(me.edge>.3&&me.lucky)hold(me.tx,me.ty);return}me.lucky=null;if(me.stun>0){hold(0,0);return}
 if(P.t<tick)return;tick=P.t+.1;if(P.t<rest){hold(...G.steer(me,me.x,me.y));return}if(rest>P.t+5)rest=0;if(Math.random()<.02)rest=P.t+.3+Math.random()*.7;
 if(me.order==null)return;
 if(m.o!==me.since){m={o:me.since,at:P.t+1.7+Math.random()*2};const al=P.who.filter(w=>w.seat>=0);m.w=Math.random()<SK?me.order:al[Math.floor(Math.random()*al.length)].i}
 if(P.t<m.at){hold(...G.steer(me,me.x,me.y));return}
 if(false){hold(...G.steer(me,250,140));return}
 const w=P.who[m.w];if(w.seat<0){hold(0,0);if(!w.fly)m.w=me.order;return}if(G.near(P,me)===w){K('Space',1);K('Space',0);return}hold(...G.steer(me,...G.SPOT[w.seat]))};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){T+=1000/60;think();G.step(T,1000/60);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}co_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) { await ev('adv(.4)'); await snap('card'); }
const all = [];
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`);
  await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a);resetRobot()`);
  if (!r) for (const s of at) { await ev(`adv(120,${s})`); await snap(String(s).padStart(2, '0')); }
  await ev(`adv(120)`);
  if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('end'); }
  all.push(await ev(`const p=P.me;return 'build '+buildMs+'ms won '+P.won+' me '+p.right+'-'+p.wrong+' crashes '+stat()+' ('+log.join(' ')+') tallest '+peak+' | '+P.players.map(q=>q.score+' ('+q.right+'-'+q.wrong+')').join('  ')`));
}
console.log('lean by tower: ' + await ev(`return Object.entries(lean).map(([n,q])=>n+': '+(q.t/60).toFixed(0)+'s mean '+(q.sum/q.t).toFixed(2)+' max '+q.max.toFixed(2)+' falls '+q.edge).join(' | ')`));
console.log('skill', skill, '\n ' + all.join('\n '));
await done();
