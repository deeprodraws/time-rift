// node harbor.mjs [skill 0..1 | all | idle] [rounds] [times for pictures, e.g. 3,20,45] [tag]
// A robot plays Last Ship to Nagasaki with real keys and hand-stepped time. skill = how often it knows whether a ship is banned.
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [skill = '1', rounds = '3', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
setTimeout(async () => { console.log('took too long'); await done(); }, 56000); process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600), errs.slice(0, 3)); await done(); });
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=16&k=harbor`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150); await sleep(700);
await ev(`window.P=__learn.party;let held={},m={};window.wait=0;const SK=${JSON.stringify(skill)};const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));
const hold=(x,y)=>{const w={ArrowLeft:x<0,ArrowRight:x>0,ArrowUp:y<0,ArrowDown:y>0};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){K(c,w[c]);held[c]=w[c]}};
window.think=()=>{const p=window.P;if(p.dead||p.phase!=='play'||p.t<0||SK==='idle'){hold(0,0);return}const g=p.game;
 for(const s of p.ships)if(s.know===undefined||s.knowLaw!==p.law){s.knowLaw=p.law;const b=g.banned(p,s.who);s.know=SK==='all'?s.who!=='england':Math.random()<+SK?b:!b;s.see=p.t+(SK==='all'?.3:.8+Math.random()*1.2)}
 if(p.t<wait){hold(0,0);return}
 const c=p.ships.filter(s=>s.st==='sail'&&s.know&&p.t>s.see&&s.x>20&&s.x<460&&!(s.shot>p.t)).sort((a,b)=>(b.k-a.k))[0];if(!c){hold(0,0);return}
 const X=Math.max(20,Math.min(460,c.x+c.vx*.52)),Y=Math.max(144,Math.min(211,c.y+c.vy*.52+2)),dx=X-p.aim[0],dy=Y-p.aim[1],near=Math.abs(dx)<9&&Math.abs(dy)<6;hold(Math.abs(dx)<6?0:dx,Math.abs(dy)<4?0:dy);
 if(near&&p.cool<=0){(window.log=window.log||[]).push([+p.t.toFixed(1),c.who,Math.round(c.x),Math.round(c.y),Math.round(c.vx),Math.round(c.vy),Math.round(p.aim[0]),Math.round(p.aim[1]),c]);K('Space',1);K('Space',0);c.shot=p.t+.7;wait=p.t+.55+Math.random()*.3}};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;G.loop.rawDelta=25;think();G.step(T,25);if(window.P.phase==='results'||(until!=null&&window.P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}hb_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) { await ev('adv(.4)'); await snap('00card'); } const all = [];
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`); await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a);wait=0`); await sleep(60);
  if (!r) for (const s of at) { await ev(`adv(130,${s})`); await snap(String(s).padStart(2, '0')); }
  await ev(`adv(130)`); if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('99end'); }
  if (process.env.LOG && !r) console.log(await ev(`return log.map(l=>l.slice(0,8).join(' ')+' '+l[8].st).join('\\n')`));
  if (process.env.EACH) console.log(await ev(`return 'round won '+P.won+' net '+(P.right-P.wrong)`));
  all.push(await ev(`return 'build '+buildMs+'ms won '+P.won+' right '+P.right+' wrong '+P.wrong+' net '+(P.right-P.wrong)+' score '+P.me.score+' ships '+P.count+' t '+P.t.toFixed(1)`));
}
console.log('skill', skill, '\n ' + all.join('\n ')); await done();
