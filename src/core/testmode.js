// TEMPORARY, remove before release (see TODO.md).
// Test mode lets the owner play through a chapter without knowing the answers:
// every question accepts any pick, and minigames and the solo boss get a skip
// button. Turn it on with the TEST button (shown on a local copy) or ?test=1.

import { button } from './ui.js';

const KEY = 'timeRift.test';
const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
const write = v => { try { localStorage.setItem(KEY, v); } catch (e) { /* private window */ } };

const asked = new URLSearchParams(location.search).get('test');
if (asked !== null) write(asked === '0' ? '0' : '1');

// The showcase link (?easy) starts with test mode on, so a guest can skip minigames.
if (asked === null && read() === null && /[?&]easy\b/.test(location.search)) write('1');

export const testOn = () => read() === '1';
export const testAllowed = () => ['localhost', '127.0.0.1'].includes(location.hostname) || read() !== null;
export const toggleTest = () => write(testOn() ? '0' : '1');

// A skip button on top of a panel. Added a moment later so it sits above the game.
export function skipButton(scene, root, fn, label = 'SKIP >>', x = 44, y = 28) {
  if (!testOn()) return;
  scene.time.delayedCall(0, () => {
    if (root && !root.scene) return;   // already closed
    const b = button(scene, x, y, 66, 12, label, fn, { size: 10 });
    if (!root) { b.setDepth(450); return; }
    root.add(b);
    // The arcade games paint over the panel later on, so keep the button on top.
    const up = scene.time.addEvent({ delay: 250, loop: true, callback: () => { if (b.scene && root.scene && root.list[root.list.length - 1] !== b) root.bringToTop(b); } });
    b.once('destroy', () => up.remove());
  });
}
