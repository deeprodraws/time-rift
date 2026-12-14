"""Builds data/chapters/ch11-transformation-of-the-west.json.

Every place, person, event, item and quiz fact follows Chapter 11, "The
Transformation of the West, 1450-1750" (Stearns, World Civilizations): the Indian
cotton opener, 11.1 The First Big Changes (Renaissance, Reformation), 11.2 The
Commercial Revolution, 11.3 The Cultural Transformation (science), 11.4 Political
Systems, 11.5 The West by 1750, and the document on controversies about women.
The wording is our own.

    python tools/build_ch11_world.py

This chapter brings its own art and gameplay in src/chapters/ch11/ (world.module).
The "c11" block of each area is read only by that code:
  decor    [sprite, x, y, {if, sprite, dx}?]  big pictures (their footprint is marked X here)
  people   NPC defs placed by the mod (same fields as "npcs", plus "at", "showIf", "hideIf")
  ...      and one block per mechanic, documented in src/chapters/ch11/mod.js.
"""
import json
import re
import sys
from collections import deque

GROUND = set('.,:_vr=~zmsagdlf')
SOLID = set('~zTSPBMKoLbhWE#I^AYUVX[]lFQCJHRijONty&%$|Z"')
THINGS = set('TSPBMKoLbhWE#ID^AnYUVFQCJHRijONty&%$|Z"')
TILES = GROUND | SOLID | THINGS
BUILTIN = set('@*wGck')
OUT = 'ch11-transformation-of-the-west.json'


class Map:
    def __init__(self, w, h, fill):
        self.w, self.h = w, h
        self.g = [[fill] * w for _ in range(h)]
        self.decor, self.at = [], {}

    def put(self, x, y, s):
        for i, ch in enumerate(s):
            self.g[y][x + i] = ch

    def rect(self, x, y, w, h, ch):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.g[yy][xx] = ch

    def deco(self, sprite, ax, ay, half=0, up=0, solid=True, alt=None, dx=0):
        """A painted picture anchored bottom-centre on tile (ax, ay); its footprint blocks walking."""
        if solid: self.rect(ax - half, ay - up, half * 2 + 1, up + 1, 'X')
        d = [sprite, ax, ay]
        if alt or dx: d.append(dict({'if': alt[0], 'sprite': alt[1]} if alt else {}, **({'dx': dx} if dx else {})))
        self.decor.append(d)

    def who(self, key, x, y):
        self.at[key] = (x, y)

    def rows(self):
        return [''.join(r) for r in self.g]


def T(lines, cond=None, mark=False, do=None, quiz=None):
    t = {'lines': lines}
    if cond: t['if'] = cond
    if mark: t['mark'] = True
    if do: t['do'] = do
    if quiz: t['quiz'] = quiz
    return t


def Q(kind, win_lines, win_do, lose_line, count=1):
    return {'kind': kind, 'count': count, 'win': {'lines': win_lines, 'do': win_do}, 'lose': {'lines': [lose_line]}}


def NPC(name, sprite, talk, **more):
    return dict({'name': name, 'sprite': sprite, 'talk': talk}, **more)





# ==========================================================================
# 1. WITTENBERG, 1517: Luther and the printed theses
# ==========================================================================

# where each printed copy of the theses is wanted: the prince, the village, the market, the monastery
THESES_AT = [(31, 8), (5, 18), (29, 17), (14, 18)]


def wittenberg():
    m = Map(40, 28, '.')
    for x in range(40): m.put(x, 0, 'T' if x % 3 else 'P')
    m.rect(0, 1, 1, 22, 'T'); m.rect(39, 1, 1, 22, 'T')
    m.rect(0, 24, 40, 4, '~'); m.rect(0, 23, 40, 1, 'E'); m.rect(16, 23, 9, 1, 'v')
    # the main street, and the lane down to the river Elbe
    m.rect(1, 10, 38, 2, ','); m.rect(20, 12, 2, 11, ',')
    # the Castle Church, where the theses go up on the door
    m.deco('c11_castlechurch', 8, 8, half=5, up=4)
    m.who('luther', 10, 9); m.who('student', 5, 9)
    m.put(15, 8, 'G')
    # the print shop
    m.deco('c11_press', 22, 7, half=3, up=2)
    m.who('printer', 24, 9)
    # the prince's castle
    m.deco('c11_castle', 32, 6, half=4, up=3)
    m.who('prince', 34, 8)
    m.put(38, 7, 'u')                          # a tear in time: to England
    # the market square
    m.rect(23, 13, 15, 6, '_')
    for x in (25, 28, 35): m.put(x, 14, 'N')
    m.who('townsman', 31, 16); m.who('calvinist', 26, 17); m.who('jesuit', 36, 17)
    # the village and the monastery
    m.deco('c11_cottage', 3, 15, half=1, up=1); m.deco('c11_cottage', 7, 20, half=1, up=1)
    m.rect(1, 13, 8, 1, 'W'); m.put(4, 13, '.')
    m.who('peasant', 3, 17); m.who('couple', 9, 17)
    m.deco('c11_monastery', 14, 16, half=3, up=2)
    m.who('monk', 16, 18)
    # the copper mine
    m.deco('c11_minehead', 34, 21, half=1, up=1)
    m.who('miner', 32, 21)
    # the river: a barge west to France, and the road south to Italy
    m.put(26, 24, 'XVX'); m.put(26, 23, 'pp')
    m.put(0, 10, 'q'); m.put(0, 11, 'q')
    m.put(21, 13, '@')
    m.put(2, 2, '*'); m.put(37, 20, '*'); m.put(12, 21, 'w')
    return m


LUTHER_NOTE = 'In 1517 the German monk Martin Luther issued 95 theses. He protested a papal representative selling indulgences, grants of salvation, for money. Only faith, he said, could save.'
WITT_PEOPLE = {
    'luther': NPC('Martin Luther', 'c11_luther', [
        T(['It is 1517. A papal representative is selling indulgences in these parts. Grants of salvation, for money!',
           'God cannot be bought. Only faith saves. So I have written 95 theses against it, and nailed them to this door.',
           'One door is not enough. The printer down the street can make copies. Carry them to the people.'], ['!luther_met'], True,
          {'set': ['luther_met'], 'note': LUTHER_NOTE}),
        T(['Four copies. The prince at the castle, the village, the market and the monastery.',
           'And mind the indulgence seller. He would burn every copy if he could.'], ['luther_met', 'theses<4']),
        T(['All four! The whole town is reading. The pope has rebuffed me, so now I will go further.',
           'Monks should leave the monasteries. Priests should marry. I will. And the Bible should be in German, not Latin.',
           'Take this. It fell out of the sky onto my desk. A strange age.'], ['theses>=4', '!theses_done'], True,
          {'set': ['theses_done'], 'shards': 1, 'note': 'Luther came to challenge the authority of the pope. He argued that monasticism was wrong, that priests should marry, and that the Bible should be translated so ordinary people could read it.'}),
        T(['I never wanted to break Christian unity. But the church must be on the terms of the true faith.']),
    ]),
    'printer': NPC('Printer', 'c11_printer', [
        T(['Movable type! Little metal letters, set in rows. Johannes Gutenberg and others built on printing from China.',
           'I can make a hundred copies while a monk copies one page by hand.'], ['!luther_met']),
        T(['Fresh off the press. Mind, the ink is still wet.'], ['luther_met', 'theses<4', '!carrying'], True, {'mod': 'carry:theses'}),
        T(['Books in greater numbers than ever. Religious ideas will travel faster than any preacher can walk.']),
    ]),
    'prince': NPC('German Prince', 'c11_prince', [
        T(['A monk against the pope? Interesting. Many of us resent the pope\'s authority, and his taxes.'], ['theses<1']),
        T(['If I turn Protestant, the Holy Roman emperor cannot tell me what to believe. And the church lands here become mine.',
           'Luther wants the state to run the church instead of the pope. I like that very much.',
           'Answer me a question or two about these times and I will protect your monk.'], ['theses_at0', '!prince_done'], True, None,
          Q('cause', ['Good. Luther has a friend in this castle.'], {'set': ['prince_done'], 'shards': 1, 'note': 'German princes saw a chance to gain power. Their emperor stayed Catholic, so princes who turned Protestant could increase their independence and seize church lands.'}, 'No. Think about it and come back.', 2)),
        T(['Independence from the emperor, and the monastery\'s fields. Faith and politics, all at once.']),
    ]),
    'peasant': NPC('Peasant', 'c11_peasant', [
        T(['Luther says the pope\'s authority is wrong. Then the landlords\' authority is wrong too!',
           'We will rise up. Luther is on our side, surely.'], ['theses_at1']),
        T(['A paper from the town? Read it to me, friend. I cannot read.']),
    ]),
    'townsman': NPC('Townsman', 'c11_townsman', [
        T(['Luther says faith alone saves, and work in the world is good work.',
           'So a man who makes money is no worse than a monk? I like this Luther.'], ['theses_at2']),
        T(['Our town has a press now, a school and a market. Times are changing fast.']),
    ]),
    'monk': NPC('Monk', 'c11_monk', [
        T(['Luther says monasticism is wrong. Where the princes turn Protestant, the monasteries are closed.',
           'I have prayed here twenty years. Perhaps I will marry. Strange thought.'], ['theses_at3']),
        T(['Brother Martin was a monk like me. Now look at him.']),
    ]),
    'student': NPC('Student', 'c11_student', [
        T(['Luther read the Bible himself and decided that sacraments cannot save you, because God cannot be manipulated.',
           'Now the pope has rebuffed him. He will not back down. Exciting times at the university!']),
    ]),
    'couple': NPC('Engaged Couple', 'c11_couple', [
        T(['We are both in our late twenties. People here do not marry until they have some property.',
           'Then it will just be us and our children in one house. No grandparents, no cousins. A nuclear family.'], ['!couple_heard'], True,
          {'set': ['couple_heard'], 'note': 'A European-style family pattern took shape. People married late, often in their late 20s, and lived as nuclear families of parents and children.'}),
        T(['Protestant preachers say husband and wife should love each other. We plan to.']),
    ]),
    'calvinist': NPC('Echo: Calvinist', 'c11_calvinist', [
        T(['Time is thin here. I come from Geneva, some years ahead, where Jean Calvin teaches. God has already chosen who will be saved. Predestination!',
           'Every believer should help run the local church, and everyone should learn to read the Bible.']),
    ]),
    'jesuit': NPC('Echo: Jesuit', 'c11_jesuit', [
        T(['I slipped here from a few years ahead. I belong to a new order, the Jesuits. The Catholic Church is not sitting still.',
           'A great council has restated our doctrine. We teach, we preach, and we send missions to Asia and the Americas.']),
    ]),
    'miner': NPC('Miner', 'c11_miner', [
        T(['Better pulleys and better pumps keep this mine dry and the ore coming up. And we can forge stronger iron now.',
           'Ideas from trade with Asia, they say. I just say, less water in my boots.']),
    ]),
}


# ==========================================================================
# 2. FLORENCE, around 1500: the Italian Renaissance
# ==========================================================================

AMB_AT = [(6, 19), (17, 21), (33, 20)]


def florence():
    m = Map(40, 28, '_')
    for x in range(40): m.put(x, 0, 'C' if x % 2 else 'H')
    m.rect(0, 1, 1, 26, 'H'); m.rect(39, 1, 1, 26, 'H'); m.rect(0, 27, 40, 1, 'H')
    m.rect(1, 23, 38, 4, '~'); m.rect(1, 22, 38, 1, 'E'); m.rect(18, 22, 4, 1, 'v')
    # the great square, the cathedral and the palace of the city's ruler
    m.rect(1, 11, 38, 2, ','); m.rect(19, 13, 2, 9, ',')
    m.deco('c11_duomo', 9, 9, half=5, up=4)
    m.deco('c11_palazzo', 30, 8, half=4, up=4)
    m.who('ruler', 30, 10); m.who('captain', 34, 10); m.who('secretary', 26, 10)
    m.who('boccaccio', 15, 10)
    m.deco('c11_statue', 20, 7)
    m.who('michelangelo', 22, 8)
    m.put(19, 0, 'q'); m.put(20, 0, 'q'); m.rect(19, 1, 2, 5, ',')   # the road north over the Alps
    # Leonardo's workshop, the bank and the scholars' corner
    m.deco('c11_workshop', 6, 17, half=3, up=2)
    m.deco('c11_easel', 11, 17, solid=True)
    m.who('leonardo', 10, 16)
    m.deco('c11_bank', 31, 17, half=3, up=2)
    m.who('banker', 27, 17)
    m.who('machiavelli', 24, 15); m.who('petrarch', 15, 15)
    for x, y in ((2, 13), (37, 13), (2, 21), (37, 21), (25, 20)): m.put(x, y, 'C')
    m.put(20, 15, 'F')
    # the ambassadors from other states, by the river
    for i, (x, y) in enumerate(AMB_AT, 1): m.who(f'amb{i}', x + 1, y)
    m.put(37, 2, '*'); m.put(2, 20, '*'); m.put(28, 21, 'w')
    return m


FLORENCE_PEOPLE = {
    'ruler': NPC('Ruler of Florence', 'c11_ruler', [
        T(['Welcome to Florence. I do not rule because of my birth or because God chose me.',
           'I rule because of what I do for this city: its wealth and its glory. Art is part of that.',
           'Carry my letters to the three ambassadors by the river. We keep envoys in each other\'s cities now, all the time.'], ['!florence_start'], True,
          {'set': ['florence_start'], 'note': 'Leaders of the Italian city-states justified their rule by what they did for the general good and their city\'s glory. They sponsored art to win popular support.'}),
        T(['Three ambassadors, three letters. My secretary hands them out.'], ['florence_start', 'letters<3']),
        T(['All three delivered. That is the new diplomacy: a regular exchange of ambassadors, a first for the West.',
           'Here. It glowed in my letter box. Keep it.'], ['letters>=3', '!letters_done'], True,
          {'set': ['letters_done'], 'shards': 1, 'note': 'Renaissance city-states rethought diplomacy, introducing the regular exchange of ambassadors for the first time in the West.'}),
        T(['Sponsor the painters, train the army, write the letters. Ruling a city is a lot of work.']),
    ]),
    'secretary': NPC("Ruler's Secretary", 'c11_secretary', [
        T(['A sealed letter for an ambassador. Do not read it. Well, do not get caught reading it.'], ['florence_start', 'letters<3', '!carrying'], True, {'mod': 'carry:letter'}),
        T(['So many letters. Diplomacy is mostly ink.']),
    ]),
    'amb1': NPC('Ambassador from Venice', 'c11_amb1', [T(['Venice and Florence keep watch on each other. That is what I am for.'])]),
    'amb2': NPC('Ambassador from Milan', 'c11_amb2', [T(['Wars between the city-states are common. Better to talk first.'])]),
    'amb3': NPC('Ambassador from Rome', 'c11_amb3', [T(['The Pope\'s own city sends envoys too. Everyone watches everyone.'])]),
    'captain': NPC('Army Captain', 'c11_captain', [
        T(['The city-states fight each other often, so our leaders want professional armies.',
           'Real training, real tactics. Not farmers with pitchforks.']),
    ]),
    'leonardo': NPC('Leonardo da Vinci', 'c11_leonardo', [
        T(['I want to draw the human body as it really is. Every muscle, every bone.',
           'Hold the sketch steady while I draw. Press SPACE when the line crosses each gold mark.'], ['!sketch_won'], True, {'mod': 'game:sketch'}),
        T(['Real. Alive. Not a flat saint on a gold background, but a person.',
           'Take this, from my desk. I find odd things there.'], ['sketch_won', '!leonardo_done'], True,
          {'set': ['leonardo_done'], 'shards': 1, 'note': 'Painting turned to realism and human-centered themes. Leonardo da Vinci advanced the realistic portrayal of the human body.'}),
        T(['Painting, machines, the flight of birds. So much to study, so little time.']),
    ]),
    'michelangelo': NPC('Michelangelo', 'c11_michelangelo', [
        T(['I use the styles of ancient Greece and Rome, in painting and in sculpture.',
           'Look at this statue. The body of a hero, in marble, as the ancients would have made it.']),
    ]),
    'machiavelli': NPC('Niccolo Machiavelli', 'c11_machiavelli', [
        T(['I write about politics as it really is. How to seize power, and how to keep it.',
           'Not how a prince ought to act in a sermon. How he must act to survive. I use Greek and Roman examples.',
           'Show me you are a realist. Answer these.'], ['!machiavelli_done'], True, None,
          Q('vocab', ['A realist after my own heart. Take this.'], {'set': ['machiavelli_done'], 'shards': 1, 'note': 'Niccolo Machiavelli, author of The Prince, emphasized realistic discussion of how to seize and maintain power, backed by Greek and Roman examples.'}, 'Wishful thinking. Try again.', 2)),
        T(['A ruler who wants to be loved by everyone will soon have nothing to rule.']),
    ]),
    'petrarch': NPC('Echo of Petrarch', 'c11_petrarch', [
        T(['I am Francesco Petrarch. Long ago I climbed Mont Ventoux in southern France, and wrote of it proudly.',
           'A medieval stonemason did not even sign the cathedral he built. I wanted the world to know my own skill.',
           'That is humanism. Humankind at the center of learning and art.'], ['!petrarch_heard'], True,
          {'set': ['petrarch_heard'], 'note': 'Francesco Petrarch climbed Mont Ventoux and wrote of his pride in his own skill. Humanism put humankind at the center of intellectual and artistic work.'}),
        T(['I gave up poetry in old age for Christian texts. The Renaissance never quite abandoned religion.']),
    ]),
    'boccaccio': NPC('Echo of Boccaccio', 'c11_boccaccio', [
        T(['I write in Italian, not only Latin. About love, pride, and people. Not logic and theology.',
           'Petrarch and I wanted the classical books of Greece and Rome, not the medieval schoolmen.']),
    ]),
    'banker': NPC('Banker', 'c11_banker', [
        T(['Our merchants have improved their banking. We are more openly after profit than the old merchants ever were.',
           'Italy is rich and its cities compete. That is why the Renaissance started here.']),
    ]),
}


# ==========================================================================
# 3. ENGLAND, 1570 (and after the ripple, 1648 to 1649)
# ==========================================================================

BOOK_SPOTS = [(3, 3), (37, 5), (6, 20), (27, 21), (37, 15)]
HUNT_PATHS = [[[3, 10], [36, 10]], [[22, 12], [22, 21], [33, 21], [33, 12]]]
ERA = ['civilwar']


def england():
    m = Map(40, 28, '.')
    for x in range(40): m.put(x, 0, 'T' if x % 3 else 'P')
    m.rect(0, 1, 1, 27, 'T'); m.rect(39, 1, 1, 27, 'T'); m.rect(0, 27, 40, 1, 'T')
    for x in range(2, 39, 3): m.put(x, 26, 'P' if x % 2 else 'T')
    # the high street and the lane south
    m.rect(1, 9, 38, 2, ','); m.rect(19, 11, 2, 12, ',')
    m.rect(1, 22, 38, 1, ',')
    # the grammar school, timber houses and the playhouse
    m.deco('c11_school', 9, 7, half=4, up=3)
    m.who('schoolmaster', 13, 8)
    m.deco('c11_house', 19, 6, half=1, up=1); m.deco('c11_house', 25, 6, half=1, up=1)
    m.deco('c11_theatre', 33, 7, half=3, up=3)
    m.who('player', 29, 8); m.who('herald', 22, 8)
    m.put(39, 9, 'q'); m.put(39, 10, 'q')     # the road to London
    m.put(1, 7, 'u')                           # a tear in time, back to Germany
    # fields and the farm
    m.rect(2, 13, 12, 6, 'd'); m.rect(2, 12, 12, 1, 'W'); m.put(8, 12, '.')
    m.put(3, 19, 'hh')
    m.deco('c11_cottage', 16, 16, half=1, up=1)
    m.who('farmer', 15, 18)
    # the poor end of town
    m.deco('c11_cottage', 26, 15, half=1, up=1); m.deco('c11_cottage', 35, 18, half=1, up=1)
    m.who('beggar', 24, 17); m.who('accused', 35, 20)
    m.put(28, 18, 'K'); m.put(10, 21, 'K')
    # the civil war years (these people only appear after the ripple)
    m.who('leveler', 17, 11); m.who('agitator', 25, 11); m.who('soldier', 30, 11)
    m.who('apprentice', 9, 20); m.who('laborer', 31, 23); m.who('widow', 14, 23); m.who('pamphlet', 5, 11)
    m.put(37, 2, '*'); m.put(2, 24, '*'); m.put(30, 24, 'w')
    m.put(23, 19, 'e')
    return m


ENGLAND_PEOPLE = {
    'schoolmaster': NPC('Schoolmaster', 'c11_schoolmaster', [
        T(['Welcome to the town of Durham. It is 1570, and only one person in five here can read.',
           'Protestants want everyone to read the Bible for themselves. Help me get books into people\'s hands.',
           'Five primers are scattered about town. Gather them for my school. Mind the witch-hunters.'], ['!school_start'], True,
          {'set': ['school_start']}),
        T(['Five books for the school. Keep looking, and keep out of the witch-hunters\' sight.'], ['school_start', 'books<5']),
        T(['Five books! Printing and the new religion are spreading reading faster than ever.',
           'By 1630, nearly half of Durham will read. Mark my words. And take this, it was tucked in a primer.'], ['books>=5', '!school_done'], True,
          {'set': ['school_done'], 'shards': 1, 'note': 'Religious change and the printing press spread literacy. In Durham, England, about 20 percent of people could read around 1570, and 47 percent by 1630.'}),
        T(['Reading opens people to new ideas. Some of them will even be good ideas.'], ['!civilwar']),
        T(['Almost half the town reads now. And look what they read: petitions, pamphlets, arguments. Wonderful and frightening.']),
    ]),
    'herald': NPC("Queen's Herald", 'c11_herald', [
        T(['God save Queen Elizabeth I! She is Protestant outright.',
           'King Henry VIII set up the Anglican church after 1534, with himself as head, partly to get a divorce. He had six wives, and executed two.']),
    ], hideIf=ERA),
    'player': NPC('Player', 'c11_player', [
        T(['Our company plays classical stories, kings and lovers, with plenty of rude jokes for the crowd.',
           'Writers in the north use their own language, English, not only Latin. Soon Shakespeare will fill playhouses like ours.']),
    ], hideIf=ERA),
    'farmer': NPC('Farmer', 'c11_farmer', [
        T(['My grandfather slept on the floor and owned a pan or two. Look at my house!',
           'A fine row of pewter in the cupboard, three feather beds, a silver salt cellar, a dozen spoons. Trade has been good to us.'], ['!civilwar']),
        T(['Prices keep rising, but I sell my wool to the towns and do well. Not everyone does.']),
    ]),
    'beggar': NPC('Beggar', 'c11_beggar', [
        T(['Prices went up and up. I had to sell my little plot of land. Now I own nothing but these rags.',
           'People say the poor are lazy and sinful. I say the poor are poor.'], ['!civilwar']),
        T(['More of us on the roads every year. Wandering, begging. The new rich have little pity.']),
    ]),
    'accused': NPC('Old Widow', 'c11_widow', [
        T(['My neighbors say I am a witch. I am old, poor and alone. That is all.',
           'When the village has a bad harvest, it is easier to blame me than to help me.']),
    ], hideIf=ERA),
    'leveler': NPC('Leveler', 'c11_leveler', [
        T(['It is 1648. We Levelers want political rights for ordinary people, not only for lords and the gentry.',
           'Our petition needs names. Ask the apprentice, the laborer and the widow on the road to sign.'], ['civilwar', '!petition_start'], True,
          {'set': ['petition_start']}),
        T(['Three more names. The apprentice, the laborer, the widow.'], ['petition_start', 'signed<3']),
        T(['Three more! With them we have 100,000 signatures. Parliament cannot ignore that.',
           'Answer me some questions about these times, and I will hand you something strange we found.'], ['signed>=3', '!petition_done'], True, None,
          Q('cause', ['That is how history moves. Take this.'], {'set': ['petition_done'], 'shards': 1, 'note': 'Uprisings in 1648 brought demands for a popular political voice. The English Levelers gathered 100,000 signatures on a petition for political rights.'}, 'Not quite. Think it through and ask me again.', 2)),
        T(['Equality! Today a petition, tomorrow who knows.'], ['civilwar']),
    ], showIf=ERA),
    'apprentice': NPC('Apprentice', 'c11_apprentice', [
        T(['Sign? Gladly. My master votes, and I do the work. Where is the sense in that?'], ['petition_start', '!sign_a'], True, {'set': ['sign_a'], 'add': {'signed': 1}}),
        T(['My name is on it. My master will be furious.'], ['civilwar']),
    ], showIf=ERA),
    'laborer': NPC('Laborer', 'c11_laborer', [
        T(['I own no land, so I work for wages on the big estates. The landlords love that. Here, my mark.'], ['petition_start', '!sign_b'], True, {'set': ['sign_b'], 'add': {'signed': 1}}),
        T(['A man with no property. They have a new word for us. Proletariat.'], ['civilwar']),
    ], showIf=ERA),
    'widow': NPC('Weaver Widow', 'c11_weaverwidow', [
        T(['My husband died in the war. I spin wool for a merchant in my cottage. I will sign for both of us.'], ['petition_start', '!sign_c'], True, {'set': ['sign_c'], 'add': {'signed': 1}}),
        T(['I signed. Now back to my spinning, or no supper.'], ['civilwar']),
    ], showIf=ERA),
    'agitator': NPC('Agitator', 'c11_agitator', [
        T(['We should cut off all the gentlemen\'s heads! Then we shall have a merrier world!',
           'Ahem. I mean that in a political sense. Mostly.']),
    ], showIf=ERA),
    'soldier': NPC("Parliament's Soldier", 'c11_soldier', [
        T(['The civil war has been raging through the 1640s. Calvinists, Anglicans, some Catholics, all at each other.',
           'And Parliament against the king, Charles I. Next year, 1649, he will lose his head.',
           'The war ends in 1660. Real peace waits until 1688 and 1689, with toleration for most Protestants.']),
    ], showIf=ERA),
    'pamphlet': NPC('Pamphlet Seller', 'c11_pamphleteer', [
        T(['Pamphlets! In 1615 Joseph Swetnam wrote that women can neither say well nor do well.',
           'In 1640 two women, signing as Mary Tattle-Well and Joane Hit-Him-Home, wrote back. Women\'s Sharp Revenge!',
           'Why should only sons go to grammar school and university, they ask. Answer me a question and the pamphlet is yours.'], ['civilwar', '!pamphlet_done'], True, None,
          Q('vocab', ['Sharp! Take this with the pamphlet.'], {'set': ['pamphlet_done'], 'shards': 1, 'note': 'Open debate about women grew in the 1600s. Swetnam attacked women in 1615. In 1640 "Mary Tattle-Well and Joane Hit-Him-Home" asked why only sons got schooling.'}, 'Wrong. Read more pamphlets and come back.', 2)),
        T(['Read all about it! Everyone has an opinion now that everyone can read.'], ['civilwar']),
    ], showIf=ERA),
}


# ==========================================================================
# 4. LONDON, 1687: the Scientific Revolution
# ==========================================================================

LOST_SPOTS = [(3, 3), (37, 8), (22, 19), (14, 21), (37, 20)]


def london():
    m = Map(40, 28, '_')
    for x in range(40): m.put(x, 0, 'H')
    m.rect(0, 1, 1, 21, 'H'); m.rect(39, 1, 1, 21, 'H')
    m.rect(0, 23, 40, 5, '~'); m.rect(0, 22, 40, 1, 'E'); m.rect(10, 22, 6, 1, 'v')
    m.put(11, 23, 'XVX')
    # streets
    m.rect(1, 11, 38, 2, ','); m.rect(19, 13, 2, 9, ','); m.rect(19, 1, 2, 10, ',')
    # the new scientific institute and its telescope on the roof terrace
    m.deco('c11_institute', 9, 9, half=4, up=4)
    m.who('newton', 12, 10); m.who('lecturer', 6, 10)
    m.deco('c11_telescope', 16, 6)
    m.who('astronomer', 16, 8)
    # the insurance office, the newsletter office
    m.deco('c11_house', 24, 6, half=1, up=1)
    m.who('insurer', 24, 8)
    m.deco('c11_office', 31, 9, half=3, up=3)
    m.who('newsman', 28, 10)
    m.put(38, 4, 'u')                          # a tear in time, north
    m.put(0, 11, 'q'); m.put(0, 12, 'q')       # the road west, to Durham
    # south of the street: doctors, debaters and the courthouse
    m.who('physician', 12, 16); m.who('healer', 7, 19)
    m.deco('c11_hut', 4, 17, half=1, up=1)
    m.who('cunning', 4, 19)
    m.put(2, 15, 'K'); m.put(9, 14, 'L'); m.put(30, 14, 'L')
    m.who('skeptic', 25, 15); m.who('schoolman', 27, 15)
    m.who('astrologer', 15, 14)
    m.who('locke', 30, 19); m.who('deist', 24, 20)
    m.deco('c11_court', 35, 17, half=2, up=2)
    m.who('magistrate', 33, 19)
    m.put(34, 13, 'N'); m.who('manuals', 35, 13)
    m.put(37, 2, '*'); m.put(2, 21, '*'); m.put(31, 21, 'w')
    return m


LONDON_PEOPLE = {
    'newsman': NPC('Newsletter Printer', 'c11_newsman', [
        T(['Newsletters! A new invention. And my best idea yet: a column for lost and found things.',
           'Why ask a cunning man with a magic stick, when you can print a notice and let all London look?',
           'Folk have handed in five lost things this week, but they are scattered about town. Gather them for my column.'], ['!lost_start'], True,
          {'set': ['lost_start']}),
        T(['Five lost things. A spoon, a hat, a purse... look around the streets and by the river.'], ['lost_start', 'lost<5']),
        T(['All five! The owners will read my column and come for them. No enchanted sticks needed.',
           'Here, this turned up in the lost box too. Nobody has claimed it.'], ['lost>=5', '!lost_done'], True,
          {'set': ['lost_done'], 'shards': 1, 'note': 'By the late 1600s newsletters advertised lost and found items. People no longer left this to customary magicians, called cunning men, who poked about with enchanted sticks.'}),
        T(['People believe they can control and calculate their world now. Even their lost spoons.']),
    ]),
    'cunning': NPC('Cunning Man', 'c11_cunning', [
        T(['Lost something? My stick will find it. It twitches toward lost things. Usually.'], ['!lost_done']),
        T(['That printer stole my trade with his newspaper! Nobody wants an enchanted stick anymore.']),
    ]),
    'newton': NPC('Isaac Newton', 'c11_newton', [
        T(['This year, 1687, I publish my Principia Mathematica. It pulls everything together.',
           'A body in motion keeps its motion unless something like friction acts on it. And gravity holds the whole universe.',
           'It even explains the orbits Kepler described. Test your own reason. Answer my questions.'], ['!newton_done'], True, None,
          Q('timeline', ['Correct. Nature runs by simple laws, and so do good answers.'], {'set': ['newton_done'], 'shards': 1, 'note': 'In 1687 Isaac Newton published his Principia Mathematica. He set out the basic principles of all motion and defined gravity, which explained the planetary orbits Kepler had described.'}, 'Wrong. Observe more carefully and try again.', 2)),
        T(['My method: a rational guess, then careful observation and experiment. No blind reliance on tradition.']),
    ]),
    'astronomer': NPC('Astronomer', 'c11_astronomer', [
        T(['A Polish monk, Copernicus, showed that the planets move around the sun, not the earth. The Greeks had it wrong.',
           'Galileo used improved telescopes and was condemned by the church for it. Let us look for ourselves.',
           'Keep the lens on the planet. Press SPACE when the line crosses each gold mark.'], ['!telescope_won'], True, {'mod': 'game:telescope'}),
        T(['There! The planets go round the sun. Did Copernicus copy two Arab scholars, al-Urdi and al-Tusi? Nobody knows.',
           'Take this. It was stuck to the lens.'], ['telescope_won', '!stars_done'], True,
          {'set': ['stars_done'], 'shards': 1, 'note': 'Copernicus found that the planets move around the sun. Two Arabs, al-Urdi and al-Tusi, had made similar geometric findings. Chinese, Indian and Mayan scientists also knew the sun was central.'}),
        T(['Galileo said he had enlarged a thousand times the knowledge of the wise men of bygone ages. Not very modest.']),
    ]),
    'astrologer': NPC('Astrologer', 'c11_astrologer', [
        T(['Horoscopes! Even the great Kepler cast horoscopes for wealthy patrons. He came from a poor family, you know.',
           'His father abandoned them. His mother was once tried for witchcraft. Yet he solved how the planets move.']),
    ]),
    'lecturer': NPC('Lecturer', 'c11_lecturer', [
        T(['Welcome to the institute! The government helps fund us. Lectures today, and easy-to-read manuals for sale.',
           'Francis Bacon said careful study of the facts would bring steady progress, and better technology too.']),
    ]),
    'physician': NPC('Physician', 'c11_physician', [
        T(['William Harvey showed that blood moves in a circle through the body. The heart is the central pumping station.',
           'We doctors want proper diagnosis by science. Not the popular healers\' charms.']),
    ]),
    'healer': NPC('Popular Healer', 'c11_healer', [
        T(['The doctors call my herbs and charms nonsense. Folk came to me for years! Now they want science.']),
    ]),
    'skeptic': NPC('Reader of Descartes', 'c11_skeptic', [
        T(['Rene Descartes says to doubt everything we have been taught, and test it with reason.',
           'This old schoolman says the ancients knew it all. Help me argue! Press SPACE fast to push your case.'], ['!descartes_won'], True, {'mod': 'game:descartes'}),
        T(['We won! Human reason can find the laws that explain how nature works.',
           'Here. I doubted this was real, but it is.'], ['descartes_won', '!reason_done'], True,
          {'set': ['reason_done'], 'shards': 1, 'note': 'Rene Descartes stressed a skeptical review of all received wisdom. He argued that human reason could develop laws that explain the basic workings of nature.'}),
        T(['I doubt, therefore I argue. Constantly.']),
    ]),
    'schoolman': NPC('Old Schoolman', 'c11_schoolman', [
        T(['The ancients were wise. Why must everyone question everything now? It is exhausting.']),
    ]),
    'insurer': NPC('Insurance Agent', 'c11_insurer', [
        T(['Fire? Shipwreck? Buy a policy and we share the risk. Insurance companies are springing up all over.',
           'People believe they can calculate the future now, not just pray about it.']),
    ]),
    'magistrate': NPC('Magistrate', 'c11_magistrate', [
        T(['Another witchcraft accusation? No. Since about 1670 we judges have stopped hearing such cases.',
           'Such claims are irrational. Bring me evidence, not spells.']),
    ]),
    'locke': NPC('John Locke', 'c11_locke', [
        T(['I argue that people can learn all they need to know through their senses and reason.',
           'A child\'s mind starts blank. Education, not original sin, makes the person.']),
    ]),
    'deist': NPC('Deist Gentleman', 'c11_deist', [
        T(['Miracles? In a universe of natural laws, there is no room for them.',
           'I am a Deist. God set nature\'s laws in motion, like a clockmaker, and then let them run.']),
    ]),
    'manuals': NPC('Bookseller', 'c11_bookseller', [
        T(['Easy manuals on the new science! Every educated person wants to talk about Newton now.',
           'The excitement has spread to almost every part of Europe.']),
    ]),
}


# ==========================================================================
# 5. FRANCE UNDER LOUIS XIV (and after the ripple, Paris in the 1770s)
# ==========================================================================

INVITE_AT = [(6, 9), (34, 9), (8, 19)]
PARIS = ['paris']


def france():
    m = Map(40, 28, '.')
    for x in range(40): m.put(x, 0, 'T' if x % 3 else 'C')
    m.rect(0, 1, 1, 22, 'T'); m.rect(39, 1, 1, 22, 'T')
    m.rect(0, 24, 40, 4, '~'); m.rect(0, 23, 40, 1, 'E'); m.rect(14, 23, 12, 1, 'v')
    m.put(18, 24, 'XVX'); m.put(18, 23, 'pp')     # the barge back up the river
    # the palace of Versailles and its gardens
    m.deco('c11_versailles', 20, 7, half=8, up=5)
    m.rect(1, 8, 38, 2, ','); m.rect(19, 10, 2, 13, ',')
    m.who('louis', 20, 10); m.who('chamberlain', 17, 9)
    for x in (14, 26): m.put(x, 12, 'F')
    m.rect(11, 14, 6, 2, 'g'); m.rect(23, 14, 6, 2, 'g')
    m.rect(13, 17, 3, 2, 'l'); m.rect(25, 17, 3, 2, 'l')
    for x, y in ((11, 11), (29, 11), (11, 19), (29, 19)): m.put(x, y, 'C')
    # nobles' chateaux in the country
    m.deco('c11_chateau', 6, 6, half=2, up=2); m.deco('c11_chateau', 34, 6, half=2, up=2)
    m.deco('c11_chateau', 8, 18, half=2, up=2)
    for i, (x, y) in enumerate(INVITE_AT, 1): m.who(f'noble{i}', x + 1, y)
    # the minister, the academy, the army and the workshops
    m.who('minister', 24, 10)
    m.deco('c11_academy', 34, 15, half=2, up=2)
    m.who('academic', 31, 16); m.who('officer', 36, 11)
    m.who('intendant', 26, 21); m.who('armenian', 4, 15); m.who('huguenot', 15, 21)
    m.deco('c11_stage', 33, 20, half=1, up=1, alt=('paris', 'c11_circus'))
    m.deco('c11_coffeehouse', 4, 12, half=2, up=2)
    # Paris in the 1770s
    m.who('debater', 7, 13); m.who('diderot', 2, 13); m.who('beaumere', 23, 12); m.who('mother', 13, 13)
    m.who('reader', 29, 13); m.who('grocer', 22, 20); m.who('acrobat', 31, 21); m.who('jurist', 36, 18)
    m.put(37, 2, '*'); m.put(2, 21, '*'); m.put(11, 16, 'w')
    m.put(20, 21, 'e')
    return m


FRANCE_PEOPLE = {
    'louis': NPC('King Louis XIV', 'c11_louis', [
        T(['I am the state. No parliament, no rebel nobles. The laws are what I say they are.',
           'Nobles with castles and armies are trouble. So I invite them here, to Versailles, to dance and gossip.',
           'My chamberlain has invitations. Deliver them to the three nobles in the country.'], ['!court_start'], True,
          {'set': ['court_start']}),
        T(['Three invitations. Three nobles. Go.'], ['court_start', 'invites<3']),
        T(['All three are coming! While they compete for a seat at my dinner, they cannot plot against me.',
           'A gift from the king. Do not lose it.'], ['invites>=3', '!court_done'], True,
          {'set': ['court_done'], 'shards': 1, 'note': 'Louis XIV said "I am the state." His palace at Versailles kept nobles busy with social functions so they could not interfere with affairs of state. This was absolute monarchy.'}),
        T(['Your king is also patron of the arts. My academies even standardize the French language.']),
    ], hideIf=PARIS),
    'chamberlain': NPC('Chamberlain', 'c11_chamberlain', [
        T(['An invitation to the palace, sealed with the royal seal. Do not crease it.'], ['court_start', 'invites<3', '!carrying'], True, {'mod': 'carry:invite'}),
        T(['Balls, banquets, card games. Keeping nobles busy is a full-time job.']),
    ], hideIf=PARIS),
    'noble1': NPC('Duke', 'c11_noble1', [
        T(['My grandfather had a castle with cannons. The king blew it up. Now I go to parties instead.'])], hideIf=PARIS),
    'noble2': NPC('Countess', 'c11_noble2', [
        T(['To Versailles! Where else would anyone important be?'])], hideIf=PARIS),
    'noble3': NPC('Marquis', 'c11_noble3', [
        T(['The king never calls the old parliament anymore. So all the power is at court. I had better be there.'])], hideIf=PARIS),
    'minister': NPC("King's Minister", 'c11_minister', [
        T(['My policy is called mercantilism. The government builds up our own economy to bring in more taxes.',
           'Tariffs on foreign goods, a bigger merchant fleet, colonies for raw materials. And fewer tariffs inside France.',
           'Show me you understand why. Answer me.'], ['!minister_done'], True, None,
          Q('cause', ['Exactly. France first, always. Take this.'], {'set': ['minister_done'], 'shards': 1, 'note': 'Mercantilism held that governments should promote the internal economy to raise taxes and limit imports. Absolute monarchs set tariffs on imports and sought colonies.'}, 'No. Money must not leak out to our enemies. Try again.', 2)),
        T(['We also run new state factories. Nothing escapes the state\'s interest.']),
    ], hideIf=PARIS),
    'academic': NPC('Academy Member', 'c11_academic', [
        T(['The king\'s academies encourage science, and decide what proper French is.'], ['!paris']),
        T(['Rational laws can explain society, just as they explain physics. That is the Enlightenment.',
           'We are building the social sciences: economics, criminology, politics.']),
    ]),
    'officer': NPC('Army Officer', 'c11_officer', [
        T(['The king professionalized the army. Formal training for officers, uniforms, supplies.',
           'Military hospitals and pensions too. No more ragged private armies of the nobles.']),
    ], hideIf=PARIS),
    'intendant': NPC("King's Official", 'c11_intendant', [
        T(['I am no noble. I am a lawyer. The king fills his growing bureaucracy with merchants and lawyers like me.',
           'He sends us out as his direct representatives in the provinces. We collect taxes, and we watch.']),
    ], hideIf=PARIS),
    'armenian': NPC('Armenian Workman', 'c11_armenian', [
        T(['Around 1650 some of us Armenian workmen came to Southern France with new techniques for cotton cloth.',
           'Europeans love the cotton from India. Now Europe wants to make its own.']),
    ], hideIf=PARIS),
    'huguenot': NPC('French Protestant', 'c11_huguenot', [
        T(['The Edict of Nantes in 1598 gave us Protestants some tolerance after years of religious wars.',
           'Still, France stays mainly Catholic, and the king does not love us.']),
    ], hideIf=PARIS),
    'debater': NPC('Coffeehouse Debater', 'c11_debater', [
        T(['It is the 1770s! In the coffeehouses, artisans and businessmen argue about the latest reform ideas.',
           'This fellow says reason is dangerous. Help me win! Press SPACE fast to push our argument.'], ['!coffee_won'], True, {'mod': 'game:coffee'}),
        T(['Reason wins! Humans are good, or at least can be improved. Progress is possible!',
           'The waiter found this under a cup. Yours.'], ['coffee_won', '!coffee_done'], True,
          {'set': ['coffee_done'], 'shards': 1, 'note': 'Reading clubs and coffeehouses let urban artisans and businessmen discuss reform ideas. Enlightenment thinkers held that reason is the key to truth and progress is possible.'}),
        T(['Another coffee! With sugar! From the West Indies, no less.']),
    ], showIf=PARIS),
    'diderot': NPC('Denis Diderot', 'c11_diderot', [
        T(['I edit the Encyclopedie. All scientific and social knowledge in one great work.',
           'The Jesuits trained me. I wrote on philosophy, mathematics, and the psychology of the deaf.',
           'Soon I go to Russia to thank Catherine the Great for her support. First, test your knowledge.'], ['!diderot_done'], True, None,
          Q('vocab', ['An Encyclopedie in a person! Take this.'], {'set': ['diderot_done'], 'shards': 1, 'note': 'Denis Diderot led the French Enlightenment and edited the Encyclopedie of scientific and social knowledge. He visited Catherine the Great of Russia in 1773 to 1774.'}, 'Wrong. Look it up and try again.', 2)),
        T(['Religion that relies on blind faith, or will not tolerate others, is wrong. So we say.']),
    ], showIf=PARIS),
    'beaumere': NPC('Madame de Beaumere', 'c11_beaumere', [
        T(['I run the Journal des Dames now. I took it over from a man. A journal by women, for women.',
           'In England, Mary Wollstonecraft argues that new rights and freedoms should extend to women too.']),
    ], showIf=PARIS),
    'mother': NPC('Young Mother', 'c11_mother', [
        T(['My mother wrapped every baby tight in cloth so it could not move. Swaddling.',
           'I let mine kick and play. Children should grow and learn. And each child gets a name of its own.']),
    ], showIf=PARIS),
    'reader': NPC('Novel Reader', 'c11_reader', [
        T(['Have you read Pamela, by Richardson? I cried for a week!',
           'My parents wanted me to marry an old merchant. I said no. Love matters now.']),
    ], showIf=PARIS),
    'grocer': NPC('Grocer', 'c11_grocer', [
        T(['Coffee! Tea! Refined sugar! From Indonesia and the West Indies. Even ordinary folk buy them every day.',
           'And cotton cloth, so poor people can dress with style. Clothes get stolen more than ever.']),
    ], showIf=PARIS),
    'acrobat': NPC('Circus Acrobat', 'c11_acrobat', [
        T(['The circus! A French idea. People pay to watch professionals perform. Leisure is changing.']),
    ], showIf=PARIS),
    'jurist': NPC('Criminologist', 'c11_jurist', [
        T(['Brutal punishments do not stop crime. A decent society can reform criminals through education.',
           'And a Scottish philosopher, Adam Smith, says people serve everyone by following their own self-interest.']),
    ], showIf=PARIS),
}


# ==========================================================================
# 6. NORTHERN ENGLAND, the 1730s: the domestic system
# ==========================================================================

COTTAGES = [(5, 10), (13, 19), (27, 20), (35, 10)]


def yorkshire():
    m = Map(40, 28, '.')
    for x in range(40): m.put(x, 0, 'T' if x % 4 else 'M')
    m.rect(0, 1, 1, 26, 'T'); m.rect(39, 1, 1, 26, 'T'); m.rect(0, 27, 40, 1, 'T')
    m.rect(1, 13, 38, 2, ','); m.rect(19, 3, 2, 10, ','); m.rect(19, 15, 2, 11, ',')
    # the merchant-manufacturer's warehouse
    m.deco('c11_warehouse', 24, 11, half=3, up=3)
    m.who('merchant', 22, 12); m.who('manufacturer', 28, 12)
    # weavers' cottages, each with a loom inside
    for x, y in COTTAGES: m.deco('c11_cottage', x, y - 1, half=1, up=1)
    m.who('weaver1', 6, 10); m.who('weaver2', 14, 19); m.who('weaver3', 28, 20); m.who('weaver4', 36, 10)
    m.who('kay', 10, 12)
    m.deco('c11_loom', 12, 11)
    # fields: the old fallow third, and the new crops
    m.rect(2, 2, 14, 5, 'd'); m.rect(2, 7, 14, 1, 'W'); m.put(9, 7, '.')
    m.rect(24, 2, 13, 5, 'd'); m.rect(24, 7, 13, 1, 'W'); m.put(30, 7, '.')
    m.who('reformer', 9, 8); m.who('potato', 30, 8)
    m.put(4, 3, 'hh'); m.put(33, 3, 'h')
    # the chapel and the young families
    m.deco('c11_chapel', 7, 23, half=2, up=2)
    m.who('preacher', 10, 23); m.who('couple2', 31, 24); m.who('maker', 24, 17)
    for x, y in ((3, 17), (16, 24), (35, 17), (37, 23), (23, 24)): m.put(x, y, 'T')
    m.put(1, 20, 'u')
    m.put(37, 2, '*'); m.put(3, 25, '*'); m.put(33, 16, 'w')
    return m


YORK_PEOPLE = {
    'merchant': NPC('Cloth Merchant', 'c11_merchant', [
        T(['No factory here. I hand out raw wool to families in their cottages. They spin and weave at home, for pay.',
           'It is called the domestic system. Hundreds of thousands work this way now. Take wool to the four cottages.'], ['!cloth_start'], True,
          {'set': ['cloth_start']}),
        T(['Four cottages, four bundles. Here, take one.'], ['cloth_start', 'wool<4', '!carrying'], True, {'mod': 'carry:wool'}),
        T(['Every family is working. Farming takes fewer hands now, so the spare hands make cloth.',
           'Take this. My accounts are tidy, and this was not in them.'], ['wool>=4', '!cloth_done'], True,
          {'set': ['cloth_done'], 'shards': 1, 'note': 'In the domestic system, capitalist merchants handed out supplies and orders and rural workers made cloth at home for pay. Hundreds of thousands of people worked this way.'}),
        T(['Capitalism used to mean trading voyages. Now it means making goods too.']),
    ]),
    'manufacturer': NPC('Manufacturer', 'c11_manufacturer', [
        T(['My father wove beside his men and drank beer with them. I do not. I organize production and sales.',
           'It is 1736 and sales are slumping. I have turned off a great many of my makers, and keep turning more off weekly.'], ['!maker_heard'], True,
          {'set': ['maker_heard'], 'note': 'Around 1700 wool makers in Northern England were artisans. By 1720 some loom owners became manufacturers who saw workers as commodities. In 1736 one wrote he had turned off many makers.'}),
        T(['Workers are a cost, like wool. When trade is bad, the cost goes down.']),
    ]),
    'maker': NPC('Dismissed Weaver', 'c11_maker', [
        T(['Turned off. That is the word he used. Twenty years I worked for that family.',
           'I suppose I will find work in another cottage, if the merchant has any wool to spare.']),
    ]),
    'kay': NPC('John Kay', 'c11_kay', [
        T(['It is 1733 and I have built the flying shuttle. It crosses the threads on the loom automatically.',
           'Let us test it. Press SPACE when the shuttle crosses each gold mark.'], ['!shuttle_won'], True, {'mod': 'game:shuttle'}),
        T(['It works! One weaver can now do the work of two.',
           'Something shiny fell out of the loom. For you.'], ['shuttle_won', '!shuttle_done'], True,
          {'set': ['shuttle_done'], 'shards': 1, 'note': 'In 1733 John Kay in England introduced the flying shuttle. With it, one weaver could do the work of two. Better spinning and machine printing of cotton soon followed.'}),
        T(['Next they will mechanize spinning, mark my words. Machines are coming.']),
    ]),
    'reformer': NPC('Farm Reformer', 'c11_reformer', [
        T(['For centuries a third of every farm lay empty each year to rest the soil. What a waste!',
           'Plant nitrogen-fixing crops instead. Use a seed drill. Cut with a scythe, not a sickle.',
           'In the Netherlands they even drain swamps to make new farmland. More food from the same land.']),
    ]),
    'potato': NPC('Potato Farmer', 'c11_potatofarmer', [
        T(['A potato? My grandmother would not touch one. Not in the Bible, she said, and it causes plagues.',
           'But it fills the belly, and it grows where wheat will not. Answer me this and you can have my lucky find.'], ['!potato_done'], True, None,
          Q('cause', ['Clever. Have a potato. And this.'], {'set': ['potato_done'], 'shards': 1, 'note': 'The potato, a New World crop, was long shunned because it was not in the Bible. Leaders and peasants seeking security and nutrition spread it from the late 1600s.'}, 'Bah. Go dig some more and come back.', 2)),
        T(['More food, more babies surviving. My village has never been so full.']),
    ]),
    'preacher': NPC('Methodist Preacher', 'c11_preacher', [
        T(['Brothers and sisters, come to the meeting! We Methodists bring new life to old piety.',
           'Magic and superstition fade, but faith endures.']),
    ]),
    'couple2': NPC('Young Couple', 'c11_couple2', [
        T(['We could marry young, because we can both earn by weaving. No need to wait for land.',
           'Since about 1730 the population keeps growing. Better food, the potato, and jobs like ours.']),
    ]),
    'weaver1': NPC('Spinner', 'c11_weaver1', [T(['Spin in the morning, milk the cow at noon, spin again till dark.'])]),
    'weaver2': NPC('Weaver', 'c11_weaver2', [T(['The merchant owns the wool, I own the loom. We both hope for good sales.'])]),
    'weaver3': NPC('Weaver\'s Daughter', 'c11_weaver3', [T(['I card the wool while Father weaves. Even the children help.'])]),
    'weaver4': NPC('Old Weaver', 'c11_weaver4', [T(['Farm work in summer, weaving in winter. That is our life.'])]),
}


# ==========================================================================
# Areas
# ==========================================================================

def area(m, people, **a):
    c11 = dict(a.pop('c11', {}))
    c11['decor'] = m.decor
    c11['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c11['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c11'] = c11
    return a


LOCKED = 'Talk to Martin Luther by the church door first.'
AREAS = {
    'wittenberg': area(wittenberg(), WITT_PEOPLE,
        name='Wittenberg, 1517', sub='Luther and the printing press', ambient='leaves', birds={'sprite': 'pigeon', 'n': 4},
        scrolls=[
            'Luther wanted the state, not the pope, to run the church. Many German princes turned Protestant to gain independence from the Catholic emperor.',
            'Religious division led to war. The Thirty Years\' War broke out in 1618 and cut the population of some regions by as much as 60 percent.'],
        exits={
            'q': {'to': 'florence', 'at': 'q', 'if': ['luther_met'], 'locked': LOCKED,
                  'travel': 'You take the road south over the Alps. The rift slips you back in time...\n\nFlorence, around 1500.'},
            'u': {'to': 'england', 'at': 'u', 'if': ['luther_met'], 'locked': 'A crack in the air. It hums. ' + LOCKED,
                  'travel': 'The tear pulls you west and forward...\n\nDurham, England, 1570.'},
            'p': {'to': 'france', 'at': 'p', 'if': ['luther_met'], 'locked': LOCKED,
                  'travel': 'The barge carries you west. The rift spins you forward in time...\n\nFrance, in the reign of Louis XIV.'}},
        c11={'stations': {'count': 'theses', 'max': 4, 'list': [{'item': 'theses', 'at': list(p), 'name': n} for p, n in
                                                                 zip(THESES_AT, ('castle', 'village', 'market', 'monastery'))]},
             'chaser': {'sprite': 'c11_seller', 'name': 'Indulgence Seller', 'home': [24, 12], 'item': 'theses', 'if': 'luther_met', 'hideIf': 'theses_done',
                        'line': 'Lies, all of it! Give me that paper. Buy an indulgence instead, it is cheaper than repenting.'}}),
    'florence': area(florence(), FLORENCE_PEOPLE,
        name='Florence, around 1500', sub='The Italian Renaissance', ambient='petals', birds={'sprite': 'pigeon', 'n': 4},
        scrolls=[
            'The Renaissance began in Italy in the 1300s. Italy was rich from trade, and its city-states competed for glory, art and power.',
            'By 1500 Italy began to decline. French and Spanish invasions hurt the city-states, and new Atlantic trade routes passed them by.'],
        enter={'set': ['florence_met']},
        exits={'q': {'to': 'wittenberg', 'at': 'q', 'travel': 'North over the Alps, and forward in time...\n\nWittenberg, 1517.'}},
        c11={'stations': {'count': 'letters', 'max': 3, 'list': [{'item': 'letter', 'at': list(p), 'name': 'ambassador'} for p in AMB_AT]}}),
    'england': area(england(), ENGLAND_PEOPLE,
        name='Durham, England, 1570', sub='Reading, rising prices and witch hunts', ambient='leaves', birds={'sprite': 'gull', 'n': 3},
        scrolls=[
            'Prices rose fast in the 1500s, partly from Latin American gold and silver. Many poor people had to sell their small plots of land.',
            'Between 60,000 and 100,000 suspected witches were accused and killed. Women were the most common targets, and the poor were often accused.'],
        enter={'set': ['england_met']},
        items={'e': {'sprite': 'c11_ripple', 'if': ['school_done', '!civilwar'], 'name': 'A ripple in time',
                     'text': 'Time lurches forward almost eighty years. England is at war with itself... It is 1648.', 'do': {'set': ['civilwar'], 'fx': True, 'mod': 'era'}}},
        exits={'u': {'to': 'wittenberg', 'at': 'u', 'travel': 'The tear pulls you east and back in time...\n\nWittenberg, 1517.'},
               'q': {'to': 'london', 'at': 'q', 'travel': 'You ride south. The rift carries you forward...\n\nLondon, 1687.'}},
        c11={'pickups': {'sprite': 'c11_book', 'flag': 'books', 'if': 'school_start', 'text': 'A primer', 'spots': [list(p) for p in BOOK_SPOTS]},
             'patrols': {'sprite': 'c11_hunter', 'name': 'Witch-Hunter', 'paths': HUNT_PATHS, 'reset': [20, 12],
                         'line': 'You there! What is that book? Suspicious. Answer me this, or I will say you are a witch.'},
             'era': {'flag': 'civilwar', 'name': 'England, 1648 to 1649', 'sub': 'The English Civil War', 'tint': [0x302028, 0.16]}}),
    'london': area(london(), LONDON_PEOPLE,
        name='London, 1687', sub='The Scientific Revolution', ambient='leaves', birds={'sprite': 'pigeon', 'n': 4},
        scrolls=[
            'Science became a new authority in Western culture. Its key ideas came from all over Europe, from Poland in the east to England in the west.',
            'By the 1680s writers inspired by the new science attacked old beliefs like miracles. In this universe, nature\'s laws could not be broken.'],
        enter={'set': ['london_met']},
        exits={'q': {'to': 'england', 'at': 'q', 'travel': 'You ride north, and the rift slides you back in time...\n\nDurham, England, 1570.'},
               'u': {'to': 'yorkshire', 'at': 'u', 'travel': 'The tear pulls you north and forward...\n\nNorthern England, the 1730s.'}},
        c11={'pickups': {'sprite': 'c11_lost', 'flag': 'lost', 'if': 'lost_start', 'text': 'A lost thing', 'spots': [list(p) for p in LOST_SPOTS]}}),
    'france': area(france(), FRANCE_PEOPLE,
        name='France under Louis XIV', sub='Versailles and absolute monarchy', ambient='petals', birds={'sprite': 'pigeon', 'n': 4},
        scrolls=[
            'Absolute monarchy spread. Kings in Prussia built a strong army and bureaucracy, and the Habsburgs built a stronger monarchy in Austria.',
            'England went another way. Its civil wars ended in 1688 and 1689, when parliament won basic sovereignty over the king.'],
        enter={'set': ['france_met']},
        items={'e': {'sprite': 'c11_ripple', 'if': ['court_done', '!paris'], 'name': 'A ripple in time',
                     'text': 'The fountains blur and the gardens grow older. It is the 1770s, and Paris is talking...', 'do': {'set': ['paris'], 'fx': True, 'mod': 'era'}}},
        exits={'p': {'to': 'wittenberg', 'at': 'p', 'travel': 'The barge carries you east, and back in time...\n\nWittenberg, 1517.'}},
        c11={'stations': {'count': 'invites', 'max': 3, 'list': [{'item': 'invite', 'at': list(p), 'name': 'chateau'} for p in INVITE_AT]},
             'era': {'flag': 'paris', 'name': 'Paris, the 1770s', 'sub': 'The Enlightenment', 'tint': [0x30200a, 0.10]}}),
    'yorkshire': area(yorkshire(), YORK_PEOPLE,
        name='Northern England, 1730s', sub='Farms, looms and the domestic system', ambient='leaves', birds={'sprite': 'gull', 'n': 3},
        scrolls=[
            'Better farming, trade and new jobs made the population of the West grow fast after about 1730. More people survived, helped by the potato.',
            'Some historians call this an industrious revolution. It came before the Industrial Revolution and its machines.'],
        enter={'set': ['york_met']},
        exits={'u': {'to': 'london', 'at': 'u', 'travel': 'The tear pulls you south and back...\n\nLondon, 1687.'}},
        c11={'stations': {'count': 'wool', 'max': 4, 'list': [{'item': 'wool', 'at': list(p), 'name': 'cottage'} for p in COTTAGES]}}),
}

QUESTS = [
    {'id': 'luther', 'title': 'Ninety-Five Theses', 'steps': [
        {'text': 'Talk to Martin Luther at the church', 'done': 'luther_met'},
        {'text': 'Carry 4 printed copies of the theses', 'done': 'theses>=4'},
        {'text': 'Return to Luther', 'done': 'theses_done'}]},
    {'id': 'prince', 'title': 'A Prince\'s Choice', 'start': 'theses_at0', 'steps': [
        {'text': 'Answer the German prince', 'done': 'prince_done'}]},
    {'id': 'florence', 'title': 'The New Diplomacy', 'start': 'luther_met', 'steps': [
        {'text': 'Take the road south to Florence', 'done': 'florence_met'},
        {'text': 'Talk to the ruler of Florence', 'done': 'florence_start'},
        {'text': 'Carry 3 letters to the ambassadors', 'done': 'letters>=3'},
        {'text': 'Report to the ruler', 'done': 'letters_done'}]},
    {'id': 'leonardo', 'title': 'The Human Body', 'start': 'florence_met', 'steps': [
        {'text': 'Help Leonardo with his sketch', 'done': 'sketch_won'},
        {'text': 'Talk to Leonardo again', 'done': 'leonardo_done'}]},
    {'id': 'prince2', 'title': 'The Prince', 'start': 'florence_met', 'steps': [
        {'text': 'Pass Machiavelli\'s test', 'done': 'machiavelli_done'}]},
    {'id': 'school', 'title': 'Reading in Durham', 'start': 'luther_met', 'steps': [
        {'text': 'Take the tear by the prince\'s castle', 'done': 'england_met'},
        {'text': 'See the schoolmaster', 'done': 'school_start'},
        {'text': 'Find 5 primers around town', 'done': 'books>=5'},
        {'text': 'Bring them to the schoolmaster', 'done': 'school_done'}]},
    {'id': 'levelers', 'title': 'The Levelers', 'start': 'school_done', 'steps': [
        {'text': 'Touch the ripple in the town', 'done': 'civilwar'},
        {'text': 'Talk to the Leveler', 'done': 'petition_start'},
        {'text': 'Get 3 people to sign the petition', 'done': 'signed>=3'},
        {'text': 'Return to the Leveler', 'done': 'petition_done'}]},
    {'id': 'pamphlet', 'title': 'Women\'s Sharp Revenge', 'start': 'civilwar', 'steps': [
        {'text': 'Answer the pamphlet seller', 'done': 'pamphlet_done'}]},
    {'id': 'news', 'title': 'Lost and Found', 'start': 'england_met', 'steps': [
        {'text': 'Take the east road to London', 'done': 'london_met'},
        {'text': 'See the newsletter printer', 'done': 'lost_start'},
        {'text': 'Find 5 lost things', 'done': 'lost>=5'},
        {'text': 'Bring them to the printer', 'done': 'lost_done'}]},
    {'id': 'stars', 'title': 'The Sun at the Center', 'start': 'london_met', 'steps': [
        {'text': 'Look through the telescope', 'done': 'telescope_won'},
        {'text': 'Talk to the astronomer', 'done': 'stars_done'}]},
    {'id': 'reason', 'title': 'Doubt Everything', 'start': 'london_met', 'steps': [
        {'text': 'Win the debate with the schoolman', 'done': 'descartes_won'},
        {'text': 'Talk to the reader of Descartes', 'done': 'reason_done'}]},
    {'id': 'newton', 'title': 'Principia', 'start': 'london_met', 'steps': [
        {'text': 'Pass Isaac Newton\'s test', 'done': 'newton_done'}]},
    {'id': 'court', 'title': 'I Am the State', 'start': 'luther_met', 'steps': [
        {'text': 'Take the barge to France', 'done': 'france_met'},
        {'text': 'Meet King Louis XIV', 'done': 'court_start'},
        {'text': 'Deliver 3 invitations to nobles', 'done': 'invites>=3'},
        {'text': 'Return to the king', 'done': 'court_done'}]},
    {'id': 'mercantile', 'title': 'Mercantilism', 'start': 'france_met', 'steps': [
        {'text': 'Answer the king\'s minister', 'done': 'minister_done'}]},
    {'id': 'paris', 'title': 'The Enlightenment', 'start': 'court_done', 'steps': [
        {'text': 'Touch the ripple in the gardens', 'done': 'paris'},
        {'text': 'Win the coffeehouse debate', 'done': 'coffee_won'},
        {'text': 'Talk to the debater again', 'done': 'coffee_done'},
        {'text': 'Pass Diderot\'s test', 'done': 'diderot_done'}]},
    {'id': 'cloth', 'title': 'The Domestic System', 'start': 'london_met', 'steps': [
        {'text': 'Take the tear north of London', 'done': 'york_met'},
        {'text': 'Talk to the cloth merchant', 'done': 'cloth_start'},
        {'text': 'Carry wool to 4 cottages', 'done': 'wool>=4'},
        {'text': 'Return to the merchant', 'done': 'cloth_done'}]},
    {'id': 'shuttle', 'title': 'The Flying Shuttle', 'start': 'york_met', 'steps': [
        {'text': 'Test John Kay\'s flying shuttle', 'done': 'shuttle_won'},
        {'text': 'Talk to John Kay again', 'done': 'shuttle_done'}]},
    {'id': 'potato', 'title': 'Not in the Bible', 'start': 'york_met', 'steps': [
        {'text': 'Answer the potato farmer', 'done': 'potato_done'}]},
    {'id': 'rift', 'title': 'The War That Would Not End', 'start': 'luther_met', 'steps': [
        {'text': 'Collect 24 time shards', 'done': 'shards>=24'},
        {'text': 'Enter the rift by the Castle Church', 'done': 'never'}]},
]


# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

VOCAB = [
    ('Renaissance', 'Movement begun in Italy reviving classical styles in art and writing'),
    ('Humanism', 'Putting humankind at the center of learning and art'),
    ('Petrarch', 'Italian writer who climbed Mont Ventoux and wrote of his own skill'),
    ('Machiavelli', 'Author of The Prince, a realistic guide to seizing and keeping power'),
    ('Leonardo da Vinci', 'Italian painter who showed the human body realistically'),
    ('Printing press', 'Movable type machine that spread books and ideas fast'),
    ('Indulgences', 'Grants of salvation that a papal agent sold for money'),
    ('Martin Luther', 'German monk whose 95 theses of 1517 began the Reformation'),
    ('Jean Calvin', 'French reformer in Geneva who taught predestination'),
    ('Predestination', 'Belief that God had already chosen who would be saved'),
    ('Jesuits', 'Catholic order that taught, preached and sent missions to Asia'),
    ('Anglican church', 'Church of England set up by Henry VIII, with himself as head'),
    ('Edict of Nantes', 'French grant of some tolerance to Protestants in 1598'),
    ('Thirty Years\' War', 'Religious war in Germany from 1618 to 1648'),
    ('Proletariat', 'People without property, who worked for wages'),
    ('Levelers', 'English group that wanted political rights for ordinary people'),
    ('Copernicus', 'Polish monk who found that the planets move around the sun'),
    ('Galileo', 'Italian scientist with telescopes, condemned by the church'),
    ('William Harvey', 'English doctor who showed that the heart pumps blood in a circle'),
    ('Isaac Newton', 'Scientist whose Principia of 1687 set out laws of motion and gravity'),
    ('Deism', 'Belief that God set natural laws in motion and then let them run'),
    ('John Locke', 'English thinker who said people learn by their senses and reason'),
    ('Absolute monarchy', 'Rule by a king with near total power, as in France'),
    ('Louis XIV', 'French king who said "I am the state" and used Versailles'),
    ('Mercantilism', 'Policy of building the home economy and limiting imports'),
    ('Enlightenment', '1700s movement that applied reason and science to society'),
    ('Denis Diderot', 'French Enlightenment leader who edited the Encyclopedie'),
    ('Adam Smith', 'Scottish author of Wealth of Nations, against economic regulation'),
    ('Domestic system', 'Merchants gave out supplies and rural families made goods at home'),
    ('Flying shuttle', 'John Kay\'s 1733 loom device that let one weaver do the work of two'),
    ('Mass consumerism', 'Buying goods like sugar, coffee and cotton below the elite'),
    ('Enlightened despots', 'Strong rulers, like Frederick the Great, who made some reforms'),
]

TIMELINE = [
    ('First European printing press', 1455),
    ('Luther issues 95 theses', 1517),
    ('Anglican church set up', 1534),
    ('Edict of Nantes', 1598),
    ('Swetnam attacks women in print', 1615),
    ('Thirty Years\' War begins', 1618),
    ('Women\'s Sharp Revenge printed', 1640),
    ('Treaty of Westphalia', 1648),
    ('Isaac Newton\'s Principia', 1687),
    ('English settlement with parliament', 1688),
    ('John Kay\'s flying shuttle', 1733),
    ('Manufacturer turns off his makers', 1736),
    ('Seven Years\' War begins', 1756),
    ('Diderot visits Catherine the Great', 1773),
    ('Wealth of Nations published', 1776),
]

REGIONS = [
    ('Martin Luther', 'Germany'), ('First printing press', 'Germany'), ('Thirty Years\' War', 'Germany'),
    ('Leonardo da Vinci', 'Italy'), ('Machiavelli', 'Italy'), ('Michelangelo', 'Italy'), ('Galileo', 'Italy'), ('Petrarch', 'Italy'),
    ('Shakespeare', 'England'), ('Henry VIII', 'England'), ('The Levelers', 'England'), ('William Harvey', 'England'),
    ('Isaac Newton', 'England'), ('Flying shuttle', 'England'), ('Mary Wollstonecraft', 'England'), ('Literacy in Durham', 'England'),
    ('Louis XIV', 'France'), ('Palace of Versailles', 'France'), ('Edict of Nantes', 'France'), ('Denis Diderot', 'France'),
    ('Journal des Dames', 'France'), ('Rabelais', 'France'),
    ('Copernicus', 'Poland'), ('Jean Calvin in Geneva', 'Switzerland'), ('Adam Smith', 'Scotland'), ('Cervantes', 'Spain'),
    ('Frederick the Great', 'Prussia'), ('Draining swamps', 'Netherlands'),
]

CAUSE = [
    ('A papal agent sold indulgences', 'Luther issued 95 theses in 1517'),
    ('The printing press spread books in great numbers', 'Religious ideas traveled fast and literacy grew'),
    ('German princes wanted independence from the emperor', 'Many turned Protestant and seized church lands'),
    ('Henry VIII wanted a divorce from his first wife', 'He set up the Anglican church with himself as head'),
    ('Protestants and Catholics clashed in Germany', 'The Thirty Years\' War broke out in 1618'),
    ('The Thirty Years\' War ravaged Germany', 'Some regions lost as much as 60 percent of their people'),
    ('Gold and silver flowed in from Latin America', 'Prices rose quickly across Europe'),
    ('Rising food prices hit the poor', 'Many sold their land and joined a new proletariat'),
    ('Communities resented the poor', 'Poor people were often accused of witchcraft'),
    ('Protestants wanted people to read the Bible', 'Literacy in Durham rose from 20 to 47 percent'),
    ('Copernicus showed the planets circle the sun', 'People saw that new thinking could improve on tradition'),
    ('Galileo publicized Copernicus\'s discoveries', 'The Catholic church condemned him'),
    ('Magistrates saw witchcraft claims as irrational', 'Witch trials declined after about 1670'),
    ('People believed they could calculate risk', 'Insurance companies sprang up'),
    ('Newsletters printed lost and found notices', 'People stopped relying on cunning men'),
    ('Gunpowder undercut the castles of nobles', 'French kings blew up the castles of rebel nobles'),
    ('Louis XIV wanted nobles out of state affairs', 'He kept them busy with social events at Versailles'),
    ('Mercantilists wanted to keep money at home', 'Kings taxed imports and sought colonies'),
    ('Enlightenment thinkers trusted reason', 'They attacked superstition and the Catholic church'),
    ('Adam Smith said self-interest drives progress', 'He urged government to avoid regulating the economy'),
    ('New crops and tools like seed drills spread', 'Farms grew more food with fewer workers'),
    ('The potato spread from the late 1600s', 'More people survived and the population grew'),
    ('John Kay built the flying shuttle in 1733', 'One weaver could do the work of two'),
    ('Farming needed fewer workers', 'Rural people made goods at home in the domestic system'),
    ('Sales slumped for a wool manufacturer in 1736', 'He dismissed a great many of his workers'),
    ('Ordinary people bought sugar, coffee and cotton', 'Mass consumerism began in Western Europe'),
    ('Enlightenment ideas said all people share human worth', 'Agitation began against slavery in the American colonies'),
]


# ==========================================================================
# Cutscenes
# ==========================================================================

A = lambda sprite, x, **k: dict({'sprite': sprite, 'x': x}, **k)
PR = lambda kind, x, **k: dict({'kind': kind, 'x': x}, **k)
B = lambda at, do, **k: dict({'at': at, 'do': do}, **k)
HEROES = [A('hero_knight', 150, hidden=True), A('hero_archer', 210, hidden=True),
          A('hero_mage', 270, hidden=True, flip=True), A('hero_healer', 330, hidden=True, flip=True)]

CUTSCENES = {
    'intro': [
        {'bg': 'sea', 'time': 'day', 'title': 'The 1600s', 'sub': 'Cotton from India', 'cut': 'fade',
         'cam': {'from': [160, 100, 1.3], 'to': [320, 100, 1.15], 'dur': 9000},
         'actors': [A('c11_merchant', 200, id='m'), A('c11_grocer', 270, id='g', flip=True)],
         'lines': [
             {'text': 'Dutch merchants sail all the way to India for cotton cloth. Europe cannot match its bright, lively colors.'},
             {'text': 'Some kings ban Indian cloth to protect their own workshops. Others try to copy it. The West is changing fast.',
              'do': [B(0, 'emote', who='g', mark='!')]}]},
        {'bg': 'court', 'time': 'dusk', 'title': '1517', 'sub': 'Wittenberg, Germany', 'cut': 'wipe',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.1], 'dur': 8000},
         'actors': [A('c11_luther', 200, id='l'), A('c11_seller', 280, id='s', flip=True)],
         'lines': [
             {'text': 'A monk named Martin Luther is angry. Salvation is being sold for money.'},
             {'text': 'His protest will split Western Christianity in two.', 'do': [B(0, 'emote', who='s', mark='?')]}]},
        {'bg': 'battle', 'time': 'night', 'weather': 'rain', 'title': '1618', 'sub': 'The Thirty Years\' War', 'cut': 'fade',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.0], 'dur': 8000},
         'actors': [A('c11_soldier', 60, id='army', row=5, gap=30, back=True, dark=True, **{'from': 'left'})],
         'lines': [
             {'text': 'A century later, Protestants and Catholics go to war in Germany. The fighting will last thirty years.'},
             {'text': 'Time itself is tearing around it. Gather the shards and close the rift.',
              'do': [B(0, 'exit', who='army*', side='right', dur=2600, fast=False), B(600, 'flash', color=0xc9b8ff)]}]},
    ],
    'outro': [
        {'bg': 'hall', 'time': 'day', 'title': '1648', 'sub': 'The Treaty of Westphalia',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 9000},
         'actors': [A('c11_prince', 200, id='p1'), A('c11_noble1', 280, id='p2', flip=True)],
         'lines': [
             {'text': 'The war ends. Some princes and cities choose one religion, some another. The Netherlands wins its independence.'},
             {'text': 'Germany has lost much of its people, its power and its wealth for a full century.'}]},
        {'bg': 'city', 'title': '1750', 'sub': 'The West by 1750', 'cut': 'wipe',
         'cam': {'from': [320, 108, 1.2], 'to': [240, 104, 1.0], 'dur': 7000},
         'actors': [A('c11_newton', 200, id='n'), A('c11_diderot', 280, id='d', flip=True)],
         'lines': [
             {'text': 'Science, strong states, busy trade and the Enlightenment. The West has transformed itself in three centuries.'},
             {'text': 'The population grows, and the first machines are coming. An Industrial Revolution is not far off.'}]},
        {'bg': 'city', 'time': 'night', 'weather': 'stars',
         'cam': {'from': [240, 100, 1.1], 'to': [240, 90, 1.25], 'dur': 4000},
         'props': [PR('rift', 240, id='rift', y=82, open=True)],
         'actors': [dict(h, hidden=False) for h in HEROES],
         'beats': [B(900, 'hop', who='hero*'), B(1300, 'rift', prop='rift', close=True), B(2400, 'flash', color=0xc9b8ff)],
         'lines': [{'text': 'The rift closes. Reason, at last, wins an argument.'}]}],
}

CHAPTER = {
    'id': 'ch11-transformation-of-the-west',
    'title': 'Chapter 11: The Transformation of the West',
    'boss': {'name': "The Thirty Years' War", 'hp': 2400, 'sprite': 'c11_war',
             'bullets': {'rain': 'c11_shot', 'side': 'c11_ball', 'aimed': 'c11_ball', 'fan': 'c11_shot'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'The Transformation of the West', 'start': 'wittenberg', 'shardsNeeded': 24, 'zoom': 1.5, 'music': 'world',
        'gateAt': 'the Castle Church in Wittenberg', 'module': 'chapters/ch11/mod.js',
        'intro': 'Find 24 time shards to open the rift. Start with Martin Luther by the church door. Press J for your journal.',
        'quests': QUESTS, 'areas': AREAS},
}

BANNED = re.compile('[;—–]')


def player_text():
    """Every string a player can read."""
    out = []

    def walk(o, key=''):
        if isinstance(o, str):
            if key not in ('sprite', 'to', 'at', 'as', 'if', 'mod', 'id', 'showIf', 'hideIf', 'module', 'start', 'kind', 'done', 'item', 'who_', 'bg', 'time', 'weather', 'cut', 'do', 'side', 'mark', 'prop', 'map'):
                out.append(o)
        elif isinstance(o, dict):
            for k, v in o.items():
                if k in ('map', 'decor', 'path', 'paths', 'spots', 'list', 'home', 'reset'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


def check():
    errs = []
    flags_set, flags_used = {'never', 'carrying', 'sketch_won', 'telescope_won', 'descartes_won', 'coffee_won', 'shuttle_won'}, set()
    for a in AREAS.values():
        st = a['c11'].get('stations') or {}
        for g in st.get('groups', [st] if st else []):
            flags_set.add(g['count'])
            for i in range(len(g['list'])): flags_set.add(g['count'] + '_at' + str(i))
            if g.get('done'): flags_set.add(g['done'])
        if a['c11'].get('pickups'): flags_set.add(a['c11']['pickups']['flag'])

    def note_do(do):
        for f in (do or {}).get('set', []): flags_set.add(f)
        for f in (do or {}).get('add', {}): flags_set.add(f)

    def note_if(conds):
        for c in ([conds] if isinstance(conds, str) else conds or []):
            flags_used.add(re.split('>=|<', c.lstrip('!'))[0])

    def line_ok(where, line, limit=165):
        if len(line) > limit: errs.append(f'{where}: line too long ({len(line)}): {line[:40]}')

    for aid, a in AREAS.items():
        rows = a['map']
        w = len(rows[0])
        if any(len(r) != w for r in rows): errs.append(f'{aid}: ragged rows')
        defs = set(a.get('items', {})) | set(a.get('props', {})) | set(a.get('exits', {}))
        for y, r in enumerate(rows):
            for x, ch in enumerate(r):
                if ch not in TILES and ch not in BUILTIN and ch not in defs: errs.append(f'{aid}: unknown "{ch}" at {x},{y}')
        for k in defs:
            if k in TILES or k in BUILTIN: errs.append(f'{aid}: "{k}" collides with a tile')
            if not any(k in r for r in rows): errs.append(f'{aid}: "{k}" is defined but not on the map')
        if sum(r.count('*') for r in rows) != len(a.get('scrolls', [])): errs.append(f'{aid}: scrolls do not match shards')
        note_do(a.get('enter'))
        for e in a.get('exits', {}).values():
            note_if(e.get('if'))
            if e['to'] not in AREAS or not any(e['at'] in r for r in AREAS[e['to']]['map']): errs.append(f'{aid}: exit leads nowhere')
        for it in a.get('items', {}).values(): note_do(it.get('do')); note_if(it.get('if'))
        for n in a['c11']['people']:
            note_if(n.get('showIf')); note_if(n.get('hideIf'))
            x, y = n['at']
            if rows[y][x] in SOLID: errs.append(f'{aid}: {n["name"]} stands in a wall at {x},{y}')
            for t in n['talk']:
                note_if(t.get('if')); note_do(t.get('do'))
                for line in t['lines']: line_ok(aid, line)
                for part in ('win', 'lose'):
                    r = (t.get('quiz') or {}).get(part) or {}
                    note_do(r.get('do'))
                    for line in r.get('lines', []): line_ok(aid, line)
        for s in a.get('scrolls', []): line_ok(aid + ' scroll', s, 215)
    for q in QUESTS:
        note_if(q.get('start'))
        for st in q['steps']:
            note_if(st['done'])
            if len(st['text']) > 48: errs.append(f'quest step too long: {st["text"]}')
    for f in sorted(flags_used - flags_set - {'shards'}): errs.append(f'flag "{f}" is tested but never set')
    for f in sorted(flags_set - flags_used - {'never'}):
        if not f.startswith(('actor', 'board', 'wild', 'got_')) and f not in ('actors', 'boards', 'plots', 'rice', 'stocked', 'gran_met'):
            pass
    for a in AREAS.values():
        for n in a['c11']['people']:
            for t in n['talk']:
                note = (t.get('do') or {}).get('note') or ((t.get('quiz') or {}).get('win', {}).get('do') or {}).get('note')
                if note and len(note) > 215: errs.append(f'note too long ({len(note)}): {note[:40]}')
    for t, d in VOCAB:
        if len(t) > 24 or len(d) > 75: errs.append(f'vocab too long: {t} ({len(d)})')
    for e, y in TIMELINE:
        if len(e) > 34: errs.append(f'timeline event too long: {e}')
    for t, r in REGIONS:
        if len(t) > 26 or len(r) > 16: errs.append(f'region too long: {t}')
    for c, e in CAUSE:
        if len(c) > 62 or len(e) > 75: errs.append(f'cause/effect too long: {c} -> {e}')
    if len({y for _, y in TIMELINE}) < 5: errs.append('timeline needs 5 distinct years')
    for s in player_text():
        if BANNED.search(s): errs.append(f'em dash or semicolon in: {s[:60]}')

    # Can you walk to everything? (Locked exits count as open.)
    def solid(aid, x, y):
        rows = AREAS[aid]['map']
        if not (0 <= y < len(rows) and 0 <= x < len(rows[0])): return True
        return rows[y][x] in SOLID or (x, y) in PEOPLE_AT[aid]

    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c11']['people']} for aid, a in AREAS.items()}
    start = CHAPTER['world']['start']
    seen, todo = set(), deque()
    for y, r in enumerate(AREAS[start]['map']):
        if '@' in r: todo.append((start, r.index('@'), y))
    while todo:
        aid, x, y = todo.popleft()
        if (aid, x, y) in seen or solid(aid, x, y): continue
        seen.add((aid, x, y))
        ex = AREAS[aid].get('exits', {}).get(AREAS[aid]['map'][y][x])
        if ex:
            for yy, r in enumerate(AREAS[ex['to']]['map']):
                for xx, c in enumerate(r):
                    if c == ex['at']: todo.append((ex['to'], xx, yy))
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): todo.append((aid, x + dx, y + dy))
    for aid, a in AREAS.items():
        for y, r in enumerate(a['map']):
            for x, ch in enumerate(r):
                if (ch in '*wG' or ch in a.get('items', {}) or ch in a.get('exits', {})) and (aid, x, y) not in seen:
                    errs.append(f'{aid}: cannot reach "{ch}" at {x},{y}')
        for n in a['c11']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c6 = a['c11']
        note_if(c6.get('chaser', {}).get('if')); note_if(c6.get('chaser', {}).get('hideIf'))
        note_if(c6.get('pickups', {}).get('if'))
        st = c6.get('stations') or {}
        for g in st.get('groups', [st] if st else []):
            for s_ in g['list']:
                x, y = s_['at']
                if (aid, x, y) not in seen: errs.append(f'{aid}: station {s_["name"]} not walkable')
        for x, y in (c6.get('pickups') or {}).get('spots', []):
            if (aid, x, y) not in seen: errs.append(f'{aid}: pickup at {x},{y} not walkable')
        for p in (c6.get('patrols') or {}).get('paths', []):
            for (ax, ay), (bx, by) in zip(p, p[1:] + p[:1]):
                for x in range(min(ax, bx), max(ax, bx) + 1):
                    for y in range(min(ay, by), max(ay, by) + 1):
                        if a['map'][y][x] in SOLID: errs.append(f'{aid}: patrol path blocked at {x},{y}')
        for key in ('home', 'reset'):
            for blk in (c6.get('chaser'), c6.get('patrols')):
                if blk and key in blk and (aid, *blk[key]) not in seen: errs.append(f'{aid}: {key} not walkable')
    return errs


def main():
    errs = check()
    if '-v' in sys.argv:
        for aid, a in AREAS.items():
            print(aid)
            for r in a['map']: print('  ' + r)
    if errs:
        print('\n'.join('ERROR ' + e for e in errs))
        sys.exit(1)
    with open('data/chapters/' + OUT, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(CHAPTER, f, ensure_ascii=False, indent=1)
    with open('data/chapters/index.json', encoding='utf-8') as f:
        idx = json.load(f)
    entry = {'id': CHAPTER['id'], 'title': CHAPTER['title'], 'subtitle': 'Renaissance, Reformation, science, kings, Enlightenment', 'file': OUT,
             'number': 11, 'years': '1450 - 1750', 'color': '#e0a85a'}
    idx['chapters'] = [entry] + [c for c in idx['chapters'] if c['id'] != CHAPTER['id']]
    with open('data/chapters/index.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(idx, f, ensure_ascii=False, indent=2)
        f.write('\n')
    quest_shards = sum(1 for a in AREAS.values() for n in a['c11']['people'] for t in n['talk']
                       for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}] if d.get('shards'))
    scrolls = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote {OUT} ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {scrolls} map shards + {quest_shards} earned)')


if __name__ == '__main__':
    main()
