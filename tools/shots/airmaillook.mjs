// node airmaillook.mjs [name] : Air Mail close looks. One picture over each land, one over the sea, evening, right, wrong, geese, story pages.
import fs from 'node:fs';
import { open, ev, sleep, done, errs } from './play.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/', [set = 'all', tag = 'look'] = process.argv.slice(2);
setTimeout(async () => { console.log('took too long', errs.slice(0, 3)); await done(); }, 54000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 700), errs.slice(0, 3)); await done(); });
await open('http://127.0.0.1:8172/tools/party.html?ch=17&k=lanes' + (process.argv[4] ? '&cls=' + process.argv[4] : ''));
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
await ev(`window.P=__learn.party;var G=window.G=timeRift;G.loop.sleep();const R0=G.scene.render;G.scene.render=()=>{};window.T=performance.now();const D0=Date.now()-T;Date.now=()=>Math.round(D0+T);
window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;G.step(T,1000/60)}};window.key=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.tap=c=>{key(c,1);key(c,0)};
window.grab=()=>{G.scene.render=R0;T+=1;G.step(T,1);G.scene.render=()=>{};return G.canvas.toDataURL('image/png')};
window.at=(land,u,y=112)=>{P.me.wx=land*480+u;P.me.y=y;P.cam=P.me.wx+20;P.me.vx=34;P.me.face=P.me.turn=1};`);
const snap = async n => fs.writeFileSync(`${DIR}${tag}_${n}.png`, Buffer.from((await ev('return grab()')).split(',')[1], 'base64'));
if (set === 'all' || set === 'pages') { for (let i = 0; i < 4; i++) { await ev('adv(.4)'); await snap('p' + i); await ev(`tap('Space')`); } await ev('adv(.3)'); await snap('p9'); }
await ev(`const a=performance.now();P.lobbyAt=0;P.pages=null;P.go();window.built=performance.now()-a;adv(3.6);P.flocks=[]`); console.log('build ms', await ev('return Math.round(built)'));
if (set === 'all' || set === 'lands') for (let i = 0; i < 4; i++) { await ev(`P.t=${3 + i * 6};at(${i},-30,${[112, 96, 130, 108][i]});adv(.3)`); await snap('land' + i); await ev(`at(${i},215);adv(.2)`); await snap('sea' + i); }
if (set === 'all' || set === 'play') {
  await ev(`P.t=20;P.me.wx=0;while(P.mode!=='fly')adv(.1);const l=P.mail.item.land;at(l,0);adv(.05);tap('Space');adv(.45)`); await snap('fall'); await ev('adv(.75)'); await snap('right');
  await ev(`while(P.mode!=='fly')adv(.1);at((P.mail.item.land+1)%4,60);tap('Space');adv(1.4)`); await snap('wrong');
  await ev(`while(P.mode!=='fly')adv(.1);P.flocks=[{t:P.t}];adv(1.5)`); await snap('warn'); await ev('adv(2.9)'); await snap('geese');
  await ev(`P.t=62;at(1,-20);adv(.3)`); await snap('late'); await ev(`P.t=84;at(0,20);adv(.3)`); await snap('dusk'); await ev(`P.t=84;at(2,-30);adv(.3)`); await snap('dusk2');
}
if (set === 'end') {
  // the last screen, quitting with a sack in the air, and a sack dropped in the sea
  await ev(`at(0,240);while(P.mode!=='fly')adv(.1);at(0,240);tap('Space');adv(1.3)`); await snap('sea'); console.log('after a splash:', await ev('return P.mode+" wrong "+P.wrong+" same letter "+P.seen'));
  await ev(`P.me.pts=9;P.run=5;while(P.mode!=='fly')adv(.1);at(P.mail.item.land,3);tap('Space');adv(1.4)`); await snap('gold'); await ev(`P.t=94.5;adv(4)`); await snap('end'); console.log('won', await ev('return P.won'));
  await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1);P.lobbyAt=0;P.go();adv(5);at(1,0);tap('Space');adv(.3);P.leave(false);adv(3)`); console.log('quit in the air: closed', await ev('return P.dead'));
}
await done();
