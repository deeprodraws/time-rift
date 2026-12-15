// Which recorded track plays where, for tracks that belong to one place in one
// chapter. All of them were made with ElevenMusic. A file is only loaded when it
// plays (see playTape in music.js).
//
// To add one: list it under TRACKS, then point a chapter's slot at its name.
//   story: the chapter's cutscenes   areas: walking around one area   boss: the fight
// A slot that is not listed keeps whatever the game asked for.

const M = 'assets/music/';

// name: [file, chiptune to use if the file cannot load]
export const TRACKS = {
  ch1_shelter: [M + 'ch1/ch1-shelter-and-cave.mp3', 'world'],
  ch1_village: [M + 'ch1/ch1-village-and-city.mp3', 'world'],
  ch1_boss: [M + 'ch1/ch1-boss.mp3', 'battle'],
  ch2_port: [M + 'ch2/ch2-port-towns.mp3', 'caravan'],
  ch2_boss: [M + 'ch2/ch2-boss-steppe-storm.mp3', 'battle'],
  ch15_stroll: [M + 'bazaar-stroll.mp3', 'bazaar'],
  ch15_breeze: [M + 'ch15/ch15-bazaar-breeze.mp3', 'bazaar']
};

const each = (ids, track) => Object.fromEntries(ids.map(id => [id, track]));
const CHAPTERS = {
  'ch1-foundations': {
    areas: { ...each(['shelter', 'cave'], 'ch1_shelter'), ...each(['village', 'city'], 'ch1_village') },
    boss: 'ch1_boss'
  },
  // The sea has its own track already (world.music, "ch2_sail"); these are the shores.
  'ch2-global-1200': {
    areas: each(['zenj', 'hangzhou', 'baghdad', 'sind', 'constantinople', 'mali'], 'ch2_port'),
    boss: 'ch2_boss'
  },
  // The two bazaar cities. Panipat and Mughal India keep the chapter's theme.
  'ch15-gunpowder-empires': {
    areas: { istanbul: 'ch15_breeze', isfahan: 'ch15_stroll' }
  }
};

// The name to play when the game asks for `name`, judging by the scene on
// screen. null when no chapter is on screen (menu, island), so the caller can
// leave the music alone between two scenes.
export function trackFor(name) {
  const game = window.timeRift;
  if (!game) return null;
  for (const s of game.scene.scenes) {
    const { key, status } = s.sys.settings;
    if (status < Phaser.Scenes.START || status > Phaser.Scenes.PAUSED) continue;
    if (key === 'Cutscene') {
      const data = s.next && s.next.data;
      const chapter = data && (data.chapter || (data.cfg && data.cfg.chapter));
      if (chapter) return (CHAPTERS[chapter.id] || {}).story || name;
    } else if (key === 'Battle' || key === 'Arena') {
      const chapter = s.cfg && s.cfg.chapter;
      if (chapter) return (name === 'battle' && (CHAPTERS[chapter.id] || {}).boss) || name;
    } else if (s.chapter && s.chapter.world) {
      // Walking (or sailing). Only the walking tune is swapped, never a fight or a jingle.
      const slots = CHAPTERS[s.chapter.id] || {};
      const area = key !== 'Sail' && s.state && s.state.area;
      return (name === (s.chapter.world.music || 'world') && slots.areas && slots.areas[area]) || name;
    }
  }
  return null;
}
