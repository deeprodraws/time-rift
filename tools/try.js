import { INDOOR } from '../src/core/indoor.js';

const all = [{ ch: 16, house: ['nagasaki', 'The Dutch House'], step: 'Search the Dutch House', before: ['deshima_seen', 'exam_won', 'mag_met', 'harbor_played'] }, ...INDOOR];

// Runs inside the game: finish everything before this step, then walk to its door.
export default async function (s, sleep, ch) {
  const def = all.find(d => d.ch === ch), f = s.state.flags;
  const give = c => { const m = /^(\w+)>=(\d+)$/.exec(c); if (m) f[m[1]] = +m[2]; else if (c[0] !== '!') f[c] = 1; };
  outer: for (const q of s.world.quests) for (const st of q.steps) {
    if ([].concat(st.done)[0] === (def.flag || 'house_searched')) { if (q.start) give(q.start); break outer; }
    [].concat(st.done).forEach(give);
  }
  [].concat(def.before || s.world.indoorStep.before).forEach(give);
  const ex = Object.values(s.world.areas).flatMap(a => Object.values(a.exits || {})).find(e => e.to === def.house[0]);
  if (s.state.area !== def.house[0]) s.enterArea(def.house[0], null, ex && ex.at);
  for (let i = 0; i < 60 && !(s.doors || []).some(d => d.room.name === def.house[1]); i++) await sleep(300);
  const door = s.doors.find(d => d.room.name === def.house[1]);
  s.px = door.x; s.py = door.top + 18;
  s.refresh();
}

const list = document.getElementById('list');
if (list) {
  const chapters = (await (await fetch('../data/chapters/index.json')).json()).chapters;
  const links = all.map(d => {
    const id = chapters.find(c => c.id.startsWith(`ch${d.ch}-`)).id;
    const run = `return (await import('/tools/try.js')).default(s,sleep,${d.ch});`;
    return { ch: d.ch, step: d.step, url: `shot.html?id=${id}&run=${encodeURIComponent(run)}` };
  });
  const want = links.find(l => l.ch === +new URLSearchParams(location.search).get('ch'));
  if (want) location.replace(want.url);
  list.innerHTML = '<p>Press up at the door to go in.</p>' + links.map(l => `<div><a href="${l.url}">Chapter ${l.ch}: ${l.step}</a></div>`).join('');
}
