// node tools/shots/midnightbake.mjs OUTFOLDER: paints all art of The Midnight Ride (not the hero) and saves each picture; then tools/stills/midnightpack.py packs them
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { open, ev, sleep, errs } from './play.mjs';
const out = process.argv[2], bye = m => { console.log(m, errs.slice(0, 2)); spawnSync('taskkill', ['/T', '/F', '/PID', String(process.pid)], { stdio: 'ignore' }); };
setTimeout(() => bye('too long'), 80000); process.on('unhandledRejection', e => bye('failed ' + String(e).slice(0, 400)));
await open('http://127.0.0.1:8172/tools/party.html?ch=16&k=harbor'); for (let i = 0; i < 300 && !(await ev(`return !!(window.__learn&&window.__learn.party)`)); i++) await sleep(150);
const all = await ev(`const S=__learn.party.S,m=await import('/src/minigames/party/midnight-art.js?'+Date.now());m.paintAll(S);const o={};for(const k of m.BAKED)o[k]=S.textures.get(k).getSourceImage().toDataURL('image/png');return JSON.stringify(o)`);
const o = JSON.parse(all); for (const k in o) fs.writeFileSync(`${out}/${k}.png`, Buffer.from(o[k].split(',')[1], 'base64')); bye('saved ' + Object.keys(o).length);
