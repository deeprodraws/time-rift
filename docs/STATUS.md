# Time Rift: where everything stands (2026-12-14)

## The short version

- 22 of the 30 textbook chapters are built, plus the Japan story and a Unit 3 review boss. Chapters 23 to 30 are not started.
- Most of it has never been played through by a person. That is the biggest gap.
- Your live site is old. It has only three entries (Chapter 15, Feudal Japan, Unit 3).
- The new version is on a preview link until 2026-12-21: https://time-rift-f093b--test-5am7ea2z.web.app
- 60 commits of work exist only on this PC. Nothing new is backed up to GitHub.

## Gameplay

**The loop.** Pick a chapter and a class, watch a short cutscene, explore the chapter's world, talk to people, do quests and minigames to collect time shards, open the rift, beat the boss, then see who did best and which terms you missed.

**Ways to play.** Story mode (explore first) or straight to the boss. Solo with 3 bot teammates, or up to 4 friends.

**Classes in the boss fight**

| Class | Practises | How it plays |
|---|---|---|
| Knight | Vocabulary | Slash the right definition |
| Archer | Timeline | Shoot events oldest first |
| Mage | Term to place | Link a term to its region |
| Healer | Cause and effect | Right pick heals everyone, wrong pick hurts everyone |

**Boss fight rules.** Right answers damage the boss and fill a shared combo bar that fires a team attack. A wrong answer shows the right one and starts a short dodge round. Three phases. Missed items come back until you get them.

**Bosses are uneven.**
- Chapters 1 to 16, Japan and Unit 3 have named phases with their own mechanics.
- Chapters 17 to 22 use the plain fight with no special phases.
- A full action boss for Chapter 16 (three phases, solo only) is built and parked until you return to bosses.

**Rift Island.** A hub with 9 unit portals. Units 1 to 8 each have their own island with a gate per chapter. Unit 9 is locked.

## Multiplayer

**Works** (tested with four slowed-down browsers and a pretend server)
- Host, join by 4-letter code, explore together, fight the boss together.
- Everyone sees each other, including inside houses.
- Quests, items, scrolls and time shards are one shared progress, the host's. Your solo save is left alone.
- Emotes on keys 5 to 0.
- Join late while the group is exploring (not during a boss fight).
- If the host leaves, the next player takes over, even mid-fight.

**Each player's own:** the minigame you play, boss questions and your combo from answering.

**Not proven:** real Chromebooks, your real Firebase server, and school Wi-Fi.

**Not built:** missions that need two or more players to work together.

## Content

| Ch | Topic | Places | Quests | Boss |
|---|---|---|---|---|
| 1 | Early humans, farming, first civilizations | 4 | 5 | The Painted Beast |
| 2 | World system around 1200 (with sailing) | 6 | 6 | The Steppe Storm |
| 3 | Mongol Empire | 5 | 9 | The Black Death |
| 4 | East Asia in the era of warlords | 5 | 6 | Kubilai, the Endless Khan |
| 5 | Islamic expressionism | 10 | 7 | Hulegu, the Mongol Khan |
| 6 | Europe in the Mongol era | 5 | 8 | The Hundred Years' War |
| 7 | African civilizations and Islam | 4 | 5 | Sumaworo, the Sorcerer King |
| 8 | The Americas | 6 | 7 | The Stone Calendar, Waking |
| 9 | The world in 1450 | 6 | 8 | The Great Pestilence |
| 10 | World economy | 5 | 5 | The Silver Vein |
| 11 | Transformation of the West | 6 | 19 | The Thirty Years' War |
| 12 | Early Latin America | 5 | 7 | The Stolen Sun Disk |
| 13 | Africa and the Atlantic slave trade | 5 | 6 | The Gun and Slave Cycle |
| 14 | Rise of Russia | 5 | 6 | The Autocrat of All the Russias |
| 15 | Gunpowder empires (test chapter) | 4 | 5 | The Great Bombard |
| 16 | Asian transitions | 4 | 5 | The Iron Carrack |
| 17 | Industrial society in the West | 6 | 7 | The Iron Dreadnought |
| 18 | Industrialization and imperialism | 6 | 8 | The Iron Leviathan |
| 19 | Latin America, 1810 to 1920 | 6 | 7 | The Iron Caudillo |
| 20 | Civilizations in crisis | 6 | 7 | The Marble Warship |
| 21 | Russia and Japan industrialize | 5 | 6 | The Iron Engine |
| 22 | World War I | 6 | 7 | The Endless Stalemate |
| Extra | Feudal Japan | 7 | 11 | The Typhoon Wraith |

There are also 515 rooms you can walk into (chapters 1 and 3 to 22). Their text still needs a history read-through.

## How well tested

| Chapters | State |
|---|---|
| 17, 18 | A robot played start to finish today. No freezes or unfinishable quests. Phases of the boss and difficulty still need a person |
| 16 | Robot played start to boss, bugs fixed, you played parts of it |
| 19 | Partly. A robot got stuck after the Creole Plotter minigame. Not yet checked if that is a real bug |
| 20 to 22 | Rebuilt and not played. Their cutscenes run without errors |
| 1 to 15, Japan | Loaded and checked at times, no recent full playthrough |

## Art, cutscenes and sound

- Every chapter has its own world art. Chapters 16 to 22 were rebuilt to the newest style guide.
- Animated pixel cutscenes for chapters 16 to 22.
- Four generated hero sprites and 15 generated townspeople. The trial for more is used up apart from a few slow ones per day.
- Dialogue portraits with emotions: Chapter 16 only.
- Layered sounds for portals, rifts, doors and boss starts.
- Recorded music for a few early chapters. Most play shared or built-in tracks. 27 tracks for chapters 16 to 24 are made but not downloaded.

## Known problems

1. Chapter 16: you can open the boss rift without playing the two Japan games. Your call.
2. Chapter 19: possible stuck screen (see above).
3. Long chapter titles overlap "YOUR CLASS" on the class screen.
4. The journal shows 7 quests at most, so Chapter 11 and Japan hide some.
5. The speaker button covers the start of the area name.
6. Some house interiors look bright and flat.
7. Big boss score numbers can spill out of their panel.
8. A few early chapters still make you walk to many objects one by one.

## Not done

- Chapters 23 to 30.
- Special boss fights for 17 to 22, and the wider boss redesign.
- Portraits for chapters other than 16.
- Downloading and adding the new music.
- Teamwork missions.
- Removing test mode before release.
- Updating the live site.

## Being worked on now, not saved

Another session is editing cutscenes, Chapter 16 portraits and townspeople art. Those changes are not in the preview link.

## Suggested order

1. Play the preview on your laptop and Chromebook together.
2. Back up to GitHub.
3. Play 19 to 22 and fix what breaks.
4. Then choose: chapters 23 to 30, or boss fights.
