# Time Rift

A co-op boss fight for AP World History. Pick a chapter, pick a class, and
answer review questions to bring down the boss. Built with Phaser 3 and plain
JavaScript: **no build step, no npm install**, so it runs straight from GitHub
Pages and stays light on school Chromebooks.

There are two ways to play a chapter: **boss only**, or **story mode** with
pixel cutscenes and an overworld to explore before the boss.

Play **solo with 3 bot teammates** (about 70% accurate), or **multiplayer**:
one player hosts a room, up to 3 friends join with a 4-letter code, and bots
fill any empty seats (see "Multiplayer").

## Classes

| Class  | Content          | How it plays |
|--------|------------------|--------------|
| Knight | Vocab            | A term charges at you. Slash the correct definition (click or `1`-`3`). |
| Archer | Timeline         | Events fall. Shoot them oldest first (click or `1`-`5`). Order only, no years. |
| Mage   | Term to empire   | The highlighted term links to the region you click (or `1`-`4`). |
| Healer | Cause and effect | Pick the right effect to heal everyone. A wrong pick damages everyone. |

Fight rules

- Correct answers damage the boss and fill the shared **combo** bar. A full bar
  triggers the team super attack.
- A wrong answer shows the right answer and drops you into a short
  bullet-dodge phase. Move with arrows / WASD, or hold the mouse or a finger.
- The boss has 3 phases (at 66% and 33% HP). Each one shortens the timers and
  makes the bullets nastier.
- Missed items come back after 2-3 questions and keep appearing more often
  until you get them right.
- End screen: MVP, accuracy per player, and the list of terms you missed.
- `M` mutes the music and sound.

## Run it locally

The game loads JSON and ES modules, so it must be served over HTTP (opening
`index.html` by double-click will not work). From the project folder, use
either of these:

```
python -m http.server 8080
```

```
npx serve -l 8080
```

Then open http://localhost:8080

## Deploy to GitHub Pages

1. Create a repository on GitHub and push this folder to it:

   ```
   git init
   git add .
   git commit -m "Time Rift"
   git branch -M main
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```

2. On GitHub: **Settings -> Pages -> Build and deployment**. Set Source to
   "Deploy from a branch", Branch to `main`, folder `/ (root)`, and save.
3. After a minute the game is live at `https://<you>.github.io/<repo>/`.

All paths in the project are relative, so it works from a sub-folder URL
without changes. The empty `.nojekyll` file tells Pages to serve the files
as they are.

## Add a chapter (no code)

1. Copy `data/chapters/unit3-land-based-empires.json` to a new file in the same
   folder and edit the contents.
2. Add one entry to `data/chapters/index.json` so the menu lists it:

   ```json
   { "id": "unit4-transoceanic", "title": "Unit 4: Transoceanic Connections",
     "subtitle": "c. 1450 - 1750", "file": "unit4-transoceanic.json" }
   ```

Chapter file format:

```json
{
  "id": "unit4-transoceanic",
  "title": "Unit 4: Transoceanic Connections",
  "boss": { "name": "The Kraken of Trade", "hp": 2000 },
  "vocab":       [ { "term": "Mercantilism", "definition": "..." } ],
  "timeline":    [ { "event": "Columbus reaches the Caribbean", "year": 1492 } ],
  "regions":     [ { "term": "Encomienda", "region": "Spanish Empire" } ],
  "causeEffect": [ { "cause": "...", "effect": "..." } ]
}
```

Guidelines so everything fits on screen

| Field | Keep it under | Notes |
|-------|---------------|-------|
| `vocab.term` | 24 characters | |
| `vocab.definition` | 75 characters | Do not repeat the term in its definition |
| `timeline.event` | 34 characters | `year` is only used for ordering. Use negative numbers for BCE. Give each event a different year |
| `regions.term` | 26 characters | |
| `regions.region` | 16 characters | Use 4-6 different regions, spelled identically each time |
| `causeEffect.cause` | 62 characters | |
| `causeEffect.effect` | 75 characters | |

Minimums: 3 vocab, 5 timeline (5 different years), 3 region pairs across at
least 2 regions, 3 cause/effect pairs. Around 20 of each plays best. If a
chapter file has a mistake, the menu shows a message saying which item is wrong.

## Story mode (cutscenes + overworld)

A chapter can wrap its boss fight in a story. On the class screen the button
in the bottom-right switches between **STORY + BOSS** and **BOSS ONLY**.

1. **Intro cutscene** - letterboxed pixel scenes with typewriter text.
2. **Overworld** - walk the map (arrows / WASD or hold click), talk to people
   (Space or tap), and collect time shards. Each shard is a short study note.
   Enough shards open the rift gate to the boss.
3. **Rift wisps** wander the map. Touch one and it asks a vocab question. Beat
   it and the team starts the boss fight with 12% combo already charged (up to 60%).
4. **Boss fight**, then an **outro cutscene** if you win.

`data/chapters/feudal-japan.json` is the worked example. Both blocks are
optional; a chapter without them goes straight to the boss.

```json
"cutscenes": {
  "intro": [
    { "bg": "court", "speaker": "Hojo Tokimune", "text": "...", "fx": "shake",
      "actors": [ { "sprite": "samurai", "x": 120, "toX": 220, "flip": true } ] }
  ],
  "outro": [ ... ]
},
"world": {
  "name": "Japan, 1274",
  "shardsNeeded": 5,
  "intro": "Shown in a text box when the map opens.",
  "map": [ "TTTTTTTT", "T.@..*.T", "T..1.wGT", "TTTTTTTT" ],
  "npcs": { "1": { "name": "Samurai", "sprite": "samurai", "lines": ["...", "..."] } },
  "scrolls": [ "Text for the first shard", "Text for the second shard" ]
}
```

- Backgrounds (`bg`): `court`, `estate`, `battle`, `kamakura`, `sea`, `storm`,
  `rift`. They are painted in `src/core/backdrops.js`; add a function there for a new one.
- `fx`: `shake` or `flash`. Keep each `text` under about 190 characters
  (130 if the shot has a `speaker`).
- Map tiles: `.` grass, `,` path, `:` sand, `r` rice paddy, `=` bridge, `D` door,
  and the blocking ones `~` water, `T` pine, `S` sakura, `M` mountain, `#` wall, `^` roof.
- Map entities: `@` player start, `*` time shard, `w` rift wisp, `G` rift gate,
  `1`-`9` a person from `npcs`. Every row should be the same length. Make sure
  the player can walk to every shard and to the gate.

## Music

Music is generated in the browser by `src/core/music.js` (no audio files).
There are four tracks: `story` (title and cutscenes), `world`, `battle`
(speeds up each boss phase) and `victory`. A track is just rows of note names,
so you can edit the tunes or add your own in the `TRACKS` block. `M` mutes
music and sound effects.

## Use your own sprites

See [assets/README.md](assets/README.md). Short version: drop PNGs in
`assets/sprites/` and list them in `assets/manifest.json`.

## Tuning

All numbers (boss HP, damage, timers, bot accuracy, combo size) are in the
`BALANCE` block of [src/config.js](src/config.js).

## Project layout

```
index.html
vendor/phaser.min.js        Phaser 3.80.1, vendored so no CDN is needed
data/chapters/              one JSON per chapter + index.json
assets/                     manifest.json + your sprites
src/
  config.js                 sizes, classes, balance numbers
  main.js                   boots Phaser
  core/                     pixel scaling, UI, placeholder art, tiles, backdrops, music
  data/                     chapter loading, spaced-repetition question deck
  net/                      session layer (see below)
  minigames/                Knight, Archer, Mage, Healer, DodgePhase
  scenes/                   Boot, Menu, Cutscene, World, Battle, Results
```

## Multiplayer

**To play:** the host picks a chapter, then "Host a multiplayer room" on the
class screen, and reads the 4-letter room code out loud. Everyone else clicks
"JOIN A ROOM WITH A CODE" on the title screen. Each player picks a class, the
host presses START. Multiplayer is the boss fight only (no story mode yet).

The host should keep the game tab in front. If the host closes the tab, the
room is deleted and everyone returns to the menu.

**How it works.** The scenes never touch fight rules directly. They talk to a
**session**:

```
mini-game --report--> BattleScene --session.send(action)--> [ host: FightState ] --events/state--> BattleScene
```

- `src/net/FightState.js` holds every rule (damage, combo, phases, HP, win and
  loss) and has no Phaser or rendering code. Exactly one copy runs per fight.
- `src/net/LocalSession.js` runs that copy in this browser and adds bots.
- `src/net/FirebaseSession.js` is the multiplayer version. The host's browser
  runs `FightState` and the bots, and publishes state and events; the other
  players push their actions and replay what the host publishes.
- `src/net/Room.js` is the lobby data (`/rooms/{code}/meta|players|actions|state|events`).
- `src/net/firebase.js` connects and signs each tab in anonymously. The
  Firebase SDK is vendored in `vendor/firebase/`, so nothing loads from a CDN.

**Firebase project.** `src/net/firebase-config.js` holds the web config. It is
not a secret (every Firebase web app ships it); the data is protected by the
security rules in `firebase-rules.json`, which must match what is published
under Realtime Database -> Rules in the Firebase console. Anonymous sign-in
must be enabled under Authentication.

**School networks.** The game needs to reach `*.firebaseio.com` (database) and
`identitytoolkit.googleapis.com` (sign-in). If a filter blocks either, the
lobby says it could not reach the game server; solo play still works.

## Performance notes

- Internal resolution is 480 x 270, scaled by whole numbers only (2x on a
  1366 x 768 Chromebook), so pixels stay sharp.
- No physics engine, no texture atlases to decode, no audio files. Bullets are
  pooled, the HUD only redraws when the fight state changes, and the overworld
  map is painted once into a single image.
- Fonts come from Google Fonts. If the school network blocks them, the game
  falls back to a monospace font and still works.
