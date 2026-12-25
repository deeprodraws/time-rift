// Every animal in the game on one zoomed sheet, so each can be looked at before anyone sees it in a place.
//   SHOTS=<folder> PORT=<port> [KEYS=a,b] [CH=3,7] [ZOOM=4] node tools/shots/animals.mjs
import fs from 'node:fs';
import { chapter, ev, done } from './play.mjs';
setTimeout(() => { console.log('TIMEOUT'); process.exit(1); }, 110000);
const out = (process.env.SHOTS || process.env.TEMP) + '/animals', keys = process.env.KEYS || '', zoom = +(process.env.ZOOM || 4), only = process.env.CH ? process.env.CH.split(',').map(Number) : Array.from({ length: 30 }, (_, i) => i + 1);   // CH: only these chapters, which is much quicker
await chapter('ch19-consolidation-of-latin-america');
const names = await ev(`
  const { paintWorlds } = await import('/src/core/worldkit.js'), bad = [];
  for (const n of ${JSON.stringify(only)}) {
    try { const m = await import('/src/chapters/ch' + n + '/worlds.js'); if (m.WORLDS) paintWorlds(s, m.WORLDS); } catch (e) { bad.push(n + 'w'); }
    try { const m = await import('/src/chapters/ch' + n + '/mod.js'); if (m.boot) m.boot(s); } catch (e) { bad.push(n + 'm'); }
  }
  const want = '${keys}'.split(',').filter(Boolean), rx = /camel|horse|donkey|mule|_ox|cow|bull|buffalo|goat|sheep|lamb|llama|dog|hound|_cat|pig|hen$|rooster|duck|goose|swan|peacock|elephant|yak|lion|tiger|zebra|giraffe|ostrich|deer|monkey|parrot|_crow|gull|whale|carriage|coach|sleigh|_pen|cattle|cavalry|turkey|falcon|eagle|condor|grey$|polo|rider|pony|boar|wolf|bear|oxen/;
  const list = (want.length ? want : s.textures.getTextureKeys().filter(k => rx.test(k) && !/_w$|carp|pencil|_bull(et)|wbear|henry|penal|open|shadow/.test(k))).filter(k => s.textures.exists(k));
  const Z = ${zoom}, sheets = []; let c, g, x, y, row;
  const page = () => { c = document.createElement('canvas'); c.width = 1500; c.height = 1400; g = c.getContext('2d'); g.fillStyle = '#a08c74'; g.fillRect(0, 0, 1500, 1400); g.imageSmoothingEnabled = false; g.font = '14px monospace'; x = 6; y = 6; row = 0; sheets.push(c); }; page();
  for (const k of list) { const i = s.textures.get(k).getSourceImage(), w = i.width, h = i.height; if (!w || w > 200 || h > 160) continue; const W = Math.max(w * Z, k.length * 8.6);
    if (x + W > 1494) { x = 6; y += row + 24; row = 0; } if (y + h * Z + 24 > 1400) page(); g.drawImage(i, x, y, w * Z, h * Z); g.fillStyle = '#1a1020'; g.fillText(k, x, y + h * Z + 14); x += W + 10; row = Math.max(row, h * Z); }
  return JSON.stringify({ bad, n: list.length, sheets: sheets.map(q => q.toDataURL('image/png').split(',')[1]) });`);
const r = JSON.parse(names); r.sheets.forEach((d, i) => fs.writeFileSync(`${out}-${i}.png`, Buffer.from(d, 'base64'))); console.log(r.n, 'animals,', r.sheets.length, 'sheets, chapters not drawn:', r.bad.join(' ')); await done();
