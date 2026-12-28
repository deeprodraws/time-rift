// Peter's Beard Shop: leave in the middle of every kind of moment, and look for errors. Real key events, real time stepped by hand.
import { open, ev, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 52000);
const only = process.argv.slice(2);
for (const want of only.length ? only : ['enter', 'pick', 'shave', 'reveal', 'wave', 'oops0', 'oops1', 'fired', 'finale']) {
  await open('http://127.0.0.1:8172/tools/party.html?ch=14&k=beards');
  for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
  console.log(want, await ev(`const P=__learn.party,G=timeRift,g=P.game;G.loop.sleep();let T=performance.now();const st=n=>{for(let i=0;i<n;i++){T+=20;G.step(T,20)}};P.lobbyAt=0;P.go();const w='${want}';
    const to=f=>{for(let i=0;i<4000&&!f();i++)st(1)};to(()=>P.mode===(w==='enter'?'enter':'pick')&&P.fact);
    const choose=right=>{P.side=right?P.fact.b:1-P.fact.b;st(12);g.act(P)};
    if(w==='shave'||w==='reveal'){P.fact.b=0;choose(1);st(30);if(w==='reveal'){g.bare(P);st(8)}}
    if(w==='wave'){P.fact.b=1;choose(1);st(35)} if(w[0]==='o'){P.fact.b=+w[4]?0:1;choose(0);st(40)}
    if(w==='fired'){P.temper=1;choose(0);to(()=>P.mode==='fired');st(20)} if(w==='finale'){P.level=9;P.fact.b=1;choose(1);to(()=>P.mode==='finale');st(40)}
    const m=P.mode;P.leave(false);st(150);return 'left in '+m+', gone '+P.dead`));
}
await done();
