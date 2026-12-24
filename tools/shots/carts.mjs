// node carts.mjs [skill 0..1] [rounds] [picture every n sec, 0 none] [name] [die: 1 = also drives badly]
// Plays the cart race with real keys, stepping the game by hand.
import fs from 'node:fs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
import { open, ev, sleep, done, errs } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 400)); await done(); });
const [skill = '1', rounds = '3', every = '0', name = 'c'] = process.argv.slice(2);
await open('http://127.0.0.1:8172/tools/party.html?ch=1&k=cuneiform');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`
window.P=__learn.party;const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,keyCode:{ArrowLeft:37,ArrowRight:39,Space:32}[c],bubbles:true}));
const L=[-136,0,136];let held={},m={},tapT=0;const hold=x=>{const w={ArrowLeft:x<0,ArrowRight:x>0};for(const c in w)if(!!held[c]!==w[c]){K(c,w[c]);held[c]=w[c]}};
window.think=()=>{const me=P.me;if(tapT&&--tapT===0)K('Space',0);if(P.dead||P.phase!=='play'||P.t<0||me.state){hold(0);return}
 const g=P.gates[me.next],d=g?g.s-me.s:9999;if(m.n!==me.next||m.P!==P)m={P,n:me.next,at:P.t+2+Math.random()*1.6,lane:me.opts?(Math.random()<${skill}?me.opts.indexOf(P.asks[me.next]):Math.floor(Math.random()*3)):1};
 let want=P.t>m.at?L[m.lane]:me.lx;const bad=P.course.traps.filter(h=>h.s>me.s&&h.s-me.s<430),hot=x=>bad.some(h=>Math.abs(h.x-x)<66&&!(h.skip??=Math.random()<.18));
 if(hot(want)){const ok=L.filter(x=>!hot(x)).sort((a,b)=>Math.abs(a-me.lx)-Math.abs(b-me.lx));if(ok.length)want=ok[0]}else if(d>1100){const f=P.course.food.find(f=>f.s>me.s&&f.s-me.s<700&&!f.gone);if(f&&!hot(f.x))want=f.x}
 hold(Math.abs(want-me.lx)<12?0:want-me.lx);if(me.food&&me.whip<=0&&me.slowT<=0&&!bad.length&&Math.random()<.01&&!tapT){K('Space',1);tapT=2}};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=sec=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;P.blind=${every === '0'}||i<n-2;think();G.step(T,25);if(P.phase==='results')break}};window.grab=()=>{P.blind=false;G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(DIR + n + '.png', Buffer.from((await ev('return grab()')).split(',')[1], 'base64'));
const pics = +every > 0; if (pics) await snap(name + '_00card');
for (let r = 0; r < +rounds; r++) {
  if (r) await ev('P.resAt=0;P.again();window.P=__learn.party;adv(.1)');
  const ms = await ev('P.lobbyAt=0;const a=performance.now();P.go();return Math.round(performance.now()-a)');
  let n = 1, next = +every || 1e9; const places = [];
  for (let i = 0; i < 400; i++) {
    await ev(`adv(${pics ? Math.min(1, +every) : 5})`); const st = await ev(`return P.phase==='results'?-1:P.t`); if (st < 0 && await ev(`return P.phase==='results'`)) break;
    places.push(await ev('return P.me.place+1')); if (st >= next && !r) { next += +every; await snap(`${name}_${String(n++).padStart(2, '0')}`); }
  }
  if (pics && !r) { await ev('for(let i=0;i<50;i++){T+=25;G.step(T,25)}'); await snap(name + '_99end'); }
  console.log(skill, await ev(`return JSON.stringify({won:P.won,t:+P.t.toFixed(1),done:P.players.map(p=>p.state===2?+(p.doneAt).toFixed(1):'-'+Math.round((P.course.END-p.s)/400)+'s'),wrong:P.players.map(p=>p.wrong).join(),sc:P.players.map(p=>p.score).join(),place:P.me.place+1})`), 'go ms', ms, 'places', places.filter((_, i) => i % (pics ? 5 : 1) === 0).join(''));
}
await done();
