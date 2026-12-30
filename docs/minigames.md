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
Ten games have tracks (2026-12-29). Weak loop: `mg-peace` (match 0.61), it jumps at 1:44, so only a long wait before a 95 second game reaches it.

## Art check (D, 2026-12-28)
D missed the art of the first games ("those were awesome"), so the Battle of Britain was repainted twice in one day, and both were worse:
- Repaint 1, more color and detail everywhere, chunky planes, bus and tea stand: "my eyes are literally burning".
- Repaint 2, the same drawing darkened, one rival: "getting progressively worse. Looks so childish. Out of these ones the first one was the best, even if it was terrible".
The first version came back for a while.
Rules: do not repaint a whole game from one sentence. Show ONE still picture of a small part first and wait for D's eye. Numbers (`tools/busy.py`) can show that a screen is busy, never that it is good. Avoid toy shapes: big heads, fat planes, bright plain colors.

**What worked (same day):** D named Stars over Dadu as the best art, got ONE still picture of London painted with the same light plan, and said "Yes, build it". The game's art is now built from that still (`tools/stills/london.js`, saved as a picture with `tools/shots/still.mjs`). The recipe: deep blue night, one huge low light behind the main landmark, thin moonlit edges, warm light only in a few windows, few dark colors, real proportions instead of toy shapes, planes worked out pixel by pixel. Do every new game this way: still picture first, D's yes, then build.

Dropped: a steam train race for chapter 17. D on the picture: "that train looks stupid". Not to be built.

## Blender sprites in a painted scene (D, 2026-12-28: "omg! that's beautiful! ... use that technique for all the minigames")
The model is Last Ship to Nagasaki (`harbor`, chapter 16, `?ch=16&k=harbor`). D wants three games made this way, then a handoff to the next chat. Done: 1 (Nagasaki). D's rule: "make sure the pixelation matches how pixelated the hero is though, and it should still look like what it's supposed to be".

1. **Still first.** Paint one 480x270 picture in code (`tools/stills/NAME.js`, saved with `tools/shots/still.mjs NAME`): one huge low light, dark shapes with thin warm edges, warm windows, 2 or 3 layers of depth, the hero standing in it. Show D. Build only after a yes. Then move the painting functions into `party/NAME-art.js`.
2. **Blender for anything that turns or has perspective** (cannon, ships, vehicles, big machines). Scenery, people and text stay drawn. Scripts: `tools/blender/cannon.py` (perspective, matched to the scene: level camera, lens shift, horizon on the scene's row) and `ships.py` (no perspective, for things seen at many sizes). They use the processor only; four runs side by side take 20 to 90 seconds, depending on what else is running:
   `"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P tools/blender/ships.py -- OUTDIR junk`
3. **Two renders of every view:** one with light, and one where each part (hull, sail, flag...) has its own flat color. The light in Blender must come from the same side as in the painting.
4. **Never just shrink the render: that looks like soft 3D.** `ships_pixels.py` and `cannon_pixels.py` give every pixel one part and one step of that part's ramp (4 to 6 colors), remove lone specks, and add the dark outline. Thin things (flags, masts, crosses) get extra weight, so they survive at small sizes.
5. **One sprite pixel = one hero pixel.** Make each size on its own (8 ship sizes) and each heading on its own (every 30 degrees, mirrored for the other side). Never `setScale` a sprite in play.
6. **Kinds must differ by their whole color, not a flag or a stripe** (D, 2026-12-28, on the first version: "kinda hard to distinguish the ships and match them up with the bottom corner guide"). Four of the seven ships had cream sails. Now each country has its own sail color: white with a red cross, yellow, black and white stripes, blue, purple, green, red. Put every kind side by side at the smallest size, by day AND with the night tint; if two could be mixed up, change the big color. The sail colors are a game choice, not history.
   **A guide shows the very same sprite as the thing in play**, never covered by a slash (a small X in the corner is enough), with a short name under it. The thing you aim at shows that same short name over it. When things overlap, the name and the hit go to the one in front (`front()` in `harbor.js`).
7. **Time passing is free drama:** every layer has a night copy (`night()` in `harbor-art.js`, with the lit windows put back) that fades in while the sun sinks. Sprites get a tint.
8. Files load while the title card is up (`loadSprites`), and the round waits at zero until they are there.

**What makes the game itself work:** the history is the rule you act on (each ban changes which ships you turn back), nothing stops the action, the current rule stays visible in the world (the notice board), and there is one big moment at the end.
Tests: `harbor.mjs [skill|all|idle] [rounds] [picture times] [tag]`. Knowing 80% wins about 17 in 20, shooting everything or doing nothing never wins. A robot that steps the game by hand must set `G.loop.rawDelta` each step, or time runs at a random speed.
In chapter 16 since 2026-12-28: the Shogun's Magistrate opens it in place of the old sorting game (still in `ch16/games.js`, not used), with the same `harbor_played` flag, so old saves count. Test it there with `PORT=8172 node tools/shots/harborin.mjs won|lost`. Story pages open before sprites have loaded, so `picture()` must return a canvas at once and fill it in later (`pageTex`).
Rooftops of Canton (`canton`, chapter 20): D said "a little too easy, you just grab what the guide tells you", was offered a harder one, and chose to keep the first version, with its board. In chapter 20 the River Pilot opens it in place of the old river watch (still in `ch20/games.js`, not used), with the same `opium_played` flag. Tests: `canton.mjs`, and `cantonin.mjs` (inside the chapter).
Run at most two test browsers at once when other chats are busy: with three, every one timed out.

## The look to aim for: the boss fights (D, 2026-12-28)
D: "tell all of our minigame [chats] to take inspiration from 'new boss fights' ... just look at its most recent work. The shift from render to a beautiful pixelated version is just, perfect."

Look first, in the worktree `../break-the-boss` (read only, another chat works there): `assets/boss/ch25` to `ch30` (backs and strips of frames). The code: `tools/blender/pix.py` (`chunk`, `patches`, `land`, `clean`), `kit.py` (`who`, the object-id picture), and any `chNN_px.py` (about 13 lines, one boss). Copy what you need into your own file in this worktree; never edit or write there.

How it gets from render to pixel art. It never shrinks a picture; it decides each pixel:
1. **Model for pixels.** Big flat planes and hard edges, chunky parts, `CHUNK=1`: no soft round bodies. Only faces, bells, wheels and globes stay round. One low, strong light.
2. **Render two pictures:** the lit one, and one where every OBJECT has its own id color (`who`).
3. **Each pixel belongs to one object,** chosen by vote. Small telling things (eyes, poles, straps, handles) get extra votes and stay whole (`KEEP`). Its color comes only from that object, so nothing blurs together.
4. **Flat patches:** `patches()` turns soft fades into areas with hard borders.
5. **3 to 5 shades per material,** never a smooth fade. Dark shades lean blue, light ones lean warm, and the contrast is pushed (`pop`).
6. **Dark lines inside,** wherever one big object passes in front of another, plus a dark outline around the whole thing and a lighter top edge.
7. **Clean up:** stray single pixels join their neighbor. No dither on solid things; dither only in smoke and mist.
8. **The background stays behind:** same method, but hazier, paler, fewer colors and softer lines than the things you play with. Quiet sky, one clear idea per layer.
9. **One color mood per scene,** with one or two strong accents on what matters (the red star, the striped chimneys).

One difference: the bosses are drawn on a half-size grid and doubled. In a minigame one sprite pixel must still equal one hero pixel, so run the same steps at the hero's pixel size, and never mix two pixel sizes in one scene.
Test: at 1:1, does it look drawn by hand, or like a filtered 3D render? Smooth fades, speckle or mushy edges mean it is not done.

## Three action games per chapter, spread through the story (D, 2026-12-29)
D: "stop at three. Space them out based on how far they are in the world story." So each chapter from 16 to 30 gets exactly three action games, never two in the same area, with room between them. A game goes where its history belongs. Nothing goes into a chapter before D has played it. If the history does not fit a spot below, choose the nearest spot that does and tell D.
Numbers are the chapter's areas in story order (1 = first).

| Ch | Has | Still to make |
|---|---|---|
| 16 | Last Ship to Nagasaki, Castle Climb (both area 4, Nagasaki) | one early: 1 Calicut or 2 Malacca |
| 17 | Bicycle Craze (4 London), airmail (5 Sydney) | one early: 1 Paris |
| 18 | elephants (3 Calcutta), The Rubber King's Secret (late: 5 Natal), Find the Spy (2 Plassey, waits for D's verdict) | none, if D likes Find the Spy |
| 19 | Over the Andes (2 Andes), The Big Dig (6 Panama) | one in the middle: 3 Mexico or 4 Buenos Aires |
| 20 | Rooftops of Canton (5 Canton), Lantern Dragons (6 Beijing) | one early: 1 Istanbul to 3 Cairo |
| 21 | express (3 Petersburg), The Emperor's Rider, Lights in the Fog (both 5 Tokyo) | none: move the Rider to 4 Edo if its history fits |
| 22 | Taxis of Paris (2 the front), Paris Paperboy (4 Paris), The Map Cutters | none: Map Cutters must not be a second game in Paris; try 6 Cairo, the broken promise to the Arabs |
| 23 | The Tallest Tower (1), Mural Masters (2), The Long March (4) | none |
| 24 | Battle of Britain (1), Tehran 1943 (4), The Shadow Speaker (6) | none |
| 25 | Live from Space (4 Seattle), crane (5) | one early: 1 Kerala to 3 the port |
| 26 | Save the City (2 Berlin), Jump to Freedom (5 the Wall), Space Race (6 Moscow) | none |
| 27 | The Midnight Ride (2 the coast), Road to Havana (3 Cuba), Street Football (4 Santiago) | none |
| 28 | Run the Country (2), canoe (3 Accra), Voting Day Flight (6 South Africa) | none |
| 29 | Last Truck South (3 the shipyard), Home Run Night (2 Quemoy), The Last Sparrows (4 the commune) | none |
| 30 | Wall Breakers (2 Berlin), First Burger in Moscow (3 Moscow), Black Tide (5 New York) | none |

In their chapters since 2026-12-29: `berlin` (26), `midnight` and `havana` (27), `flight` (28), `korea` and `sparrows` (29), `moscow` and `oil` (30). Each has its own new person, opens after the story of its area is done, and gives one shard. Test: `PORT=8172 node tools/shots/lastin.mjs 26..30`.

## Quick moments: what replaces the old card quizzes (D, 2026-12-29)
Between the action games, about two per chapter. A quick moment takes about 25 seconds, happens in a real place from the chapter, and has one simple action done three or four times. **You cannot lose.** A wrong choice shows why, and the same thing comes back once.
Three kinds: **stamp** (people hand you papers at a desk and you stamp them), **place** (put things where they belong on a big map or table), **talk** (someone argues with you, you pick what to say, and their face changes).
- Code: `src/minigames/quick/index.js` is the shared base (bar, dots, reason line, queue, ending); each kind is one file; facts are in `quick/chN.js`. Nothing in `learn.js` or `party/` is touched. Dev page: `tools/quick.html?ch=N&k=KEY`. Robot: `node tools/shots/quick.mjs CH KEY right|wrong|mash|idle`.
- Keys: arrows and SPACE only. No timer. One thing to read at a time, at most about 12 words, in plain words D's classmates know. A name nobody has met yet gets explained in the same line.
- D has not read chapters 16 to 30, so the scene itself must give the clue needed to work out the answer. It should never be a memory test of something the player was not told.
- The action must feel good: weight, sound, a small reaction every time. The person in the scene reacts to what you did.
- Art: real pixel art, muted and grounded, one light source, real proportions, people about 4 heads tall or a proper bust, never drawn finger close-ups, nothing floating, nothing drawn big and shrunk.
- Courtroom games are NOT part of this. D wants them remade in a later version.
- Built 2026-12-29, none in a chapter yet: `16 exam` (stamp), `22 sides` (place), `24 quit` (talk). Each kind file says at its top what a new chapter's spec must supply. Speed: `node tools/shots/quickcost.mjs CH KEY ...`; all three cost under 0.2 ms a frame at 4x slowdown (their own code, not drawing).

D loves all three (2026-12-29) and asked for the rest. D found the British official "really uncanny because of their style": people must look like the exam scholars in `stamp.js` (small, simple, flat pixel busts), never half realistic.
Where they go (area in brackets). Each has its own file `quick/scenes/chN-KEY.js` exporting SCENE (the whole spec); `quick/chN.js` already imports it, so do not edit that.
- **stamp:** 17 mill, 19 rio, 20 cairo, 21 village, 23 posters, 27 favela, 28 delhi, 29 tokyo, 30 vote (Guatemala)
- **place:** 16 malacca, 18 batavia, 19 mexico, 24 factories (Stalingrad), 25 halls, 26 boom, 29 vietnam, 30 summit
- **talk:** 17 bismarck (Berlin), 18 delhi, 20 sudan, 21 edo, 22 bombay, 23 russia, 25 sky, 26 protest, 27 plaza, 28 tehran
Old card games not on this list become normal conversation or are cut, but D approves every cut first.
D said "Make them conversations" (2026-12-29). D approved this exact list ("Yes, all 30"). Done 2026-12-29 with `tools/convert/games_to_talk.py` (all the words are in it; run it again if a chapter JSON is ever rebuilt from `build_chN_world.py`). A talk entry with `"more": true` goes straight on to the next thing that person says. The old game code is still there. Test: `PORT=8172 node tools/shots/talkin.mjs 17 18 ...` (one browser for all). The 30: 17 line, sort; 18 veld, kinds; 19 sparks; 20 reforms; 21 war, rail, reel; 22 home, nile; 23 budget; 24 carrier; 25 relay, chain; 26 plan, sputnik; 27 reform, market, barbudos, radio, pendulum; 28 dam, africa; 29 launch, harvest, purge; 30 dike, square, chains. Keep each `KEY_played` flag being set (quests and other people's lines wait for it) and keep every codex note and shard. Not on the list, because an action game takes their place: 16 zones, 17 crowd, 18 plan, 19 riders, 19 exports, 20 kettles.
All 30 exist since 2026-12-29 (27 scenes plus the first three); none are in a chapter yet, they wait for D's try. Run `quick.mjs` in the foreground only, one at a time, never with `timeout` around it: a killed run leaves its browser open, and dozens of those once stalled the computer. Shared painters for new scenes: `scenes/wear.js`, `stamp-wear.js`, `place-person.js`, `ch17to22-bits.js`.
