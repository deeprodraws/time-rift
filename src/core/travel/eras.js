// Which eras (outdoor areas) of a chapter the anchors can reach: only those already visited.
// A visit is a story flag, been_<area id>, so in a multiplayer room it is shared like the
// quests are (net/Progress.js) and goes away with them after "Start over".
const TILE = 16, trees = new WeakMap();
const flag = id => 'been_' + id;

// The way to every area from the start of the chapter: id -> { from, at: the exit you come out of }.
function ways(S) {
  const w = S.world;
  if (trees.has(w)) return trees.get(w);
  const got = { [w.start]: { from: null, at: null } }, q = [w.start];
  for (let i = 0; i < q.length; i++) for (const x of Object.values(w.areas[q[i]].exits || {})) {
    if (x.to && w.areas[x.to] && !got[x.to]) { got[x.to] = { from: q[i], at: x.at }; q.push(x.to); }
  }
  trees.set(w, got);
  return got;
}

// Every time an area opens. `loaded` is the first one after the game was loaded: a save from
// before eras were remembered has no visits yet, but whoever stands in an area has walked every
// step from the start to it. (Not later: after the host's "Start over" the visits are gone on purpose.)
export function markVisit(S, loaded) {
  const f = S.state.flags, way = ways(S), old = loaded && !Object.keys(f).some(k => k.startsWith('been_'));
  const been = old ? [...Object.keys(S.state.anchors || {}), S.state.area] : [S.state.area];
  for (let id of been) for (; id && way[id]; id = old ? way[id].from : null) if (!f[flag(id)]) f[flag(id)] = 1;
}

// In story order: { id, place, when, known, here, friends: [names] }. Empty where there is nothing to choose.
export function eraList(S) {
  if (S.world.sea) return [];                       // chapter 2 sails between its ports
  const way = ways(S), p = S.peers, list = [];
  for (const [id, a] of Object.entries(S.world.areas)) {
    if (a.indoor || !way[id]) continue;
    const cut = a.name.indexOf(', '), here = id === S.state.area;
    list.push({
      id, here, name: a.name, place: cut < 0 ? a.name : a.name.slice(0, cut), when: cut < 0 ? '' : a.name.slice(cut + 2),
      known: here || !!S.state.flags[flag(id)],
      friends: p ? Object.keys(p.peers).filter(u => String(p.peers[u].a).split('|')[0] === id).map(u => p.nameOf(u)) : []
    });
  }
  return list.length > 1 ? list : [];
}
export const canLeaveEra = S => eraList(S).some(e => e.known && !e.here);

// Where you can land in another era: its woken stones, or the way in when none is awake.
export function landings(S, id) {
  const on = ((S.state.anchors || {})[id] || []).filter(a => a.on);
  if (on.length) return on.map(a => ({ x: a.x, y: a.y, a }));
  const at = ways(S)[id].at, rows = S.world.areas[id].map, mark = at || '@';
  const ty = Math.max(0, rows.findIndex(r => r.includes(mark)));
  return [{ x: Math.max(0, rows[ty].indexOf(mark)) * TILE + 8, y: ty * TILE + 14, at }];
}

// ---------- small pictures of the eras ----------

const pic = (S, id) => `era_${S.cfg.chapter.id}_${id}`;

// Keep a small picture of the area you are in, for when you are somewhere else.
export function snapshot(S) {
  if (!S.map || S.indoor || !S.textures.exists(S.groundKey)) return;
  const key = pic(S, S.state.area), k = Math.min(1, 232 / S.map.width, 150 / S.map.height);
  const w = Math.max(1, Math.round(S.map.width * k)), h = Math.max(1, Math.round(S.map.height * k));
  if (S.textures.exists(key)) S.textures.remove(key);
  const t = S.textures.createCanvas(key, w, h), c = t.getContext();
  for (const g of [S.groundKey, S.groundKey + '_top']) if (S.textures.exists(g)) c.drawImage(S.textures.get(g).getSourceImage(), 0, 0, w, h);
  t.refresh();
}

// The picture for an era, or a sketch of its paths when you have not been there since the game opened.
export function eraPicture(S, id) {
  if (id === S.state.area) snapshot(S);
  const key = pic(S, id);
  if (S.textures.exists(key)) return key;
  const rows = S.world.areas[id].map, sketch = key + '_s';
  if (S.textures.exists(sketch)) return sketch;
  const cols = Math.max(...rows.map(r => r.length)), t = S.textures.createCanvas(sketch, cols * 4, rows.length * 4), c = t.getContext();
  rows.forEach((r, y) => { for (let x = 0; x < cols; x++) {
    const shut = r[x] === undefined || S.tiles.blocked(r[x]);
    c.fillStyle = shut ? ((x + y) % 2 ? '#3a3350' : '#352e4a') : ((x + y) % 2 ? '#8d7f68' : '#877962');
    c.fillRect(x * 4, y * 4, 4, 4);
  } });
  t.refresh();
  return sketch;
}
