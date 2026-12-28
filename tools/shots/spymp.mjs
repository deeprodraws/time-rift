// node spymp.mjs [lossy] : two pretend friends play Find the Spy in real time, and take turns as the spy. Do both screens tell the same story? lossy: one in three of the first player's messages never arrives, and the rest come half a second late.
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, (+process.env.LIMIT || 100) * 1000);
const T0 = Date.now(), mark = s => process.env.DBG && console.log(((Date.now() - T0) / 1000).toFixed(1), s);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
const lossy = process.argv[2] === 'lossy';
await open(`http://127.0.0.1:8172/tools/party.html?ch=18&k=spy&mp=2`);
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
await ev(`for(const i of [0,1]){const w=${F('i')},P=w.PP=w.__learn.party,g=P.game;let next=0,goal=null,gt=0;w.cheat=true;
 const drive=()=>{const me=P.me,st=P.st;if(!me||P.phase!=='play'||P.t<0||!st||P.fin!=null)return;const s=st.now,K=P.keys;const go=(x,y)=>{const dx=x-me.x,dy=y-me.y;K.ArrowRight=dx>5;K.ArrowLeft=dx<-5;K.ArrowDown=dy>4;K.ArrowUp=dy<-4};
 const places=[[74,152],[240,148],[408,152],[346,212],[132,212]];if(g.imSpy(P)){const last=s.reports[s.reports.length-1];const k=(s.n+s.reports.length*2)%5;go(...places[k]);return}
 const c=g.cleared(P),ppl=g.people(P),left=ppl.filter(q=>!c[q.i]);if(s.n%2===1&&left.length<=2&&s.reports.length>1||s.n%2===1&&s.reports.length>2){const q=ppl[s.w.spy];go(q.x,q.y+6);const a=g.target(P);if(a&&a.i===s.w.spy&&P.t>next){next=P.t+.5;g.act(P,me)}}else go(...places[(s.reports.length+1)%5])};
 const real=P.frame.bind(P);P.frame=dt=>{drive();real(dt)};P.S.events.off('update',P.up);P.up=(t,d)=>P.frame(Math.min(d,60)/1000);P.S.events.on('update',P.up)}`);
const look = () => ev(`return [0,1].map(i=>{const P=${F('i')}.PP,s=P.st.now,g=P.game,q=g.people(P)[s.w.spy];return 't '+P.t.toFixed(1)+' '+P.phase+' night '+(s.n+1)+(g.imSpy(P)?' SPY':' guard')+' secrets '+P.st.list.map(n=>n.stolen+(n.how||'')).join(',')+' cleared '+Object.keys(g.cleared(P)).join('')+' spy at '+Math.round(q.x)+','+Math.round(q.y)}).join('  ||  ')`), out = [];
for (let n = 0; n < 13; n++) { if (n === 3) await ev(`const d=77-${F(0)}.PP.t;if(${F(0)}.PP.st.now.n===0&&d>0)for(const i of [0,1])${F('i')}.PP.t0-=d*1000`); await sleep(4600); if (n === 9) await shot('mp_sp2'); out.push(await look()); if (n === 1) await shot('mp_sp1'); if (await ev(`return ${F(0)}.PP.phase!=='play'`)) break; }
out.push('scores ' + await ev(`return [0,1].map(i=>${F('i')}.PP.players.map(p=>p.score).join('/')).join('  ||  ')`)); console.log(out.join('\n')); await done();
