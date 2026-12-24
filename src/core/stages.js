// The game loads in three stages. The front page and Today's Dive come first
// (main.js). Then, behind the front page:
//   'arena'      The Deep Archive
//   'adventure'  everything else (adventure.js)
//
//   need('arena')       starts it if needed. A promise: rejects if it did not load,
//                       and calling need again tries again
//   isReady('arena')    is it there already?
//   onReady('adventure', fn)   runs fn when it is, without starting it
//   hurry(true)         someone is waiting: paint in big bites

const jobs = {}, done = new Set(), waiting = [];
let boot = null, rushed = false, painted = false;

export const setLoader = scene => { boot = scene; };
export const hurry = on => { rushed = on; };
export const isRushed = () => rushed;
export const isReady = name => done.has(name);

export function onReady(name, fn) {
  if (done.has(name)) fn(); else waiting.push([name, fn]);
}

export function need(name) {
  if (!jobs[name]) {
    jobs[name] = run[name]().then(() => {
      done.add(name);
      waiting.filter(w => w[0] === name).forEach(w => w[1]());
    }).catch(err => { delete jobs[name]; throw err; });
  }
  return jobs[name];
}

const run = {
  async arena() {
    const [m] = await Promise.all([import('../arena/ArchiveScene.js'), boot.pictures(key => key.startsWith('hero_'))]);
    await addScenes([m.default]);
  },

  async adventure() {
    // One after the other: they share one loader, and the Archive is smaller.
    await need('arena').catch(() => {});
    const m = await import('../adventure.js');
    if (!painted) { await addScenes(m.PAINTERS); painted = true; }
    await boot.lists();
    await boot.pictures(() => true);
    await boot.paint(m.paintSteps(boot, boot.cache.json.get('npcs')));
    await addScenes(m.SCENES);
    m.initProgress();
  }
};

// Phaser may keep new scenes back until its next step. Two steps later they are all
// in, and those that start by themselves have done their work.
async function addScenes(list) {
  list.forEach(S => boot.game.scene.add('', S, false));
  for (let i = 0; i < 2; i++) await new Promise(r => boot.game.events.once('poststep', r));
}
