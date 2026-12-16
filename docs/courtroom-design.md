# Courtroom minigame: "Make the Case" (design only)

Status: design, waiting on D's approval. No code yet.
Mockup: `docs/courtroom/mockup-layout.png` (layout sketch, not final art).
Every case, quote and fact below comes from D's Stearns textbook. Page text is in `/mnt/project-files/time-rift/chNN/chapterNN-text.txt`.

## The idea in one line
You argue a real legal fight from the chapter. The other side makes claims, you answer each one with the piece of evidence that actually answers it, and you call out anything the textbook proves false.

## Why it fits D's rules
1. **Easy to learn:** two actions. Play a card, or press Object. A player gets it in 20 seconds.
2. **One signature mechanic:** the Scale, a tug bar that tips toward whoever is winning the room.
3. **1 to 4 players:** one shared table of evidence, no roles, nobody waits.
4. **History matters:** every card is a true fact from the same chapter. Only knowing which fact answers which claim wins. You can't cross out wrong cards because none of them are false.
5. **Fun first:** big "OBJECTION!" moments, a streak that builds, a closing speech and a verdict.

## Screen (see mockup)
- **Top bar:** case name and year, streak counter.
- **The Scale:** blue on your side, red on theirs. A yellow marker shows who is ahead.
- **Middle:** the judges' bench for that place and time, you at the left lectern, the other side at the right lectern. Each case gets its own room art (Valladolid council hall, Babylon temple court, London courtroom).
- **Speech bubble:** the other side's current claim, with a slow clock ring.
- **Bottom:** your evidence cards (5 on the table at once, more come in as you play) and the Object button.

## Core loop (one case is about 2 to 3 minutes)
1. **The charge (5 s):** the judge reads the question in one line, for example "Is the conquest of the Indians just?"
2. **Six claims:** the other side makes one claim at a time.
   - **Play the card that answers it.** Correct: the Scale swings your way and your streak goes up.
   - **Play a card that is true but doesn't answer it:** the judge says "Irrelevant", the Scale tips a little their way and your streak resets.
   - **Press Object** when the claim is false by the textbook. Correct objection: a big swing your way. Objecting to a true claim: "Overruled", a swing their way.
   - **Clock runs out:** the claim stands and the Scale tips their way.
3. **Closing argument:** pick 2 cards that tell one story. A matching pair (set per case) gives the biggest swing of the case.
4. **Verdict:** if the Scale is on your side you win the room. Then a "What really happened" card shows the real outcome from the textbook, which is often not a clean win. This is where the history sticks.

## Timer and scoring (fixes the "skim fast" problem)
- The clock is slow: 15 s per claim solo. Speed gives no points.
- Accuracy is what pays: streak x1, x2, x3 (cap) multiplies each correct swing.
- Wrong cards look just as right as right cards, because they are real facts from the same chapter, the same era and the same topic.
- Losing a case just means a retry with the cards reshuffled.

## Gathering evidence (optional, before the trial)
- Evidence scrolls sit in the chapter's areas. Each one found adds a strong card to the table, or starts the Scale tipped slightly your way.
- Skipping them never blocks the case, so it stays solo-finishable.
- In co-op, a scroll found by anyone goes onto the shared table.

## Solo and co-op
| Players | How it plays |
|---|---|
| 1 | One claim at a time, 15 s clock. |
| 2 | Two claims open at once (two bubbles). Either player answers either claim. |
| 3 to 4 | Up to three claims open at once, plus more false claims to object to. |

- One shared table. Every player has a cursor and can play any card, so nobody waits for someone else's hand.
- No roles. Players split the work on their own ("I've got the left bubble").
- The Scale uses team totals. Streaks are shared.
- The server picks who played a card first if two players grab it at the same moment.

## Chapters with a real legal fight in the textbook
| Ch | Case | Strength | Textbook detail |
|---|---|---|---|
| 1 | Hammurabi's court, Babylon | Strong | Full "Hammurabi's Law Code" document box with the actual laws |
| 6 | Magna Carta, England | Medium | Nobles limit royal power: taxes need nobles' permission, church picks its officials, a council of nobles. Parliament 1265 |
| 11 | A witch trial in Western Europe | Medium | 60,000 to 100,000 accused and killed, the poor and women most common targets, accused by fearful or self-serving neighbors. No named person, so the accused would be a stand-in |
| 12 | The Valladolid debate, 1550 | Strong | Las Casas vs Sepúlveda, both sides' arguments and the outcome |
| 22 | Petitions at Versailles, 1919 | Strong | Arabs, China (Shandong), Ho Chi Minh, Japan's antiracist clause, the German delegation shut out |
| 27 | The case against Pinochet, 1998 | Strong | Arrested in London on charges of crimes against humanity, both sides' claims, the numbers, the outcome |
| 11 | Galileo | Too thin | The textbook only says he was condemned by the Catholic church, so I'd skip it |

I suggest building the 4 strong ones first: 1, 12, 22, 27.

## Sample case 1: The Valladolid Debate, 1550 (ch12)
**Setting:** In 1550 the Spanish king stopped all further conquests and called a special commission in Valladolid to hear arguments for and against the conquest. You argue Las Casas's side. Sepúlveda argues the other.
**Charge:** "Is the conquest of the Indians just?"

| Sepúlveda's claim | Right answer |
|---|---|
| "The Spaniards came to free the Indians from their unjust lords." | Card: Indians had many admirable customs and accomplishments |
| "Some peoples were born to serve." (based on Aristotle) | Card: The inhabitants are rational people |
| "Conquest is needed to spread the faith." | Card: Conversion should happen only by peaceful means |
| "Their lands can be taken in a just war." | Card: Unlike the Muslims, they never did harm to Christians |
| "Las Casas has never seen the Indies." | **Object!** He had long experience in the West Indies, as a former conqueror and encomendero |
| "The king has ordered more conquests this year." | **Object!** In 1550 the king suspended all further conquests |

**Wrong but true cards (same chapter):** Potosí silver mining town, the Board of Trade in Seville, haciendas fed the colonies, Pizarro led fewer than 200 men against the Inca in 1532, viceroys and law courts were set up in the main colonies.
**Closing pair:** "The Indians are our brothers and Christ has given his life for them" + "Conversion only by peaceful means".
**What really happened:** The results were mixed. Sepúlveda's book was censored and some of the worst abuses were moderated, but the conquests continued. The textbook calls it "too little, too late".

## Sample case 2: Hammurabi's Court (ch1)
**A twist on the same loop:** you sit in the judge's seat. Each "claim" is a dispute, and your cards are laws from the code. Same screen, same Scale, but the Scale is now the people's trust in your rulings.
**Setting:** Hammurabi, king of Babylon, united Mesopotamia and set down a law code, a collection of example cases meant to set standards of justice. The people in each dispute are stand-ins, the laws are the textbook's.

| Dispute | Right law card |
|---|---|
| A neighbor never kept his dam in good condition. It broke and flooded the fields. | The careless dam owner is sold, and the money replaces the ruined grain |
| A farmer owes grain on a loan, but a storm flattened his harvest. | That year he owes no grain and pays no rent, his debt tablet is washed in water |
| A man charges another with a crime before the elders but can't prove it. | If he charged a capital offense and can't prove it, he is put to death |
| An agent took a merchant's money and now denies he got it. | The merchant swears before God and witnesses, and the agent pays three times the sum |
| A man put out the eye of another man's slave. | He pays one-half of the slave's value |
| "An eye for an eye, for everyone!" shouts the crowd. | **Object!** The code set different penalties for slaves than for free men |

**Wrong but true cards:** the other laws from the same document (robbery is death, a son who strikes his father loses his hands, the river test for accusations).
**Fail state from the code itself:** three wrong rulings and you're removed from the judge's bench and pay twelve times the fine, which is the code's own law about judges who make errors.
**What it teaches:** Mesopotamian law was harsh, and punishments depended on social class.

## Sample case 3: The Case Against Pinochet, 1998 (ch27)
**Setting:** In 1998 General Augusto Pinochet, former army commander and virtual dictator of Chile from 1974 to 1990, was arrested in London on charges of crimes against humanity. You present the charges. His defenders answer.
**Tone:** serious. No jokes, no silly sound effects, a calm courtroom in London.
**Charge:** "Is Pinochet responsible for crimes against humanity?"

| Defense claim | Right answer |
|---|---|
| "He had no personal role in the abuses." | Card: He was commander in chief and virtual dictator from 1974 to 1990 |
| "He saved Chile from anarchy." | Card: Allende insisted on staying within the limits of the constitution |
| "He restored economic prosperity." | This one is **true** (the textbook says neoliberal economics restored stability). Objecting is overruled. The right answer is the human cost card: about 3,000 killed or "disappeared" |
| "Only a few people were ever arrested." | **Object!** More than 80,000 were arrested for political reasons |
| "Chile never went back to democracy." | **Object!** Chile returned to democracy in 1990 |
| "The military only defended the government." | **Object!** On September 11, 1973, the military seized the presidential palace and Allende died there |

**Wrong but true cards:** the 1970 election of Allende, more than 200,000 Chileans went into exile (true, but answers none of these claims), the "dirty war" pattern elsewhere in Latin America.
**Closing pair:** "Almost two decades of repression" + "About 3,000 killed or disappeared".
**What really happened:** Pinochet was released and, for "reasons of health", never stood trial. Some Chileans believed a message had been sent that crimes of oppression would not be forgotten, but Chileans stayed divided.
**What it teaches:** a true claim can still be the wrong argument, so you answer it instead of objecting.

## Other cases (short)
- **ch22 Petitions at Versailles, 1919:** you speak for the people the peace left out (the Arab delegation, China's plea over Shandong, the young Ho Chi Minh, Japan's antiracist clause). You can win the room, but "What really happened" shows the Big Three dismissed the petitions, which leads straight into the nationalist movements of the next part of the chapter.
- **ch6 Magna Carta:** the nobles' case against unlimited royal power. Short, 4 claims.
- **ch11 witch trial:** defend an accused stand-in using the textbook's causes (resentment of the poor, tension over women's roles, fearful or self-serving neighbors).

## How it would plug in (for later, when D approves)
- One shared engine for all cases, so each new case is one data file (`data/courtroom/chNN.json`: charge, claims, cards, false claims, closing pairs, verdict text).
- It runs as a story minigame inside a chapter area, before the boss. It does not replace any boss.
- Co-op uses the existing room code, like the other co-op quests.
- Questions in the rest of the game are being fixed by another helper. This design uses the same rule they will: wrong options are real facts from the same chapter.
