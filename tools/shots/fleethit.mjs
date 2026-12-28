// node fleethit.mjs : (1) one friend fires at the other: does the cargo fall on both screens and does the shooter get the points?
// (2) 200 ships sail blindly at every shore with only Up held: is any ever stuck?
import { open, ev, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 57000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
const F = i => `document.querySelectorAll('iframe')[${i}].contentWindow`;
const until = async (js, n = 150) => { for (let i = 0; i < n; i++) { if (await ev(`try{return !!(${js})}catch(e){return false}`)) return true; await sleep(100); } console.log('never:', js); return false; };
await open(`http://127.0.0.1:8172/tools/party.html?ch=12&k=convoy&mp=2`);
await until(`${F(0)}.__learn&&${F(0)}.__learn.party`); await until(`${F(1)}.s&&${F(1)}.s.children.list.some(o=>o.list&&o.list.some(t=>/wants to play/.test(t.text||'')))`); await sleep(300);
await ev(`const w=${F(1)};w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'KeyY',key:'y',keyCode:89}))`); await until(`${F(1)}.__learn&&${F(1)}.__learn.party`); await sleep(400);
await ev(`${F(0)}.__learn.party.go()`); await until(`${F(1)}.__learn.party.phase==='play'`); await until(`${F(1)}.__learn.party.t>1.5`);
await ev(`for(const i of [0,1]){const w=document.querySelectorAll('iframe')[i].contentWindow,P=w.PP=w.__learn.party;P.game={...P.game,bot(){}};P.players.forEach((p,j)=>{if(P.owns(p))Object.assign(p,{x:[600,600,300,350][j],y:[330,275,500,120][j],ang:0,sail:0,vx:0,vy:0})})}const B=${F(1)}.PP,c=Object.values(B.cargo).find(c=>c.st==='float');B.me.carry=c.id;B.me.got=1;B.game.taken(B,c)`);
await sleep(900); const see = () => ev(`return JSON.stringify([0,1].map(i=>{const P=document.querySelectorAll('iframe')[i].contentWindow.PP;return {carry:P.players[1].carry,score:P.players[0].score,cargo:Object.values(P.cargo).filter(c=>c.st!=='float').map(c=>c.id+c.st).join()}}))`);
console.log('before', await see()); await ev(`const P=${F(0)}.PP;P.game.act(P,P.me)`); await sleep(1500); console.log('after ', await see());
await open(`http://127.0.0.1:8172/tools/party.html?ch=12&k=convoy`).catch(() => {}); await until(`window.__learn&&__learn.party`);
console.log('stuck', await ev(`const P=__learn.party,G=P.game;timeRift.loop.sleep();P.lobbyAt=0;P.go();P.t=30;P.spouts.forEach(s=>s.s=null);const A=await import('/src/minigames/party/fleet-art.js');let worst=0,bad=[];const me=P.me;P.players=[me];
for(let n=0;n<200;n++){let x,y;do{x=40+Math.random()*1320;y=90+Math.random()*730}while(A.blockAt(x,y)<30);const a=Math.random()*6.28;Object.assign(me,{x,y,ang:a,sail:1,vx:0,vy:0,kx:0,ky:0,av:0,stun:0,twirl:0});let slow=0;for(let f=0;f<900;f++){me.ix=0;me.iy=-1;const ox=me.x,oy=me.y;G.move(P,me,1/60);const v=Math.hypot(me.x-ox,me.y-oy)*60;if(f>40&&v<20)slow++;else slow=0;if(slow/60>worst){worst=slow/60}if(slow===60)bad.push([Math.round(me.x),Math.round(me.y),me.ang.toFixed(1)])}}
return 'longest standstill '+worst.toFixed(2)+' s in 200 trips of 15 s, over 1 s: '+JSON.stringify(bad.slice(0,8))+' of '+bad.length`));
await done();
