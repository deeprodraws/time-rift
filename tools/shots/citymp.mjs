// node citymp.mjs [lossy] : two pretend friends keep Berlin going in real time. Do both screens show the same crates, coal and food, and the
// same end? lossy: one in three of the first player's messages never arrives, and the rest come half a second late.
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, (+process.env.LIMIT || 100) * 1000);
const T0 = Date.now(), mark = s => process.env.DBG && console.log(((Date.now() - T0) / 1000).toFixed(1), s);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
const lossy = process.argv[2] === 'lossy';
await open(`http://127.0.0.1:8172/tools/party.html?ch=26&k=airlift&mp=2`);
const F = i => `document.querySelectorAll('iframe')[${i}].contentWindow`;
const until = async (js, n = 150) => { for (let i = 0; i < n; i++) { if (await ev(`try{return !!(${js})}catch(e){return false}`)) return true; await sleep(100); } console.log('never:', js); return false; };
await until(`${F(0)}.__learn&&${F(0)}.__learn.party`);
await until(`${F(1)}.s&&${F(1)}.s.children.list.some(o=>o.list&&o.list.some(t=>/wants to play/.test(t.text||'')))`);
await sleep(300);
await ev(`const w=${F(1)};w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'KeyY',key:'y',keyCode:89}))`);
await until(`${F(1)}.__learn&&${F(1)}.__learn.party`); await sleep(500);
await ev(`for(const i of [0,1]){const L=${F('i')}.__learn.party;for(let k=0;k<9&&L.pages;k++)L.pages.key('Space')}`); await sleep(400);
await until(`${F(0)}.__learn.party.net.joined().length>1`, 60);
await ev(`${F(0)}.__learn.party.go()`);
await until(`${F(1)}.__learn.party.phase==='play'`, 300);
mark('playing');
if (lossy) await ev(`const D=window.partyDb,set=D.set.bind(D);D.set=(path,v)=>{if(/p0\\/pg$/.test(path)&&v){if(Math.random()<.33)return;setTimeout(()=>set(path,v),500);return}set(path,v)}`);
await ev(`for(const i of [0,1]){const w=${F('i')},P=w.PP=w.__learn.party,g=P.game;let next=0;
 const drive=()=>{const me=P.me;if(!me||P.phase!=='play'||P.t<0||!P.list||P.fin!=null)return;const K=P.keys,c=P.city,now=g.now(P),want=c.coal-(P.t>14&&P.t<95?22:0)<c.food?'coal':'food',h=g.has(P,me);
 const go=(x,y)=>{const dx=x-me.x,dy=y-me.y;K.ArrowRight=dx>5;K.ArrowLeft=dx<-5;K.ArrowDown=dy>4;K.ArrowUp=dy<-4;return Math.abs(dx)<7&&Math.abs(dy)<7},tap=()=>{if(P.t>next){next=P.t+.4;g.act(P,me)}};
 if(h){if(go(...(h.kind==='coal'?[340,152]:[338,217]))){me.dir=0;tap()}}else if(i===0&&P.fogCall){go(40,152)}else if(i===0&&want!==now){go(me.x>98?90:60,want==='coal'?184:215)}else{const q=P.list.filter(q=>q.st==='ground').sort((a,b)=>Math.hypot(a.x-me.x,a.y-me.y)-Math.hypot(b.x-me.x,b.y-me.y))[0];if(q)go(q.x,q.y);else go(120+i*70,200)}};
 const real=P.frame.bind(P);P.frame=dt=>{drive();real(dt)};P.S.events.off('update',P.up);P.up=(t,d)=>P.frame(Math.min(d,60)/1000);P.S.events.on('update',P.up)}`);
const look = () => ev(`const a=${F(0)}.PP,b=${F(1)}.PP,s=p=>'t '+p.t.toFixed(1)+' coal '+p.city.coal.toFixed(1)+' food '+p.city.food.toFixed(1)+' in '+p.list.filter(c=>c.st==='in').length+' board '+p.game.now(p);return s(a)+'  ||  '+s(b)+' | sent '+JSON.stringify(window.partyDb&&0||'').length`), out = [];
for (let n = 0; n < 5; n++) { await sleep(4200); out.push(await look()); if (n === 1) await shot('mp_cb1'); }
// skip ahead: both clocks jump together into the foggy winter
await ev(`for(const i of [0,1])${F('i')}.PP.t0-=26000`); for (let n = 0; n < 4; n++) { await sleep(4200); out.push(await look()); if (n === 1) await shot('mp_cb2'); }
await ev(`const a=${F(0)}.PP,d=(a.city.out?0:133-a.t);if(d>0)for(const i of [0,1])${F('i')}.PP.t0-=d*1000`); await until(`${F(0)}.PP.fin!=null&&${F(1)}.PP.fin!=null`, 200); await sleep(2500);
out.push('END ' + await ev(`return [0,1].map(i=>{const P=${F('i')}.PP;return (P.ok?'saved':'lost: '+P.city.out)+' at '+P.fin.toFixed(1)+' crates '+P.players.map(p=>p.pts).join('/')}).join('  ||  ')`)); await shot('mp_cb3');
console.log(out.join('\n')); await done();
