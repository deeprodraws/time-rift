// node starsnav.mjs : measures the jump in Stars over Dadu, and how long a rival needs from every roof to every other.
import { open, ev, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 54000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=4&k=stars`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
console.log(await ev(`const P=__learn.party;P.lobbyAt=0;timeRift.loop.sleep();P.go();P.t=1;const G=P.game,m=P.me,D=1/60;P.players.forEach(p=>{if(p!==m){p.x=-900;p.y=-900}});
const run=(x,i)=>{Object.assign(m,{x,y:0,vx:0,vy:0,on:G.PLATS[i],stun:0,buf:0,coy:0,dbl:1,ix:0,iy:0,wasUp:false,wasDown:false,to:null});m.y=G.PLATS[i].y;G.move(P,m,D)};
const out=[];
const jump=(hold,dbl,run0)=>{run(300,5);if(run0){m.vx=138}let top=0,n=0,x0=m.x,y0=m.y;m.ix=run0?1:0;const lat=G.PLATS.splice(0);for(;n<200;n++){m.iy=n<hold||(dbl&&m.vy>-20&&m.vy<120&&m.dbl&&n>hold)||(dbl&&!m.dbl&&m.vy<0)?-1:0;if(n===0){m.on={a:-999,b:999,y:y0,d:0};m.coy=0}G.move(P,m,D);top=Math.max(top,y0-m.y);if(n>3&&m.y>=y0)break}G.PLATS.push(...lat);return 'up '+top.toFixed(0)+' time '+(n/60).toFixed(2)+'s reach '+(m.x-x0).toFixed(0)};
out.push('tap: '+jump(2,0,1),'full: '+jump(40,0,1),'double: '+jump(18,1,1));
let bad=[],sum=0,n=0,worst=0;const N=G.PLATS.length;
for(let a=0;a<N;a++)for(let b=0;b<N;b++){if(a===b)continue;const A=G.PLATS[a],B=G.PLATS[b];run((Math.max(0,A.a)+Math.min(640,A.b))/2,a);const gx=(Math.max(0,B.a)+Math.min(640,B.b))/2;let t=0;for(;t<900;t++){[m.ix,m.iy]=G.nav(m,gx,b);G.move(P,m,D);if(m.on&&m.on.i===b&&Math.abs(m.x-gx)<8)break}n++;sum+=t/60;worst=Math.max(worst,t/60);if(t>300)bad.push(a+'>'+b+' '+(t/60).toFixed(1))}
out.push('avg '+(sum/n).toFixed(2)+'s worst '+worst.toFixed(1)+' slow: '+bad.join(', '));
let slow={};let cnt=0;for(let q=0;q<6000;q++){const a=q%N,b=(q*7+Math.floor(q/N))%N;if(a===b)continue;const A=G.PLATS[a],B=G.PLATS[b],r=(P0)=>Math.max(10,P0.a)+Math.random()*(Math.min(630,P0.b)-Math.max(10,P0.a)),x0=r(A),gx=Math.max(B.a+12,Math.min(B.b-12,r(B)));run(x0,a);let t=0;for(;t<600;t++){[m.ix,m.iy]=G.nav(m,gx,b);G.move(P,m,D);if(m.on&&m.on.i===b&&Math.abs(m.x-gx)<8)break}if(t>=420){cnt++;(slow[a+'>'+b]=slow[a+'>'+b]||[]).push(Math.round(x0)+'>'+Math.round(gx)+'@'+Math.round(m.x)+','+Math.round(m.y))}}out.push('random starts, over 7s: '+cnt+' of 6000 '+Object.entries(slow).map(([k,v])=>k+' x'+v.length+' '+v[0]).join(' | '));const h=[13,14,15];out.push('to perches: '+h.map(b=>{let s=0;for(let a=0;a<9;a++){const A=G.PLATS[a],B=G.PLATS[b];run((Math.max(0,A.a)+Math.min(640,A.b))/2,a);let t=0;for(;t<900;t++){[m.ix,m.iy]=G.nav(m,(B.a+B.b)/2,b);G.move(P,m,D);if(m.on&&m.on.i===b)break}s+=t/60}return (s/9).toFixed(2)}).join(' '));
return out.join('\\n')`));
await done();
