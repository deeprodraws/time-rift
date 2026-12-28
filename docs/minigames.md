# How to build a Time Rift minigame

Five games are done and D (the owner) loved them all. The first two: **Two Camps** (`src/minigames/party/camps.js`, `camps-art.js`) and
**Race to Sumer** (`canals.js`, `canals-art.js`). Then **The Great Cart Race** (`carts.js`, driven from behind the cart), **The Frozen Siege** (`siege.js`, solo, side view) and
**Stars over Dadu** (`stars.js`, a side-view jumping game). They are the bar for quality and the best examples to read. A new
game must be as rich as those, but must feel like a *different* game: another verb, another camera, another place.

## What D likes and does not like
- Hates: a flat, basic map; labels that cover the play area; low effort; every game feeling the same.
- Loves: a real place from the chapter, with height, layers and moving things (water, fire, crowds, crops that grow);
  one strong color mood; rivals; a surprise hazard; getting shoved, and shoving back.
- Words live in the top bar (`P.ask`), never on the play area. Short signs in the sky or off the path are fine.
- **What you need to answer must stay visible the whole time**, together with the choice you are looking at
  (`P.ask(prompt, choice, color, true)` draws both lines big). D got annoyed at having to walk away to reread a prompt.
- Hazards must be obvious and fair: a warning first, a safe spot that is *bigger* than it looks, and nothing
  (message, water, tree) covering the thing the player must see at that moment.
- People are solid, about 4 heads tall: hero sheets, or `makePerson` from `src/core/people.js`. Never draw fingers.
- Grim facts (`grim: true` in a spec) are already filtered out of `P.facts`. Keep the tone cheerful, no gore.

## Keep it simple (D's biggest note, 2026-12-24)
D on the first Treasure Fleet, Coffeehouse Rush and Peter's Beard Shop: fun, but the controls were hard, the rivals were
too strong, and "people are having to learn so many new mechanics for every game ... a bit overstimulating". So:
- **The same hands in every game.** Arrows go the way they point (no rudders, throttles, balancing or slippery floors).
  SPACE does the one obvious thing, forgivingly, but the player aims (D asked for automatic aiming to go). The title card needs two lines, never more than three.
- **One new idea a game**, and at most one surprise. No meters to manage on top of the question.
- **Rivals a normal player can beat, but only just:** about 0.8 to 0.87 of the player's speed, reading for 1.5 to 3
  seconds, right about 60% of the time. (At 0.95 D could not win; at 0.7 it was too easy.) They go for a person, a person at most once every 12 to 20 seconds.
- **Calm:** few shouts, shakes and flashes, not many things moving at once, few names on screen (about six).
- Funny is good, goofy is not: the beard shop was "too goofy and weird" and is parked.

## Chapters 16 to 30: teach first (2026-12-24)
D has **not read chapters 16 to 30**, so a game that only tests is plain guessing. A player who knows nothing must be able
to play, learn and win. Everything is in `src/minigames/party/teach.js`:
- **Story pages** (`teach: [...]` in the spec, shown before the title card): 2 to 4 pages, each a heading, at most about 45
  plain words that tell a story (who, where, when, why it matters), and up to 3 names with one line each. Explain every
  name, foreign word and place. No page may be needed to work the controls. `picture(S, i)` adds a small picture.
- **`Deck`** deals each player's facts: 6 to 8 a round, new ones with `hint` true. Then the right answer glows, it earns
  points but does not count toward passing, and its `why` shows. It returns without the glow, and a miss returns soon.
- **D skips the story pages** (2026-12-24: "I sure as hell am not reading your briefs", and wants to keep testing that way).
  So the round alone must teach: play your own game without the pages and ask whether the glow, the pictures and the
  `why` lines make sense to somebody who has never heard of any of it. Keep the pages, short, for those who want them.
- **Dark but important history stays in** (D had sati put back: "It's dark, but important"). Do not mark such a fact `grim`.
  Mark it `solemn: true` and let the game go quiet for it: no fanfare, petals, cheering or jokes, only the points and
  the `why` (see `solemn` in `elephants.js`). Explain it plainly and with respect.
- **Things on screen explain themselves:** an answer is a name plus what it looks like, never a bare foreign word.
- Robots to test: one that guesses whenever nothing glows (nearly always fails), and a **learner** that knows nothing at
  first and remembers a fact it has seen once 70% of the time and twice 90% (passes about three times in four).
- D cannot notice wrong history here. Check every line you write against the textbook with `pymupdf`:
  `C:/Users/mikic/OneDrive/Documents/School/AP World/Textbook.pdf` (never copy its sentences, never commit it).

## The rules of a game
- Facts come only from the chapter's spec (`P.facts`, from D's textbook). Never invent, reword or drop facts
  (story pages may add background, if the textbook says it).
- **History must be needed to win.** A robot that guesses at random should nearly always fail; one that knows about
  80% should pass around three times in four; one that knows everything passes with room to spare.
- 60 to 95 seconds a round. Every action gets feedback, and every answer shows its `why` for 2 to 4 seconds, without
  hiding the next question from somebody who is ready for it. Use `P.remember(why)` for wrong ones.
- The game must work for a player who only has arrows/WASD and SPACE (a school Chromebook).
- Performance: paint once into textures (`canvasTex`), then only move pictures. No new textures per frame, aim for
  under about 400 ms to build, few live objects off screen.
- Screen is 480x270. The top bar covers x 88-392, y 0-44. Score chips cover y 254-268. Quit is at the top right,
  `P.passText` at the top left. In the real game a Sound button and a TEST button sit in the top left corner, x 0-20.

## The code
- Read the comment at the top of `shell.js`, then `camps.js` or `canals.js`. The shell gives lobby, countdown, rivals,
  chips, results, room play and sharing. Useful hooks: `sky` (first picture), `build`, `step`, `draw`, `mine`, `bot`,
  `act`, `key`, `move` (replaces the shell's own top-down moving), `event`/`P.tell`, `pack`/`unpack`, `over`, `passed`, `stars`,
  `ownGoal: true` (title card shows `line`), `quietNames: true`, `endWord`, `solo: true`. `P.camX`/`P.camY` scroll the world.
- **Room play:** each browser decides only for its own player (`P.owns(p)`); anything random that everyone sees must come
  from `P.rnd()` in `build` or from the shared clock `P.t`; things that happen to others travel by `P.tell`. Up to 4 people.
- Style: like the files beside it. Comments say why, in plain words. Small functions, no libraries.

## Working beside others
Several builders work in this same folder at once. Touch only: your own `NAME.js` and `NAME-art.js` in
`src/minigames/party/`, and your own test script `tools/shots/NAME*.mjs`. Do **not** edit `shell.js`, `net.js`, `index.js`,
`art.js`, `learn/`, `tools/shots/party*.mjs`, or another game. If you truly need a change there, work around it and
say so in your report. No git commands that change anything (no add, commit, stash, checkout). No `graphify update`.

## Testing
- The server is already running on http://127.0.0.1:8172 (do not start or stop it). `tools/party.html?ch=N&k=KEY` opens a
  game, `&mp=2` opens two pretend players side by side.
- Set `SHOTS` to your own folder. Write a robot like the branches in `tools/shots/party.mjs` (it steps the game by hand with
  rendering off, so 3 rounds take under a minute). Always run node with `</dev/null` and `timeout 58`; at most two browsers at once.
- Check: random, 80% and perfect robots; two pretend players staying in step and both finishing; no errors.
- **Look at your own pictures** (one contact sheet, plus a full-size frame or two) and be a harsh critic: flat? empty? muddled?
  anything overlapping? Fix it and look again. Expect at least three rounds of that.

## Speed on a Chromebook
Players use Chromebooks, so check speed before showing a game: `node tools/shots/gameprof.mjs CH KEY` (script under about 1 ms a frame is great, 2.5 is the limit), `slowload.mjs CH KEY` (time to paint the art) and `gpu.mjs CH KEY` (compare with Two Camps). Hundreds of thin strips must go through one batch (`Slices` in `carts-art.js`), not one Image each. Prove a drawing speed-up changed nothing by comparing pictures (`cartpix.mjs`, `arthash.mjs`).

## Calm games (from The Big Dig and Lantern Dragons on)

D had fun but could not learn with four players and so much going on. So:
- `rivals: 1` in a game: alone you meet one rival, not three. A room of friends gets no rivals.
- No pop-up screens during play. Fact cards that stopped the game were tried and D found them annoying. The explanation is a strip on the screen, and the next question waits about two seconds. Real players come from the chapter, so the names are not new to them.
- One thing to read at a time: the last explanation goes when the next question comes.
- Small effects, one surprise a round, and rivals never bump a person on purpose.

## The old minigames (D's decision, 2026-12-24)
None of the old minigames stays as it is. Each one is remade as a new game, clearly reworked, or cut, and D approves every cut. Order: new games for chapters 28 to 30, then the courtroom mode, then one more new game per chapter with a short "rework or cut" list for the rest.

## Second-round games: each with its own core (2026-12-25)
After chapters 28 to 30 D found the answer-picking games "kind of old". D loved Run the Country, and wanted another try after losing. So:
- Write the rules as plain logic first (`party/NAME-rules.js`) and let a test play many ways before drawing. Thinking ahead should win, acting too late should lose, and no blind habit should win well.
- No question bar. History is in how the game works, and the last page tells what really happened.
- `nation` (Run the Country, chapter 28) replaced the old budget game. Tests: `nationsim.mjs`, `nationlook.mjs`, `nationin.mjs`.
- `city` (Save the City, the Berlin Airlift, key `airlift` in chapter 26) is a team game: nobody competes, and helpers fill in. Tests: `cityfast.mjs` (the real code without a browser, a few seconds), `city.mjs` (real keys), `citymp.mjs [lossy]` (two players).
- A team game sets `team(p)` in its spec. The end page then has no places and no crown.
- Shared things in a room without a referee: each player keeps notes with a version number, and the newest note about a thing counts. See the top of `party/city.js`.
- Art comes first too (D, 2026-12-25): compare every new game's picture with the siege, stars and fleet games. One strong time of day, rim light, per-pixel ramps, mirrored ground, glowing windows, one big subject.
- Main actions must be seen, not guessed: big labeled squares to walk onto, and the first choice comes before the clock starts. History text comes from the textbook only.
- `city` is in Chapter 26 since 2026-12-27: the Mapmaker opens it in place of the old sorting game (flag `bloc_played`). Test: `PORT=8172 node cityin.mjs [won|lost]`.
- `spy` (Find the Spy, the night camp before Plassey, chapter 18, `?ch=18&k=spy`) is about working out who it is: a report says where the spy was, and whoever a light showed elsewhere is cleared. In a room the players take turns as the spy. The rules and the shared story are in `party/spy-rules.js`. Tests: `spysim.mjs` (ways to play), `spy.mjs [smart|blind|idle]` (real keys), `spymp.mjs [lossy]` (two players), `spypage.mjs`. Not in the chapter yet: D tries it first.
- `march` (The Long March, chapter 23, `?ch=23&k=march`) is a chase seen from the side, and the model for what D likes: speed, rivals, a world that rushes past, big moments (rafts, a falling bridge, an avalanche). The course is in `party/march-course.js`. The pursuers are at most LEAD behind you, each player has their own. Tests: `march.mjs [good|clumsy|walk]`, `marchmp.mjs [lossy]`, `cityload.mjs march`, `marchin.mjs [won|lost]`. In Chapter 23 since 2026-12-28 (the Long March Veteran, flag `march_played`). It teaches while you run: a fact on the plank, then a fork with two roads and two answers (`forks` in `learn/ch23.js`); passing needs 3 of 5 right. Every action game needs something like this.
- Never store a value called `off`, `on` or `emit` on a Phaser object: it hides the engine's own function and leaving the game crashes. The shell uses the true time between frames (`rawDelta`), not Phaser's smoothed delta.
- `britain` (Battle of Britain, chapter 24, `?ch=24&k=britain`): fly over London at night, shoot down bombers, and fly through the ring with the right answer (it doubles your guns). London belongs to everybody, points to each pilot. Raids, bombs and downed planes are worked out from notes in `party/britain-raids.js`, so lost messages do not matter. Tests: `britain.mjs [good|clumsy|idle]`, `britainmp.mjs [lossy|end]`, `cityload.mjs britain`. In chapter 24 since 2026-12-28: the air raid warden opens it; it took the place of the old blackout game and keeps the flag `blackout_played` (`britainin.mjs [won|lost]`). (Do not name a field on P `down`, `move`, `hit` or anything else the shell has as a method.)

## Music
A game's own id picks its track in `party/tunes.js`; a game without one keeps the music of the place. To add a track: encode it to `assets/music/minigames/mg-NAME.mp3` at about -15.4 LUFS (160k), name it in `FILES`, run `python tools/minigame_loops.py` (finds the loop, writes `tunepoints.js`), then `node tools/shots/tunes.mjs`. `music.borrow(name)` puts a track on and `borrow(null)` gives the music back to the place. The loop player (`looptape.js`, `looppoints.js`, `loopends.js`) and `music.js` came from branch `all-together`; only `borrow` was added here.

## Art check (D, 2026-12-28)
D missed the art of the first games ("those were awesome"), so the Battle of Britain was repainted twice in one day, and both were worse:
- Repaint 1, more color and detail everywhere, chunky planes, bus and tea stand: "my eyes are literally burning".
- Repaint 2, the same drawing darkened, one rival: "getting progressively worse. Looks so childish. Out of these ones the first one was the best, even if it was terrible".
The first version came back for a while.
Rules: do not repaint a whole game from one sentence. Show ONE still picture of a small part first and wait for D's eye. Numbers (`tools/busy.py`) can show that a screen is busy, never that it is good. Avoid toy shapes: big heads, fat planes, bright plain colors.

**What worked (same day):** D named Stars over Dadu as the best art, got ONE still picture of London painted with the same light plan, and said "Yes, build it". The game's art is now built from that still (`tools/stills/london.js`, saved as a picture with `tools/shots/still.mjs`). The recipe: deep blue night, one huge low light behind the main landmark, thin moonlit edges, warm light only in a few windows, few dark colors, real proportions instead of toy shapes, planes worked out pixel by pixel. Do every new game this way: still picture first, D's yes, then build.

Dropped: a steam train race for chapter 17. D on the picture: "that train looks stupid". Not to be built.
