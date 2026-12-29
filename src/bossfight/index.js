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
import ch9 from './bosses/ch9.js';
import ch9art from './bosses/ch9art.js';
import ch10 from './bosses/ch10.js';
import ch10art from './bosses/ch10art.js';
import ch11 from './bosses/ch11.js';
import ch11art from './bosses/ch11art.js';
import ch12 from './bosses/ch12.js';
import ch12art from './bosses/ch12art.js';
import ch13 from './bosses/ch13.js';
import ch13art from './bosses/ch13art.js';
import ch14 from './bosses/ch14.js';
import ch14art from './bosses/ch14art.js';
import ch15 from './bosses/ch15.js';
import ch15art from './bosses/ch15art.js';
import ch16 from './bosses/ch16.js';
import ch16art from './bosses/ch16art.js';
import ch17 from './bosses/ch17.js';
import ch17art from './bosses/ch17art.js';
import ch18 from './bosses/ch18.js';
import ch18art from './bosses/ch18art.js';
import ch19 from './bosses/ch19.js';
import ch19art from './bosses/ch19art.js';
import ch20 from './bosses/ch20.js';
import ch20art from './bosses/ch20art.js';
import ch21 from './bosses/ch21.js';
import ch21art from './bosses/ch21art.js';
import ch22 from './bosses/ch22.js';
import ch22art from './bosses/ch22art.js';
import ch23 from './bosses/ch23.js';
import ch23art from './bosses/ch23art.js';
import ch24 from './bosses/ch24.js';
import ch24art from './bosses/ch24art.js';
import ch25 from './bosses/ch25.js';
import ch25art from './bosses/ch25art.js';
import ch26 from './bosses/ch26.js';
import ch26art from './bosses/ch26art.js';
import ch27 from './bosses/ch27.js';
import ch27art from './bosses/ch27art.js';
import ch28 from './bosses/ch28.js';
import ch28art from './bosses/ch28art.js';
import ch29 from './bosses/ch29.js';
import ch29art from './bosses/ch29art.js';
import ch30 from './bosses/ch30.js';
import ch30art from './bosses/ch30art.js';

export const BOSSES = Object.fromEntries([[ch1, ch1art], [ch2, ch2art], [ch3, ch3art], [ch4, ch4art], [ch5, ch5art], [ch6, ch6art], [ch7, ch7art], [ch8, ch8art], [ch9, ch9art], [ch10, ch10art], [ch11, ch11art], [ch12, ch12art], [ch13, ch13art], [ch14, ch14art], [ch15, ch15art], [ch16, ch16art], [ch17, ch17art], [ch18, ch18art], [ch19, ch19art], [ch20, ch20art], [ch21, ch21art], [ch22, ch22art], [ch23, ch23art], [ch24, ch24art], [ch25, ch25art], [ch26, ch26art], [ch27, ch27art], [ch28, ch28art], [ch29, ch29art], [ch30, ch30art], [ch29, ch29art]].map(([def, art]) => [def.id, { def, art }]));
export const hasBossFight = id => !!BOSSES[id];

// ?boss=3 opens chapter 3's fight straight away, for testing.
export const askedBoss = () => {
  const n = new URLSearchParams(location.search).get('boss');
  return n ? Object.keys(BOSSES).find(id => id.startsWith(`ch${n}-`)) || null : null;
};
