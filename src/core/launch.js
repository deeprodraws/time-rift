// Starting a chapter, shared by the menu and Rift Island.
//
// Builds the same config a multiplayer lobby builds (you plus three bots),
// then plays the intro cutscene, the overworld or the boss fight.
// opts: { story: true/false, hub: { cls, from }, room }. With `hub` set, the end
// screen and the journal offer "Back to island" instead of the main menu.
// With `room` (a multiplayer Room), everyone in it explores the world together.

import { CLASS_ORDER, BOT_NAMES } from '../config.js';
import { loadSave } from './save.js';
import { sfx } from './sfx.js';
import { myTone, setCast } from './skin.js';
import { loadChapter } from '../data/chapters.js';

// Chapters whose boss has its own action arena. They also offer REVIEW, the
// question fight that covers the whole chapter.
export const HAS_ARENA = ['ch16-asian-transitions'];

export async function startChapter(scene, meta, cls, opts = {}) {
  const chapter = await loadChapter(meta);
  // A chapter can bring its own code (art and gameplay): world.module, relative to src/.
  if (chapter.world && chapter.world.module && !chapter.code) chapter.code = await import('../' + chapter.world.module);
  if (chapter.code && chapter.code.boot) chapter.code.boot(scene);
  const others = CLASS_ORDER.filter(c => c !== cls);
  const players = [
    { id: 'p1', name: 'YOU', cls, isBot: false, tone: myTone() },
    ...others.map((c, i) => ({ id: 'bot' + (i + 1), name: BOT_NAMES[i], cls: c, isBot: true }))
  ];
  const story = opts.story !== false;
  const cfg = { mode: 'local', chapter, players, localPlayerId: 'p1', story };
  if (opts.room) Object.assign(cfg, { mode: 'firebase', room: opts.room, players: opts.room.buildRoster(), localPlayerId: opts.room.uid });
  if (opts.hub) cfg.hub = opts.hub;
  setCast(cfg.players);
  if (opts.review) cfg.review = true;
  const first = story && chapter.world ? (chapter.world.scene || 'World') : 'Battle';
  // A saved journey skips the opening cutscene and resumes in the overworld.
  const resume = first !== 'Battle' && !!loadSave(chapter.id);
  const intro = !resume && story && chapter.cutscenes && chapter.cutscenes.intro;
  // From the island the portal already made its sound on the way in.
  if (!opts.hub) sfx.play(first === 'Battle' && !intro ? 'boss' : 'portal');
  if (intro) scene.scene.start('Cutscene', { shots: intro, music: chapter.storyMusic, next: { key: first, data: cfg } });
  else scene.scene.start(first, cfg);
}

// Where to go when a chapter ends: back to the island you came from, or the menu.
export function goHome(scene, cfg) {
  if (cfg && cfg.room) cfg.room.leave();
  if (cfg && cfg.hub) { sfx.play('portalBack'); scene.scene.start(cfg.hub.island || 'Hub', cfg.hub); }
  else scene.scene.start('Menu');
}
