# Progression data: Codex entries and hidden discoveries

One file per chapter: `data/progress/chapters/<chapter id>.json`, and one line
for it in `data/progress/index.json`. No code changes are needed to add a
chapter. Check a file with:

```
python3 tools/check_progress.py <chapter id>
```

## The rule for content

Every fact comes from D's textbook (Stearns, World Civilizations): the OCR text
in `/mnt/project-files/time-rift/chN/` or `/chapter-N/`, or the PDFs in
`/mnt/project-files/time-rift/textbook/`. Nothing from memory, nothing
"everyone knows". If the textbook is thin on something, write less. Give a year
only when the textbook gives it. `src` names the scan page the fact is on
("p-07"), so anyone can check it.

House style: plain everyday words for a high-school student, full sentences
that make sense on their own, no em dashes, no semicolons.

## File format

```json
{
  "chapter": "ch6-europe-mongol-era",
  "number": 6,
  "codex": [ ...entries... ],
  "secrets": [ ...hidden discoveries... ]
}
```

### Codex entry

```json
{
  "id": "c6-magna-carta",
  "name": "Magna Carta",
  "type": "event",
  "year": "1215",
  "text": "What it is, in two or three short sentences (300 characters at most).",
  "why": "One sentence on why it matters (170 characters at most).",
  "links": ["c6-parliament"],
  "src": "p-07",
  "hint": "Shown while it is still locked, like: Answer questions about English kings",
  "find": [ { "term": "Magna Carta" }, { "flag": "charter_read" } ]
}
```

- `type`: person, event, concept, artifact or place.
- `year` is optional.
- `links`: other entries in the same chapter that connect to this one.
- `find`: any one of these unlocks the entry.
  - `{ "term": "..." }` answering this vocab term right (boss fight, rift wisp, a person's test). Must be a `term` in the chapter's `vocab`.
  - `{ "flag": "..." }` a story flag being set (a quest step done).
  - `{ "area": "..." }` walking into an area.
  - `{ "scroll": "..." }` picking up a time shard whose scroll text contains these words.
  - `{ "learn": "..." }` winning that learning minigame (a key in `src/minigames/learn/chN.js`).
  - `{ "secret": "..." }` finding one of this chapter's secrets.
  - `{ "boss": true }` sealing the chapter's rift.

### Hidden discoveries (`secrets`)

Tile positions are `[column, row]` in the area's `map` (0-based). They must be
open ground you can walk to. Keep them off the main path (corners, behind
buildings, the far end of a street) so finding them feels like a discovery,
and at least 2 tiles away from anything the chapter's own code places (its
`c6`/`c7`... block in the area).

Artifact: something glinting on the ground. Walk up and press SPACE.

```json
{ "id": "c6-s-pilgrim-badge", "kind": "artifact", "area": "england", "at": [12, 4],
  "name": "A pilgrim's token", "sprite": "coin",
  "text": "What the player reads when they pick it up (textbook facts only).",
  "codex": "c6-pilgrimage" }
```

`sprite`: scroll, coin, book, box, icon, tool, jewel or map.

Mysterious person: someone who is not part of the story, standing somewhere quiet.

```json
{ "id": "c6-s-old-scribe", "kind": "npc", "area": "france", "at": [30, 6],
  "name": "A hooded scribe", "look": "scholar",
  "lines": ["What they say. In character, but every fact from the textbook."],
  "quest": { "needs": "c6-s-pilgrim-badge",
             "before": ["What they ask for, as a small optional quest."],
             "after": ["What they say when you bring it."],
             "codex": "c6-aquinas" } }
```

`look`: stranger, scholar, merchant or pilgrim. `quest` is optional: it is done
once the player has found the secret named in `needs`.

Two-player stones: two old stones far apart. They only open when two players
stand on them at the same time (multiplayer).

```json
{ "id": "c6-s-twin-bells", "kind": "duo", "area": "london", "at": [[4, 3], [40, 3]],
  "name": "The twin bells", "text": "What opens and what it tells you.", "codex": "c6-guild" }
```

Sealed room: a door that opens once the player has found enough of this
chapter's Codex entries. Inside, up to three things to examine.

```json
{ "id": "c6-s-archive", "kind": "room", "area": "france", "at": [8, 12],
  "name": "The sealed library", "needs": { "codex": 8 },
  "intro": "What you see as you walk in.",
  "items": [ { "name": "A Gothic plan", "sprite": "map", "text": "...", "codex": "c6-gothic" } ] }
```
