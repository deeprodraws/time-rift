// Opens the first screen, then stays on unseen as the loader for the later stages
// (core/stages.js): it holds the file list, fetches pictures and does the painting.

import { firstScene } from '../front.js';
import { topPainted } from '../arena/shaftjobs.js';
import { need, onReady, setLoader, hurry, isRushed } from '../core/stages.js';

const MANIFEST = ['json', 'manifest', 'assets/manifest.json'];
const QUIET = 5, HURRIED = 60;      // milliseconds of painting a frame

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  async create() {
    this.scene.setVisible(false);
    setLoader(this);
    const demo = window.TR_DEMO === 'codex', first = firstScene(location.search);
    const boss = /[?&]boss=\d/.test(location.search);     // ?boss=3: straight to that chapter's fight, for testing
    const say = (pct, text) => window.trLoad && window.trLoad(pct, text);
    try {
      if (demo || boss || first !== 'Front') {
        hurry(true);
        say(60, 'Opening the rift...');
        await need('adventure');
        hurry(false);
        if (demo) (await import('../progress/demo.js')).startCodexDemo(this);
        else if (!(boss && await this.openBoss())) this.scene.start(first);
      } else {
        say(70, 'Loading pictures...');
        const data = ['entries', 'prompts'].map(n => ['json', 'arena' + n[0].toUpperCase() + n.slice(1), `data/arena/${n}.json`]);
        await this.fetch([MANIFEST, ...data]);       // the dive's questions, before it opens
        await Promise.all([this.pictures(key => key === 'buddies'), topPainted()]);
        this.scene.launch(first);
        onReady('adventure', () => this.scene.stop());      // its work is done
      }
    } catch (err) {
      console.error(err);
      say(100, 'The game did not load. Check your internet, then reload the page.');
      return;
    }
    if (window.trLoaded) window.trLoaded();
  }

  // Imported here, because the front page must not pull in the fights.
  async openBoss() {
    const [{ askedBoss }, { startChapter }] = await Promise.all([import('../bossfight/index.js'), import('../core/launch.js')]);
    const meta = this.cache.json.get('chapterIndex').chapters.find(c => c.id === askedBoss());
    if (meta) await startChapter(this, meta, 'knight', { story: false });
    return !!meta;
  }

  // ---------- files ----------

  // The adventure's lists.
  async lists() {
    await this.fetch([['json', 'chapterIndex', 'data/chapters/index.json'], ['json', 'riftMap', 'assets/rift/rift.json']]);
  }

  // The manifest's pictures whose key passes the test.
  async pictures(test) {
    await this.fetch([MANIFEST]);
    const { images = {}, sheets = {} } = this.cache.json.get('manifest') || {};   // sheets: { key: { file, w, h } }
    const want = [
      ...Object.entries(images).map(([key, file]) => ['image', key, 'assets/' + file]),
      ...Object.entries(sheets).map(([key, s]) => ['spritesheet', key, 'assets/' + s.file, { frameWidth: s.w, frameHeight: s.h }])
    ];
    await this.fetch(want.filter(([, key]) => test(key)));
  }

  // Load what is not here yet. What fails is tried once more. One missing picture is
  // no disaster (it gets painted), but a missing list is, and so is getting nothing.
  async fetch(list) {
    const missing = () => list.filter(([type, key]) => !(type === 'json' ? this.cache.json : this.textures).exists(key));
    const start = missing().length;
    for (let go = 0; go < 2 && missing().length; go++) {
      await new Promise(done => {
        missing().forEach(([type, ...args]) => this.load[type](...args));
        this.load.once('complete', done);
        this.load.start();
      });
    }
    const lost = missing();
    if ((start && lost.length === start) || lost.some(([type]) => type === 'json')) throw new Error('did not load: ' + lost[0][2]);
  }

  // ---------- painting ----------

  paint(steps) {
    return new Promise((resolve, reject) => { this.job = { steps, resolve, reject }; });
  }

  update() {
    const job = this.job;
    if (!job) return;
    const until = performance.now() + (isRushed() ? HURRIED : QUIET);
    try {
      while (performance.now() < until) if (job.steps.next().done) { this.job = null; job.resolve(); return; }
    } catch (err) { this.job = null; job.reject(err); }
  }
}
