// node stars.mjs [skill 0..1] [rounds] [shot times, e.g. 2,8,15] [tag] [1 = human pace, 0 = fast] : a robot plays Stars over Dadu by hand-stepped time, with real keys.
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
setTimeout(async () => { console.log('took too long'); await done(); }, 54000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
const [skill = '1', rounds = '3', times = '', tag = 'a', slow = '1'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=4&k=stars`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.P=__learn.party;let held={};const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));
const hold=(x,y)=>{const w={ArrowLeft:x<0,ArrowRight:x>0,ArrowUp:y<0,ArrowDown:y>0};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){K(c,w[c]);held[c]=w[c]}};window.hold=hold;window.resetRobot=()=>{held={};rest=0;m={}};
let m={},SK=${skill};window.log=[];const SLOW=${+slow};let rest=0;
window.think=()=>{if(P.dead||P.phase!=='play'||P.t<0||window.idle)return;const G=P.game,me=P.me;if(me.stun>0){hold(0,0);return}if(SLOW){if(P.t<rest){if(me.on)hold(0,0);return}if(rest>P.t+5)rest=0;if(me.on&&Math.random()<.006)rest=P.t+.4+Math.random()*1.1}
 if(me.carry!=null){const c=P.stars[me.carry];if(!c)return;if(m.id!==c.id||m.by!==me.wrong){m={id:c.id,by:me.wrong,at:P.t+(SLOW?1.8+Math.random()*1.6:1.1),t0:P.t,b:(SK>0&&me.told===c.id)||Math.random()<SK?c.item.b:Math.floor(Math.random()*3)}}
  if(P.t<m.at){hold(...G.nav(me,me.x,me.on?me.on.i:me.to??5));return}const g=G.PLATS[G.HIGH[m.b]];if(me.y<G.REACH-4&&G.under(me)===m.b){hold(0,held.ArrowUp?-1:0);K('Space',1);K('Space',0);log.push(+(P.t-m.t0).toFixed(1));return}hold(...G.nav(me,(g.a+g.b)/2,g.i));return}
 let c=P.stars[m.w];if(!c||!['fall','rest'].includes(c.st)){c=Object.values(P.stars).filter(q=>['fall','rest'].includes(q.st)).sort((a,b)=>Math.hypot(a.tx-me.x,(a.ty-me.y)*1.5)-Math.hypot(b.tx-me.x,(b.ty-me.y)*1.5))[0];m={w:c&&c.id}}
 if(c)hold(...G.nav(me,c.tx,c.node));else hold(0,0)};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){T+=1000/60;think();G.step(T,1000/60);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}st_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) { await ev('adv(.4)'); await snap('card'); }
const all = [];
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`);
  await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a);log.length=0;resetRobot()`);
  if (!r) for (const s of at) { await ev(`adv(120,${s})`); await snap(String(s).padStart(2, '0')); }
  await ev(`adv(120)`);
  if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('end'); }
  all.push(await ev(`const p=P.me;return 'build '+buildMs+'ms won '+P.won+' me '+p.right+'-'+p.wrong+' carry s '+(log.reduce((a,b)=>a+b,0)/log.length).toFixed(1)+' | '+P.players.map(q=>q.score+' ('+q.right+'-'+q.wrong+')').join('  ')`));
}
console.log('skill', skill, '\n ' + all.join('\n '));
await done();
