// node castleup.mjs : does the up arrow jump as well as SPACE, and does W?
import { open, ev, sleep, done } from './play.mjs';
import { ROBOT } from './castlebot.mjs';
await open(`http://127.0.0.1:8172/tools/party.html?ch=16&k=unify`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(ROBOT('learn', 0) + `window.idle=true;P.pages=null;P.lobbyAt=0;P.go();adv(9,.2)`);
for (const k of ['ArrowUp', 'KeyW', 'Space']) console.log(k, 'jumps', await ev(`P.me.x=60;const y0=P.me.y;let top=y0;const D=d=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:'${k}',key:'${k}',bubbles:true}));D(1);for(let i=0;i<50;i++){adv(1/60);top=Math.min(top,P.me.y)}D(0);adv(.6);return Math.round(y0-top)`), 'high');
await done();
