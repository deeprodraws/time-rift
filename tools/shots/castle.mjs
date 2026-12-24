// node castle.mjs kind [rounds] : a robot (see castlebot.mjs) plays Castle Climb round after round, counting passes and places.
import { open, ev, sleep, done } from './play.mjs';
import { ROBOT } from './castlebot.mjs';
const [kind = 'learn', rounds = '6', slow = '1'] = process.argv.slice(2);
let out = []; const say = () => console.log(kind, 'passed', out.filter(o => o.won).length + '/' + out.length, 'places', out.map(o => o.place).join(''), 'right', out.map(o => o.r).join(' '), 'floor', out.map(o => o.q).join(' '), 'top at', out.map(o => o.done).join(' '), '| scores', out.slice(0, 4).map(o => o.sc).join('  '), '| rivals right', out.slice(0, 4).map(o => o.br).join('  '), '| build', out[0] && out[0].b);
setTimeout(async () => { say(); await done(); }, 52000);
process.on('unhandledRejection', async e => { console.log('failed:', String(e).slice(0, 600)); await done(); });
await open(`http://127.0.0.1:8172/tools/party.html?ch=16&k=unify`);
for (let i = 0; i < 200 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
await ev(ROBOT(kind, +slow));
for (let r = 0; r < +rounds; r++) {
  if (r) await ev(`P.resAt=0;P.again();window.P=__learn.party;adv(.1)`);
  await ev(`P.pages=null;P.lobbyAt=0;const a=performance.now();P.go();window.bms=Math.round(performance.now()-a);resetRobot()`);
  await ev(`adv(120)`);
  out.push(await ev(`const p=P.me,o=[...P.players].sort((a,b)=>b.score-a.score);return {won:P.won,place:o.indexOf(p)+1,r:p.right+'-'+p.wrong,q:p.q,done:p.done,sc:P.players.map(q=>q.score).join('/'),br:P.players.map(q=>q.right+'@'+q.q).join('/'),b:window.bms}`));
}
say(); await done();
