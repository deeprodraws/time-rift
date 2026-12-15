# Boss framework (D's rules, word for word)

D wrote this on 2026-12-15. Every boss design and build for chapters 16 to 30 follows it. Designs live in `docs/boss-designs/`.

---

1. Easy to understand, difficult to master.

A player should understand what they're supposed to do within the first 20–30 seconds. The challenge should come from executing the strategy, recognizing patterns, and understanding the historical context, not learning 10 new controls.

2. One unique mechanic per boss.

Not five. Not an entirely new gameplay system.

Each boss gets one defining twist that makes it different from the others. We can reuse movement, attacks, dodging, environmental interactions, and other existing systems.

3. Designed for 1–4 players from the beginning.

Every encounter must be beatable alone. Multiplayer should introduce opportunities for coordination, not mandatory roles.

For example:
- Solo: One player handles everything.
- Two players: Players can divide attention and coordinate.
- Three players: More opportunities to distract, attack, or interact.
- Four players: Maximum cooperation and faster execution.
Nobody should be forced to wait for another player to perform an essential action.

4. Historical knowledge should actually matter.

I don't want a boss fight where you fight a monster and occasionally stop to answer a multiple-choice question.

Instead, historical knowledge should help players understand the boss, recognize its weaknesses, anticipate its behavior, or make better decisions.

5. Fun comes first.

The boss should be entertaining even if someone doesn't particularly care about history. Historical education should enrich the experience rather than interrupt it.
The shared boss-fight foundation
Here's what I'd establish as our reusable framework for Chapters 16–30.
The standard boss encounter
1. Introduction
   
   The boss appears, establishes its personality, and reveals the objective. Short cinematic or dialogue.
2. Main encounter
   
   Players use familiar controls to attack, dodge, interact, and respond to the boss's behavior.
3. Historical advantage
   
   Players encounter clues, artifacts, or historical situations. Understanding them reveals opportunities or advantages.
4. Escalation
   
   The boss becomes more dangerous. Its existing mechanics become more challenging, perhaps with a new attack pattern.
5. Final opportunity
   
   Players exploit what they've learned to defeat the boss.
This is a shared structure, not a requirement that every boss have five mechanically distinct phases.

The important distinction: a boss can have a completely different experience without requiring completely different underlying code.

For example, one boss might involve reflecting projectiles, another might involve destroying protective objects, and another might involve identifying and exploiting attack patterns. Those can all reuse the same underlying combat and interaction systems.
Reusable mechanics library
Rather than inventing mechanics for every chapter, I'd build a small library that we can combine in different ways.
Mechanic	What it does
Telegraph attacks	Boss signals an attack before executing it.
Weak points	Players attack exposed areas to deal extra damage.
Environmental objects	Players activate, move, or destroy objects in the arena.
Projectiles	Players dodge, block, or redirect incoming attacks.
Summoned enemies	Boss periodically summons smaller enemies.
Pattern recognition	Players learn and anticipate recurring attack sequences.
Historical clues	Discovering the right historical information reveals an advantage.
Timed objectives	Players complete a straightforward task before time runs out.
A boss might use three or four of these, but only one should be its defining mechanic.
How historical knowledge fits in
I see four particularly effective ways to integrate history:
- Recognize: Identify a historical invention, figure, event, or concept to reveal something about the boss.
- Understand: Understand why something happened historically to anticipate the boss's next move.
- Exploit: Use knowledge of historical technology, geography, or economics to expose a weakness.
- Choose: Make a historically informed decision that changes the encounter.
We can vary these across chapters so historical gameplay doesn't become repetitive either.
How I want to approach Chapters 16–30
I'd like to develop each boss using the same design template:
Boss design specification
1. Chapter and historical subject
2. Boss name and visual design
3. Boss personality and backstory
4. Arena and atmosphere
5. Main gameplay objective
6. Signature mechanic (the unique selling point)
7. Attack patterns and challenges
8. Historical knowledge integration
9. Multiplayer and solo balancing
10. Victory conditions and rewards
11. Reusable systems required for implementation

We'll also give every boss a rough implementation complexity rating. I don't want us accidentally designing something that takes Claude three weeks to implement.
