// Loads the chapter list and the asset manifest, then fills in placeholder
// art for every sprite the manifest does not provide.

import { fitCamera } from '../core/pixel.js';
import { makePlaceholders } from '../core/textures.js';
import { makePeople } from '../core/people.js';
import { txt } from '../core/ui.js';
import { W, H } from '../config.js';

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    this.load.json('chapterIndex', 'data/chapters/index.json');
    this.load.json('manifest', 'assets/manifest.json');
  }

  create() {
    fitCamera(this);
    txt(this, W / 2, H / 2, 'Loading...', { ox: 0.5, oy: 0.5 });

    const manifest = this.cache.json.get('manifest') || {};
    const images = manifest.images || {};
    const sheets = manifest.sheets || {};   // spritesheets: { key: { file, w, h } }
    const atlases = manifest.atlases || {}; // art kit atlases: { key: { image, json } }
    const keys = Object.keys(images).concat(Object.keys(sheets), Object.keys(atlases));
    const done = () => {
      makePeople(this);          // first, so these win over the older 16x16 placeholders
      makePlaceholders(this);
      this.scene.start('Menu');
    };
    if (!keys.length) { done(); return; }
    Object.keys(images).forEach(key => this.load.image(key, 'assets/' + images[key]));
    Object.entries(sheets).forEach(([key, sh]) => this.load.spritesheet(key, 'assets/' + sh.file, { frameWidth: sh.w, frameHeight: sh.h }));
    Object.entries(atlases).forEach(([key, a]) => this.load.atlas(key, 'assets/' + a.image, 'assets/' + a.json));
    this.load.once('complete', done);
    this.load.start();
  }
}
