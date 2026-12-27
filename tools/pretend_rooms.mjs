// The game served with a pretend Firebase that lives in the page around it (the same
// one tools/test_rooms.mjs uses), so 2 to 4 whole copies can share a room offline.
//   node tools/pretend_rooms.mjs 8391    then open /boss_rooms?boss=3&n=4
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.css': 'text/css' };

// The page around the games: the pretend database.
const PARENT = `<!doctype html><body style="margin:0;background:#000;display:grid;grid-template-columns:repeat(2,480px)"><script>
const tree = {}, subs = [], drops = {}; let n = 0; const LAG = 60;
const seg = p => p.split('/').filter(Boolean), clone = v => v === undefined ? null : JSON.parse(JSON.stringify(v));
const read = p => seg(p).reduce((o, k) => (o == null ? undefined : o[k]), tree);
const time = v => { if (v && typeof v === 'object') { if (v['.sv']) return Date.now(); for (const k in v) v[k] = time(v[k]); } return v; };
function allowed(uid, p, v) {                      // the rules in firebase-rules.json that matter here
  const [r, code, a, id] = seg(p), host = (read('rooms/' + code + '/meta') || {}).hostId;
  if (host === uid) return true;
  if (a === 'meta') return !host && v && v.hostId === uid;
  if (a === 'players') return id === uid;
  if (a === 'actions') return typeof v === 'string' && v.length < 800 && !read(p) && !!read('rooms/' + code + '/players/' + uid);
  return false;
}
window.denied = []; window.writes = 0;
function put(uid, p, v) {
  if (!allowed(uid, p, v)) { denied.push(uid + ' ' + p); return Promise.reject(new Error('PERMISSION_DENIED ' + p)); }
  writes++; v = time(clone(v));
  const k = seg(p), last = k.pop(); let o = tree;
  for (const s of k) { if (o[s] == null || typeof o[s] !== 'object') o[s] = {}; o = o[s]; }
  if (v == null) { delete o[last]; for (let i = k.length; i > 0; i--) { const q = k.slice(0, i).join('/'), h = read(q); if (h && !Object.keys(h).length) { const kk = k.slice(0, i), l = kk.pop(); delete kk.reduce((x, s) => x[s], tree)[l]; } } } else o[last] = v;
  tell(p); return new Promise(r => setTimeout(r, LAG));
}
function tell(p) { for (const s of [...subs]) if ((p + '/').startsWith(s.p + '/') || (s.p + '/').startsWith(p + '/')) setTimeout(() => { if (!s.off) s.fire(); }, LAG + Math.random() * 60); }
const snap = (key, v) => ({ key, val: () => clone(v), exists: () => v != null });
window.apiFor = uid => ({
  getDatabase: () => ({}), ref: (db, p) => p || '', serverTimestamp: () => ({ '.sv': 'timestamp' }),
  get: p => new Promise(r => setTimeout(() => r(snap('', clone(read(p)))), LAG)),
  set: (p, v) => put(uid, p, v), remove: p => put(uid, p, null),
  update: (p, v) => Promise.all(Object.keys(v).map(k => put(uid, p + '/' + k, v[k]))),
  push: (p, v) => put(uid, p + '/k' + String(++n).padStart(8, '0'), v),
  onDisconnect: p => ({ remove: () => { (drops[uid] = drops[uid] || []).push(p); return Promise.resolve(); } }),
  onValue: (p, f) => { let was; const s = { p, fire: () => { const v = JSON.stringify(read(p) ?? null); if (v === was) return; was = v; f(snap(p.split('/').pop(), JSON.parse(v))); } }; subs.push(s); setTimeout(() => { if (!s.off) s.fire(); }, LAG); return () => { s.off = 1; }; },
  onChildAdded: (p, f) => { const seen = new Set(), s = { p, fire: () => { const v = read(p) || {}; for (const k of seen) if (!(k in v)) seen.delete(k); for (const k of Object.keys(v).sort()) if (!seen.has(k)) { seen.add(k); f(snap(k, v[k])); } } }; subs.push(s); setTimeout(() => { if (!s.off) s.fire(); }, LAG); return () => { s.off = 1; }; }
});
window.cut = uid => { document.getElementById(uid).remove(); for (const p of drops[uid] || []) put(uid, p, null).catch(() => {}); };   // the tab closes
</script></body>`;
const API = ['getDatabase', 'ref', 'serverTimestamp', 'get', 'set', 'remove', 'update', 'push', 'onDisconnect', 'onValue', 'onChildAdded'];
const FAKE = {
  'firebase-app.js': 'export const initializeApp = () => ({});',
  'firebase-auth.js': 'export const getAuth = () => ({}), browserSessionPersistence = {}, setPersistence = async () => {}, signInAnonymously = async () => ({ user: { uid: window.name } });',
  'firebase-database.js': `const a = parent.apiFor(window.name); export const { ${API.join(', ')} } = a;`
};
export const server = port => new Promise(done => { const s = http.createServer((q, res) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), fake = u.startsWith('/vendor/firebase/') && FAKE[path.basename(u)];
  if (u === '/boss_rooms') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(PARENT.replace('</body>', '<script src="/tools/boss_rooms.js"></script></body>')); }
  if (u === '/parent') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(PARENT); }
  if (fake) { res.writeHead(200, { 'content-type': 'text/javascript' }); return res.end(fake); }
  fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': TYPES[path.extname(u)] || 'application/octet-stream' }); res.end(d); });
});
s.listen(port || 0, '127.0.0.1', () => done(s)); });

if (import.meta.url === pathToFileURL(process.argv[1]).href) { const s = await server(+process.argv[2]); console.log('ready on ' + s.address().port); }
