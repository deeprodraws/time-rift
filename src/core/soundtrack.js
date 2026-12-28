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
  ch15_breeze: [M + 'ch15/ch15-bazaar-breeze.mp3', 'bazaar'],
  ch16_story: [M + 'ch16/ch16-story.mp3', 'story'],
  ch16_ports: [M + 'ch16/ch16-ports.mp3', 'caravan'],
  ch16_boss: [M + 'ch16/ch16-boss.mp3', 'battle'],
  ch17_story: [M + 'ch17/ch17-story.mp3', 'story'],
  ch17_cities: [M + 'ch17/ch17-cities.mp3', 'europe'],
  ch17_boss: [M + 'ch17/ch17-boss.mp3', 'battle'],
  ch18_story: [M + 'ch18/ch18-story.mp3', 'story'],
  ch18_colonies: [M + 'ch18/ch18-colonies.mp3', 'ocean'],
  ch18_boss: [M + 'ch18/ch18-boss.mp3', 'battle'],
  ch19_story: [M + 'ch19/ch19-story.mp3', 'story'],
  ch19_latin_america: [M + 'ch19/ch19-latin-america.mp3', 'ocean'],
  ch19_boss: [M + 'ch19/ch19-boss.mp3', 'battle'],
  ch20_story: [M + 'ch20/ch20-story.mp3', 'story'],
  ch20_old_empires: [M + 'ch20/ch20-old-empires.mp3', 'ocean'],
  ch20_boss: [M + 'ch20/ch20-boss.mp3', 'battle'],
  ch21_story: [M + 'ch21/ch21-story.mp3', 'story'],
  ch21_russia_and_japan: [M + 'ch21/ch21-russia-and-japan.mp3', 'europe'],
  ch21_boss: [M + 'ch21/ch21-boss.mp3', 'battle'],
  ch22_story: [M + 'ch22/ch22-story.mp3', 'story'],
  ch22_world_at_war: [M + 'ch22/ch22-world-at-war.mp3', 'europe'],
  ch22_boss: [M + 'ch22/ch22-boss.mp3', 'battle'],
  ch23_story: [M + 'ch23/ch23-story.mp3', 'story'],
  ch23_between_the_wars: [M + 'ch23/ch23-between-the-wars.mp3', 'europe'],
  ch23_boss: [M + 'ch23/ch23-boss.mp3', 'battle'],
  ch24_story: [M + 'ch24/ch24-story.mp3', 'story'],
  ch24_world_war: [M + 'ch24/ch24-world-war.mp3', 'europe'],
  ch24_boss: [M + 'ch24/ch24-boss.mp3', 'battle'],
  ch25_globalization: [M + 'ch25/ch25-globalization.mp3', 'europe'],
  ch30_world_cities: [M + 'ch30/ch30-world-cities.mp3', 'europe'],
  ch30_boss: [M + 'ch30/ch30-boss.mp3', 'battle']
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
  },
  'ch16-asian-transitions': {
    story: 'ch16_story',
    areas: each(['calicut', 'malacca', 'beijing', 'nagasaki'], 'ch16_ports'),
    boss: 'ch16_boss'
  },
  'ch17-industrial-west': {
    story: 'ch17_story',
    areas: each(['paris', 'mill', 'berlin', 'london', 'sydney', 'station'], 'ch17_cities'),
    boss: 'ch17_boss'
  },
  'ch18-industrialization-imperialism': {
    story: 'ch18_story',
    areas: each(['batavia', 'plassey', 'calcutta', 'delhi', 'natal', 'honolulu'], 'ch18_colonies'),
    boss: 'ch18_boss'
  },
  'ch19-consolidation-of-latin-america': {
    story: 'ch19_story',
    areas: each(['hidalgo', 'andes', 'mexico', 'buenosaires', 'rio', 'panama'], 'ch19_latin_america'),
    boss: 'ch19_boss'
  },
  'ch20-civilizations-in-crisis': {
    story: 'ch20_story',
    areas: each(['istanbul', 'istanbul08', 'cairo', 'sudan', 'canton', 'beijing'], 'ch20_old_empires'),
    boss: 'ch20_boss'
  },
  'ch21-russia-and-japan': {
    story: 'ch21_story',
    areas: each(['crimea', 'village', 'petersburg', 'edo', 'tokyo'], 'ch21_russia_and_japan'),
    boss: 'ch21_boss'
  },
  'ch22-world-war-one': {
    story: 'ch22_story',
    areas: each(['sarajevo', 'front', 'home', 'paris', 'bombay', 'cairo'], 'ch22_world_at_war'),
    boss: 'ch22_boss'
  },
  'ch23-between-the-wars': {
    story: 'ch23_story',
    areas: each(['jazz', 'mexico', 'russia', 'china', 'crash', 'posters'], 'ch23_between_the_wars'),
    boss: 'ch23_boss'
  },
  'ch24-second-world-war': {
    story: 'ch24_story',
    areas: each(['london', 'stalingrad', 'pacific', 'yalta', 'delhi', 'accra'], 'ch24_world_war'),
    boss: 'ch24_boss'
  },
  // Ch25 cutscene and boss tracks not downloaded yet
  'ch25-globalization': {
    areas: each(['kerala', 'halls', 'port', 'seattle', 'rising', 'sky'], 'ch25_globalization')
  },
  // Ch30 cutscene track not downloaded yet
  'ch30-power-conflict': {
    areas: each(['summit', 'berlin', 'moscow', 'guatemala', 'newyork'], 'ch30_world_cities'),
    boss: 'ch30_boss'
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
    } else if (key === 'Battle' || key === 'Arena' || key === 'BossFight') {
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
