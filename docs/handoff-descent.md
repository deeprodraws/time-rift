# Handoff: Knowledge Arena, both games (branch descent-play)

## Done
- The Descent screen (`src/arena/DescentScene.js`), Pass the Artifact screen (in `ArchiveScene.js`), choose-a-game page (keys 1, 2, 3).
- Artifact rules now: hidden fuse 10 to 30 s, at least 8 s after a pass, two deep answers win back a life.
- Walked in headless Chrome: title, Rift Island, clock tower door, tavern, violet hall, arena, a full Descent, a full Artifact match against the Archivist, Deep Archive start, back out to the island. No console errors. Not played by a person.

## Left
- Still only 21 questions. About 40 more needed (the helper was stopped by a usage limit before saving any). At least 8 per unit, every answer checked with `tools/check_arena.py`.
- Tavern door (`HubScene.js`, Code-1's file): the walk-in window is only 2 px (blocked at y 164, triggers below 166). A slow computer can stop just short. Widen to `TAV_DOOR.y + 12`.
- Play from separate computers: needs new database rules, ask D first.
- This branch is based on `descent`, so its Rift Island is older than `all-chapters`. Merge after `tavern` / `arena`.

## Play it
`python -m http.server 8097 --bind 127.0.0.1` in this folder, then open http://127.0.0.1:8097/ , EXPLORE RIFT ISLAND, pick a class, walk up into the clock tower door, walk up the violet hall.
