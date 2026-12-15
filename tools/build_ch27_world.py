"""Builds data/chapters/ch27-latin-america.json.

Every place, person and fact follows Chapter 27 of Stearns, World
Civilizations, in our own words.    python tools/build_ch27_world.py

The "c27" block of each area is read only by src/chapters/ch27: walls (kind,
x, y, w, h), decor, moving things, stations, co-op spots and people.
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
OUT = 'ch27-latin-america.json'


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

    def land(self, ch, ax, ay, half=3, up=4):
        """One of the big tiles (& % $): an X footprint with the tile at the bottom middle."""
        self.rect(ax - half, ay - up, half * 2 + 1, up + 1, 'X')
        self.g[ay][ax] = ch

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




# ==========================================================================
# Map helpers for chapter 27
# ==========================================================================

class Map(Map):
    def __init__(self, w, h, fill='.'):
        super().__init__(w, h, fill)
        self.walls, self.moving, self.stations, self.coop = [], [], [], []

    def deco(self, sprite, ax, ay, half=0, up=0, solid=True, dx=0, cond=None, stand=False):
        """A painted picture anchored bottom-centre on tile (ax, ay). Its footprint blocks walking.
        cond: shown only while these flags hold. stand: not solid but still drawn upright."""
        if solid: self.rect(ax - half, ay - up, half * 2 + 1, up + 1, 'X')
        d = [sprite, ax, ay]
        o = {}
        if dx: o['dx'] = dx
        if not solid and not stand: o['flat'] = True
        if cond: o['if'] = cond
        if o: d.append(o)
        self.decor.append(d)

    def wall(self, kind, x, y, w=1, h=1):
        self.rect(x, y, w, h, 'X')
        self.walls.append([kind, x, y, w, h])

    def frame(self, kind, gaps=()):
        """Walls all round, leaving the exit cells open."""
        for y in range(self.h):
            for x in range(self.w):
                edge = x in (0, self.w - 1) or y in (0, self.h - 1)
                if edge and (x, y) not in gaps and self.g[y][x] != '~': self.wall(kind, x, y)

    def exit(self, ch, cells):
        for x, y in cells: self.g[y][x] = ch

    def flat(self, sprite, *spots):
        for x, y in spots: self.decor.append([sprite, x, y, {'flat': True}])

    def move(self, kind, x, y, extra=None):
        self.moving.append([kind, x, y] + ([] if extra is None else [extra]))

    def idle(self, *spots):
        """People who stand about: ((x, y), sprite). They block walking like anyone else."""
        for (x, y), sprite in spots:
            self.rect(x, y, 1, 1, 'X'); self.move('idle', x, y, [sprite])


def side(x, ys): return [(x, y) for y in ys]


def P(key, name, sprite, *talk): return key, NPC(name, sprite, list(talk))


def NPC_AT(key, name, sprite, hide, *talk):
    """A person who leaves the scene once the flags in hide hold."""
    return key, NPC(name, sprite, list(talk), hideIf=hide)


def S(lines, cond, note=None, flag=None, count=None, shard=0, mod=None, set=(), mark=True):
    """A line that matters. flag sets one flag, count adds to a counter."""
    do = {}
    if flag or set: do['set'] = ([flag] if flag else []) + list(set)
    if count: do['add'] = {count: 1}
    if note: do['note'] = note
    if shard: do['shards'] = shard
    if mod: do['mod'] = mod
    return T(lines, cond, mark, do or None)


def quiz(lines, cond, flag, win, kind='vocab'):
    return T(lines, cond, True, quiz=Q(kind, [win], {'set': [flag], 'shards': 1}, 'Not quite. Ask me again.'))


def give(kind, line, job, done):
    return (S([line], [job, '!' + done, '!carrying'], mod='carry:' + kind),
            T(['Get those where they belong first.'], ['carrying']))


# ==========================================================================
# 1. Mexico City, 2000: the mural plaza (the hub of the chapter)
# ==========================================================================

def plaza():
    m = Map(44, 28)
    m.rect(1, 13, 42, 2, ','); m.rect(21, 1, 2, 26, ',')
    m.rect(3, 9, 5, 3, ':'); m.rect(35, 17, 6, 3, ':')
    m.rect(1, 23, 42, 3, '_')
    # height: the palace and the church stand on stone platforms with steps, the fountain on a dais
    m.rect(5, 2, 15, 6, '='); m.rect(11, 7, 3, 1, 's')
    m.rect(36, 5, 7, 5, '='); m.rect(38, 10, 3, 1, 's')
    m.rect(19, 8, 5, 3, '=')
    for x, y in ((24, 3), (39, 3), (2, 20), (28, 20), (14, 11), (30, 15)):   # raised planters with agaves
        m.rect(x, y, 2, 1, ':')
    gaps = side(0, (13, 14)) + side(43, (13, 14)) + [(21, 0), (22, 0), (21, 27), (22, 27)]
    m.frame('stucco', gaps=gaps)
    m.exit('p', side(0, (13, 14))); m.exit('u', side(43, (13, 14)))
    m.exit('q', [(21, 0), (22, 0)]); m.exit('x', [(21, 27), (22, 27)])
    m.deco('c27_palace', 12, 6, half=5, up=3)
    m.deco('c27_mural_blank', 32, 5, half=4, up=1, cond=['!mural_played'])
    m.deco('c27_mural', 32, 5, half=4, up=1, cond=['mural_played'], solid=False, stand=True)
    m.deco('c27_scaffold', 29, 7, half=1, cond=['!mural_played'])
    m.deco('c27_fountain', 21, 10, half=1, up=1)
    m.deco('c27_church', 39, 9, half=2, up=3)
    m.deco('c27_stall', 6, 22, half=1, up=1); m.deco('c27_stall2', 12, 22, half=1, up=1)
    m.deco('c27_coffeestall', 31, 22, half=1, up=1); m.deco('c27_stall', 37, 22, half=1, up=1)
    for x, y in ((4, 17), (17, 10), (26, 10), (40, 20)): m.deco('c27_jacaranda', x, y)
    for x, y in ((19, 12), (24, 12), (19, 16), (24, 16)): m.deco('c27_lamp', x, y)
    m.deco('c27_bench', 9, 16, half=1); m.deco('c27_bench', 34, 16, half=1)
    m.deco('c27_agave', 3, 6); m.deco('c27_agave', 41, 16)
    for x, y in ((24, 3), (39, 3), (2, 20), (28, 20), (14, 11), (30, 15)): m.deco('c27_agave', x, y)
    for x, y in ((2, 12), (32, 17), (2, 2)): m.deco('c27_jacaranda', x, y)
    m.deco('c27_stall2', 17, 22, half=1, up=1); m.deco('c27_stall', 25, 22, half=1, up=1)
    m.deco('c27_crates', 2, 22, half=1); m.deco('c27_crates', 41, 22, half=1); m.deco('c27_crates', 27, 7, half=1)
    m.deco('c27_bench', 12, 11, half=1); m.deco('c27_bench', 25, 16, half=1)
    for x, sprite in ((6, 'c27_student'), (12, 'c27_lady'), (18, 'c27_reader'), (25, 'c27_coffee_woman'), (31, 'c27_teacher'), (37, 'c27_market')):
        m.rect(x, 23, 1, 1, 'X'); m.move('idle', x, 23, [sprite])    # shoppers at the stalls
    for (x, y), sprite in (((11, 18), 'c27_obrero'), ((12, 18), 'c27_family'), ((29, 11), 'c27_teacher'), ((30, 11), 'c27_weaver'), ((36, 12), 'c27_lady')):
        m.rect(x, y, 1, 1, 'X'); m.move('idle', x, y, [sprite])    # people out in the plaza
    m.move('crowd', 2, 14, ['c27_student', 18]); m.move('crowd', 41, 13, ['c27_reader', 25]); m.move('crowd', 24, 20, ['c27_coffee_woman', 37])
    m.flat('c27_marigolds', (14, 18), (30, 18), (8, 12))
    m.flat('c27_petals', (5, 18), (18, 11), (27, 11), (39, 21))
    m.flat('c27_tiles', (21, 20), (10, 14), (33, 14))
    m.flat('c27_splat', (31, 8), (34, 7))
    m.move('fountain', 21, 9); m.move('flag', 12, 2); m.move('petals', 17, 9); m.move('petals', 26, 9)
    m.move('crowd', 2, 24, ['c27_painter', 15]); m.move('crowd', 41, 25, ['c27_voter', 27])
    m.who('muralist', 32, 8); m.who('vendor', 9, 20); m.who('pri', 12, 8); m.who('student', 5, 11)
    m.who('zapatista', 38, 15); m.who('voter', 27, 18); m.who('painter', 16, 19)
    m.put(4, 4, 'G')
    m.put(2, 25, '*'); m.put(41, 2, '*'); m.put(41, 25, '*')
    m.put(21, 17, '@')
    m.stations = [{'at': [29, 8], 'name': 'the scaffold', 'id': 'scaffold'}]
    return m


PLAZA = dict([
    P('muralist', 'Muralist', 'c27_muralist',
      S(["Welcome to Mexico City, the year 2000. After the 1910 revolution, painters covered public walls with huge murals.",
         "Murals are grand, but costly and slow. Mine is still blank. First, listen to this city."], ['!c27_mur_met'],
        'After the Mexican Revolution of 1910, artists used public murals to carry political ideas to everyone. Murals were grand, but costly and slow to make.', 'c27_mur_met'),
      S(["Now you have heard Mexico. Fetch my paint pots from the vendor in the market."], ['c27_voices>=3', '!c27_paint_job'], flag='c27_paint_job'),
      S(["Paint on the scaffold. Now go and see the rest of Latin America, then come back and tell my wall what you saw.",
         "Take this. It fell out of the sky into my brushes."], ['c27_paint_done', '!c27_plaza_done'],
        'From the 1940s until 2000 the PRI controlled Mexico. Students killed in 1968, the Zapatista rising of 1994 and charges of corruption slowly broke its hold.', 'c27_plaza_done', shard=1),
      S(["You have walked through five places and fifty years. Now paint what each movement stood for."], ['c27_rio_done', '!mural_played'], mod='game:mural'),
      S(["There it is. Reform, revolution, fear and new voices, all on one wall.",
         "One last stone from the sky. The rift is calling you, in the corner of the plaza."], ['mural_played', '!c27_final'],
        'Latin America kept searching for a path between reform and order, using Catholic, Marxist and capitalist ideas. By the 1990s democratic government had spread across the region.', 'c27_final', shard=1),
      T(["Hear three voices: the party official, the woman from 1968 and the visitor from Chiapas."], ['c27_mur_met', 'c27_voices<3']),
      T(["The paint vendor is in the market, south of the fountain."], ['c27_paint_job', '!c27_paint_done']),
      T(["The west road leads to Guatemala. Come back when you have seen it all."], ['c27_plaza_done', '!c27_rio_done']),
      T(["A wall that speaks to everyone. That is what public art is for."])),
    P('pri', 'Party Official', 'c27_pri',
      S(["Our party, the PRI, has run Mexico since the 1940s. Labor, peasants, soldiers and the middle class all sit inside it.",
         "Stability, my friend. Although some say little is left of the revolution."], ['c27_mur_met', '!seen_pri'],
        'The PRI, the Party of the Institutionalized Revolution, brought labor, peasant, military and middle-class groups inside one party and controlled Mexican politics for decades.', 'seen_pri', 'c27_voices'),
      T(["Corruption? Nonsense. Well, perhaps a little. Oil money helped in the 1970s, but debt came in the 1980s."])),
    P('student', 'Woman from 1968', 'c27_student',
      S(["In 1968 I was a student. We protested, and the government answered with guns. Many of my friends were killed.",
         "A one-party state can keep order. It can also crush the people asking questions."], ['c27_mur_met', '!seen_student'],
        'In 1968 Mexico\'s one-party government brutally killed student protesters. It showed how far the PRI would go to keep political stability.', 'seen_student', 'c27_voices'),
      T(["We remember them every year."])),
    P('zapatista', 'Visitor from Chiapas', 'c27_zapatista',
      S(["I come from Chiapas, in the south. Our land is rich, but our people are among the poorest in Mexico.",
         "On January 1, 1994, the day NAFTA began, we rose up. We call ourselves Zapatistas, after Emiliano Zapata."], ['c27_mur_met', '!seen_zapatista'],
        'In 1994 the Zapatistas, a guerrilla movement of mostly Indian people in Chiapas, rose against the government. The state answered with repression and negotiation.', 'seen_zapatista', 'c27_voices'),
      T(["Zapata led the peasants in 1910. Land and justice are still the questions."])),
    P('vendor', 'Paint Vendor', 'c27_vendor',
      *give('paint', "Paint pots, bright as the market. The scaffold is by the big wall, north east.", 'c27_paint_job', 'c27_paint_done'),
      T(["Marigold, terracotta, cobalt. Every color in Mexico."])),
    P('voter', 'Voter, July 2000', 'c27_voter',
      S(["We did it! Vicente Fox of the PAN has won. For the first time in over 70 years the PRI has lost the presidency.",
         "He promised to clean up corruption."], ['!c27_voter_met'],
        'In the 2000 election Vicente Fox of the conservative National Action Party (PAN) won, ending the PRI\'s monopoly. He promised to fight corruption.', 'c27_voter_met'),
      T(["NAFTA tied us closer to the United States. Trade grew, but so did the gap between rich and poor."])),
    P('painter', 'Young Painter', 'c27_painter',
      quiz(["Posters are cheap and quick, murals are slow and grand. Test me on the words of this story."], ['c27_mur_met', '!c27_q1'], 'c27_q1', "Bravo! Have a glowing chip of paint."),
      T(["One day I will paint a whole wall."])),
])


# ==========================================================================
# 2. Guatemala, 1953: banana country by the sea
# ==========================================================================

def coast():
    m = Map(44, 28)
    m.rect(1, 13, 42, 2, ','); m.rect(2, 16, 13, 6, ':'); m.rect(26, 2, 15, 6, '_')
    m.rect(0, 24, 44, 4, '~'); m.rect(34, 22, 3, 4, 'v')
    m.rect(6, 3, 9, 6, '_'); m.rect(9, 9, 3, 1, 's')     # the finca stands on a stone terrace with steps
    m.rect(23, 19, 11, 5, 'v')                           # the fruit company's loading dock
    m.frame('adobe', gaps=side(43, (13, 14)))
    m.exit('e', side(43, (13, 14)))
    m.deco('c27_finca', 10, 7, half=3, up=2)
    m.deco('c27_hut', 20, 6, half=1, up=1); m.deco('c27_hut', 38, 11, half=1, up=1)
    m.deco('c27_warehouse', 28, 22, half=4, up=2)
    m.deco('c27_truck', 37, 18, half=2, up=1)
    m.deco('c27_coffeestall', 18, 10, half=1, up=1)
    for x in (3, 7, 11):
        for y in (17, 20): m.deco('c27_banana', x, y)
    for x in (28, 32, 36, 40):
        for y in (3, 6): m.deco('c27_coffee', x, y)
    for x, y in ((2, 3), (16, 3), (41, 21), (22, 22)): m.deco('c27_palm', x, y)
    m.deco('c27_agave', 24, 10); m.deco('c27_agave', 31, 16)
    m.deco('c27_crates', 24, 23, half=1); m.deco('c27_crates', 33, 20)     # bananas waiting for the ships
    m.deco('c27_palm', 24, 2); m.deco('c27_palm', 14, 11); m.deco('c27_bench', 3, 10, half=1)
    m.idle(((28, 23), 'c27_cutter'), ((31, 23), 'c27_cutter'), ((12, 10), 'c27_planter'), ((22, 11), 'c27_family'), ((23, 12), 'c27_cutter'),
           ((30, 4), 'c27_coffee_woman'), ((38, 4), 'c27_family'), ((4, 11), 'c27_student'))
    m.flat('c27_grass', (18, 20), (24, 16), (17, 16), (19, 21), (27, 17))
    m.flat('c27_grass', (19, 18), (21, 19), (23, 17), (20, 16))
    m.flat('c27_puddle', (8, 14), (30, 13))
    m.move('smoke', 13, 3); m.move('washing', 23, 5); m.move('boat', 8, 25); m.move('boat', 20, 26, 2)
    m.move('crowd', 2, 14, ['c27_weaver', 13]); m.move('crowd', 40, 13, ['c27_coffee_woman', 30])
    m.who('arbenz', 25, 12); m.who('coffee', 18, 11); m.who('campesino', 16, 20); m.who('teacher', 5, 12)
    m.who('foreman', 29, 18); m.who('poet', 40, 8); m.who('weaver', 33, 10)
    m.put(4, 2, '*'); m.put(41, 3, '*'); m.put(2, 22, '*')
    m.stations = [{'at': [21, 18], 'name': 'the unused land', 'id': 'fallow'}]
    return m


COAST = dict([
    P('arbenz', 'Jacobo Arbenz', 'c27_arbenz',
      S(["Guatemala, 1953. I am President Arbenz, chosen in a free election. Most of our people are Indian, poor and cannot read.",
         "A few own the land, and the economy hangs on coffee and bananas. Talk to the coffee seller first."], ['!c27_gt_met'],
        'Guatemala was mostly Indian and mostly illiterate, with poor health. Land and wealth were very unequal, and the economy hung on coffee and banana prices.', 'c27_gt_met'),
      S(["Now my hardest choice. Big estates leave land unused while families go hungry. Decide with me."], ['c27_stake_done', '!reform_played'], mod='game:reform'),
      S(["We gave unused land to the people who work it. But news comes of an army gathering across the border.",
         "In 1954 it will invade with help from the CIA, and the reform will be turned back. Take this, and remember us."], ['reform_played', '!c27_coast_done'],
        'In 1954 a force organized with help from the U.S. Central Intelligence Agency invaded Guatemala. Arbenz fell and the new regime turned back the land reform.', 'c27_coast_done', shard=1),
      T(["The coffee seller will show you how prices swing."], ['c27_gt_met', '!market_played']),
      T(["Help the campesino stake out the unused land by the road."], ['market_played', '!c27_stake_done']),
      T(["North through Mexico, then over the sea to Cuba. Its revolution will last."], ['c27_coast_done']),
      T(["Roads, power stations, land. Guatemala must stand on its own feet."])),
    P('coffee', 'Coffee Seller', 'c27_coffee_woman',
      S(["One year coffee sells high and we eat. Next year the price falls far away, and we go hungry.",
         "Run my stall for a season and you will see."], ['c27_gt_met', '!market_played'], mod='game:market'),
      T(["You felt it. Prices made in other countries rule our lives."], ['market_played']),
      T(["Talk to the president first. He is by the road."])),
    P('campesino', 'Campesino', 'c27_campesino',
      *give('stake', "Stakes to mark the unused land. It is just over there, along the road.", 'market_played', 'c27_stake_done'),
      quiz(["I never went to school, but I know which way things go. Do you? Answer me true."], ['c27_gt_met', '!c27_q2'], 'c27_q2', "You know your causes. Take this, it was in my field.", kind='cause'),
      T(["Land to the people who work it. That is all we ask."])),
    P('teacher', 'Village Teacher', 'c27_teacher',
      S(["In 1944 workers and the middle class elected Juan José Arévalo. He called his program spiritual socialism.",
         "Land reform, better rights for workers. And a fierce pride in our nation."], ['!c27_teach_met'],
        'In 1944 a middle-class and labor coalition elected Juan José Arévalo. His "spiritual socialism" brought land reform and better rights for rural and industrial workers.', 'c27_teach_met'),
      T(["Arbenz goes further than Arévalo did."])),
    P('foreman', 'United Fruit Foreman', 'c27_foreman',
      S(["United Fruit is the biggest company in this country. We hold huge reserves of land, most of it unused.",
         "Now Arbenz wants almost half a million acres of it. Washington will hear about this."], ['!c27_uf_met'],
        'Arbenz\'s 1953 move to take unused estate land threatened United Fruit with the loss of almost half a million acres. The U.S. feared "communist" influence.', 'c27_uf_met'),
      T(["Our ships, our railways, our docks."])),
    P('poet', 'Pablo Neruda', 'c27_poet',
      S(["I am a poet from Chile. I wrote The United Fruit Co. about companies that turn lands into banana republics.",
         "Governments that serve the company, not the people."], ['!c27_poet_met'],
        'Chilean poet Pablo Neruda\'s poem "The United Fruit Co." (1950) attacked dictators and foreign companies that made Central America into "banana republics."', 'c27_poet_met'),
      T(["Before 1933 the United States sent troops into the region more than 30 times."])),
    P('weaver', 'Weaver', 'c27_weaver',
      S(["My family has woven these patterns for longer than anyone remembers.",
         "Later, soldiers will come to Indian villages like mine. Do not forget us."], ['!c27_weaver_met'],
        'After 1954 military governments failed to fix Guatemala\'s problems. A guerrilla war grew, and brutal repression fell hardest on rural Indian villages.', 'c27_weaver_met'),
      T(["Each color has a meaning."])),
])


# ==========================================================================
# 3. Cuba, 1958 to 1961: the hills, the cane and the new schools
# ==========================================================================

def cuba():
    m = Map(44, 28)
    m.rect(1, 1, 42, 6, 'g'); m.rect(21, 6, 2, 21, ','); m.rect(1, 15, 42, 2, ',')
    m.rect(2, 18, 12, 7, ':'); m.rect(26, 9, 12, 5, '_')
    m.frame('jungle', gaps=[(21, 27), (22, 27)])
    m.exit('e', [(21, 27), (22, 27)])
    m.wall('rock', 14, 2, 6, 2); m.wall('rock', 26, 1, 7, 3); m.wall('rock', 36, 3, 5, 2)
    m.deco('c27_tent', 5, 4, half=1); m.deco('c27_tent', 10, 5, half=1); m.deco('c27_fire', 7, 6)
    m.deco('c27_school', 31, 8, half=2, up=2)
    m.deco('c27_press', 12, 12, half=1)
    m.deco('c27_truck', 16, 9, half=2, up=1)
    for x, y in ((5, 10), (18, 20), (38, 15)): m.deco('c27_posterwall', x, y, half=1)
    m.deco('c27_hut', 36, 22, half=1, up=1); m.deco('c27_hut', 40, 11, half=1, up=1); m.deco('c27_hut', 27, 22, half=1, up=1)
    for x in (3, 6, 9, 12):
        for y in (19, 22): m.deco('c27_cane', x, y)
    for x, y in ((3, 8), (9, 8), (24, 20), (40, 25)): m.deco('c27_palm', x, y)
    m.flat('c27_leaflets', (18, 13), (30, 15), (7, 14), (35, 16))
    m.deco('c27_crates', 19, 8); m.deco('c27_palm', 15, 18); m.deco('c27_palm', 31, 19); m.deco('c27_palm', 42, 8)
    m.idle(((6, 6), 'c27_barbudo'), ((8, 6), 'c27_barbudo'), ((29, 12), 'c27_student'), ((31, 12), 'c27_family'), ((33, 12), 'c27_cutter'),
           ((7, 20), 'c27_cutter'), ((10, 23), 'c27_cutter'), ((35, 19), 'c27_family'))
    m.flat('c27_grass', (35, 5), (24, 4), (4, 1))
    m.move('smoke', 7, 5); m.move('flag', 31, 5); m.move('washing', 33, 20)
    m.move('crowd', 2, 16, ['c27_barbudo', 12]); m.move('crowd', 41, 16, ['c27_cutter', 30])
    m.who('castro', 23, 12); m.who('che', 8, 3); m.who('barbudo', 3, 6); m.who('cutter', 15, 22)
    m.who('alfa', 28, 11); m.who('printer', 10, 11); m.who('family', 33, 23); m.who('planter', 26, 25)
    m.put(2, 2, '*'); m.put(41, 2, '*'); m.put(2, 25, '*')
    m.coop = [
        {'id': 'press', 'mission': 'c27_poster', 'role': 'printer', 'at': [12, 13], 'label': 'pull a print'},
        {'id': 'tray', 'mission': 'c27_poster', 'role': 'paster', 'at': [15, 12], 'label': 'take a poster', 'pic': [15, 11], 'on': 'c27_poster'},
        {'id': 'wall0', 'mission': 'c27_poster', 'role': 'paster', 'at': [5, 11], 'label': 'paste it up', 'pic': [5, 10], 'on': 'c27_poster_up'},
        {'id': 'wall1', 'mission': 'c27_poster', 'role': 'paster', 'at': [18, 21], 'label': 'paste it up', 'pic': [18, 20], 'on': 'c27_poster_up'},
        {'id': 'wall2', 'mission': 'c27_poster', 'role': 'paster', 'at': [38, 16], 'label': 'paste it up', 'pic': [38, 15], 'on': 'c27_poster_up'},
        {'id': 'truck', 'mission': 'c27_class', 'role': 'carrier', 'at': [16, 10], 'label': 'take school supplies'},
        {'id': 'school', 'mission': 'c27_class', 'role': 'carrier', 'at': [31, 9], 'label': 'drop the supplies'},
        {'id': 'fam0', 'mission': 'c27_class', 'role': 'caller', 'at': [36, 23], 'label': 'invite the family'},
        {'id': 'fam1', 'mission': 'c27_class', 'role': 'caller', 'at': [40, 12], 'label': 'invite the family'},
        {'id': 'fam2', 'mission': 'c27_class', 'role': 'caller', 'at': [27, 23], 'label': 'invite the family'},
    ]
    return m


CUBA = dict([
    P('castro', 'Fidel Castro', 'c27_castro',
      S(["Cuba, January 1959. Batista has fled and we have entered Havana! The people cheered in the streets.",
         "Most of what Cuba buys comes from the United States, and sugar is everything. That will change. Talk to Che."], ['!c27_cu_met'],
        'In 1959 Castro\'s rebels took Havana. Cuba then bought about three fourths of its imports from the United States, and its economy rested on sugar.', 'c27_cu_met'),
      S(["Posters on the walls, a school in the hills. Education, health and housing will improve, most of all in the countryside.",
         "But we will not allow opposition. Take this shard. History will judge us."], ['c27_class_done', '!c27_cuba_done'],
        'Cuba\'s revolution greatly improved education, health and housing, above all in neglected rural areas. It also severely restricted basic freedoms and stifled the press.', 'c27_cuba_done', shard=1),
      T(["Che is up in the hills, at the old camp."], ['c27_cu_met', '!barbudos_played']),
      T(["The printer by the press needs hands."], ['barbudos_played', '!c27_poster_done']),
      T(["The volunteer teacher is by the new school."], ['c27_poster_done', '!c27_class_done']),
      T(["In 1961 the United States broke off relations, and Cuba turned to the Soviet Union."])),
    P('che', 'Che Guevara', 'c27_che',
      S(["I am from Argentina. I met Fidel in exile in Mexico, and we came here to fight. Put our story in order."], ['c27_cu_met', '!barbudos_played'], mod='game:barbudos'),
      T(["One day I will try the same thing in Bolivia. It will not go the same way."], ['barbudos_played']),
      T(["Talk to Fidel first. He is down by the road."])),
    P('barbudo', 'Bearded Rebel', 'c27_barbudo',
      S(["They call us the barbudos, the bearded ones. We landed in 1956 with almost nothing.",
         "Students, workers and farm laborers joined us, little by little."], ['!c27_barb_met'],
        'After landing in 1956 the rebels slowly gathered strength in the mountains. By 1958 the 26th of July Movement had support from students, labor and rural workers.', 'c27_barb_met'),
      T(["No shaving until we win. That was the deal."])),
    P('printer', 'Poster Printer', 'c27_printer',
      S(["A mural takes years. A printing press makes a hundred posters a day, in color! It is called lithography.",
         "One of you pulls prints at the press, the other pastes them on 3 walls. Alone? Do both."], ['barbudos_played', '!c27_poster_job'], flag='c27_poster_job'),
      S(["Three walls shouting the news! Posters are how a revolution talks to everybody."], ['c27_poster_done', '!c27_poster_rep'],
        'Revolutionaries in Cuba in the 1960s used posters made by lithography, a cheap color printing process, to carry their message to a broad public.', 'c27_poster_rep', shard=1),
      T(["Press at the press, posters on the walls with the bare boards."], ['c27_poster_job', '!c27_poster_done']),
      T(["That famous Che poster? Drawn by a fashion photographer."])),
    P('alfa', 'Volunteer Teacher', 'c27_alfa',
      S(["The countryside was always left behind. Now we build schools in the hills!",
         "One of you brings 3 loads of supplies from the truck, the other invites 3 families. Alone? Do both."], ['c27_poster_done', '!c27_class_job'], flag='c27_class_job'),
      S(["Supplies in, families coming. Programs like this pulled every part of the country in."], ['c27_class_done', '!c27_class_rep'],
        'Cuba\'s social and educational programs mobilized all sectors of the population and reached long-neglected rural areas.', 'c27_class_rep'),
      T(["Supplies from the truck, invitations to the three huts."], ['c27_class_job', '!c27_class_done']),
      T(["Go and tell Fidel the school is ready."], ['c27_class_done']),
      T(["Before the revolution, Cuba read better than most of the region. The villages did not."])),
    P('cutter', 'Cane Cutter', 'c27_cutter',
      S(["Sugar, sugar, sugar. When the world price falls, all of Cuba feels it.",
         "Later the Soviets will buy our sugar above the world price, and sell us oil cheap."], ['!c27_cut_met'],
        'Cuba never escaped its dependence on sugar. Only Soviet subsidies, paying more for sugar and selling oil cheap, kept its economy going.', 'c27_cut_met'),
      T(["The cane cuts your hands. Wear gloves."])),
    P('family', 'Farm Family', 'c27_family',
      S(["Our children never had a school close by. Now there is one up the path."], ['!c27_fam_met'], flag='c27_fam_met'),
      T(["The cities had doctors. We had to walk for days."])),
    P('planter', 'Old Planter', 'c27_planter',
      quiz(["Foreign properties taken, farms collectivized. My estate is gone. Test me: where did these things happen?"], ['c27_cu_met', '!c27_q3'], 'c27_q3', "Hmph. You are right. Take this.", kind='region'),
      T(["In 1961 exiles landed with American help. It was a disaster for them."])),
])


# ==========================================================================
# 4. Santiago, Chile, 1973: the palace, the radio and the coup
# ==========================================================================

def santiago():
    m = Map(44, 28)
    m.rect(1, 9, 42, 2, ','); m.rect(1, 18, 42, 2, ','); m.rect(3, 21, 10, 5, ':'); m.rect(14, 7, 17, 2, '_')
    m.frame('stone', gaps=side(0, (13, 14)))
    m.exit('e', side(0, (13, 14)))
    m.deco('c27_moneda', 22, 6, half=5, up=3)
    m.deco('c27_block', 5, 7, half=2, up=2); m.deco('c27_block', 38, 7, half=2, up=2); m.deco('c27_block', 34, 16, half=2, up=2)
    m.deco('c27_bank', 25, 16, half=2, up=2)
    m.deco('c27_radio', 11, 12, half=1)
    m.deco('c27_barrier', 16, 11, half=1); m.deco('c27_barrier', 28, 11, half=1)
    m.deco('c27_tank', 40, 13, half=1, cond=['radio_played'])
    m.deco('c27_jacaranda', 6, 22); m.deco('c27_jacaranda', 41, 22)
    m.deco('c27_bench', 9, 24, half=1)
    for x, y in ((14, 17), (30, 17), (2, 17)): m.deco('c27_lamp', x, y)
    m.flat('c27_leaflets', (20, 12), (31, 20), (7, 15), (16, 23), (28, 13))
    for x, y in ((9, 8), (34, 8), (24, 21)): m.deco('c27_lamp', x, y)
    m.deco('c27_jacaranda', 22, 25); m.deco('c27_bench', 30, 24, half=1); m.deco('c27_bench', 17, 22, half=1)
    m.idle(((8, 12), 'c27_obrero'), ((9, 12), 'c27_student'), ((19, 12), 'c27_obrero'), ((35, 21), 'c27_exile'),
           ((20, 21), 'c27_student'), ((21, 21), 'c27_lady'), ((21, 14), 'c27_reporter'))
    m.flat('c27_puddle', (18, 15), (37, 22))
    m.move('flag', 22, 2); m.move('crowd', 2, 19, ['c27_exile', 20]); m.move('crowd', 42, 10, ['c27_reporter', 30])
    m.who('allende', 22, 8); m.who('obrero', 6, 11); m.who('lady', 31, 12); m.who('soldier', 25, 17)
    m.who('announcer', 11, 14); m.who('priest', 8, 20); m.who('reporter', 37, 20)
    m.put(2, 2, '*'); m.put(41, 2, '*'); m.put(41, 25, '*')
    return m


SANTIAGO = dict([
    NPC_AT('allende', 'Salvador Allende', 'c27_allende', ['radio_played'],
      S(["Santiago, Chile, 1973. I was elected in 1970 as a socialist. Land goes to those who farm it, factories to those who work them.",
         "And I keep to the constitution. Talk to the people, then listen to the radio."], ['!c27_cl_met'],
        'Salvador Allende, a socialist elected by a plurality in 1970, pushed land redistribution and worker control of factories, while pledging peaceful change under the constitution.', 'c27_cl_met'),
      T(["Hear the worker, the lady with her shopping and the soldier by the bank."], ['c27_cl_met', 'c27_fear<3']),
      T(["The announcer by the radio kiosk reads the news every morning."], ['c27_fear>=3']),
      T(["The United States is doing all it can to bring my government down."])),
    P('obrero', 'Factory Worker', 'c27_obrero',
      S(["We run the factory now! Popular Unity is with us. Our cry is: a people united will never be defeated!",
         "But the radicals say Allende is too slow, and the bosses say he is too fast."], ['c27_cl_met', '!seen_obrero'],
        'Allende\'s Popular Unity supporters were full of hope. Their motto, "A people united will never be defeated," became a rallying cry for the left across Latin America.', 'seen_obrero', 'c27_fear'),
      T(["United. Never defeated. We hope."])),
    P('lady', 'Worried Shopper', 'c27_lady',
      S(["The buses do not run. Our money is worth nothing abroad. My family is frightened of what Allende will do next.",
         "Castro came to visit, you know. Many of us are afraid Chile will become another Cuba."], ['c27_cl_met', '!seen_lady'],
        'Allende\'s programs, and the encouragement he got from Castro, alarmed conservative and middle-class Chileans. Public transport failed and the currency lost its value.', 'seen_lady', 'c27_fear'),
      T(["Every morning I turn on the radio, afraid of what I will hear."])),
    P('soldier', 'Soldier', 'c27_soldier',
      S(["My orders are to guard this bank. Others guard the gas stations, machine guns ready.",
         "Everyone knows a coup is coming. Nobody knows from which side."], ['c27_cl_met', '!seen_soldier'],
        'In the late summer of 1973 Chile was nearly at a standstill. Soldiers with machine guns guarded banks and gas stations, and everyone expected a coup.', 'seen_soldier', 'c27_fear'),
      T(["Move along, please."], ['!radio_played']),
      T(["The palace has fallen. Curfew tonight."])),
    P('announcer', 'Radio Announcer', 'c27_announcer',
      S(["Good morning, Chile. Every day you turn us on to hear if the coup has come in the night.",
         "Help me pick the true bulletin, morning after morning."], ['c27_fear>=3', '!radio_played'], mod='game:radio'),
      T(["September 11, 1973. The military holds the palace. President Allende died there."], ['radio_played']),
      T(["Talk to people first. Then the news will mean something."])),
    P('priest', 'Parish Priest', 'c27_priest',
      S(["Some clergy now stand with the poor. We call it liberation theology: faith that works for social justice.",
         "Across the region, countries swing between reform and order. Steer the swing with me."], ['radio_played', '!pendulum_played'], mod='game:pendulum'),
      S(["What followed here was almost two decades of repression. About 3,000 killed or disappeared, more than 200,000 sent into exile.",
         "Democracy came back in 1990. Take this. Carry their names with you."], ['pendulum_played', '!c27_chile_done'],
        'Under General Pinochet about 3,000 people were killed or "disappeared," over 80,000 were arrested and over 200,000 went into exile. Chile returned to democracy in 1990.', 'c27_chile_done', shard=1),
      T(["In El Salvador, Archbishop Romero was killed in 1980 for speaking out for reform."], ['c27_chile_done']),
      T(["Listen to the radio first. Then come and see me."])),
    P('reporter', 'Foreign Reporter', 'c27_reporter',
      S(["Chile is not alone. Generals took over in Brazil in 1964, Argentina in 1966 and Peru in 1968.",
         "Match each country with what its rulers did."], ['c27_cl_met', '!regimes_played'], mod='game:regimes'),
      S(["Sharp work. The generals all claimed to stand above politics. Here, something I found in the gutter."], ['regimes_played', '!c27_rep_rep'],
        'In the 1960s and 1970s generals in Brazil, Argentina, Chile and other countries created "bureaucratic authoritarian" regimes, using repression and torture to silence critics.', 'c27_rep_rep', shard=1),
      T(["In 1998 Pinochet was arrested in London. A message that such crimes are not forgotten."]),
      ),
])


# ==========================================================================
# 5. A Rio hillside, 2000s: favela stairs, water and samba
# ==========================================================================

def favela():
    m = Map(44, 28)
    m.rect(1, 20, 42, 6, ','); m.rect(26, 21, 13, 4, '_')
    m.frame('stucco', gaps=[(21, 0), (22, 0)])
    m.exit('e', [(21, 0), (22, 0)])
    m.wall('terrace', 1, 7, 19, 1); m.wall('terrace', 24, 7, 19, 1)
    m.wall('terrace', 1, 13, 7, 1); m.wall('terrace', 11, 13, 21, 1); m.wall('terrace', 35, 13, 8, 1)
    m.wall('terrace', 1, 19, 19, 1); m.wall('terrace', 24, 19, 19, 1)
    m.rect(20, 7, 4, 1, 's'); m.rect(8, 13, 3, 1, 's'); m.rect(32, 13, 3, 1, 's'); m.rect(20, 19, 4, 1, 's')
    for k, x in (('c27_morro', 6), ('c27_morro2', 13), ('c27_morro3', 31), ('c27_morro', 38)): m.deco(k, x, 5, half=2, up=1)
    for k, x in (('c27_morro2', 4), ('c27_morro3', 16), ('c27_morro', 27), ('c27_morro2', 39)): m.deco(k, x, 11, half=2, up=1)
    for k, x in (('c27_morro3', 5), ('c27_morro', 15), ('c27_morro2', 28), ('c27_morro3', 39)): m.deco(k, x, 17, half=2, up=1)
    m.deco('c27_tank', 29, 2, half=1); m.deco('c27_tap', 26, 3)
    m.deco('c27_pump', 12, 24); m.deco('c27_drums', 31, 23)
    m.deco('c27_crates', 4, 23, half=1); m.deco('c27_stall2', 9, 23, half=1, up=1)
    m.deco('c27_palm', 42, 24); m.deco('c27_palm', 2, 3)
    m.flat('c27_grass', (10, 9), (34, 9), (22, 15), (8, 16))
    m.flat('c27_splat', (24, 22), (36, 25), (17, 21))
    m.deco('c27_stall', 40, 22, half=1, up=1); m.deco('c27_crates', 18, 4); m.deco('c27_drums', 36, 10)
    m.idle(((8, 9), 'c27_family'), ((20, 11), 'c27_student'), ((36, 15), 'c27_family'), ((24, 16), 'c27_obrero'),
           ((29, 23), 'c27_dancer'), ((36, 23), 'c27_dancer'), ((38, 24), 'c27_lady'), ((10, 6), 'c27_student'))
    m.move('washing', 9, 2); m.move('washing', 33, 9); m.move('washing', 22, 15)
    m.move('crowd', 27, 24, ['c27_dancer', 37]); m.move('crowd', 2, 21, ['c27_pipekid', 18])
    m.who('organizer', 19, 3); m.who('drummer', 33, 22); m.who('unionist', 35, 9); m.who('reader', 11, 9)
    m.who('market', 7, 21); m.who('dancer', 28, 21); m.who('pipekid', 16, 22)
    m.put(2, 1, '*'); m.put(41, 2, '*'); m.put(41, 25, '*')
    m.coop = [
        {'id': 'pump', 'mission': 'c27_water', 'role': 'pumper', 'at': [13, 24], 'label': 'work the pump'},
        {'id': 'j0', 'mission': 'c27_water', 'role': 'fitter', 'at': [22, 20], 'label': 'fit the pipe joint', 'pic': [23, 20], 'off': 'c27_joint', 'on': 'c27_joint_ok'},
        {'id': 'j1', 'mission': 'c27_water', 'role': 'fitter', 'at': [9, 15], 'label': 'fit the pipe joint', 'pic': [10, 15], 'off': 'c27_joint', 'on': 'c27_joint_ok'},
        {'id': 'j2', 'mission': 'c27_water', 'role': 'fitter', 'at': [21, 9], 'label': 'fit the pipe joint', 'pic': [22, 9], 'off': 'c27_joint', 'on': 'c27_joint_ok'},
        {'id': 'tap', 'mission': 'c27_water', 'role': 'fitter', 'at': [26, 4], 'label': 'open the tap'},
    ]
    return m


FAVELA = dict([
    P('organizer', 'Community Organizer', 'c27_organizer',
      S(["Rio de Janeiro, the 2000s. Millions moved from the countryside to the cities, faster than jobs or houses could grow.",
         "So people built these hillside neighborhoods, the favelas, with their own hands."], ['!c27_rio_met'],
        'Latin America\'s cities grew about three times faster than its population. Many new migrants settled in shantytowns, called favelas in Brazil.', 'c27_rio_met'),
      S(["Nobody pipes water up here, so we do it ourselves. One pumps at the bottom, one fits the joints and opens the tap.",
         "Alone? Pump it full, fit the joints, then run for the tap."], ['c27_rio_met', '!c27_water_job'], flag='c27_water_job'),
      S(["Water on the hill! Working together, we won the services the city never brought. Take this.",
         "Now go and hear the drums."], ['c27_water_done', '!c27_water_rep'],
        'Over time, community cooperation and action in many favelas won basic city services, and some became poorer neighborhoods within the cities.', 'c27_water_rep', shard=1),
      S(["You have seen it all, from 1953 to now. The muralist in Mexico City is waiting for you. Take this."], ['culture_played', '!c27_rio_done'],
        'Between 1900 and 2000 literacy, life expectancy and living standards rose across Latin America, though deep inequality remained.', 'c27_rio_done', shard=1),
      T(["The pump is at the bottom of the hill. The tap is up here by the tank."], ['c27_water_job', '!c27_water_done']),
      T(["The drummer in the square has a game for you."], ['c27_water_rep', '!culture_played']),
      T(["Up the stairs is home. Down the stairs is the whole city."])),
    P('drummer', 'Samba Drummer', 'c27_drummer',
      S(["Samba is Brazilian, with deep African roots. Tango came from Buenos Aires, salsa from the Caribbean.",
         "Catch each beat in the right lane!"], ['c27_water_rep', '!culture_played'], mod='game:culture'),
      T(["Our music went around the world."], ['culture_played']),
      T(["Water first, music after. The organizer is up the hill."])),
    P('unionist', 'Workers Party Activist', 'c27_unionist',
      S(["In 2002 Brazil elected Lula, a working-class man from our Workers Party, the PT.",
         "His policies began to shrink inequality and grow the middle class."], ['!c27_pt_met'],
        'In 2002 Brazilians elected Lula (Luiz Inácio Lula da Silva) of the Workers Party. Despite charges of corruption, his policies began to reduce social inequality.', 'c27_pt_met'),
      T(["Later Dilma Rousseff became Brazil's first female president."])),
    P('reader', 'Book Lover', 'c27_reader',
      S(["I am reading One Hundred Years of Solitude by Gabriel García Márquez. A family in a magic town called Macondo.",
         "Writers call it magical realism. Our real history felt too strange for plain stories."], ['!c27_read_met'],
        'In the 1960s writers like Jorge Luis Borges and Gabriel García Márquez used "magical realism," mixing the real and the fantastic, and won fame worldwide.', 'c27_read_met'),
      T(["In 1922 Brazilian artists held a Modern Art Week in São Paulo, looking for our own style."])),
    P('market', 'Street Vendor', 'c27_market',
      S(["Women could not vote anywhere in Latin America until Ecuador allowed it in 1929. Brazil followed in 1932.",
         "In Peru, Bolivia and Ecuador, market women like me run much of the small trade."], ['!c27_mkt_met'],
        'Ecuador gave women the vote in 1929, Brazil and Cuba in 1932. Most countries followed in the 1940s and 1950s. Market women controlled much small trade in the Andes.', 'c27_mkt_met'),
      T(["In Argentina it took 15 bills in the senate before women won the vote in 1945."])),
    P('dancer', 'Dancer', 'c27_dancer',
      S(["We dance in the square every Saturday. Everybody comes."], ['!c27_dance_met'], flag='c27_dance_met'),
      T(["Samba never gets tired."])),
    P('pipekid', 'Kid with a Wrench', 'c27_pipekid',
      quiz(["I fix pipes and I know my history. Bet you cannot beat me. What does this word mean?"], ['c27_rio_met', '!c27_q4'], 'c27_q4', "No way! OK, you win this shiny thing."),
      T(["Righty tighty, lefty loosey."])),
])

def area(m, people, **a):
    c27 = {'walls': m.walls, 'decor': m.decor, 'moving': m.moving, 'stations': m.stations, 'coop': m.coop, 'people': []}
    if set(m.at) != set(people): raise SystemExit(f'{a["name"]}: people do not match places')
    for key, d in people.items():
        c27['people'].append(dict(d, id=key, at=list(m.at[key])))
    a['map'] = m.rows()
    a['c27'] = c27
    a['clouds'] = False
    return a


def EX(to, at, travel, cond=None, locked=None):
    e = {'to': to, 'at': at, 'travel': travel}
    if cond: e.update({'if': [cond], 'locked': locked})
    return e


AREAS = {
    'plaza': area(plaza(), PLAZA, name='Mexico City, 2000', sub='A plaza of murals and markets',
        scrolls=["From 1945 many Latin American countries tied themselves closer to the world capitalist economy, which left them open to swings in world finance.",
                 "Mexico grew rich on oil in the 1970s. Poor planning, corruption and foreign debt brought trouble again by the 1980s.",
                 "By 2012 Mexico City had more than 20 million people. Latin America was the most urbanized part of the developing world."],
        exits={'p': EX('coast', 'e', "South through the jungle to the Caribbean...\n\nGuatemala, 1953.", 'c27_plaza_done', 'The muralist still needs your help.'),
               'q': EX('cuba', 'e', "Across the sea to an island...\n\nCuba, 1959.", 'c27_coast_done', 'Guatemala first. The road west.'),
               'u': EX('santiago', 'e', "Far south, past the Andes...\n\nSantiago, Chile, 1973.", 'c27_cuba_done', 'Cuba first. The road north.'),
               'x': EX('favela', 'e', "To the hills above a great city...\n\nRio de Janeiro, the 2000s.", 'c27_chile_done', 'Chile first. The road east.')}),
    'coast': area(coast(), COAST, name='Guatemala, 1953', sub='Banana country and a bold reform', ambient='dust',
        scrolls=["In 1951 Arbenz announced plans to improve or nationalize the transport network, the hydroelectric system and other parts of the economy.",
                 "Political life after 1954 was run by a coalition of coffee planters, foreign companies and the army.",
                 "Guatemala's failed reform was a warning: change would meet opposition at home and from abroad."],
        exits={'e': EX('plaza', 'p', 'North, back to Mexico...\n\nThe mural plaza.')}),
    'cuba': area(cuba(), CUBA, name='Cuba, 1959', sub='Bearded rebels and new schools',
        scrolls=["Cuba had about 6 million people, many descended from Spaniards and from Africans enslaved to grow sugar and tobacco.",
                 "Batista returned to power in 1952 with little of the reformer left and a great deal of the dictator.",
                 "In 1962 Soviet nuclear missiles were found in Cuba, and the two superpowers faced off."],
        exits={'e': EX('plaza', 'q', 'Back across the sea...\n\nThe mural plaza.')}),
    'santiago': area(santiago(), SANTIAGO, name='Santiago, Chile, 1973', sub='The radio and the palace',
        scrolls=["Latin America seemed divided between people who wanted radical change and people who wanted no change, or very slow change.",
                 "The Cold War pulled Latin America into the struggle between the U.S.-led West and the communist countries.",
                 "In Argentina the military fought a dirty war, and lost a war with Britain over the Malvinas in 1982."],
        exits={'e': EX('plaza', 'u', 'North again...\n\nThe mural plaza.')}),
    'favela': area(favela(), FAVELA, name='Rio de Janeiro, 2000s', sub='Stairs, water and samba', ambient='dust',
        scrolls=["In 1950 Vargas took over Brazil's petroleum industry. In Argentina, Juan and Evita Perón drew urban workers into politics.",
                 "Hugo Chávez won Venezuela's 1998 election and turned against Washington's economic plans.",
                 "By 2012 women held a quarter of the government minister posts in Latin America."],
        exits={'e': EX('plaza', 'x', 'Down the hill and north...\n\nThe mural plaza.')}),
}


def quest(qid, title, start, *steps):
    q = {'id': qid, 'title': title, 'steps': [{'text': t, 'done': d} for d, t in steps]}
    if start: q['start'] = start
    return q


QUESTS = [
    quest('mexico', 'A Blank Wall', None, ('c27_mur_met', 'Meet the muralist'), ('c27_voices>=3', 'Hear 3 voices of Mexico'),
          ('c27_paint_job', 'Return to the muralist'), ('c27_paint_done', 'Carry paint to the scaffold'), ('c27_plaza_done', 'Report to the muralist')),
    quest('guate', 'Land and Bananas', 'c27_plaza_done', ('c27_gt_met', 'Meet President Arbenz'), ('market_played', 'Run the coffee stall'),
          ('c27_stake_done', 'Stake out the unused land'), ('reform_played', 'Decide the reform with Arbenz'), ('c27_coast_done', 'Report to Arbenz')),
    quest('cuba', 'The Bearded Ones', 'c27_coast_done', ('c27_cu_met', 'Meet Fidel Castro'), ('barbudos_played', "Order the rebels' story"),
          ('c27_poster_done', 'Co-op: print and paste posters'), ('c27_class_done', 'Co-op: open the country school'), ('c27_cuba_done', 'Report to Castro')),
    quest('chile', 'September 11, 1973', 'c27_cuba_done', ('c27_cl_met', 'Meet President Allende'), ('c27_fear>=3', 'Hear 3 Chileans'),
          ('radio_played', 'Listen to the morning radio'), ('pendulum_played', 'Steer the swing with the priest'), ('c27_chile_done', 'Hear what followed')),
    quest('rio', 'Water Up the Hill', 'c27_chile_done', ('c27_rio_met', 'Meet the organizer'), ('c27_water_done', 'Co-op: pipe water up the hill'),
          ('c27_water_rep', 'Return to the organizer'), ('culture_played', 'Play the drums'), ('c27_rio_done', 'Talk to the organizer')),
    quest('finale', 'The Finished Wall', 'c27_rio_done', ('mural_played', 'Paint the mural'), ('c27_final', 'Talk to the muralist')),
    quest('rift', 'Revolution and Reaction', 'c27_mur_met', ('shards>=18', 'Collect 18 time shards'), ('never', 'Enter the rift in the plaza')),
]

VOCAB = [
    ('PRI', 'Party that ruled Mexico from the 1940s until the 2000 election'),
    ('Zapatistas', 'Chiapas rebels of 1994 named for Emiliano Zapata'),
    ('Vicente Fox', 'PAN leader elected president of Mexico in 2000'),
    ('NAFTA', 'Trade agreement that tied Mexico closer to the United States'),
    ('Juan José Arévalo', 'Guatemalan president from 1944 who pursued spiritual socialism'),
    ('Jacobo Arbenz', 'Guatemalan president whose land reform threatened United Fruit'),
    ('United Fruit Company', 'Largest and most important foreign company in Guatemala'),
    ('Banana republics', 'Governments seen as corrupt or serving foreign interests'),
    ('Fulgencio Batista', 'Cuban dictator overthrown by revolution in 1959'),
    ('Fidel Castro', 'Lawyer who led the revolution that made Cuba socialist'),
    ('Che Guevara', 'Argentine revolutionary who fought with Castro and died in Bolivia'),
    ('Barbudos', 'The bearded rebels of the Cuban Revolution'),
    ('Salvador Allende', 'Socialist president of Chile overthrown by the military in 1973'),
    ('Augusto Pinochet', 'General who ruled Chile with harsh repression until 1990'),
    ('Popular Unity', "Allende's movement, with the cry A people united will never be defeated"),
    ('Dirty war', 'Military campaign of torture, arrests and disappearances'),
    ('Liberation theology', 'Catholic thought joining faith with socialist ideas to help the poor'),
    ('Oscar Romero', 'Salvadoran archbishop killed in 1980 for urging social reform'),
    ('Good Neighbor Policy', 'U.S. promise to deal more fairly and stop direct interventions'),
    ('Alliance for Progress', 'U.S. aid program from 1961 meant to head off revolution'),
    ('Juan Perón', 'Argentine populist leader backed by urban workers'),
    ('Getúlio Vargas', 'Brazilian leader whose state took over the petroleum industry'),
    ('Favelas', 'Brazilian shantytowns that grew as people moved to the cities'),
    ('Lula', 'Workers Party leader elected president of Brazil in 2002'),
    ('Magical realism', 'Writing that mixed the real and the fantastic'),
    ('Lithography', 'Cheap color printing process used for revolutionary posters'),
    ('Dilma Rousseff', "Brazil's first female president"),
    ('Pablo Neruda', 'Chilean poet who wrote the poem The United Fruit Co.'),
]

TIMELINE = [('Arévalo elected in Guatemala', 1944), ('Bolivian revolution', 1952), ('Invasion ends Arbenz reforms', 1954),
    ('Rebels land in Cuba', 1956), ('Batista falls', 1959), ('Cuban missile crisis', 1962), ('Military takes over Brazil', 1964),
    ('Allende elected in Chile', 1970), ('Military coup in Chile', 1973), ('Archbishop Romero killed', 1980),
    ('Malvinas War', 1982), ('Zapatista uprising', 1994), ('PRI loses the presidency', 2000), ('Lula elected in Brazil', 2002)]

REGIONS = [('Zapatistas', 'Mexico'), ('PRI', 'Mexico'), ('Vicente Fox', 'Mexico'), ('United Fruit Company', 'Guatemala'), ('Jacobo Arbenz', 'Guatemala'),
    ('Barbudos', 'Cuba'), ('Fulgencio Batista', 'Cuba'), ('Popular Unity', 'Chile'), ('Augusto Pinochet', 'Chile'),
    ('Favelas', 'Brazil'), ('Lula', 'Brazil'), ('Samba', 'Brazil'), ('Tango', 'Argentina'), ('Juan Perón', 'Argentina'), ('Malvinas War', 'Argentina')]

CAUSE = [('Guatemala lived on coffee and banana exports', 'Its economy rose and fell with world prices'),
    ('Arbenz moved to take unused estate land', 'United Fruit and the U.S. turned against him'),
    ('A CIA-helped force invaded Guatemala in 1954', 'The land reform was turned back'),
    ('Batista returned as a dictator in 1952', 'Opposition grew, including Fidel Castro'),
    ('Cuba broke with the United States', 'Cuba came to depend on Soviet aid'),
    ('Allende pushed land and factory reforms', 'Conservative and middle-class Chileans grew alarmed'),
    ('The military seized power in Chile in 1973', 'Almost two decades of repression followed'),
    ('Corruption and repression weakened the PRI', "An opposition candidate won Mexico's presidency"),
    ('People moved from the countryside to cities', 'Shantytowns like the favelas spread'),
    ('Murals were costly and slow to make', 'Revolutionaries turned to cheap printed posters'),
    ("Argentina's generals lost the war with Britain", 'The military regime was discredited')]

# every shot is painted in src/cutscenes/ch27.js
CUTSCENES = {
    'intro': [
        {'anim': 'ch27/radio', 'title': 'Revolution and Reaction', 'sub': 'Latin America, 1950s to 2000s',
         'lines': [
             {'text': 'Every morning in 1973, Chileans turned on the radio to hear whether the coup had come in the night.'},
             {'text': 'Across Latin America, people argued over the road ahead: reform, revolution or order.'}]},
        {'anim': 'ch27/sierra', 'title': 'Into the hills', 'sub': 'Cuba, 1956 to 1959', 'cut': 'wipe',
         'lines': [
             {'text': 'Some chose revolution. A few bearded rebels in the Cuban hills would bring down a dictator.'}]},
        {'anim': 'ch27/mural', 'title': 'A blank wall', 'sub': 'Mexico City', 'cut': 'wipe',
         'lines': [
             {'text': 'In a Mexico City plaza, a muralist waits in front of a bare wall.'},
             {'text': 'A rift tears open over the scaffold, and the heroes tumble down among the paint pots.'}]},
    ],
    'outro': [
        {'anim': 'ch27/plaza', 'title': 'The finished wall', 'sub': 'Despair and hope',
         'lines': [
             {'text': 'Reform, revolution, dictatorship and new democracies. Latin America tried them all.'},
             {'text': 'Its music, books and murals carried that struggle to the whole world.'}]},
        {'anim': 'ch27/rift',
         'lines': [
             {'text': 'The rift closes over the painted plaza. The search for a fairer road goes on.'}]},
    ],
}

CHAPTER = {
    'id': 'ch27-latin-america',
    'title': 'Chapter 27: Latin America: Revolution and Reaction into the Twenty-First Century',
    'boss': {'name': 'The Iron General', 'hp': 2400, 'sprite': 'c27_general',
             'bullets': {'rain': 'c27_b_leaflet', 'side': 'c27_b_static', 'aimed': 'c27_b_shot', 'fan': 'c27_b_medal'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'Latin America', 'start': 'plaza', 'shardsNeeded': 18, 'zoom': 1.5, 'music': 'americas',
        'gateAt': 'the top left corner of the Mexico City plaza', 'module': 'chapters/ch27/mod.js',
        'intro': 'Find 18 time shards to open the rift. Start with the muralist by the big blank wall. Follow the gold arrow. Press J for your journal.',
        'quests': QUESTS, 'areas': AREAS},
}

# ==========================================================================
# Checks
# ==========================================================================

BANNED = re.compile('[;—–]')


def player_text():
    out = []
    def walk(o, key=''):
        if isinstance(o, str):
            if key not in ('sprite', 'mission', 'role', 'on', 'off', 'pic', 'label', 'to', 'at', 'as', 'if', 'mod', 'id', 'showIf', 'hideIf', 'module', 'start', 'kind', 'done', 'bg', 'time', 'weather', 'cut', 'do', 'side', 'mark', 'prop', 'map', 'who'):
                out.append(o)
        elif isinstance(o, dict):
            for k, v in o.items():
                if k in ('map', 'decor', 'walls', 'moving'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


MOD_FLAGS = {'never', 'carrying', 'c27_paint_done', 'c27_stake_done', 'c27_paint_n', 'c27_stake_n',
             'mural_played', 'market_played', 'radio_played', 'pendulum_played',
             'reform_played', 'barbudos_played', 'regimes_played', 'culture_played',
             'c27_poster_done', 'c27_class_done', 'c27_water_done'}
GAME_KINDS = {'mural', 'market', 'radio', 'pendulum', 'reform', 'barbudos', 'regimes', 'culture'}
COOP_ROLES = {'c27_poster': {'printer', 'paster'}, 'c27_class': {'carrier', 'caller'}, 'c27_water': {'pumper', 'fitter'}}
CARRY = {'paint', 'stake'}


def check():
    errs = []
    flags_set, flags_used = set(MOD_FLAGS), set()
    def note_do(do):
        for f in (do or {}).get('set', []): flags_set.add(f)
        for f in (do or {}).get('add', {}): flags_set.add(f)
    def note_if(conds):
        for c in ([conds] if isinstance(conds, str) else conds or []):
            flags_used.add(re.split('>=|<', c.lstrip('!'))[0])
    def line_ok(where, line, limit=170):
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
        for e in a.get('exits', {}).values():
            note_if(e.get('if'))
            if e['to'] not in AREAS or not any(e['at'] in r for r in AREAS[e['to']]['map']): errs.append(f'{aid}: exit leads nowhere')
            back = AREAS[e['to']].get('exits', {}).get(e['at'])
            if not back or back['to'] != aid: errs.append(f'{aid}: exit to {e["to"]} has no way back')
        for it in a.get('items', {}).values(): note_do(it.get('do')); note_if(it.get('if'))
        for n in a['c27']['people']:
            note_if(n.get('showIf')); note_if(n.get('hideIf'))
            x, y = n['at']
            if rows[y][x] in SOLID or rows[y][x] in defs or rows[y][x] in '*G': errs.append(f'{aid}: {n["name"]} stands in a wall at {x},{y}')
            for t in n['talk']:
                note_if(t.get('if')); note_do(t.get('do'))
                for line in t['lines']: line_ok(aid, line)
                for part in ('win', 'lose'):
                    r = (t.get('quiz') or {}).get(part) or {}
                    note_do(r.get('do'))
                    for line in r.get('lines', []): line_ok(aid, line)
                if t.get('quiz') and t['quiz']['kind'] not in ('vocab', 'cause', 'region', 'timeline'):
                    errs.append(f'{aid}: unknown quiz kind {t["quiz"]["kind"]}')
                mod = (t.get('do') or {}).get('mod')
                if mod:
                    what, arg = mod.split(':')
                    if (what == 'game' and arg not in GAME_KINDS) or (what == 'carry' and arg not in CARRY) or what not in ('game', 'carry'):
                        errs.append(f'{aid}: unknown act {mod}')
                note = (t.get('do') or {}).get('note')
                if note and len(note) > 230: errs.append(f'note too long ({len(note)}): {note[:40]}')
        for s in a.get('scrolls', []): line_ok(aid + ' scroll', s, 215)
    for q in QUESTS:
        note_if(q.get('start'))
        for st in q['steps']:
            note_if(st['done'])
            if len(st['text']) > 40: errs.append(f'quest step too long: {st["text"]}')
    for f in sorted(flags_used - flags_set - {'shards'}): errs.append(f'flag "{f}" is tested but never set')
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
    available = sum(r.count('*') for a in AREAS.values() for r in a['map']) + sum(
        d.get('shards', 0) for a in AREAS.values() for n in a['c27']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < CHAPTER['world']['shardsNeeded'] + 1: errs.append(f'only {available} shards for {CHAPTER["world"]["shardsNeeded"]} needed')
    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c27']['people']} for aid, a in AREAS.items()}
    def solid(aid, x, y):
        rows = AREAS[aid]['map']
        if not (0 <= y < len(rows) and 0 <= x < len(rows[0])): return True
        return rows[y][x] in SOLID or (x, y) in PEOPLE_AT[aid]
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
        for n in a['c27']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c = a['c27']
        for st in c.get('stations', []):
            x, y = st['at']
            if (aid, x, y) not in seen: errs.append(f'{aid}: station {st["name"]} not walkable')
        for sp in c.get('coop', []):
            x, y = sp['at']
            if (aid, x, y) not in seen: errs.append(f'{aid}: co-op spot {sp["id"]} not walkable')
            if sp['role'] not in COOP_ROLES.get(sp['mission'], ()): errs.append(f'{aid}: co-op spot {sp["id"]} has a bad role')
            if any(abs(n['at'][0] - x) + abs(n['at'][1] - y) <= 1 for n in c['people']): errs.append(f'{aid}: co-op spot {sp["id"]} is next to a person')
        for d in c['decor']:
            o = d[3] if len(d) > 3 else {}
            note_if(o.get('if'))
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
    shards = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote {OUT} ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {shards} map shards)')


if __name__ == '__main__':
    main()
