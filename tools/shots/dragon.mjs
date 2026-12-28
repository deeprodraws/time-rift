// node dragon.mjs [guess|learn|0..1] [rounds] [shot times, e.g. 2,8,15] [tag] : a robot plays Lantern Dragons (see dragonbot.mjs)
import fs from 'node:fs';
import { ev, done } from './play.mjs';
import { start } from './dragonbot.mjs';
const DIR = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/';
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 900)); await done(); });
const [skill = 'learn', rounds = '3', times = '', tag = 'a'] = process.argv.slice(2), at = times ? times.split(',').map(Number) : [];
await start(skill);
const snap = async n => fs.writeFileSync(`${DIR}dr_${tag}_${n}.png`, Buffer.from((await ev(`return grab()`)).split(',')[1], 'base64'));
if (at.length) for (let i = 0; i < 4; i++) { await ev('adv(.4)'); await snap('page' + i); await ev(`tap('Space')`); }
else await ev(`for(let i=0;i<4;i++){adv(.1);tap('Space')}`);
if (at.length) { await ev('adv(.4)'); await snap('card'); }
const all = []; let won = 0; const places = [0, 0, 0, 0], tell = () => console.log(skill, 'passed', won, 'of', all.length, 'places', places.join('/'), '\n ' + all.join('\n '));
const late = setTimeout(async () => { console.log('out of time, the rounds so far:'); tell(); await done(); }, 50000 - performance.now());
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`);
  await ev(`P.lobbyAt=0;const a=performance.now();P.go();window.buildMs=Math.round(performance.now()-a);resetRobot()`);
  if (!r) for (const s of at) { await ev(`adv(120,${s})`); await snap(String(s).padStart(4, '0')); }
  await ev(`adv(120)`);
  if (at.length && !r) { await ev(`for(let i=0;i<60;i++){T+=25;GG.step(T,25)}`); await snap('end'); }
  const o = await ev(`const p=P.me,s=P.__s;return {won:P.won,place:P.players.filter(q=>q.score>p.score).length,s:'build '+buildMs+'ms '+P.won+' me '+p.right+'-'+p.wrong+' asked '+s.ask+' glowing '+s.hints+' leaps '+s.leaps+' bumps '+s.bumps+' longest '+s.most+' outside '+s.bad+' no right lantern '+s.missing+' | '+P.players.map(q=>q.score+' ('+q.right+'-'+q.wrong+')').join('  ')}`);
  all.push(o.s); won += o.won ? 1 : 0; places[o.place]++;
}
clearTimeout(late); tell();
await done();
