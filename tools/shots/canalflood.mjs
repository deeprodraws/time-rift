// Race to Sumer: a flood against people standing on and round a mound, with a rival shoving; and pictures of the flood and the words.
import fs from 'node:fs';
import { open, ev, sleep, done, shot } from './play.mjs';
const quit = setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
await open('http://127.0.0.1:8172/tools/party.html?ch=1&k=canals');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`const P=window.P=__learn.party;P.lobbyAt=0;P.go();P.S.events.off('update',P.up);P.game.bot=()=>{};window.clean=()=>{P.S.tweens.killAll();P.fx.removeAll(true);P.parts=[]};window.adv=s=>{for(let i=0;i<s*40;i++){P.S.tweens.update&&0;P.frame(.025)}};adv(3.5);window.H=(dx,h,shove)=>{const m=P.me,f=P.floods[0];P.t=f.t-.5;f.told=true;m.wetAt=0;m.safe=0;m.stun=0;m.kx=m.ky=m.vx=m.vy=0;m.x=175+dx;m.y=84+76+h;let hit=0,x0=m.x;for(let i=0;i<70;i++){if(shove&&i%25===0){const o=P.players[1];o.x=m.x-14;o.y=m.y;o.dir=0;o.cool=0;o.stun=0;o.wetAt=1e9;P.shove(o)}P.frame(.025);if(m.stun>0)hit=Math.max(hit,m.stun)}return hit?'HIT '+hit.toFixed(2):'dry'}`);
console.log(await ev(`const o=[];for(const [n,dx,h] of [['middle',0,0],['left edge',-36,0],['right edge',36,0],['back edge',0,-12],['steps',0,22],['corner',38,20],['off, below',0,32],['off, side',-60,0]])o.push(n+': '+H(dx,h,false)+' / shoved: '+H(dx,h,true));return o.join('\\n')`));
await ev(`clean();P.floods.forEach(f=>f.told=false);const m=P.me;m.stun=0;m.wetAt=0;m.x=205;m.y=84+100;P.camY=20;P.t=P.floods[0].t-1.95;P.players[1].x=330;P.players[1].y=164;P.players[2].x=250;P.players[2].y=178;P.hold=0;adv(.7)`);await sleep(350); await shot('fl_1');
await ev(`P.me.x=175;P.me.y=160;adv(1.4)`); await shot('fl_2');
await ev(`P.me.x=243;P.me.y=190;P.t+=2;P.hold=0;adv(.4)`); await shot('fl_3');
clearTimeout(quit); await done();
