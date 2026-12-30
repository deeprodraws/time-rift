// Chapter 23's animated shots. Each is painted with the shared painters of
// scenery.js. How the look works: docs/cutscene-style.md

import { boom } from './ch23boom.js';                 // New York, 1928
import { revolution } from './ch23rev.js';            // Mexico, Russia, China
import { ticker, digits } from './ch23ticker.js';            // October 1929, the rift opens
import { banners, seal } from './ch23dark.js';        // the strongmen, then the storm
import { rect, poly, oval, blob, curve, stroke, onto, rnd } from '../core/anime.js';
import { W, H, ease, talkFace, eyes } from './kit.js';
import { head } from './ch21.js';
import { withReels, reel, beatOf } from './reel.js';
import { riftOver } from './riftfilm.js';

// ---------------------------------------------------------------- the people of the opening, close up

// Shoulders, neck, ears, face, nose and lips; `dress` paints the clothes and `top` the hair and hat.
function bust(A, key, o, dress, top) {
  return A.bake(key, 180, 200, c => {
    const { skin, shade, dark } = o, wide = o.wide ?? 0;
    poly(c, o.coat, curve([[20 - wide, 214], [30 - wide, 146], [54, 118], [78, 110], [104, 110], [128, 118], [150 + wide, 146], [160 + wide, 214]], true));
    onto(c, () => { poly(c, o.coat2, [[106, 100], [184, 100], [184, 214], [122, 214]]); stroke(c, o.coatLit, curve([[30 - wide, 172], [42, 136], [68, 118]]), 4, 2); });
    if (o.behind) o.behind(c);
    poly(c, shade, [[78, 90], [102, 90], [105, 116], [75, 116]]);
    dress(c);
    oval(c, shade, 57, 76, 6, 10); oval(c, shade, 123, 76, 6, 10); oval(c, dark, 57, 77, 2, 5);
    head(c, 90, 42, 110, 32, skin, shade, o.jaw ?? 0.52);
    onto(c, () => stroke(c, o.lit, curve([[63, 78], [66, 90], [74, 98]]), 3, 1));
    stroke(c, dark, curve([[88, 64], [85, 74], [84, 82]]), 2); poly(c, dark, [[83, 84], [90, 86], [97, 83], [91, 88]]);
    top(c);
  }, { outline: true });
}
const brows = (c, col, tilt = 0, w = 3) => { stroke(c, col, curve([[63, 63 - tilt], [74, 59], [86, 62 + tilt]]), w); stroke(c, col, curve([[94, 62 + tilt], [106, 59], [117, 63 - tilt]]), w); };

// A horseman of the Mexican revolution: straw sombrero, big mustache, belts of cartridges.
function rebel(A, blink) {
  return bust(A, `c23_rebel_${blink}`, { skin: '#c4885c', shade: '#9c6440', dark: '#74442c', lit: '#dca478', coat: '#ece0c8', coat2: '#bcac94', coatLit: '#fcf4e4', jaw: 0.6 }, c => {
    onto(c, () => {
      stroke(c, '#a89880', [[90, 122], [90, 214]], 2);
      for (const [x1, x2] of [[36, 136], [144, 44]]) {
        stroke(c, '#5c3824', [[x1, 128], [x2, 214]], 13); stroke(c, '#7c5030', [[x1 - 2, 124], [x2 - 2, 210]], 3);
        for (let k = 0.08; k < 1; k += 0.11) { const x = x1 + (x2 - x1) * k, y = 128 + 86 * k; rect(c, '#e0b048', x - 1, y - 6, 3, 9); rect(c, '#fce08c', x - 1, y - 6, 1, 4); }
      }
    });
    poly(c, '#b83c34', [[66, 108], [90, 118], [114, 108], [112, 122], [94, 140], [88, 140], [68, 122]]); poly(c, '#8c2830', [[94, 118], [114, 108], [112, 122], [94, 140]]);
  }, c => {
    blob(c, '#241814', [[58, 50], [66, 48], [65, 70], [59, 74]]); blob(c, '#241814', [[122, 50], [114, 48], [115, 70], [121, 74]]);
    eyes(c, 75, 105, 70, blink, { iris: '#3c2014', look: -2 }); brows(c, '#241814', -1, 4);
    stroke(c, '#7c3c30', [[82, 101], [98, 101]], 2);
    poly(c, '#241814', curve([[90, 90], [78, 90], [66, 98], [62, 106], [74, 102], [90, 97], [106, 102], [118, 106], [114, 98], [102, 90]], true)); stroke(c, '#4c342c', curve([[86, 92], [76, 94], [68, 100]]), 1);
    poly(c, '#d8b064', curve([[2, 38], [14, 28], [54, 36], [90, 40], [126, 36], [166, 28], [178, 38], [150, 51], [90, 54], [30, 51]], true));
    onto(c, () => { poly(c, '#a87c44', [[2, 42], [90, 49], [178, 42], [178, 64], [0, 64]]); stroke(c, '#f0d08c', curve([[8, 36], [50, 40], [80, 43]]), 2); });
    poly(c, '#d8b064', curve([[56, 40], [62, 18], [72, 6], [90, 3], [108, 6], [118, 18], [124, 40], [90, 44]], true));
    onto(c, () => { poly(c, '#a87c44', [[106, 0], [134, 0], [134, 48], [112, 48]]); poly(c, '#b83c34', [[50, 29], [90, 35], [130, 29], [130, 38], [90, 44], [50, 38]]); });
  });
}

// A factory woman of Petrograd: red kerchief, grey wool coat, snow on her shoulders.
function worker(A, blink) {
  return bust(A, `c23_worker_${blink}`, { skin: '#ecb898', shade: '#c48c78', dark: '#a06458', lit: '#fcd4b8', coat: '#5c6480', coat2: '#404864', coatLit: '#8490ac', jaw: 0.46 }, c => {
    onto(c, () => { stroke(c, '#343c54', [[92, 124], [94, 214]], 2); for (let y = 146; y < 214; y += 22) oval(c, '#c8b080', 86, y, 3, 3); for (let i = 0; i < 9; i++) rect(c, '#f0f4fc', 34 + i * 4, 134 - i * 2, 3, 2); });
    poly(c, '#8c94ac', [[62, 112], [90, 126], [118, 112], [128, 128], [94, 146], [54, 128]]); poly(c, '#6c748c', [[94, 126], [118, 112], [128, 128], [94, 146]]);
  }, c => {
    poly(c, '#d47c74', [[64, 84], [72, 82], [74, 90], [66, 92]]); poly(c, '#c0706c', [[108, 84], [115, 84], [114, 91], [107, 91]]);
    eyes(c, 75, 105, 70, blink, { iris: '#4c7ca0', look: 2 }); brows(c, '#7c4c2c', 0, 3);
    stroke(c, '#a84848', curve([[80, 97], [86, 95], [90, 97], [94, 95], [101, 97]]), 3); stroke(c, '#7c3038', [[81, 98], [100, 98]], 1); stroke(c, '#c86c64', [[85, 102], [96, 102]], 2);
    poly(c, '#c0843c', curve([[60, 62], [66, 44], [90, 38], [114, 44], [120, 62], [106, 50], [90, 46], [74, 50]], true));
    poly(c, '#d03c3c', curve([[52, 92], [54, 52], [66, 30], [90, 24], [114, 30], [126, 52], [128, 92], [120, 84], [118, 58], [104, 45], [90, 42], [76, 45], [62, 58], [60, 84]], true));
    onto(c, () => { poly(c, '#9c2838', [[108, 20], [134, 20], [134, 96], [118, 96], [118, 58]]); stroke(c, '#f07468', curve([[58, 60], [66, 40], [84, 30]]), 3, 1); });
    poly(c, '#d03c3c', [[56, 84], [62, 84], [84, 112], [92, 118], [84, 122]]); poly(c, '#9c2838', [[124, 84], [118, 84], [98, 112], [92, 118], [100, 122]]); poly(c, '#d03c3c', [[86, 114], [98, 114], [108, 134], [96, 130], [84, 136]]);
  });
}

// A student of Beijing in 1919: plain blue gown, round glasses, white scarf.
function student(A, blink) {
  return bust(A, `c23_student_${blink}`, { skin: '#ecbc90', shade: '#c8906c', dark: '#a06c50', lit: '#fcd8b0', coat: '#5c80b0', coat2: '#40608c', coatLit: '#88acd4', jaw: 0.5 }, c => {
    onto(c, () => { stroke(c, '#30507c', curve([[92, 122], [112, 136], [128, 170], [130, 214]]), 2); for (const [x, y] of [[108, 134], [126, 164], [130, 196]]) rect(c, '#e8dcc0', x - 4, y, 8, 3); });
    poly(c, '#f4ece0', [[64, 108], [90, 120], [116, 108], [120, 122], [92, 134], [60, 122]]); poly(c, '#c8c0bc', [[92, 120], [116, 108], [120, 122], [92, 134]]);
    poly(c, '#f4ece0', [[66, 122], [84, 128], [80, 196], [58, 192]]); stroke(c, '#c8c0bc', [[72, 130], [68, 188]], 2);
  }, c => {
    eyes(c, 75, 105, 71, blink, { iris: '#2c1c18', look: -2 }); brows(c, '#241c20', 0, 3);
    for (const x of [75, 105]) stroke(c, '#3c3438', curve([[x - 10, 71], [x - 7, 63], [x, 61], [x + 7, 63], [x + 10, 71], [x + 7, 79], [x, 81], [x - 7, 79], [x - 10, 71]]), 1); stroke(c, '#3c3438', [[85, 70], [95, 70]], 1); stroke(c, '#3c3438', [[65, 70], [58, 68]], 1); stroke(c, '#3c3438', [[115, 70], [122, 68]], 1);
    stroke(c, '#a05448', curve([[81, 98], [90, 96], [99, 98]]), 2); stroke(c, '#c87c68', [[86, 102], [95, 102]], 2);
    poly(c, '#28202c', curve([[56, 66], [54, 44], [64, 28], [86, 20], [110, 24], [124, 38], [126, 66], [119, 60], [114, 46], [98, 44], [80, 50], [66, 48], [62, 62]], true));
    onto(c, () => { stroke(c, '#5c5068', curve([[66, 40], [76, 30], [92, 27]]), 3, 1); });
  });
}

// A New York broker on the bad day: loose tie, damp forehead, eyes on the falling prices.
function broker(A, blink) {
  return bust(A, `c23_broker_${blink}`, { skin: '#ecb890', shade: '#c88c6c', dark: '#a06850', lit: '#fcd4b0', coat: '#4c5468', coat2: '#343c50', coatLit: '#747e96', jaw: 0.56 }, c => {
    onto(c, () => { poly(c, '#f0ece4', [[70, 108], [90, 176], [112, 108]]); poly(c, '#c0bcc4', [[92, 170], [112, 108], [100, 108]]); poly(c, '#384054', [[66, 108], [54, 132], [88, 196], [90, 176]]); poly(c, '#2c3444', [[114, 108], [126, 132], [94, 196], [91, 176]]); for (let x = 26; x < 160; x += 9) stroke(c, '#5c667c55', [[x, 130], [x + 2, 214]], 1); });
    poly(c, '#a83440', [[84, 128], [96, 126], [99, 136], [94, 172], [89, 178], [84, 170], [86, 138]]); poly(c, '#7c2434', [[92, 127], [96, 126], [99, 136], [94, 172], [90, 178]]);
    poly(c, '#fcf8f0', [[70, 106], [90, 122], [78, 134], [64, 114]]); poly(c, '#d0ccd0', [[112, 106], [92, 122], [102, 134], [118, 114]]);
  }, c => {
    eyes(c, 75, 105, 71, blink, { iris: '#4c6474', look: -3 }); brows(c, '#5c3420', -4, 3);
    stroke(c, '#c88c6c', curve([[74, 53], [90, 51], [106, 53]]), 1); stroke(c, '#c88c6c', curve([[78, 48], [90, 46], [102, 48]]), 1);
    oval(c, '#7c3434', 91, 98, 7, blink ? 3 : 5); rect(c, '#f0e4dc', 86, 94, 10, 2);
    for (const [x, y] of [[66, 58], [114, 54], [62, 88]]) { oval(c, '#c8e8f4', x, y, 1.6, 2.6); rect(c, '#ffffff', x - 1, y - 1, 1, 1); }
    poly(c, '#7c4828', curve([[57, 66], [54, 44], [64, 28], [86, 20], [112, 24], [124, 40], [123, 66], [117, 56], [113, 47], [98, 45], [78, 48], [66, 50], [63, 58]], true));
    onto(c, () => { stroke(c, '#ac7044', curve([[64, 40], [76, 29], [94, 26]]), 3, 1); poly(c, '#5c3420', [[108, 20], [130, 20], [130, 70], [118, 56]]); });
    stroke(c, '#7c4828', curve([[80, 38], [76, 44], [77, 50]]), 2);
  });
}

// ---------------------------------------------------------------- the opening over its Blender pixel art (tools/blender_cutscene/rift/ch23.py)

const slide = (from, to, k) => Math.round(from + (to - from) * k);
// Milliseconds since the caption box came up (-1 before): people walk in then, so it always hides their hands.
const onCaption = () => { let at = 0; return (t, say) => { if (!at && (say.talking || t > 4000)) at = t; return at ? t - at : -1; }; };
// Shows one picture of several and hides the rest.
const only = (all, one, t) => { for (const r of all) r.setVisible(r === one); one.show(beatOf(t)); };

function boomFilm(A) {
  const street = reel(A, 'c23_avenue'), club = reel(A, 'c23_club'), beam = reel(A, 'c23_beam'), all = [street, club, beam], CUT = 3800;
  let since = 0;
  return {
    tick(t, say) {
      if (say.line > 0 && !since) since = t || 1;
      const u = t - since;
      only(all, !since ? street : u < CUT ? club : beam, since ? u : t);      // jazz, then skyscrapers
    }
  };
}

function revolutionFilm(A) {
  const views = [reel(A, 'c23_mexico'), reel(A, 'c23_russia'), reel(A, 'c23_china')], CUT = 4200;
  const faces = [rebel, worker, student], people = faces.map(f => A.image(f(A, 0), 490, 72).setVisible(false));
  people[1].setTint(0xe8e4fc, 0xfcf0f0, 0xb8bcdc, 0xd4c8d8);      // blue winter evening
  const snow = A.live((c, f) => {
    const r = rnd(29);
    for (let i = 0; i < 90; i++) { const v = 1.1 + r() * 1.8, x = (r() * 520 + Math.sin(f / 14 + i) * 6 - f * 0.4 + 52000) % 520 - 20, y = (r() * 300 + f * v) % 300 - 15; rect(c, '#f4f6ff', x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
  });
  const up = onCaption();
  return {
    tick(t, say) {
      const u = up(t, say), n = Math.max(0, Math.min(2, Math.floor(u / CUT)));      // Mexico, Russia, China
      only(views, views[n], t);
      snow.setVisible(n === 1);
      people.forEach((p, i) => {
        p.setVisible(u >= 0 && i === n);
        if (i === n) p.setTexture(faces[i](A, talkFace(t, false, i + 1)[1])).setPosition(slide(490, 304, ease((u - i * CUT - (i === 1 ? 1600 : 250)) / 800)), Math.round(74 + Math.sin(t / 900 + i)));
      });
    }
  };
}

function tickerFilm(A) {
  const floor = reel(A, 'c23_ticker');
  // prices on the big board, falling faster and faster (the rows are drawn once, and each number is drawn once and reused)
  const slots = Array.from({ length: 36 }, (_, i) => [60 + Math.floor(i / 6) * 61, 26 + (i % 6) * 11]), made = {};
  const rows = A.image(A.bake('c23_board', W, H, c => slots.forEach(([x, y], i) => {
    rect(c, '#343a3c', x, y, 54, 9); rect(c, '#8c8468', x + 3, y + 3, 9 + (i * 5) % 9, 1); rect(c, '#8c8468', x + 3, y + 5, 6 + (i * 7) % 11, 1);
  })), 0, 0);
  const price = (v, hot) => made[v + (hot ? 'h' : '')] ??= (() => {
    const o = document.createElement('canvas'); o.width = 22; o.height = 5; const c = o.getContext('2d');
    digits(c, v, 0, 0, hot ? '#ff6c5c' : '#fcd070'); poly(c, hot ? '#ff6c5c' : '#c84840', [[15, 0], [22, 0], [18, 5]]); return o;
  })();
  const board = A.live((c, f) => slots.forEach(([x, y], i) => c.drawImage(price(Math.max(3, 98 - (i * 23) % 37 - Math.floor(Math.pow(f, 1.25) * (1 + (i % 4)) / 22)), (f + i * 5) % 14 < 4), x + 27, y + 2)));
  const man = A.image(broker(A, 0), 490, 74).setVisible(false);
  const rift = riftOver(A, 'c23_cityrift', 0xd0bcf0), up = onCaption();
  rift.back.setVisible(false);
  let since = 0;
  return {
    tick(t, say) {
      if (say.line > 0 && !since) { since = t || 1; for (const o of [floor, rows, board, man]) o.setVisible(false); }
      if (since) { rift.tick(t - since); return; }
      const u = up(t, say);
      floor.show(beatOf(t));
      man.setVisible(u > 1200).setTexture(broker(A, talkFace(t, false, 4)[1])).setPosition(slide(490, 306, ease((u - 1200) / 800)), Math.round(74 + Math.sin(t / 700)));
    }
  };
}

export default {
  boom: withReels(['c23_avenue', 'c23_club', 'c23_beam'], boomFilm, boom),
  revolution: withReels(['c23_mexico', 'c23_russia', 'c23_china'], revolutionFilm, revolution),
  ticker: withReels(['c23_ticker', 'c23_cityrift', 'c16_sparks'], tickerFilm, ticker),
  banners, seal
};
