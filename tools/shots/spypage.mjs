// node spypage.mjs : Find the Spy in real time: the spy's note, and the history page at the end.
import { open, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 56000);
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/party.html?ch=18&k=spy`); for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await sleep(500); await ev(`window.P=__learn.party;for(let i=0;i<9&&P.phase==='lobby';i++)P.askGo();0`); for (let i = 0; i < 80 && !(await ev(`return !!P.st`)); i++) await sleep(150);
await ev(`P.t=5;const q=P.st.now.w.at(P.st.now.w.spy,6);P.me.x=q.x+34;P.me.y=q.y+14;0`); for (let i = 0; i < 80 && !(await ev(`return P.crowd.some(c=>c.note.visible)`)); i++) await sleep(60); await shot('sp_note'); await sleep(2600); await shot('sp_report');
await ev(`for(let k=1;k<13;k++)P.auto.push(['s',0,k%5,7.4+k*.01]);0`); for (let i = 0; i < 80 && !(await ev(`return !!P.page`)); i++) await sleep(150); await sleep(1500); await shot('sp_facts');
await done();
