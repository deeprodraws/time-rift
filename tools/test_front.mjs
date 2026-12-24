// The front page must stay light: it may not import the adventure, and index.html
// names its files up front so they all download at once.
//   node tools/test_front.mjs        --write puts the right list in index.html
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const seen = new Set();
(function follow(f) {
  if (seen.has(f)) return;
  seen.add(f);
  const code = fs.readFileSync(path.join(root, f), 'utf8');
  for (const m of code.matchAll(/^(?:import|export)\s(?:[^;'"]*?\sfrom\s*)?['"](\.[^'"]+)['"]/gm)) follow(path.posix.join(path.posix.dirname(f), m[1]));
})('src/main.js');

const heavy = [...seen].filter(f => /chapters\/|cutscenes\/|adventure|ArchiveScene|fight\/|progress\//.test(f));
assert.deepEqual(heavy, [], 'the front page pulls in the adventure');
assert.ok(seen.size < 40, seen.size + ' files on the front page');

const page = path.join(root, 'index.html'), html = fs.readFileSync(page, 'utf8'), nl = html.includes('\r\n') ? '\r\n' : '\n';
const block = ['<!-- front page files, written by tools/test_front.mjs --write -->', ...[...seen].filter(f => f !== 'src/main.js').sort().map(f => `<link rel="modulepreload" href="${f}">`), '<!-- end -->'].map(l => '  ' + l).join(nl);
const old = /  <!-- front page files[\s\S]*?<!-- end -->/;
if (process.argv.includes('--write')) fs.writeFileSync(page, old.test(html) ? html.replace(old, block) : html.replace('</head>', block + nl + '</head>'));
assert.equal((fs.readFileSync(page, 'utf8').match(old) || [''])[0], block, 'index.html lists other files: run with --write');
console.log(seen.size + ' files. All passed');
