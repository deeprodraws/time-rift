// Loads the chapter list and the asset manifest, then fills in placeholder
// art for every sprite the manifest does not provide.

import { fitCamera } from '../core/pixel.js';
import { makePlaceholders } from '../core/textures.js';
import { makePeople } from '../core/people.js';
import { txt } from '../core/ui.js';
import { W, H } from '../config.js';
import { askedBoss } from '../bossfight/index.js';
import { startChapter } from '../core/launch.js';

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    this.load.json('chapterIndex', 'data/chapters/index.json');
    this.load.json('manifest', 'assets/manifest.json');
    this.load.json('npcs', 'assets/people/npcs.json');
    this.load.json('riftMap', 'assets/rift/rift.json');
    this.load.image('keeper', 'assets/people/keeper.png');   // PixelLab, the Codex's Lantern Keeper
  }

  create() {
    fitCamera(this);
    txt(this, W / 2, H / 2, 'Loading...', { ox: 0.5, oy: 0.5 });

    const manifest = this.cache.json.get('manifest') || {};
    const images = manifest.images || {};
    const sheets = manifest.sheets || {};   // spritesheets: { key: { file, w, h } }
    const keys = Object.keys(images).concat(Object.keys(sheets));
    const npcs = this.cache.json.get('npcs');   // PixelLab characters, see tools/import_npcs.py
    const done = () => {
      if (npcs) addCharacters(this, npcs);   // before any painted art, which skips keys that exist
      makePeople(this);          // first, so these win over the older 16x16 placeholders
      makePlaceholders(this);
      if (window.TR_DEMO === 'codex') import('../progress/demo.js').then(m => m.startCodexDemo(this));
      else if (askedBoss()) startChapter(this, this.cache.json.get('chapterIndex').chapters.find(c => c.id === askedBoss()), 'knight', { story: false });
      else this.scene.start('Menu');
      if (window.trLoaded) window.trLoaded();
    };
    if (!keys.length && !npcs) { done(); return; }
    window.trLoad && window.trLoad(50, 'Loading pictures...');
    Object.keys(images).forEach(key => this.load.image(key, 'assets/' + images[key]));
    Object.entries(sheets).forEach(([key, sh]) => this.load.spritesheet(key, 'assets/' + sh.file, { frameWidth: sh.w, frameHeight: sh.h }));
    if (npcs) this.load.image('npcSheet', 'assets/people/npcs.png?v=' + npcs.v);
    this.load.on('progress', v => window.trLoad && window.trLoad(50 + v * 50, 'Loading pictures...'));
    this.load.once('complete', done);
    this.load.start();
  }
}

// One picture holds every character, a row each, so hundreds cost one download.
// A row that is missing or cut off is skipped and the chapter paints its own.
function addCharacters(scene, { w, h, keys }) {
  if (!scene.textures.exists('npcSheet')) return;
  const sheet = scene.textures.get('npcSheet').getSourceImage();
  keys.forEach((key, row) => {
    if ((row + 1) * h > sheet.height) return;
    ['', '_w', '_u', '_uw'].forEach((suffix, col) => {
      if (scene.textures.exists(key + suffix)) return;
      const t = scene.textures.createCanvas(key + suffix, w, h);
      t.getContext().drawImage(sheet, col * w, row * h, w, h, 0, 0, w, h);
      t.refresh();
    });
  });
}
