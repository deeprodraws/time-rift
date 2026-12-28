// node fleet.mjs [skill 0..1] [rounds] [shot times, e.g. 2,8,15] [tag] [1 = human pace, 0 = fast] : a robot plays Treasure Fleet by hand-stepped time, with real keys.
// Human pace: it only looks at the sea every quarter second, holds keys a little too long, reads its cargo, and daydreams now and then.
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
const [skill = '1', rounds = '3', times = '', tag = 'a', slow = '1'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=12&k=convoy`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.P=__learn.party;let held={};const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));
const hold=(x,y)=>{const w={ArrowLeft:x<0,ArrowRight:x>0,ArrowUp:y<0,ArrowDown:y>0};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){K(c,w[c]);held[c]=w[c]}};
let m={},rest=0,next=0;const SK=${skill},SLOW=${+slow};window.log=[];window.stat={spun:0,hit:0,stuck:0};window.resetRobot=()=>{held={};m={};rest=0;next=0};let was=0;
window.think=()=>{if(P.dead||P.phase!=='play'||P.t<0)return;const G=P.game,me=P.me;if(me.twirl>0&&!was)stat.spun++;was=me.twirl>0;if(me.stun>0){hold(0,0);return}if(SLOW){if(P.t<next)return;next=P.t+.16+Math.random()*.14;if(P.t<rest){hold(0,0);return}if(Math.random()<.02)rest=P.t+.3+Math.random()*.8}
 if(me.cool<=0&&G.prey(P,me)&&Math.random()<.5){K('Space',1);K('Space',0)}
 if(me.carry!=null){const c=P.cargo[me.carry];if(!c)return;if(m.id!==c.id||m.by!==me.wrong){m={id:c.id,by:me.wrong,at:P.t+(SLOW?1.8+Math.random()*1.6:.4),t0:P.t,x:me.x+Math.cos(me.ang)*150,y:me.y+Math.sin(me.ang)*100,b:(SK>0&&me.told===c.id)||Math.random()<SK?c.item.b:Math.floor(Math.random()*3)}}
  if(P.t<m.at){if(PL.some(q=>Math.hypot(q[0]-m.x,q[1]-m.y)<110)){m.x=700;m.y=380}hold(...G.steer(P,me,m.x,m.y));return}hold(...G.steer(P,me,...PL[m.b]));return}
 let c=P.cargo[m.w];if(!c||c.st!=='float'){c=G.want(P,me);m={w:c&&c.id}}if(c)hold(...G.steer(P,me,c.x,c.y));else hold(0,0)};
window.PL=(await import('/src/minigames/party/fleet-art.js')).PLACES.map(p=>p.dock);
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){T+=1000/60;think();G.step(T,1000/60);if(P.phase==='results'||(until!=null&&P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}fl_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) { await ev('adv(.4)'); await snap('00card'); }
const all = [];
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`);
  await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a);resetRobot()`);
  if (!r) for (const s of at) { await ev(`adv(120,${s})`); await snap(String(s).padStart(2, '0')); }
  await ev(`adv(120)`);
  if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('zend'); }
  all.push(await ev(`const p=P.me;return 'build '+buildMs+'ms won '+P.won+' me '+p.right+'-'+p.wrong+' spun '+stat.spun+' | '+P.players.map(q=>q.score+' ('+q.right+'-'+q.wrong+')').join('  ')`)); console.log(all[r]);
}
console.log('skill', skill, 'won', all.filter(s => /won true/.test(s)).length, 'of', all.length);
await done();
