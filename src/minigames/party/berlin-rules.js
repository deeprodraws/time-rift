// Jump to Freedom: the rules, with no pictures, so tools/shots/berlinsim.mjs can play it thousands of times.
// A house on the border, Berlin 1961. People lean out of windows while bricks climb up in front of them. Stand under a window with the net and
// they jump; pull the net tight just as they land or they bounce, which costs time. Guards lean out too: stand under one and his whistle scares everybody else back inside.
// Later the guards take their caps off, and only what they shout gives them away. Nobody is ever hurt: a window that closes keeps its people inside.
// History: Stearns, World Civilizations, chapter 26 (the Berlin Wall). The jumps, the net and the exact words are not in the book.
export const WX = [33, 101, 170, 238, 307], SY = [162, 122, 81], NET = 226, TIME = 84, LAST = 62, FREE = 74, MINX = 40, MAXX = 318, RUN = 205, FALL = [0.68, 0.84, 1], TIGHT = 0.2, COOL = 1.05;
export const YES = ['Our shops are empty!', 'There is nothing to buy!', 'They control everything!', 'They watch us!', 'They are closing the border!', 'I want to be free!'];
export const NO = [['Our shops are full!', 'The shops in East Berlin had little to buy. That is one reason why people left'], ['Nobody wants to leave!', 'So many people left East Berlin that the wall was built to stop them'], ['The border stays open!', 'In 1961 the border was closed with a wall'], ['Say what you like here!', 'The Soviets and the East German rulers kept tight control']];
export const NEWS = [[0, 'Berlin, 1961: the border is closing', 'People want to get to the West'], [22, 'The bricks climb faster', 'Families are jumping now'], [42, 'Night: the guards hide their caps', 'Listen to what they shout!'], [LAST, 'The last open window!', 'A whole family. Stay under them!'], [FREE, '1989: the Berlin Wall comes down!', 'In 1990 Germany is one country again']];
export const newsAt = t => { let k = 0; NEWS.forEach((n, i) => { if (t >= n[0]) k = i; }); return k; };

export function newRun(rnd) { return { rnd, t: 0, x: 180, vx: 0, saved: 0, bounced: 0, lost: 0, fooled: 0, stun: 0, tight: 0, cool: 0, open: [], air: null, bricked: new Set(), next: 0.6, id: 0, sinceGuard: 0, face: 0, out: [], under: 0, last: false, yes: 0, no: 0 }; }
function lean(R, spec) {
  const busy = new Set(R.open.map(w => w.win)), free = []; for (let i = 0; i < 15; i++) if (!busy.has(i) && !R.bricked.has(i) && !R.open.some(w => w.win % 5 === i % 5 || w.row === Math.floor(i / 5) || w.row && i > 4 && Math.abs(w.col - i % 5) < 2)) free.push(i);
  if (!free.length) return false; const w = { id: R.id++, win: spec.win ?? free[Math.floor(R.rnd() * free.length)], t: 0, ...spec }; w.col = w.win % 5; w.row = Math.floor(w.win / 5); w.x = WX[w.col]; R.open.push(w); R.out.push(['open', w]); return true;
}
export function step(R, dt, ix, press) {
  R.out = []; if (R.t >= TIME) return; R.t += dt; const t = R.t; R.stun = Math.max(0, R.stun - dt); R.cool = Math.max(0, R.cool - dt); R.tight = Math.max(0, R.tight - dt);
  if (press && !R.cool && !R.stun) { R.tight = TIGHT; R.cool = COOL; R.out.push(['tight']); }
  // running with the net; while somebody is in the air the crew only shuffles
  const go = R.stun || R.air ? 0 : RUN; R.vx += (ix * go - R.vx) * (1 - Math.exp(-14 * dt)); R.x = Math.max(MINX, Math.min(MAXX, R.x + R.vx * dt)); R.moving = Math.abs(R.vx) > 20; const move = R.x;
  // new faces at the windows
  if (t < LAST - 2 && t >= R.next) {
    const phase = t < 22 ? 0 : t < 42 ? 1 : 2, most = [2, 3, 3][phase];
    if (R.open.length < most) {
      const guard = t > 7 && R.sinceGuard >= 1 && (R.sinceGuard >= 4 || R.rnd() < 0.3), n = guard ? 1 : phase && R.rnd() < 0.4 ? 2 : 1;
      if (lean(R, { guard, plain: guard && phase === 2, n, who: Array.from({ length: n }, (_, i) => i ? 'kid' : R.face++), p: [5.6, 4.9, 4.4][phase] + (n - 1) * 1.2, say: guard ? NO[R.no++ % NO.length][0] : YES[R.yes++ % YES.length] })) R.sinceGuard = guard ? 0 : R.sinceGuard + 1;
    }
    R.next = t + [1.75, 1.5, 1.35][phase] * (0.8 + R.rnd() * 0.4);
  }
  if (!R.last && t >= LAST) { R.last = true; for (const w of [...R.open]) shut(R, w, false); R.bricked.delete(11); lean(R, { win: 11 + Math.floor(R.rnd() * 3), n: 5, who: [0, 'kid', 1, 'kid', 2].map(v => v === 'kid' ? v : R.face + v), p: 11, say: 'All of us! Catch us!', family: true }); }
  for (const w of [...R.open]) {
    if (!R.open.includes(w)) continue; w.t += dt; if (w.t >= w.p && R.air?.from !== w) { if (!w.guard) { R.lost += w.n; R.out.push(['lost', w]); } shut(R, w, !w.guard); continue; }
    const near = Math.abs(move - w.x) < 15; w.near = near && !R.moving ? (w.near || 0) + dt : near ? (w.near || 0) + dt * 0.35 : 0;
    if (w.near > 0.1 && !R.air && !R.stun && w.t > 0.35) {
      if (w.guard) { R.stun = 1.9; R.fooled++; R.out.push(['guard', w]); shut(R, w, false); for (const v of [...R.open]) if (!v.guard) { R.lost += v.n; R.out.push(['scared', v]); shut(R, v, false); } }
      else { const who = w.who[w.who.length - w.n]; w.n--; R.air = { from: w, who, t: 0, T: FALL[w.row], x0: w.x, y0: SY[w.row] - 6, bounce: 0, x: w.x, y: SY[w.row] - 6 }; R.out.push(['jump', R.air]); }
    }
  }
  const a = R.air; if (a) {
    a.t += dt; const u = Math.min(1, a.t / a.T);
    if (a.bounce) { a.x = R.x + (a.x0 - R.x) * (1 - u); a.y = NET - Math.sin(u * Math.PI) * a.h; } else { a.x = a.x0 + (R.x - a.x0) * u; a.y = a.y0 - Math.sin(Math.min(1, u * 2.4) * Math.PI) * 5 + (NET - a.y0) * u ** 1.9; }
    if (press && R.tight === TIGHT && a.bounce && a.t < 0.12) { R.saved++; R.bounced--; R.air = null; R.out.push(['safe', a, a.bounce < 2]); if (!a.from.n && R.open.includes(a.from)) shut(R, a.from, false); }      // a hair late is fine
    else if (u >= 1) {
      if (R.tight > 0 || a.bounce >= 2) { R.saved++; R.air = null; R.out.push(['safe', a, !a.bounce]); if (!a.from.n && R.open.includes(a.from)) shut(R, a.from, false); }
      else { a.bounce++; R.bounced++; a.t = 0; a.T = a.bounce === 1 ? 1.15 : 0.9; a.h = a.bounce === 1 ? 62 : 38; a.x0 = a.x; R.out.push(['bounce', a]); }
    }
  }
}
function shut(R, w, bricks) { R.open.splice(R.open.indexOf(w), 1); if (bricks && R.bricked.size < 7) R.bricked.add(w.win); R.out.push(['shut', w, bricks && R.bricked.has(w.win)]); }
export const over = R => R.t >= TIME;
