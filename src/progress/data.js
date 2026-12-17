// Loads the progression data once: the Codex and hidden discoveries for each
// chapter (data/progress/chapters/*.json, listed in data/progress/index.json),
// the achievements. Adding a chapter is one data file and
// one line in the index: no code changes.

import { unitOf, chapNo } from '../core/islands.js';

const D = {
  ready: false,
  chapters: {},     // chapter id -> chapter progress (see below)
  order: [],        // chapter ids in Codex order
  shelf: [],        // every chapter of the game, written or not: {id, number, title, unit}
  entries: {},      // entry id -> entry (with .chapter)
  secrets: {},      // secret id -> secret (with .chapter)
  achievements: [], // in display order
  achById: {},
  learnKeys: new Map()   // a learning minigame's spec object -> its key ("clock")
};

// One more try if a request is dropped: thirty chapter files are asked for at
// once, and the small local server can refuse one.
const getJSON = async path => {
  try { return await readJSON(path); } catch (e) { await new Promise(ok => setTimeout(ok, 400)); return readJSON(path); }
};
const readJSON = async path => {
  const r = await fetch(path, { cache: 'no-cache' });
  if (!r.ok) throw new Error(path + ' ' + r.status);
  return r.json();
};

function indexChapter(c, meta) {
  const ch = {
    id: c.chapter, number: c.number, title: (meta && meta.title) || ('Chapter ' + c.number),
    collection: c.collection || null,
    entries: c.codex || [], secrets: c.secrets || [],
    term: {}, flag: {}, area: {}, learn: {}, secret: {}, scroll: [], boss: [],
    shardTotal: 0
  };
  const push = (map, k, id) => { (map[k] = map[k] || []).push(id); };
  ch.entries.forEach(e => {
    e.chapter = ch.id;
    D.entries[e.id] = e;
    (e.find || []).forEach(f => {
      if (f.term) push(ch.term, f.term.toLowerCase(), e.id);
      if (f.flag) push(ch.flag, f.flag, e.id);
      if (f.area) push(ch.area, f.area, e.id);
      if (f.learn) push(ch.learn, f.learn, e.id);
      if (f.secret) push(ch.secret, f.secret, e.id);
      if (f.scroll) ch.scroll.push({ text: f.scroll.toLowerCase(), id: e.id });
      if (f.boss) ch.boss.push(e.id);
    });
  });
  ch.secrets.forEach(s => { s.chapter = ch.id; D.secrets[s.id] = s; });
  return ch;
}

let loading = null;
export function loadProgressData() {
  if (loading) return loading;
  loading = (async () => {
    const [index, chapterIndex, ach] = await Promise.all([
      getJSON('data/progress/index.json'),
      getJSON('data/chapters/index.json').catch(() => ({ chapters: [] })),
      getJSON('data/progress/achievements.json')
    ]);
    const metas = {};
    (chapterIndex.chapters || []).forEach(m => { metas[m.id] = m; });
    const files = await Promise.all((index.chapters || []).map(f => getJSON('data/progress/chapters/' + f).catch(err => { console.warn('[progress]', f, err); return null; })));
    files.filter(Boolean).sort((a, b) => a.number - b.number).forEach(c => {
      const ch = indexChapter(c, metas[c.chapter]);
      D.chapters[ch.id] = ch;
      D.order.push(ch.id);
    });
    D.shelf = (chapterIndex.chapters || []).map(m => ({ id: m.id, number: chapNo(m), title: m.title, unit: unitOf(m) })).sort((a, b) => a.number - b.number);
    D.achievements = ach.achievements || [];
    D.achievements.forEach(a => { D.achById[a.id] = a; });
    // Learning minigames are matched by their spec object (the same module the chapter imports).
    await Promise.all(D.order.map(async id => {
      const n = D.chapters[id].number;
      try {
        const mod = await import(`../minigames/learn/ch${n}.js`);
        Object.entries(mod.LEARN || {}).forEach(([k, spec]) => D.learnKeys.set(spec, { chapter: id, key: k }));
      } catch (e) { /* this chapter has no learning minigames */ }
    }));
    D.ready = true;
    return D;
  })().catch(err => { console.warn('[progress] data did not load', err); loading = null; throw err; });
  return loading;
}

export const PD = D;
