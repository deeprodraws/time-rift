// node canton.mjs [skill 0..1 | all | idle | run] [rounds] [times for pictures, e.g. 3,20,45] [tag]
// A robot plays Rooftops of Canton with real keys and hand-stepped time. skill = how often it knows whether a load must be grabbed.
// It looks for 0.35 to 0.9 s before it knows, misses some jumps, and does not dodge shells. run = only runs. idle = does nothing.
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [skill = '1', rounds = '3', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
setTimeout(async () => { console.log('took too long'); await done(); process.exit(1); }, 56000); process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600), errs.slice(0, 3)); await done(); process.exit(1); });
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=20&k=canton`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150); await sleep(500);
await ev(`window.P=__learn.party;let held={};const SK=${JSON.stringify(skill)};const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));
const hold=(x,y)=>{const w={ArrowRight:x>0,ArrowUp:y<0};for(const c in w)if(!!held[c]!==w[c]||!!P.keys[c]!==w[c]){K(c,w[c]);held[c]=w[c]}};
window.think=()=>{const p=window.P;if(p.dead||p.phase!=='play'||p.t<0||!p.ready||SK==='idle'){hold(0,0);return}const m=p.me,want=p.game.PARTS[p.part]?.want||[];
 const r=m.on;let up=0;if(r){if(r.slip===undefined)r.slip=Math.random()<.1?14:0;if(m.x>r.b-12+r.slip)up=-1}else if(m.vy<0)up=-1;hold(1,up);if(SK==='run')return;
 for(const q of [...p.items,...p.men]){if(q.done||q.gone||q.x>p.camX+470)continue;if(q.part!==p.part){q.part=p.part;const b=want.includes(q.k);q.yes=SK==='all'?true:Math.random()<+SK?b:!b;q.see=p.t+.35+Math.random()*.55}
  if(q.yes&&p.t>q.see&&Math.abs(q.x-m.x-4)<20&&Math.abs(q.y-m.y)<32&&p.game.near(p)===q&&m.cool<=0){K('Space',1);K('Space',0);q.done=1}}};
var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=(sec,until)=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;G.loop.rawDelta=25;think();G.step(T,25);if(window.P.phase==='results'||(until!=null&&window.P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}ct_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) { await ev('adv(.4)'); await snap('00card'); } const all = [];
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`); await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a)`); await sleep(60);
  if (!r) for (const s of at) { await ev(`adv(130,${s})`); await snap(String(s).padStart(4, '0')); }
  await ev(`adv(130)`); if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('99end'); }
  all.push(await ev(`return 'build '+buildMs+'ms won '+P.won+' right '+P.right+' wrong '+P.wrong+' net '+(P.right-P.wrong)+' score '+P.me.score+' roofs '+P.count+' t '+P.t.toFixed(1)+' boat '+!!P.doneAt`));
}
console.log('skill', skill, '\n ' + all.join('\n ')); await done(); process.exit(0);
