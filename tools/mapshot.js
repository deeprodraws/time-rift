// Picture every area of a chapter with a tile grid, and check its plaques and doors.
//
//   node tools/mapshot.js <out folder> <chapter id or "island:Unit7"> [more ids]
//
// Writes <id>.<area>.png (the whole map, gold boxes where plaques stand, red where door mats lie) and,
// for chapters, <id>.<area>.txt: the map one letter per tile
// ('.' free and reachable, '#' blocked, 'x' taken by a person or thing,
// ' ' free but cut off), then any plaque or door problems. Needs Chrome. Serves the
// project itself on a spare port while it runs.

const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const ROOT = path.join(__dirname, '..');
const [outArg, ...ids] = process.argv.slice(2);
if (!ids.length) { console.log('usage: node tools/mapshot.js <out folder> <id>...'); process.exit(1); }
const OUT = path.resolve(outArg);
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d) => {
    if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(u)] || 'text/html' });
    res.end(d);
  });
});
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/index.html?menu`;
  const port = 9300 + Math.floor(Math.random() * 600);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mapshot-'));
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--window-size=1600,900', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  try {
    let page;
    for (let k = 0; k < 100 && !page; k++) { await sleep(200); try { page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x => x.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise(r => (ws.onopen = r));
    let n = 0; const wait = {};
    ws.onmessage = e => { const m = JSON.parse(e.data); if (wait[m.id]) wait[m.id](m); };
    const send = (method, params = {}) => new Promise(r => { wait[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
    const ev = async code => {
      const r = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true });
      if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
      return r.result.result.value;
    };
    const until = async code => { for (let k = 0; k < 120; k++) { if (await ev(`(()=>{try{return !!(${code})}catch(e){return false}})()`)) return true; await sleep(250); } return false; };
    const shot = async file => { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, file), Buffer.from(s.result.data, 'base64')); };
    await send('Page.enable'); await send('Runtime.enable');

    for (const id of ids) {
      await send('Page.navigate', { url: 'about:blank' });
      await send('Page.navigate', { url });
      await until(`document.getElementById('sound-off')`); await sleep(400);
      await until(`window.timeRift && window.timeRift.scene.isActive('Menu')`);
      await ev(`localStorage.clear(); document.getElementById('sound-off').click(); 1`);

      if (id.startsWith('island:')) {
        const key = id.slice(7);
        await ev(`window.timeRift.scene.getScene('Menu').scene.start('${key}', { cls: 'knight' }); 1`);
        const S = `window.timeRift.scene.getScene('${key}')`;
        if (!(await until(`${S}.signs && ${S}.layer`))) { console.log(id + ': could not open'); continue; }
        await sleep(1500);
        const info = await ev(`(()=>{const s=${S}; s.dialog.hide && s.dialog.hide(); const im=s.textures.get(s.ground.texture.key).getSourceImage();
          const z=s.layer.scaleX; s.scene.pause(); const k=Math.min(480/im.width, 270/im.height);
          s.children.list.forEach(c=>{ if(c!==s.layer && c!==s.top) c.setVisible(false); });
          for(const l of [s.layer,s.top]) if(l) l.setScale(k).setPosition(0,0);
          const g=s.add.graphics().setDepth(200);
          g.lineStyle(0.5,0xffffff,0.35); for(let x=0;x<=im.width;x+=32){g.lineBetween(x*k,0,x*k,im.height*k)} for(let y=0;y<=im.height;y+=32){g.lineBetween(0,y*k,im.width*k,y*k)}
          for(let x=0;x<im.width;x+=64) s.add.text(x*k+1,0,x,{fontSize:'7px',color:'#fff',backgroundColor:'#000'}).setDepth(201).setResolution(4);
          for(let y=32;y<im.height;y+=64) s.add.text(0,y*k,y,{fontSize:'7px',color:'#fff',backgroundColor:'#000'}).setDepth(201).setResolution(4);
          for(const p of s.signs.filter(p=>p.plaque)){ g.lineStyle(1,0xffd700,1); g.strokeRect((p.x-8)*k,(p.y-14)*k,16*k,14*k); s.add.text(p.x*k,p.y*k,p.name,{fontSize:'7px',color:'#ff0',backgroundColor:'#000'}).setOrigin(0.5,0).setDepth(202).setResolution(4); }
          return {w:im.width,h:im.height,signs:s.signs.map(p=>p.name+' @'+p.x+','+p.y)}; })()`);
        await sleep(300); await shot(`island.${key}.png`);
        console.log(`${id}: ${info.w}x${info.h} map pixels, signs: ${info.signs.join(' | ')}`);
        continue;
      }

      await ev(`(async()=>{const {startChapter}=await import('/src/core/launch.js');
        const m=window.timeRift.scene.getScene('Menu'), meta=window.timeRift.cache.json.get('chapterIndex').chapters.find(c=>c.id==='${id}');
        await startChapter(m, meta, 'knight'); return 1})()`);
      const WS = `window.timeRift.scene.scenes.find(s=>s.world && s.rows && s.layer && (s.sys.isActive() || s.sys.isPaused()))`;
      let open = false;
      for (let k = 0; k < 60 && !open; k++) {
        await ev(`(()=>{const c=window.timeRift.scene.getScene('Cutscene'); if(window.timeRift.scene.isActive('Cutscene')) c.scene.start(c.next.key, c.next.data); return 1})()`);
        await sleep(500);
        open = await ev(`!!(${WS})`);
      }
      if (!open) { console.log(id + ': no explorable world'); continue; }
      await sleep(1500);
      const areas = await ev(`Object.keys((${WS}).world.areas)`);
      let plaques = {};
      try { plaques = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/plaques', id + '.json'), 'utf8')); } catch (e) { /* none yet */ }
      let rooms = {};
      try { rooms = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/interiors', id + '.json'), 'utf8')); } catch (e) { /* none yet */ }
      // every drawn texture of the chapter, with its size: what a room's people can wear
      fs.writeFileSync(path.join(OUT, id + '.sprites.json'), JSON.stringify(await ev(`window.timeRift.textures.getTextureKeys().filter(k=>k.startsWith('c${id.match(/\d+/)?.[0]}_')).map(k=>{const i=window.timeRift.textures.get(k).getSourceImage();return [k,i.width,i.height]})`)));
      for (const area of areas) {
        try {
          const info = await ev(`(async()=>{const s=${WS}, list=${JSON.stringify(plaques[area] || [])}, doors=${JSON.stringify(rooms[area] || [])};
            s.scene.resume(); s.overlay && s.closeOverlay(); const way=Object.values(s.world.areas).flatMap(a=>Object.values(a.exits||{})).find(e=>e.to===${JSON.stringify(area)}&&e.at); s.enterArea(${JSON.stringify(area)},null,way&&way.at); await new Promise(r=>setTimeout(r,900));
            s.dialog.hide ? s.dialog.hide() : 0; s.scene.pause();
            const T=16, m=s.map, cols=Math.max(...s.rows.map(r=>r.length)), rows=s.rows.length;
            const taken=new Set(); for(const l of [s.npcs,s.items,s.shards,s.wisps]) for(const o of l||[]) taken.add(Math.floor(o.x/T)+','+Math.floor((o.y-3)/T));
            for(const k in s.exits) for(const e of s.exits[k]) taken.add(e.tx+','+e.ty);
            if(s.gate) taken.add(Math.floor(s.gate.x/T)+','+Math.floor((s.gate.y-3)/T));
            for(const d of s.doors||[]) taken.add(Math.floor(d.x/T)+','+Math.floor(d.top/T));
            const free=(x,y)=>s.free(x*T+8,y*T+13);
            const seen=new Set(), q=[[Math.floor(s.px/T), Math.floor((s.py-3)/T)]];
            while(q.length){const [x,y]=q.pop(), k=x+','+y; if(x<0||y<0||x>=cols||y>=rows||seen.has(k)||!free(x,y)) continue; seen.add(k); q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}
            const grid=[]; for(let y=0;y<rows;y++){let line=''; for(let x=0;x<cols;x++){const k=x+','+y; line+=!free(x,y)?'#':taken.has(k)?'x':seen.has(k)?'.':' ';} grid.push(line);}
            const problems=[];
            for(const p of list){ const [x,y]=p.at||[], at=p.name+' at '+x+','+y, c=grid[y]&&grid[y][x];
              if(c!=='.') problems.push(at+': tile is '+(c==='#'?'blocked':c==='x'?'taken':c===' '?'cut off':'off the map'));
              if(!p.name||p.name.length>30) problems.push(at+': name missing or over 30 letters');
              if(!Array.isArray(p.text)||!p.text.length||p.text.length>2||p.text.some(t=>t.length>150)) problems.push(at+': text must be 1 or 2 pieces of at most 150 letters'); }
            // a door mat needs a reachable tile to stand on and a wall above it
            const mats=new Set(doors.map(d=>d.at.join()));
            for(const d of doors){ const x=Math.floor(d.at[0]), y=d.at[1], at='door '+d.name+' at '+d.at.join();   // a door drawn across two tiles has a half number
              if(!free(x,y)) problems.push(at+': mat is on a blocked tile');
              else if(!seen.has(x+','+y)) problems.push(at+': mat is cut off');
              if(free(x,y-1)) problems.push(at+': no wall above the mat'); }
            for(const p of list) if(mats.has(p.at.join())) problems.push(p.name+' stands on a door mat');
            for(let i=0;i<list.length;i++) for(let j=0;j<i;j++) if(Math.hypot(list[i].at[0]-list[j].at[0],list[i].at[1]-list[j].at[1])<2.5) problems.push(list[i].name+' is too close to '+list[j].name);
            s.children.list.forEach(c=>{ if(c!==s.layer && c!==s.topLayer) c.setVisible(false); });
            const k=Math.min(480/(cols*T), 270/(rows*T));
            for(const l of [s.layer,s.topLayer]) l.setScale(k).setPosition(0,0);
            const g=s.add.graphics().setDepth(200); g.lineStyle(0.5,0xffffff,0.3);
            for(let x=0;x<=cols;x+=2) g.lineBetween(x*T*k,0,x*T*k,rows*T*k);
            for(let y=0;y<=rows;y+=2) g.lineBetween(0,y*T*k,cols*T*k,y*T*k);
            const label=(x,y,t,c)=>s.add.text(x,y,t,{fontSize:'7px',color:c||'#fff',backgroundColor:'#000'}).setDepth(201).setResolution(4);
            const extra=[g];
            for(let x=0;x<cols;x+=4) extra.push(label(x*T*k,0,String(x)));
            for(let y=2;y<rows;y+=2) extra.push(label(0,y*T*k,String(y)));
            for(const p of list){ const [x,y]=p.at; g.lineStyle(1,0xffd700,1); g.strokeRect(x*T*k,y*T*k,T*k,T*k); extra.push(label((x+0.5)*T*k,(y+1)*T*k,p.name,'#ff0').setOrigin(0.5,0)); }
            for(const d of doors){ const [x,y]=d.at; g.lineStyle(1,0xff4040,1); g.strokeRect(x*T*k,y*T*k,T*k,T*k); extra.push(label((x+0.5)*T*k,(y+1)*T*k,d.name,'#f99').setOrigin(0.5,0)); }
            window.__extra=extra;
            return {cols,rows,name:s.area.name,indoor:!!s.indoor,grid,problems};
          })()`);
          await sleep(350);
          await shot(`${id}.${area}.png`);
          await ev(`(()=>{window.__extra.forEach(o=>o.destroy()); const s=${WS}; s.children.list.forEach(c=>c.setVisible(true)); s.layer.setScale(s.Z); s.topLayer.setScale(s.Z); return 1})()`);
          const tens = [...Array(info.cols)].map((_, x) => Math.floor(x / 10)).join(''), ones = [...Array(info.cols)].map((_, x) => x % 10).join('');
          fs.writeFileSync(path.join(OUT, `${id}.${area}.txt`), `${info.name} (${info.cols} x ${info.rows} tiles)\n    ${tens}\n    ${ones}\n${info.grid.map((l, y) => String(y).padStart(3) + ' ' + l).join('\n')}\n\n${info.problems.join('\n') || 'no plaque or door problems'}\n`);
          console.log(`${id}.${area}${info.indoor ? ' (indoors)' : ''}: ${(plaques[area] || []).length} plaques, ${(rooms[area] || []).length} doors${info.problems.length ? ', PROBLEMS: ' + info.problems.join('; ') : ''}`);
        } catch (e) { console.log(`${id}.${area}: could not picture it (${e.message.split('\n')[0]})`); }
      }
    }
    ws.close();
  } finally {
    chrome.kill(); server.close();
    setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} process.exit(0); }, 800);
  }
})();
