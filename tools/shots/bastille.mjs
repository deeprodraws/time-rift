// node bastille.mjs [skill 0..1 | all | none | idle | run, or several with commas] [rounds of each] [times for pictures] [tag]
// A robot plays Storm the Bastille with real keys and hand-stepped time. skill = how often it judges a thing right. It lets go about a third of a second after the guards aim and
// misses some volleys altogether. all / none = takes everything / nothing. run = only holds Right. idle = nothing.
import fs from 'node:fs';
import { open, ev, sleep, done, errs, cmd } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [skill = '1', rounds = '3', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(x => +x || x) : []; fs.mkdirSync(DIR, { recursive: true });
const all = [], kinds = skill.split(','); let tell = () => {}; setTimeout(async () => { console.log('took too long', all.length, 'games', errs.slice(0, 3)); tell(); await done(); process.exit(1); }, (+process.env.LIMIT || 105) * 1000); process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600), errs.slice(0, 3)); await done(); process.exit(1); });
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=17&k=bastille`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150); await sleep(500); const t0 = Date.now(); console.log('loaded after', (performance.now() / 1000).toFixed(0), 's');
await ev(`window.P=__learn.party;window.SK=${JSON.stringify(skill.split(',')[0])};let held={};const K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true})),set=(c,v)=>{if(!!held[c]!==!!v||!!P.keys[c]!==!!v){K(c,!!v);held[c]=v}},tap=c=>{K(c,1);K(c,0)};
window.think=()=>{const p=window.P;if(p.dead||p.phase!=='play'||p.t<0||!p.ready||SK==='idle'){set('ArrowRight',0);return}
 if(p.gate){set('ArrowRight',0);if(!(p.tapT>p.t)){p.tapT=p.t+.3;tap('Space')}return}
 if(p.mode==='aim'){if(p.seeV!==p.volley){p.seeV=p.volley;p.seeAt=p.t+.25+Math.random()*.25;p.miss=Math.random()<.06}}
 const stop=p.mode==='aim'&&!p.miss&&p.t>p.seeAt;set('ArrowRight',SK==='run'||!stop);if(SK==='run')return;
 const n=p.now;if(n){if(n.say===undefined){n.say=SK==='all'?true:SK==='none'?false:Math.random()<+SK?!!n.q.ok:!n.q.ok;n.pressAt=p.t+1.6+Math.random()*1.4}if(n.say&&p.t>n.pressAt)tap('Space')}};
var G=window.G=timeRift;G.loop.sleep();const R0=window.R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);window.jsMs=0;window.jsN=0;
window.adv=(sec,until)=>{const n=Math.round(sec*40);for(let i=0;i<n;i++){T+=25;G.loop.rawDelta=25;think();const a=performance.now();G.step(T,25);jsMs+=performance.now()-a;jsN++;if(window.P.phase==='results'||(until!=null&&window.P.t>=until))break}};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')}`);
const snap = async n => fs.writeFileSync(`${DIR}bs_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) { await ev('adv(.4)'); await snap('000card'); } 
tell = () => { for (const k of new Set(kinds)) { const a = all.filter(x => x.startsWith('skill ' + k + ' ')); console.log(k, 'won', a.filter(x => x.includes('WON')).length, 'of', a.length, '|', a.map(x => x.match(/bag (\d+)/)[1] + '-' + x.match(/hits (\d+)/)[1] + '-' + x.match(/end (\w+)/)[1]).join(' '), '|', JSON.stringify(a.reduce((o, x) => { const h = JSON.parse(x.match(/\{.*?\}/)[0]); for (const c in h) o[c] = (o[c] || 0) + h[c]; return o; }, {}))); } };
for (let r = 0; r < +rounds * kinds.length; r++) { await ev(`window.SK=${JSON.stringify(kinds[r % kinds.length])}`);
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`); await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a)`); await sleep(60); for (let i = 0; !process.env.NOFILM && i < 200 && !(await ev(`const t=G.textures;return ['ram','burst','top'].every(n=>t.exists('bastille_storm_'+n)&&t.get('bastille_storm_'+n).has('f0'))`)); i++) await sleep(50);      // the robot is faster than the film can load
  if (!r) for (const s of at) { await ev(typeof s === 'string' ? `for(let i=0;i<9000&&!(${s});i++)adv(.025);adv(${process.env.LAG||.55})` : `adv(200,${s})`); await snap(String(s).replace(/\W+/g, '_').padStart(5, '0')); }
  for (let i = 0; i < 12 && !(await ev(`adv(30);return P.phase==='results'`)); i++); if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('999end'); }
  all.push(await ev(`return 'skill '+SK+' '+(P.won?'WON  ':'lost ')+'bag '+P.bag+' right '+P.right+' wrong '+P.wrong+' hits '+P.hits+' {} t '+P.t.toFixed(0)+' end '+(P.home?'gate':P.lost_&&P.me.x>P.game.L-3?'short':'dark'+Math.round(P.me.x/P.game.L*100))+' build '+buildMs+'ms'`) + ' after ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); 
}
tell();
if (process.env.SPEED) {   // with drawing, on a processor slowed 4 times
  await cmd('Emulation.setCPUThrottlingRate', { rate: 4 }); await ev(`window.SK='1';P.resAt=0;P.again();window.P=__learn.party;adv(.1);P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a)`); await sleep(60);
  for (const at of [-3.3, 40, 100, 'film']) { await ev(at === 'film' ? `for(let i=0;i<9000&&!P.film;i++)adv(.025);G.scene.render=R0` : `adv(200,${at});G.scene.render=R0`); console.log('slowed 4x: start', await ev(`return buildMs`), 'ms, frames:', await ev(`const o=[];for(let i=0;i<${at === 'film' ? 520 : 240};i++){const a=performance.now();adv(.025);G.renderer.gl&&G.renderer.gl.finish();o.push([performance.now()-a,i,+P.t.toFixed(1)])}o.sort((x,y)=>y[0]-x[0]);G.scene.render=()=>{};return 'middle '+o[o.length>>1][0].toFixed(1)+' ms, longest '+o.slice(0,5).map(q=>q[0].toFixed(0)+' at frame '+q[1]).join(', ')`)); }
}
console.log('script', await ev(`return (jsMs/jsN).toFixed(2)`), 'ms a frame', errs.slice(0, 4)); await done(); process.exit(0);
