// Walks into every door and reads every sign of a chapter in the real game, and lists what fails.
//   [AREA=<one area>] SHOTS=<folder> PORT=<port> node tools/shots/walkdoors.mjs <chapter id> [pic]   ("pic": also a picture per room and area)
import fs from 'node:fs';
import { chapter, ev, shot, sleep, key, done, hush } from './play.mjs';
const [cid, pic] = process.argv.slice(2), read = d => JSON.parse(fs.readFileSync(`data/${d}/${cid}.json`, 'utf8'));
const rooms = read('interiors'), signs = read('plaques'), bad = [];
let okR = 0, okS = 0;
setTimeout(() => { console.log('TIMEOUT', bad); process.exit(1); }, 900000);
await chapter(cid);
for (const area of Object.keys({ ...signs, ...rooms }).filter(a => !process.env.AREA || process.env.AREA.split(',').includes(a))) {
  if (await ev(`return s.state.area`) !== area) {
    await ev(`const ex=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to==='${area}');s.enterArea('${area}',null,ex&&ex.at)`);
    await sleep(900); await hush();
  }
  // raiders would stop the hero with a question in the middle of the walk
  await ev(`for(const e of s.enemies||[]){if(e.img)e.img.setVisible(false);if(e.sh)e.sh.setVisible(false)}s.enemies=[];if(s.c6)s.c6.patrolCool=1e9;if(s.wisps){s.wisps.forEach(w=>{w.img.destroy();w.sh.destroy()});s.wisps=[]}`);
  for (const r of rooms[area] || []) {
    const [x, y] = [r.at[0] * 16 + 8, r.at[1] * 16];
    let got = '';
    for (let t = 0; t < 3 && got !== r.name; t++) {
      await hush(); await ev(`s.px=${x};s.py=s.canStep(${x},${y + 19})?${y + 19}:${y + 15};s.doorArmed=true`); await sleep(600);
      const hint = await ev(`return s.hint.text`);
      if (!t && !/walk up to go in/i.test(hint)) bad.push(`${area}: no "go in" hint at ${r.name} (${hint})`);
      // small steps, like 60 frames a second: in slow headless runs one step is up to 8 pixels and stops short of the door
      await ev(`s.speedMul=0.25`); await key('ArrowUp', 2200); await ev(`s.speedMul=1`); await sleep(350);
      got = await ev(`return timeRift.scene.isActive('Interior')?timeRift.scene.getScene('Interior').room.name:''`);
    }
    if (got !== r.name) { bad.push(`${area}: CANNOT ENTER ${r.name} (${await ev(`return s.px+','+s.py+' busy '+s.busy()+' '+(s.dialog&&s.dialog.active)+' '+timeRift.scene.getScenes(true).map(x=>x.scene.key)`)})`); continue; }
    const look = await ev(`const i=timeRift.scene.getScene('Interior');return i.people.filter(p=>p.img.texture.key!==p.def.sprite).map(p=>p.def.sprite+' for '+p.def.name)`);
    if (look.length) bad.push(`${area}: ${r.name} missing drawing ${look}`);
    // stand by each person and read every line
    const n = (r.people || []).length;
    for (let i = 0; i < n; i++) {
      await ev(`const i=timeRift.scene.getScene('Interior'),p=i.people[${i}];i.px=p.x;i.py=p.y+16;for(let k=0;k<10&&!i.dialog.active;k++){i.talk();await new Promise(r=>setTimeout(r,120))}`);
      if (!await ev(`return timeRift.scene.getScene('Interior').dialog.active`)) bad.push(`${area}: ${r.name} person ${i} silent`);
      if (pic && i === 0) { await sleep(1800); await shot(`${cid.slice(0, 4)}-${area}-${r.key}`); }
      await ev(`const d=timeRift.scene.getScene('Interior').dialog;for(let k=0;k<12&&d.active;k++){d.openedAt=0;d.advance()}`); await sleep(250);
    }
    await ev(`timeRift.scene.getScene('Interior').leave()`); await sleep(600); okR++;
  }
  for (const p of signs[area] || []) {
    const [x, y] = [p.at[0] * 16 + 8, p.at[1] * 16 + 13];
    let ok = false;
    for (const [dx, dy] of [[0, 12], [-14, 0], [14, 0], [0, 4], [-11, 11], [11, 11], [0, -12], [-11, -11], [11, -11]]) {
      await hush(); await ev(`s.px=${x + dx};s.py=${y + dy}`); await sleep(90);
      if ((await ev(`return s.hint.text`)) !== 'SPACE: read about ' + p.name) continue;
      await key(' '); await sleep(120);
      const said = await ev(`const d=s.dialog;return d.active?d.pages[d.i].name:''`);
      if (said === p.name) { ok = true; break; }
    }
    await hush(); ok ? okS++ : bad.push(`${area}: cannot read ${p.name} with SPACE`);
  }
  if (pic) { await sleep(300); await shot(`${cid.slice(0, 4)}-${area}`); }
}
console.log(cid, 'rooms entered', okR, 'signs read', okS, '\n' + bad.join('\n'));
await done();
