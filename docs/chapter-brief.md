# Brief: build one new Time Rift chapter

**Updated 2026-12-14, these override the text below:** start with `git switch -c chapter-N all-chapters`. Follow `docs/chapter-style.md` for looks, layout and games (do not copy chapter 16's look). Paint art from `enterArea`, not `paintMap` (see `src/chapters/ch19/scenery.js`). At most 2 builders run at once. Use your own model name in the commit line.

You are building ONE new chapter of "Time Rift", a Phaser 3.80 plain-JS browser game (no build step, ES modules, 480x270 pixel art, must run on 4GB school Chromebooks). It is a co-op AP World History game: each chapter has an intro cutscene, an explorable overworld with people, quests, minigames and time shards, then a boss fight that quizzes the chapter's vocabulary.

Your chapter number N is given in your prompt. You work in your own git worktree of the repo. FIRST STEP, before anything else: run `git switch -c chapter-N 23973c6` in your worktree (23973c6 is the current tip of the local `all-chapters` branch, which has every chapter up to 16). If your worktree started from another commit this moves you to the right code. Four other agents are building other chapters at the same time in their own worktrees.

## The source (strict)

- The ONLY source for history content is the owner's textbook: `C:\Users\mikic\OneDrive\Documents\School\AP World\Textbook.pdf` (Stearns, World Civilizations: The Global Experience, 8th ed., 998 pages, has a text layer). Read it with Python `pymupdf` (`import fitz`). The Read tool cannot render it. Brief contents are on PDF page 7. Find where Chapter N starts and ends, extract its text to a file in your temp/scratch area OUTSIDE the repo, and read all of it before designing.
- Every fact, name, date, term and place in the game must be in Chapter N of that book. Do not add facts from your own knowledge, even true ones.
- Write everything in your own words. Never copy sentences from the book. Never copy the PDF or its extracted text into the repo (the repo is public).

## What to study first (in the repo)

- Chapter 16 is the newest chapter and the model to follow: `tools/build_ch16_world.py` (if present), `data/chapters/ch16-asian-transitions.json`, `src/chapters/ch16/*`. Also read ch9 (`tools/build_ch9_world.py`, `src/chapters/ch9/mod.js`, `art.js`) for a second example.
- Minigames are now LEARNING games: `src/minigames/learn.js` and `src/minigames/learn/chN.js` (see `learn/ch16.js` and how ch16's mod calls `playLearn`). You win them by knowing the chapter, not by timing. Build your minigames this way: add `src/minigames/learn/chN.js` for your chapter (this one new file outside your chapter folder is allowed) and wire it like ch16 does.
- `src/chapters/ch4/gamepanel.js`: shared helper for minigame panels with painted backdrops. Use it or copy its approach.
- `src/scenes/WorldScene.js` (areas, npcs, talk, quests, exits, apply/ok flags), `src/core/launch.js`, `src/scenes/CutsceneScene.js` + `src/core/backdrops.js` + `src/core/cine.js` (cutscene shot format and available backdrops), `src/core/people.js` (code-drawn people via world.cast), `src/core/tiles.js` (shared tiles), `src/core/music.js` (track keys), `src/core/guide.js`.
- How the boss uses a chapter's `vocab` and boss block: read an existing chapter JSON top section and `src/scenes/BattleScene.js`.

## What to build

Files you create (and the only files you may create or edit):
- `tools/build_chN_world.py` : generates the chapter JSON (like the ch9 one). Run it to produce the JSON.
- `data/chapters/chN-<slug>.json`
- `src/chapters/chN/mod.js` and `src/chapters/chN/art.js` (more files in that folder are fine)

Do NOT edit any shared file (`src/core/*`, `src/scenes/*`, `data/chapters/index.json`, other chapters, `index.html`). If you truly need a shared change, do not make it. Describe it in your report instead. The lead will add your entry to `index.json`. In your report give the exact entry, in this shape:
`{ "id": "chN-<slug>", "title": "Chapter N: <textbook chapter title>", "subtitle": "<short>", "file": "chN-<slug>.json", "number": N, "years": "<span the textbook chapter gives>", "color": "#rrggbb" }`

Content of the chapter:
- Intro cutscene of 3 to 5 shots using existing backdrop keys that fit the region, plus a short outro. Narration from the textbook chapter only.
- 4 to 6 areas that follow the textbook chapter's sections in order, each a different place and time from the chapter, joined by exits. Area names carry the place and date.
- About 15 to 22 time shards (`shardsNeeded`), earned through quests. Quests with clear step text. People teach the chapter's key ideas in short lines (1 to 3 lines each, simple words, a little humor is fine, no invented facts). Journal notes summarize what was learned.
- 4 to 6 minigames in the learning style above, each tied to something from the chapter (a trade, a craft, a voyage, a debate...), using the different game kinds learn.js offers. Must be winnable, with a Stop button, and each sets its won flag the way ch16 does.
- A few carry or collect tasks with clear drop spots (gold ring, label, goal arrow).
- A complete `vocab` list from the chapter's key terms for the boss quiz, in the same format other chapters use. Use the standard boss format that existing chapters use (the owner will redesign bosses later). Give the boss a fitting name.
- `world.music`: pick the closest existing key from music.js (steppe, eastasia, europe, africa, americas, ocean, bazaar, caravan, world). `storyMusic`: "story".
- Always show where to go: a goal line and a gold goal arrow like ch9's mod does, pointing to the next person, pickup, drop spot or exit.

Art rules from the owner: "I want art with depth: shading, shadows, layering, nothing flat." So: buildings and props with light and dark sides, drop shadows, ground variation and decor layers, painted minigame backdrops. No big empty flat fields. Bake art once into textures. Nothing heavy per frame. Do not recreate characters or art from any existing game or show.

Code rules:
- Follow ch9's structure and naming, with your own prefix (`S.cN`, texture keys `cN_...`, flags prefixed so they are unique).
- Do not leave permanent patches on the shared WorldScene beyond what ch9 does.
- No new dependencies. No network calls. No audio files.

## Verify (no browser is available to you)

- `node --check` on every JS file you wrote.
- The JSON parses. Write a small check (can live in your build script) that: every map row has the same width, every exit points to a real area and arrival point, every quest `done` flag is set by some talk, item or mod act, every minigame is reachable, shards available >= shardsNeeded, every sprite/cast key used exists, every npc stands on a walkable tile and every area is reachable from the start by walking the exits.
- Re-read your mod for runtime errors: undefined variables, wrong S.* API names (check against WorldScene.js), textures used before they are made.

## Finish

- Commit your files in your worktree on the branch `chapter-N` you created in the first step. Do not push. Do not merge. Do not touch `main`. End the commit message with:
  `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`
- Final report, under 250 words: the textbook chapter title and PDF page range you used, the areas, the minigames, the branch name and commit hash, the exact index.json entry, anything you could not verify, and any shared change you wish for.
