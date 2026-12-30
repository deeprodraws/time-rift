# Making a Blender cutscene (recipe from the chapter 16 opening)

D approved this style and wants it for the other chapters. Chapter 16 is the worked example: copy its scene scripts.

1. **Script first.** Captions are the exact words in the game's JSON. Check facts in the textbook only.
2. **Plan about 12 shots of 2 to 5 seconds.** Every shot needs a reason: a scale shot, a face, a hand-held moment, an overhead, a reveal. Mix long lens (50 to 120) with very wide (17 to 24). Put something close to the lens. Never film two shots in a row from the same height or distance.
3. **One light story per shot.** Name the light (sun behind, lantern, rift). Rim light on the dark side, no glitter on water without a visible light, fog only where it adds depth (`fog_set`).
4. **People:** `Folk` and `Walker` in `folk3d.py`. Feet follow the distance walked, so set a speed, not a leg swing. Give everyone a job. Never hide someone halfway through a shot; decide for the whole shot. Two people working together stand apart so they do not melt into one shape. Mittens, no fingers. Zoom in on every face from the side before a full render: parts must sit solidly on the face with no gap.
5. **Heroes** are the game's own SpriteLabs sprites, placed by `pixel_film.py` from the `FEET` lines a scene prints.

## Commands (Git Bash, from this folder; two Blender renders at most at once)

    bash go.sh s1_storm RAW all 14        # quick look: every 14th frame
    bash go.sh s1_storm RAW s1a,s1c 1     # full render of chosen shots (skips frames that exist)
    python pixel_film.py RAW TEST         # just the pixel pictures, in TEST_px
    bash finish.sh RAW ch16-opening       # pixels, captions, music, sounds, both video files in film/

When shot lengths change, update `CUTS` in the scene, `CUTS`, `CAP` and `TITLE` in `pixel_film.py`, and the times at the top of `mix.py`.

## The chosen look (D, 2026-12-27: "We're sticking with this, go back to it")

D compared four versions and picked version 2, `film/ch16-opening-chromebook.mp4`: 15 frames a second, soft far background, glow, 48 colors a shot, light dither, made with `pixel_film.py`. Use it for every chapter.
Not chosen: the 2D drawing (`flat/`) and the flat-shaded 7.5 frames a second look (`pixel_art.py`, needs `SHARP=1` when rendering).

## Chromebook file

960x540, 15 fps, H.264 main profile, crf 29, `-tune animation`, AAC 80k, `+faststart`: about 5 MB for 43 seconds. Load a video only when its chapter starts.

## 2D version (flat/)

`flat/ink.py` draws flat shapes and ink lines in Blender, `flat/sail.py` has the ship, `flat/shots.py` has the shots, `flat/finish.py` adds captions and sound. People are drawn on every second frame and the camera moves on every frame. It renders on the processor, so it needs no graphics card slot, but it is slow while other chats render.

Note, 2026-12-27: the chapter 16 film was put in the game and D had it taken out again the same day. The game uses the drawn cutscene. Do not put a film in the game unless D asks.

## Blender pieces inside drawn scenes (test, 2026-12-28)

`rift/`: `rift.py` renders only the tear and the falling heroes' lights on a see-through background, 1:1 with the 480x270 screen, 12 drawings a second, on the processor. `pack.py RAW rift` turns them into two sprite sheets in the scene's colors. `shot.js` is the drawn shot using them. `node rift/record.mjs OUT old|new` films the shot without changing the game. Waiting on D's verdict.

**Second test, after D's notes (bigger pixels, background from Blender too):** `rift/scene.py` renders the harbor lit by the rift, with the camera locked to the heroes' feet by the time they land. `pack_harbor.py` makes 240x135 pictures (each pixel fills 2x2 on screen), 36 colors, almost no dither. `shot_harbor.js` puts the drawn heroes and the lights in front. `node rift/record.mjs OUT harbor` films it. Do not zoom the scene in code: it breaks the big pixels; move the Blender camera instead.

## The approved mix (D, 2026-12-28: "perfect!"): Blender worlds, drawn people

- Blender makes backgrounds, ships, weather, light and small far-off crowds. Heroes and every close-up person stay the game's own drawings, tinted to the scene's light.
- 12 pictures a second, 240x135 (2x2 pixels), 28 to 40 colors a shot, a light dither, single stray pixels removed. End the camera move, then loop the last seconds with a short melt.
- `rift/opening.py` (storm, cape, deck, market), `rift/scene.py` (rift), then `pack_opening.py` and `pack_harbor.py`, shots in `shot_opening.js` and `shot_harbor.js`. `CAP=170 node rift/record.mjs OUT harbor 33 all` films the whole opening. Run one recording at a time; three at once hung.
- Look at every shot at final size: foam streaks turned into pine trees and a peaked wave into a mountain. Keep what the caption names above y=222, where the caption box starts.

## START HERE: redoing a chapter's cutscenes (handoff, 2026-12-28)

D approved the whole chapter 16 opening ("Beautiful. This is exactly what I want for the rest of them") and it is in the game. Go chapter by chapter from 17. One chapter's opening at a time: make it, put it in, test it, send D an mp4, then go on.

**How chapter 16 is wired (copy this):**
- `assets/cutscenes/ch16/*.png`: the picture sheets, 240x135 cells, 16 across (3840 wide; never over 4096 either way). About 1.7 MB for an opening. Stay near that.
- `src/cutscenes/reel.js`: the `REELS` list (file, `n` pictures, `intro` = where the loop starts), `withReels(keys, film, drawn)`, `reel(A, key)` with `.show(beat)`, `beatOf(t)`. The pack scripts write the numbers to a .json next to them; copy them into `REELS`.
- `src/cutscenes/ch16.js`, bottom: `voyageFilm`, `deckFilm`, `marketFilm`, `riftFilm`. The old drawn painters stay as the backup if a sheet cannot load. Shot names stay the same, so chapter JSON and captions are never touched.
- `CutsceneScene.preload()` loads the sheets for that cutscene only and removes them after.

**Making a new chapter's worlds:**
1. Read the captions in `data/chapters/chNN-*.json` and look at the drawn painters in `src/cutscenes/chNN.js`: they already settled what each shot shows. Facts only from the textbook (Stearns), captions word for word.
2. Model each world in Blender like `s1_storm.py` to `s5_rift.py` (helpers in `kit.py`, `lib.py`). Leave out close-up people; those are the drawn painters. Small far-off crowds may be 3D.
3. Render with `rift/opening.py` as the pattern, pack with `rift/pack_opening.py` (new `SHOTS` rows: loop, melt, colors, light). Test on 3 frames before a full render; a full shot is 1 to 2 minutes.
4. Tint the drawn people to the scene's light, move them with the camera, and never zoom in code: it breaks the 2x2 pixels.
5. The rift and comets are reusable: `rift/rift.py`, `rift/scene.py`. D loves the rift tearing open and the heroes flying out; keep it for every chapter whose caption has a rift.

**Checking:** `node tools/cutscene_check.mjs play|slow CHAPTER_ID` and `film CHAPTER_ID OUT.mp4 seconds,per,shot [intro|outro]` (also writes OUT.png, a contact sheet). One at a time. If the game "did not start", the computer is overloaded or asleep: look before blaming the code.

**What D cares about:** cinematic camera moves, right lighting, big pixels that match the drawn people, 12 pictures a second (not too smooth), no doll-like 3D people, no drawn fingers, nothing floating, animals and props recognizable at a glance, the heroes exactly as they are. Chapters 16 to 30 are new to D: explain names in plain words.

**Chapter 17 (2026-12-28), and the faster way to do the next one:**
- `rift/ch17.py` holds all six worlds (garden, salon, america, revolt, mill, paris) in one file; copy its shape for the next chapter. `rift/town.py` has the reusable pieces: `Pile` (many boxes in one mesh), `house`, `bricks`, `cobble`, `Mini` and `pose` (small walking people), `Flag`, `Smoke`, `Rift`, and `level` (a camera that keeps walls upright, horizon set in game pixels).
- `src/cutscenes/riftfilm.js`: `riftOver(A, reel, tint)` plays the tear, the falling lights and the heroes over any world. The world's last camera needs the rift at (240, 80) and the ground under the heroes at y = 214, so use `level`, `screen` and `ground_at` as `paris` does. The falling lights are chapter 16's sheet.
- `rift/pack_ch17.py RAW OUT.png look` makes a contact sheet in the final pixels from a few test frames: do that first. The real pack holds a pixel's colour unless the new one is clearly nearer, which saves about a quarter and stops shimmer. Six worlds came to 1.9 MB.
- Make a loop repeat exactly (whole turns in 3 seconds, `tick(0)` to stop the clouds) and it needs no melt. Moving crowds need 6 melt pictures.
- Lessons: haze that suits the sea washes out towns (use 300 m or more); big dark smoke behind roofs turns into trees; leave a gap of sky behind anything that must read as an outline; a `nofog` building goes black once the rift lights the rest.
- `film` takes seconds per caption: `9/8,8/7` is two shots with two captions each. The game may not start while two renders run, so test when they are done.

**Chapter 18 (2026-12-28), what it added** (`rift/ch18.py`, `rift/pack_ch18.py`, seven worlds, about 2.1 MB). **D turned this look down: "a 3d render run through a pixelator". The worlds are kept but drawn the pixel art way below)**:
- `soft(name, colour, density, glow)` is smoke, steam and dust with see-through edges. Always use it: solid puffs look like rocks or bushes. End the scene with `finish(air)` instead of `fog_all(air)`.
- `Shots` is repeating musket smoke, `Elephant` a war elephant, `Mini(prop='aim')` a soldier firing, `Mini(prop='spear', kilt=...)` a warrior with a shield. `zoo` is a test scene for looking at animals close up.
- Runners in a loop go in lanes: each is one loop's distance ahead of the next like them, so frame 36 matches frame 0. A train stands still and one 36 m tile of land runs past it.
- For a crowd on a plain, end the camera 8 to 9 m up. At eye height an army is only a thin line. Raise it until the far group shows above the near group's heads.
- Trees need hundreds of tiny leaf lumps, a dark core and a trunk in the frame, or they read as floating boulders.
- A room upstairs needs the city outside lowered (`OUTS`), or the window shows only wall.

**The pixel art way (2026-12-29), use this from chapter 18 on.** D pointed at the boss fights: never shrink a render, redraw it.
1. Render each shot with `PX=1` (`rift/ch18.py`): 1440x810, plus a second picture where every object has its own id colour (`rift/idpass.py`). 24 pictures at 8 a second make one 3 second loop. The rift shot has 51 and repeats from 35.
2. `python rift/pixelart.py RAW OUT_FOLDER shot [shot ...]` makes the finished 480x270 sheets. Each pixel belongs to one object, each material gets 3 to 5 shades, dark lines go where objects overlap, and all pictures of a shot share one set of colours so nothing flickers. Per-shot settings are in `OPT`.
3. The camera never glides, because that shows it is 3D. Hold still and cut: `NEAR=0.05` (0 to 1) renders the same world from nearer, saved as `SHOTnear`.
4. In `src/cutscenes/reel.js` these rows have `w: 480, rate: 2 / 3`.
5. Models flat-sided, but smoke, steam and dust smooth, or they look like rocks. Thin things (wires, window bars, spokes) must be made thicker than real.

**Chapter 20 opening (2026-12-29), what it added** (`rift/ch20.py`, eight places, ten sheets; all pixel art way, no old look in it):
- Pieces to copy: `horse_mesh` (a real galloping horse in four poses, welded into one skin) and `Horseman`, `Man` (a small person with extra pieces: hat, braid, sword), `mosque`, `minaret`, `hut`, `cypress`, `eave` (a Chinese roof), `gun`, `Gulls`, `lane` and `march` (people or horses who loop without a jump).
- Dust in sunlight still turned into rocks, even smooth. Name its material `dst...`, let it glow in one flat colour, squash it, and give it no shadow.
- Keep the sun near 4 in daylight scenes. At 6 pale walls and sand burn out to yellow.
- Something a caption names (the sword) needs its base above y = 222 as well as its top: raise the rock, not the camera.

**Chapter 19 (2026-12-29), what it added** (`rift/ch19.py`, five worlds, nine sheets, 1.7 MB). It borrows the kit at the top of `ch18.py` and its render loop, so a new chapter only needs its own worlds.
- `dress(rows, ...)` is a `Mini` with extra clothes (shako, kepi, sombrero, sarape, backpack). `terrain`, `ridge`, `ground` make land; `door_shape` an arched opening; `maguey` and `nopal` are Mexican plants.
- People who stand still use pose step 0. Step 1 is mid-stride.
- A marching column moves a whole number of ranks per loop. Anything that is only there once (a flag) must stand beside the road, or it jumps back.
- A low sun behind the scene makes dark faces, dull sails and a white blob on water. Put the main light on the camera's side and turn off its shine on water.

**Chapter 21 (`rift/ch21.py`), what it added:** it starts from the kit of `ch19.py`. New pieces to reuse: `Steamer` (1850s warship with funnel, optional paddle wheels, sails and flag), `sea_mesh`, `cone` (snowy volcano), `pine`, `hip` (Japanese hipped roof), `cannon` (fortress gun), a horse and sleigh.
- Keep a white mountain or building away from the haze color, or it melts into the sky.
- A horse needs a neck and head thicker than real, or it reads as a deer at this size.
- `cutscene_check.mjs` now gives each chapter its own port and folders. `CAP=1200` raises the time limit when the computer is busy.

**Small people: use `rift/people.py`, not `Mini` (D on the first chapter 21 film: "why on earth are the women on the farm hitting that michael jackson lean").** `Mini` is one solid piece, so tipping it over looks like a dance move. `Folk` has hips, knees, elbows and a neck: say where the feet and hands go and the joints follow.
- Ready jobs: `mow`, `rake`, `gather`, `bind`, `walk`, `seated`. Kinds: peasant, woman, soldier, samurai, boatman, coat, lady.
- Someone who walks must really cover ground. A file where each takes the place of the one ahead repeats cleanly. Nobody walks or trots on the spot.
- The material name `eye` is protected in `pixelart.py`, because a one-pixel eye was being cleaned away. Keep skin darker than a white shirt, and put a soft light on the side the faces look towards.
- `rift.py` sets the processor. `ch21.py` switches to the graphics card when `nvidia-smi` shows it free (about 1.6 s a picture); copy that block.

**Chapter 22 (`rift/ch22.py`), what it added:** it starts from the kit of `ch21.py`. New pieces to reuse: `front` (a town house on any street, with shop awnings), `Motor` (an open car of 1914 with four riders), `Dread` (a steel battleship with turrets and smoke), `bags` (sandbags), `barbed` (wire belts), `Pigeons` (peck, then burst up). In `people.py`: hats `spike`, `kepi`, `brodie`, `wide`, `fez`, `flat`; jobs `march`, `wave`, `dig`; `Crowd`, which makes a hundred people from six.
- A marching file loops cleanly if every row moves forward two places per loop, and two spare rows start behind the camera.
- A picture that plays once and then repeats (a car arriving, birds flying up) is one sheet: put the first repeating picture in `intro`.
- White wall tops, handkerchiefs and smoke puffs land on faces or swallow them. Look for that first.
- Shell holes must not overlap, or the water in them floats like a plate.
- People working in a trench should be nearer than feels natural, and the drawn portrait covers the outer 170 pixels, so put the work on the other side (`level(..., cx=310)`).

**Chapter 23 (`rift/ch23.py`), what it added:** it starts from the kit of `ch22.py` and borrows the horse and the Chinese roof of `ch20.py`. New pieces to reuse: `scraper` (a stepped New York tower with lit windows), `Sedan` (1920s car), `horn`, `bone`, `sax` (instruments), horsemen (`horse_mesh` with `Folk` riders). In `people.py`: kind `flapper`, hats `sombrero`, `cloche`, `band`; jobs `charleston`, `warm` (hands to a fire), `fist`. In `src/cutscenes/ch23.js`: `bust`, which makes a close-up person from colors plus two small painters.
- Do not name anything `F0`, `F1`, `OUT` or `STEP` in a scene: the render loop uses those names.
- Writing on banners must be real words. Blender text with a Windows font does it (`msyhbd.ttc` for Chinese).
- Anything carried in a marching file repeats every row, so many flags in line turn into a wall. Use one file of small flags.
- Turn a horn player sideways, or the horn reads as a ball on the face.

**Still on the drawn version:** the endings of chapters 16 to 18, and both cutscenes of every other chapter.
