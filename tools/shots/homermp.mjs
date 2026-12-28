// node homermp.mjs [lossy] : two pretend friends play Home Run Night in real time. Same signs and scores on both screens, and do both reach the end?
// lossy: one in three of Sam's messages never arrives, and the rest come half a second late.
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
const lossy = process.argv[2] === 'lossy';
await open(`http://127.0.0.1:8172/tools/party.html?ch=29&k=rim&mp=2`);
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
if (lossy) await ev(`const D=window.partyDb,set=D.set.bind(D);D.set=(path,v)=>{if(/p0\\/pg$/.test(path)&&v){if(Math.random()<.33)return;setTimeout(()=>set(path,v),500);return}set(path,v)}`);
await ev(`for(const i of [0,1]){const P=${F('i')}.__learn.party;${F('i')}.PP=P;P.air=0;P.heardHits=0;const real=P.frame.bind(P),show=P.game.show;
 P.frame=dt=>{const me=P.me;if(me&&P.phase==='play'&&P.t>0&&!P.rest){me.skill=.95;P.game.bot(P,me)}real(dt);if(P.phase==='play'&&P.fly&&P.players.some(p=>p.ball.st==='hit'&&P.owns(p)))P.air++};P.S.events.off('update',P.up);P.up=(t,d)=>P.frame(Math.min(d,60)/1000);P.S.events.on('update',P.up)}
 for(const i of [0,1]){const w=${F('i')},P=w.PP,h=P.heard.bind(P);P.net.onEvent=(s,t,a)=>{if(t==='h')P.heardHits++;h(s,t,a)}}`);
const look = () => ev(`const a=${F(0)}.PP,b=${F(1)}.PP;return 't '+a.t.toFixed(1)+' '+b.t.toFixed(1)+' | same signs '+(a.order.join()===b.order.join())+' '+a.order.map(k=>a.facts.bins[k].slice(0,6))+' | balls '+a.players.map(p=>p.ball.st)+' / '+b.players.map(p=>p.ball.st)+' | '+a.players.map(p=>p.score)+' / '+b.players.map(p=>p.score)+' | hits seen of the friend '+a.heardHits+' '+b.heardHits`);
const rest = v => ev(`for(const i of [0,1])${F('i')}.PP.rest=${v}`), jump = s => ev(`for(const i of [0,1])${F('i')}.PP.t0-=${s * 1000}`), out = [];
for (let n = 0; n < 4; n++) { await sleep(2600); out.push(await look()); if (n === 1) await shot('mp_1'); }
await rest(true); await sleep(lossy ? 4500 : 2400); out.push('everybody rests: ' + await look()); await rest(false);
await ev(`const d=40-${F(0)}.PP.t;for(const i of [0,1])${F('i')}.PP.t0-=d*1000`); await sleep(6100); await shot('mp_2'); await sleep(4000); out.push(await look()); await sleep(2500);
await rest(true); await sleep(lossy ? 4500 : 2400); out.push('everybody rests: ' + await look()); await rest(false);
await ev(`const d=92-${F(0)}.PP.t;for(const i of [0,1])${F('i')}.PP.t0-=d*1000`); await sleep(1200); await shot('mp_3');
await until(`${F(0)}.PP.phase==='results'&&${F(1)}.PP.phase==='results'`); await sleep(600);
out.push(await ev(`return [0,1].map(i=>{const P=${F('i')}.PP;return P.me.name+' '+P.phase+' '+P.players.map(p=>p.name+' '+p.score).join(', ')+' in the air while signs move '+P.air}).join(' | ')`));
console.log(out.join('\n')); await done();
