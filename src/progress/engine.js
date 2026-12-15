// The rules: what unlocks a Codex entry, when an achievement is earned, and
// what each one gives. Scenes never call this directly: they go through
// hooks.js (progressHook) or the world/hub attach functions.
import { PD } from './data.js';
import { progress, saveProgress } from './store.js';
import { toast } from './toast.js';

const P = () => progress();
const count = o => Object.keys(o).length;

// While hushed (catching up on old saves) nothing pops up.
let hush = 0;
export function hushed(fn) { hush++; try { return fn(); } finally { hush--; } }
const say = (scene, o) => { if (!hush) toast(scene, o); };

// ---------- the Codex ----------

export const hasEntry = id => !!P().codex[id];
export const chapterFound = chId => (PD.chapters[chId] ? PD.chapters[chId].entries.filter(e => P().codex[e.id]).length : 0);
export const collectionsDone = () => PD.order.filter(id => { const c = PD.chapters[id]; return c.entries.length && chapterFound(id) === c.entries.length; }).length;

export function unlockEntry(id, scene, quiet) {
  const e = PD.entries[id];
  if (!e || P().codex[id]) return false;
  P().codex[id] = Date.now();
  saveProgress();
  if (!quiet) say(scene, { kind: 'codex', title: 'New Codex entry', text: e.name, sub: 'Press C to read it' });
  const ch = PD.chapters[e.chapter];
  if (ch && chapterFound(ch.id) === ch.entries.length && ch.collection) giveCosmetic('title-' + ch.id, scene, `${String(ch.title).replace(/^Chapter\s+\d+\s*:\s*/i, "")} complete!`);
  checkAchievements(scene);
  return true;
}

const unlockAll = (ids, scene) => (ids || []).forEach(id => unlockEntry(id, scene));

// Triggers, one chapter at a time.
export const onTerm = (chId, term, scene) => { const c = PD.chapters[chId]; if (c && term) unlockAll(c.term[String(term).toLowerCase()], scene); };
export const onFlag = (chId, flag, scene) => { const c = PD.chapters[chId]; if (c) unlockAll(c.flag[flag], scene); };
export const onArea = (chId, area, scene) => { const c = PD.chapters[chId]; if (c) unlockAll(c.area[area], scene); };
export const onLearnKey = (chId, key, scene) => { const c = PD.chapters[chId]; if (c) unlockAll(c.learn[key], scene); };
export const onBoss = (chId, scene) => { const c = PD.chapters[chId]; if (c) unlockAll(c.boss, scene); };
export function onScroll(chId, text, scene) {
  const c = PD.chapters[chId];
  if (!c || !text) return;
  const t = String(text).toLowerCase();
  c.scroll.forEach(s => { if (t.includes(s.text)) unlockEntry(s.id, scene); });
}

// ---------- hidden discoveries ----------

export const secretFound = id => !!P().secrets[id];
export const questDone = id => !!P().quests[id];

export function findSecret(id, scene, quiet) {
  const s = PD.secrets[id];
  if (!s || P().secrets[id]) return false;
  P().secrets[id] = Date.now();
  saveProgress();
  if (!quiet) say(scene, { kind: 'secret', title: 'Hidden discovery', text: s.name });
  // An entry tied to a person's quest unlocks when the quest is done, not on hello.
  if (!(s.kind === 'npc' && s.quest)) solveSecret(id, scene);
  checkAchievements(scene);
  return true;
}

export function solveSecret(id, scene) {
  const s = PD.secrets[id];
  if (!s) return;
  const c = PD.chapters[s.chapter];
  if (s.codex) unlockEntry(s.codex, scene);
  if (c) unlockAll(c.secret[id], scene);
}

export function finishQuest(id, scene) {
  const s = PD.secrets[id];
  if (!s || !s.quest || P().quests[id]) return false;
  P().quests[id] = Date.now();
  saveProgress();
  if (s.quest.codex) unlockEntry(s.quest.codex, scene);
  solveSecret(id, scene);
  return true;
}

// ---------- achievements and cosmetics ----------

export function achProgress(a) {
  const n = a.need || {}, p = P(), st = p.stats;
  if (n.sealed) return [count(st.sealed), n.sealed];
  if (n.secrets) return [count(p.secrets), n.secrets];
  if (n.codex) return [count(p.codex), n.codex];
  if (n.collections) return [collectionsDone(), n.collections];
  if (n.right) return [st.right, n.right];
  if (n.stars3) return [st.stars3, n.stars3];
  if (n.learnAs) return [st.learnWins[n.learnAs] ? 1 : 0, 1];
  return null;   // an event: done or not
}

export function checkAchievements(scene) {
  PD.achievements.forEach(a => {
    if (a.locked || P().ach[a.id]) return;
    const pr = achProgress(a);
    if (pr && pr[0] >= pr[1]) grant(a.id, scene);
  });
}

export function fire(event, scene) {
  PD.achievements.forEach(a => { if (!a.locked && a.need && a.need.event === event) grant(a.id, scene); });
}

export function grant(id, scene) {
  const a = PD.achById[id];
  if (!a || a.locked || P().ach[id]) return false;
  P().ach[id] = Date.now();
  (a.reward || []).forEach(c => { P().owned[c] = 1; });
  saveProgress();
  const names = (a.reward || []).map(c => PD.cosById[c] && PD.cosById[c].name).filter(Boolean);
  say(scene, { kind: 'ach', title: 'Achievement: ' + a.name, text: a.desc, sub: names.length ? 'Unlocked: ' + names.join(', ') : '' });
  return true;
}

export function giveCosmetic(id, scene, why) {
  if (!PD.cosById[id] || P().owned[id]) return;
  P().owned[id] = 1;
  saveProgress();
  say(scene, { kind: 'ach', title: why || 'Unlocked', text: PD.cosById[id].name, sub: 'Wear it from the Wardrobe' });
}

export const owns = id => !!P().owned[id];
export function wear(slot, id) {
  if (id && !owns(id)) return;
  P().worn[slot] = id || null;
  saveProgress(true);
}
export const worn = () => P().worn;

// ---------- events from the scenes (through progressHook) ----------

export function handle(name, scene, info) {
  if (!PD.ready) return;
  const st = P().stats;
  if (name === 'answer' || name === 'battleAnswer') {
    st.answered++;
    if (info.ok) {
      st.right++;
      onTerm(info.chapter, info.term, scene);
    }
    saveProgress();
    checkAchievements(scene);
  } else if (name === 'learn') {
    if (!info.won) return;
    const hit = PD.learnKeys.get(info.spec);
    if (hit) onLearnKey(hit.chapter, hit.key, scene);
    if (info.cls) st.learnWins[info.cls] = (st.learnWins[info.cls] || 0) + 1;
    if (info.stars >= 3) st.stars3++;
    saveProgress();
    checkAchievements(scene);
  } else if (name === 'fightEnd') {
    const s = info.summary, cfg = info.cfg || {};
    if (!s || s.result !== 'won') return;
    const chId = cfg.chapter && cfg.chapter.id;
    if (chId) { st.sealed[chId] = Date.now(); onBoss(chId, scene); }
    const me = (s.players || []).find(p => p.id === cfg.localPlayerId);
    saveProgress();
    if (me && !me.isBot) {
      if (me.hitsTaken === 0 && (me.downs || 0) === 0) fire('untouchable', scene);
      if (me.total >= 10 && me.correct === me.total) fire('perfect', scene);
    }
    checkAchievements(scene);
  }
}
