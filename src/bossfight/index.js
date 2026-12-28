// Which chapters use Break the Boss. Add a chapter here once its questions
// (bosses/chN.js) and pictures (bosses/chNart.js) are ready.

import ch1 from './bosses/ch1.js';
import ch1art from './bosses/ch1art.js';
import ch2 from './bosses/ch2.js';
import ch2art from './bosses/ch2art.js';
import ch3 from './bosses/ch3.js';
import ch3art from './bosses/ch3art.js';
import ch4 from './bosses/ch4.js';
import ch4art from './bosses/ch4art.js';
import ch5 from './bosses/ch5.js';
import ch5art from './bosses/ch5art.js';
import ch6 from './bosses/ch6.js';
import ch6art from './bosses/ch6art.js';
import ch7 from './bosses/ch7.js';
import ch7art from './bosses/ch7art.js';
import ch8 from './bosses/ch8.js';
import ch8art from './bosses/ch8art.js';
import ch15 from './bosses/ch15.js';
import ch15art from './bosses/ch15art.js';

export const BOSSES = Object.fromEntries([[ch1, ch1art], [ch2, ch2art], [ch3, ch3art], [ch4, ch4art], [ch5, ch5art], [ch6, ch6art], [ch7, ch7art], [ch8, ch8art], [ch15, ch15art]].map(([def, art]) => [def.id, { def, art }]));
export const hasBossFight = id => !!BOSSES[id];

// ?boss=3 opens chapter 3's fight straight away, for testing.
export const askedBoss = () => {
  const n = new URLSearchParams(location.search).get('boss');
  return n ? Object.keys(BOSSES).find(id => id.startsWith(`ch${n}-`)) || null : null;
};
