// The Codex demo: a short play-through of just the progression part, opened
// from codex-demo.html. It drops you into Great Zimbabwe (chapter 7) with a
// dozen lost Codex pages lying around and the sealed stone house nearby.
// Chapter 8 starts complete so the book also shows a finished chapter with
// its wax seal. It keeps its own progress and never writes a real story save.
import { CLASS_ORDER, BOT_NAMES } from '../config.js';
import { loadChapter } from '../data/chapters.js';
import { loadProgressData, PD } from './data.js';
import * as E from './engine.js';
import { txt } from '../core/ui.js';
import { W } from '../config.js';

const CH = 'ch7-african-civilizations';
const AREA = 'zimbabwe';
// Open ground in Great Zimbabwe, spread around the map (column, row).
const SPOTS = [[4, 3], [14, 7], [28, 4], [33, 7], [8, 11], [23, 8], [35, 14], [13, 17], [25, 19], [6, 21], [36, 23], [20, 25]];
const STORY_KEY = 'timeRift.story.' + CH;

export async function startCodexDemo(boot) {
  await loadProgressData();
  // A finished chapter to flip to.
  E.hushed(() => (PD.chapters['ch8-americas'] ? PD.chapters['ch8-americas'].entries : []).forEach(e => E.unlockEntry(e.id, boot, true)));

  // Lost pages: one Codex entry each, skipping the ones this area gives on arrival.
  const ch = PD.chapters[CH];
  const free = new Set((ch.area && ch.area[AREA]) || []);
  const picks = ch.entries.filter(e => !free.has(e.id)).slice(0, SPOTS.length);
  picks.forEach((e, i) => ch.secrets.push({ id: 'demo-page-' + i, kind: 'page', area: AREA, at: SPOTS[i], codex: e.id, chapter: CH }));

  const index = await (await fetch('data/chapters/index.json', { cache: 'no-cache' })).json();
  const meta = index.chapters.find(c => c.id === CH);
  const chapter = await loadChapter(meta);
  if (chapter.world && chapter.world.module && !chapter.code) chapter.code = await import('../' + chapter.world.module);
  if (chapter.code && chapter.code.boot) chapter.code.boot(boot);

  const cls = CLASS_ORDER[0];
  const players = [{ id: 'p1', name: 'YOU', cls, isBot: false }, ...CLASS_ORDER.slice(1).map((c, i) => ({ id: 'bot' + (i + 1), name: BOT_NAMES[i], cls: c, isBot: true }))];

  // The world scene saves the story as it starts. Keep whatever real save was there.
  let before = null;
  try { before = localStorage.getItem(STORY_KEY); } catch (e) { /* no storage */ }
  const world = boot.scene.get('World');
  world.events.once('create', () => {
    world.fresh = true;   // no more story saves from here on
    try { if (before == null) localStorage.removeItem(STORY_KEY); else localStorage.setItem(STORY_KEY, before); } catch (e) { /* no storage */ }
    const tag = txt(world, W / 2, 17, 'CODEX DEMO   C: open the book   R: start over', { ox: 0.5, color: '#ffd75e' }).setDepth(101);
    tag.setAlpha(0.85);
    world.input.keyboard.on('keydown-R', () => {
      if (world.busy && world.busy()) return;
      try { localStorage.removeItem('timeRift.demo.progress'); } catch (e) { /* no storage */ }
      location.reload();
    });
    world.dialog.say([
      { name: 'Codex demo', text: `Lost Codex pages are scattered around Great Zimbabwe. Walk up to one and press SPACE to pick it up. Each page adds an entry to your Codex.` },
      { name: 'Codex demo', text: 'Press C any time to open the book. Flip chapters with the ribbons, pick an entry, and turn the page to read why it matters.' },
      { name: 'Codex demo', text: `A sealed stone house stands in the north east. It opens once you have ${(ch.secrets.find(s => s.kind === 'room' && s.area === AREA) || { needs: { codex: 11 } }).needs.codex} pages from this chapter.` }
    ]);
  });
  boot.scene.start('World', { mode: 'local', chapter, players, localPlayerId: 'p1', story: true, fresh: true, arrive: { area: AREA, at: 'q' } });
}
