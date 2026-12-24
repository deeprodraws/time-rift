// Race to Sumer: how often a rival on the same mound shoves you, and how often the flood then gets you
import { open, ev, sleep, done } from './play.mjs';
const quit = setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
await open('http://127.0.0.1:8172/tools/party.html?ch=1&k=canals');
for (let i = 0; i < 200 && !(await ev('return !!(window.__learn&&window.__learn.party)')); i++) await sleep(150);
console.log(await ev(`const P=__learn.party;P.lobbyAt=0;P.go();P.S.events.off('update',P.up);for(let i=0;i<140;i++)P.frame(.025);
const m=P.me,o=P.players[1];let shoved=0,wet=0;const N=60;for(let n=0;n<N;n++){const f=P.floods[0];P.t=f.t-1.8;f.told=true;for(const p of P.players){p.stun=p.kx=p.ky=p.vx=p.vy=p.cool=p.dash=p.wetAt=p.safe=0;p.state=0;p.z=0;p.row=0;p.x=420;p.y=180;p.fl=null;p.pushed=null}
m.x=184;m.y=156;o.x=150;o.y=176;const r=Math.random;let s=0,w=0;for(let i=0;i<120;i++){o.fl=f.t;o.wise=true;P.frame(.025);if(m.stun>1)w=1;else if(m.stun>0)s=1}shoved+=s;wet+=w}
return N+' floods sharing a mound: shoved '+shoved+', then washed away '+wet`));
clearTimeout(quit); await done();
