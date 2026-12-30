// node cityin.mjs [won|lost] : Save the City from inside chapter 26: the mapmaker opens it, winning sets the flag, losing does not.
import { chapter, ev, shot as snap, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 700)); await done(); });
await chapter('ch26-cold-war-west-east', 'berlin');
const fast = () => ev(`window.R0=window.R0||timeRift.scene.render;timeRift.scene.render=()=>{}`), shot = async n => { await ev(`timeRift.scene.render=R0`); await sleep(500); await snap(n); await fast(); };
await fast();
await ev(`s.apply({set:['c26_ber_met']});s.apply({add:{c26_ber:3}});const n=s.npcs.find(n=>n.def.id==='mapper');s.px=n.x;s.py=n.y+18;window.adv=n`); for(let i=0;i<30&&!(await ev('s.talk(adv);return !!s.dialog.active'));i++)await sleep(200); await sleep(300); 
const start = async () => { for (let i = 0; i < 40 && !(await ev(`return !!(window.__learn&&__learn.party)`)); i++) { await ev(`if(s.dialog.active){s.dialog.openedAt=0;s.dialog.advance()}`); await sleep(250); } return ev(`return !!(window.__learn&&__learn.party)&&__learn.party.game.name`); };
console.log('opens:', await start()); 
await sleep(500); await ev(`window.P=__learn.party;P.askGo()`); 
const till = async (js, n = 60) => { for (let i = 0; i < n; i++) { if (await ev(`return !!(${js})`)) return true; await sleep(150); } console.log('never:', js); return false; };
const end = async how => { await till('P.t>0'); await ev(`P.game.event(P,P.me,'end','${how==='won'?'':'coal'}');P.skip=true`); console.log(await ev(`return JSON.stringify({done:P.done,phase:P.phase})`)); await till(`P.phase==='results'`); };
const how = process.argv[2] || 'won';
await end(how); await ev(`P.leave(P.won)`); await till('!window.__learn&&s.dialog.active', 40); await sleep(500); await shot('in_after_' + how);
console.log(how, '| played flag:', await ev(`return !!s.ok('bloc_played')`), '| talking:', await ev(`return s.dialog.active`), '| panel closed:', await ev(`return !s.overlay`)); await done();
