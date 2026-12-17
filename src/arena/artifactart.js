// The artifact that gets handed round in Pass the Artifact: a gold urn with a
// rift stone in it. Four pictures, from calm to cracked open and about to burst.

import { canvas } from './archiveart.js';

export const ARTIFACT = { w: 26, h: 32 };

export function paintArtifact(scene) {
  return [0, 1, 2, 3].map(level => canvas(scene, `artifact_${level}`, ARTIFACT.w, ARTIFACT.h, ({ P, oval }) => {
    const gold = ['#e0a83c', '#e0a03c', '#e08a3c', '#e8703c'][level], hi = '#fff0a8', dark = '#6a3c14', line = '#1c0f12';
    // handles behind the body
    for (const x of [1, 21]) { P(line, x, 9, 4, 11); P(dark, x + 1, 10, 2, 9); }
    for (const x of [2, 22]) P(line, x + (x < 10 ? 1 : -1), 12, 2, 5);
    // foot, body, neck, lid
    P(line, 7, 27, 12, 5); P(gold, 8, 28, 10, 3); P(dark, 8, 30, 10, 1);
    oval(line, 13, 17, 10, 11); oval(dark, 13, 17, 9, 10); oval(gold, 12, 16, 7.5, 8.6);
    P(line, 7, 4, 12, 4); P(gold, 8, 5, 10, 2); P(hi, 8, 5, 10, 1);
    P(line, 10, 0, 6, 4); P(gold, 11, 1, 4, 3); P(hi, 11, 1, 2, 1);
    // a band of little steps, and light down the left side
    for (let x = 6; x < 20; x += 4) { P(dark, x, 10, 2, 1); P(dark, x + 2, 11, 2, 1); }
    P(hi, 6, 13, 1, 7); P(hi, 7, 11, 1, 2);
    // the stone
    const stone = ['#7df0ff', '#9be79b', '#ffd04a', '#ffffff'][level], deep = ['#2a7aa8', '#2f8f52', '#b86a1c', '#ff4a3a'][level];
    P(line, 9, 13, 8, 8); P(deep, 10, 14, 6, 6); P(stone, 11, 14, 4, 5); P('#ffffff', 11, 15, 1, 2);
    // cracks, lit from inside
    const crack = [[8, 12], [7, 13], [6, 14], [7, 15], [6, 16], [17, 20], [18, 21], [17, 22], [18, 23], [16, 24], [12, 22], [11, 23], [12, 24], [11, 25], [16, 11], [17, 12], [18, 13], [19, 14]];
    crack.slice(0, [0, 5, 10, 18][level]).forEach(([x, y]) => P(level === 3 ? '#fff6c8' : '#ff5a2a', x, y, level === 3 ? 2 : 1, 1));
  }));
}
