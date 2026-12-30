// node marchin.mjs [won|lost] : The Long March from inside chapter 23: the old marcher opens it, winning sets the flag, losing does not.
import { chapter, ev, shot as snap, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 700)); await done(); });
await chapter('ch23-between-the-wars', 'china');
const fast = () => ev(`window.R0=window.R0||timeRift.scene.render;timeRift.scene.render=()=>{}`), shot = async n => { await ev(`timeRift.scene.render=R0`); await sleep(500); await snap(n); await fast(); };
await fast(); console.log('in the chapter');
await ev(`s.apply({set:['c23_cn_met']});s.apply({add:{c23_cn:3}});const n=s.npcs.find(n=>n.def.id==='veteran');s.px=n.x;s.py=n.y+18;window.adv=n`); for(let i=0;i<30&&!(await ev('s.talk(adv);return !!s.dialog.active'));i++)await sleep(200); await sleep(300); 
const start = async () => { for (let i = 0; i < 40 && !(await ev(`return !!(window.__learn&&__learn.party)`)); i++) { await ev(`if(s.dialog.active){s.dialog.openedAt=0;s.dialog.advance()}`); await sleep(250); } return ev(`return !!(window.__learn&&__learn.party)&&__learn.party.game.name`); };
const tune = () => ev(`const {music}=await import('/src/core/music.js');const q=music.state();return q.wanted+' '+q.file`);
await ev(`(await import('/src/core/music.js')).music.unlock()`); console.log('music before:', await tune()); console.log('opens:', await start()); console.log('music in the game:', await tune()); 
await sleep(500); await ev(`window.P=__learn.party;P.askGo()`); 
const till = async (js, n = 60) => { for (let i = 0; i < n; i++) { if (await ev(`return !!(${js})`)) return true; await sleep(150); } console.log('never:', js); return false; };
const end = async how => { await till('P.t>0'); await ev(`P.me.caught=${how==='won'?0:9};P.me.right=4;P.me.fork=5;P.me.F=P.me.x-160;P.me.x=8215;P.me.y=200;P.t+=60`); console.log(await ev(`return JSON.stringify({done:P.done,phase:P.phase})`)); await till(`P.phase==='results'`,100); };
const how = process.argv[2] || 'won';
await end(how); await ev(`P.leave(P.won)`); await till('!window.__learn&&s.dialog.active', 40); await sleep(500); await shot('in_after_' + how);
console.log('music after:', await tune()); console.log(how, '| played flag:', await ev(`return !!s.ok('march_played')`), '| talking:', await ev(`return s.dialog.active`), '| panel closed:', await ev(`return !s.overlay`)); await done();
