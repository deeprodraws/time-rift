// node spy.mjs [smart|idle|blind] [rounds] : a robot plays Find the Spy with real keys, time stepped by hand. PICS=1 takes pictures.
import { open, ev, shot, sleep, done } from './play.mjs';
const LIM = +process.env.LIMIT || 56; setTimeout(async () => { console.log('took too long'); await done(); }, LIM * 1000); process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 700)); await done(); });
const way = process.argv[2] || 'smart', N = +process.argv[3] || 1, pics = !!process.env.PICS;
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=18&k=spy`); for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150); await sleep(400); if (pics) await shot('sp_lobby');
await ev(`window.G=timeRift;window.R0=G.scene.render;window.held={};window.key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.K=(c,d)=>{if(!!held[c]===!!d)return;held[c]=d;key(c,d)};window.tap=c=>{key(c,1);key(c,0)};
window.go=(x,y)=>{const m=P.me,dx=x-m.x,dy=y-m.y;K('ArrowRight',dx>4);K('ArrowLeft',dx<-4);K('ArrowDown',dy>3);K('ArrowUp',dy<-3)};window.next=0;
window.think=way=>{if(P.phase!=='play'||!P.st)return;if(P.page){if(P.t>next){next=P.t+1;tap('Space')}return}const s=P.st.now,g=P.game,me=P.me;if(s.end!=null||way==='idle'){go(me.x,me.y);return}
 const c=g.cleared(P),ppl=g.people(P),left=ppl.filter(q=>!c[q.i]),note=ppl.find(q=>P.crowd[q.i].note.visible);if(note)window.saw=[s.n,note.i];let who=way==='blind'?left[0]:saw&&saw[0]===s.n?ppl[saw[1]]:left.length===1?left[0]:null;
 if(who){go(who.x,who.y+8);const q=g.target(P);if(q&&q.i===who.i&&P.t>next){next=P.t+.5;tap('Space')}return}
 const k=Math.floor((P.t-s.start+2)/10),posts=[[74,162],[240,158],[408,162],[346,216],[132,216],[101,170],[388,172]],f=s.w.faces.map((_,i)=>s.w.at(i,k*10+7.4));const b=posts.map(q=>[q,f.filter((a,i)=>!c[i]&&Math.hypot(a.x-q[0],a.y-q[1])<62).length]).sort((a,b)=>b[1]-a[1])[0][0];go(b[0],b[1])};window.saw=null;0`);
for (let r = 0; r < N; r++) {
  await ev(`window.P=__learn.party;for(const k in held)K(k,0);next=0;saw=null;0`); for (let i = 0; i < 30 && !(await ev(`if(P.phase==='results'){P.again&&P.again();window.P=__learn.party}P.askGo&&P.phase==='lobby'&&P.askGo();return P.phase==='play'`)); i++) await sleep(150);
  await ev(`G.loop.sleep();G.scene.render=()=>{};window.T=performance.now();0`); const want = [0.5, 6.6, 8, 18, 30, 45, 70]; let shots = 0, res = null, ends = {}, pg = 0;
  for (let i = 0; i < 1400 && !res; i++) {
    const a = await ev(`for(let i=0;i<15&&P.phase==='play';i++){think('${way}');T+=20;G.step(T,20)}const s=P.st&&P.st.now;return {t:P.t,ph:P.phase,n:s?s.n:0,end:s&&s.how,page:!!P.page,lost:P.st?P.st.lost:0,c:P.st?P.st.caught:0,l:P.st?P.st.list.map(q=>q.how+':'+q.stolen+'+'+q.taken.length).join(' '):''}`);
    if (pics && (a.t > want[shots] || (a.end && !ends[a.n]) || (a.page && !pg))) { const nm = a.page && !pg ? 'page' : a.end && !ends[a.n] ? 'end' + a.n : shots++; if (a.page) pg = 1; if (a.end) ends[a.n] = 1; await ev(`G.scene.render=R0;for(let i=0;i<${nm === 'page' ? 26 : 3};i++){T+=16;G.step(T,16)}0`); await sleep(60); await shot('sp_' + way + '_' + nm); await ev(`G.scene.render=()=>{};0`); }
    if (a.ph !== 'play') { res = a; await ev(`for(let i=0;i<150;i++){T+=20;G.step(T,20)}0`); console.log(way, await ev(`return (P.won?'WON':'LOST')+' stars '+(P.game.stars(P))+' phase '+P.phase`), '| secrets', a.lost, '| caught', a.c, '|', a.l, '|', Math.round(a.t) + ' s'); if (pics) { await ev(`G.scene.render=R0;for(let i=0;i<4;i++){T+=16;G.step(T,16)}0`); await sleep(60); await shot('sp_' + way + '_result'); } }
  }
  await ev(`G.scene.render=R0;G.loop.wake();0`); await sleep(300);
}
await done();
