// node dragonlook.mjs : the rules of Lantern Dragons, checked by hand-stepped time with real keys. Nobody is ever stuck: walled in by
// three long dragons, in every corner, with random keys; a held key never takes the same lantern twice; a leap goes over a tail;
// the right lantern always hangs there; grave facts are quiet and always asked; quitting in the middle.
import { ev, done } from './play.mjs';
import { start } from './dragonbot.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 55000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
await start('learn');
await ev(`window.think=()=>{if(window.each)each()};window.slow=true;while(P.pages)P.pages.key('Space');P.lobbyAt=0;P.go();resetRobot();adv(3.6);window.me=P.me;P.game.bot=()=>{};P.pops.forEach(c=>c.t=999);window.lie=(p,x,y,dir,len)=>{const v=[[1,0],[.7,.7],[0,1],[-.7,.7],[-1,0],[-.7,-.7],[0,-1],[.7,-.7]][dir];Object.assign(p,{x,y,dir,len,vx:0,vy:0,kx:0,ky:0,stun:0,leap:0,hop:0,cool:0,free:0,q:null,lock:999,shut:-1});p.lx=x;p.ly=y;for(let i=0;i<150;i++){const k=((p.ti-1-i+300)%150)*3;p.tr[k]=x-v[0]*i*2;p.tr[k+1]=y-v[1]*i*2;p.tr[k+2]=0}}`);
console.log(await ev(`const out=[];
// a wall of three dragons lying still, me below it, holding only the up key
let worst=0;for(let r=0;r<8;r++){P.t=5;P.players.filter(p=>p!==me).forEach((p,i)=>lie(p,140+r*20+i*90,150+i*9,0,10));lie(me,150+r*22,205,6,8);me.free=0;let s=0;K('ArrowUp',1);while(me.y>122&&s<20){adv(1/30);s+=1/30}K('ArrowUp',0);adv(.1);worst=Math.max(worst,s)}out.push('through a wall of three still dragons with one key: at worst '+worst.toFixed(1)+' s');
P.t=5;P.players.filter(p=>p!==me).forEach((p,i)=>lie(p,330,160+i*400,0,10));lie(me,240,195,6,4);let hit=0;const b0=P.game.bumped;P.game.bumped=function(Q,p,o){if(p===me)hit++;return b0.call(this,Q,p,o)};K('ArrowUp',1);adv(.12);tap('Space');adv(.55);K('ArrowUp',0);out.push('leap over a tail: bumps '+hit+', now at y '+me.y.toFixed(0));P.game.bumped=b0;
P.players.filter(p=>p!==me).forEach((p,i)=>lie(p,250,150,0,1));
// the same lantern twice
P.t=5;let n=0;const sh=P.game.show;P.game.show=function(Q,p,...a){if(p===me)n++;return sh.call(this,Q,p,...a)};lie(me,112,150,6,3);me.lock=0;K('ArrowUp',1);adv(5);K('ArrowUp',0);out.push('hold the key into a lantern for 5 s: answers given '+n);P.game.show=sh;
return out.join('\\n')`));
console.log(await ev(`const out=[];let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;let still=0,longest=0,last=[0,0],bad=0,miss=0,ks={};
// random keys: does holding a key always move the hero again soon?
P.players.forEach((p,i)=>{lie(p,120+i*80,170,0,8);p.lock=0});P.game.bot=(Q,p)=>{if(rnd()<.05)p.w=[rnd()*2-1,rnd()*2-1];const w=p.w||[1,0],d=Math.hypot(...w);p.ix=w[0]/d;p.iy=w[1]/d;if(rnd()<.02)Q.game.act(Q,p)};P.pops.forEach((c,i)=>{c.t=[32,79][i]});
let keys=[1,0],till=0;window.each=()=>{const mid=[252,165];if(P.t>till){till=P.t+.4+rnd()*1.6;keys=[Math.sign(mid[0]-me.x+(rnd()-.5)*500),Math.sign(mid[1]-me.y+(rnd()-.5)*200)];ks={ArrowLeft:keys[0]<0,ArrowRight:keys[0]>0,ArrowUp:keys[1]<0,ArrowDown:keys[1]>0};for(const c in ks)K(c,ks[c]);if(rnd()<.3)tap('Space');last=[me.x,me.y];still=0}
 for(const p of P.players){if(!Number.isFinite(p.x+p.y+p.z+p.tr[0])||p.len<1||p.len>10)bad++;const k=M.turnAt(P.t);if(p.q&&k>=0&&!P.hung[k].includes(p.q))miss++}
 if(Math.hypot(me.x-last[0],me.y-last[1])<3){const inX=ks.ArrowRight&&me.x<470||ks.ArrowLeft&&me.x>34,inY=ks.ArrowDown&&me.y<209||ks.ArrowUp&&me.y>118;if(inX||inY){still+=1/60;longest=Math.max(longest,still)}}else{last=[me.x,me.y];still=0}};window.slow=false;
P.t=1;adv(84);out.push('random keys for a round: longest time held in place '+longest.toFixed(2)+' s, broken moments '+bad+', right lantern missing '+miss+', parts on screen '+P.parts.length);window.each=null;for(const c in ks)K(c,0);
// what is asked, over many deals
out.push('asked this round: '+P.sets.map(s=>s.slice(0,3).map(q=>q.a+(q.solemn?' (quiet)':'')).join(', ')+' + '+s[3].a).join(' | '));
P.t=50;adv(.1);P.quiet=-9;P.parts.length=0;P.sparks.forEach(k=>k.t=0);P.folk.forEach(f=>f.hop=0);const q=P.sets[1].find(x=>x.solemn);lie(me,250,165,0,4);me.q=q;me.hint=false;me.decks[1].next();const before=me.score;P.game.take(P,me,P.hung[2].indexOf(q),2);out.push('grave fact '+q.a+': points +'+(me.score-before)+', sparks '+P.parts.length+', rockets '+P.sparks.filter(k=>k.t>0).length+', people hopping '+P.folk.filter(f=>f.hop>0).length+', new lantern on the tail '+(me.lit>>((me.len-3)*2)&3));
K('ArrowUp',1);adv(.2);P.leave(false);adv(1);out.push('quit in the middle: closed '+P.dead);return out.join('\\n')`));
await done();
