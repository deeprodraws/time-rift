// node nationlook.mjs [way] : a robot runs the country by hand-stepped time with real keys, and takes pictures.
// way: plan, ban, statue, idle. Prints every year and how it ends.
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, (+process.env.LIMIT || 56) * 1000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
const way = process.argv[2] || 'plan', pics = !process.env.NOPICS;
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=28&k=lead`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await sleep(500); if (pics) await shot('nat_title');
await ev(`window.P=__learn.party;const G=window.G=timeRift;G.loop.sleep();window.R0=G.scene.render.bind(G.scene);G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);window.held={};
window.K=(c,d)=>{if(!!held[c]===!!d)return;held[c]=d;window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}))};window.tap=c=>{K(c,1);K(c,0)};window.plan=[];window.lines=[];let lastY=0,tick=0;
const LIST={plan:n=>n.year<1959?['factory','clinic','rivals','school']:['factory','rivals',n.coins>6?'school':'-'],ban:n=>['factory','school',n.trust<7&&!n.banned?'police':'-','clinic'],statue:n=>['statue','school','statue','rivals'],idle:()=>[]}['${way}'];
import('/src/minigames/party/nation-art.js').then(m=>window.XX=m.X);
window.think=()=>{if(P.phase!=='play'||P.t<0||!window.XX)return;const n=P.n,me=P.me;if(P.page){if(P.t>tick){tick=P.t+1;if(window.stopPage)return;tap('Space')}return}if(P.done){K('ArrowLeft',0);K('ArrowRight',0);return}
if(n.year!==lastY){lastY=n.year;lines.push(n.year+' trust '+n.trust+' army '+n.army+' coins '+n.coins+(n.strike?' STRIKE':'')+(n.banned?' banned':''))}
let s=LIST(n).find(s=>{if(s==='-')return false;const o=n.offer(s);return o.no==null&&n.coins>=o.cost-(n.put[s]||0)&&(o.cost||s==='market')});if(!s&&P.rest<P.year-5)s='house';if(!s){K('ArrowLeft',0);K('ArrowRight',0);return}
const d=XX[s]-me.x;K('ArrowRight',d>14);K('ArrowLeft',d<-14);if(Math.abs(d)<=14&&P.near===s&&P.t>tick){tick=P.t+.2;tap('Space')}};
window.adv=(sec,stop)=>{const m=Math.round(sec*60);for(let i=0;i<m;i++){T+=1000/60;think();G.step(T,1000/60);if(stop&&stop())return true}return false};window.pic=()=>{R0(G.renderer);};tap('Space');`);
const snap = async name => { if (!pics) return; await ev(`G.scene.render=R0;T+=16;G.step(T,16);`); await sleep(60); await shot(name); await ev(`G.scene.render=()=>{};`); };
await ev(`adv(6)`); await snap(`nat_${way}_0`);
for (let i = 1; i < 12; i++) { const r = await ev(`const y=P.n.year;adv(40,()=>P.n.year!==y||P.done||P.phase==='results');if(!P.done)adv(${way === 'idle' ? 3 : 5.5});return [P.n.year,P.done]`); if (r[1]) break; await snap(`nat_${way}_${i}`); }
await ev(`adv(3)`); await snap(`nat_${way}_end`); await ev(`window.stopPage=true;adv(9,()=>P.page);adv(1)`); await snap(`nat_${way}_page`); await ev(`window.stopPage=false;adv(12,()=>P.phase==='results');adv(1.5)`); await snap(`nat_${way}_result`);
console.log(way, (await ev(`return lines.concat(['END '+P.n.end+' '+P.n.year+' passed '+P.won+' phase '+P.phase+' score '+P.me.score])`)).join('\n'));
await done();
