// Background thread: paints every age of the shaft, top first, and sends each view back.
import { AGES_ART } from './descentages.js';
import { paintView } from './shaftpaint.js';

AGES_ART.forEach((_, i) => ['far', 'near'].forEach(what => {
  const { w, h, d } = paintView(what, i);
  postMessage({ what, i, w, h, d }, [d.buffer]);
}));
close();
