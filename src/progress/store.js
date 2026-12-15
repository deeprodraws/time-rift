// Long-term progress, kept in this browser (localStorage), separate from each
// chapter's story save. If storage is blocked (private mode, school settings),
// progress still works for this visit and is simply not kept.
const KEY = 'timeRift.progress';
const VERSION = 1;

const fresh = () => ({
  v: VERSION,
  codex: {},        // entry id -> time found
  secrets: {},      // secret id -> time found (artifacts, people met, stones, rooms)
  quests: {},       // mysterious person id -> time their quest was done
  ach: {},          // achievement id -> time earned
  owned: {},        // cosmetic id -> 1
  worn: { dye: null, aura: null, trail: null, hat: null, title: null },
  seen: {},         // things already announced, so a toast never repeats
  stats: { right: 0, answered: 0, sealed: {}, learnWins: {}, stars3: 0, shardsAll: {} }
});

let mem = null;

export function progress() {
  if (mem) return mem;
  let d = null;
  try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { d = null; }
  if (!d || d.v !== VERSION) d = fresh();
  // Fill in anything a newer version added.
  const base = fresh();
  for (const k of Object.keys(base)) if (d[k] == null) d[k] = base[k];
  for (const k of Object.keys(base.stats)) if (d.stats[k] == null) d.stats[k] = base.stats[k];
  for (const k of Object.keys(base.worn)) if (!(k in d.worn)) d.worn[k] = null;
  mem = d;
  return d;
}

let timer = null;
export function saveProgress(now) {
  const write = () => { timer = null; try { localStorage.setItem(KEY, JSON.stringify(progress())); } catch (e) { /* storage blocked */ } };
  if (now) { if (timer) clearTimeout(timer); write(); return; }
  if (!timer) timer = setTimeout(write, 300);
}

// For tests and a "reset progress" button later.
export function resetProgress() {
  mem = fresh();
  try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  return mem;
}
