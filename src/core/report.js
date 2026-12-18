// TEMPORARY play-test tool, remove before release. A tab on the right edge (or
// the ` key) freezes the game, notes where you are and keeps what you type.
// Reports stay in this browser until you copy or save them. Never on the live site.

import build from '../build.js';

const KEY = 'timeRift.reports';
const TAGS = ['Stuck', 'Broken', 'Text', 'Unfair', 'Looks wrong', 'Sound', 'Other'];
const allowed = () => ['localhost', '127.0.0.1'].includes(location.hostname)
  || location.hostname.includes('--')   // Firebase test links look like name--test-abc.web.app
  || new URLSearchParams(location.search).has('report');

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
// Pictures are the big part: if the browser is full, drop the oldest ones.
function store(list) {
  for (let i = 0; i <= list.length; i++) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { if (list[i]) delete list[i].pic; }
  }
  return false;
}

const errors = [];
const noteError = m => { errors.push(String(m).slice(0, 200)); if (errors.length > 3) errors.shift(); };

function where(game) {
  const out = [];
  for (const s of game.scene.getScenes(true)) {
    const bits = [s.scene.key];
    const chapter = s.chapter?.id || s.cfg?.meta?.id || s.cfg?.chapter?.id;
    if (chapter) bits.push(chapter);
    if (s.state?.area) bits.push('area ' + s.state.area);
    if (Number.isFinite(s.px)) bits.push(`at ${Math.round(s.px)},${Math.round(s.py)}`);
    if (s.shots) bits.push('shot ' + (s.shots[s.idx]?.anim || s.idx + 1));
    if (s.cfg?.room) bits.push('multiplayer');
    out.push(bits.join(' '));
  }
  return out.join(' | ');
}

function snap(game) {
  return new Promise(done => {
    const t = setTimeout(() => done(null), 800);
    try {
      game.renderer.snapshot(img => {
        clearTimeout(t);
        const c = document.createElement('canvas');
        c.width = 480; c.height = Math.round(480 * img.height / img.width);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        done(c.toDataURL('image/jpeg', 0.6));
      });
    } catch (e) { clearTimeout(t); done(null); }
  });
}

const line = (r, i) => `${i + 1}. [${r.tag}] ${r.note || '(no note)'}\n   ${r.where}\n   build ${r.build}, ${r.size}, ${r.time}${r.errors.length ? '\n   errors: ' + r.errors.join(' / ') : ''}`;
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

function saveFile(list) {
  const html = '<!doctype html><meta charset="utf-8"><title>Time Rift reports</title>' +
    list.map((r, i) => `<pre style="white-space:pre-wrap">${esc(line(r, i))}</pre>${r.pic ? `<img src="${r.pic}">` : ''}`).join('<hr>');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  a.download = 'time-rift-reports.html';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

function el(tag, css, text) {
  const e = document.createElement(tag);
  e.style.cssText = css || '';
  if (text) e.textContent = text;
  return e;
}
const BTN = 'border:2px solid #6d5fb8;background:#2a1f52;color:#e8e2ff;font:20px VT323,monospace;padding:4px 10px;cursor:pointer;margin:0 6px 6px 0';

export function installReport(game) {
  if (!allowed()) return;
  window.addEventListener('error', ev => noteError(ev.message));
  window.addEventListener('unhandledrejection', ev => noteError(ev.reason?.message || ev.reason));
  const realError = console.error;
  console.error = (...a) => { noteError(a.map(x => x?.message || x).join(' ')); realError.apply(console, a); };

  let panel = null, slept = false, opening = false;
  const tab = el('button', 'position:fixed;right:0;top:40%;z-index:8;writing-mode:vertical-rl;padding:10px 4px;border:2px solid #ffd66b;background:rgba(20,14,40,0.85);color:#ffd66b;font:20px VT323,monospace;cursor:pointer;opacity:0.8', 'REPORT');
  tab.type = 'button';
  tab.title = 'Report a problem (` key)';
  tab.addEventListener('pointerdown', ev => ev.stopPropagation());
  tab.addEventListener('click', () => { tab.blur(); open(); });
  document.body.appendChild(tab);
  const count = () => { const n = load().length; tab.textContent = n ? `REPORT (${n})` : 'REPORT'; };
  count();

  function close() {
    panel?.remove(); panel = null;
    if (slept) game.loop.wake();
    slept = false;
    count();
  }

  async function open() {
    if (panel || opening) return;
    opening = true;
    window.dispatchEvent(new Event('blur'));   // lets go of held arrow keys
    const at = where(game);
    const pic = await snap(game);
    opening = false;
    // Freeze solo play so timers and bosses wait. A room has to keep running.
    if (!game.scene.getScenes(true).some(s => s.cfg?.room)) { game.loop.sleep(); slept = true; }

    panel = el('div', 'position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:rgba(5,3,12,0.7);font:20px VT323,monospace;color:#e8e2ff');
    const box = el('div', 'background:#171030;border:3px solid #ffd66b;padding:14px;width:min(520px,94vw);max-height:92vh;overflow:auto');
    panel.appendChild(box);
    ['pointerdown', 'pointerup', 'click'].forEach(t => panel.addEventListener(t, ev => ev.stopPropagation()));

    box.appendChild(el('div', 'color:#ffd66b;margin-bottom:6px', 'What went wrong? Type if you like, then tap a button.'));
    const note = el('input', 'width:100%;box-sizing:border-box;font:22px VT323,monospace;padding:6px;margin-bottom:8px;background:#0b0816;color:#fff;border:2px solid #6d5fb8');
    note.maxLength = 300;
    box.appendChild(note);
    const row = el('div');
    box.appendChild(row);
    const add = (parent, label, fn) => { const b = el('button', BTN, label); b.type = 'button'; b.addEventListener('click', fn); parent.appendChild(b); return b; };
    for (const tag of TAGS) add(row, tag, () => {
      const list = load();
      list.push({ tag, note: note.value.trim(), where: at, pic, errors: [...errors], build: `${build.commit} ${build.date}`.trim(), size: `${innerWidth}x${innerHeight}`, time: new Date().toLocaleString() });
      if (!store(list)) { said.textContent = 'Could not save. Copy your reports, then clear them.'; return; }
      errors.length = 0;
      close();
    });
    add(row, 'Cancel', close);

    const said = el('div', 'color:#7df0ff;min-height:20px;margin:4px 0');
    box.appendChild(said);
    const tools = el('div');
    box.appendChild(tools);
    const text = () => load().map(line).join('\n');
    add(tools, `Copy all (${load().length})`, async () => {
      try { await navigator.clipboard.writeText(text()); said.textContent = 'Copied. Paste it into the chat.'; }
      catch (e) { said.textContent = 'Copy was blocked. Use Save file.'; }
    });
    add(tools, 'Save file with pictures', () => { saveFile(load()); said.textContent = 'Saved to Downloads.'; });
    let sure = false;
    const wipe = add(tools, 'Clear all', () => {
      if (!sure) { sure = true; wipe.textContent = 'Tap again to clear'; return; }
      store([]); said.textContent = 'Cleared.';
    });

    const info = el('details', 'color:#9c96c8;margin-top:4px');
    info.appendChild(el('summary', 'cursor:pointer', `Version ${build.commit} ${build.date}`));
    for (const [head, list] of [['In this version', build.has], ['NOT in this version', build.missing]]) {
      if (!list.length) continue;
      info.appendChild(el('div', 'color:#ffd66b;margin-top:6px', head));
      for (const item of list) info.appendChild(el('div', '', '- ' + item));
    }
    box.appendChild(info);
    document.body.appendChild(panel);
    note.focus();
  }

  // While the panel is open, keys are for typing, not for the game.
  window.addEventListener('keydown', ev => {
    if (panel) {
      ev.stopImmediatePropagation();
      if (ev.key === 'Escape') close();
    } else if ((ev.code === 'Backquote' || ev.key === '`')) { ev.stopImmediatePropagation(); open(); }
  }, true);
}
