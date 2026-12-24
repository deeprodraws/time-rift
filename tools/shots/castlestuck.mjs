// node castlestuck.mjs : somebody mashes random keys (and glow is followed only now and then) for many rounds. Nobody may
// leave the castle, stand above an unanswered floor, or be unable to climb on. Also checks every set of three banners.
import { open, ev, sleep, done } from './play.mjs';
import { ROBOT } from './castlebot.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 54000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=16&k=unify`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(ROBOT('learn', 0));
console.log(await ev(`const M=await import('/src/minigames/party/castle.js'),c=P.facts.chains,A=c.find(s=>s.title==='Japan is united'),B=c.find(s=>s.title==='Japan closes its doors'),Y=s=>+/\\d{4}/.exec(s.why)[0];let bad=0,n=0;for(const [a,b] of [[A,B],[B,A]])for(let k=1;k<5;k++)for(let i=0;i<400;i++){const S=M.choices(a,k,b,Math.random);n++;const r=a.steps[k];if(S.length!==3||new Set(S).size!==3||S.filter(s=>s===r).length!==1)bad++;for(const s of S)if(s!==r&&(a.steps.indexOf(s)>=0?a.steps.indexOf(s)<k:Y(s)>=Y(a.steps[k-1])&&Y(s)<=Y(r)))bad++}return 'banner sets checked '+n+', unfair '+bad`));
await ev(`const real=window.think;let mode=0,till=0,w=[0,0];window.bad=[];window.maxGap=0;window.mash=()=>{const p=P.me;if(P.dead||P.phase!=='play'||P.t<0)return;
 if(P.t<till-6)till=0;if(P.t>till){mode=Math.random()<.45?1:0;till=P.t+1+Math.random()*2.5;w=[Math.floor(Math.random()*3)-1,Math.random()<.7]}
 if(mode){K2('ArrowLeft',w[0]<0);K2('ArrowRight',w[0]>0);if(w[1]&&Math.random()<.12){K2('Space',1);K2('Space',0)}}else real();
 for(const q of P.players){if(!(q.x>=0&&q.x<=480&&q.y<=1885&&q.y>=140)||q.lv>q.q||isNaN(q.vx))bad.push([q.name,q.x|0,q.y|0,q.lv,q.q]);if(!q.on&&q.vy>-290){q.airT=(q.airT||0)+1/60;if(q.airT>1.6)bad.push(['long in the air',q.name,q.x|0,q.y|0])}else q.airT=0}};
 window.K2=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true}));window.think=()=>mash()`);
const out = [];
for (let r = 0; r < 8; r++) { if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`); await ev(`P.pages=null;P.lobbyAt=0;P.go();resetRobot();adv(120)`); out.push(await ev(`return P.players.map(p=>p.q).join('/')`)); }
console.log('floors after mashing', out.join('  '), '| broken moments', await ev(`return bad.length+' '+JSON.stringify(bad.slice(0,6))`));
await done();
