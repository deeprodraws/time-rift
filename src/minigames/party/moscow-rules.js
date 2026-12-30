// First Burger in Moscow: the rules, with no pictures, so tools/shots/moscowsim.mjs can play it thousands of times.
// Two bosses can decide what is right to serve: the PLAN (the board names one dish for everybody) or the PEOPLE (each bubble shows a wish).
// The news says what happened, never who decides. When the next news comes, only the food served for the right boss counts.
// History: Stearns, World Civilizations, chapter 30, sections 30.1.2, 30.1.3 and 30.1.5, and figure 30.3. The dishes of the old kitchen are ours.
export const TIME = 84, FOODS = ['soup', 'bread', 'tea', 'burger', 'fries', 'shake'], FX = [40, 116, 194, 286, 364, 440], CX = [62, 151, 240, 329, 418];
export const TOP = 221, LOW = 243, MID = 232, LEFT = 22, RIGHT = 458, BACK = 2.4;
const N = {
  goals: { say: 'About 1980: the state runs the shops', sub: "Moscow's planners set the goals", boss: 'plan', why: 'Under central planning, planners in Moscow decided what was made, not shoppers' },
  army: { say: 'Early 1980s: money is short', sub: 'Nearly a third of it goes to the army', boss: 'plan', why: 'The army took nearly a third of the money, and the planners left little for shoppers' },
  chief: { say: '1985: Mikhail Gorbachev leads', sub: 'He swaps out old party bosses', boss: 'plan', why: "Gorbachev came in 1985, but the planners still ran the economy at first" },
  voice: { say: '"Glasnost" means openness', sub: 'People may complain out loud', boss: 'plan', why: 'Glasnost (openness) changed what people could say. It did not free the shops' },
  build: { say: '"Perestroika" means rebuilding', sub: 'Private owners get more room', boss: 'people', why: 'Perestroika (rebuilding) loosened the plan and gave private owners more room' },
  open: { say: '1990: a burger shop from America opens', sub: 'The line goes around the block!', boss: 'people', why: 'The first McDonald\'s in Moscow opened in 1990, and shoppers got to choose' },
  coup: { say: 'August 1991: trouble in Moscow', sub: 'Army and police men grab for power', boss: 'plan', why: 'In August 1991 army and police men tried to take power and stop the changes' },
  crowd: { say: 'Boris Yeltsin and huge crowds stand up', sub: 'The power grab fails!', boss: 'people', why: 'Huge crowds stood up in 1991, the power grab failed, and the Soviet Union ended that year' },
};
export const OPENING = 4, COUP = 5, LAST = 6, AT = [0, 11, 22, 33, 44, 59, 69, TIME];
const OLD = [0, 1, 2], NEW = [3, 4, 5], pickOf = (r, L) => L[Math.floor(r() * L.length)];
export function newRun(rnd) {
  const R = { rnd, t: 0, x: 240, y: 236, vx: 0, vy: 0, held: -1, beat: -1, good: 0, waste: 0, served: 0, n: { plan: 0, people: 0 }, past: [], out: [], news: [N.goals, rnd() < 0.5 ? N.army : N.chief, N.voice, N.build, N.open, N.coup, N.crowd], who: CX.map((x, i) => ({ i, x, want: 0, wait: 0.2 + i * 0.12, id: i })) };
  R.ids = 5; next(R); R.out = []; return R;
}
export const isOpen = (R, f) => f < 3 || R.beat >= OPENING;
function wish(R, c) { const L = (R.beat >= OPENING ? NEW : OLD).filter(f => f !== R.plan), of = f => R.who.filter(q => q !== c && q.want === f).length, low = Math.min(...L.map(of)); c.want = pickOf(R.rnd, L.filter(f => of(f) <= low + (R.rnd() < 0.3 ? 1 : 0))); }   // a good mix along the counter
function settle(R) { const N0 = R.news[R.beat], good = R.n[N0.boss], lost = R.n.plan + R.n.people - good; R.good += good; R.waste += lost; R.past.push({ good, lost, boss: N0.boss }); R.out.push(['settle', R.beat, good, lost]); R.n = { plan: 0, people: 0 }; }
function next(R) { if (R.beat >= 0) settle(R); R.beat++; R.plan = pickOf(R.rnd, OLD.filter(f => f !== R.plan)); for (const c of R.who) { if (c.want === R.plan || R.beat === OPENING || R.beat === 0) wish(R, c); } R.out.push(['news', R.beat]); }
// what SPACE would do from here: a food to take, a customer to serve, or nothing
export function reach(R) {
  const L = R.y >= MID ? FX : CX; let b = -1, d = 40; L.forEach((x, i) => { const q = Math.abs(x - R.x); if (q < d) { d = q; b = i; } });
  if (b < 0) return null; if (R.y >= MID) return isOpen(R, b) ? { food: b } : null; return R.who[b].wait > 0 ? null : { who: R.who[b] };
}
export function step(R, dt, ix, iy, go) {
  R.out = []; if (R.t >= TIME) return; R.t += dt; if (R.beat < LAST && R.t >= AT[R.beat + 1]) next(R);
  const k = 1 - Math.exp(-14 * dt); R.vx += (ix * 225 - R.vx) * k; R.vy += (iy * 120 - R.vy) * k; R.x = Math.max(LEFT, Math.min(RIGHT, R.x + R.vx * dt)); R.y = Math.max(TOP, Math.min(LOW, R.y + R.vy * dt));
  for (const c of R.who) if (c.wait > 0 && (c.wait -= dt) <= 0) { c.wait = 0; R.out.push(['come', c]); }
  if (go) {
    const q = reach(R);
    if (q && q.food !== undefined) { if (R.held !== q.food) { R.held = q.food; R.out.push(['take', q.food]); } }
    else if (q && R.held < 0) R.out.push(['empty', q.who]);
    else if (q) {
      const c = q.who, side = R.held === c.want ? 'people' : R.held === R.plan ? 'plan' : null;
      if (!side) R.out.push(['no', c]); else { R.n[side]++; R.served++; R.out.push(['serve', c, side, R.held]); R.held = -1; c.wait = R.beat === LAST ? BACK * 0.5 : BACK; c.id = ++R.ids; wish(R, c); }
    }
  }
  if (R.t >= TIME) settle(R);
}
export const over = R => R.t >= TIME;
export const net = R => Math.max(0, R.good - R.waste);                       // wasted food costs as much as good food earns
