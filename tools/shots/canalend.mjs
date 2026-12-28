// Race to Sumer with two players: put both on the last terrace, let each open the right gate, see that both screens finish.
import { open, ev, shot, sleep, done } from './play.mjs';
const quit = setTimeout(async () => { console.log('took too long'); await done(); }, 58000);
await open('http://127.0.0.1:8172/tools/party.html?ch=1&k=canals&mp=2');
const F = i => `document.querySelectorAll('iframe')[${i}].contentWindow`, P = i => `${F(i)}.__learn.party`;
const until = async (js, n = 120) => { for (let i = 0; i < n; i++) { if (await ev(`try{return !!(${js})}catch(e){return false}`)) return; await sleep(150); } console.log('never:', js); };
await until(P(0)); await until(`${F(1)}.s&&${F(1)}.s.children.list.some(o=>o.list&&o.list.some(t=>/wants to play/.test(t.text||'')))`); await sleep(300);
await ev(`const w=${F(1)};w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'KeyY',key:'y',keyCode:89}))`); await until(P(1)); await sleep(900);
await ev(`${P(0)}.go()`); await until(`${P(0)}.t>0.5&&${P(1)}.t>0.5`);
const jump = i => ev(`const P=${P(i)},m=P.me;m.row=7;m.x=108;m.y=84+7*150+100;m.lx=m.x;P.game.shuffle(P,m);const k=m.opts.indexOf(P.steps[7].step);m.x=[108,243,378][k];P.game.act(P,m)`);
await jump(0); await sleep(3200); await shot('mpend_1'); console.log('first home:', await ev(`return JSON.stringify([0,1].map(i=>[${F(0)},${F(1)}][i].__learn.party.players.map(p=>p.state+':'+p.row+':'+p.score)))`), 'still playing:', await ev(`return ${P(0)}.phase+' '+${P(1)}.phase`));
await jump(1); await sleep(1500); await until(`${P(0)}.phase==='results'&&${P(1)}.phase==='results'`, 80); await sleep(900); await shot('mpend_2');
console.log('end:', await ev(`return JSON.stringify([${P(0)}.won,${P(1)}.won,${P(0)}.players.map(p=>p.score),${P(1)}.players.map(p=>p.score)])`));
clearTimeout(quit); await done();
