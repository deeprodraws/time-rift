// node elephantsati.mjs : sati and Ram Mohan Roy are asked in every round, quietly, and their page and boards look right
import { open, ev, sleep, shot, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 54000);
await open('http://127.0.0.1:8172/tools/party.html?ch=18&k=reform');
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(`window.P=__learn.party;for(let i=0;i<4;i++)P.pages.key('Space')`); await sleep(400); await shot('sati_page');
await ev(`P.pages.key('Space');P.go()`); await sleep(4200);
console.log('second half', await ev(`return P.sets[1].map(q=>q.a).join(', ')`));
await ev(`P.t=52;`); await sleep(5200);
await ev(`P.me.q=P.sets[1].find(q=>q.solemn&&q.a==='Sati');P.me.hint=true;P.me.lock=0`); await sleep(500); await shot('sati_ask');
console.log('parts', await ev(`const g=P.sets[1].indexOf(P.me.q);P.parts.length=0;const d=P.me.decks[1];d.next();P.game.through(P,P.me,g);return P.parts.length+' folk hop '+P.folk.filter(f=>f.hop>0).length+' pts '+P.me.score`)); await sleep(350); await shot('sati_yes');
await done();
