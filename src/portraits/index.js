// Who has a dialogue portrait, and which face goes with which line.

import * as marketMaster from './marketmaster.js';
import { paint, SIZE } from './rig.js';
import { CAST16 } from './cast16.js';
import { MOODS16 } from './moods16.js';

export { SIZE };

const CAST = {
  'Market Master': {
    paint: marketMaster.paint,
    moods: {
      'Goods come here': 'happy', 'This market belongs': 'neutral',
      'Meet the makers': 'happy', 'Well sailed': 'surprised', 'Trade here is peaceful': 'worried'
    }
  }
};
for (const name in CAST16) CAST[name] = { paint: (c, mood) => paint(c, CAST16[name], mood), moods: MOODS16[name] || {} };

// Other chapters keep their faces in cast/<chapter id>.js (see docs/portrait-guide.md),
// loaded the first time that chapter is played. The same name can look different
// in two chapters.
const chapters = new Map();   // chapter id -> { name: spec }

export function loadFaces(id) {
  if (!id || chapters.has(id)) return;
  chapters.set(id, {});
  import(`./cast/${id}.js`).then(m => {
    const cast = {};
    for (const name in m.default) cast[name] = { paint: (c, mood) => paint(c, m.default[name], mood), moods: m.default[name].moods || {} };
    chapters.set(id, cast);
  }).catch(() => {});   // no faces for this chapter yet
}

// A texture key for this speaker's face on this line, or null if they have none.
export function portraitKey(scene, name, text = '') {
  const id = scene.cfg?.chapter?.id;
  const own = chapters.get(id);
  const local = own && Object.hasOwn(own, name);
  if (!local && !Object.hasOwn(CAST, name)) return null;
  const who = local ? own[name] : CAST[name];
  const hit = Object.keys(who.moods).find(start => text.startsWith(start));
  const mood = hit ? who.moods[hit] : 'neutral';
  const key = `face_${local ? id : ''}_${name}_${mood}`;
  if (!scene.textures.exists(key)) {
    const tex = scene.textures.createCanvas(key, SIZE, SIZE);
    who.paint(tex.getContext(), mood);
    tex.refresh();
  }
  return key;
}
