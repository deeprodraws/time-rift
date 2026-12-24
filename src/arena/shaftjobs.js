// Hands out the shaft's views. A background thread paints them so the page never
// stops for it. Where that is not possible they are painted on the spot instead.
import { Pic } from './raster.js';
import { AGES_ART } from './descentages.js';
import { paintView } from './shaftpaint.js';

const PATIENCE = 2000;                 // ms to wait for the first age before painting it here
const views = new Map(), total = AGES_ART.length * 2;
let worker = null, sent = 0, tellTop, started = false;
const top = new Promise(resolve => { tellTop = resolve; });

export function startShaft() {
  if (started) return;
  started = true;
  const stop = () => { worker = null; tellTop(); };
  try {
    worker = new Worker(new URL('./shaftworker.js', import.meta.url), { type: 'module' });
    worker.onerror = stop;
    worker.onmessage = ({ data: { what, i, w, h, d } }) => {
      views.set(what + i, Object.assign(new Pic(0, 0), { w, h, d }));
      if (++sent === 2) tellTop();
      if (sent === total) worker = null;
    };
  } catch { stop(); }
}

// Resolves when the first age is painted, or when it is quicker not to wait.
export const topPainted = () => Promise.race([top, new Promise(r => setTimeout(r, PATIENCE))]);

// Is the thread still busy with this one?
export const stillComing = (what, i) => !!worker && !views.has(what + i);

export function takeView(what, i) {
  const pic = views.get(what + i) || paintView(what, i);
  views.delete(what + i);
  return pic;
}
