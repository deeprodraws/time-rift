// Wrong answers that look like the right one, so only knowing the fact works.
// Engine-free, so the host, bots and every scene use the same rules.
//
//  1. An item can bring its own wrong answers in `wrong` (true facts from the
//     textbook that do not answer this question). Those are used first.
//  2. Next come items of the same `kind` (person, group, place, battle, idea),
//     so a person never sits next to three places.
//  3. Inside each group, answers close in length to the right one come first,
//     so the right answer never stands out for being the longest.

export const CHOICES = 4;   // answers shown per question (the right one plus 3 wrong)

const norm = s => String(s).trim().toLowerCase();

function mix(list, rnd) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Shuffled, then nearest length first (in steps of 12 letters, so it stays random).
function byLength(list, key, len, rnd) {
  return mix(list.slice(), rnd)
    .map((it, i) => ({ it, i, d: Math.round(Math.abs(String(key(it)).length - len) / 12) }))
    .sort((a, b) => a.d - b.d || a.i - b.i)
    .map(x => x.it);
}

// item: the question's item. pool: every item of that kind in the chapter.
// key(it): the text shown as an answer. own: use item.wrong (only when it holds
// answers of the same field that key() reads).
export function wrongAnswers(item, pool, count, key, { own = true, rnd = Math.random } = {}) {
  const right = String(key(item));
  const seen = new Set([norm(right)]);
  const out = [];
  const add = s => {
    if (out.length >= count || s == null || s === '') return;
    const k = norm(s);
    if (seen.has(k)) return;
    seen.add(k);
    out.push(String(s));
  };
  if (own && Array.isArray(item.wrong)) mix(item.wrong.slice(), rnd).forEach(add);
  const others = pool.filter(o => o !== item && key(o) != null);
  const same = item.kind ? others.filter(o => o.kind === item.kind) : [];
  const rest = others.filter(o => !same.includes(o));
  byLength(same, key, right.length, rnd).forEach(o => add(key(o)));
  byLength(rest, key, right.length, rnd).forEach(o => add(key(o)));
  return out;
}

// { options, answer } with the right answer at a random spot.
export function makeChoices(item, pool, key, opts = {}) {
  const rnd = opts.rnd || Math.random;
  const n = opts.count || CHOICES;
  const right = String(key(item));
  const options = mix([right, ...wrongAnswers(item, pool, n - 1, key, opts)], rnd);
  return { options, answer: options.indexOf(right) };
}
