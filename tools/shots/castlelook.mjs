// node castlelook.mjs tag [seconds,...] [card] : a perfect robot climbs, and pictures are taken on the way.
import fs from 'node:fs';
import { open, ev, sleep, done } from './play.mjs';
import { ROBOT } from './castlebot.mjs';
const DIR = process.env.SHOTS.replace(/\\/g, '/') + '/lf/', [tag = 'a', times = '1,4,9', card = ''] = process.argv.slice(2);
setTimeout(async () => { console.log('took too long'); await done(); }, 54000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=16&k=unify`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(ROBOT(process.env.SKILL || 'learn', 1));
const snap = async n => fs.writeFileSync(`${DIR}${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (card) { for (let i = 0; i < 4; i++) { await ev('adv(.3)'); await snap('page' + i); await ev(`P.pages&&P.pages.key('Space')`); } await ev('adv(.4)'); await snap('title'); }
await ev(`P.lobbyAt=0;P.go()`);
for (const s of times.split(',').map(Number)) { await ev(`adv(120,${s})`); await snap('t' + String(s).padStart(3, '0')); }
if (card) { await ev('adv(120)'); await ev(`for(let i=0;i<60;i++){T+=25;G.step(T,25)}`); await snap('zend'); }
await done();
