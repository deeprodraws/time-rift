// node party.mjs ch key [skill 0..1] [shots every n sec] : plays one party game in real time with real keys.
import fs from 'node:fs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
import { open, ev, shot, sleep, done, errs, cmd } from './play.mjs';
const giveUp = setTimeout(async () => { console.log('took too long'); await done(); }, 80000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 300)); await done(); });
const [ch, k, skill = '1', every = '0', rate = '1'] = process.argv.slice(2);
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=${ch}&k=${k}`);
for (let i = 0; i < 250 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
if (!(await ev('return !!window.__learn'))) { console.log('did not start', errs.slice(0,3), await ev('return location.href+" "+(window.timeRift?timeRift.scene.getScenes(true).map(s=>s.scene.key):"no game")')); await shot('fail'); await done(); }
if (every !== '0') { await sleep(400); }
// the player: sees only what the game shows, knows the answer with chance `skill`
await ev(`
window.P=__learn.party;const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,keyCode:{ArrowLeft:37,ArrowUp:38,ArrowRight:39,ArrowDown:40,Space:32}[c]||49,bubbles:true}));
const Q=[];let F=0;const later=(n,f)=>Q.push([F+n,f]);let held={};const hold=(x,y)=>{const w={ArrowLeft:x<-.35,ArrowRight:x>.35,ArrowUp:y<-.35,ArrowDown:y>.35};for(const c in w)if(!!held[c]!==w[c]){K(c,w[c]);held[c]=w[c]}};
const tap=c=>{K(c,1);later(2,()=>K(c,0))};const SK=${skill};let m={};
window.stat={jumps:0};
window.think=()=>{ if(P.dead||P.phase!=='play'||P.t<0){hold(0,0);return}
 const me=P.me,g=P.game.id; const to=(x,y,r=5)=>{const dx=x-me.x,dy=y-me.y,d=Math.hypot(dx,dy);if(d<r){hold(0,0);return true}hold(dx/d,dy/d);return false};
 if(g==='floor'){const r=P.cur;if(!r||r.done||me.fall){hold(0,0);return}if(m.r!==r||m.sw!==r.swapped){m={r,sw:r.swapped,at:P.t+1.2+Math.random()*1.5,go:Math.random()<SK?r.good:Math.floor(Math.random()*r.n)}}if(P.t<m.at){hold(0,0);return}const c=P.game.cell(r,r.cells[m.go]);to(c.x+c.w/2,c.y+c.h*.6,9)}
 if(g==='dash'){if(me.state||me.fall||me.stun>0){hold(0,0);return}if(me.air>0)return;const row=P.rows[me.row],led=me.on.isle&&me.on.row===me.row;if(row&&!led&&!me.on.crack){m={go:P.pads.find(q=>q.isle&&q.row===me.row)}}else if(!row){const e=P.pads[P.pads.length-1];if(me.on===e){hold(1,0);return}m.go=e}else if(m.row!==me.row||!m.go||m.go.crack||m.go.isle){const again=m.row===me.row;if(m.row!==me.row||!m.at){m={row:me.row,at:P.t+(again?.3:1.6+Math.random())}}if(P.t<m.at&&!(me.on.crack))return hold(0,0);const l=row.pads.filter(q=>!q.crack&&!q.gone);m.go=Math.random()<SK?row.pads.find(q=>q.safe):l[Math.floor(Math.random()*l.length)];m.at=0}
  const a=m.go,o=me.on;if(!a||!o)return;const side=a.x>o.x+o.w-4,ty=Math.max(o.y+10,Math.min(o.y+o.h-6,a.y+a.h/2)),tx=side?o.x+o.w-7:Math.max(o.x+8,Math.min(o.x+o.w-8,a.x+a.w/2));if(!to(tx,ty,4)&&!o.crack)return;const dy=a.y+a.h/2-me.y;hold(side?1:0,Math.abs(dy)>22?Math.sign(dy):0);stat.jumps++;tap('Space')}
 if(g==='haul'){if(me.stun>0){hold(0,0);return}if(me.carry!=null){const c=P.crates[me.carry];if(!c)return;if(m.id!==c.id)m={id:c.id,at:P.t+.7,b:Math.random()<SK?c.item.b:Math.floor(Math.random()*P.gates.length)};if(P.t<m.at){hold(0,0);return}const q=P.gates[m.b];if(Math.hypot(q.x-me.x,q.y-4-me.y)<88){const a=Math.atan2(q.y-4-me.y,q.x-me.x);hold(Math.cos(a),Math.sin(a));if(!m.f){m.f=1;later(3,()=>tap('Space'))}}else to(q.x,q.y);return}
  if(m.w==null||!P.crates[m.w]||!['drop','loose'].includes(P.crates[m.w].st)){const c=Object.values(P.crates).filter(c=>['drop','loose'].includes(c.st)).sort((a,b)=>Math.hypot(a.x-me.x,a.y-me.y)-Math.hypot(b.x-me.x,b.y-me.y))[0];m={w:c&&c.id}}const c=P.crates[m.w];if(c&&to(c.x,c.y,14)&&c.z<5&&!(m.c>P.t)){m.c=P.t+.3;tap('Space')}}
 if(g==='camps'){if(me.stun>0){hold(0,0);return}const W=(x,y)=>{const w=P.game.way(me.x,me.y,x,y);hold(w[0],w[1])};if(me.carry!=null){const c=P.crates[me.carry];if(!c)return;if(m.id!==c.id)m={id:c.id,at:P.t+.9,b:Math.random()<SK?c.item.b:1-c.item.b};if(P.t<m.at){hold(0,0);return}const q=P.gates[m.b],d=Math.hypot(q.x-me.x,q.y-me.y);if(me.y<142&&d<52){hold((q.x-me.x)/d,(q.y-me.y)/d);if(!(m.c>P.t)){m.c=P.t+.3;later(3,()=>tap('Space'))}}else W(q.x+(m.b?-26:26),q.y+10);return}
  if(m.w==null||!P.crates[m.w]||!['drop','loose'].includes(P.crates[m.w].st)){const c=Object.values(P.crates).filter(c=>['drop','loose'].includes(c.st)).sort((a,b)=>Math.hypot(a.x-me.x,a.y-me.y)-Math.hypot(b.x-me.x,b.y-me.y))[0];m={w:c&&c.id}}const c=P.crates[m.w];if(c){if(Math.hypot(c.x-me.x,c.y-me.y)<16&&c.z<5){hold(0,0);if(!(m.c>P.t)){m.c=P.t+.3;tap('Space')}}else W(c.x,c.y)}}
 if(g==='canals'){if(me.state||me.stun>0){hold(0,0);return}const y=84+me.row*150,fl=P.floods.find(o=>P.t>o.t-1.5&&P.t<o.t+(me.x+40)/265);if(fl){const M=me.x<243?175:311;to(M,y+72);return}
  const GX=[108,243,378];if(m.o!==me.opts){const c=P.steps[me.row].step;m={o:me.opts,list:[0,1,2].sort(()=>Math.random()-.5),pick:Math.random()<SK?me.opts.indexOf(c):Math.floor(Math.random()*3),at:0};m.list=m.list.filter(k=>k!==m.pick).slice(0,Math.random()<.5?1:2).concat(m.pick)}
  if(to(GX[m.list[0]],y+100)){m.at+=.05;if(m.at>.9){m.at=0;if(m.list.length>1)m.list.shift();else tap('Space')}}}
 if(g==='slash'){for(const s of P.shards){if(s.seen==null){s.seen=Math.random()<SK?s.good:Math.random()<.5}if(s.t>1.1&&s.seen&&!s.did){s.did=1;tap('Digit'+s.n);break}}}
};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);window.adv=(sec)=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;F++;if(F%2)think();for(let j=Q.length-1;j>=0;j--)if(Q[j][0]<=F)Q.splice(j,1)[0][1]();G.step(T,25);if(P.phase==='results')break}};window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async name => fs.writeFileSync(DIR + name + '.png', Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (every !== '0') await snap(k + '_00card');
const runs = +rate, all = [];
for (let r = 0; r < runs; r++) {
  if (r) { await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`); }
  await ev(`P.lobbyAt=0;P.go()`);
  let n = 1, next = +every || 1e9;
  for (let i = 0; i < 110; i++) {
    await ev(`adv(${every === '0' ? 5 : 1})`);
    const st = await ev(`return P.phase==='results'?'end':P.t`);
    if (st === 'end') break;
    if (st >= next && !r) { next += +every; await snap(`${k}_${String(n++).padStart(2, '0')}`); }
  }
  if (every !== '0' && !r) { await ev(`for(let i=0;i<50;i++){T+=25;G.step(T,25)}`); await snap(`${k}_99end`); }
  all.push(await ev(`return JSON.stringify({won:P.won,t:+P.t.toFixed(0),sc:P.players.map(p=>p.score+'/'+p.pts+(p.passed?'*':'')+(p.state?'s'+p.state:'')).join(' '),lives:P.me.lives??P.lives,rw:[P.me.right,P.me.wrong]})`));
}
console.log(ch, k, 'skill', skill, '\n  ' + all.join('\n  '));
await done();
