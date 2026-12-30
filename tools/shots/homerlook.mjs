// [FOUR=1] node homerlook.mjs : pictures of the swing, the icons, the moving signs, and the rules of Home Run Night by hand-stepped time with real keys.
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=29&k=rim`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.P=__learn.party;var G=window.G=timeRift;G.loop.sleep();window.R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;G.step(T,1000/60)}};window.tap=c=>{for(const d of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(d,{code:c,key:c,bubbles:true}))};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};
if(${+process.env.FOUR || 0})P.game.rivals=3;while(P.pages)P.pages.key('Space');P.lobbyAt=0;P.go();adv(3.6);window.me=P.me;window.until=(f,n=900)=>{let i=0;while(!f()&&i++<n)adv(1/60);return i<n}`);
const save = async (n, js) => fs.writeFileSync(`${process.env.SHOTS}/lf/look_${n}.png`, Buffer.from((await ev(js)).split(',')[1], 'base64')), snap = n => save(n, 'return grab()');
if (process.env.FOUR) { await ev('adv(1.5)'); await snap('four'); await done(); }
await save('icons', `const A=await import('/src/minigames/party/homer-art.js'),c=document.createElement('canvas');c.width=960;c.height=540;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#456';g.fillRect(0,0,960,540);P.facts.items.forEach((q,i)=>g.drawImage(P.S.textures.get(A.iconTex(P.S,q.t)).getSourceImage(),10+i%6*150,8+Math.floor(i/6)*128,130,121));[0,1,2].forEach(i=>g.drawImage(P.S.textures.get('hr_sign'+i).getSourceImage(),0,0,36,35,10+i*150,400,130,126));return c.toDataURL()`);
await ev(`until(()=>me.ball.st==='pitch');tap('ArrowRight');until(()=>me.ball.t>.7)`); await snap('1pitch'); await ev(`until(()=>me.ball.t>1.09);tap('Space');adv(.05)`); await snap('2crack'); await ev('adv(.07)'); await snap('3swing'); await ev('adv(.1)'); await snap('4through'); await ev('adv(.45)'); await snap('5high'); await ev(`until(()=>me.ball.st==='sit');adv(.35)`); await snap('6land');
console.log(await ev(`const o=[];until(()=>me.q&&me.ball.st==='pitch');tap('ArrowUp');until(()=>me.ball.t>1.1+.2);const n=me.right+me.wrong+me.ok;tap('Space');o.push('late hit is '+me.ball.st+' sharp '+me.ball.sharp);until(()=>!me.q);
 until(()=>me.ball.st==='pitch');const s0=me.score,w0=me.wrong,q0=me.q;tap('Space');o.push('swing far too early: '+me.ball.st);until(()=>me.ball.st==='none');until(()=>me.ball.st==='pitch');o.push('ball let go: same question '+(me.q===q0)+' points lost '+(s0-me.score)+' wrong '+(me.wrong-w0));
 tap('Space');adv(.36);until(()=>me.ball.t>1.1);tap('Space');o.push('second try on the same ball: '+me.ball.st);return o.join('\\n')`));
await ev(`until(()=>P.t>45.9,3000)`); await snap('7signs'); await ev(`until(()=>P.t>46.3)`); await snap('8signs');
console.log(await ev(`until(()=>P.t>48);until(()=>me.ball.st==='pitch');const i=[0,1,2].find(i=>P.order[i]!==me.q.b);tap(['ArrowLeft','ArrowUp','ArrowRight'][i]);until(()=>me.ball.t>1.1);tap('Space');until(()=>me.ball.st==='sit');adv(.4);return 'wrong stand '+P.said`)); await snap('9wrong');
await ev(`until(()=>P.t>66,3000);until(()=>me.ball.gold&&me.ball.st==='pitch',2000);until(()=>me.ball.t>.6)`); await snap('gold');
console.log(await ev(`P.leave(false);adv(1);return 'quit in the middle: closed '+P.dead`)); await done();
