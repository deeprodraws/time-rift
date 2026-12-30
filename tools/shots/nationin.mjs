// node nationin.mjs [led|coup] : Run the Country from inside chapter 28: the adviser opens it, winning sets the flag, losing does not.
import { chapter, ev, shot as snap, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 700)); await done(); });
await chapter('ch28-era-of-independence', 'megacity');
const fast = () => ev(`window.R0=window.R0||timeRift.scene.render;timeRift.scene.render=()=>{}`), shot = async n => { await ev(`timeRift.scene.render=R0`); await sleep(500); await snap(n); await fast(); };
await fast();
await ev(`s.apply({set:['c28_mc_met']});s.apply({add:{c28_city:3}});const n=s.npcs.find(n=>n.def.id==='economist');s.px=n.x;s.py=n.y+18;window.adv=n`); for(let i=0;i<30&&!(await ev('s.talk(adv);return !!s.dialog.active'));i++)await sleep(200); await sleep(300); 
const start = async () => { for (let i = 0; i < 40 && !(await ev(`return !!(window.__learn&&__learn.party)`)); i++) { await ev(`if(s.dialog.active){s.dialog.openedAt=0;s.dialog.advance()}`); await sleep(250); } return ev(`return !!(window.__learn&&__learn.party)&&__learn.party.game.name`); };
console.log('opens:', await start()); 
await sleep(500); await ev(`window.P=__learn.party;P.askGo()`); 
const till = async (js, n = 60) => { for (let i = 0; i < n; i++) { if (await ev(`return !!(${js})`)) return true; await sleep(150); } console.log('never:', js); return false; };
const end = async how => { await till('P.t>0'); await ev(`P.n.end='${how}';P.done='${how}';P.doneAt=P.clock||0;P.clock=P.clock||0;P.me.state=1;P.endYear=1966;P.closed=true`); await till(`P.phase==='results'`); };
const how = process.argv[2] || 'led';
await end(how); await ev(`P.leave(P.won)`); await till('!window.__learn&&s.dialog.active', 40); await sleep(500); await shot('in_after_' + how);
console.log(how, '| played flag:', await ev(`return !!s.ok('budget_played')`), '| talking:', await ev(`return s.dialog.active`), '| panel closed:', await ev(`return !s.overlay`)); await done();
