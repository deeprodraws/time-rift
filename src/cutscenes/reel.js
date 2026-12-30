// Blender picture sheets for cutscenes ("reels"). How they are made: tools/blender_cutscene/RECIPE.md.
//
// A reel is a grid of 240 x 135 pictures, 12 a second, drawn at twice the size so
// each of its pixels fills 2 x 2 on the 480 x 270 screen. It plays through once and
// (Chapter 18 on: w: 480 is real pixel art at the game's own size, and rate: 2 / 3 is 8 pictures a second. See pixelart.py.)
// then repeats its last part (from `intro` on) for as long as the caption stays up.
//
// The sheets load when their cutscene starts and are thrown away when it ends. If one
// cannot load, the shot falls back to its older, fully drawn version.

const DIR = 'assets/cutscenes/', BEAT = 1000 / 12, WAIT = 15000;

const REELS = {
  c16_storm: { file: 'ch16/storm.png', n: 38, intro: 38 },
  c16_cape: { file: 'ch16/cape.png', n: 93, intro: 57 },
  c16_deck: { file: 'ch16/deck.png', n: 48, intro: 0 },
  c16_market: { file: 'ch16/market.png', n: 112, intro: 28 },
  c16_harbor: { file: 'ch16/harbor.png', n: 76, intro: 52 },
  c16_sparks: { file: 'ch16/sparks.png', n: 31, h: 116 },
  c17_garden: { file: 'ch17/garden.png', n: 47, intro: 47 },
  c17_salon: { file: 'ch17/salon.png', n: 82, intro: 46 },
  c17_america: { file: 'ch17/america.png', n: 44, intro: 44 },
  c17_revolt: { file: 'ch17/revolt.png', n: 60, intro: 24 },
  c17_mill: { file: 'ch17/mill.png', n: 72, intro: 36 },
  c17_paris: { file: 'ch17/paris.png', n: 76, intro: 52 },
  c18_zulu: { file: 'ch18/zulu.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c18_london: { file: 'ch18/london.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c18_tradenear: { file: 'ch18/tradenear.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c18_trade: { file: 'ch18/trade.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c18_plasseynear: { file: 'ch18/plasseynear.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c18_plassey: { file: 'ch18/plassey.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c18_railsnear: { file: 'ch18/railsnear.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c18_rails: { file: 'ch18/rails.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c18_batavia: { file: 'ch18/batavia.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c18_batrift: { file: 'ch18/batrift.png', n: 51, intro: 35, w: 480, rate: 2 / 3 },
  c19_hillnear: { file: 'ch19/hillnear.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c19_hill: { file: 'ch19/hill.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c19_seanear: { file: 'ch19/seanear.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c19_sea: { file: 'ch19/sea.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c19_spainnear: { file: 'ch19/spainnear.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c19_spain: { file: 'ch19/spain.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c19_dolnear: { file: 'ch19/dolnear.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c19_dol: { file: 'ch19/dol.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c19_dolrift: { file: 'ch19/dolrift.png', n: 51, intro: 35, w: 480, rate: 2 / 3 },
  c20_list: { file: 'ch20/list.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c20_exam: { file: 'ch20/exam.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c20_taiping: { file: 'ch20/taiping.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c20_windownear: { file: 'ch20/windownear.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c20_window: { file: 'ch20/window.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c20_yard: { file: 'ch20/yard.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c20_nilenear: { file: 'ch20/nilenear.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c20_nile: { file: 'ch20/nile.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c20_gate: { file: 'ch20/gate.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c20_gaterift: { file: 'ch20/gaterift.png', n: 51, intro: 35, w: 480, rate: 2 / 3 },
  c21_crimea: { file: 'ch21/crimea.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c21_crimeanear: { file: 'ch21/crimeanear.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c21_serfs: { file: 'ch21/serfs.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c21_edobaynear: { file: 'ch21/edobaynear.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c21_edobay: { file: 'ch21/edobay.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c21_peters: { file: 'ch21/peters.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c21_edo: { file: 'ch21/edo.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c21_crimrift: { file: 'ch21/crimrift.png', n: 51, intro: 35, w: 480, rate: 2 / 3 },
  c22_fleet: { file: 'ch22/fleet.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c22_sarajevo: { file: 'ch22/sarajevo.png', n: 54, intro: 30, w: 480, rate: 2 / 3 },
  c22_sarajevonear: { file: 'ch22/sarajevonear.png', n: 48, intro: 24, w: 480, rate: 2 / 3 },
  c22_depot: { file: 'ch22/depot.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c22_march: { file: 'ch22/march.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c22_trench: { file: 'ch22/trench.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c22_front: { file: 'ch22/front.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c22_frontrift: { file: 'ch22/frontrift.png', n: 51, intro: 35, w: 480, rate: 2 / 3 },
  c23_avenue: { file: 'ch23/avenue.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c23_club: { file: 'ch23/club.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c23_beam: { file: 'ch23/beam.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c23_mexico: { file: 'ch23/mexico.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c23_russia: { file: 'ch23/russia.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c23_china: { file: 'ch23/china.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c23_ticker: { file: 'ch23/ticker.png', n: 24, intro: 0, w: 480, rate: 2 / 3 },
  c23_cityrift: { file: 'ch23/cityrift.png', n: 51, intro: 35, w: 480, rate: 2 / 3 }
};
const texture = key => 'reel_' + key;

// A shot with two versions: `film` needs these reels, `drawn` is the backup.
export function withReels(keys, film, drawn) {
  const shot = A => (keys.every(k => A.scene.textures.exists(texture(k))) ? film : drawn)(A);
  shot.reels = keys;
  return shot;
}

// Called from a scene's preload() with the painters it is about to play.
export function loadReels(scene, painters) {
  scene.load.xhr.timeout = WAIT;
  const keys = [...new Set(painters.flatMap(p => (p && p.reels) || []))];
  for (const k of keys) if (!scene.textures.exists(texture(k))) scene.load.spritesheet(texture(k), DIR + REELS[k].file, { frameWidth: REELS[k].w || 240, frameHeight: REELS[k].h || (REELS[k].w || 240) * 9 / 16 });
  scene.events.once('shutdown', () => keys.forEach(k => { if (scene.textures.exists(texture(k))) scene.textures.remove(texture(k)); }));
}

// Puts a reel on the stage. im.show(beat) shows the picture for that beat (1/12 second).
export function reel(A, key) {
  const R = REELS[key], im = A.add(A.scene.add.sprite(0, 0, texture(key), 0).setOrigin(0).setScale(480 / (R.w || 240))), rate = R.rate || 1;
  im.length = R.n / rate;
  im.show = beat => { const f = Math.floor(beat * rate); return im.setFrame(f < R.n ? Math.max(0, f) : R.intro < R.n ? R.intro + (f - R.intro) % (R.n - R.intro) : R.n - 1); };
  return im;
}
export const beatOf = t => Math.floor(t / BEAT);
