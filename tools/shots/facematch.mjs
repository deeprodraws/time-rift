// Every speaker's walking sprite beside their dialogue face, one sheet per chapter,
// so a mismatch (man's sprite, woman's face) is seen at a glance.
//   node tools/shots/facematch.mjs [chapter numbers...]   (none: all 30)
// Sheets go to %TEMP%/timerift-shots/lf/faces-chN.png
import { spawn } from 'node:child_process'; import fs from 'node:fs';
import { chapter, ev, done, sleep } from './play.mjs';

const port = process.env.PORT ||= String(8600 + Math.floor(Math.random() * 300));
const server = spawn('python', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { stdio: 'ignore' });
process.on('exit', () => server.kill());
await sleep(800);

const out = (process.env.SHOTS || (process.env.TEMP + '/timerift-shots')).replace(/\\/g, '/') + '/lf/';
const ids = JSON.parse(fs.readFileSync('data/chapters/index.json', 'utf8')).chapters.map(c => c.id);
const want = process.argv.slice(2).map(Number);
for (const id of ids) {
  const n = Number(id.match(/^ch(\d+)/)?.[1]);
  if (!n || (want.length && !want.includes(n))) continue;
  try {
    await chapter(id);
    await sleep(600);
    const r = await ev(`
      const {portraitKey} = await import('/src/portraits/index.js');
      const pairs = new Map();
      const walk = o => { if (!o || typeof o !== 'object') return;
        if (typeof o.sprite === 'string' && typeof o.name === 'string') pairs.set(o.name + '|' + o.sprite, o);
        Object.values(o).forEach(walk); };
      walk(s.world);
      for (const u of ['/data/interiors/${id}.json']) { const r = await fetch(u); if (r.ok) walk(await r.json()); }
      const list = [...pairs.values()], cols = 6, W = 220, H = 130;
      const cv = document.createElement('canvas'); cv.width = cols * W; cv.height = Math.max(1, Math.ceil(list.length / cols)) * H;
      const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.fillStyle = '#b9b4a8'; c.fillRect(0, 0, cv.width, cv.height);
      const noFace = [];
      list.forEach((p, i) => {
        const x = i % cols * W, y = Math.floor(i / cols) * H;
        c.strokeStyle = '#000'; c.strokeRect(x, y, W, H);
        if (s.textures.exists(p.sprite)) { const f = s.textures.getFrame(p.sprite, s.textures.get(p.sprite).has(0) ? 0 : undefined);
          const k = Math.min(4, 100 / f.height, 100 / f.width);
          c.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, x + 4, y + 104 - f.height * k, f.width * k, f.height * k); }
        const key = portraitKey(s, p.name, '');
        if (key) c.drawImage(s.textures.get(key).getSourceImage(), x + 112, y + 4, 104, 104); else noFace.push(p.name);
        c.fillStyle = '#000'; c.font = 'bold 12px sans-serif'; c.fillText(p.name, x + 4, y + 118); c.font = '10px sans-serif'; c.fillText(p.sprite, x + 4, y + 128);
      });
      return { png: cv.toDataURL().split(',')[1], names: list.map(p => p.name), n: list.length, noFace: noFace.length };`);
    fs.writeFileSync(out + 'faces-ch' + n + '.png', Buffer.from(r.png, 'base64'));
    fs.writeFileSync(out + 'faces-ch' + n + '.json', JSON.stringify(r.names));   // cell order
    console.log('ch' + n, r.n, 'speakers,', r.noFace, 'without a face');
  } catch (e) { console.log('ch' + n, 'FAILED', e.message.slice(0, 200)); }
}
await done();
