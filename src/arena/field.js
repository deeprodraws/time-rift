// The answer box of the Knowledge Arena: a real text field over the canvas, so
// keyboards, accents and phones behave. Call place() every frame and drop() when
// the scene ends.

import { W, FONT_BODY } from '../config.js';
import { MAX_LENGTH } from './match.js';

export function makeAnswerField(scene, { send, escape, y = 253 }) {
  const f = document.createElement('input');
  f.type = 'text';
  f.maxLength = MAX_LENGTH;
  f.autocomplete = 'off';
  f.spellcheck = false;
  f.setAttribute('autocapitalize', 'off');
  f.setAttribute('aria-label', 'Your answer');
  f.style.cssText = `position:fixed;z-index:4;box-sizing:border-box;margin:0;padding:0 6px;text-align:center;font-family:${FONT_BODY};color:#f6e9c2;background:#1a1430;border:2px solid #d9b25a;border-radius:0;outline:none`;
  // Typing is only typing: M does not mute, space does not reach the game.
  f.addEventListener('keydown', ev => {
    ev.stopPropagation();
    if (ev.key === 'Enter') { ev.preventDefault(); if (!ev.repeat) send(); }
    if (ev.key === 'Escape') escape();
  });
  f.addEventListener('pointerdown', ev => ev.stopPropagation());
  document.body.appendChild(f);
  f.place = () => {
    const r = scene.game.canvas.getBoundingClientRect(), k = r.width / W;
    const at = `${r.left},${r.top},${k}`;
    if (at === f.dataset.at) return;
    f.dataset.at = at;
    Object.assign(f.style, { left: r.left + 120 * k + 'px', top: r.top + y * k + 'px', width: 240 * k + 'px', height: 16 * k + 'px', fontSize: 15 * k + 'px' });
  };
  f.place();
  return f;
}
