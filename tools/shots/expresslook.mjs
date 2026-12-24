// node expresslook.mjs [set all|pages|land|play|end] [tag] : Siberian Express close looks, saved in SHOTS/lf
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [set = 'all', tag = 'look'] = process.argv.slice(2), on = s => set === 'all' || set === s;
setTimeout(async () => { console.log('took too long', errs.slice(0, 3)); await done(); }, 54000);
for (const w of ['unhandledRejection', 'uncaughtException']) process.on(w, async e => { console.log('failed:', String(e).slice(0, 700), errs.slice(0, 3)); await done(); });
await open('http://127.0.0.1:8172/tools/party.html?ch=21&k=who' + (process.argv[4] ? '&cls=' + process.argv[4] : ''));
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`window.P=__learn.party;var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;G.step(T,1000/60)}};window.key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.tap=c=>{key(c,1);key(c,0)};
window.until=(f,m=30)=>{for(let i=0;i<m*20&&!f();i++)adv(.05)};window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};
window.lane=n=>{for(let i=0;i<4&&P.lane!==n;i++){tap(P.lane>n?'ArrowUp':'ArrowDown');adv(.7)}};`);
const snap = async n => fs.writeFileSync(`${DIR}${tag}_${n}.png`, Buffer.from((await ev('return grab()')).split(',')[1], 'base64'));
if (on('pages')) { for (let i = 0; i < 4; i++) { await ev('adv(.4)'); await snap('p' + i); await ev(`tap('Space')`); } await ev('adv(1)'); await snap('p9'); }
await ev(`const a=performance.now();P.lobbyAt=0;P.pages=null;P.go();window.built=performance.now()-a;adv(3.5)`); console.log('build ms', await ev('return Math.round(built)'), 'length', await ev('return P.END'));
if (on('play')) {
  await ev('until(()=>P.mode==="ask");adv(1)'); await snap('a_hint'); await ev('lane(P.good);until(()=>P.mode!=="ask");adv(.55)'); await snap('b_right'); await ev('until(()=>P.beast);adv(1)'); await snap('c_deer'); await ev('adv(1.6)'); await snap('d_halt'); await ev(`tap('Space');adv(.4)`); await snap('e_shoo');
  await ev('until(()=>P.mode==="ask");adv(1.2);lane((P.good+1)%3);until(()=>P.mode!=="ask");adv(.5)'); await snap('f_wrong'); await ev('until(()=>P.mode==="ask");adv(3);tap(P.lane?"ArrowUp":"ArrowDown");adv(.55)'); await snap('g_switch');
  for (let i = 0; i < 9 && !(await ev('until(()=>P.mode==="ask"||P.pileOn,20);return !!P.pileOn')); i++) await ev('lane(P.good);until(()=>P.mode!=="ask");if(P.now.item.solemn){adv(1);window.sadGot=grab()}');
  await ev('adv(1.2)'); await snap('h_drift'); await ev(`key('ArrowRight',1);until(()=>P.pileOn.hit);adv(.15)`); await snap('i_burst'); await ev(`key('ArrowRight',0)`); const sad = await ev('return window.sadGot||""'); if (sad) fs.writeFileSync(`${DIR}${tag}_j_solemn.png`, Buffer.from(sad.split(',')[1], 'base64'));
}
if (on('land')) for (const [i, p] of [0.02, 0.09, 0.17, 0.24, 0.31, 0.38, 0.46, 0.54, 0.62, 0.7, 0.77, 0.84, 0.9].entries()) { await ev(`P.mode='x';P.gateAt=null;P.beast=null;P.d=${p}*P.END;P.v=150;if(${i}<8&&${i}>0)gm.join(P,['Witte','Tchaikovsky','Pavlov','Duma','circus','dining','Lenin','Kulaks'][${i}]);adv(.9)`.replace('gm.', 'P.game.')); await snap('l' + String(i).padStart(2, '0')); }
if (on('end')) { await ev(`['wood','Witte','tea','Pavlov','Duma','Tchaikovsky','circus','Kulaks'].forEach(k=>P.game.join(P,k));P.k=12;P.mode='end';P.d=P.END-700;P.v=150;P.me.pts=6;adv(5)`); await snap('y_end1'); await ev('until(()=>P.home,20);adv(1)'); await snap('y_end2'); await ev('until(()=>P.phase==="results");adv(1.5)'); await snap('z_res'); }
if (set === 'odd') {
  // nobody whistles: the train waits and then goes on; turning to and fro; the longest name; leaving in the middle
  await ev('until(()=>P.mode==="ask");lane(P.good);until(()=>P.beast);until(()=>P.v===0,8)'); await snap('stop'); await ev('adv(3.4)'); console.log('stopped', await ev('return P.halts'), 'then speed', await ev('return Math.round(P.v)'));
  await ev('for(let i=0;i<40;i++){tap(i%5<3?"ArrowUp":"ArrowDown");adv(.2)}'); console.log('switches kept', await ev('return P.turns.length')); await snap('zigzag');
  await ev('until(()=>P.mode==="ask"&&P.d>P.askD+300);P.t+=0;P.leave(false);adv(2)'); console.log('left: closed', await ev('return P.dead'));
}
await done();
