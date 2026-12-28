// node marchmp.mjs [lossy] : two pretend friends run The Long March in real time. Do both screens agree at the end? lossy: one in three of the first player's messages never arrives, and the rest come half a second late.
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, (+process.env.LIMIT || 88) * 1000);
const T0 = Date.now(), mark = s => process.env.DBG && console.log(((Date.now() - T0) / 1000).toFixed(1), s);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
const lossy = process.argv[2] === 'lossy';
await open(`http://127.0.0.1:8172/tools/party.html?ch=23&k=march&mp=2`);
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
await ev(`for(const i of [0,1]){const w=${F('i')},P=w.PP=w.__learn.party,g=P.game;w.err=0;w.sec=-1;
 const drive=()=>{const p=P.me;if(!p||P.phase!=='play'||P.t<0)return;const q=Object.create(p);q.skill=i?.7:1.01;q.seed=3.3+i;q.err=w.err;q.sec=w.sec;q.cool=9;q.know=P.forks.map((_,k)=>!i||k!==2);q.i=1;g.bot(P,q);w.err=q.err;w.sec=q.sec;P.keys.ArrowRight=true;P.keys.ArrowUp=q.iy<0;if(p.on&&p.cool<=0&&P.t>2+i&&!(i&&P.t%3>1))g.act(P,p)};
 const real=P.frame.bind(P);w.cnt=[0,0,0];P.frame=dt=>{w.cnt[0]++;w.cnt[1]+=dt;if(P.me.stun>0)w.cnt[2]+=dt;drive();real(dt)};}`);
const look = () => ev(`return [0,1].map(i=>{const P=${F('i')}.PP;return "frames "+P.S.game.loop.actualFps.toFixed(0)+" "+${F('i')}.cnt.map(v=>v.toFixed(1))+" t "+P.t.toFixed(1)+' '+P.phase+' '+P.players.map(p=>(p.me?'ME ':'')+Math.round(p.x)+(p.state?' done '+p.pts:'')+' c'+p.caught+' r'+p.right+' s'+p.score).join(' , ')}).join('  ||  ')`);
for (let n = 0; n < 24; n++) { await sleep(3000); if (n === 2) await shot('mp_lm1'); if (n === 4) await shot('mp_lm2'); console.log(await look()); if (await ev(`return ${F(0)}.PP.phase!=='play'&&${F(1)}.PP.phase!=='play'`)) break; }
await done();
