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

## Deploy (Firebase Hosting)

The game is live at **https://time-rift-f093b.web.app**. To publish a new
version, run this from the project folder:

```
npx firebase-tools deploy --only hosting
```

The first time on a new computer, run `npx firebase-tools login` first.
`firebase.json` says which files are published (everything except the README,
the rules file and hidden files).

All paths in the project are relative, so any static host works. GitHub Pages
is not used: this GitHub account has a custom domain, so a Pages site would
appear under that domain instead of `github.io`.

## Add a chapter (no code)

1. Copy `data/chapters/unit3-land-based-empires.json` to a new file in the same
   folder and edit the contents.
2. Add one entry to `data/chapters/index.json` so the menu lists it:

   ```json
   { "id": "unit4-transoceanic", "title": "Unit 4: Transoceanic Connections",
     "subtitle": "c. 1450 - 1750", "file": "unit4-transoceanic.json", "unit": 4 }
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

A chapter can have a `cutscenes` block (intro and outro shots) and a `world`
block. The Japan chapter's world is four connected areas (Heian-kyo, a shoen
estate, Kamakura, Hakata Bay) with quests, a journal (J) and saving.

**Saving.** Progress is stored in the browser (`localStorage`), one save per
chapter. Coming back offers Continue or Start over. Clearing browser data, or
using a different device, starts fresh.

**World format.**

```
"world": {
  "name": "...", "start": "kyoto", "shardsNeeded": 8, "intro": "...",
  "quests": [ { "id", "title", "start": "flag", "steps": [ { "text", "done": "flag" } ] } ],
  "areas": {
    "kyoto": {
      "name": "Heian-kyo", "sub": "The imperial capital",
      "ambient": "petals" | "leaves" | "rain" | "fireflies",
      "tint": [color, alpha],
      "map": [ "rows of characters" ],
      "scrolls": [ "one text per * on the map, in reading order" ],
      "exits": { ">": { "to": "estate", "at": "<", "if": ["flag"], "locked": "...", "travel": "..." } },
      "items": { "p": { "sprite": "page", "if": ["flag"], "text": "...", "do": { "add": { "pages": 1 } } } },
      "props": { "e": { "sprite": "rubble", "solid": true, "alt": { "if": ["flag"], "sprite": "wallblock" } } },
      "npcs":  { "1": { "name": "...", "sprite": "emperor", "talk": [ ... ] } }
    }
  }
}
```

- **Map characters** for tiles are listed at the top of `src/core/tiles.js`
  (grass, paths, water, sakura, torii, pagoda, roofs...). `@` is the start,
  `*` a time shard, `w` a rift wisp, `G` the rift gate, `c` a crane, `k` a koi.
- **People** say the first entry of `talk` whose `if` conditions all hold.
  An entry can have `lines`, `mark` (shows a "!" over them), `do`, and a
  `quiz` (`kind`: vocab, cause, region, timeline or mixed; `count`; `win` and
  `lose`, each with `lines` and `do`).
- **Conditions** are flag names: `"flag"`, `"!flag"`, `"pages>=3"`, `"shards>=8"`.
- **Actions** (`do`): `set` flags, `add` to counters, give `shards`, add a
  `note` to the journal. Beating a wisp adds 1 to `wisps_<area id>`.

The Japan world is generated by `tools/build_japan_world.py`, which also
checks that every person, item and exit can be reached. Edit that file and
run `python tools/build_japan_world.py` rather than editing the JSON by hand.

Chapter 15 (The Muslim Empires) is generated the same way by
`tools/build_ch15_world.py`, which writes the whole chapter file: questions,
cutscenes and the five-area world. Its content follows the class textbook.

Optional extras a world can use:

- `world.zoom` (default 1.5) - how close the camera sits.
- `world.music`, `chapter.storyMusic` - track names from `src/core/music.js`.
- `world.gateAt` - where the goal text says the rift is.
- `area.walkers` - people or animals that walk a loop:
  `{ "sprite": "porter", "path": [[3,5],[36,5]], "speed": 24, "pause": 800, "if": ["!flag"] }`
- `area.birds` - `{ "sprite": "gull", "n": 5 }` flying overhead.
- `"wander": 2` on an NPC lets them stroll within 2 tiles of home.
- `"fx": 1` in an action shakes and flashes the screen.

Characters are drawn in `src/core/people.js`; buildings, trees and landmarks
in `src/core/tiles.js`.

### Buildings you can walk into

A door is an exit that is painted as a door. In the outdoor area:

    "exits": { "{": { "to": "palace", "at": "x", "as": "D" } }

`as` is the tile the exit is drawn as (`D` Japanese door, `j` arched door, or a
landmark such as `&`). The room is its own area with `"indoor": true` and a
`"style"` (`japan`, `ottoman`, `persian`, `mughal`, `taj`), and an exit back
out, also with `"as": "D"`. `"step": [dx, dy]` on an exit moves where the
player appears on arrival. Rooms use their own tile letters (walls `#`, wall
face `W`, window `V`, hanging `H`, shelf `S`, niche `A`, floors `. , a m`,
furniture `T B P L K J N R O F M I`, cushion `C`); see `paintRoom` in
`src/core/tiles.js`. In the builders, `tools/rooms.py` makes a room in two
lines. Add `"clouds": false` to an area to turn off drifting cloud shadows.

### Testing by playing

`tools/autoplay.js` is a robot player for a local copy. It holds W A S D to
walk, presses Space to talk and 1-3 to answer, all through the real keyboard
input, so it gets stuck wherever a player would. In the browser console:

    const bot = (await import('/tools/autoplay.js')).default;
    bot.run([['talk', 'Grand Vizier'], ['exit', '{'], ['items'], ['shards'], ['gate']]);
    bot.log

## Rift Island (the hub)

"Explore Rift Island" on the title screen lets you pick a hero and walk around
a floating island at night. Nine portals ring the circle, one for each AP World
unit. Units 1 to 8 each take you to an island of their own with a portal for
each chapter. Unit 9 has nothing built, so it is grey and locked. A floor circle
on each island takes you home. When a chapter ends you land back in front of the
portal you used.

- A chapter's unit is three chapters to a unit in book order. Add `"unit"` to
  its entry in `data/chapters/index.json` to put it somewhere else.
- Each island (map, gates, landmarks, people, signs, weather) is its own file,
  `src/core/islands/unit1.js` to `unit8.js`. The hub and the shared lists are in
  `src/core/islands.js`, and shared pieces in `src/core/islandkit.js`.
- The painter is `src/core/islandart.js`. Each island is its own scene, and its
  pictures are thrown away when you leave it, so only one is in memory.
- `tools/island.html?scene=Unit1&map=1` shows a whole island in one picture.
- Its music is the `hub` track in `src/core/music.js`.

Sounds for moving between places (portal, time rift, boss fight, doors, area
exits) are layered and synthesized in `src/core/transitions.js`.

## Music

Music is generated in the browser by `src/core/music.js` (no audio files).
There are several tracks: `story` (title and cutscenes), `hub` (Rift Island), `world`, `battle`
(speeds up each boss phase) and `victory`. A track is just rows of note names,
so you can edit the tunes or add your own in the `TRACKS` block. `M` mutes
music and sound effects.

Recorded tracks: list a file in `FILES` at the bottom of `src/core/music.js`
under a track name and it plays instead of the chiptune of that name (the
chiptune stays as the fallback). The adventure theme "Sands of Home" and the
battle theme "Boss Blitzfire" were made with ElevenMusic.
Chapter 2 registers its own cutscene and sailing tracks (assets/music/ch2/,
also made with ElevenMusic) with `music.addFiles` in `src/chapters/ch2/SailScene.js`.

A chapter can register its own recorded tracks with `music.addFiles(...)`, for
example Chapter 5 registers `ch5_story` (its cutscene track, in
`assets/music/ch5/`) when it loads. Music made with ElevenMusic.

Credits: Music made with ElevenMusic.

Chapters can add their own recorded tracks with `music.addFiles(...)`.
Chapter 1 plays `assets/music/ch1/ch1-story.mp3` for its cutscenes (`ch1_story`).

## Which music plays where

`src/core/music.js` maps track names to files: menus and cutscenes share the
big theme, walking around a chapter gets a calmer track written for its region
(`world.music` in the chapter, e.g. `bazaar`), and the battle has its own.
Add a region by dropping an MP3 in `assets/music/` and adding one name to `FILES`.

A track that belongs to one area or one boss fight goes in `src/core/soundtrack.js`:
list the file under `TRACKS`, then point the chapter's `areas` or `boss` slot at it.
Chapters 1, 2 and 15 use this.

## Directing cutscenes

Cutscenes are written as data in each chapter (see `CUTSCENES` in
`tools/build_ch15_world.py`). A shot can have a title card, a camera move,
set pieces (cannon, walls that fall, ships, rising domes), ranks of actors,
timed action ("beats": fire, volley, run, fall, emote ...), weather, a colour
wash for the time of day, and close-up "cut-ins" for a speaker. The full list
is at the top of `src/scenes/CutsceneScene.js`; the pieces live in
`src/core/cine.js`. Old one-line shots still work.

The heroes are PixelLab sprites (six of them, from `art/heroes`, are only in the Deep Archive: `src/arena/heroes.js`). `tools/import_heroes.py` turns the
exported ZIPs into the game's frames and menu portraits.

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
  scenes/                   Boot, Menu, Hub, Cutscene, World, Battle, Results
```

## Multiplayer

**To play:** the host picks a chapter, then "Host a multiplayer room" on the
class screen, and reads the 4-letter room code out loud. Everyone else clicks
"JOIN A ROOM WITH A CODE" on the title screen. Each player picks a class, the
host presses EXPLORE TOGETHER (walk the chapter as a group with one shared quest
progress, the host's, so your own solo save is left alone,
then fight the boss) or Skip to boss.

**Emotes:** press 5 to 0 (or click the face button) to show Hi, Nice, Love it,
Help, Haha or Over here above your hero, in the world and in the boss fight.

Friends can join while the group is exploring (the room code stays on screen),
but not once a boss fight has started. If the host leaves, the player who joined
next becomes the host and the game carries on. The host should keep the game tab
in front.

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
