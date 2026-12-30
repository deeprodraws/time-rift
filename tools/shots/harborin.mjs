// node harborin.mjs [won|lost] : Last Ship to Nagasaki from inside chapter 16: the magistrate opens it, winning sets the flag, losing does not. PORT=8172
import { chapter, ev, shot, sleep, done } from './play.mjs';
setTimeout(async () => { console.log('took too long'); await done(); }, 85000); process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 700)); await done(); });
const how = process.argv[2] || 'won', pics = how === 'won'; await chapter('ch16-asian-transitions', 'nagasaki'); console.log('in the chapter');
const till = async (js, n = 60) => { for (let i = 0; i < n; i++) { if (await ev(`return !!(${js})`)) return true; await sleep(150); } console.log('never:', js); return false; };
await ev(`s.apply({set:['mag_met']});const n=s.npcs.find(n=>n.def.id==='magistrate');s.px=n.x;s.py=n.y+18;window.adv=n`); for (let i = 0; i < 30 && !(await ev('s.talk(adv);return !!s.dialog.active')); i++) await sleep(200);
await sleep(300); for (let i = 0; i < 40 && !(await ev(`return !!(window.__learn&&__learn.party)`)); i++) { await ev(`if(s.dialog.active){s.dialog.openedAt=0;s.dialog.advance()}`); await sleep(250); }
console.log('opens:', await ev(`window.P=__learn.party;return P.game.name`)); await till(`timeRift.textures.exists('harbor_mirror')`); await sleep(400);
let pages = 0; while (pages < 6 && await ev('return !!P.pages')) { if (pics) await shot('hin_2page' + pages); pages++; await ev(`P.pages.key('Space')`); await sleep(400); } console.log('story pages:', pages); await sleep(900); await ev('P.lobbyAt=0;P.askGo()'); await sleep(300); await ev('if(P.t<-0.2)P.t=-0.2'); // skip the countdown: a busy computer crawls through it
await till('P.t>0.3'); if (!(await ev('return !!P.gun'))) console.log('no cannon!'); await ev(`P.right=${how === 'won' ? 12 : 0};P.t+=130`); await till(`P.phase==='results'`, 100); console.log('won:', await ev('return P.won')); await ev('P.leave(P.won)');
await till('!window.__learn&&s.dialog.active', 40); await sleep(400);
console.log(how, '| harbor_played:', await ev(`return !!s.ok('harbor_played')`), '| talking:', await ev('return s.dialog.active'), '| panel closed:', await ev('return !s.overlay')); await done();
