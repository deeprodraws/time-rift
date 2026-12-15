# Cutscene guide (animated painted shots)

The owner's rule: **nothing is plain**. Every wall, window, roof, cloth, face and ground has detail,
shading and something moving. Look at chapters 17 to 20 (`src/cutscenes/ch17.js`, `ch20.js`) and the
chapter 2 city shot (`src/cutscenes/ch2city.js`, people in `ch2cityfolk.js`). That is the bar.
Reuse its ideas: `dome` (lit pixel by pixel, true ribs), `masonry` (stone courses and brick bands), `arch` (glowing windows),
`layer` (one outline round a whole group), `jar`, `banner`, and `paintMerchant` with separately outlined fingers.

## How a shot works
- A shot is a function `name(A)` in `src/cutscenes/chN.js`, exported in `export default {...}`, and the
  set is registered in `src/cutscenes/index.js` (add one import and one entry, nothing else in that file).
- Chapter data (`data/chapters/<id>.json`) points at it with `"anim": "chN/name"` inside a cutscene shot
  (see `ch2-global-1200.json` for `ch2/city`). Keep the shot's `title`, `sub`, `lines`, `cam`.
- `A.bake(name, w, h, paint, {outline})` paints once. `A.live((c, f) => ...)` repaints each beat (animation).
  Return `{ tick(t, say) {...} }` for the camera (`zoomTo`) and for things driven by time or by the line spoken.
- Brushes are in `src/core/anime.js`, shared pieces in `src/cutscenes/kit.js`.
  Note: `onto(c, fn)` paints with source-atop, so it paints over EVERYTHING already on that canvas,
  not just the last shape. Paint a part on its own scratch canvas if you need it clipped.

## People: never the generic rig
- Do NOT use `figure()` from ch1.js or `body.js`. Both look like toys (tube arms and legs).
- The person the shot is about is a big painted close-up (head and shoulders, about 180 x 200) like
  `paintMerchant` in `ch2cityfolk.js` or `sultan` in `ch20.js`: shaded face, brows, eyes that blink, nose that
  sticks out past the cheek on a three quarter view, hair or beard that follows the head, hat or cap with
  shading, jewellery, costume details, a hand holding something that tells the story. Blink and sway in `tick`.
- Anyone standing in the middle distance is built with the HERO KIT: `part`, `cloth`, `leg`, `torso`, `arm`, `face`,
  `neck`, `rim` from `src/cutscenes/heroes.js` (see `src/cutscenes/folk.js` for three finished examples). That gives
  a person four heads tall with a real face (eye, nose, mouth, ear), bent arms, hands, legs and boots, and cloth that
  moves. Each person gets their own costume, hair, hat and thing in hand. Bake 8 frames (phase = frame / 8 * 2PI) and
  step them in `tick` so the cloth moves. Draw at full size (96 x 120, feet at y 113), never scaled.
- Do NOT use or copy `trader()` (armless pegs, they looked like chess pieces). It is being removed.
- Only people far away (under about 30 pixels tall) may be simple silhouettes, and they still need legs, a
  head with hair or hat, two tones of cloth and a walk. Good model: `walker` in `ch17.js`.
- The text box covers everything below y 228. Faces, hands and the thing that tells the story must be above it.
- NEW RULES, approved by the owner 2026-12-15, and they win over anything below. On a turned face the nose starts between
  the eyes and stays inside the face. Close-ups show face, shoulders and clothes: no big hands or bent arms above the text
  box unless the story needs one. Standing people keep their arms down or hold one simple thing. When you take something
  out, redraw the whole pose and keep the prop full size and readable. Models: `paintShah` (ch3people.js), `paintMerchant`.
- ARMS must belong to the body (owner's rule). Turned people use `reach()` from `limbs.js`, never `arm()`: fixed bone
  lengths, an elbow that bends back and down, a sleeve that joins the shoulder. Order: far reach, legs, body, clothes,
  held object, near reach, hands. Trace every arm back to its shoulder. Nothing may pass through a body or an object.
- HANDS must look right (owner's rule). Mid-distance people: draw `hand(c, x, y, dir, pose, skin)` from `limbs.js`
  over the end of every visible `arm` (poses `grip`, `fist`, `open`, `pinch`, `hang`, add more the same way). Close-ups: four separate fingers and a
  thumb with knuckles, each finger its own outlined piece. A hand must really grip or carry its object, and its cuff
  must sit on its wrist. Crop every hand and look.
- The four heroes use `heroParty` / `hero()` from `kit.js` and `heroes.js`.
- Crowds: dozens of small distinct walkers with colour variety, not copies.

## Detail checklist (every shot must pass all of these)
1. Sky: gradient with at least two cloud banks, birds or stars, a sun or moon glow.
2. Buildings: shaded sides (light from the sun), brick or plank courses, roof tiles, arched or shuttered windows
   with frames, sills and glass that glows or reflects, doors, chimneys, banners. Never a flat rectangle with dots.
3. Ground and water: texture, shadows under everything, reflections, ripples, grass tufts, dust.
4. Something is moving in every layer: smoke, flags, water, birds, lamps, dust, crowd, cloth.
5. Foreground props with weight (jars, bales, tools, plants) shaded, never one flat colour.
6. Domes, towers, pillars: ribs, bands, caps, finials. They must be attached to the building and sit on something.
7. Hair, beards, hats: smooth shapes, strands kept inside, no stray lines poking out.
8. Period correct for the chapter (check `docs/chapter-brief.md` and the textbook rules: Stearns 8th edition, own words, original art).

## Inspect it before you say it is done (this is the step that was skipped before)
Render with headless Chrome, at several times, then zoom into every area with NEAREST scaling and LOOK:

```
"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars --window-size=960,560 --virtual-time-budget=6000 --screenshot=OUT.png "http://127.0.0.1:8081/tools/cine.html?set=ch2&shot=city&t=3000"
```

(`python -m http.server 8081` from the worktree if nothing is serving it. `set` is the chapter file,
`shot` the function, `t` the time in ms. If the screenshot is a blank dark page, the status line says what
failed: open the URL in the Browser pane.) Crop faces, windows, domes and props at 3x with PIL `Image.NEAREST`.
Check at least 3 times in the shot (start, middle, end). Fix everything that looks like a plain block, a floating
part, a stray line, a crack in a face, or a cut off prop. Then look again.
Send the owner pictures (SendUserFile) of each finished shot, zoomed crops included.

## Rules
- Work only in the all-chapters worktree. Commit only your own files (never `git add -A`; other sessions have uncommitted work here).
- No PixelLab, no AI video, no copied art. 480 x 270 canvas, ES modules, no build step.
- A school Chromebook must keep up: bake static things once, stamp repeated sprites, keep live layers light.
- History facts from Stearns in your own words. Short sentences, no em dashes, no semicolons in on-screen text.
