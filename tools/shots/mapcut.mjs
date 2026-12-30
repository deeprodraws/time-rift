// node mapcut.mjs [know 0..1 | all | none | idle] [rounds] [times for pictures, e.g. 3,20,45] [tag]
// A robot plays The Map Cutters in the real game, with real keys and hand-stepped time. The quick test without pictures is mapcutsim.mjs.
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = process.env.SHOTS.replace(/\\/g, '/') + '/lf/', [know = '1', rounds = '1', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(q => isNaN(+q) ? q : +q) : [];
let where = 'opening'; setTimeout(async () => { console.log('took too long at', where); await done(); }, 170000); process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600), errs.slice(0, 3)); await done(); });
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=22&k=mapcut`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150); await sleep(700);
const way = { mash: { mash: 1 }, lean: { lean: 1 }, neat: { know: 1, sloppy: 0 }, idle: { idle: true } }[know] || { know: +know };
await ev(`const R=await import('/src/minigames/party/mapcut-rules.js');window.P=__learn.party;let held={};const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.O={...${JSON.stringify(way)}};
window.think=()=>{const p=window.P;if(p.dead||p.phase!=='play'||p.t<0||!p.w)return;p.w.rnd2=p.w.rnd2||Math.random;const i=R.robot(p.w,O);for(const c of ['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'])K(c,0);if(i.x)K(i.x<0?'ArrowLeft':'ArrowRight',1);if(i.y)K(i.y<0?'ArrowUp':'ArrowDown',1);K('Space',i.hold?1:0)};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;G.loop.rawDelta=25;think();G.step(T,25);if(window.P.phase==='results'||(until!=null&&(typeof until==='number'?window.P.t>=until:(new Function('w','P','return '+until))(P.w,P))))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => { where = n + ' ' + Math.round(performance.now() / 1000) + 's'; console.log(where); fs.writeFileSync(`${DIR}rd_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64')); };
if (at.length) { await ev('adv(.4)'); await snap('00card'); } const all = [];
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`); await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a)`); await sleep(60);
  if (!r) { let i = 0; for (const s of at) { await ev(`adv(130,${JSON.stringify(s)})`); await snap('p' + String(i++).padStart(2, '0')); } }
  await ev(`adv(130)`); if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('99end'); }
  all.push(await ev(`const w=P.w;return 'build '+buildMs+'ms won '+P.won+' score '+w.load+' right '+w.right+' wrong '+w.wrong+' late '+w.late+' clean '+w.cleans+' t '+w.t.toFixed(1)`));
}
console.log('know', know, '\n ' + all.join('\n ')); await done();
