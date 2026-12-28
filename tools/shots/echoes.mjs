// node echoes.mjs CH off|on|quests [area] : tests a chapter's echoes in the real game, CH like ch17-industrial-west (PORT, SHOTS as in play.mjs)
//   off     test mode off: wrong answer, try again, leaving, right answer, save and reload
//   on      test mode on: gold outline, any pick is right
//   quests  (chapter 17) plays the whole quest line once, with the echoes in place
import { chapter, ev, shot, key, click, done, sleep, cmd, hush, errs } from './play.mjs';
import fs from 'node:fs';
const CH = process.argv[2], n0 = CH.split('-')[0], mode = process.argv[3] || 'off';
const PLACES = process.argv[4] ? [process.argv[4]] : Object.keys(JSON.parse(fs.readFileSync(new URL(`../../data/echoes/${CH}.json`, import.meta.url))));
process.on('uncaughtException', async e => { console.log('CRASH ' + String(e.stack).slice(0, 300)); await done(); });
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log((ok ? 'ok    ' : 'FAIL  ') + what); };
const until = async (js, ms = 6000) => { for (let t = 0; t < ms; t += 60) { if (await ev(`return !!(${js})`)) return true; await sleep(60); } return false; };
const esc = async () => { for (const type of ['keyDown', 'keyUp']) await cmd('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); };
const go = async a => { await ev(`const ex=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to==='${a}');s.enterArea('${a}',null,ex&&ex.at)`); await sleep(300); await hush(); };
const stand = async (dy = 14) => { await ev(`const e=s.echoes[0];s.px=e.x;s.py=e.y+${dy}`); await sleep(150); };
// an echo that is a person speaks first, then asks
const asked = async shotName => { await until('s.quiz||s.dialog.active'); if (await ev('return s.dialog.active')) { await sleep(2400); if (shotName) await shot(shotName); await hush(); } return until('s.quiz'); };
const pickIt = async right => { await sleep(300); const i = await ev(`const q=s.quiz.q;return ${right}?q.answer:(q.answer+1)%4`); await key(String(i + 1)); };
const talkThrough = async () => { const said = []; for (let i = 0; i < 12 && await ev('return s.dialog.active'); i++) { const t = await ev(`return s.dialog.pages?JSON.stringify(s.dialog.pages[s.dialog.page??0]||''):''`); if (t && !said.includes(t)) said.push(t); await key(' '); await sleep(320); } return said; };

await chapter(CH, PLACES[0]);
await ev(`localStorage.setItem('timeRift.test','${mode === 'off' ? 0 : 1}')`);

if (mode === 'quests') {
  let last = '', same = 0;
  for (let n = 0; n < 400; n++) {
    if (await ev(`return s.state.flags.c17_sort_won`)) break;
    if (await ev(`return !!s.c17.game`)) { await ev(`s.c17.game.finish(true)`); await sleep(500); continue; }
    if (await ev('return s.dialog.active')) { await ev('s.dialog.openedAt=0;s.dialog.advance()'); await sleep(40); continue; }
    if (await ev('return s.busy()')) { await sleep(80); continue; }
    const st = await ev(`const F=JSON.stringify(s.state.flags),g=s.c17.goal;if(g&&g[0]&&g[0]!==s.state.area){const to=g[0],ex=Object.values(s.world.areas[s.state.area].exits).find(e=>e.to===to);if(!ex||!s.ok(ex.if))return 'locked '+to;s.enterArea(to,null,ex.at);return F}
      const m=await import('./src/chapters/ch17/mod.js'),t=m.goalTarget(s);if(t){s.px=t.x;s.py=t.y+10}return F`);
    if (st.startsWith('locked')) { check(false, st); break; }
    same = st === last ? same + 1 : 0; last = st; if (same > 25) { check(false, 'stuck at ' + await ev('return s.goalText')); break; }
    await sleep(120); await key(' '); await sleep(120);
  }
  check(await ev(`return s.state.flags.c17_sort_won`), 'all six quests finished, shards ' + await ev('return s.state.shards'));
} else for (const a of PLACES) {
  await go(a);
  // a walk from the way in to the echo, through the game's own collision test
  check(await ev(`const e=s.echoes[0],q=[[Math.round(s.px),Math.round(s.py)]],seen=new Set(),n=s.npcs;s.npcs=[];let hit=false;while(q.length&&!hit){const [x,y]=q.pop(),k=x+','+y;if(seen.has(k))continue;seen.add(k);if(Math.hypot(x-e.x,y-e.y)<14){hit=true;break}for(const [dx,dy] of [[4,0],[-4,0],[0,4],[0,-4]])if(s.free(x+dx,y+dy))q.push([x+dx,y+dy])}s.npcs=n;return hit`), a + ': can be reached on foot');
  await ev(`const e=s.echoes[0];s.px=e.x;s.py=e.y+60`); await sleep(200);
  check(!(await ev('return s.echoHint.visible||!!s.quiz')), a + ': quiet from a distance');
  await stand(); await sleep(1200);
  check(await ev('return s.echoHint.visible&&!s.quiz'), a + ': hint shows, does not start by itself');
  await shot(`${n0}_${mode}_${a}_1hint`);
  const c0 = await ev('return s.state.charge');
  if (mode === 'off') {
    await key('e'); check(await asked(`${n0}_${mode}_${a}_1lead`), a + ': E opens the question');
    await sleep(300); await shot(`${n0}_${mode}_${a}_2ask`);
    const p1 = await ev('return s.quiz.q.prompt');
    await esc(); await sleep(150);
    check(await ev('return !s.quiz&&!s.overlay&&!s.busy()&&s.echoes.length===1'), a + ': Esc leaves, no journal opens');
    const x0 = await ev('return s.py'); await key('s', 300); check(await ev('return s.py') > x0, a + ': can walk away');
    const sizes = []; const seen = [p1];
    const many = await ev("return s.echoes[0].def.questions.length"); for (let t = 0; t < many; t++) {   // every question once, each answered wrong
      await stand(); await key(t % 2 ? ' ' : 'e'); await asked();
      const q = await ev('const q=s.quiz.q;return {p:q.prompt,o:q.options,a:q.options[q.answer]}');
      if (t) { check(!seen.includes(q.p), a + ': a different question: ' + q.p); seen.push(q.p); } else check(q.p === p1, a + ': same question after leaving: ' + q.p);
      sizes.push(await ev('return parseInt(s.quiz.labels[0].style.fontSize)')); check(new Set(q.o).size === 4 && q.o.every(o => o && !/undefined/.test(o)), '   ' + q.o.map(o => (o === q.a ? '*' : '') + o).join(' | '));
      await pickIt(false); if (!t) { await sleep(300); await shot(`${n0}_${mode}_${a}_3wrong`); }
      check(await until('s.dialog.active'), a + ': explains');
      if (!t) { await sleep(2600); await key(' '); await sleep(2600); await shot(`${n0}_${mode}_${a}_4why`); }
      await hush(); await sleep(250);
    }
    check(Math.min(...sizes) >= 14, a + ': answers easy to read, sizes ' + sizes);
    check(await ev('return s.state.charge') === c0 && await ev('return !s.state.taken[s.echoes[0].eid]'), a + ': wrong answers cost nothing');
    await ev('s.save();s.scene.restart({...s.cfg,resume:null,fresh:false})'); await sleep(1500); await ev(`window.s=timeRift.scene.getScenes(true).find(q=>q.state&&q.layer&&q.dialog);if(s.overlay)s.closeOverlay()`); await hush();
    check(await ev(`return s.state.area==='${a}'&&s.echoes.length===1`), a + ': unsolved echo still there after a reload');
    await stand();
  }
  await key('e'); check(await asked(), a + ': opens');
  if (mode === 'on') { check(await ev('return s.quiz.rows.every((r,i)=>(r.strokeColor===0xffd75e)===(i===s.quiz.q.answer))'), a + ': gold outline on the right answer only'); await sleep(300); await shot(`${n0}_${mode}_${a}_2ask`); }
  await pickIt(mode === 'off');   // test mode: a wrong pick must count
  check(await until('s.dialog.active'), a + ': the ghost speaks');
  await sleep(2600); await shot(`${n0}_${mode}_${a}_5ghost`);
  await hush(); await sleep(400); await shot(`${n0}_${mode}_${a}_6combo`);
  check(await ev('return s.state.charge') === c0 + 12, a + ': combo +12, now ' + await ev('return s.state.charge'));
  await sleep(2300); check(await ev('return !s.echoes[0].ghost'), a + ': the ghost has gone');
  await stand(); await key('e'); await sleep(200); check(!(await ev('return !!s.quiz')), a + ': stays solved');
  await ev('s.save();s.scene.restart({...s.cfg,resume:null,fresh:false})'); await sleep(1500); await ev(`window.s=timeRift.scene.getScenes(true).find(q=>q.state&&q.layer&&q.dialog);if(s.overlay)s.closeOverlay()`); await hush();
  check(await ev(`return s.state.area==='${a}'&&s.echoes.length===0&&s.state.charge===${c0 + 12}`), a + ': solved and combo kept after a reload');
}
console.log(bad ? bad + ' FAILED' : 'all passed');
await done();
