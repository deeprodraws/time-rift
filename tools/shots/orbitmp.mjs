// node orbitmp.mjs [lossy] : two pretend friends play Space Race in real time. Do both see the same places, the same Earth, and the same
// scores at the end? lossy: one in three of Sam's messages never arrives, and the rest come half a second late.
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
const T0 = Date.now(), mark = s => process.env.DBG && console.log(((Date.now() - T0) / 1000).toFixed(1), s);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
const lossy = process.argv[2] === 'lossy';
await open(`http://127.0.0.1:8172/tools/party.html?ch=26&k=thaw&mp=2`);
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
await until(`${F(1)}.__learn.party.phase==='play'`);
mark('playing');
if (lossy) await ev(`const D=window.partyDb,set=D.set.bind(D);D.set=(path,v)=>{if(/p0\\/pg$/.test(path)&&v){if(Math.random()<.33)return;setTimeout(()=>set(path,v),500);return}set(path,v)}`);
await ev(`for(const i of [0,1]){const P=${F('i')}.__learn.party;${F('i')}.PP=P;const real=P.frame.bind(P);
 const drive=()=>{const me=P.me;if(!me||P.phase!=='play'||P.t<0)return;me.ix=me.iy=0;me.skill=.95;P.game.bot(P,me);const K=P.keys;K.ArrowRight=me.ix>.38;K.ArrowLeft=me.ix<-.38;K.ArrowDown=me.iy>.38;K.ArrowUp=me.iy<-.38;};
 P.frame=dt=>{drive();real(dt)};P.S.events.off('update',P.up);P.up=(t,d)=>P.frame(Math.min(d,60)/1000);P.S.events.on('update',P.up)}`);
const look = () => ev(`const a=${F(0)}.PP,b=${F(1)}.PP;return 't '+a.t.toFixed(1)+' '+b.t.toFixed(1)+' | capsules apart '+a.players.map((p,i)=>Math.round(Math.hypot(p.x-b.players[i].x,p.y-b.players[i].y)))+' | sun '+a.sun.toFixed(1)+' '+b.sun.toFixed(1)+' | same stories '+(a.stories.map(c=>c.steps.map(s=>s.y).join()).join()===b.stories.map(c=>c.steps.map(s=>s.y).join()).join())+' | docked '+a.players.map(p=>p.q)+' / '+b.players.map(p=>p.q)+' | '+a.players.map(p=>p.score)+' / '+b.players.map(p=>p.score)`);
const jump = s => ev(`for(const i of [0,1])${F('i')}.PP.t0-=${s * 1000}`), out = [];
for (let n = 0; n < 4; n++) { await sleep(2600); out.push(await look()); if (n === 3) await shot('mp_ob1'); }
await ev(`const a=${F(0)}.PP;const d=119-a.t;for(const i of [0,1])${F('i')}.PP.t0-=d*1000`); await sleep(2500); out.push(await look());
mark('jumped'); await until(`${F(0)}.PP.last&&${F(1)}.PP.last`); await sleep(3000); out.push(await look()); await shot('mp_ob2');
await until(`${F(0)}.PP.phase==='results'&&${F(1)}.PP.phase==='results'`); await sleep(600);
out.push(await ev(`return [0,1].map(i=>{const P=${F('i')}.PP;return P.me.name+' '+P.phase+' '+P.players.map(p=>p.name+' '+p.score).join(', ')}).join(' | ')`));
console.log(out.join('\n'));
await done();
