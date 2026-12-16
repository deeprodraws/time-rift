// Builds the watch page into the folder given (default /home/user/watchsite).
// Needs esbuild where node can find it (npm i --no-save esbuild).
//   node tools/watch/build.mjs [out]
//   node tools/watch/build.mjs sim [file]   (then ONLY=ch20 node file runs one fight)
import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const out = path.resolve(process.argv[2] || '/home/user/watchsite');

// The bots read the bosses' state, so give each boss file a way to hand it over.
const peek = {
  name: 'peek',
  setup(b) {
    b.onLoad({ filter: /(admiral|overseer|marble|architect|divider|stalemate|general|drawer|leviathan|caudillo|engines|axis|dragon|warden|storm)\.js$/ }, args => ({
      contents: fs.readFileSync(args.path, 'utf8') + '\nexport const __ST = () => ST;\n',
      loader: 'js'
    }));
  }
};
if (process.argv[2] === 'sim') {
  await build({ entryPoints: [path.join(root, 'tools/watch/sim.js')], bundle: true, format: 'esm', platform: 'node', outfile: process.argv[3] || '/tmp/watchsim.mjs', plugins: [peek], logLevel: 'warning' });
  process.exit(0);
}
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: [path.join(root, 'tools/watch/watch.js')], bundle: true, format: 'esm', outfile: path.join(out, 'watch.js'), plugins: [peek], logLevel: 'warning' });

const copy = rel => { const to = path.join(out, rel); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(root, rel), to); };
// Only the two heroes on show: a smaller manifest, and their pictures. Phaser comes from cdnjs.
const man = JSON.parse(fs.readFileSync(path.join(root, 'assets/manifest.json'), 'utf8'));
const keep = k => /^(hero_)?(knight|archer)(_|$)/.test(k);
const small = { images: {}, sheets: {} };
for (const [k, v] of Object.entries(man.images || {})) if (keep(k)) { small.images[k] = v; copy('assets/' + v); }
for (const [k, v] of Object.entries(man.sheets || {})) if (keep(k)) { small.sheets[k] = v; copy('assets/' + v.file); }
fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
fs.writeFileSync(path.join(out, 'assets/manifest.json'), JSON.stringify(small, null, 1));
fs.mkdirSync(path.join(out, 'data/chapters'), { recursive: true });
fs.writeFileSync(path.join(out, 'data/chapters/index.json'), '{"chapters":[]}');
fs.copyFileSync(path.join(root, 'tools/watch/index.html'), path.join(out, 'index.html'));
console.log('built', out);
