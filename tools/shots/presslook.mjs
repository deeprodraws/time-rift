// node presslook.mjs [set all|pages|play|tour|end|odd] [tag] : Press Photographer close looks, saved in SHOTS/lf
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [set = 'all', tag = 'look'] = process.argv.slice(2), on = s => set === 'all' || set === s;
setTimeout(async () => { console.log('took too long', errs.slice(0, 3)); await done(); }, 55000);
for (const w of ['unhandledRejection', 'uncaughtException']) process.on(w, async e => { console.log('failed:', String(e).slice(0, 700), errs.slice(0, 3)); await done(); });
await open('http://127.0.0.1:8172/tools/party.html?ch=24&k=zones');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await sleep(700);
await ev(`window.P=__learn.party;var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;if(P.hideAll)G.scene.render=R0;G.step(T,1000/60);G.scene.render=()=>{}}};window.key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.tap=c=>{key(c,1);key(c,0)};
window.until=(f,m=30)=>{for(let i=0;i<m*20&&!f();i++)adv(.05)};window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};
window.look=(x,y)=>{P.ax=x;P.ay=y;P.vx=P.vy=0;adv(.9)};window.aim=i=>look(P.slots[i].x+7,P.slots[i].y-49);window.fire=()=>{tap('Space');adv(.05)};`);
const snap = async n => fs.writeFileSync(`${DIR}${tag}_${n}.png`, Buffer.from((await ev('return grab()')).split(',')[1], 'base64'));
if (on('pages')) { for (let i = 0; i < 3; i++) { await ev('adv(.4)'); await snap('p' + i); await ev(`tap('Space')`); } await ev('adv(1)'); await snap('p9'); }
await ev(`const a=performance.now();P.lobbyAt=0;P.pages=null;P.go();window.built=performance.now()-a;adv(3.5)`); console.log('build ms', await ev('return Math.round(built)'));
if (on('play')) {
  await ev('adv(1)'); await snap('a_arrive'); await ev('fire();adv(1.4)'); await snap('b_hint'); await ev('aim(P.good)'); await snap('c_aim'); await ev('fire()'); await snap('d_flash'); await ev('adv(1)'); await snap('e_right');
  await ev('fire();until(()=>P.mode==="ask");adv(.6);aim((P.good+1)%4);if(!P.slots[(P.good+1)%4].item)aim((P.good+2)%4);fire();adv(1.1)'); await snap('f_wrong'); await ev('fire();adv(.6)'); await snap('g_ask');
}
if (on('tour')) for (let n = 0; n < 3; n++) { await ev(`if(${n}){P.place=${n}-1;P.mode='leave';P.note.setVisible(false);P.dark=0;adv(1.2)}adv(.8);fire();adv(.4);P.hint=false;`); let i = 0; for (const [x, y] of [[74, 212], [330, 214], [560, 212], [800, 212], [986, 212], [560, 110]]) { await ev(`look(${x},${y})`); await snap(`t${n}${i++}`); } }
if (on('end')) {
  for (let i = 0; i < 40 && !(await ev('return P.mode==="front"')); i++) await ev(`until(()=>P.mode!=="leave");if(P.note.visible){adv(.6);const w=P.mode;if(w==='show'&&P.k%4===0){const q=[...P.small,P.trio].find(s=>s.kind&&!s.got);if(q){look(q.x,q.y-q.h/2);fire();adv(.5)}}P.next?0:0;look(P.slots[0].x+70,120);fire();adv(.3)}if(P.mode==='ask'){aim(P.good);if(P.place===1&&P.call===3){adv(1.5);window.gull=grab()}fire();adv(.8)}`);
  await ev('until(()=>P.page);adv(1.5)'); await snap('y_page'); const g = await ev('return window.gull||""'); if (g) fs.writeFileSync(`${DIR}${tag}_x_gull.png`, Buffer.from(g.split(',')[1], 'base64')); await ev('tap("Space");until(()=>P.phase==="results");adv(1.5)'); await snap('z_res'); console.log(await ev('return JSON.stringify({pts:P.me.pts,k:P.k,score:P.me.score,t:P.t|0})'));
}
if (set === 'odd') {
  // small pictures, a covered exhibit, an empty frame, hammering SPACE, corners, playing again, leaving in the middle of a turn
  await ev('fire();adv(.6);for(const q of [...P.small,P.trio])if(q.kind){look(q.x,q.y-q.h/2);const a=P.me.score;fire();adv(.3);if(P.me.score!==a+5)throw new Error("no points for "+q.kind+" "+(P.me.score-a))}'); await snap('small');
  const k0 = await ev('return P.k'); await ev('look(500,110);fire();fire();adv(.3)'); console.log('empty frame costs', await ev('return P.k') - k0);
  for (const [a, b] of [['ArrowLeft', 'ArrowUp'], ['ArrowRight', 'ArrowDown']]) { await ev(`key('${a}',1);adv(.1);key('${b}',1);adv(6)`); console.log('corner', await ev('return [Math.round(P.ax),Math.round(P.ay),Math.round(P.camX),Math.round(P.camY)].join()')); await snap(a); await ev(`key('${a}',0);adv(.1);key('${b}',0);adv(.5)`); }
  await ev('for(let i=0;i<400;i++){if(P.mode==="ask")aim(P.good);tap("Space");adv(.05)}'); console.log('hammering: calls', await ev('return P.k'), 'mode', await ev('return P.mode'));
  await ev('until(()=>P.mode==="ask"||P.mode==="front");if(P.mode==="ask"){aim(P.good);fire();adv(.6);tap("Space");adv(.05)}P.leave(false);adv(3)'); console.log('left: closed', await ev('return P.dead'));
}
await done();
