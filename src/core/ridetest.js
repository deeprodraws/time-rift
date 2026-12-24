// TEMPORARY, remove before release (with core/testmode.js).
// A RIDES button under the TEST button: pick a hero and a ride and you are on it at once.
// Nothing done on such a visit is saved, so real progress stays as it was.
import { startChapter } from './launch.js';

const STOPS = [
  ['Horse', 'ch17-industrial-west', 'paris'],
  ['Bicycle', 'ch17-industrial-west', 'berlin'],
  ['Camel', 'ch22-world-war-one', 'cairo'],
  ['Rickshaw', 'ch21-russia-and-japan', 'tokyo'],
  ['Scooter', 'ch28-era-of-independence', 'delhi'],
  ['Anchors (all awake)', 'ch19-consolidation-of-latin-america', 'panama', true]
];
const HEROES = [['knight', 'Knight'], ['archer', 'Archer'], ['healer', 'Healer'], ['mage', 'Witch']];
let cls = 'mage';

export async function tryRide(id, area, hero, wake) {
  const g = window.timeRift, meta = g.cache.json.get('chapterIndex').chapters.find(c => c.id === id);
  const on = g.scene.getScenes(true), from = on.find(s => s.world) || on[0];
  on.forEach(s => { if (s !== from) s.scene.stop(); });
  await startChapter(from, meta, hero, { trial: { area, wake: !!wake } });
}

export function rideTestButton(gateOpen) {
  const look = 'border:2px solid #6d6796;color:#e8e2ff;cursor:pointer;background:rgba(20,14,40,0.92);font:18px VT323,monospace;padding:4px 10px;text-align:left';
  const make = (tag, css, text) => { const e = document.createElement(tag); e.style.cssText = css; if (text) e.textContent = text; return e; };
  const open = make('button', look + ';position:fixed;top:92px;left:8px;z-index:6;height:34px', 'RIDES');
  const list = make('div', 'position:fixed;top:132px;left:8px;z-index:6;display:none;flex-direction:column;gap:4px');
  const heroes = make('div', 'display:flex;gap:4px');
  const paint = () => [...heroes.children].forEach(b => { b.style.borderColor = b.style.color = b.dataset.cls === cls ? '#ffd66b' : '#6d6796'; });
  for (const [key, name] of HEROES) {
    const b = make('button', look, name);
    b.dataset.cls = key;
    b.onclick = () => { cls = key; paint(); b.blur(); };
    heroes.appendChild(b);
  }
  list.appendChild(heroes);
  for (const [name, id, area, wake] of STOPS) {
    const b = make('button', look, name);
    b.onclick = () => { b.blur(); list.style.display = 'none'; open.textContent = 'Loading...'; tryRide(id, area, cls, wake).catch(err => console.error('Ride test:', err)).then(() => { open.textContent = 'RIDES'; }); };
    list.appendChild(b);
  }
  for (const e of [open, list]) e.addEventListener('pointerdown', ev => ev.stopPropagation());
  open.onclick = () => { open.blur(); if (!gateOpen()) list.style.display = list.style.display === 'none' ? 'flex' : 'none'; };
  paint();
  document.body.append(open, list);
}
