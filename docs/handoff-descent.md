# Handoff: Knowledge Arena, both games (branch descent-play)

## Done
- The Descent screen (`src/arena/DescentScene.js`), Pass the Artifact screen (in `ArchiveScene.js`), choose-a-game page (keys 1, 2, 3).
- Artifact rules now: hidden fuse 10 to 30 s, at least 8 s after a pass, two deep answers win back a life.
- Walked in headless Chrome: title, Rift Island, clock tower door, tavern, violet hall, arena, a full Descent, a full Artifact match against the Archivist, Deep Archive start, back out to the island. No console errors. Not played by a person.

## Left
- Still only 21 questions. About 40 more needed (the helper was stopped by a usage limit before saving any). At least 8 per unit, every answer checked with `tools/check_arena.py`.
- Fixed (D asked): heroes really sit (torso and bent legs), barrel moved away from the arena hall, hall wider and slides you in, tavern door window on the island widened (`HubScene.js`, Code-1's file, one line).
- Play from separate computers: needs new database rules, ask D first.
- This branch is based on `descent`, so its Rift Island is older than `all-chapters`. Merge after `tavern` / `arena`.

## Play it
`python -m http.server 8097 --bind 127.0.0.1` in this folder, then open http://127.0.0.1:8097/ , EXPLORE RIFT ISLAND, pick a class, walk up into the clock tower door, walk up the violet hall.

## Second round of D's notes (done)
- Tavern: nook, Codex arch and bar openings much wider. Skin tone squares in the ESC menu; wave and mug hands match. Drinking animation (after a toast, and now and then while holding a drink). Mug hides behind you when you face away.
- Arena: the practice partner is drawn as Archivist Ode. ASK D: is that the "Archivist from the boss design"? No other design was found in the repo or chats.
- The Archivist can now lose (sometimes goes blank). M no longer mutes while typing.
- Sounds in all three games (`src/core/sfx.js`, Code-1's lane, additions only), alarm and flashing words before the artifact bursts.
