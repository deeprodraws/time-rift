// Chapter loading + validation. Chapters are plain JSON in /data/chapters/.

const cache = {};

export async function loadChapter(meta) {
  if (cache[meta.id]) return cache[meta.id];
  const res = await fetch('data/chapters/' + meta.file, { cache: 'no-cache' });
  if (!res.ok) throw new Error('Could not load ' + meta.file + ' (' + res.status + ')');
  const ch = await res.json();
  ch.id = ch.id || meta.id;
  ch.title = ch.title || meta.title;
  validate(ch);
  // A chapter can bring its own look and gameplay: world.mod is a module path under src/.
  if (ch.world && ch.world.mod) {
    const mod = await import('../' + ch.world.mod);
    ch.mod = mod.default;
    if (mod.prepare) mod.prepare();
  }
  cache[meta.id] = ch;
  return ch;
}

function validate(ch) {
  const need = (key, min, fields) => {
    const arr = ch[key];
    if (!Array.isArray(arr) || arr.length < min) throw new Error(`"${key}" needs at least ${min} items`);
    arr.forEach((it, i) => fields.forEach(f => {
      if (it[f] === undefined || it[f] === '') throw new Error(`${key}[${i}] is missing "${f}"`);
    }));
  };
  need('vocab', 3, ['term', 'definition']);
  need('timeline', 5, ['event', 'year']);
  need('regions', 3, ['term', 'region']);
  need('causeEffect', 3, ['cause', 'effect']);
  if (new Set(ch.timeline.map(t => t.year)).size < 5) throw new Error('"timeline" needs at least 5 different years');
  if (new Set(ch.regions.map(r => r.region)).size < 2) throw new Error('"regions" needs at least 2 different regions');
}

// How one item of each type is described in the action log / end screen.
//  label  = the thing to study, detail = its answer, reveal = shown after a miss.
export function describeItem(kind, it) {
  switch (kind) {
    case 'vocab':
      return { label: it.term, detail: it.definition, reveal: `${it.term}: ${it.definition}` };
    case 'timeline':
      return { label: it.event, detail: String(it.year), reveal: `Next in order was: ${it.event}` };
    case 'regions':
      return { label: it.term, detail: it.region, reveal: `${it.term}  ->  ${it.region}` };
    case 'causeEffect':
      return { label: it.cause, detail: it.effect, reveal: `Effect: ${it.effect}` };
    default:
      return { label: '?', detail: '', reveal: '' };
  }
}
