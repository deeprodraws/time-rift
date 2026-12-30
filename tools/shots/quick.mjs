// node quick.mjs CH KEY [right|wrong|mash|idle] [tag] : a robot plays a quick moment with real keys and saves up to 8 pictures as one sheet, SHOTS/lf/quick_TAG.png
// The kind must export robot(Q, wantRight) in KIND: returns the next key code to tap, or null to wait. One browser at a time: others wait their turn.
import fs from 'node:fs'; import os from 'node:os';
const [n, k, how = 'right', tag = k + '_' + how] = process.argv.slice(2), lock = os.tmpdir() + '/quick-robot.lock', nap = ms => new Promise(r => setTimeout(r, ms));
// The slot is a file with the owner's process id. It is only taken over when that process is gone, and a test starts only with 2 GB of memory free.
const alive = p => { try { process.kill(p, 0); return true; } catch { return false; } }; let mine = false;
for (let i = 0; !mine; i++) {
  try { fs.writeFileSync(lock + '3', String(process.pid), { flag: 'wx' }); mine = true; } catch { try { const p = +fs.readFileSync(lock + '3', 'utf8'); if (p && !alive(p)) fs.unlinkSync(lock + '3'); } catch {} }
  if (!mine) { if (i > 500) { console.log('the robot is busy, try again'); process.exit(1); } await nap(1500 + Math.random() * 1000); }
}
process.on('exit', () => { try { fs.unlinkSync(lock + '3'); } catch {} });
// close test browsers of this tool whose test was killed before it could clean up (their folder name holds the test's process id)
try { const { execFileSync } = await import('node:child_process'); execFileSync('powershell', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\" | Where-Object { $_.CommandLine -match 'user-data-dir=\\S*prof_mg_p\\d+_(\\d+)' -and $_.CommandLine -notmatch '--type=' -and -not (Get-Process -Id ([int]$Matches[1]) -ErrorAction SilentlyContinue) } | ForEach-Object { taskkill /PID $_.ProcessId /T /F }"], { stdio: 'ignore', timeout: 30000 }); } catch {}
for (let i = 0; os.freemem() < 2e9 && i < 60; i++) await nap(2000);
const { open, ev, sleep, done, errs } = await import('./play.mjs');
const end = async s => { if (s) console.log(s); await done(); process.exit(0); };
setTimeout(() => end('took too long'), 85000); process.on('unhandledRejection', e => end('failed: ' + String(e).slice(0, 500) + ' ' + errs.slice(0, 3)));
await open(`http://127.0.0.1:${process.env.PORT || 8172}/tools/quick.html?ch=${n}&k=${k}`);
let up = false; for (let i = 0; i < 160 && !up; i++) { up = await ev(`return !!(window.__quick&&__quick.kind&&__quick.phase!=='load')`); if (!up) await sleep(150); }
if (!up) await end('it never opened: ' + errs.slice(0, 3).join(' | '));
await ev(`window.robot=1;window.pics=[];window.Q=__quick;window.snap=()=>new Promise(r=>timeRift.renderer.snapshot(im=>{const c=document.createElement('canvas');c.width=480;c.height=270;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0,480,270);pics.push(c);r()}))`);
const tap = c => ev(`const K=t=>dispatchEvent(new KeyboardEvent(t,{code:'${c}',key:'${c}',bubbles:true}));K('keydown');setTimeout(()=>K('keyup'),70)`);
const t0 = Date.now(); let phase = '', pics = 0, st, keys = 0; const all = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'];
for (;;) {
  st = await ev(`return Q.dead?null:{p:Q.phase,t:Q.t,a:Q.asked,r:Q.right,f:Q.finished,n:Q.total}`); if (!st) break; globalThis.last = st;
  if (st.p !== phase && pics < 8) { phase = st.p; await sleep(phase === 'open' ? 700 : 350); await ev('await snap()'); pics++; continue; }
  if (Date.now() - t0 > 62000) { console.log('still going after 62 s'); break; }
  let c = null;
  if (how === 'mash') c = all[Math.floor(Math.random() * 5)];
  else if (how !== 'idle') c = st.p === 'open' ? await ev(`return Q.kind.robot?Q.kind.robot(Q,${how === 'right'}):null`) : null;
  if (!c && how !== 'idle' && (st.p === 'why' || st.p === 'done')) c = 'Space';      // a robot does not need the reading time
  if (c) { keys++; await tap(c); }
  await sleep(140);
}
console.log(how, JSON.stringify(globalThis.last), 'seconds', ((Date.now() - t0) / 1000).toFixed(0), 'keys', keys);
const png = await ev(`const c=document.createElement('canvas');c.width=960;c.height=270*Math.ceil(pics.length/2);const x=c.getContext('2d');pics.forEach((p,i)=>x.drawImage(p,i%2*480,(i>>1)*270));return c.toDataURL('image/png')`);
const f = (process.env.SHOTS || process.env.TEMP + '/timerift-shots').replace(/\\/g, '/') + '/lf/quick_' + tag + '.png'; fs.writeFileSync(f, Buffer.from(png.split(',')[1], 'base64')); console.log(f);
await end();
