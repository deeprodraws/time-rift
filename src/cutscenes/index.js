// Animated shots. A cutscene shot with "anim": "ch16/voyage" uses the painter
// "voyage" from ch16.js instead of a flat backdrop and small actors.

import ch1 from './ch1.js';
import ch2 from './ch2.js';
import ch3 from './ch3.js';
import ch4 from './ch4.js';
import ch5 from './ch5.js';
import ch6 from './ch6.js';
import ch7 from './ch7.js';
import ch8 from './ch8.js';
import ch9 from './ch9.js';
import ch10 from './ch10.js';
import ch11 from './ch11.js';
import ch12 from './ch12.js';
import ch13 from './ch13.js';
import ch14 from './ch14.js';
import ch15 from './ch15.js';
import ch16 from './ch16.js';
import ch17 from './ch17.js';
import ch18 from './ch18.js';
import ch19 from './ch19.js';
import ch20 from './ch20.js';
import ch21 from './ch21.js';
import ch22 from './ch22.js';
import ch23 from './ch23.js';
import ch24 from './ch24.js';
import ch25 from './ch25.js';
import ch26 from './ch26.js';
import ch27 from './ch27.js';
import ch28 from './ch28.js';
import ch29 from './ch29.js';
import ch30 from './ch30.js';

const SETS = { ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8, ch9, ch10, ch11, ch12, ch13, ch14, ch15, ch16, ch17, ch18, ch19, ch20, ch21, ch22, ch23, ch24, ch25, ch26, ch27, ch28, ch29, ch30 };

export function animShot(name) {
  const [set, shot] = String(name || '').split('/');
  return (SETS[set] && SETS[set][shot]) || null;
}
