// node city.mjs [plan|idle|lowest|turns] [rounds] : a robot leads the airlift by hand-stepped time with real keys. The helpers do their own work.
// EASY=1 makes crates worth more, to see the winning end. NOLAMP=1 never lights the lamps. NOCARRY=1 never carries. PICS=1 takes pictures of the first round.
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, (+process.env.LIMIT || 56) * 1000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
const [way = 'plan', rounds = '1'] = process.argv.slice(2), pics = !!process.env.PICS;
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=26&k=airlift`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
if (pics) { await sleep(600); await shot('cb_title'); }
await ev(`const G=window.G=timeRift;G.loop.sleep();window.R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);const held={},K=(c,d)=>{if(!!(window.P&&P.keys&&P.keys[c])===!!d)return;held[c]=d;window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}))};window.tap=c=>{for(const d of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(d,{code:c,key:c,bubbles:true}))};window.tick=0;window.last=0;window.log=[];window.where=[];
window.held=held;const go=(x,y)=>{window.dbg=[Math.round(x),Math.round(y),held.ArrowUp];const me=P.me;const dx=x-me.x,dy=y-me.y;K('ArrowRight',dx>5);K('ArrowLeft',dx<-5);K('ArrowDown',dy>4);K('ArrowUp',dy<-4);return Math.abs(dx)<=6&&Math.abs(dy)<=6};
const ahead=(t,c,now,g)=>{const s={coal:c.coal,food:c.food};for(let u=t;u<Math.min(138,t+22);u+=.5){s.coal-=(u>=57.5&&u<103.5?3.5:.8)*.5;s.food-=.6}for(let k=0;k<14;k++){const l=3+k*9.2;if(l>t-3&&l<t+9)s[g.kind(P,k)]+=22}return Math.abs(s.coal-s.food)<4?now:s.coal<s.food?'coal':'food'};
window.think=()=>{window.P=__learn&&__learn.party||window.P;if(!P||P.phase!=='play'||P.t<0||!P.list)return;const g=P.game,me=P.me,c=P.city;if(P.page){if(P.t>tick+2&&!window.keep){tick=P.t;tap('Space')}return}if(P.fin!=null)return;
if(P.t>last+(P.t>50&&P.t<95?1.5:11.5)||P.t<last){last=P.t;where.push(Math.round(me.x)+','+Math.round(me.y)+(g.has(P,me)?'#':'')+(P.fogCall?'F':''));log.push(Math.round(P.t)+':'+Math.round(c.coal)+'/'+Math.round(c.food))}
const t=P.t,now=g.now(P),want={idle:now,turns:Math.floor(t/9.2)%2?'coal':'food',lowest:c.coal<c.food?'coal':'food',plan:0}['${way}']||ahead(t,c,now,g),hold=g.has(P,me);
if(hold){const s=hold.kind==='coal'?[340,152]:[338,217];if(go(...s)){K('ArrowRight',1);if(t>tick){tick=t+.3;tap('Space')}}return}
if(!${!!process.env.NOLAMP}&&P.fogCall){go(40,152);return}
if(want!==now||P.held&&!window.wait){go(me.x>98?90:60,want==='coal'?184:215);return}
const cr=${!!process.env.NOCARRY}||'${way}'==='idle'?null:P.list.filter(q=>q.st==='ground').sort((a,b)=>Math.hypot(a.x-me.x,a.y-me.y)-Math.hypot(b.x-me.x,b.y-me.y))[0];if(cr)go(cr.x,cr.y);else go(110,200)};
window.adv=(sec,stop)=>{const m=Math.round(sec*30);for(let i=0;i<m;i++){T+=1000/30;think();G.step(T,1000/30);if(stop&&stop())return true}return false};window.P=__learn.party`);
for (let i = 0; i < 20 && !(await ev(`tap('Space');adv(.4);return P.phase==='play'`)); i++) await sleep(60);
if (process.env.DBG) { for (let i = 0; i < 19; i++) console.log(await ev(`adv(.5);const m=P.me;return [P.t.toFixed(1),JSON.stringify(window.dbg),JSON.stringify(P.keys),m.ix,m.iy,Math.round(m.vy),Math.round(m.x),Math.round(m.y),m.free,m.cool,m.state,m.stun,m.fall,JSON.stringify(m.say.c),(P.list||[]).map(c=>c.id+c.st+Math.round(c.x)+','+Math.round(c.y)).join(' ')].join(' | ')`)); await done(); }
const snap = async n => { await ev(`G.scene.render=R0;T+=16;G.step(T,16)`); await sleep(60); await shot(n); await ev(`G.scene.render=()=>{}`); };
if (process.env.EASY) await ev(`P.city.worth=60`);
let ok = 0;
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`tick=0;last=0;log=[];P.again();T+=20;G.step(T,20);P=__learn.party;adv(.6)`);
  if (r) for (let i = 0; i < 20 && !(await ev(`tap('Space');adv(.4);return P.phase==='play'`)); i++) await sleep(60);
  if (pics && !r) { await ev('window.keep=window.wait=true'); await ev('adv(6)'); await snap('cb_wait'); await ev('window.wait=false'); for (const [t, n] of process.env.EASY ? [[63, 'd']] : [[6, 'a'], [24, 'b'], [48, 'c'], [66, 'd'], [74, 'e'], [100, 'f']]) { await ev(`adv(200,()=>P.t>=${t}||P.phase==='results')`); await snap('cb_' + way + '_' + n); } await ev(`adv(200,()=>P.fin!=null&&P.t>P.fin+2.6)`); await snap(`cb_${way}_g`); await ev(`adv(3)`); await snap(`cb_${way}_h`); await ev('window.keep=false'); }
  for (let i = 0; i < 12 && !(await ev(`return adv(20,()=>P.phase==='results')`)); i++);
  const s = await ev(`return [P.won,P.city.out,Math.round(P.city.low),P.fin&&Math.round(P.fin),P.players.map(p=>p.pts+(p.me?' me':'')).join(' '),P.me.say.o.length,P.me.say.l.length,0,log.join(' ')+' | lit '+P.me.say.l+' turned back '+Object.keys(P.missed).filter(k=>!P.game.landed(P,+k))+' | orders '+P.me.say.o.join(' ')+' | where '+where.join(' ')]`); ok += s[0] ? 1 : 0;
  console.log(way, s[0] ? 'SAVED' : 'lost: no ' + s[1] + ' at ' + s[3] + ' s', '| lowest', s[2], '| crates', s[4], '| orders', s[5], 'lamps', s[6], 'candy', s[7], '|', s[8]);
}
if (pics) { await ev('adv(2)'); await snap(`cb_${way}_i`); } console.log(way, 'saved', ok, 'of', rounds); await done();
