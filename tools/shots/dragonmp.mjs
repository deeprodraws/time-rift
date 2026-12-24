// node dragonmp.mjs : two pretend friends play Lantern Dragons in real time; do heads, lengths and tails agree, and do both reach the end?
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=20&k=names&mp=2`);
const F = i => `document.querySelectorAll('iframe')[${i}].contentWindow`, BOTH = `for(const i of [0,1]){const w=document.querySelectorAll('iframe')[i].contentWindow;`;
const until = async (js, n = 150) => { for (let i = 0; i < n; i++) { if (await ev(`try{return !!(${js})}catch(e){return false}`)) return true; await sleep(100); } console.log('never:', js); return false; };
await until(`${F(0)}.__learn&&${F(0)}.__learn.party`);
await until(`${F(1)}.s&&${F(1)}.s.children.list.some(o=>o.list&&o.list.some(t=>/wants to play/.test(t.text||'')))`);
await sleep(300);
await ev(`const w=${F(1)};w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'KeyY',key:'y',keyCode:89}))`);
await until(`${F(1)}.__learn&&${F(1)}.__learn.party`); await sleep(500);
await ev(`${BOTH}const L=w.__learn.party;for(let k=0;k<9&&L.pages;k++)L.pages.key('Space')}`); await sleep(500);
await until(`${F(0)}.__learn.party.net.joined().length>1`, 60);
await ev(`${F(0)}.__learn.party.go()`); await until(`${F(1)}.__learn.party.phase==='play'`);
// both people are steered with their own keys, by the head of a good rival
await ev(`${BOTH}const P=w.__learn.party;w.PP=P;w.M=await w.eval("import('/src/minigames/party/dragon.js')");const real=P.frame.bind(P);
 const drive=()=>{const me=P.me;if(!me||P.phase!=='play'||P.t<0)return;me.ix=me.iy=0;me.skill=.95;P.game.bot(P,me,1/60);const K=P.keys;K.ArrowRight=me.ix>.3;K.ArrowLeft=me.ix<-.3;K.ArrowDown=me.iy>.3;K.ArrowUp=me.iy<-.3};
 P.frame=dt=>{drive();real(dt)};P.S.events.off('update',P.up);P.up=(t,d)=>P.frame(Math.min(d,60)/1000);P.S.events.on('update',P.up)}`);
// off: how far apart the two screens show each head; tail: the same for the places along each body, on average and at worst
const look = () => ev(`const a=${F(0)}.PP,b=${F(1)}.PP,M=${F(0)}.M,av=l=>(l.reduce((x,y)=>x+y,0)/l.length).toFixed(1);
 const tail=a.players.map((p,i)=>{const q=b.players[i],l=[];for(let d=10;d<Math.min(p.len,q.len)*20;d+=10){const u=M.behind(p,d,[0,0,0]),v=M.behind(q,d,[0,0,0]);l.push(Math.hypot(u[0]-v[0],u[1]-v[1]))}return av(l)+' at most '+Math.max(...l).toFixed(0)});
 return JSON.stringify({t:[a.t.toFixed(2),b.t.toFixed(2)],heads:a.players.map((p,i)=>Math.round(Math.hypot(p.x-b.players[i].x,p.y-b.players[i].y))),tail,len:[a,b].map(P=>P.players.map(p=>p.len+':'+p.lit).join(' ')),score:[a,b].map(P=>P.players.map(p=>p.score+' '+p.right+'-'+p.wrong).join(', ')),sameLanterns:JSON.stringify(a.hung)===JSON.stringify(b.hung),sameCrackers:JSON.stringify(a.pops)===JSON.stringify(b.pops)})`);
const out = [];
for (let n = 0; n < 4; n++) { await sleep(2600); out.push(await look()); }
await shot('mp_dr1');
await ev(`${BOTH}w.PP.t0-=26000}`); await sleep(4500); out.push(await look()); await sleep(2500); out.push(await look()); await shot('mp_dr2');
await ev(`${BOTH}w.PP.t0-=40500}`); await sleep(2500); out.push(await look());
await until(`${F(0)}.PP.phase==='results'&&${F(1)}.PP.phase==='results'`); await sleep(1200); await shot('mp_dr_end');
out.push(await ev(`return JSON.stringify([0,1].map(i=>{const P=document.querySelectorAll('iframe')[i].contentWindow.PP;return {phase:P.phase,won:P.won,me:P.me.name,sc:P.players.map(p=>p.name+' '+p.score).join(', ')}}))`));
console.log(out.join('\n')); await done();
