// node partyall.mjs from to : builds and plays 14 s of every party game in those chapters, then its result screen.
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
setTimeout(async () => { console.log('took too long'); await done(); }, 100000);
const [a, b] = process.argv.slice(2).map(Number);
await open('http://127.0.0.1:8172/tools/party.html?ch=21&k=who');
for (let i = 0; i < 250 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.G=timeRift;G.loop.sleep();window.R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=n=>{for(let i=0;i<n;i++){T+=33;G.step(T,33)}};window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};
window.PL=(await import('/src/minigames/learn.js')).playLearn;window.PF=(await import('/src/minigames/party/index.js')).partyFor;s.closeOverlay()`);
let n = 0, small = [];
for (let c = a; c <= b; c++) {
  const keys = await ev(`try{window.L=(await import('/src/minigames/learn/ch${c}.js')).LEARN;return Object.keys(L).filter(k=>PF(L[k]))}catch(e){return []}`);
  for (const k of keys) {
    const before = errs.length;
    const r = await ev(`try{s.cfg.chapter.id='ch${c}';window.won=null;PL(s,s.panel(),L['${k}'],w=>{won=w;s.closeOverlay()});const P=window.P=__learn.party;T+=500;P.go();
      const sm=[];const chk=()=>{const walk=o=>{if(o.type==='Text'&&o.visible&&parseInt(o.style.fontSize)<10)sm.push(o.text.slice(0,40));if(o.list)o.list.forEach(walk)};walk(P.view)};
      adv(250);chk();adv(200);chk();return JSON.stringify({g:P.game.id,sm:[...new Set(sm)]})}catch(e){return 'ERR '+e.stack.slice(0,300)}`);
    if (r.startsWith('ERR')) { console.log(c, k, r); continue; }
    const o = JSON.parse(r); if (o.sm.length) small.push(c + ' ' + k + ': ' + o.sm.join(' | '));
    if (k === keys[0]) fs.writeFileSync(DIR + `all_${String(c).padStart(2, '0')}_${k}.png`, Buffer.from((await ev('return grab()')).split(',')[1], 'base64'));
    const e = await ev(`try{P.end(true);adv(70);const cut=[];if(P.phase!=='results')return 'no results';P.leave(true);return won===true&&!s.overlay?'':'did not close'}catch(e){return e.stack.slice(0,300)}`);
    if (e || errs.length > before) console.log(c, k, 'PROBLEM', e, errs.slice(before).join(' | ').slice(0, 300));
    n++;
  }
}
console.log(`chapters ${a}-${b}: ${n} games ok to the end. Tiny text: ${small.length ? small.join('; ') : 'none'}`);
await done();
