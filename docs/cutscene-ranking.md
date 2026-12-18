# Every cutscene shot, worst first

Rendered and looked at on 2026-12-16 from branch `smoke` (d27313e): 161 shots, 152 of them in the game
(the 9 in `ch15-muslim-empires.json` are not in the chapter list). One still each, about 4 to 5 seconds in.
Grouped by how far they are from the bar. Inside a group the first is the worst.
Other branches already have newer versions of some, marked below.

## 1. The picture does not show what the words say
Old flat backdrops. The same few pictures stand in for every place.
- ch26 city, walls, plain, walls: domes and minarets for Europe after 1945 (redone on `all-chapters`)
- ch11 court (an Asian hall for Luther), ch11 city, city and hall (a mosque skyline and hall for western Europe)
- ch12 walls, walls, city, hall (the same mosque skyline and hall for Cuzco)
- ch13 court (the same Asian hall for Kongo)
- ch14 city (mosque skyline for Moscow), ch14 plain, hall
- ch6 walls (Constantinople as plain domes), ch11 battle (no people), ch26 rift

## 2. Flat and empty, right place
- ch15 plain, plain, garden. ch5 city, hall, desert, walls, city (ch5 to 8 are claimed on `cutscenes-5-8`)
- ch11 sea, ch13 sea, sea. ch9 walls, steppe. ch6 steppe. ch7 desert
- ch8 lake, aztec, aztec, ocean. ch10 ocean, andes. ch9 ocean, seanight
- ch6 castle (3 times), ch7 savanna (3 times), ch9 harbor, ch10 harbor
- Hero endings on those backdrops: ch5, 6, 7, 8 (twice), 9, 10, 11, 12, 13, 14, 15
- Not in the game: ch15-muslim-empires, 9 shots

## 3. Painted, but blocks and silhouettes
- ch30 map, signing, wall, summit, rift (D's chapter 30 cutscene chat has these)
- ch23 revolution (half redone on `merge-work-code1`), ch23 banners
- ch28 vote, flags, city. ch27 mural, plaza, sierra
- ch29 gate, skyline. ch25 orbit (redone on `all-chapters`), planet, kerala
- ch23 boom, seal. ch28 seal, rift. ch29 tear, terraces. ch25 rift, close. ch27 rift. ch23 ticker

## 4. Close, needs a pass
- ch29 ruins (good smoke, flat walls, tiny people)
- ch22 shaken, mobilize, sarajevo. ch27 radio. ch20 exam. ch16 market, harbor, seal. ch17 departure

## 5. At the bar
- ch1 all. ch2 all. ch3 all. ch4 all
- ch16 voyage, deck, rift. ch17 oldOrder, steam, lastTrain. ch18 all. ch19 all
- ch20 window, pyramids, gate, legacy, garden. ch21 all. ch22 trench, nile
- ch24 all (redone 2026-12-16)

## Chapter 24 progress (branch `scenery`)
All five shots done: march, blitz, tear, ruins, flags. D approved all of them.
Shared painters: `src/cutscenes/scenery.js`. Style guide: `docs/cutscene-style.md`.
Next: pick from group 1 at the top of this list.

## Chapters 23, 25, 26 (branch `cutscenes-23-26`)
All 15 shots repainted, not yet approved by D. Skip their entries in the groups above.
