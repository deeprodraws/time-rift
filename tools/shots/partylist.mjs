// which chapter quizzes are arcade games right now, and does an ordinary one still open as cards?
import { open, ev, sleep, done } from './play.mjs';
const quit = setTimeout(done, 45000);
await open('http://127.0.0.1:8172/tools/party.html');
for (let i = 0; i < 60 && !(await ev(`return document.querySelectorAll('#list .r').length`)); i++) await sleep(200);
await sleep(2500); console.log('menu:', await ev(`return [...document.querySelectorAll('#list .r')].map(r=>r.innerText.replace(/\\n/g,' ')).join(' | ')`));
await open('http://127.0.0.1:8172/tools/party.html?ch=21&k=who');
for (let i = 0; i < 100 && !(await ev('return !!window.__learn')); i++) await sleep(150);
console.log('ch21 who:', await ev(`return window.__learn?(__learn.party?'arcade':'cards'):'not open'`));
clearTimeout(quit); await done();
