// node fleetmp.mjs : two pretend friends play Treasure Fleet in real time; do both screens agree, and do both reach the end?
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 57000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=12&k=convoy&mp=2`);
const F = i => `document.querySelectorAll('iframe')[${i}].contentWindow`;
const until = async (js, n = 150) => { for (let i = 0; i < n; i++) { if (await ev(`try{return !!(${js})}catch(e){return false}`)) return true; await sleep(100); } console.log('never:', js); return false; };
await until(`${F(0)}.__learn&&${F(0)}.__learn.party`);
await until(`${F(1)}.s&&${F(1)}.s.children.list.some(o=>o.list&&o.list.some(t=>/wants to play/.test(t.text||'')))`);
await sleep(300);
await ev(`const w=${F(1)};w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'KeyY',key:'y',keyCode:89}))`);
await until(`${F(1)}.__learn&&${F(1)}.__learn.party`); await sleep(400);
await ev(`${F(0)}.__learn.party.go()`);
await until(`${F(1)}.__learn.party.phase==='play'`);
await ev(`for(const i of [0,1]){const w=${F('i').replace("'i'", 'i')},P=w.__learn.party;w.PP=P;const real=P.frame.bind(P);w.n=0;
 const drive=()=>{const me=P.me;if(!me||P.phase!=='play'||P.t<0)return;me.ix=me.iy=0;me.skill=.95;P.game.bot(P,me,1/60);const K=P.keys;K.ArrowRight=me.ix>.3;K.ArrowLeft=me.ix<-.3;K.ArrowDown=me.iy>.3;K.ArrowUp=me.iy<-.3};
 P.frame=dt=>{w.n++;drive();real(dt)};P.S.events.off('update',P.up);P.up=(t,d)=>P.frame(Math.min(d,60)/1000);P.S.events.on('update',P.up)}`);
const look = () => ev(`const a=${F(0)}.PP,b=${F(1)}.PP,f=P=>P.players.map(p=>[p.x,p.y,p.score,p.right+'-'+p.wrong,p.carry]),A=f(a),B=f(b);const st=P=>Object.values(P.cargo).map(c=>c.id+c.st[0]).sort().join(' ');
 return JSON.stringify({t:[a.t.toFixed(1),b.t.toFixed(1)],frames:[${F(0)}.n,${F(1)}.n],off:A.map((p,i)=>Math.round(Math.hypot(p[0]-B[i][0],p[1]-B[i][1]))),scoreA:A.map(p=>p[2]).join(),scoreB:B.map(p=>p[2]).join(),carryA:A.map(p=>p[4]).join(),carryB:B.map(p=>p[4]).join(),same:st(a)===st(b),cargoA:st(a),cargoB:st(b),rich:[a.rich.join(),b.rich.join()]})`);
const out = [];
for (let n = 0; n < 3; n++) { await sleep(2500); const l = await look(); out.push(l); console.log(l.slice(0, 260)); if (n === 2) await shot('mp_fleet'); }
await ev(`for(const i of [0,1])${F('i').replace("'i'", 'i')}.PP.t0-=77000`); await sleep(3000); out.push(await look());
await until(`${F(0)}.PP.phase==='results'&&${F(1)}.PP.phase==='results'`); await sleep(1200); await shot('mp_fleet_end');
out.push(await ev(`return JSON.stringify([0,1].map(i=>{const P=document.querySelectorAll('iframe')[i].contentWindow.PP;return {phase:P.phase,won:P.won,me:P.me.name,sc:P.players.map(p=>p.name+' '+p.score).join(', ')}}))`));
console.log(out.slice(3).join('\n'));
await done();
