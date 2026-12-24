// The text the Share button copies: a score to paste to friends, with no answers in it.
import { DIVE, yearAt, yearText } from './descent.js';

const SQUARE = { pebble: '⬜', clever: '🟧', shard: '🟩', rare: '🟦', relic: '🟪', treasure: '🟨' };

export function shareText(d, { title, scope, url }) {
  return [
    `Time Rift: ${title}`,
    `I sank to ${yearText(yearAt(d.points))} with ${d.points} of ${DIVE.perfect} points`,
    d.finds.map(f => SQUARE[f.tier] || '⬛').join(''),
    scope,
    url
  ].filter(Boolean).join('\n');
}

// The page to send friends to, or nothing while testing on this computer.
export const shareUrl = loc => (/^(localhost|127\.|\[::1\])/.test(loc.hostname) ? '' : loc.origin + loc.pathname);

// True when the text is on the clipboard. The second way is for browsers that
// block the first.
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* try the old way */ }
  const box = document.createElement('textarea');
  box.value = text;
  box.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.appendChild(box);
  box.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* not allowed */ }
  box.remove();
  return ok;
}
