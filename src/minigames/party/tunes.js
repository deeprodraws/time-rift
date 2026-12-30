// Music for the minigames, made with ElevenMusic. A game's own id picks its track; a game without one keeps the music of the
// place around it. Add a file to assets/music/minigames, name it here, then run  python tools/minigame_loops.py
import { music } from '../../core/music.js';
import { LOOP_POINTS } from '../../core/looppoints.js';
import { TUNE_POINTS } from './tunepoints.js';

const DIR = 'assets/music/minigames/', FILES = { march: 'mg-march', city: 'mg-airlift', nation: 'mg-lead', express: 'mg-who', crane: 'mg-lanes-ch25',
  orbit: 'mg-thaw', futbol: 'mg-regimes', paper: 'mg-peace', press: 'mg-zones', mural: 'mg-demands' };
Object.assign(LOOP_POINTS, TUNE_POINTS);
music.addFiles(Object.fromEntries(Object.entries(FILES).map(([id, f]) => ['mg_' + id, DIR + f + '.mp3'])));

let owner = null;
export const tuneOn = (who, id) => { if (FILES[id]) { owner = who; music.borrow('mg_' + id); } };
export const tuneOff = who => { if (owner === who) { owner = null; music.borrow(null); } };      // back to the music of the place
