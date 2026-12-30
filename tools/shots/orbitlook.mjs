// node orbitlook.mjs : rules of Space Race, by hand-stepped time with real keys: flying past never answers, staying does, from every side; a wrong
// answer frame by frame; every text fits; a long pause; quitting in the middle.
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=26&k=thaw`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.P=__learn.party;var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;G.step(T,1000/60)}};window.K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.walk=(x,y,s)=>{const w=[[x<0,'ArrowLeft'],[x>0,'ArrowRight'],[y<0,'ArrowUp'],[y>0,'ArrowDown']];w.forEach(([q,c])=>q&&K(c,1));adv(s);w.forEach(([q,c])=>q&&K(c,0))};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};
while(P.pages)P.pages.key('Space');P.lobbyAt=0;P.go();adv(3.6);window.me=P.me;window.B0=P.game.bot;P.game.bot=()=>{};window.put=(x,y)=>Object.assign(me,{x,y,vx:0,vy:0,dock:0})`);
const snap = async n => fs.writeFileSync(`${DIR}ol_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
console.log(await ev(`const out=[],G2=P.game,S=[[84,183],[240,171],[396,183]];const wait=()=>{while(P.t<me.lock+.4)adv(.05)};
 // how it flies
 put(100,232);walk(1,0,1);const x0=me.x,v=Math.hypot(me.vx,me.vy);adv(1.2);out.push('full speed '+v.toFixed(0)+' a second, floats on for '+(me.x-x0).toFixed(0)+' dots after the key is let go');
 // passing by, also with a boost, is no answer
 wait();const q0=me.q;for(const y of [222,210]){put(20,y);walk(1,0,3.2);put(460,y);walk(-1,0,3.2)}put(20,225);K('ArrowRight',1);adv(.1);K('Space',1);K('Space',0);adv(1.5);K('ArrowRight',0);out.push('flew past all three five times: answers '+(me.q-q0)+', wrong '+me.wrong);
 // stopping beside one and doing nothing docks; so does pressing against it from any side
 const g=()=>me.plan[me.q].good;let a=me.q;wait();put(S[g()][0],S[g()][1]+44);adv(1);out.push('stopping at the ring: '+(me.q-a));
 for(const [dx,dy,n] of [[0,1,'below'],[-1,0,'left'],[1,0,'right'],[0,-1,'above']]){a=me.q;adv(3.4);wait();if(me.q!==a)out.push('RESTING ANSWERED');const [x,y]=S[g()];put(x+dx*52,y+dy*52);let s=0;K(dx<0?'ArrowRight':dx>0?'ArrowLeft':dy>0?'ArrowUp':'ArrowDown',1);while(me.q===a&&s<3){adv(.05);s+=.05}for(const c of ['ArrowRight','ArrowLeft','ArrowUp','ArrowDown']){K(c,0);adv(.02)}out.push('from '+n+': docked '+(me.q-a)+' wrong '+me.wrong+' after '+s.toFixed(2)+' s')}
 return out.join('\\n')`));
await ev(`put(150,232);adv(4);while(P.t<me.lock+.4)adv(.05);window.b=(me.plan[me.q].good+1)%3;put([84,240,396][b],[183,171,183][b]+44)`); for (const [n, s] of [['w1', 0.4], ['w2', 0.35], ['w3', 0.5]]) { await ev(`adv(${s})`); await snap(n); }
console.log(await ev(`adv(1.8);const out=['wrong: '+me.wrong+', the glow shows afterwards '+P.sats.some(s=>s.lit)],bad=[];
 for(const s of P.events){P.game.say(P,s.why,'#fff',1);const t=P.note.list[1];if(t.height>30||t.width>450||parseInt(t.style.fontSize)<14)bad.push(s.t+' '+t.style.fontSize);P.game.say(P,'It begins: '+s.why,'#fff',1);if(parseInt(t.style.fontSize)<13)bad.push('begins '+s.t);
  const n=P.sats[0].t;n.setText(s.t+(s.tag?' ('+s.tag.replace(' ','\u00a0')+')':''));P.fit(n,116,30,14);if(parseInt(n.style.fontSize)<14)bad.push('name '+s.t+' '+n.style.fontSize);
  for(const c of P.facts.chains)if(c.steps.includes(s)){P.said='';P.ask(c.title+'. What came after',s.t+'?','#fff',true);if(parseInt(P.plankB.style.fontSize)<16||parseInt(P.plankS.style.fontSize)<15)bad.push('question '+s.t+' '+P.plankS.style.fontSize)}
  P.said='';P.ask('','That was 1953. Next came: '+s.t);if(parseInt(P.plankB.style.fontSize)<13)bad.push('wrong '+s.t+' '+P.plankB.style.fontSize)}
 out.push('texts too small: '+bad.length+' '+bad.join(' | '));P.t=60;adv(.2);out.push('a long pause: still going '+(P.phase==='play'));return out.join('\\n')`));
console.log(await ev(`K('ArrowUp',1);adv(.2);P.leave(false);adv(2);return 'quit in the middle: closed '+P.dead`));
await done();
