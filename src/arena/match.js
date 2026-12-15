// Knowledge Arena: is what the player typed an accepted answer? No AI and no
// server, only the lists in data/arena/. Engine-free, so it can be tested on
// its own and run by whoever referees the room.
//
//   const archive = makeArchive(entries);                 // entries.json
//   judge(archive, prompt, 'kilwa', new Set())            // prompt from prompts.json
//     -> { status: 'ok', id: 'kilwa', name: 'Kilwa', rarity: 'uncommon' }
//
// status: 'ok'    accepted
//         'used'  right, but already given this round
//         'vague' fits more than one answer ("Ivan"), so ask for more
//         'no'    not in the archive

export const RARITIES = ['common', 'uncommon', 'deep'];
export const MAX_LENGTH = 48;

export function norm(text) {
  return String(text).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/['‘’`.]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ')
    .trim().replace(/^the /, '');
}

export function makeArchive(entries) {
  const byKey = new Map();
  for (const id in entries) {
    for (const name of [entries[id].name, ...entries[id].aliases]) byKey.set(norm(name), id);
  }
  return { entries, byKey };
}

// Edits between two words. Two letters swapped count as one. Stops caring past 2.
export function distance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  let two = null, one = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      let d = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (two && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, two[j - 2] + 1);
      row.push(d);
    }
    two = one; one = row;
  }
  return one[b.length];
}

// Numbers have to be typed exactly: Ivan III is not Ivan IV.
const numbers = key => key.split(' ').filter(w => /^(\d+|[ivx]+)$/.test(w)).join(' ');

// One forgiven typo in a longer word, two in a very long one. Only when it
// points at a single entry out of everything the archive knows.
function typo(archive, key) {
  const allowed = key.length >= 10 ? 2 : key.length >= 5 ? 1 : 0;
  let best = allowed + 1, ids = new Set();
  if (!allowed) return null;
  for (const [known, id] of archive.byKey) {
    if (known[0] !== key[0] || numbers(known) !== numbers(key)) continue;
    const d = distance(key, known);
    if (d < best) { best = d; ids = new Set([id]); } else if (d === best) ids.add(id);
  }
  return best <= allowed && ids.size === 1 ? [...ids][0] : null;
}

function find(archive, key) {
  return archive.byKey.get(key)
    || archive.byKey.get(key + 's')
    || (key.endsWith('s') ? archive.byKey.get(key.slice(0, -1)) : undefined)
    || typo(archive, key);
}

export const rarityOf = (prompt, id) => RARITIES.find(r => prompt.answers[r].includes(id)) || null;

// "Ivan" or "revolution": the start or the end of two or more different answers.
function vague(archive, prompt, key) {
  const ids = new Set();
  for (const [known, id] of archive.byKey) {
    if ((known.startsWith(key + ' ') || known.endsWith(' ' + key)) && rarityOf(prompt, id)) ids.add(id);
  }
  return ids.size > 1;
}

export function judge(archive, prompt, text, used = new Set()) {
  const key = String(text).length <= MAX_LENGTH ? norm(text) : '';
  if (!key) return { status: 'no' };
  // A question can allow a spelling that means something else elsewhere.
  const own = Object.entries(prompt.also || {}).find(([spelling]) => norm(spelling) === key);
  const id = own ? own[1] : find(archive, key);
  const rarity = id ? rarityOf(prompt, id) : null;
  if (!rarity) return { status: vague(archive, prompt, key) ? 'vague' : 'no' };
  return { status: used.has(id) ? 'used' : 'ok', id, name: archive.entries[id].name, rarity };
}
