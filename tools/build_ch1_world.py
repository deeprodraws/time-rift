"""Builds data/chapters/ch1-foundations.json: textbook Chapter 1,
"Foundations of the Human Experience" (Stearns).

Every place, person, task and question comes from the chapter itself:
  - the opener: a rock shelter near the Pecos River, the yucca fire-starter kit
  - 1.1: hunting and gathering bands of 30-40, migration out of East Africa (Map 1.1),
    the Lascaux cave paintings (Figure 1.2)
  - 1.2: the first farming near the Black Sea, surplus and raiders, the drawbacks
  - 1.3: Mesopotamia, irrigation, cuneiform schools, the Code of Hammurabi

The maps are laid out with put() and rect() calls (a row one character short
would silently shift everything). Run from the project folder:

    python tools/build_ch1_world.py

It checks map sizes and characters, that everyone and everything can be reached
on foot, the question limits the game expects, and that no player-facing text
uses an em dash or a semicolon.
"""
import json
import os
import random
import re
import sys
from collections import deque

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 34, 20
GROUND = set('.,:_vrfgds')
SOLID = set('nmzl~TOQKMRHbFAB#^EWhJNSYLyPoDXUZ')
TILES = GROUND | SOLID


class Map:
    def __init__(self, fill='.'):
        self.g = [[fill] * W for _ in range(H)]

    def put(self, x, y, s):
        for i, ch in enumerate(s):
            self.g[y][x + i] = ch

    def rect(self, x, y, w, h, ch):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.g[yy][xx] = ch

    def at(self, x, y):
        return self.g[y][x]

    def scatter(self, chars, n, seed, box=(1, 1, W - 2, H - 2), on='.'):
        rng = random.Random(seed)
        x0, y0, x1, y1 = box
        placed = tries = 0
        while placed < n and tries < 5000:
            tries += 1
            x, y = rng.randint(x0, x1), rng.randint(y0, y1)
            if self.g[y][x] != on:
                continue
            around = [self.g[yy][xx] for yy in range(y - 1, y + 2) for xx in range(x - 1, x + 2) if 0 <= xx < W and 0 <= yy < H]
            if any(c not in on + 'TOQKYbyLS' for c in around) or sum(c != on for c in around) > 1:
                continue
            self.g[y][x] = rng.choice(chars)
            placed += 1

    def rows(self):
        return [''.join(r) for r in self.g]


def ragged(m, y, x0, x1, ch, seed, depth=1):
    """A wobbly band (a river, a cliff foot) so edges are not ruler-straight."""
    rng = random.Random(seed)
    off = 0
    for x in range(x0, x1 + 1):
        off = max(-depth, min(depth, off + rng.choice((-1, 0, 0, 1))))
        for yy in range(y + off, y + off + 3):
            if 0 <= yy < H:
                m.g[yy][x] = ch


# ------------------------------------------------------------ 1. the rock shelter

def shelter():
    m = Map()
    m.rect(0, 0, W, 3, 'M')                       # the limestone bluff
    m.put(0, 3, 'MMMMMM'); m.put(26, 3, 'MMMMMMMM')
    m.rect(6, 3, 20, 4, 'v')                       # shaded floor under the overhang
    m.put(6, 3, 'R'); m.put(25, 3, 'R')
    m.put(15, 5, 'F')                              # the hearth (unlit until you make fire)
    m.put(14, 6, 'l'); m.put(17, 6, 'l')
    m.put(8, 4, 'z'); m.put(22, 4, 'm'); m.put(23, 4, 'n')
    m.put(3, 6, 'AX'); m.put(27, 6, 'AX'); m.put(29, 9, 'AX')
    # river along the bottom, with a bank
    for x in range(W):
        y = 15 + (1 if 10 <= x <= 20 else 0) + (-1 if x >= 27 else 0)
        m.g[y - 1][x] = ':'
        for yy in range(y, H):
            m.g[yy][x] = '~'
    m.put(11, 15, 'rr'); m.put(23, 14, 'r')
    m.put(13, 7, ',,,,,'); m.put(15, 8, ','); m.put(15, 9, ','); m.put(15, 10, ',')
    m.scatter('YYYbK', 16, seed=3, box=(1, 7, W - 2, 12))
    m.scatter('Yb', 4, seed=4, box=(1, 4, 5, 6))
    m.scatter('Yb', 3, seed=5, box=(27, 4, 32, 6))
    # people and things
    m.put(16, 7, '@')
    m.put(13, 5, '1')       # firekeeper
    m.put(10, 9, '2')       # gatherer
    m.put(20, 5, '3')       # toolmaker
    m.put(24, 9, '4')       # hunter
    m.put(18, 4, '5')       # elder
    m.put(8, 6, '6')        # a kid
    m.put(5, 12, 'a'); m.put(31, 12, 'a'); m.put(2, 8, 'a')       # gathered food to bring back
    m.put(4, 10, 'p'); m.put(30, 7, 'p'); m.put(20, 12, 'p')      # wild animals prowling
    m.put(12, 11, '*'); m.put(26, 11, '*')
    m.put(W - 1, 10, '>'); m.put(W - 1, 11, '>')
    return m.rows()


# ------------------------------------------------------------ 2. Lascaux

def cave():
    m = Map('R')
    # winding passages carved out of rock
    def dig(x, y, w, h):
        m.rect(x, y, w, h, 'v')
    dig(1, 15, 8, 4)          # entrance hall
    dig(6, 11, 4, 5)
    dig(6, 9, 14, 3)          # long gallery
    dig(17, 4, 4, 6)
    dig(10, 3, 18, 3)         # the hall of paintings
    dig(24, 6, 4, 8)
    dig(20, 13, 12, 4)        # lower chamber
    dig(13, 13, 8, 3)
    # painted walls: the rock face above the floor in the hall and the gallery
    for x in range(10, 28):
        if m.at(x, 2) == 'R' and x % 3 != 1:
            m.g[2][x] = 'H'
    for x in range(7, 19, 2):
        m.g[8][x] = 'H'
    for x in range(21, 31, 3):
        m.g[12][x] = 'H'
    m.put(2, 15, 'KK'); m.put(27, 15, 'K'); m.put(12, 4, 'K'); m.put(14, 14, 'K')
    m.put(3, 17, '@')
    m.put(0, 17, '<')
    # wall lamps to light (q), the painter, a wisp or three, two shards, the rift gate
    for x, y in ((5, 15), (8, 12), (12, 9), (18, 6), (14, 3), (22, 3), (26, 9), (29, 14)):
        m.put(x, y, 'q')
    m.put(19, 4, '1')       # the painter
    m.put(4, 16, '2')       # a young apprentice by the entrance
    m.put(15, 10, 'w'); m.put(25, 12, 'w'); m.put(23, 15, 'w')
    m.put(16, 14, '*'); m.put(11, 4, '*')
    m.put(30, 15, 'G')
    m.put(26, 4, '>')
    return m.rows()


# ------------------------------------------------------------ 3. the first village

def village():
    m = Map()
    m.rect(0, 0, W, 2, 'O')
    m.scatter('OOT', 0, seed=1)
    for x in range(0, W, 3):
        m.g[0][x] = 'T'
    # river on the west side with reeds
    for y in range(H):
        w = 3 + (1 if 6 <= y <= 12 else 0)
        for x in range(w):
            m.g[y][x] = '~'
        m.g[y][w] = ':'
    m.put(4, 8, 'r'); m.put(4, 10, 'r')
    # houses of mud brick: roof over wall with a doorway
    for hx, hy in ((14, 3), (20, 3), (25, 8)):
        m.put(hx, hy, '^^^'); m.put(hx, hy + 1, '#D#')
    m.put(18, 7, 'o'); m.put(24, 5, 'J'); m.put(13, 5, 'z')
    # the goat pen: wattle fence with a gap on its south side
    m.put(26, 2, 'WWWWWWW')
    for y in range(3, 7):
        m.g[y][26] = 'W'; m.g[y][32] = 'W'
    m.put(26, 6, 'WW...WW')
    # fields: furrows ready for seed, the plots (u) are where you plant
    m.rect(7, 12, 12, 6, 'f')
    m.put(8, 13, 'u'); m.put(11, 13, 'u'); m.put(14, 13, 'u'); m.put(17, 13, 'u')
    m.put(8, 16, 'u'); m.put(11, 16, 'u'); m.put(14, 16, 'u'); m.put(17, 16, 'u')
    m.rect(7, 11, 12, 1, ','); m.put(12, 4, ','); m.rect(12, 5, 1, 6, ',')
    m.put(21, 13, 'e')         # the granary
    m.scatter('Ob', 7, seed=9, box=(19, 15, W - 2, H - 2))
    m.scatter('O', 3, seed=10, box=(5, 3, 11, 9))
    m.put(12, 9, '@')
    m.put(8, 6, '1')        # seed-keeper
    m.put(29, 9, '2')       # herder
    m.put(17, 9, '3')       # skeptic
    m.put(22, 6, '4')       # potter
    m.put(24, 13, '5')      # granary keeper
    m.put(10, 4, '6')       # baker
    m.put(31, 8, 't'); m.put(30, 12, 't'); m.put(22, 17, 't'); m.put(31, 16, 't')
    m.put(6, 18, '*'); m.put(31, 7, '*')
    m.put(W - 1, 10, '>'); m.put(W - 1, 11, '>')
    m.put(5, 0, '<'); m.put(5, 1, '.')
    return m.rows()


# ------------------------------------------------------------ 4. the city between the rivers

def city():
    m = Map()
    # the river along the top, canal ditches leading down to the fields
    m.rect(0, 0, W, 2, '~'); m.rect(0, 2, W, 1, ':')
    for x in (4, 10):
        for y in range(3, 10):
            m.g[y][x] = 'h'
    m.rect(1, 9, 12, 1, 'h')
    m.rect(1, 10, 3, 8, 'g'); m.rect(5, 10, 4, 8, 'g'); m.rect(11, 10, 2, 8, 'g')
    for y in range(10, 18):
        m.g[y][4] = 'h'; m.g[y][10] = 'h'
    # the city wall on the east, mud-brick houses, the market, the court
    m.rect(14, 3, 1, 15, 'E')
    m.put(14, 9, ','); m.put(14, 10, ',')
    m.rect(15, 9, 19, 2, '_')
    m.rect(23, 3, 1, 15, '_')
    for hx, hy in ((16, 4), (16, 13), (27, 13), (30, 4)):
        m.put(hx, hy, '^^^^'); m.put(hx, hy + 1, '#D##')
    # the temple, raised on a platform
    m.put(25, 3, '^^^^^'); m.put(25, 4, '#####'); m.put(25, 5, '##D##')
    m.put(19, 7, 'NN'); m.put(26, 11, 'N'); m.put(20, 12, 'J'); m.put(32, 11, 'o')
    m.put(17, 16, 'Q'); m.put(31, 16, 'Q'); m.put(21, 3, 'Q')
    m.put(19, 10, '@')
    m.put(7, 7, '1')        # irrigation overseer
    m.put(18, 15, '2')      # scribe teacher
    m.put(29, 9, '3')       # judge
    m.put(21, 8, '4')       # merchant
    m.put(27, 7, '5')       # priest
    m.put(32, 14, '6')      # bronze smith
    m.put(16, 7, '7')       # a scribe student, sulking
    m.put(12, 5, 'w'); m.put(24, 15, 'w'); m.put(31, 7, 'w')
    m.put(2, 4, '*'); m.put(22, 17, '*'); m.put(33, 3, '*')
    m.put(0, 12, '<'); m.put(0, 13, '<')
    m.put(33, 18, '}')
    return m.rows()


# ------------------------------------------------------------ the world block

def npc(name, sprite, talk=None, lines=None, wander=0):
    d = {'name': name, 'sprite': sprite}
    if talk:
        d['talk'] = talk
    if lines:
        d['lines'] = lines
    if wander:
        d['wander'] = wander
    return d


def quiz(kind, count, win_lines, win_do, lose_lines):
    return {'kind': kind, 'count': count, 'win': {'lines': win_lines, 'do': win_do}, 'lose': {'lines': lose_lines}}


AREAS = {
    'shelter': {
        'name': 'Rock Shelter, Pecos River',
        'sub': 'West Texas, about 10,000 years ago',
        'era': 'shelter', 'ambient': 'dust', 'dusk': True, 'fireFlag': 'fire_lit',
        'map': shelter(),
        'scrolls': [
            'Early versions of the human species first emerged in East Africa. Our own species, homo sapiens sapiens, would long coexist with some of the other species and even intermarry.',
            'Hunting and gathering groups were small, often just 30 to 40 people. They had contact with neighboring groups, exchanging gifts and intermarrying.'
        ],
        'exits': {
            '>': {'to': 'cave', 'at': '<', 'if': ['migrated'], 'rift': True,
                  'locked': 'Speak with the elder first. The band has a decision to make.',
                  'travel': 'The rift pulls you across the ocean and thousands of years back in time, to a cave in what is now France.'}
        },
        'items': {
            'a': {'sprite': 'ch1_basket', 'if': ['gather_start'], 'name': 'Gathered food',
                  'text': 'A basket of seeds, nuts and berries. Into the bag it goes.', 'do': {'add': {'baskets': 1}}}
        },
        'npcs': {
            '1': npc('Firekeeper', 'ch1_firekeeper', talk=[
                {'if': ['!fire_lit'], 'mark': True, 'lines': [
                    'The fire went out in the night. Everyone is blaming me. Everyone is correct.',
                    'Here is the kit: a yucca bloom stalk, a fire-starting stick with holes worn into it, and a pile of dried yucca leaves.',
                    'Twirl the stalk between your hands in one of the holes. Smoke, then sparks, then glowing embers. Then the leaves. Do not stop in the middle!'],
                 'do': {'game': 'firedrill'}},
                {'if': ['fire_lit', '!fire_thanks'], 'mark': True, 'lines': [
                    'You did it! Warmth AND dinner. Cooking means we can eat a wider variety of foods, especially meat.',
                    'And the best part: the stalks, sticks and leaves are light. A band on the move can carry fire with it.',
                    'Take this torch. Animals keep their distance from flame.'],
                 'do': {'set': ['fire_thanks', 'torch'], 'shards': 1,
                        'note': 'About 10,000 years ago, in a rock shelter near the Pecos River in West Texas, a young woman twirled a yucca bloom stalk in a fire-starting stick until smoke, sparks and embers lit a pile of dried yucca leaves. Fire gave warmth and cooking, and the kit was easy for migrating groups to carry.'}},
                {'lines': ['Several of these yucca fire-starter kits have been found across the American Southwest. Some even used a bow to spin the stalk. Show-offs.']}
            ]),
            '2': npc('Gatherer', 'ch1_gatherer', talk=[
                {'if': ['!gather_start'], 'mark': True, 'lines': [
                    'The hunters get all the stories. We gatherers get all the calories.',
                    'Women here pick the seeds, nuts and berries. Most days that brings in more food than the hunt does.',
                    'I left three baskets out on the scrubland. Bring them back to me?'],
                 'do': {'set': ['gather_start']}},
                {'if': ['gather_start', 'baskets>=3', '!gather_done'], 'mark': True, 'lines': [
                    'All three! Do not tell the hunters how easy that was.'],
                 'do': {'set': ['gather_done'], 'shards': 1,
                        'note': 'In hunting and gathering bands, women did much of the gathering of seeds, nuts and berries, which often supplied more of the food than hunting did.'}},
                {'if': ['gather_start', '!gather_done'], 'lines': ['Three baskets. One by the west bushes, one near the river, one far to the east.']},
                {'lines': ['I know every seed on this land. When it sprouts, where it grows. Somebody should do something with that knowledge someday.']}
            ]),
            '3': npc('Toolmaker', 'ch1_toolmaker', talk=[
                {'if': ['!tools_done'], 'mark': True, 'lines': [
                    'Apes use tools. A stick here, a rock there. Amateurs.',
                    'Only human beings CONSTRUCT tools. Weapons, utensils, tools to hunt, trap, fish, prepare food and build shelters.',
                    'Prove you have a mind for this. Two questions.'],
                 'quiz': quiz('vocab', 2, ['A sharp mind. Sharper than this blade, even.'],
                              {'set': ['tools_done'], 'shards': 1, 'note': 'Early humans selected branches, stones and other objects and crafted them into weapons, utensils and tools. Only human beings construct their tools.'},
                              ['Hm. Your mind needs more chipping. Come back and try again.'])},
                {'lines': ['This scraper took me all morning. It is the finest scraper in the river valley. Possibly the world.']}
            ]),
            '4': npc('Hunter', 'ch1_hunter', talk=[
                {'if': ['!torch'], 'mark': True, 'lines': [
                    'Animals are circling the camp tonight. Our tools ward off animal and human enemies, but these ones are bold.',
                    'Without fire you are just a snack with legs. Get the fire going first.']},
                {'if': ['torch', 'scared>=3', '!hunt_done'], 'mark': True, 'lines': [
                    'You drove them all off with that torch! The camp can sleep tonight.'],
                 'do': {'set': ['hunt_done'], 'shards': 1,
                        'note': 'Hunting and gathering needed a lot of space, so bands of people were widely scattered across the land.'}},
                {'if': ['torch', '!hunt_done'], 'mark': True, 'lines': [
                    'You have fire now. Walk at the animals with that torch and they will run. Chase off all three.']},
                {'lines': ['The hunt is the center of our lives. Someday someone will paint it on a cave wall, I bet.']}
            ]),
            '5': npc('Elder', 'ch1_elder', talk=[
                {'if': ['!elder_met'], 'mark': True, 'lines': [
                    'Welcome, traveler. You arrived in a strange flash of blue light. We have decided not to ask.',
                    'We are a band of about 30 to 40 people. That is all this land can feed by hunting and gathering.',
                    'Help the camp. Light the fire, bring back the gathered food, keep the animals away. Then we will talk.'],
                 'do': {'set': ['elder_met']}},
                {'if': ['elder_met', 'fire_thanks', 'gather_done', 'hunt_done', '!migrated'], 'mark': True, 'lines': [
                    'There is not enough game and seed here for all of us now. The region has reached its capacity.',
                    'So some of us will move on, as our people always have. It is how humans came to live on every continent.',
                    'Help me trace the long journey of our ancestors, all the way from East Africa.'],
                 'do': {'game': 'migration'}},
                {'if': ['elder_met', '!migrated'], 'lines': ['Light the fire, bring the gatherer her baskets, and help the hunter. Then come back to me.']},
                {'lines': ['The rift waits to the east. Go carefully. And bring back a souvenir.']}
            ]),
            '6': npc('Kid', 'ch1_kid', wander=2, lines=[
                'I made a tool! It is a rock. I am calling it Rock.',
                'Grandma says people walked all the way here from the other side of the world. My feet hurt just hearing it.']),
        },
        'enter': {'set': ['seen_shelter']}
    },
    'cave': {
        'name': 'Lascaux Cave',
        'sub': 'France, 15,000 to 10,000 BCE',
        'era': 'cave', 'dark': True, 'indoor': False, 'clouds': False,
        'map': cave(),
        'scrolls': [
            'These cave paintings of animals at Lascaux, France, date from 15,000 to 10,000 BCE. They show the centrality of the hunt in the economy and symbolism of hunting and gathering peoples.',
            'At some point, maybe 100,000 years ago, humans gained the ability to make a wide variety of spoken sounds. Speech gave groups new ways to share what they knew.'
        ],
        'exits': {
            '<': {'to': 'shelter', 'at': '>', 'travel': 'The rift carries you back to the rock shelter by the Pecos River.'},
            '>': {'to': 'village', 'at': '<', 'if': ['painter_done'], 'rift': True, 'step': [-1, 0],
                  'locked': 'The painter wants a word before you go deeper.',
                  'travel': 'Through a crack of blue light you step out into sunlight. Thousands of years have passed. People have started to farm.'}
        },
        'npcs': {
            '1': npc('Cave Painter', 'ch1_painter', talk=[
                {'if': ['!painter_met'], 'mark': True, 'lines': [
                    'Shh. Do you hear it? The rock is humming. Blue light leaks out of the deepest chamber.',
                    'Something is tearing at my paintings. Light the wall lamps so we can see what is happening.'],
                 'do': {'set': ['painter_met']}},
                {'if': ['painter_met', 'lamps>=8', '!painter_done'], 'mark': True, 'lines': [
                    'Look at them, all lit up. Animals of the hunt, painted in red and black.',
                    'The hunt is everything to us. Food, clothing, stories. So we paint it.',
                    'One of my animals is missing from the wall. It went into the blue light. Tell me what you know of time, traveler.'],
                 'quiz': quiz('timeline', 2, ['You understand time better than I do. Go after my animal. But first, gather strength from other ages.'],
                              {'set': ['painter_done'], 'shards': 1, 'note': 'The Lascaux paintings show the centrality of the hunt in the economy and symbolism of hunting and gathering peoples.'},
                              ['That is not the order of things. Think again and come back.'])},
                {'if': ['painter_met', '!painter_done'], 'lines': ['Light all eight lamps. Your torch can do it. Walk close and press SPACE.']},
                {'lines': ['If you see a big red animal with my brushwork on it, that one is mine. Please do not hurt it too much.']}
            ]),
            '2': npc('Apprentice', 'ch1_kid2', lines=[
                'I mix the red paint from crushed earth. I am not allowed to paint the animals yet. I paint the walls. Beige.',
                'Someday people will come from all over just to look at these. That is what I tell myself.'])
        }
    },
    'village': {
        'name': 'The First Village',
        'sub': 'Near the Black Sea, the Neolithic Revolution',
        'era': 'farm', 'ambient': 'leaves', 'birds': None,
        'map': village(),
        'scrolls': [
            'By about 9000 BCE, initially around the Black Sea in the Northern Middle East, some groups began to replace hunting and gathering with agriculture: regular planting of grain and other crops, plus domesticated animals.',
            'Agriculture spread from the Northern Middle East to the Indian subcontinent, Northern Africa and Southern Europe. It began separately in Southern China, around rice, and in Central America, around corn.'
        ],
        'exits': {
            '<': {'to': 'cave', 'at': '>', 'travel': 'Back through the blue crack, into the painted dark of Lascaux.'},
            '>': {'to': 'city', 'at': '<', 'if': ['raid_done'], 'rift': True,
                  'locked': 'The village needs your help before you go. Ask around.',
                  'travel': 'The rift leaps forward again. Bronze tools, wheeled carts, canals of river water. Welcome to Mesopotamia, around 3500 BCE.'}
        },
        'props': {
            'e': {'sprite': 'ch1_granary', 'solid': True, 'alt': {'if': ['granary_full'], 'sprite': 'ch1_granary_1'}}
        },
        'npcs': {
            '1': npc('Seed-Keeper', 'ch1_seedkeeper', talk=[
                {'if': ['!seeds'], 'mark': True, 'lines': [
                    'For generations my family gathered wild grain. We even baked bread from it.',
                    'Then we noticed: drop the seeds in good earth, and the grain comes back right where you want it.',
                    'Women likely made the first farming discoveries. We understood seeds and grains best. Take this pouch and plant the eight plots in the field.'],
                 'do': {'set': ['seeds']}},
                {'if': ['seeds', 'harvested>=8', '!seed_done'], 'mark': True, 'lines': [
                    'Look at that harvest! Bring the grain to the granary keeper. Grain you do not eat today is called a surplus.'],
                 'do': {'set': ['seed_done'], 'shards': 1,
                        'note': 'Agriculture was probably first introduced by women, who had the greatest understanding of seeds and grains. In some places people baked bread from gathered grains thousands of years before agriculture.'}},
                {'if': ['seeds', '!seed_done'], 'lines': ['Walk up to each plot and press SPACE to plant. Come back when it ripens and press SPACE to harvest.']},
                {'lines': ['Barley, wheat, more barley. I dream about barley.']}
            ]),
            '2': npc('Herder', 'ch1_herder', talk=[
                {'if': ['!goats_start'], 'mark': True, 'lines': [
                    'We are taming goats. Well, I am taming goats. The goats have not agreed yet.',
                    'Four of them got out. Walk behind them to drive them north, back through the gap in the pen.'],
                 'do': {'set': ['goats_start']}},
                {'if': ['goats_start', 'penned>=4', '!goats_done'], 'mark': True, 'lines': [
                    'All four! Domestic animals mean milk, meat and wool without a hunt. Sheep, pigs and goats were all domesticated.'],
                 'do': {'set': ['goats_done'], 'shards': 1,
                        'note': 'With agriculture came the domestication of animals like sheep, pigs and goats. Elsewhere a nomadic herding economy based on horses, cattle and camels developed.'}},
                {'if': ['goats_start', '!goats_done'], 'lines': ['They run from you. So walk around them and push them toward the pen. Like a very slow, very smelly game.']},
                {'lines': ['That one is called Barley. They are all called Barley. It saves time.']}
            ]),
            '3': npc('Hunter Who Refuses', 'ch1_skeptic', talk=[
                {'if': ['!skeptic_done'], 'mark': True, 'lines': [
                    'Farming? No thanks. You people work from dawn to dark. We hunters used to sit around the fire and chat.',
                    'Crowded villages bring disease. Stored grain brings raiders. And look who owns the big fields now.',
                    'Think farming is so great? Answer me this.'],
                 'quiz': quiz('cause', 2, ['Fine. You know the costs. I still say there was a golden age when nobody had to plough.'],
                              {'set': ['skeptic_done'], 'shards': 1, 'note': 'Agriculture had drawbacks: more contagious disease in settled villages, more war, harder work, greater inequality, and a bigger gap between men and women. Many farming societies imagined a golden age in the past.'},
                              ['Ha! You do not even know what farming costs. Come back when you do.'])},
                {'lines': ['When things got bad, we hunters just moved away. Try moving a field.']}
            ]),
            '4': npc('Potter', 'ch1_potter', lines=[
                'I build pots by rolling coils of clay. Slow work. Someday there will be a spinning wheel for this. Around 6000 BCE, I am told.',
                'Pots store the harvest. More harvest, more pots. More pots, more potters. I have job security.']),
            '5': npc('Granary Keeper', 'ch1_keeper', talk=[
                {'if': ['seed_done', '!granary_full'], 'mark': True, 'lines': [
                    'Grain for the granary? Wonderful. A full granary means we eat through the winter.',
                    'It also means everyone for miles now knows we have a full granary. Hmm.'],
                 'do': {'set': ['granary_full', 'raid_on']}},
                {'if': ['raid_on', 'caught>=3', '!raid_done'], 'mark': True, 'lines': [
                    'You chased off the raiders! But they will be back. Surplus attracts raiders. Now some farmers want walls, and more land.'],
                 'do': {'set': ['raid_done'], 'shards': 1,
                        'note': 'Settled farmers stored surplus food, and that surplus could attract raiders. Agriculture encouraged more war, and some farming people became greedy for more land.'}},
                {'if': ['raid_on', '!raid_done'], 'mark': True, 'lines': ['RAIDERS! They are going for the grain! Catch all three before they reach it!']},
                {'if': ['!seed_done'], 'lines': ['The granary is empty. Talk to the seed-keeper about getting a crop in.']},
                {'lines': ['With a surplus, people can build bigger temples and support new inventions. Or just eat. I vote eat.']}
            ]),
            '6': npc('Baker', 'ch1_baker', wander=1, lines=[
                'People were baking bread from wild grain thousands of years before farming. Then they wanted MORE bread. And here we are.',
                'Now I bake bread every day. The week has a rest day though. Every farming society invented the week. Rest is important. Bread is more important.']),
        }
    },
    'city': {
        'name': 'City Between the Rivers',
        'sub': 'Mesopotamia, the Tigris-Euphrates valley',
        'era': 'city', 'ambient': 'dust',
        'map': city(),
        'scrolls': [
            'Around 4000 BCE inventions accumulated: bronze, a tin and copper alloy, for tools and weapons, the wheel for carts, and better ways of using horses.',
            'Civilizations had larger cities, which could not feed themselves. So they depended on trade. Professional merchants and urban craftspeople became more important.',
            'All the early civilizations remained agricultural. Most people were still farmers, living in peasant villages.'
        ],
        'exits': {
            '<': {'to': 'village', 'at': '>', 'travel': 'The rift slides back thousands of years, to the first village.'},
            '}': {'to': 'cave', 'at': 'G', 'if': ['shards>=16'], 'name': 'The rift', 'rift': True,
                  'locked': 'A crack of blue light. It will open when you hold 16 time shards.',
                  'travel': 'The rift snaps open. The Painted Beast has broken free of the Lascaux wall. You fall straight into its chamber.'}
        },
        'npcs': {
            '1': npc('Canal Overseer', 'ch1_overseer', talk=[
                {'if': ['!canals_done'], 'mark': True, 'lines': [
                    'Five villages share these canals. Each one wants water first. Nobody wants a flooded house.',
                    'That is why irrigation needs coordination among villages and clear rules about whose land is whose.',
                    'Set the gates so every field gets water and no house floods.'],
                 'do': {'game': 'canals'}},
                {'lines': ['Hammurabi\'s law says: if you are too lazy to keep your dam in good condition and it breaks, you pay for the ruined crops. I love that law.']}
            ]),
            '2': npc('Scribe Teacher', 'ch1_teacher', talk=[
                {'if': ['!scribe_done'], 'mark': True, 'lines': [
                    'Another student? Sit. We write cuneiform: wedge marks pressed into wet clay with a stylus.',
                    'Writing takes years to master. Lazy students get the whip. Or the cage in the square, so everyone can laugh.',
                    'Copy my marks exactly. Watch the tablet.'],
                 'do': {'game': 'cuneiform'}},
                {'lines': ['Because of writing, knowledge piles up instead of being forgotten. Mathematics. Astronomy. Tax records. Mostly tax records.']}
            ]),
            '3': npc('Judge', 'ch1_judge', talk=[
                {'if': ['!court_done'], 'mark': True, 'lines': [
                    'This is a court of King Hammurabi of Babylon. He united Mesopotamia and set down a code of laws.',
                    'The code is carved on a great stone slab. Help me rule on today\'s cases. Pick what the code actually says.'],
                 'quiz': quiz('court', 3, ['Spoken like a true judge of Babylon. Just do not make a mistake, or you pay twelve times the fine.'],
                              {'set': ['court_done'], 'shards': 1, 'note': 'Hammurabi, king of Babylon, united Mesopotamia and issued a code of law carved on a stone slab, which was found in Iran in 1901 CE. Its punishments often depended on social class.'},
                              ['No, no. The code is the code. Study it and come back.'])},
                {'lines': ['Strict rules, harsh punishments. The idea is that everyone knows the law. Even if they do not like it.']}
            ]),
            '4': npc('Merchant', 'ch1_merchant', talk=[
                {'if': ['!merchant_done'], 'mark': True, 'lines': [
                    'A city cannot feed itself, friend. So it trades. Grain in, tools and cloth out. I am the middle. The very profitable middle.',
                    'People are suspicious of merchants. Rude. Let us see if you know the wider world.'],
                 'quiz': quiz('region', 2, ['You know your way around the world. Want a job?'],
                              {'set': ['merchant_done'], 'shards': 1, 'note': 'Villages made most of what they needed, but a few products from outside, like salt, were welcome. Almost all early agricultural societies developed some trade, often surprisingly far-reaching.'},
                              ['You would get lost on the way to the market. Come back later.'])},
                {'lines': ['Writing helps me keep records and send messages over long distances. Also to prove you owe me money.']}
            ]),
            '5': npc('Priest', 'ch1_priest', talk=[
                {'if': ['!priest_done'], 'mark': True, 'lines': [
                    'We honor many gods and goddesses here. Gods of planting, gods of creation, and festivals for the harvest.',
                    'A surplus of grain lets the city support priests like me. And a temple like this one. You are welcome.'],
                 'quiz': quiz('vocab', 2, ['The gods are pleased. Mostly.'],
                              {'set': ['priest_done'], 'shards': 1, 'note': 'Most agricultural societies kept a polytheistic religion, with gods and goddesses of planting and creation, harvest rituals and, with some surplus, a more formal priesthood.'},
                              ['The gods are not pleased. Try again later.'])},
                {'lines': ['Every farming society made a week, so people get rest, worship and a market day. Not always seven days, though.']}
            ]),
            '6': npc('Bronze Smith', 'ch1_smith', talk=[
                {'if': ['!smith_done'], 'mark': True, 'lines': [
                    'Tin plus copper. Melt them together and you get bronze. Harder than copper, better tools, better weapons.',
                    'Do you know what came before what? Bronze is new. Let us test you.'],
                 'quiz': quiz('timeline', 2, ['Good. You know your ages.'],
                              {'set': ['smith_done'], 'shards': 1, 'note': 'Bronze, the wheel for carts, better use of horses and more sophisticated irrigation all came around 4000 BCE, just before the first civilizations.'},
                              ['Wrong order. Go cool off and try again.'])},
                {'lines': ['The wheel is a fine invention. I put my cart on it. Now my cart rolls. My back thanks the wheel.']}
            ]),
            '7': npc('Sulking Student', 'ch1_student', lines=[
                'I spent all morning in the cage. Everyone threw date pits at me. All because I mixed up two wedges.',
                'Only some children, mostly boys, go to scribe school. Lucky me.']),
        }
    }
}

COURT = [
    {'case': 'A judge decides a case, then it turns out he made an error in it. What does the code say?',
     'answer': 'He pays twelve times the fine and is removed from the bench.',
     'wrong': ['He pays back three times the money he took.', 'He is sold for money to replace the ruined corn.']},
    {'case': 'A storm floods a farmer\'s field and the grain fails. He owes a debt for a loan. What does the code say?',
     'answer': 'He washes his debt-tablet in water and pays no interest that year.',
     'wrong': ['He pays twelve times the fine and is removed from the bench.', 'The community must replace what he lost.']},
    {'case': 'A man is too lazy to keep his dam in good condition. It breaks and floods the fields. What does the code say?',
     'answer': 'He is sold for money to replace the corn he ruined.',
     'wrong': ['He washes his debt-tablet in water that year.', 'He pays twelve times the fine and is removed from the bench.']},
    {'case': 'An agent takes money from a merchant, then denies he ever got it. The merchant proves it. What does the code say?',
     'answer': 'The agent pays the merchant three times the money.',
     'wrong': ['He is sold for money to replace the ruined corn.', 'His eye is put out.']},
    {'case': 'A man puts out the eye of another man. What does the code say?',
     'answer': 'His own eye shall be put out.',
     'wrong': ['He pays back three times the sum.', 'He washes his debt-tablet in water.']},
    {'case': 'A robber is never caught. The man he robbed swears to what he lost. What does the code say?',
     'answer': 'The community and its leader replace what was stolen.',
     'wrong': ['The robbed man pays twelve times the fine.', 'He washes his debt-tablet in water.']},
]

WORLD = {
    'name': 'Foundations of the Human Experience',
    'scene': 'Ch1World',
    'start': 'shelter',
    'shardsNeeded': 16,
    'gateAt': 'the deep chamber of Lascaux',
    'zoom': 1.5,
    'intro': 'A rift in time has torn open at the very start of the human story. Help the people of each age, gather 16 time shards, and close the rift. Press J at any time for your journal.',
    'quests': [
        {'id': 'band', 'title': 'The Band at the Rock Shelter', 'steps': [
            {'text': 'Speak with the elder by the hearth', 'done': 'elder_met', 'where': [{'area': 'shelter', 'npc': 'Elder'}]},
            {'text': 'Help the firekeeper make fire', 'done': 'fire_thanks', 'where': [{'area': 'shelter', 'npc': 'Firekeeper'}]},
            {'text': 'Bring the gatherer her three baskets', 'done': 'gather_done', 'where': [{'area': 'shelter', 'kind': 'basket', 'if': ['gather_start'], 'until': 'baskets>=3'}, {'area': 'shelter', 'npc': 'Gatherer'}]},
            {'text': 'Use the torch to chase off three wild animals', 'done': 'hunt_done', 'where': [{'area': 'shelter', 'kind': 'prowler', 'if': ['torch'], 'until': 'scared>=3'}, {'area': 'shelter', 'npc': 'Hunter'}]},
            {'text': 'Talk to the elder about moving on', 'done': 'migrated', 'where': [{'area': 'shelter', 'npc': 'Elder'}]},
            {'text': 'Take the rift to the east', 'done': 'painter_met', 'where': [{'area': 'shelter', 'exit': '>'}]}]},
        {'id': 'cave', 'title': 'The Painted Cave', 'start': 'painter_met', 'steps': [
            {'text': 'Light all eight lamps in the cave', 'done': 'lamps>=8', 'where': [{'area': 'cave', 'kind': 'lamp'}]},
            {'text': 'Talk to the cave painter', 'done': 'painter_done', 'where': [{'area': 'cave', 'npc': 'Cave Painter'}]},
            {'text': 'Follow the rift deeper into the cave', 'done': 'seen_village', 'where': [{'area': 'cave', 'exit': '>'}]}]},
        {'id': 'farm', 'title': 'The First Farmers', 'start': 'seen_village', 'steps': [
            {'text': 'Get seeds from the seed-keeper', 'done': 'seeds', 'where': [{'area': 'village', 'npc': 'Seed-Keeper'}]},
            {'text': 'Plant and harvest all eight plots', 'done': 'harvested>=8', 'where': [{'area': 'village', 'kind': 'plot'}]},
            {'text': 'Tell the seed-keeper about the harvest', 'done': 'seed_done', 'where': [{'area': 'village', 'npc': 'Seed-Keeper'}]},
            {'text': 'Bring the grain to the granary keeper', 'done': 'granary_full', 'where': [{'area': 'village', 'npc': 'Granary Keeper'}]},
            {'text': 'Catch three raiders before they reach the grain', 'done': 'raid_done', 'where': [{'area': 'village', 'kind': 'raider', 'until': 'caught>=3'}, {'area': 'village', 'npc': 'Granary Keeper'}]},
            {'text': 'Take the rift east, to the first cities', 'done': 'seen_city', 'where': [{'area': 'village', 'exit': '>'}]}]},
        {'id': 'goats', 'title': 'Goats, Eventually', 'start': 'goats_start', 'steps': [
            {'text': 'Drive four goats into the pen', 'done': 'goats_done', 'where': [{'area': 'village', 'kind': 'goat', 'until': 'penned>=4'}, {'area': 'village', 'npc': 'Herder'}]}]},
        {'id': 'city', 'title': 'The First Civilization', 'start': 'seen_city', 'steps': [
            {'text': 'Fix the canal gates for the overseer', 'done': 'canals_done', 'where': [{'area': 'city', 'npc': 'Canal Overseer'}]},
            {'text': 'Pass the scribe school', 'done': 'scribe_done', 'where': [{'area': 'city', 'npc': 'Scribe Teacher'}]},
            {'text': 'Help judge cases in Hammurabi\'s court', 'done': 'court_done', 'where': [{'area': 'city', 'npc': 'Judge'}]}]},
    ],
    'court': COURT,
    'areas': AREAS,
}
AREAS['village']['enter'] = {'set': ['seen_village']}
AREAS['city']['enter'] = {'set': ['seen_city']}

# Opening cutscene (plays with the Chapter 1 story track). Facts from 1.1 and the Pecos fire kit.
INTRO = [
    {'bg': 'shelter', 'time': 'dusk', 'title': 'About 10,000 BCE', 'sub': 'A rock shelter by the Pecos River',
     'cam': {'from': [150, 110, 1.3], 'to': [250, 106, 1.0], 'dur': 9000},
     'actors': [{'sprite': 'ch1_elder', 'x': 70, 'id': 'elder'},
                {'sprite': 'ch1_firekeeper', 'x': 128, 'id': 'keeper'},
                {'sprite': 'ch1_gatherer', 'x': 250, 'id': 'gath', 'from': 'right'},
                {'sprite': 'ch1_hunter', 'x': 310, 'id': 'hunt', 'from': 'right'}],
     'lines': [
         {'text': 'Long ago, small bands of people lived by hunting animals and gathering seeds, nuts and berries.'},
         {'text': 'Hunting and gathering needed a lot of space, so bands were widely scattered across the land.',
          'do': [{'at': 400, 'do': 'hop', 'who': 'gath'}]}]},
    {'bg': 'shelter', 'time': 'night', 'cut': 'fade',
     'cam': {'from': [120, 120, 1.5], 'to': [140, 118, 1.35], 'dur': 7000},
     'actors': [{'sprite': 'ch1_firekeeper', 'x': 112, 'id': 'keeper2', 'from': 'left'},
                {'sprite': 'ch1_fire', 'x': 152, 'id': 'fire', 'hidden': True, 'scale': 2},
                {'sprite': 'ch1_prowler', 'x': 230, 'id': 'wolf', 'flip': True, 'from': 'right', 'scale': 2}],
     'lines': [
         {'speaker': 'Firekeeper', 'who': 'keeper2', 'text': 'Twirl the yucca stalk fast enough and you get smoke, then sparks, then embers.',
          'do': [{'at': 900, 'do': 'sparkle', 'x': 152, 'y': 164}, {'at': 1700, 'do': 'show', 'who': 'fire'}, {'at': 1750, 'do': 'sfx', 'name': 'pickup'}]},
         {'speaker': 'Firekeeper', 'who': 'keeper2', 'text': 'Fire keeps us warm, cooks our food, and keeps the animals away.',
          'do': [{'at': 300, 'do': 'emote', 'who': 'wolf', 'mark': '!'}, {'at': 900, 'do': 'exit', 'who': 'wolf', 'side': 'right'}]}]},
    {'bg': 'rift', 'cut': 'flash',
     'props': [{'kind': 'rift', 'x': 300, 'y': 112, 'id': 'rift'}],
     'actors': [{'sprite': 'ch1_elder', 'x': 120, 'id': 'elder3', 'from': 'left'}],
     'lines': [
         {'speaker': 'Elder', 'who': 'elder3', 'text': 'The sky is splitting open! What is that light?',
          'do': [{'at': 500, 'do': 'rift', 'prop': 'rift'}, {'at': 600, 'do': 'shake', 'amt': 3, 'dur': 900}]},
         {'text': 'A rift in time has torn open at the very start of the human story.'},
         {'text': 'Help the people of each age, gather 16 time shards, and close the rift.',
          'do': [{'at': 300, 'do': 'emote', 'who': 'elder3', 'mark': '?'}]}]},
]

VOCAB = [
    ('Paleolithic Age', 'The Old Stone Age: crude stone tools and hunting and gathering'),
    ('Neolithic Age', 'The New Stone Age, when tools became more precise and farming began'),
    ('Homo sapiens sapiens', 'Our own species of human, which spread over the whole world'),
    ('Hunting and gathering', 'Getting food by hunting animals and gathering seeds, nuts and berries'),
    ('Neolithic Revolution', 'The changes in tools and ways of life that led to agriculture'),
    ('Agriculture', 'Regular planting of grain and other crops, plus domesticated animals'),
    ('Domestication', 'Taming animals like sheep, pigs and goats to raise for food and work'),
    ('Nomadic herding', 'A way of life moving herds of horses, cattle or camels from place to place'),
    ('Surplus', 'Extra food beyond what people need right away, which can be stored'),
    ('Patriarchy', 'A system in which women are treated as inferior and men hold authority'),
    ('Civilization', 'A complex society with cities, a government, trade and usually writing'),
    ('Civilis', 'Latin word meaning of the citizens, the root of the word civilization'),
    ('Barbarians', 'What the Greeks called all outsiders who did not share their culture'),
    ('Mesopotamia', 'The land between the Tigris and Euphrates rivers, in present-day Iraq'),
    ('Cuneiform', 'Writing made by pressing a wedge-shaped stylus into clay tablets'),
    ('Bronze', 'A mix of tin and copper used for tools and weapons'),
    ('Code of Hammurabi', 'Babylonian laws carved on a stone slab, setting crimes and punishments'),
    ('Polytheism', 'Belief in many gods and goddesses'),
    ('Bureaucracy', 'Officials who keep records and staff courts and tax collection'),
    ('Irrigation', 'Canals and ditches that bring river water to farm fields'),
    ('Potter\'s wheel', 'A spinning tool for shaping clay pots that store farm products'),
    ('Peasant villages', 'Farming communities that were centers of local governance'),
    ('The week', 'A cycle of days giving rest from work, worship and a market day'),
]

TIMELINE = [
    ('First human species appears', -2500000),
    ('Humans spread to Asia and Europe', -600000),
    ('Homo sapiens begins migrating', -300000),
    ('Humans develop elaborate speech', -100000),
    ('People cross land bridge to Alaska', -25000),
    ('Lascaux cave paintings are made', -12500),
    ('Farming begins near the Black Sea', -9000),
    ('Rice farming in southern China', -7000),
    ('Potter\'s wheel is introduced', -6000),
    ('Corn farming in Central America', -5000),
    ('Bronze and the wheel come into use', -4000),
    ('Cuneiform writing begins', -3500),
    ('Ptah Hotep writes on patriarchy', -2000),
    ('Hammurabi rules Babylon', -1792),
    ('Civilization in Central America', -1500),
    ('China is at most 12 percent urban', 1200),
    ('Hammurabi\'s code found in Iran', 1901),
]

REGIONS = [
    ('Where humans first evolved', 'Africa'),
    ('Ethiopian civilization', 'Africa'),
    ('Nile River civilization', 'Africa'),
    ('Farming near the Black Sea', 'Middle East'),
    ('Jericho, an early town', 'Middle East'),
    ('Cuneiform writing', 'Middle East'),
    ('Code of Hammurabi', 'Middle East'),
    ('Tigris-Euphrates valley', 'Middle East'),
    ('Lascaux cave paintings', 'Europe'),
    ('Farming spread by migrants', 'Europe'),
    ('Greeks naming barbarians', 'Europe'),
    ('Rice farming', 'East Asia'),
    ('Northern China civilization', 'East Asia') if len('Northern China civilization') <= 26 else ('Northern China cities', 'East Asia'),
    ('At most 12 percent urban', 'East Asia'),
    ('Pecos River fire kits', 'Americas'),
    ('Corn farming', 'Americas'),
    ('Coastal route to Chile', 'Americas'),
    ('Indus Valley civilization', 'South Asia'),
    ('Hinduism takes form', 'South Asia'),
]

CAUSE = [
    ('A region reaches the number of people it can feed', 'Some people move on into new areas, and migration spreads humans'),
    ('Fire is used for cooking', 'Early humans can eat a wider variety of foods, especially animal protein'),
    ('Hunting and gathering needs a lot of space', 'People are widely scattered across the land in small bands'),
    ('Groups live far apart for thousands of years', 'Each region develops its own languages, values and habits'),
    ('People bake bread from gathered grains', 'They may have looked for ways to get more grains like barley and wheat'),
    ('Agriculture produces a much larger food supply', 'Larger populations grow, with a bit of surplus for other activities'),
    ('Farmers settle in crowded villages', 'Contagious diseases spread more easily'),
    ('Farmers store surplus food', 'Raiders are attracted and war becomes more common'),
    ('Farming demands harder work', 'Farming societies imagine a golden age in the past, free from labor'),
    ('Powerful people gather large landholdings', 'Inequality becomes a lasting part of the human condition'),
    ('Birth rates rise and men oversee grain growing', 'Women are more often confined to household activities'),
    ('Agriculture has many drawbacks', 'Some groups resist it and agriculture spreads slowly'),
    ('Farming regions have more people than their neighbors', 'Agriculture spreads by migration, size and force'),
    ('Families need children to help with the work', 'Birth rates rise to an average of seven to eight children'),
    ('Hard work leaves little rest', 'Agricultural societies introduce the idea of the week'),
    ('Villages need a few outside goods like salt', 'Almost all farming societies develop some trade'),
    ('Irrigation in the Tigris-Euphrates grows complex', 'Villages must coordinate and define property rights more clearly'),
    ('Cities grow too big to feed themselves', 'Trade grows, and merchants and craftspeople become important'),
    ('Governments and merchants need to keep records', 'Writing develops, beginning with cuneiform'),
    ('Writing lets knowledge be stored', 'Knowledge accumulates and mathematics and astronomy improve'),
    ('Writing takes years to master', 'Students face strict discipline, like whipping or public cages'),
    ('Egypt expands south along the Nile', 'The first government in Ethiopia is stimulated'),
    ('A society gains a surplus of food', 'It supports priests, religious buildings and new inventions'),
    ('Hunters and gatherers see signs of trouble', 'They usually just move away instead of fighting'),
]


def check_text(s, where):
    if '—' in s or '–' in s or ';' in s:
        sys.exit(f'Forbidden dash or semicolon in {where}: {s}')


def walk_text(o, where='world'):
    if isinstance(o, str):
        check_text(o, where)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            walk_text(v, where)
    elif isinstance(o, dict):
        for k, v in o.items():
            if k != 'map':
                walk_text(v, where + '.' + k)


def check_map(name, a):
    rows = a['map']
    assert len(rows) == H, (name, len(rows))
    for r in rows:
        assert len(r) == W, (name, r)
    known = TILES | set('@*wGpqtuae') | set(a.get('npcs', {})) | set(a.get('exits', {})) | set(a.get('items', {})) | set(a.get('props', {}))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            assert ch in known, (name, x, y, ch)
    # reachability from the start (or the first exit) over walkable tiles
    def walkable(ch):
        return ch not in SOLID and ch not in set(a.get('props', {}))
    starts = [(x, y) for y, r in enumerate(rows) for x, ch in enumerate(r) if ch == '@'] or \
             [(x, y) for y, r in enumerate(rows) for x, ch in enumerate(r) if ch in a.get('exits', {})]
    seen = set(starts)
    q = deque(starts)
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < W and 0 <= ny < H and (nx, ny) not in seen and walkable(rows[ny][nx]):
                seen.add((nx, ny))
                q.append((nx, ny))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in GROUND or ch in SOLID or ch in 'wp':
                continue
            if ch in 'qe' or ch in a.get('npcs', {}):
                # you only need to stand next to these
                if not any((x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))) and (x, y) not in seen:
                    sys.exit(f'{name}: {ch} at {x},{y} cannot be reached')
                continue
            if (x, y) not in seen:
                sys.exit(f'{name}: {ch} at {x},{y} cannot be reached')
    shards = sum(r.count('*') for r in rows)
    assert shards == len(a.get('scrolls', [])), (name, 'shards vs scrolls', shards, len(a.get('scrolls', [])))


def main():
    for name, a in AREAS.items():
        check_map(name, a)
    walk_text(WORLD)
    vocab = [{'term': t, 'definition': d} for t, d in VOCAB]
    for v in vocab:
        assert len(v['term']) <= 24 and len(v['definition']) <= 75, v
    timeline = [{'event': e, 'year': y} for e, y in TIMELINE]
    assert len({t['year'] for t in timeline}) == len(timeline)
    for t in timeline:
        assert len(t['event']) <= 34, t
    regions = [{'term': t, 'region': r} for t, r in REGIONS]
    for r in regions:
        assert len(r['term']) <= 26 and len(r['region']) <= 16, r
    cause = [{'cause': c, 'effect': e} for c, e in CAUSE]
    for c in cause:
        assert len(c['cause']) <= 62 and len(c['effect']) <= 75, c
    for blob in (vocab, timeline, regions, cause, COURT):
        walk_text(blob, 'questions')
    # shard count: quest rewards plus scrolls must cover what the gate needs
    total = sum(len(a.get('scrolls', [])) for a in AREAS.values())
    total += json.dumps(WORLD).count('"shards": 1')
    total += 1   # the eight cave lamps together give one
    assert total >= WORLD['shardsNeeded'], ('not enough shards', total)
    chapter = {
        'id': 'ch1-foundations',
        'title': 'Chapter 1: Foundations of the Human Experience',
        'boss': {'name': 'The Painted Beast', 'hp': 1800, 'sprite': 'ch1_beast'},
        'storyMusic': 'ch1_story',
        'cutscenes': {'intro': INTRO},
        'vocab': vocab, 'timeline': timeline, 'regions': regions, 'causeEffect': cause,
        'world': WORLD,
    }
    out = os.path.join(ROOT, 'data', 'chapters', 'ch1-foundations.json')
    with open(out, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(chapter, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print('wrote', out, f'({total} shards available, {WORLD["shardsNeeded"]} needed)')
    for name, a in AREAS.items():
        print('\n' + name)
        print('\n'.join(a['map']))


if __name__ == '__main__':
    main()
