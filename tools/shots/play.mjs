// node play.mjs script.mjs  : drives the real game in headless Chrome, in real time
import { spawn, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const D = (process.env.SHOTS || (process.env.TEMP + '/timerift-shots')).replace(/\\/g, '/') + '/', port = 9300 + Math.floor(Math.random() * 500), prof = D + 'prof_mg_p' + port + '_' + process.pid;
fs.mkdirSync(D + 'lf', { recursive: true });
// sweep up folders this copy of the tool left behind (Windows sometimes holds one after the browser closed). A folder in use cannot be renamed, so it is skipped.
for (const n of fs.readdirSync(D)) if (/^prof_mg_p\d+_\d+(_old)?$/.test(n)) try { const p = D + n; if (Date.now() - fs.statSync(p).birthtimeMs < 6e5) continue; const q = n.endsWith('_old') ? p : p + '_old'; if (q !== p) fs.renameSync(p, q); fs.rmSync(q, { recursive: true, force: true }); } catch {}
const ch = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--mute-audio', '--disable-background-timer-throttling', `--user-data-dir=${prof}`, `--remote-debugging-port=${port}`, '--window-size=960,540', 'about:blank'], { stdio: 'ignore' });
export const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const wait = new Map(); export const errs = [];
export async function open(url) {
  let t; for (let i = 0; i < 60; i++) { try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); if (t) break; } catch {} await sleep(250); }
  ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { wait.get(d.id)(d); wait.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') errs.push((d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).slice(0, 400)); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errs.push('console: ' + d.params.args.map(a => a.value || a.description).join(' ').slice(0, 300)); };
  await cmd('Runtime.enable'); await cmd('Page.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: 960, height: 540, deviceScaleFactor: 1, mobile: false });
  await cmd('Page.navigate', { url });
}
export const cmd = (method, params = {}) => new Promise(r => { const n = ++id; wait.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
export async function ev(js) { const r = await cmd('Runtime.evaluate', { expression: `(async()=>{${js}})()`, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'eval'); return r.result.result.value; }
export async function shot(name) { const r = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(D + 'lf/' + name + '.png', Buffer.from(r.result.data, 'base64')); }
const KC = { ' ': ['Space', 32], Enter: ['Enter', 13], ArrowLeft: ['ArrowLeft', 37], ArrowUp: ['ArrowUp', 38], ArrowRight: ['ArrowRight', 39], ArrowDown: ['ArrowDown', 40] };
export async function key(k, hold = 60) { const [code, vk] = KC[k] || [/\d/.test(k) ? 'Digit' + k : 'Key' + k.toUpperCase(), k.toUpperCase().charCodeAt(0)]; await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk }); await sleep(hold); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); }
export async function click(x, y) { await cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await sleep(50); await cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); }
// into a chapter's overworld, past the cutscene and first words. window.s = the scene
export async function chapter(cid, area) {
  await open(`http://127.0.0.1:${process.env.PORT || 8099}/`);
  for (let i = 0; i < 100 && !(await ev(`return !!document.getElementById('sound-off')`)); i++) await sleep(150);
  // the button is in the page before main.js listens to it: click until the screen closes
  for (let i = 0; i < 100 && !(await ev(`const b=document.getElementById('sound-off');b.click();return document.getElementById('sound-gate').classList.contains('hidden')`)); i++) await sleep(150);
  for (let i = 0; i < 400 && !(await ev(`return !!(window.timeRift&&timeRift.scene.isActive('Menu'))`)); i++) await sleep(200);
  await sleep(400);
  await ev(`const g=timeRift,m=g.scene.getScene('Menu'),meta=g.cache.json.get('chapterIndex').chapters.find(c=>c.id==='${cid}');m.story=true;m.begin(meta,'mage');`);
  for (let i = 0; i < 100; i++) { const a = await ev(`const g=timeRift,c=g.scene.getScene('Cutscene');if(g.scene.isActive('Cutscene')&&c.next){c.scene.start(c.next.key,c.next.data);}const w=g.scene.getScenes(true).find(q=>q.state&&q.layer&&q.dialog);if(w){window.s=w;return true}return false`); if (a) break; await sleep(250); }
  await sleep(800);
  if (area) { await ev(`const to='${area}',ex=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to===to);s.enterArea(to,null,ex&&ex.at)`); await sleep(500); }
  await hush();
}
export async function hush() { for (let i = 0; i < 20 && await ev(`return s.dialog.active`); i++) { await ev(`s.dialog.openedAt=0;s.dialog.advance()`); await sleep(60); } await ev(`if(s.banner){s.banner.destroy(true);s.banner=null}`); }
// Chrome holds its folder for a moment after it closes, so keep trying: a folder left behind is about 50 MB
async function tidy() { for (let i = 0; i < 20; i++) { await sleep(300); try { fs.rmSync(prof, { recursive: true, force: true }); return; } catch {} } console.log('LEFT BEHIND ' + prof); }
export async function done() { if (errs.length) console.log('ERRORS', [...new Set(errs)].join('\n')); else console.log('no errors'); try { execFileSync('taskkill', ['/PID', String(ch.pid), '/T', '/F'], { stdio: 'ignore' }); } catch { ch.kill(); }   /* our own browser and its helpers, which would otherwise hold the folder */ await tidy(); process.exit(0); }
