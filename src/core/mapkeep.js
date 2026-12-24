// Painting an area's map takes from a tenth of a second to over a second on a slow computer.
// This keeps the last few finished maps, so going back to an area does not paint it again.
// The map on show always has the plain texture names (key, key + '_b', key + '_top').
const KEEP = 3, PARTS = ['', '_b', '_top'], store = { on: null, old: [], n: 0 };

const move = (T, from, to) => { for (const p of PARTS) if (T.exists(from + p)) { if (T.exists(to + p)) T.remove(to + p); T.renameTexture(from + p, to + p); } };
const drop = (T, name) => { for (const p of PARTS) if (T.exists(name + p)) T.remove(name + p); };
const current = (T, key) => store.on && T.exists(key) && T.get(key) === store.on.tex;

// sig: everything the picture depends on. paint(): paints it under `key` and returns the map's size.
export function keptMap(S, key, sig, paint) {
  const T = S.textures;
  if (current(T, key)) {
    if (store.on.sig === sig) return store.on.map;
    const name = 'keptmap' + (++store.n);
    move(T, key, name);
    store.old.unshift({ ...store.on, name });
    while (store.old.length > KEEP) drop(T, store.old.pop().name);
  }
  store.on = null;
  const i = store.old.findIndex(o => o.sig === sig && T.exists(o.name));
  if (i >= 0) {
    const [o] = store.old.splice(i, 1);
    drop(T, key);
    move(T, o.name, key);
    store.on = { sig, map: o.map, tex: T.get(key) };
    return o.map;
  }
  const map = paint();
  store.on = { sig, map, tex: T.get(key) };
  return map;
}

// The map on show was painted over where it stands (the story changed it): remember it as this one.
export function repainted(S, key, sig, map) { store.on = { sig, map, tex: S.textures.get(key) }; }
