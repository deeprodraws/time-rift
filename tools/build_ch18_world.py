"""Builds data/chapters/ch18-industrialization-imperialism.json.

Every place, person, event and fact follows Chapter 18, "Industrialization and
Imperialism: The Making of the European Global Order" (Stearns, World
Civilizations, 8th ed.): the Dutch advance on Java, Plassey and the rise of
British rule in India, reform and the rising of 1857, the scramble for
colonies, South Africa and the Pacific. The wording is our own.

    python tools/build_ch18_world.py        (add -v to print the maps)

The chapter brings its own art and gameplay in src/chapters/ch18/ (world.module).
The "c18" block of each area is read only by that code:
  decor     [sprite, x, y, opt?]  big pictures (their footprint is marked X here)
  people    NPC defs placed by the mod (same fields as "npcs", plus "at")
  stations  places you carry a load to (gold ring, sign and goal arrow)

Flags are written here without a prefix. prefix_flags() puts "c18_" in front of
every one of them before the file is written, so they cannot clash.
This script does not touch data/chapters/index.json.
"""
import json
import math
import os
import re
import sys
from collections import deque

GROUND = set('.,:_vr=~zmsagdlf')
SOLID = set('~zTSPBMKoLbhWE#I^AYUVX[]lFQCJHRijONty&%$|Z"')
THINGS = set('TSPBMKoLbhWE#ID^AnYUVFQCJHRijONty&%$|Z"')
TILES = GROUND | SOLID | THINGS
BUILTIN = set('@*wGck')
OUT = 'ch18-industrialization-imperialism.json'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRE = 'c18_'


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

    def dots(self, ch, *pts):
        for x, y in pts:
            self.g[y][x] = ch

    def deco(self, sprite, ax, ay, half=0, up=0, solid=True, dx=0):
        """A painted picture anchored bottom-centre on tile (ax, ay). Its footprint blocks walking."""
        if solid: self.rect(ax - half, ay - up, half * 2 + 1, up + 1, 'X')
        d = [sprite, ax, ay]
        if dx or not solid:
            o = {}
            if dx: o['dx'] = dx
            if not solid: o['flat'] = True
            d.append(o)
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


def fix_lt(talk):
    # The game's conditions only know ">=". A line written for "x<N" drops that
    # condition and moves the "x>=N" line in front of it, which means the same.
    out = list(talk)
    for t in talk:
        lts = [c for c in t.get('if') or [] if '<' in c]
        if not lts:
            continue
        t['if'] = [c for c in t['if'] if '<' not in c]
        for c in lts:
            v, n = c.split('<')
            ge = v + '>=' + n
            for u in [u for u in out[out.index(t) + 1:] if ge in (u.get('if') or [])]:
                out.remove(u)
                out.insert(out.index(t), u)
    return out


def NPC(name, sprite, talk, **more):
    return dict({'name': name, 'sprite': sprite, 'talk': fix_lt(talk)}, **more)


def witness(name, sprite, key, counter, start, first, again, note):
    """Someone you must hear out for a 'meet three people' step."""
    return NPC(name, sprite, [
        T(first, [start, '!seen_' + key], True, {'set': ['seen_' + key], 'add': {counter: 1}, 'note': note}),
        T(again),
    ])


def teller(name, sprite, key, first, again, note, quiz=None):
    """Someone with one thing to teach (and maybe a test for a shard)."""
    talk = [T(first, ['!' + key + '_met'], True, {'set': [key + '_met'], 'note': note})]
    if quiz: talk.append(quiz)
    talk.append(T(again))
    return NPC(name, sprite, talk)


# ==========================================================================
# 1. Batavia, Java, the 1750s: an island taken almost by accident (18.1.1, 18.1.4)
# ==========================================================================

def batavia():
    m = Map(44, 30, '.')
    m.rect(0, 0, 44, 1, 'Q'); m.rect(0, 0, 1, 22, 'Q'); m.rect(43, 0, 1, 22, 'Q')
    m.put(43, 13, 'p'); m.put(43, 14, 'p')
    # the old town: paving, a canal with two bridges, tall canal houses
    m.rect(2, 2, 20, 10, '_')
    m.rect(11, 2, 2, 10, '~')
    m.rect(11, 6, 2, 1, '='); m.rect(11, 10, 2, 1, '=')
    m.deco('c18_canalhouse', 5, 5, half=2, up=3)
    m.deco('c18_canalhouse', 18, 5, half=2, up=3)
    m.deco('c18_chests', 8, 9, half=1)
    # the road east, rice paddies and the villa in its garden
    m.rect(1, 12, 42, 3, ',')
    m.rect(24, 2, 7, 5, 'r')
    m.deco('c18_villa', 36, 7, half=4, up=3)
    m.rect(32, 8, 9, 3, 'g')
    m.dots('Q', (23, 9), (28, 9), (41, 2), (31, 10), (42, 10))
    m.dots('J', (33, 11), (39, 11))
    # the shore, the sea wall and the pier
    m.rect(1, 18, 42, 4, ':')
    m.rect(0, 22, 44, 8, '~'); m.rect(1, 22, 17, 1, 'E'); m.rect(22, 22, 21, 1, 'E')
    m.rect(18, 22, 4, 1, ':'); m.rect(19, 23, 3, 4, 'v')
    m.deco('c18_spicebags', 26, 20, half=1)
    m.deco('c18_ship_nl', 32, 27, half=4, up=3)
    m.dots('Q', (3, 16), (14, 16), (40, 17), (7, 19), (36, 19), (10, 20))
    m.who('agent', 24, 16); m.who('envoy', 30, 13); m.who('soldier', 16, 19); m.who('clerk', 15, 9)
    m.who('mapmaker', 20, 8); m.who('merchant', 5, 7); m.who('porter', 6, 10); m.who('wife', 39, 9)
    m.who('noble', 26, 8); m.who('messenger', 36, 14)
    m.put(14, 3, '*'); m.put(41, 6, '*'); m.put(2, 20, '*')
    m.put(22, 15, '@')
    return m


BATAVIA_PEOPLE = {
    'agent': NPC("Company Agent", 'c18_agent', [
        T(["Welcome to Batavia, headquarters of the Dutch East India Company in Asia since 1619.",
           "The directors at home want profits, not an empire. Wars cost money. Ruling land costs even more.",
           "And yet here we are, masters of Java. Three people here can tell you how that happened. Go and hear them."],
          ['!agent_met'], True, {'set': ['agent_met'], 'note': 'The directors of the Dutch and English East India companies wanted profits, not territory. Wars and direct rule both cut deeply into the gains of trade.'}),
        T(["You have heard all three. The mapmaker in the old town keeps the whole story. Help him put it in order."],
          ['java>=3', '!java_played'], True),
        T(["So now you know. We never planned an empire. We just kept being paid in land.",
           "Take this. It fell out of the sky the day you arrived, and the directors would only ask me to tax it."],
          ['java_played', '!java_won'], True,
          {'set': ['java_won'], 'shards': 1, 'note': 'From the mid-1700s European powers built land empires in Asia. One of the first was pieced together by the Dutch on Java, starting from Batavia.'}),
        T(["A courtier, a soldier and a clerk. Hear all three."], ['agent_met', 'java<3']),
        T(["The English company is doing the same thing in India. Follow the road east and you will see."]),
    ]),
    'envoy': witness("Mataram Courtier", 'c18_envoy', 'envoy', 'java', 'agent_met',
        ["The sultans of Mataram once ruled most of Java. In those days the Dutch were our vassals and paid us tribute.",
         "Then our princes fought over the throne. Each time, the Dutch backed one side and took land as their price."],
        ["Every quarrel over the throne cost us more land. We did that to ourselves, a little."],
        'In the 1670s the Dutch began to take sides in the succession wars of Mataram. Each time, the winner paid them in territory.'),
    'soldier': witness("Company Soldier", 'c18_islander', 'soldier', 'java', 'agent_met',
        ["I come from the islands to the east. Most of the Company's soldiers do. Our commanders are Dutch.",
         "It is our order and discipline that win, even more than our guns. Every prince wants us on his side."],
        ["March, drill, march again. The pay is steady, at least."],
        'Dutch armies were made up mainly of troops recruited from the islands of the eastern Indonesian archipelago, led by Dutch commanders.'),
    'clerk': witness("Letter Clerk", 'c18_clerk', 'clerk', 'java', 'agent_met',
        ["A letter home takes months. The answer takes many months more. There is no faster way.",
         "So our commanders do as they see fit. They can take a whole kingdom before the directors hear the army has moved."],
        ["I am still waiting for an answer to a letter from last year."],
        'Before the telegraph, company directors had little control over the men on the spot, who could conquer whole provinces before home officials even knew.'),
    'mapmaker': NPC("Company Mapmaker", 'c18_mapmaker', [
        T(["Every few years I paint more of this island in our colors. I can hardly keep up.",
           "Help me set the story straight. What happened first, and what came after?"],
          ['java>=3', '!java_played'], True, {'mod': 'game:java'}),
        T(["Hear the courtier, the soldier and the clerk first. Then my maps will make sense."], ['agent_met', 'java<3']),
        T(["Neatly done. Go and tell the agent what you worked out."], ['java_played', '!java_won']),
        T(["Batavia sits on the northwest coast. Java has more people than any island around it."]),
    ]),
    'merchant': NPC("Dutch Merchant", 'c18_merchant', [
        T(["We built a little Holland here. Tall houses packed side by side along canals, just like Amsterdam.",
           "It was a mistake. Half my street is sick with fevers, and nobody can say why.",
           "I am moving to a villa outside town. The porter has my three chests. Carry them east to the villa for me?"],
          ['!merchant_met'], True, {'set': ['merchant_met'], 'note': 'At Batavia the Dutch first built tall, close-packed houses on canals. The canals bred insects and microbes that carried malaria, dysentery and typhoid.'}),
        T(["All three chests at the villa. Thank you. A low house, long porches and a big roof to keep off the sun.",
           "Open rooms catch the breeze. I may even live to enjoy it. Here, I found this in the garden."],
          ['chests_done', '!chests_won'], True,
          {'set': ['chests_won'], 'shards': 1, 'note': 'By the late 1600s rich merchants and officials had moved to villas in the suburbs: low, sprawling houses with open spaces, long porches and overhanging roofs.'}),
        T(["Three chests, from the porter here to the villa in the east."], ['merchant_met', '!chests_done']),
        T(["I wear a sarong at home now, like a Javanese noble. Far better than wool in this heat."]),
    ]),
    'porter': NPC("Porter", 'c18_porter', [
        T(["For the villa? Here, take a chest. It is heavier than it looks."], ['merchant_met', '!chests_done', '!carrying'], True, {'mod': 'carry:chest'}),
        T(["One at a time. Take that one east first."], ['merchant_met', '!chests_done', 'carrying']),
        T(["The Dutch work hard in the cool of the morning. Then a long lunch and a nap. Then back to the office until evening."]),
    ]),
    'wife': teller("Merchant's Wife", 'c18_wife', 'wife',
        ["I am Javanese, and my husband is Dutch. Nobody here finds that odd. Nearly all the Europeans who come are men.",
         "He eats our food and has learned to love it. That is one taste the Dutch will never lose."],
        ["Mind the roses. I planted those myself."],
        'Before the mid-1800s most Europeans in Asia were men. Marriages between European traders or officers and Asian women were widely accepted, especially in Java.'),
    'noble': teller("Javanese Noble", 'c18_noble', 'noble',
        ["The Dutch sit at the very top now. But below them, our old ruling families still run things day to day.",
         "At the highest level, each local ruler is paired with an agent of the Dutch."],
        ["They changed who is on top. The rest of our society they have left much as it was."],
        'At first the Dutch and British left local societies much as they found them. Europeans formed a new class on top, and old ruling families kept the day-to-day administration.',
        T(["Do you know the words for these times? Answer me, and I have something for you."], ['noble_met', '!noble_quiz'], True,
          quiz=Q('vocab', ["Good. This was caught in the roof of my hall. Take it."], {'set': ['noble_quiz'], 'shards': 1}, "Not quite. Listen to people a while longer and come back."))),
    'messenger': teller("Royal Messenger", 'c18_messenger', 'messenger',
        ["News from the south! Sultan Mangkubumi tried to put Mataram back in charge of the Dutch. He failed.",
         "The Dutch have ordered the kingdom split up. The whole island answers to them now."],
        ["I have run all the way. Let me catch my breath."],
        "In the 1750s Sultan Mangkubumi tried and failed to restore Mataram's control over the Dutch. The Dutch-dictated division of the kingdom meant they controlled all of Java."),
}

# ==========================================================================
# 2. Plassey, Bengal, 1757: Clive and the nawab (18.1.2)
# ==========================================================================

def plassey():
    m = Map(44, 30, '.')
    m.rect(0, 0, 44, 1, 'Q'); m.rect(0, 29, 44, 1, 'Q'); m.rect(0, 0, 1, 30, 'Q'); m.rect(43, 0, 1, 30, 'Q')
    m.put(0, 13, 'x'); m.put(0, 14, 'x'); m.put(43, 13, 'p'); m.put(43, 14, 'p')
    m.rect(1, 13, 42, 2, ',')
    # trampled ground between the two camps
    m.rect(16, 3, 9, 8, 'd'); m.rect(17, 17, 10, 9, 'd')
    # the Company camp in the west
    m.dots('t', (5, 5), (9, 4), (4, 9), (11, 8))
    m.put(7, 7, 'Z'); m.put(13, 5, 'Z')
    m.deco('c18_cannon', 14, 10, half=1)
    m.deco('c18_cannon', 14, 18, half=1)
    m.deco('c18_bankhouse', 8, 22, half=3, up=2)
    # the nawab's camp in the east
    m.deco('c18_pavilion', 34, 7, half=4, up=3)
    m.rect(31, 8, 7, 3, 'a')
    m.put(29, 9, '"'); m.put(39, 9, '"')
    m.dots('t', (30, 19), (36, 21), (40, 18))
    m.put(33, 18, '"')
    m.deco('c18_cannon', 26, 10, half=1, dx=0)
    m.dots('Q', (21, 6), (24, 21), (19, 24), (27, 4), (3, 17), (41, 24), (27, 27), (13, 26), (2, 26), (41, 4), (20, 19))
    m.dots('B', (17, 4), (23, 9), (25, 18), (18, 22))
    m.who('clive', 8, 11); m.who('sepoy', 12, 16); m.who('spy', 17, 11); m.who('banker', 9, 24)
    m.who('nawab', 34, 9); m.who('general', 37, 12); m.who('french', 28, 11)
    m.put(2, 2, '*'); m.put(41, 2, '*'); m.put(22, 27, '*')
    return m


PLASSEY_PEOPLE = {
    'clive': NPC("Robert Clive", 'c18_clive', [
        T(["Robert Clive, of the British East India Company. I beat the French and their friends in the south, near Madras.",
           "Now the prize is Bengal, rich and crowded. Its nawab, Siraj ud-daula, has nearly 50,000 men. I have fewer than 3,000.",
           "A battle is won before it starts. Walk my camp. Talk to a sepoy, my spy and a banker. Then we plan."],
          ['!clive_met'], True, {'set': ['clive_met'], 'note': "The first British victories over the French and Indian princes came near Madras in the late 1740s. Britain's rise as a land power in Asia hinged on Bengal."}),
        T(["You have seen how it works. Now creep into the nawab's camp tonight and buy his commanders."],
          ['plassey>=3', '!plan_played'], True, {'mod': 'game:plan'}),
        T(["June 23, 1757. His allies changed sides, or stood still on his flanks. My guns did the rest.",
           "Bengal and Bihar are ours to run. Here, a keepsake from the field."],
          ['plan_played', '!plan_won'], True,
          {'set': ['plan_won'], 'shards': 1, 'note': 'At Plassey in 1757 fewer than 3,000 British troops and sepoys beat an army of nearly 50,000. The British soon took over the direct rule of the Bengal-Bihar region.'}),
        T(["A sepoy, my spy and a banker. Hear all three, then come back."], ['clive_met', 'plassey<3']),
        T(["They will call it a victory of the brave few. Between us, it was paid for in advance."]),
    ]),
    'sepoy': witness("Sepoy", 'c18_sepoy', 'sepoy', 'plassey', 'clive_met',
        ["I am a sepoy, an Indian soldier of the Company. British officers, British drill, British uniform.",
         "The French thought of it first. The British copied them. The pay is good, and it comes on time."],
        ["Better weapons and brighter uniforms than most princes can offer. So here I am."],
        'Sepoys were Indian troops recruited by the British, a practice pioneered by the French. Commanded by European officers, they became a mainstay of colonial armies.'),
    'spy': witness("Clive's Spy", 'c18_spy', 'spy', 'plassey', 'clive_met',
        ["For months I have told Clive about every split in the nawab's camp. He pays very well.",
         "The nawab's own best spy works for us too. To be fair, the nawab bribed our main spy first."],
        ["You never saw me. I was never here."],
        "Clive's well-paid Indian spies gave him detailed reports of the divisions in the nawab's ranks. Even the nawab's leading spy was on Clive's payroll."),
    'banker': witness("Hindu Banker", 'c18_banker', 'banker', 'plassey', 'clive_met',
        ["The nawab owes us money, and more than once he has seized our treasure.",
         "So we are paying for Clive's army. His men get their wages. The nawab's men do not."],
        ["A loan to Clive is the best revenge I can afford."],
        "Hindu bankers, angry at the Muslim nawab over unpaid debts and confiscated treasure, gave Clive the money to pay his troops and buy off the nawab's allies."),
    'nawab': teller("Siraj ud-daula", 'c18_nawab', 'nawab',
        ["I am Siraj ud-daula, nawab of Bengal. I am not nervous. Who told you I was nervous?",
         "If these British win, they will not stop at trade. They will take the whole kingdom. I am sure of it."],
        ["My generals are loyal. All of them. Probably."],
        "Siraj ud-daula, the teenage nawab or ruler of Bengal, faced Clive at Plassey. As he had expected, the British victors soon took over his kingdom."),
    'general': teller("The Nawab's General", 'c18_general', 'general',
        ["Loyal? Me? Completely. I command much of this army and I would never dream of holding it back.",
         "...Out of interest, how much did you say Clive was offering?"],
        ["I shall watch the battle very carefully. From over here."],
        "Clive bought off the nawab's chief general and several key allies. On the day, they defected to the British or stayed still on the flanks."),
    'french': teller("French Officer", 'c18_french', 'french',
        ["We French command some of the nawab's troops today. France and Britain take opposite sides in five great wars this century.",
         "In Europe, in the Caribbean, in North America and on these coasts. It is one fight, all around the world."],
        ["If Clive wins here, he beats France as well as Bengal."],
        'The rise of the British Raj owed much to the global rivalry of Britain and France, who fought in Europe, the Caribbean, North America and the Indian Ocean.',
        T(["You look clever. Tell me what led to what, and I will part with a little treasure."], ['french_met', '!french_quiz'], True,
          quiz=Q('cause', ["Correct, I regret to say. Here."], {'set': ['french_quiz'], 'shards': 1}, "No. Think again and come back."))),
}

# ==========================================================================
# 3. Calcutta, the 1830s: reformers and schoolbooks (18.1.3, 18.1.5)
# ==========================================================================

def calcutta():
    m = Map(44, 30, '.')
    m.rect(0, 0, 44, 1, 'C'); m.rect(0, 0, 1, 22, 'C'); m.rect(43, 0, 1, 22, 'C')
    m.put(0, 13, 'x'); m.put(0, 14, 'x'); m.put(43, 13, 'p'); m.put(43, 14, 'p')
    m.rect(1, 1, 42, 12, '_')
    m.rect(1, 13, 42, 2, ',')
    m.deco('c18_govhouse', 22, 6, half=6, up=4)
    m.put(22, 9, 'F')
    m.rect(17, 8, 3, 2, 'g'); m.rect(25, 8, 3, 2, 'g')
    m.deco('c18_school', 7, 7, half=3, up=3)
    m.deco('c18_bungalow', 37, 5, half=3, up=2)
    m.deco('c18_chapel', 36, 11, half=2, up=3)
    m.dots('C', (13, 2), (31, 2), (2, 10), (41, 8))
    m.dots('J', (16, 10), (28, 10))
    # fields being measured, the river bank and the dock
    m.rect(2, 16, 9, 4, 'r')
    m.put(2, 20, 'WWWWWWWWW')
    m.rect(0, 22, 44, 8, '~'); m.rect(1, 22, 17, 1, 'E'); m.rect(22, 22, 21, 1, 'E')
    m.rect(18, 22, 4, 1, ','); m.rect(19, 23, 3, 4, 'v'); m.rect(12, 18, 30, 4, ',')
    m.deco('c18_bookcrate', 25, 20, half=1)
    m.deco('c18_ship_uk', 32, 27, half=4, up=3)
    m.dots('Q', (13, 16), (40, 16), (30, 16), (36, 19), (15, 20))
    m.who('macaulay', 22, 11); m.who('docker', 23, 19); m.who('teacher', 10, 10); m.who('roy', 14, 11)
    m.who('oldclerk', 31, 11); m.who('judge', 30, 6); m.who('missionary', 39, 12); m.who('thinker', 13, 6)
    m.who('resident', 40, 9); m.who('surveyor', 6, 15)
    m.put(2, 2, '*'); m.put(41, 2, '*'); m.put(41, 20, '*')
    return m


CALCUTTA_PEOPLE = {
    'macaulay': NPC("Thomas Macaulay", 'c18_macaulay', [
        T(["Thomas Babington Macaulay. I say one shelf of an English gentleman's library is worth all the writings of Asia.",
           "So the children of India's leading families shall be taught in English. Our books, our manners, our science.",
           "My books are on the dock. Carry three of them to the new school in the west of town."],
          ['!mac_met'], True, {'set': ['mac_met'], 'note': 'In the 1830s Macaulay declared one shelf of an English library worth all the writings of Asia. Reformers pushed English-language education for the children of the Indian elite.'}),
        T(["Three books on the school shelf. A start. In 1835 English schooling won official support.",
           "English is now the language of the law courts too. Here, this was pressed between two pages."],
          ['books_done', '!books_won'], True,
          {'set': ['books_won'], 'shards': 1, 'note': 'In 1835 the British decided to support English education in India, and English became the language of Indian law courts.'}),
        T(["Three books, from the dock in the south to the school in the west."], ['mac_met', '!books_done']),
        T(["We hope to turn out English gentlemen who happen to be Indian. They will teach the rest."]),
    ]),
    'docker': NPC("Dock Porter", 'c18_docker', [
        T(["Mister Macaulay's books? Take one. Do not drop it in the river, he counts them."], ['mac_met', '!books_done', '!carrying'], True, {'mod': 'carry:book'}),
        T(["You have one already. The school is north and west of here."], ['mac_met', '!books_done', 'carrying']),
        T(["Indian ports like this one keep Britain's navy going east of the Cape of Good Hope."]),
    ]),
    'teacher': NPC("Schoolmaster", 'c18_teacher', [
        T(["Ah, the books. Now, class! Who rules here, and who is who? Match each name to what it was."],
          ['books_won', '!reform_played'], True, {'mod': 'game:reform'}),
        T(["Full marks. You may take this from my desk. I confiscated it from the sky."],
          ['reform_played', '!reform_won'], True,
          {'set': ['reform_won'], 'shards': 1, 'note': 'Western-language schools gave the sons of leading families a common language and shared ideas. Within a generation they had created a new middle class in the colonies.'}),
        T(["No lessons without books. Help Mister Macaulay first."], ['!books_won']),
        T(["Be punctual. Exercise. Read. The British say these things a great deal."]),
    ]),
    'roy': teller("Ram Mohan Roy", 'c18_roy', 'roy',
        ["I am Ram Mohan Roy. I have studied the learning of the West, and I work with the British to end sati.",
         "Sati is the burning of a Hindu widow on her husband's funeral pyre. In this decade it is being outlawed."],
        ["A custom is not right just because it is old."],
        'Sati, the ritual burning of Hindu widows on the funeral pyres of their husbands, was outlawed by the British in the 1830s with the support of Indian leaders such as Ram Mohan Roy.',
        T(["Do you know the words of this new age? Show me, and I will share something bright."], ['roy_met', '!roy_quiz'], True,
          quiz=Q('vocab', ["Well said. Take this, with my thanks."], {'set': ['roy_quiz'], 'shards': 1}, "Not yet. Keep learning, then ask me again."))),
    'oldclerk': teller("Old Company Clerk", 'c18_oldclerk', 'oldclerk',
        ["In my grandfather's day, Company men came out for a few years to get rich. At home they were called nabobs.",
         "They cheated the Company and squeezed the peasants and weavers. Then came the Bengal famine of 1770. As many as one in three died."],
        ["English novelists made fun of the nabobs. They had money, but no manners."],
        'Nabobs were Company men who went briefly to India to make fortunes through graft. After the Bengal famine of 1770 Parliament made the Company answer to the British government.'),
    'judge': teller("Company Judge", 'c18_judge', 'judge',
        ["Lord Cornwallis cleaned this Company up in the 1790s. Yes, the same Cornwallis who surrendered at Yorktown.",
         "He tidied the courts and cut the power of local British officials. He did not trust Indians, so he kept them out of high posts."],
        ["Order in my court. And in the street outside it, please."],
        'In the 1790s Lord Charles Cornwallis checked corruption by cleaning up the courts and reducing the power of local British administrators. He also limited the part Indians played in government.'),
    'missionary': teller("Evangelical Missionary", 'c18_missionary', 'missionary',
        ["For years the Company would not let us preach here at all. It was afraid of offending Hindus and Muslims.",
         "We Evangelicals led the fight against the slave trade. Now we want reform in India as well."],
        ["Schools first, I say. Everything else follows schools."],
        'For fear of offending Hindus and Muslims, the British kept Christian missionaries out of their Indian territories until the second decade of the 1800s.'),
    'thinker': teller("Utilitarian Thinker", 'c18_thinker', 'thinker',
        ["I follow Jeremy Bentham and James Mill. We hold that every society should be run by the same sound principles.",
         "We also think British ways are the most advanced. So we want British schools, laws and machines here. Modest, we are not."],
        ["Railways! Telegraph lines! I can hardly wait."],
        'Utilitarian thinkers such as Jeremy Bentham and James Mill believed British society was more advanced and pushed for British institutions, education and technology in India.'),
    'resident': teller("Company Resident", 'c18_resident', 'resident',
        ["From Madras, Bombay and Calcutta we rule three Presidencies directly. They hold most of our own territory.",
         "Elsewhere, Indian princes keep their thrones in the Princely States. Men like me sit at their courts and keep an eye on them."],
        ["A prince may do as he likes. As long as it is what we like."],
        'Madras, Bombay and Calcutta were the capitals of the three Presidencies the British ruled directly. In the Princely States, allied rulers kept their thrones under the eye of British agents.',
        T(["Where does each thing belong? Tell me, and I will find you a reward."], ['resident_met', '!resident_quiz'], True,
          quiz=Q('region', ["Quite right. This was in the diplomatic bag."], {'set': ['resident_quiz'], 'shards': 1}, "Wrong, I am afraid. Look around and try again."))),
    'surveyor': teller("Land Surveyor", 'c18_surveyor', 'surveyor',
        ["We are measuring every field in India and writing it in a register. Even the forests are set aside for what we call scientific management.",
         "More and more, what grows here is sold on a world market that Europe runs."],
        ["Hold the end of this chain, would you? No? Fair enough."],
        "The British measured and registered India's crop lands, set aside its forests for management, and drew its people into the European-dominated global market economy."),
}

# ==========================================================================
# 4. Delhi, 1857: the Great Rebellion (18.1.6)
# ==========================================================================

def delhi():
    m = Map(44, 30, '.')
    m.rect(0, 0, 44, 1, 'R'); m.rect(0, 29, 44, 1, 'R'); m.rect(0, 0, 1, 30, 'R'); m.rect(43, 0, 1, 30, 'R')
    m.put(0, 13, 'x'); m.put(0, 14, 'x'); m.put(43, 13, 'p'); m.put(43, 14, 'p')
    m.rect(1, 1, 42, 11, 's')
    m.rect(1, 13, 42, 2, ',')
    m.deco('c18_redfort', 22, 6, half=6, up=4)
    m.dots('N', (32, 9), (36, 9), (40, 9))
    for x in (3, 14, 30, 41): m.deco('c18_telegraph', x, 11)
    # the cantonment in the southwest
    m.rect(2, 17, 18, 11, 'd')
    m.deco('c18_barracks', 9, 21, half=4, up=2)
    m.dots('t', (4, 25), (15, 25))
    m.put(18, 19, 'Z')
    m.deco('c18_riflecrates', 16, 22, half=1)
    m.deco('c18_cannon', 22, 25, half=1)
    # the emperor's garden in the southeast
    m.rect(29, 17, 12, 10, 'm')
    m.rect(33, 21, 4, 3, 'l')
    m.dots('C', (29, 17), (40, 17), (29, 26), (40, 26))
    m.dots('J', (31, 22), (38, 22))
    m.dots('Q', (25, 17), (26, 26), (2, 3), (41, 3), (11, 3), (33, 3))
    m.who('subedar', 10, 23); m.who('prince', 34, 6); m.who('weaver', 37, 11); m.who('sikh', 22, 16)
    m.who('officer', 25, 9); m.who('scribe', 19, 9); m.who('emperor', 35, 19); m.who('youngclerk', 7, 9)
    m.put(2, 2, '*'); m.put(41, 2, '*'); m.put(41, 27, '*')
    return m


DELHI_PEOPLE = {
    'subedar': NPC("Rebel Sepoy", 'c18_subedar', [
        T(["The new Enfield rifles came with greased cartridges. The grease is cow fat and pig fat.",
           "Cow fat pollutes a high-caste Hindu. Pig fat is hateful to a Muslim. We believe it was done on purpose. The officers deny it.",
           "Men who refused the rifles were stripped of their uniforms and jailed. So in May we rose. Ask around. See what is happening."],
          ['!sub_met'], True, {'set': ['sub_met'], 'note': 'The sepoy mutinies of May 1857 were set off by new Enfield rifles whose greased cartridges held both cow and pig fat, offensive to Hindus and Muslims alike.'}),
        T(["You have heard them. The court scribe is writing it all down. See if you can tell what is true."],
          ['rising>=3', '!rising_played'], True),
        T(["We hold Delhi today. I do not know what we will hold next year."], ['rising_played']),
        T(["A prince, a weaver and a Sikh soldier. Hear what each one says."]),
    ]),
    'prince': witness("Angry Prince", 'c18_prince', 'prince', 'rising', 'sub_met',
        ["The British put an advisor in my court and took my power away. Now their own sepoys have turned on them.",
         "So I have thrown my advisor out and taken my lands back by force. It felt wonderful."],
        ["My domain is mine again. For now."],
        'When the sepoys rebelled, disgruntled princes turned against their British advisors and forcibly took back control of their former domains.'),
    'weaver': witness("Out-of-Work Weaver", 'c18_weaver', 'weaver', 'rising', 'sub_met',
        ["I worked with my hands until the British changes took my living. In some places peasants and workers are rioting.",
         "This is not one rising with one plan. It is many of them, all over the north. Nobody is in charge of it all."],
        ["I would rather have my loom back than a riot."],
        'The rising of 1857 was neither confined to the army nor a single nationalist war. Peasants and workers rioted too, and the separate rebellions were hardly coordinated.'),
    'sikh': witness("Sikh Soldier", 'c18_sikh', 'sikh', 'rising', 'sub_met',
        ["My regiment comes from the Panjab. We Sikhs will not join this rebellion.",
         "With us, and fresh troops from Britain and the rest of the empire, the British will strike back from two sides."],
        ["The British like to recruit us Sikhs, and the Marattas, and Gurkhas from Nepal. They call us martial peoples."],
        'Reinforcements from Britain and the empire, and above all the refusal of crack Sikh regiments in the Panjab to join, let the British crush the rebellion.'),
    'scribe': NPC("Court Scribe", 'c18_scribe', [
        T(["I write down what I see, and I see a great many rumors. Help me sort truth from nonsense.",
           "I will show you four things at a time. Three fit. Point to the one that does not."],
          ['rising>=3', '!rising_played'], True, {'mod': 'game:rising'}),
        T(["A clear head in a confused year. Take this. It landed on my inkpot."],
          ['rising_played', '!rising_won'], True,
          {'set': ['rising_won'], 'shards': 1, 'note': "Within weeks of May 1857 rebel forces had captured Delhi, the Mughal capital, with its blind emperor, and bases and towns across north India."}),
        T(["Talk to the rebel sepoy at the cantonment first. He started all this."], ['!sub_met']),
        T(["Hear the prince, the weaver and the Sikh soldier. Then come and test yourself."], ['sub_met', 'rising<3']),
        T(["The British will name this a mutiny. Others will name it a war for independence. I am not sure either name fits."]),
    ]),
    'officer': teller("British Officer", 'c18_officer', 'officer',
        ["For some weeks this summer we feared British rule in India would fall apart altogether.",
         "By now our Indian soldiers outnumber our British ones nearly five to one. You can see why we worried."],
        ["We are waiting for reinforcements. Loudly."],
        'By the mid-1800s Indian soldiers in British pay outnumbered British officers and men in India by almost five to one. For several weeks in 1857 the regime seemed about to collapse.',
        T(["How good is your sense of time? Tell me which came first, and I will make it worth your while."], ['officer_met', '!officer_quiz'], True,
          quiz=Q('timeline', ["Correct. Carry on. And carry this."], {'set': ['officer_quiz'], 'shards': 1}, "Wrong order. Come back when you are sure."))),
    'emperor': teller("The Mughal Emperor", 'c18_emperor', 'emperor',
        ["I am the Mughal emperor. I am old, and I am blind. The rebels have taken my capital, and me along with it.",
         "Once my family ruled a great empire. It has been breaking down for a very long time."],
        ["I can hear the fountain, at least."],
        'As the Mughal Empire broke down in the late 1700s, regional princes fought over its ruins, and the British advanced inland by taking sides in their wars.'),
    'youngclerk': teller("Young Clerk", 'c18_youngclerk', 'youngclerk',
        ["I learned English in a Western-style school. I do the same work as a European, for much lower pay.",
         "But from one end of India to the other, people like me now share a language. That may matter one day."],
        ["Too modern for my grandfather, too Indian for my employer. It is an odd place to stand."],
        'Western-educated Asians and Africans earned far less than Europeans for the same work and were kept apart socially. In time this new middle class challenged colonial rule.'),
}

# ==========================================================================
# 5. Natal, South Africa, 1879: after Isandlwana (opener, 18.2, 18.3.5)
# ==========================================================================

def natal():
    m = Map(44, 30, 'd')
    m.rect(0, 0, 44, 1, 'M'); m.rect(0, 29, 44, 1, 'K'); m.rect(0, 0, 1, 30, 'K'); m.rect(43, 0, 1, 30, 'K')
    m.put(0, 13, 'x'); m.put(0, 14, 'x'); m.put(43, 13, 'p'); m.put(43, 14, 'p')
    m.rect(1, 13, 42, 2, ',')
    m.rect(2, 2, 19, 10, '.'); m.rect(24, 16, 18, 12, '.'); m.rect(3, 17, 12, 4, '.')
    # a Zulu homestead in the northwest
    m.deco('c18_hut', 6, 5, half=1, up=1)
    m.deco('c18_hut', 11, 4, half=1, up=1)
    m.deco('c18_hut', 8, 9, half=1, up=1)
    m.deco('c18_shields', 4, 10, half=1)
    m.deco('c18_cattle', 16, 5, half=1)
    m.deco('c18_cattle', 18, 9, half=1)
    # the farm at Rorke's Drift in the northeast
    m.deco('c18_farmhouse', 35, 6, half=3, up=2)
    m.put(31, 8, 'WWWW'); m.put(36, 8, 'WWWW')
    m.put(40, 5, 'Z')
    m.deco('c18_telegraph', 27, 11); m.deco('c18_telegraph', 40, 11)
    # Boer wagons and a British camp in the south
    m.deco('c18_wagon', 10, 21, half=2, up=1)
    m.deco('c18_wagon', 16, 25, half=2, up=1)
    m.deco('c18_cannon', 31, 21, half=1)
    m.dots('t', (35, 20), (39, 23), (33, 25))
    m.dots('K', (22, 4), (25, 8), (21, 19), (5, 26), (28, 26), (41, 17), (23, 10), (2, 16))
    m.dots('o', (14, 11), (29, 3), (20, 27), (37, 16), (4, 22))
    m.who('induna', 12, 11); m.who('elder', 13, 7); m.who('herder', 20, 7); m.who('redcoat', 35, 10)
    m.who('engineer', 29, 19); m.who('trader', 38, 12); m.who('boer', 13, 22); m.who('khoi', 7, 23)
    m.who('prospector', 22, 17)
    m.put(2, 2, '*'); m.put(41, 2, '*'); m.put(41, 27, '*')
    return m


NATAL_PEOPLE = {
    'induna': NPC("Zulu Commander", 'c18_induna', [
        T(["On January 22 our impis struck the British camp at Isandlwana from every side. Their commander had split his army.",
           "More than 20,000 of us, with cattle-hide shields and assegais, our short stabbing spears. In a couple of hours it was over.",
           "But we lost far more men than they did. Go and hear how the others tell it. A soldier, a Boer and an engineer."],
          ['!zulu_met'], True, {'set': ['zulu_met'], 'note': 'On January 22, 1879, more than 20,000 Zulu soldiers overran a British camp at Isandlwana, killing 950 European troops and nearly 850 African irregulars.'}),
        T(["Our elder keeps the memory of this land. Sit with him over his map and show how you would hold our border."],
          ['natal>=3', '!veld_played'], True),
        T(["You know who is who in this country now. That is more than the British commander did.",
           "Take this. It shines like a spear in the morning."],
          ['veld_played', '!veld_won'], True,
          {'set': ['veld_won'], 'shards': 1, 'note': 'Isandlwana showed that well-organized resistance could beat Europeans, but it was a short-lived exception. Zulu losses were two to three times those of the British side.'}),
        T(["The British soldier, the Boer farmer and the army engineer. Hear all three."], ['zulu_met', 'natal<3']),
        T(["Shaka built this kingdom in the early 1800s. No African rival could stand against it."]),
    ]),
    'elder': NPC("Zulu Elder", 'c18_elder', [
        T(["Zulu, Boer and British. Three peoples want this land. Do you know which is which?",
           "Here is our land on a map. Red pushes from the coast, the wagons from inland. Show me how you would hold them back."],
          ['natal>=3', '!veld_played'], True, {'mod': 'game:veld'}),
        T(["Well held. Go and tell the commander."], ['veld_played', '!veld_won']),
        T(["First the commander, then the three strangers. After that, come and sit at my map."], ['!veld_played']),
        T(["Our impis are like the divisions of their armies. Drilled, and well led."]),
    ]),
    'redcoat': witness("British Soldier", 'c18_redcoat', 'redcoat', 'natal', 'zulu_met',
        ["I was at Rorke's Drift. A few farm buildings, and just over a hundred of us, many already wounded.",
         "Some 3,000 Zulus came the same day. We held. Now more troops are arriving from all over the empire to march on Ulundi."],
        ["Ulundi is the Zulu capital. They say we will be there within months."],
        "Hours after Isandlwana, about 3,000 Zulu warriors were cut down attacking Rorke's Drift, held by just over a hundred British soldiers. Within months a larger force advanced on Ulundi."),
    'boer': witness("Boer Farmer", 'c18_boer', 'boer', 'natal', 'zulu_met',
        ["We Boers come from the Dutch settlers at the Cape. The word means farmers. Then the British took over and would not leave us be.",
         "So we left. The Great Trek, in ox wagons, east over the Great Fish River and across the mountains to the veld.",
         "In the 1850s we founded two republics of our own, the Orange Free State and the Transvaal."],
        ["The veld is rolling grass as far as you can see. Good for cattle. Everybody thinks so, which is the trouble."],
        'In the decades of the Great Trek tens of thousands of Boers left the Cape in ox wagons. In the early 1850s they set up the Orange Free State and the Transvaal.'),
    'engineer': witness("Army Engineer", 'c18_engineer', 'engineer', 'natal', 'zulu_met',
        ["Steamships, railways, telegraphs. Orders from Europe reach the tropics quickly now, and so do supplies.",
         "Breech-loading rifles fire faster and straighter than the old muskets. Light field guns make a massed charge suicide."],
        ["Since the Suez Canal opened in 1869, steam has pushed sail aside. Iron hulls have replaced wooden ones."],
        'Industry made colonial wars lopsided: breech-loading rifles, mobile artillery, railways and steamships. By the 1880s the machine gun had become an effective weapon as well.'),
    'herder': teller("Xhosa Herder", 'c18_herder', 'herder',
        ["The Zulu and my own people, the Xhosa, are Bantu peoples. We have built strong, well-organized states here.",
         "The Boers want the land where we graze our herds and grow our food. We have clashed with them again and again."],
        ["Count the cattle if you like. I already have. Twice."],
        'On the veld the trekking Boers collided with populous, well-organized states of Bantu peoples such as the Zulus and the Xhosa, who resisted the seizure of their lands.'),
    'khoi': teller("Khoikhoi Wagon Hand", 'c18_khoi', 'khoi',
        ["The Boers made slaves of my people, the Khoikhoi, and of the San, on their big farms.",
         "British missionaries came, set on ending slavery. That is one reason so many Boers packed their wagons."],
        ["I mind the oxen. The oxen do not mind me."],
        'Boer farmers enslaved the Khoikhoi and San. Missionaries who arrived under British protection were committed to ending slavery, which helped drive the Boers to leave the Cape Colony.'),
    'prospector': teller("Diamond Prospector", 'c18_prospector', 'prospector',
        ["Diamonds! Found in the Orange Free State in 1867. Men like Cecil Rhodes have rushed in, and so have I.",
         "The Boers kept us British out of their business for years. They are not happy to see us now."],
        ["If you find a shiny stone, it is mine. I saw it first."],
        'After diamonds were found in the Orange Free State in 1867, British entrepreneurs such as Cecil Rhodes and prospectors moved in, and tension with the Boers grew again.',
        T(["Tell me where things belong in this wide world, and I will give you something that sparkles."], ['prospector_met', '!prospector_quiz'], True,
          quiz=Q('region', ["Right. Here. It is not a diamond, sadly."], {'set': ['prospector_quiz'], 'shards': 1}, "No. Have another think."))),
    'trader': teller("Cape Merchant", 'c18_trader', 'trader',
        ["Belgium, France, Germany and the United States all have factories now. Each one wants colonies for raw materials and for markets.",
         "Some say colonies are a safety valve too. Somewhere for the jobless to go when business slumps."],
        ["More people can vote now, and they all read the papers. A new colony is something to cheer about over breakfast."],
        "By the late 1800s Belgium, France, Germany and the United States were challenging Britain's industrial lead. Colonies were wanted for raw materials, markets and national pride."),
}

# ==========================================================================
# 6. Honolulu, Hawaii, 1893: sugar and a kingdom (18.3, 18.3.6)
# ==========================================================================

def honolulu():
    m = Map(44, 30, '.')
    m.rect(0, 0, 44, 1, 'M'); m.rect(0, 0, 1, 23, 'Q'); m.rect(43, 0, 1, 23, 'Q')
    m.put(0, 13, 'x'); m.put(0, 14, 'x')
    m.rect(1, 13, 42, 2, ','); m.rect(21, 8, 3, 5, ',')
    m.deco('c18_palace', 22, 7, half=5, up=4)
    m.deco('c18_mission', 7, 7, half=3, up=3)
    m.rect(15, 8, 5, 3, 'g'); m.rect(25, 8, 4, 3, 'g')
    # cane fields and the sugar mill
    m.rect(31, 2, 11, 9, ',')
    for x, y in ((33, 4), (38, 4), (33, 9), (38, 9)): m.deco('c18_canefield', x, y, half=1, up=1)
    m.deco('c18_mill', 36, 19, half=3, up=3)
    # the beach, a pier and the harbor
    m.rect(1, 20, 42, 3, ':')
    m.rect(0, 23, 44, 7, '~')
    m.rect(13, 23, 3, 4, 'v')
    m.deco('c18_steamship', 25, 28, half=4, up=3)
    m.dots('Q', (13, 3), (30, 4), (3, 10), (12, 17), (28, 17), (41, 16), (20, 18), (7, 21), (31, 21))
    m.dots('J', (16, 11), (28, 11))
    m.who('planter', 30, 12); m.who('worker', 36, 6); m.who('courtlady', 26, 9); m.who('hawelder', 15, 11)
    m.who('preacher', 9, 9); m.who('mteacher', 5, 10); m.who('maori', 10, 18); m.who('navy', 20, 21)
    m.who('sailor', 17, 21); m.who('whaler', 26, 19)
    m.put(4, 18, 'G')
    m.put(2, 2, '*'); m.put(41, 12, '*'); m.put(41, 21, '*')
    return m


HONOLULU_PEOPLE = {
    'planter': NPC("American Planter", 'c18_planter', [
        T(["Sugar. That is what these islands are for now. We settlers tried all sorts of crops, and sugar won.",
           "Too few Hawaiians are left to work the estates, so workers are brought from China and Japan.",
           "Do me a favor. Carry three bundles of cane from my field to the mill by the shore. Then I will tell you a secret."],
          ['!planter_met'], True, {'set': ['planter_met'], 'note': 'Western settlers in Hawaii tried many commercial crops and soon concentrated on sugar. As the Hawaiian population fell, Asian workers were brought in to staff the estates.'}),
        T(["Good. Here is the secret. We planters want Hawaii under the United States outright. It would be better for our sugar.",
           "Our annexation committee has asked the Navy to post troops around Honolulu. To protect American lives and property, naturally."],
          ['cane_done', '!cane_won'], True,
          {'set': ['cane_won'], 'shards': 1, 'note': 'In 1893 an annexation committee of planters persuaded American naval officers to post troops around Honolulu. The Hawaiian ruler was deposed.'}),
        T(["Three bundles of cane, from the field up north to the mill down south."], ['planter_met', '!cane_done']),
        T(["The mission teacher by the church knows about colonies of every kind. Go and learn something."], ['cane_won', '!kinds_won']),
        T(["First we got treaties for our sugar. Next, the flag."]),
    ]),
    'worker': NPC("Japanese Field Worker", 'c18_worker', [
        T(["Cane for the mill? Take a bundle. Mind the leaves, they cut."], ['planter_met', '!cane_done', '!carrying'], True, {'mod': 'carry:cane'}),
        T(["Your arms are full. The mill is south, by the beach."], ['planter_met', '!cane_done', 'carrying']),
        T(["The first Chinese contract workers came here before 1800. After 1868 many of us came from Japan."]),
    ]),
    'mteacher': NPC("Mission Teacher", 'c18_mteacher', [
        T(["Class, the empires hold two kinds of colony. In one, a few Europeans rule many local people.",
           "In the other, Europeans arrive in great numbers and stay for good. Take the steamer and land each party in the right kind of colony."],
          ['cane_won', '!kinds_played'], True, {'mod': 'game:kinds'}),
        T(["Top of the class. I keep this for my best pupil."],
          ['kinds_played', '!kinds_won'], True,
          {'set': ['kinds_won'], 'shards': 1, 'note': 'Tropical dependencies were ruled by small European minorities. Settlement colonies drew many migrants. In places like Hawaii, South Africa and Algeria settlers and local peoples clashed over land.'}),
        T(["Our school is busy just now. Go and see the planter on the road first."], ['!cane_won']),
        T(["By 1831 the mission schools here had 50,000 pupils. Before us, Hawaiian was not a written language."]),
    ]),
    'courtlady': teller("Hawaiian Court Lady", 'c18_courtlady', 'courtlady',
        ["Kamehameha joined these islands into one kingdom between 1794 and 1810. He had British weapons and British advisors.",
         "Two strong queens, Keopuolani and Liliuokalani, pressed for change. They insisted the old taboos that held women down be dropped."],
        ["Our last monarchs write songs people will sing for years. They also spend rather a lot."],
        'After the visits of Captain Cook, Kamehameha used Western weapons and advisors to win a united Hawaiian kingdom between 1794 and 1810.'),
    'hawelder': teller("Hawaiian Elder", 'c18_hawelder', 'hawelder',
        ["Before the foreign ships there were about half a million of us. By 1850, only about 80,000.",
         "Their sicknesses did that. We had lived apart from the world so long that our bodies had no defense."],
        ["We are still here. Remember that part too."],
        'Diseases brought by Westerners cut the Hawaiian population from about half a million to about 80,000 by 1850. Pacific peoples had long lived in isolation and had no immunities.',
        T(["Do you know why things happened the way they did? Answer me and I will give you a piece of the sky."], ['hawelder_met', '!hawelder_quiz'], True,
          quiz=Q('cause', ["Yes. You listen well. Here."], {'set': ['hawelder_quiz'], 'shards': 1}, "No. Walk, listen, and come back."))),
    'preacher': teller("New England Missionary", 'c18_preacher', 'preacher',
        ["We Protestants came from New England in 1819. A great many Hawaiians have become Christian.",
         "We also asked the women to cover up. The muumuu began as an American nightgown with the sleeves cut off."],
        ["Some mission families lease or own a good deal of land now. They came to help, and helped themselves a little."],
        'Missionaries from New England arrived in Hawaii in 1819, won many converts and set up schools. Many mission families later turned to leasing or buying land.'),
    'maori': teller("Maori Traveler", 'c18_maori', 'maori',
        ["I am Maori, from New Zealand. Timber traders and whalers came in the 1790s, with guns and sickness. By the 1840s we were far fewer.",
         "In the 1850s British farmers took the best land on the north island. We fought, and were pushed back.",
         "Then we learned their laws and their politics and used them to defend the land we had left. We are still here."],
        ["Our prophets promised charms against the settlers. The charms failed. The law courts worked better."],
        'The Maori fell from perhaps 130,000 to 80,000 or 90,000 by the 1840s. After losing land to British settlers from the 1850s, they used European laws and politics to defend what remained.'),
    'navy': teller("U.S. Naval Officer", 'c18_navy', 'navy',
        ["By 1887 the United States held naval rights at Pearl Harbor. A fine anchorage.",
         "Steam has replaced sail and iron hulls have replaced wood. Our big guns can hit a ship miles away."],
        ["Coal, steam and iron. That is a navy now."],
        'Powerful planters pressed for treaties with the United States to promote sugar exports, and by 1887 the American government claimed naval rights at Pearl Harbor.'),
    'sailor': teller("Well-Traveled Sailor", 'c18_sailor', 'sailor',
        ["I have been to the Congo. Since 1885 that whole land has been the Belgian king's own property.",
         "Villagers who miss their quota are flogged or killed. Women and children are held hostage until the men deliver. I do not sleep well."],
        ["People in many countries are campaigning against what is done in the Congo. Good."],
        "In the Belgian Congo, King Leopold II's personal fiefdom after 1885, villagers were flogged or killed for missing quotas. An international campaign forced Belgium to take over the colony in 1906."),
    'whaler': teller("Old Whaler", 'c18_whaler', 'whaler',
        ["Whalers like me made these harbor towns loud. I will not pretend otherwise.",
         "The Hawaiians call foreign settlers haoles. I have been called worse."],
        ["Captain Cook came here from 1777 to 1779. That was the start of all of us."],
        'Whalers helped create rowdy seaport towns in Hawaii. Western settlers from various countries were called haoles by the Hawaiians.'),
}

# ==========================================================================
# Areas
# ==========================================================================

def wind(m, base, amp, phase):
    """Bend the straight road into a winding one. Both are walkable, so only the look changes."""
    road = [(x, y) for y in (13, 14) for x in range(1, m.w - 1) if m.g[y][x] == ',']
    for x, y in road:
        m.g[y][x] = base
    for x in range(1, m.w - 1):
        ease = max(0.0, min(1.0, (x - 3) / 6.0, (m.w - 4 - x) / 6.0))
        off = round(amp * ease * math.sin(x / 5.0 + phase))
        for y in (13 + off, 14 + off):
            if m.g[y][x] in '.,_sd:':
                m.g[y][x] = ','


def stream(m, col, amp, phase, taken, y0, y1):
    """A stream down the map, two tiles wide, with an iron footbridge where the road and the fords are."""
    for y in range(y0, y1):
        x = col + round(amp * math.sin(y / 4.0 + phase))
        ford = any(m.g[y][x + i] == ',' for i in (-1, 0, 1, 2)) or y % 9 == 4
        for i in (0, 1):
            near = {(x + i + a, y + b) for a in (-1, 0, 1) for b in (-1, 0, 1)}
            if m.g[y][x + i] in '.d,' and not near & taken:
                m.g[y][x + i] = '=' if ford else '~'


SHAPES = {
    # road bend, then streams
    'Plassey': (('.', 2.6, 0.4), [(22, 2.0, 1.0, 1, 29)]),
    'Natal': (('d', 2.4, 2.2), [(23, 2.5, 3.5, 2, 29)]),
    'Honolulu': (('.', 2.0, 4.0), [(28, 1.5, 0.0, 1, 23)]),
    'Batavia': (('.', 1.4, 3.0), []),
    'Calcutta': (('.', 1.4, 1.5), []),
    'Delhi': (('.', 2.0, 5.0), []),
}


def reshape(m, name):
    road, streams = SHAPES[name]
    wind(m, *road)
    taken = set(m.at.values())
    for col, amp, phase, y0, y1 in streams:
        stream(m, col, amp, phase, taken, y0, y1)


def area(m, people, **a):
    reshape(m, a['name'].split(',')[0])
    c18 = dict(a.pop('c18', {}))
    c18['decor'] = m.decor
    c18['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c18['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c18'] = c18
    return a


AREAS = {
    'batavia': area(batavia(), BATAVIA_PEOPLE,
        name='Batavia, Java, 1750s', sub='Dutch headquarters in Asia', ambient='leaves', birds={'sprite': 'gull', 'n': 3},
        scrolls=[
            "In the 1600s and 1700s the Dutch and English East India companies held monopolies on trade between their countries and the East.",
            "After settling at Batavia in 1619, the Dutch first worked to control the spices grown on the smaller islands to the east.",
            "Java became the core of a Dutch empire in Asia that lasted 200 years. It is the most populous island of what is now Indonesia."],
        exits={
            'p': {'to': 'plassey', 'at': 'x', 'if': ['java_won'], 'locked': 'The Company agent wants to hear what you learned first.',
                  'travel': "West across the sea, to where the English company is at work...\n\nThe rift carries you to Bengal, in India. June 1757."}},
        c18={'stations': [{'at': [36, 9], 'name': 'The villa', 'id': 'villa'}]}),
    'plassey': area(plassey(), PLASSEY_PEOPLE,
        name='Plassey, Bengal, 1757', sub='Two camps before a battle', ambient='dust', birds={'sprite': 'pigeon', 'n': 3},
        scrolls=[
            "Of the five great wars Britain and France fought in the 1700s, Britain lost only the American Revolutionary War of 1775 to 1783.",
            "Indian princes saw the British as allies to use against their rivals. As in Java, the European pawns became rivals and then masters.",
            "Plassey is often pictured as a few brave Europeans beating a horde. In truth it was over before it began."],
        exits={
            'x': {'to': 'batavia', 'at': 'p', 'travel': 'Back to Java...\n\nBatavia, the 1750s.'},
            'p': {'to': 'calcutta', 'at': 'x', 'if': ['plan_won'], 'locked': 'Clive has not finished with you yet.',
                  'travel': "Onward through Bengal, and on through the years...\n\nCalcutta, the 1830s. The Company now rules much of India."}},
        c18={}),
    'calcutta': area(calcutta(), CALCUTTA_PEOPLE,
        name='Calcutta, 1830s', sub='Capital of a British Presidency', ambient='petals', birds={'sprite': 'pigeon', 'n': 3},
        scrolls=[
            "With no sense yet of an Indian nation, Muslim and Hindu rulers could not unite. Their old grudges ran deeper than the new threat.",
            "India became the pivot of Britain's empire. In the mid-1800s Indian soldiers were sent against the Chinese and Afghans and to conquer Burma and Malaya.",
            "When brahmans called widow burning their custom, the official Charles Napier replied that his nation's custom was to hang men who burned women alive."],
        exits={
            'x': {'to': 'plassey', 'at': 'p', 'travel': 'Back through the years...\n\nPlassey, 1757.'},
            'p': {'to': 'delhi', 'at': 'x', 'if': ['reform_won'], 'locked': 'The schoolmaster is still waiting for you.',
                  'travel': "Inland, to the heartlands of north India...\n\nDelhi, the old Mughal capital. Summer 1857."}},
        c18={'stations': [{'at': [7, 9], 'name': 'The school', 'id': 'school'}]}),
    'delhi': area(delhi(), DELHI_PEOPLE,
        name='Delhi, 1857', sub='The Great Rebellion', ambient='dust', birds={'sprite': 'pigeon', 'n': 2},
        scrolls=[
            "By the end of 1857 the risings were crushed, often brutally. British women and children were killed at Cawnpore, and sepoy leaders were blown from cannon.",
            "After the rebellion the British cut back their efforts to reshape Indian society. In 1858 Parliament took control of India from the East India Company.",
            "In 1885 a reform-minded nationalist movement, the Indian National Congress, was formed. Its largely nonviolent approach later became central to independence."],
        exits={
            'x': {'to': 'calcutta', 'at': 'p', 'travel': 'Back to Bengal...\n\nCalcutta, the 1830s.'},
            'p': {'to': 'natal', 'at': 'x', 'if': ['rising_won'], 'locked': 'The court scribe wants your help first.',
                  'travel': "Across the Indian Ocean, as the powers race for colonies...\n\nNatal, South Africa. 1879."}},
        c18={}),
    'natal': area(natal(), NATAL_PEOPLE,
        name='Natal, South Africa, 1879', sub='After the battle of Isandlwana', ambient='dust', birds={'sprite': 'pigeon', 'n': 2},
        scrolls=[
            "By late August 1879 the Zulu ruler Cetshwayo had surrendered and been shipped into exile at Cape Town. The Zulu kingdom fell under British control.",
            "Gold was found in the Transvaal in 1885. The Anglo-Boer War of 1899 to 1902 ended in a British victory, won at a very high cost.",
            "From the 1870s the industrial powers raced for colonies. Almost all of Africa south of the Sahara was divided up. Only Ethiopia stayed independent."],
        exits={
            'x': {'to': 'delhi', 'at': 'p', 'travel': 'Back across the ocean...\n\nDelhi, 1857.'},
            'p': {'to': 'honolulu', 'at': 'x', 'if': ['veld_won'], 'locked': 'The Zulu commander is waiting to hear from you.',
                  'travel': "East, far out into the Pacific...\n\nHonolulu, in the kingdom of Hawaii. 1893."}},
        c18={}),
    'honolulu': area(honolulu(), HONOLULU_PEOPLE,
        name='Honolulu, Hawaii, 1893', sub='Sugar, ships and a kingdom', ambient='petals', birds={'sprite': 'gull', 'n': 3},
        scrolls=[
            "In 1898 the United States Congress formally took over Hawaii. Western cultural and economic influence had been growing there for a century.",
            "Captain James Cook's voyages of 1777 to 1779 opened Hawaii to the West. He was welcomed with enthusiasm, but after later misunderstandings he was killed there.",
            "In the decades before 1914 mines, plantations and trade networks tied the colonies to industrial Europe. It was an early phase of globalization, and Europe ran it."],
        exits={
            'x': {'to': 'natal', 'at': 'p', 'travel': 'Back west across two oceans...\n\nNatal, 1879.'}},
        c18={'stations': [{'at': [36, 21], 'name': 'The sugar mill', 'id': 'mill'}]}),
}

QUESTS = [
    {'id': 'java', 'title': 'An Island by Accident', 'steps': [
        {'text': 'Meet the Company agent', 'done': 'agent_met'},
        {'text': 'Hear the courtier, soldier and clerk', 'done': 'java>=3'},
        {'text': "Order the mapmaker's story", 'done': 'java_played'},
        {'text': 'Report to the agent', 'done': 'java_won'}]},
    {'id': 'villa', 'title': 'Out of Little Holland', 'start': 'agent_met', 'steps': [
        {'text': 'Meet the Dutch merchant', 'done': 'merchant_met'},
        {'text': 'Carry 3 chests to the villa', 'done': 'chests_done'},
        {'text': 'Tell the merchant', 'done': 'chests_won'}]},
    {'id': 'plassey', 'title': 'Won Before It Began', 'start': 'java_won', 'steps': [
        {'text': 'Go east and meet Robert Clive', 'done': 'clive_met'},
        {'text': 'Hear the sepoy, spy and banker', 'done': 'plassey>=3'},
        {'text': 'Plan the battle with Clive', 'done': 'plan_played'},
        {'text': 'Hear how it ended', 'done': 'plan_won'}]},
    {'id': 'school', 'title': 'English Lessons', 'start': 'plan_won', 'steps': [
        {'text': 'Go east and meet Macaulay', 'done': 'mac_met'},
        {'text': 'Carry 3 books to the school', 'done': 'books_done'},
        {'text': 'Tell Macaulay', 'done': 'books_won'},
        {'text': "Pass the schoolmaster's lesson", 'done': 'reform_played'},
        {'text': 'Collect your prize', 'done': 'reform_won'}]},
    {'id': 'rising', 'title': 'The Great Rebellion', 'start': 'reform_won', 'steps': [
        {'text': 'Go east and meet the rebel sepoy', 'done': 'sub_met'},
        {'text': 'Hear the prince, weaver and Sikh', 'done': 'rising>=3'},
        {'text': 'Help the court scribe', 'done': 'rising_played'},
        {'text': 'Talk to the scribe again', 'done': 'rising_won'}]},
    {'id': 'veld', 'title': 'Three Peoples, One Land', 'start': 'rising_won', 'steps': [
        {'text': 'Go east and meet the Zulu commander', 'done': 'zulu_met'},
        {'text': 'Hear the soldier, Boer and engineer', 'done': 'natal>=3'},
        {'text': 'Hold the border on the elder\'s map', 'done': 'veld_played'},
        {'text': 'Report to the commander', 'done': 'veld_won'}]},
    {'id': 'sugar', 'title': 'Sugar and a Kingdom', 'start': 'veld_won', 'steps': [
        {'text': 'Go east and meet the planter', 'done': 'planter_met'},
        {'text': 'Carry 3 cane bundles to the mill', 'done': 'cane_done'},
        {'text': "Hear the planter's secret", 'done': 'cane_won'},
        {'text': "Sail the mission teacher's steamer", 'done': 'kinds_played'},
        {'text': 'Collect your prize', 'done': 'kinds_won'}]},
    {'id': 'rift', 'title': 'The Global Order', 'start': 'agent_met', 'steps': [
        {'text': 'Collect 18 time shards', 'done': 'shards>=18'},
        {'text': 'Enter the rift in Honolulu', 'done': 'never'}]},
]

# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

VOCAB = [
    ('Mataram', 'Kingdom of inland Java that the Dutch slowly brought under control'),
    ('Batavia', 'Dutch headquarters in Asia, set up on Java in 1619'),
    ('Sepoys', 'Indian troops who served the British East India Company'),
    ('British Raj', 'The British political establishment in India'),
    ('Plassey', 'Battle of 1757 where Clive defeated the ruler of Bengal'),
    ('Robert Clive', 'Architect of the British victory at Plassey'),
    ('Siraj ud-daula', 'Teenage nawab of Bengal who lost at Plassey'),
    ('Presidencies', 'Three directly ruled districts based at Madras, Calcutta and Bombay'),
    ('Princely States', 'Lands of Indian princes allied with the British and watched by agents'),
    ('Nabobs', 'Company men who went briefly to India to get rich through graft'),
    ('Lord Charles Cornwallis', 'Reformer who checked Company corruption in India in the 1790s'),
    ('Sati', "Burning of a Hindu widow on her husband's funeral pyre"),
    ('Ram Mohan Roy', 'Western-educated Indian leader who worked with the British to end sati'),
    ('Thomas Macaulay', 'British historian who pushed English-language schooling in India'),
    ('Utilitarians', 'Followers of Bentham and Mill who wanted British ways brought to India'),
    ('Great Rebellion', 'Rising of 1857 that began among sepoys in north India'),
    ('Indian National Congress', 'Reform-minded nationalist movement formed in India in 1885'),
    ('Isandlwana', 'Battle of 1879 where Zulu armies destroyed a British camp'),
    ('Impis', 'Zulu fighting units, like the divisions of a Western army'),
    ('Tropical dependencies', 'Colonies where a few Europeans ruled large local populations'),
    ('Settlement colonies', 'Colonies where many European migrants made permanent homes'),
    ('White Dominions', 'Colonies such as Canada and Australia with settler majorities'),
    ('White racial supremacy', 'Belief that whites were superior, at its peak before World War I'),
    ('Boers', 'Dutch-descended farmers of South Africa, later called Afrikaners'),
    ('Great Trek', 'Boer migration inland from the Cape Colony by ox wagon'),
    ('Natal', 'British colony in South Africa with its main outpost at Durban'),
    ('Boer Republics', 'The Transvaal and Orange Free State, founded in the 1850s'),
    ('Cecil Rhodes', 'British entrepreneur who sought the riches of the Boer Republics'),
    ('Anglo-Boer War', 'War of 1899 to 1902 over Boer independence, won by Britain'),
    ('Captain James Cook', 'Explorer whose voyages of 1777 to 1779 opened Hawaii to the West'),
    ('Kamehameha', 'Hawaiian prince who won a united kingdom between 1794 and 1810'),
    ('Maori', 'People of New Zealand who survived disease and the loss of land'),
    ('Belgian Congo', "Colony with a brutal forced-labor system under Belgium's king"),
]

TIMELINE = [
    ('Dutch settle at Batavia', 1619),
    ('Battle of Plassey', 1757),
    ('Great famine in Bengal', 1770),
    ('British annex Cape Town', 1815),
    ('Missionaries reach Hawaii', 1819),
    ('First railway line in India', 1853),
    ('Great Rebellion begins in India', 1857),
    ('Parliament takes over India', 1858),
    ('Diamonds in Orange Free State', 1867),
    ('Suez Canal opens', 1869),
    ('Zulu victory at Isandlwana', 1879),
    ('Indian National Congress formed', 1885),
    ('United States annexes Hawaii', 1898),
    ('Anglo-Boer War begins', 1899),
]

REGIONS = [
    ('Batavia', 'Java'), ('Kingdom of Mataram', 'Java'), ('Sultan Mangkubumi', 'Java'),
    ('Plassey', 'India'), ('The three Presidencies', 'India'), ('Princely States', 'India'), ('Cawnpore', 'India'), ('Sepoys', 'India'),
    ('Isandlwana', 'South Africa'), ("Rorke's Drift", 'South Africa'), ('Orange Free State', 'South Africa'), ('Transvaal', 'South Africa'), ('Ulundi', 'South Africa'),
    ('Pearl Harbor', 'The Pacific'), ('The Maori', 'The Pacific'), ("Kamehameha's kingdom", 'The Pacific'), ('Honolulu', 'The Pacific'),
]

CAUSE = [
    ('Letters between Europe and Asia took months', 'Company agents could conquer kingdoms before their directors knew'),
    ("The Dutch backed winners in Mataram's throne wars", 'They were paid in land each time, until they held all of Java'),
    ("Batavia's canals bred insects and disease", 'Rich Dutch families moved out to airy villas in the suburbs'),
    ('Hindu bankers funded Clive against the nawab', "Clive's troops were well paid and the nawab's general was bought"),
    ("The nawab's allies defected at Plassey", 'The British took over the direct rule of Bengal'),
    ('Nabobs cheated the Company and squeezed the peasants', 'After the famine of 1770, Parliament reformed the Company'),
    ('Indian princes feared each other more than the British', 'The British advanced inland from Madras, Bombay and Calcutta'),
    ('Evangelicals and Utilitarians pushed for reform', 'English schooling was promoted and sati was outlawed'),
    ('New rifle cartridges were greased with cow and pig fat', 'Sepoys mutinied in 1857 and risings spread across north India'),
    ('Sikh regiments refused to join the rebellion of 1857', 'The British struck back and crushed the risings'),
    ('Western schools gave colonized elites a common language', 'A new middle class grew up that came to challenge colonial rule'),
    ('Industrial rivals wanted raw materials and markets', 'The powers raced to divide up Africa and much of Asia'),
    ('Missionaries and the British opposed Boer slavery', 'Tens of thousands of Boers left the Cape on the Great Trek'),
    ('Diamonds and gold were found in the Boer Republics', 'British miners poured in, and the Anglo-Boer War followed'),
    ('Pacific islanders had no immunity to new diseases', 'The Hawaiian and Maori populations fell sharply'),
    ('Sugar planters wanted outright U.S. control of Hawaii', 'The Hawaiian ruler was deposed and the islands were annexed'),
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
        {'bg': 'savanna', 'time': 'day', 'title': 'January 22, 1879', 'sub': 'Isandlwana, South Africa',
         'cam': {'from': [150, 104, 1.25], 'to': [320, 100, 1.2], 'dur': 10000},
         'actors': [A('c18_induna', 200, id='zulu'), A('c18_redcoat', 300, id='red', flip=True)],
         'lines': [
             {'text': 'At the height of its power, Great Britain loses a battle. More than 20,000 Zulu soldiers overrun a British camp in a couple of hours.'},
             {'text': 'It shocks the world because it seems impossible. By now a few industrial nations rule most of the globe.'}]},
        {'bg': 'sea', 'time': 'dawn', 'title': 'How did it come to this?', 'sub': 'From trading posts to a global order', 'cut': 'wipe',
         'cam': {'from': [140, 100, 1.2], 'to': [300, 100, 1.2], 'dur': 9000},
         'actors': [A('c18_agent', 230, id='agent')],
         'lines': [
             {'text': 'It began with trading companies that wanted profits, not empires. Wars were expensive, and ruling land cost even more.'},
             {'text': 'But their men on the spot were far from home, and local princes kept asking for help.'}]},
        {'bg': 'plain', 'time': 'smoke', 'title': 'Plassey, 1757', 'sub': 'The British become a land power in India', 'cut': 'wipe',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.1], 'dur': 8000},
         'actors': [A('c18_clive', 200, id='clive'), A('c18_sepoy', 250, id='sepoy'), A('c18_nawab', 330, id='nawab', flip=True)],
         'lines': [
             {'text': 'In Bengal, fewer than 3,000 Company troops face nearly 50,000. The Company wins, and India becomes the keystone of an empire.'},
             {'text': 'Then industry gives Europe railways, telegraphs and terrible new guns, and the race for colonies begins.'}]},
        {'bg': 'harbor', 'time': 'day', 'title': 'Batavia', 'sub': 'Java, the 1750s', 'cut': 'wipe',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.1], 'dur': 8000},
         'actors': [A('c18_agent', 215, id='agent'), A('c18_envoy', 275, id='envoy', flip=True)],
         'lines': [
             {'text': 'The story starts here, at the Dutch headquarters on Java, where a company of merchants is turning into a ruler.'},
             {'text': 'Over the harbor a rift tears open, and the heroes tumble out onto the shore.',
              'do': [B(0, 'flash', color=0xc9b8ff)]}]},
    ],
    'outro': [
        {'bg': 'harbor', 'time': 'dusk', 'title': 'A European global order', 'sub': 'On the eve of 1914',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 9000},
         'actors': [A('c18_hawelder', 215, id='elder'), A('c18_youngclerk', 275, id='clerk', flip=True)],
         'lines': [
             {'text': 'By the end of the 1800s the industrial powers had colonized most of Asia and Africa. No culture was left untouched.'},
             {'text': 'But the schools and reforms of the colonizers also raised new leaders, who would one day turn those lessons against colonial rule.'}]},
        {'bg': 'seanight', 'time': 'night', 'weather': 'stars',
         'cam': {'from': [240, 100, 1.1], 'to': [240, 90, 1.25], 'dur': 4000},
         'props': [PR('rift', 240, id='rift', y=82, open=True)],
         'actors': [dict(h, hidden=False) for h in HEROES],
         'beats': [B(900, 'hop', who='hero*'), B(1300, 'rift', prop='rift', close=True), B(2400, 'flash', color=0xc9b8ff)],
         'lines': [{'text': 'The rift closes over Honolulu harbor. The steamships sail on without you.'}]}],
}

CHAPTER = {
    'id': 'ch18-industrialization-imperialism',
    'title': 'Chapter 18: Industrialization and Imperialism: The Making of the European Global Order',
    'boss': {'name': 'The Iron Leviathan', 'hp': 2400, 'sprite': 'c18_leviathan',
             'bullets': {'rain': 'c18_shell', 'side': 'c18_cog', 'aimed': 'c18_ember', 'fan': 'c18_cog'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'Industrialization and Imperialism', 'start': 'batavia', 'shardsNeeded': 18, 'zoom': 1.5, 'music': 'ocean',
        'gateAt': 'Honolulu', 'module': 'chapters/ch18/mod.js',
        'intro': 'Find 18 time shards to open the rift. Start with the Company agent, just below you. Follow the gold arrow. Press J for your journal.',
        'quests': QUESTS, 'areas': AREAS},
}

# ==========================================================================
# Flag prefix
# ==========================================================================

def pf(cond):
    """'!x' -> '!c18_x', 'x>=3' -> 'c18_x>=3'. 'shards' is the game's own counter."""
    neg = cond.startswith('!')
    body = cond[1:] if neg else cond
    name = re.split('>=|<', body)[0]
    if name == 'shards' or name.startswith(PRE): return cond
    return ('!' if neg else '') + PRE + body


def pf_conds(c):
    return pf(c) if isinstance(c, str) else [pf(x) for x in c]


def prefix_flags(o):
    if isinstance(o, list):
        for v in o: prefix_flags(v)
        return
    if not isinstance(o, dict): return
    for k in ('if', 'showIf', 'hideIf', 'done', 'start'):
        if k in o and isinstance(o[k], (str, list)) and not (k == 'start' and o[k] in AREAS): o[k] = pf_conds(o[k])
    if isinstance(o.get('set'), list): o['set'] = [pf(x) for x in o['set']]
    if isinstance(o.get('add'), dict): o['add'] = {pf(k): v for k, v in o['add'].items()}
    for k, v in o.items():
        if k not in ('map', 'decor'): prefix_flags(v)


prefix_flags(CHAPTER['world']['quests'])
prefix_flags(CHAPTER['world']['areas'])

# ==========================================================================
# Checks
# ==========================================================================

BANNED = re.compile('[;—–]')
GAMES = ['java', 'plan', 'reform', 'rising', 'veld', 'kinds']
CARRIES = {'chest': 'chests', 'book': 'books', 'cane': 'cane'}
# flags the chapter's own code sets (src/chapters/ch18/mod.js)
MOD_FLAGS = {PRE + f for f in ['never', 'carrying'] + [g + '_played' for g in GAMES]
             + [c + '_done' for c in CARRIES.values()] + [c + '_n' for c in CARRIES.values()]}


def player_text():
    out = []
    def walk(o, key=''):
        if isinstance(o, str):
            if key not in ('sprite', 'to', 'at', 'as', 'if', 'mod', 'id', 'showIf', 'hideIf', 'module', 'start', 'kind', 'done', 'bg', 'time', 'weather', 'cut', 'do', 'side', 'mark', 'prop', 'map', 'who', 'set', 'music'):
                out.append(o)
        elif isinstance(o, dict):
            for k, v in o.items():
                if k in ('map', 'decor', 'add'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


def read(rel):
    with open(os.path.join(ROOT, rel), encoding='utf-8') as f:
        return f.read()


def check():
    errs = []
    flags_set, flags_used = set(MOD_FLAGS), set()
    mods = []
    def note_do(do):
        for f in (do or {}).get('set', []): flags_set.add(f)
        for f in (do or {}).get('add', {}): flags_set.add(f)
        if (do or {}).get('mod'): mods.append(do['mod'])
    def note_if(conds):
        for c in ([conds] if isinstance(conds, str) else conds or []):
            flags_used.add(re.split('>=|<', c.lstrip('!'))[0])
    def line_ok(where, line, limit=170):
        if len(line) > limit: errs.append(f'{where}: line too long ({len(line)}): {line[:40]}')

    # the chapter's own code: which pictures and games exist
    art = read('src/chapters/ch18/art.js')
    mod = read('src/chapters/ch18/mod.js')
    learn = read('src/minigames/learn/ch18.js')
    backdrops = set(re.findall(r'^  (\w+)\(scene, layer, g\)', read('src/core/backdrops.js'), re.M))
    music = read('src/core/music.js')
    pictures = set(re.findall(r"'(c18_\w+)'", art)) | set(re.findall(r'\b(c18_\w+):\s*\{', art))
    learn_keys = set(re.findall(r'^  (\w+): \{', learn, re.M))
    core_people = set(re.findall(r'^  (\w+): \{', read('src/core/people.js'), re.M))
    def has_picture(key):
        return key in pictures or key in core_people
    learn_keys |= set(re.findall(r'^  (\w+): \{\n    goal', read('src/chapters/ch18/games.js'), re.M))
    for g in GAMES:
        if g not in learn_keys: errs.append(f'minigame "{g}" is missing from learn/ch18.js')
        if not re.search(r'\b' + g + r'\b', mod): errs.append(f'minigame "{g}" is not wired in mod.js')
    for k in learn_keys - set(GAMES): errs.append(f'learn/ch18.js has a game nobody starts: {k}')
    for kind in CARRIES:
        if PRE + kind not in pictures: errs.append(f'no picture for the load "{kind}"')
    for key in ('c18_goal', 'c18_ring', 'c18_sign', CHAPTER['boss']['sprite'], *CHAPTER['boss']['bullets'].values()):
        if key not in pictures: errs.append(f'picture {key} is not painted in art.js')
    if not re.search(r"^\s+" + CHAPTER['world']['music'] + r": \{", music, re.M): errs.append('unknown music key')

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
        for e in a.get('exits', {}).values():
            note_if(e.get('if'))
            if e['to'] not in AREAS or not any(e['at'] in r for r in AREAS[e['to']]['map']): errs.append(f'{aid}: exit leads nowhere')
            back = AREAS[e['to']].get('exits', {}).get(e['at'])
            if not back or back['to'] != aid: errs.append(f'{aid}: exit to {e["to"]} has no way back')
        for d in a['c18']['decor']:
            if d[0] not in pictures: errs.append(f'{aid}: decor picture {d[0]} is not painted in art.js')
        for n in a['c18']['people']:
            x, y = n['at']
            if not has_picture(n['sprite']): errs.append(f'{aid}: {n["name"]} has no picture ({n["sprite"]})')
            if rows[y][x] in SOLID or rows[y][x] in defs or rows[y][x] in '*G@': errs.append(f'{aid}: {n["name"]} stands in a wall at {x},{y}')
            if not any(not t.get('if') for t in n['talk']): errs.append(f'{aid}: {n["name"]} can run out of things to say')
            for t in n['talk']:
                note_if(t.get('if')); note_do(t.get('do'))
                for line in t['lines']: line_ok(aid, line)
                for part in ('win', 'lose'):
                    r = (t.get('quiz') or {}).get(part) or {}
                    note_do(r.get('do'))
                    for line in r.get('lines', []): line_ok(aid, line)
                if t.get('quiz') and t['quiz']['kind'] not in ('vocab', 'cause', 'region', 'timeline'):
                    errs.append(f'{aid}: unknown quiz kind {t["quiz"]["kind"]}')
                note = (t.get('do') or {}).get('note')
                if note and len(note) > 230: errs.append(f'note too long ({len(note)}): {note[:40]}')
        for s in a.get('scrolls', []): line_ok(aid + ' scroll', s, 215)
        if a.get('birds') and a['birds']['sprite'] not in ('gull', 'pigeon', 'parrot'): errs.append(f'{aid}: unknown bird')
    # every act the data asks the mod for is one it knows
    for m in mods:
        what, arg = m.split(':')
        if what == 'game' and arg not in GAMES: errs.append(f'unknown game in data: {m}')
        if what == 'carry' and arg not in CARRIES: errs.append(f'unknown load in data: {m}')
        if what not in ('game', 'carry'): errs.append(f'unknown act: {m}')
    for g in GAMES:
        if 'game:' + g not in mods: errs.append(f'minigame {g} cannot be reached: nobody starts it')
    for c in CARRIES:
        if 'carry:' + c not in mods: errs.append(f'load {c} is never handed out')
        if not any(st['id'] for a in AREAS.values() for st in a['c18'].get('stations', [])): errs.append('no stations')
    for q in QUESTS:
        note_if(q.get('start'))
        for st in q['steps']:
            note_if(st['done'])
            if len(st['text']) > 40: errs.append(f'quest step too long: {st["text"]}')
            key = st['done']
            if not re.search(r"['\"]?" + re.escape(key) + r"['\"]?\s*:", mod): errs.append(f'mod.js has no goal for step "{key}"')
    for f in sorted(flags_used - flags_set - {'shards'}): errs.append(f'flag "{f}" is tested but never set')
    for f in sorted(flags_used | flags_set):
        if f != 'shards' and not f.startswith(PRE): errs.append(f'flag "{f}" has no prefix')
    for t, d in VOCAB:
        if len(t) > 24 or len(d) > 75: errs.append(f'vocab too long: {t} ({len(d)})')
    for e, y in TIMELINE:
        if len(e) > 34: errs.append(f'timeline event too long: {e}')
    for t, r in REGIONS:
        if len(t) > 26 or len(r) > 16: errs.append(f'region too long: {t}')
    for c, e in CAUSE:
        if len(c) > 62 or len(e) > 75: errs.append(f'cause/effect too long: {c} -> {e}')
    if len({y for _, y in TIMELINE}) < 5: errs.append('timeline needs 5 distinct years')
    if len({r for _, r in REGIONS}) < 3: errs.append('regions need 3 distinct places')
    for s in player_text():
        if BANNED.search(s): errs.append(f'em dash or semicolon in: {s[:60]}')
    # cutscenes: backdrops and actors exist
    for name, shots in CUTSCENES.items():
        if name == 'intro' and not 3 <= len(shots) <= 5: errs.append('intro needs 3 to 5 shots')
        for sh in shots:
            if sh['bg'] not in backdrops: errs.append(f'cutscene {name}: unknown backdrop {sh["bg"]}')
            for a in sh.get('actors', []):
                if not has_picture(a['sprite']): errs.append(f'cutscene {name}: no picture {a["sprite"]}')
            for ln in sh['lines']: line_ok('cutscene ' + name, ln['text'], 190)
    need = CHAPTER['world']['shardsNeeded']
    available = sum(r.count('*') for a in AREAS.values() for r in a['map']) + sum(
        d.get('shards', 0) for a in AREAS.values() for n in a['c18']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < need + 1: errs.append(f'only {available} shards for {need} needed')
    if not any(st['done'] == f'shards>={need}' for q in QUESTS for st in q['steps']): errs.append('the shard quest step does not match shardsNeeded')
    if sum(r.count('G') for a in AREAS.values() for r in a['map']) != 1: errs.append('there must be exactly one rift gate')
    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c18']['people']} for aid, a in AREAS.items()}
    def solid(aid, x, y):
        rows = AREAS[aid]['map']
        if not (0 <= y < len(rows) and 0 <= x < len(rows[0])): return True
        return rows[y][x] in SOLID or (x, y) in PEOPLE_AT[aid]
    start = CHAPTER['world']['start']
    seen, todo = set(), deque()
    for y, r in enumerate(AREAS[start]['map']):
        if '@' in r: todo.append((start, r.index('@'), y))
    if not todo: errs.append('no start point')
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
        if not any(s[0] == aid for s in seen): errs.append(f'{aid}: the area cannot be reached from the start')
        for y, r in enumerate(a['map']):
            for x, ch in enumerate(r):
                if (ch in '*wG' or ch in a.get('items', {}) or ch in a.get('exits', {})) and (aid, x, y) not in seen:
                    errs.append(f'{aid}: cannot reach "{ch}" at {x},{y}')
        for n in a['c18']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        for st in a['c18'].get('stations', []):
            x, y = st['at']
            if (aid, x, y) not in seen: errs.append(f'{aid}: station {st["name"]} not walkable')
            if not re.search(r"['\"]" + st['id'] + r"['\"]", mod): errs.append(f'{aid}: mod.js does not know station {st["id"]}')
    return errs, available


def main():
    errs, available = check()
    if '-v' in sys.argv:
        for aid, a in AREAS.items():
            print(aid)
            for r in a['map']: print('  ' + r)
    if errs:
        print('\n'.join('ERROR ' + e for e in errs))
        sys.exit(1)
    with open(os.path.join(ROOT, 'data', 'chapters', OUT), 'w', encoding='utf-8', newline='\n') as f:
        json.dump(CHAPTER, f, ensure_ascii=False, indent=1)
    with open(os.path.join(ROOT, 'data', 'chapters', OUT), encoding='utf-8') as f:
        json.load(f)   # it parses
    scrolls = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    people = sum(len(a['c18']['people']) for a in AREAS.values())
    print(f'OK: wrote {OUT} ({len(AREAS)} areas, {people} people, {len(VOCAB)} terms, {len(TIMELINE)} dates, '
          f'{len(CAUSE)} causes, {scrolls} map shards, {available} shards in all for {CHAPTER["world"]["shardsNeeded"]} needed)')


if __name__ == '__main__':
    main()
