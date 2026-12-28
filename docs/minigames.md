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
