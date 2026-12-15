# Dialogue portraits: how to draw them (research notes, nothing built yet)

## Gate
Draw ONE character with all six emotions first. The owner says yes before any other face is made.

## Size and framing
- Head and top of the chest only, about 80x80, above the text box.
- Three quarter view, not straight on. Straight on faces look flat and doll like.
- Same scale and shoulder width across the cast (children smaller).

## Construction order (general drawing knowledge, not from the sources below)
1. Skull ball, then jaw. The jaw shape is the first personality choice.
2. Eye line about halfway down the whole head. Nose halfway from eyes to chin. Mouth a third of the way from nose to chin.
3. Far eye narrower than the near eye. Nose breaks the far cheek outline or sits close to it.
4. Neck and shoulders with their own angle, not a straight post.
5. Hair as two or three big clumps, then a few stray pixels. Never single hairs.

## Personality before detail
- One main shape per person: round (warm), square (steady), triangle (sharp, scheming).
- The black silhouette alone should tell them apart.
- One signature accessory that belongs to their job and place, large enough to read, not five small ones.
- Vary age lines, nose, brow thickness, jaw, skin and posture. Do not reuse one face with new hats.
- Clothing and accessories for real historical people follow the textbook's time and place.

## Colour and pixels (FE Universe GBA tutorial)
- About 16 colours. About 5 skin shades, 3 per material.
- Shift shadows in hue toward purple, not just darker.
- One light source (upper right). Cast shadows under hair, hat and collar.
- No pillow shading, no banding. One or two anti alias pixels at a corner is enough.
- The outline is the darkest colour.

## Emotions (change brows, lids, mouth AND the head and shoulders)
| Emotion | Brows | Eyes | Mouth | Head and shoulders |
|---|---|---|---|---|
| Neutral | level | open | flat | at rest |
| Happy | a little raised | narrowed, lids curve up | corners up | head tilts, shoulders open |
| Worried | inner ends up | slightly wide, looking aside | small, one corner down | chin in, shoulders up |
| Angry | low, inner ends down | narrowed | tight or bared | chin down, leaning in |
| Surprised | high | wide, small pupils | open | head back |
| Sad | outer ends down | lids half closed, looking down | corners down | head drops |

Each character shows them differently: a proud admiral barely moves, a street child moves a lot. Blink and two mouth frames while talking. Make expressions readable first, subtle second.

## Hard rules (the owner has rejected faces for each of these)
- The top of the head is never cut flat. No hair and no hat means `bald: true`.
- Hats: the hat function starts with `H = H.fit();` then `H.cut(23);` (the brim height, 23 to 26). fit makes it wide enough for the whole head and pulls it down, cut removes the hair above it. Draw the crown from about x 25 to 65. Not for bonnets or small skullcaps.
- No hair poking out above or beside a hat. No pencils or other thin sticks tucked behind ears.
- Beards use `beard:`. Any other facial hair (sideburns, chops) is drawn with `H.onFace`, running well past the head, so no skin shows outside it.
- Side hair must not look like headphones or a flap over the ear (the shared `sleek` helper does).
- Facial hair never covers an eye.
- Run tools/faces-check.html?chapter=<id> until it says ALL CLEAR.
- Then look at every face zoomed in: tools/portrait-sheet.html?chapter=<id>&cols=3&from=0&to=9 at window 800x590 with --force-device-scale-factor=2. Small sheets hide these mistakes.

## Self check before showing anyone
- Render at game size and at 4x. Readable at game size?
- Cover the mouth: can you still tell the emotion?
- Silhouette test against the other characters.
- Looks like a person with a job and a mood, not a mannequin?

## Sources
- https://feuniverse.us/t/buskhuskers-gba-portraiting-tutorials/10927
- https://tips.clip-studio.com/en-us/articles/4362
- https://itch.io/blog/762711/how-i-created-thousands-of-facial-expressions
- Shape language and silhouette: general web search of intro articles
