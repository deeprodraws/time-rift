// node march.mjs [good|clumsy|walk] [rounds] : a robot runs The Long March with real keys, time stepped by hand. PICS=1 takes pictures.
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, (+process.env.LIMIT || 56) * 1000); for (const k of ['unhandledRejection', 'uncaughtException']) process.on(k, async e => { console.log('failed:', String(e).slice(0, 700)); await done(); });
const way = process.argv[2] || 'good', N = +process.argv[3] || 1, pics = !!process.env.PICS;
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=23&k=march`); for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150); if (!(await ev(`return !!(window.__learn&&window.__learn.party)`))) { console.log('the game did not load'); await done(); } await sleep(400); if (pics) await shot('lm_lobby');
await ev(`window.G=timeRift;window.R0=G.scene.render;window.held={};window.key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.K=(c,d)=>{if(!!held[c]===!!d)return;held[c]=d;key(c,d)};
window.think=way=>{const p=P.me;if(P.phase!=='play'||P.t<0)return;const q=Object.create(p);q.skill=way==='good'?1.01:.62;q.seed=3.3;q.err=window.err||0;q.sec=window.sec;q.i=1;q.cool=9;q.know=P.forks.map((_,i)=>way==='good'||way==='clumsy'&&i%4!==1);P.game.bot(P,q);window.err=q.err;window.sec=q.sec;K('ArrowRight',way!=='walk'||Math.sin(P.t)>-.5);K('ArrowUp',q.iy<0);if(way==='good'&&p.cool<=0&&p.on&&P.t>2){key('Space',1);key('Space',0)}};0`);
for (let r = 0; r < N; r++) {
  await ev(`window.P=__learn.party;for(const k in held)K(k,0);err=0;sec=-1;0`); for (let i = 0; i < 30 && !(await ev(`if(P.phase==='results'){P.again();window.P=__learn.party}P.phase==='lobby'&&P.askGo();return P.phase==='play'`)); i++) await sleep(150);
  await ev(`G.loop.sleep();G.scene.render=()=>{};window.T=performance.now();0`); const want = [1.5, 5, 7.6, 8.7, 12, 19.6, 21, 28, 31.5, 42, 52]; let n = 0, res = null; const log = [];
  for (let i = 0; i < 1400 && !res; i++) {
    const a = await ev(`for(let i=0;i<12&&P.phase==='play';i++){think('${way}');T+=1000/60;G.step(T,1000/60)}const F=P.t;return {t:P.t,ph:P.phase,x:Math.round(P.me.x),all:P.players.map(p=>(p.state?'done'+p.pts:Math.round(p.x))+'/c'+p.caught+'/r'+p.right+'/s'+p.score).join(' ')}`);
    if (pics && a.t > want[n]) { await ev(`G.scene.render=R0;for(let i=0;i<2;i++){T+=16;G.step(T,16)}0`); await sleep(60); await shot('lm_' + n++); await ev(`G.scene.render=()=>{};0`); }
    if (a.ph !== 'play') { res = a; await ev(`for(let i=0;i<150;i++){T+=20;G.step(T,20)}0`); console.log(way, await ev(`return P.won?'PASSED':'not passed'`), Math.round(a.t) + ' s |', a.all); if (pics) { await ev(`G.scene.render=R0;for(let i=0;i<4;i++){T+=16;G.step(T,16)}0`); await sleep(60); await shot('lm_result'); } }
  }
  await ev(`G.scene.render=R0;G.loop.wake();0`); await sleep(300);
} await done();
