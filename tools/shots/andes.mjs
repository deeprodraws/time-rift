// node andes.mjs [skill 0..1 | all | none | idle | run, or several with commas] [rounds of each] [times for pictures] [tag]
// A robot plays Over the Andes with real keys and hand-stepped time. skill = how often it judges a stranger right. It needs 0.35 to 0.8 s to
// react, forgets a gust now and then, and watches the red marks like a person: it looks where people stand and decides to stop or walk.
// all / none = takes everybody / nobody. run = holds the arrow, never SPACE. idle = nothing.
import fs from 'node:fs';
import { open, ev, sleep, done, errs, cmd } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [skill = '1', rounds = '3', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(x => +x || x) : []; fs.mkdirSync(DIR, { recursive: true });
const all = [], kinds = skill.split(','); let tell = () => {}; setTimeout(async () => { console.log('took too long', all.length, 'games', errs.slice(0, 3)); tell(); await done(); process.exit(1); }, (+process.env.LIMIT || 105) * 1000); process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600), errs.slice(0, 3)); await done(); process.exit(1); });
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=19&k=andes`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150); await sleep(500); const t0 = Date.now(); console.log('loaded after', (performance.now() / 1000).toFixed(0), 's');
await ev(`window.P=__learn.party;window.SK=${JSON.stringify(skill.split(',')[0])};let held={};const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true})),set=(c,v)=>{if(!!held[c]!==!!v||!!P.keys[c]!==!!v){K(c,!!v);held[c]=v}};
const W=62;window.think=()=>{const p=window.P;if(p.dead||p.phase!=='play'||p.t<0||!p.ready||SK==='idle'){set('ArrowRight',0);set('Space',0);return}
 const T=p.talk;if(T){set('ArrowRight',0);set('Space',0);if(T.see===undefined){T.see=1.6+Math.random()*2;const f=!!T.q.free;T.say=SK==='all'?true:SK==='none'?false:SK==='run'?Math.random()<.5:Math.random()<+SK?f:!f}if(T.t>T.see){const c=T.say?'Space':'ArrowRight';K(c,1);K(c,0)}return}
 let hold=0,go=1;if(SK!=='run'){const g=p.gust;if(g){if(g.see===undefined)g.see=Math.random()<.12?9:.35+Math.random()*.45;if(g.t>g.see)hold=1}
  const q=p.spots[0];if(q){if(q.see===undefined)q.see=.35+Math.random()*.45;if(q.t>q.see){const left=1.75-q.t,near=d=>p.crew.some(m=>m.k!=='chief'&&Math.abs(m.x+d-q.x)<m.w+4);const stay=!near(0);if(stay&&left<.5)go=0;else if(!stay)go=1;else{const d=W*left;go=near(d)?0:1}}}}
 set('Space',hold);set('ArrowRight',go&&!hold)};
var G=window.G=timeRift;G.loop.sleep();const R0=window.R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);window.jsMs=0;window.jsN=0;
window.adv=(sec,until)=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;G.loop.rawDelta=25;think();const a=performance.now();G.step(T,25);jsMs+=performance.now()-a;jsN++;if(window.P.phase==='results'||(until!=null&&window.P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}an_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) { await ev('adv(.4)'); await snap('000card'); } 
tell = () => { for (const k of kinds) { const a = all.filter(x => x.startsWith('skill ' + k + ' ')); console.log(k, 'won', a.filter(x => x.includes('WON')).length, 'of', a.length, '|', a.map(x => x.match(/line (\d+)/)[1] + '-' + x.match(/fell (\d+)/)[1] + '-' + x.match(/left (-?\d+)/)[1]).join(' '), '|', JSON.stringify(a.reduce((o, x) => { const h = JSON.parse(x.match(/\{.*?\}/)[0]); for (const c in h) o[c] = (o[c] || 0) + h[c]; return o; }, {}))); } };
for (let r = 0; r < +rounds * kinds.length; r++) { await ev(`window.SK=${JSON.stringify(kinds[r % kinds.length])}`);
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`); await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a)`); await sleep(60);
  if (!r) for (const s of at) { await ev(typeof s === 'string' ? `for(let i=0;i<9000&&!(${s});i++)adv(.025);adv(.55)` : `adv(200,${s})`); await snap(String(s).replace(/\W+/g, '_').padStart(5, '0')); }
  for (let i = 0; i < 9 && !(await ev(`adv(30);return P.phase==='results'`)); i++); if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('999end'); }
  all.push(await ev(`return 'skill '+SK+' '+(P.won?'WON  ':'lost ')+'line '+P.n+' right '+P.right+' wrong '+P.wrong+' fell '+P.lost+' '+JSON.stringify(P.how)+' t '+P.t.toFixed(0)+' left '+P.clock.toFixed(0)+' home '+!!P.home+' build '+buildMs+'ms'`) + ' after ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); 
}
tell();
if (process.env.SPEED) {   // with drawing, at the storm on the last bridge, on a processor slowed 4 times
  await cmd('Emulation.setCPUThrottlingRate', { rate: 4 }); await ev(`window.SK='1';P.resAt=0;P.again();window.P=__learn.party;adv(.1);P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a)`); await sleep(60);
  for (const at of [-3.3, 20, 72]) { await ev(`adv(200,${at});G.scene.render=R0`); console.log('slowed 4x: start', await ev(`return buildMs`), 'ms, frames:', await ev(`const o=[];for(let i=0;i<240;i++){const a=performance.now();adv(.025);G.renderer.gl&&G.renderer.gl.finish();o.push([performance.now()-a,i,+P.t.toFixed(1)])}o.sort((x,y)=>y[0]-x[0]);G.scene.render=()=>{};return 'middle '+o[120][0].toFixed(1)+' ms, longest '+o.slice(0,5).map(q=>q[0].toFixed(0)+' at frame '+q[1]).join(', ')`)); }
}
console.log('script', await ev(`return (jsMs/jsN).toFixed(2)`), 'ms a frame', errs.slice(0, 4)); await done(); process.exit(0);
