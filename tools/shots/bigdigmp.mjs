// node bigdigmp.mjs [lossy] : two pretend friends play the Big Dig in real time. Is the soil the same on both screens, are the crates, and do both reach
// the end? lossy: one in three of Sam's messages never arrives, and the rest come half a second late.
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
const T0 = Date.now(), mark = s => process.env.DBG && console.log(((Date.now() - T0) / 1000).toFixed(1), s);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
const lossy = process.argv[2] === 'lossy';
await open(`http://127.0.0.1:8172/tools/party.html?ch=19&k=uncle&mp=2`);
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
 const drive=()=>{const me=P.me;if(!me||P.phase!=='play'||P.t<0)return;me.ix=me.iy=0;me.skill=.95;me.atk=1e9;P.game.bot(P,me);const K=P.keys;K.ArrowRight=me.ix>.38;K.ArrowLeft=me.ix<-.38;K.ArrowDown=me.iy>.38;K.ArrowUp=me.iy<-.38;if(me.cool<=0&&me.q&&Math.random()<.02)P.game.act(P,me)};
 P.frame=dt=>{drive();real(dt)};P.S.events.off('update',P.up);P.up=(t,d)=>P.frame(Math.min(d,60)/1000);P.S.events.on('update',P.up)}`);
const look = () => ev(`const a=${F(0)}.PP,b=${F(1)}.PP,n=P=>P.soil.g.reduce((s,v)=>s+v,0);let off=0;a.soil.g.forEach((v,i)=>{if(v!==b.soil.g[i])off++});
 return 't '+a.t.toFixed(1)+' '+b.t.toFixed(1)+' | open cells '+n(a)+' '+n(b)+' different '+off+' | earth '+a.soil.ep+b.soil.ep+' cut '+a.soil.stage+b.soil.stage+' | shovels apart '+a.players.map((p,i)=>Math.round(Math.hypot(p.x-b.players[i].x,p.y-b.players[i].y)))+' | same crates '+(a.crates.map(c=>c.item.b+c.x+c.y).join()===b.crates.map(c=>c.item.b+c.x+c.y).join())+' | '+a.players.map(p=>p.score)+' / '+b.players.map(p=>p.score)+' | right crate stands '+[a,b].map(P=>!P.me.q||P.set<0||P.crates.some(c=>c.item===P.me.q))`);
const stop = v => ev(`for(const i of [0,1]){const P=${F('i')}.PP;if(!P.__b)P.__b=P.game.bot;P.game.bot=${v ? '()=>{}' : 'P.__b'}}`);
const jump = s => ev(`for(const i of [0,1])${F('i')}.PP.t0-=${s * 1000}`);
mark('driving'); const out = []; for (let n = 0; n < 4; n++) { await sleep(2500); out.push(await look()); if (n === 2) await shot('mp_bd1'); }
await stop(true); await sleep(lossy ? 4500 : 2200); out.push('everybody rests: ' + await look()); await stop(false);
await jump(8); await sleep(4500); out.push(await look()); await sleep(4000); out.push(await look()); await shot('mp_bd2');
await stop(true); await sleep(lossy ? 4500 : 2200); out.push('everybody rests: ' + await look()); await stop(false);
await ev(`const a=${F(0)}.PP;const d=88-a.t;for(const i of [0,1])${F('i')}.PP.t0-=d*1000`); await sleep(1200); out.push(await look()); await sleep(2500); await shot('mp_bd3');
await until(`${F(0)}.PP.phase==='results'&&${F(1)}.PP.phase==='results'`); await sleep(600);
out.push(await ev(`return [0,1].map(i=>{const P=${F('i')}.PP;return P.me.name+' '+P.phase+' '+P.players.map(p=>p.name+' '+p.score).join(', ')}).join(' | ')`));
mark('end');
console.log(out.join('\n'));
await done();
