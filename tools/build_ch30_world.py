"""Builds data/chapters/ch30-power-conflict.json.

Every place, person and fact follows Chapter 30 of Stearns, World
Civilizations, in our own words.    python tools/build_ch30_world.py

The "c30" block of each area is read only by src/chapters/ch30: walls (kind,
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
OUT = 'ch30-power-conflict.json'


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
# Map helpers for chapter 30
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

def door(m, sprite, x, y, ch):
    """A rift doorway: the arch blocks walking, its threshold is the exit."""
    m.rect(x - 1, y - 3, 3, 3, 'X'); m.g[y][x - 1] = 'X'; m.g[y][x + 1] = 'X'
    m.g[y][x] = ch
    m.decor.append([sprite, x, y, {'stand': True}])


# ==========================================================================
# 1. Paris, 2016: the climate summit (the hub of the chapter)
# ==========================================================================

DOORS = {'p': 6, 'q': 16, 'u': 28, 'x': 38}


def summit():
    m = Map(44, 28)
    m.rect(1, 1, 12, 9, ':'); m.rect(31, 1, 12, 9, ':')          # lawns either side of the hall
    m.rect(1, 25, 42, 2, ',')                                     # the walk past the rift doors
    m.rect(13, 12, 18, 9, 'm')                                    # the world map laid in the floor
    m.rect(21, 9, 3, 3, '=')                                      # red carpet from the hall
    m.rect(19, 9, 2, 1, 's'); m.rect(24, 9, 2, 1, 's')
    m.frame('railing')
    m.deco('c30_hall', 22, 8, half=7, up=5)
    m.deco('c30_table', 22, 18, half=3, up=2)
    for k, (x, y) in zip('abcd', ((5, 14), (5, 20), (39, 14), (39, 20))):
        m.deco('c30_booth_' + k, x, y, half=2, up=2)
    for i, x in enumerate((14, 16, 18, 26, 28, 30)):
        m.deco('c30_pole', x, 11); m.move('flag', x, 11, i)
    m.deco('c30_turbine', 4, 6); m.deco('c30_turbine', 9, 4)
    m.deco('c30_solar', 6, 9, half=1); m.deco('c30_solar', 10, 9, half=1)
    m.deco('c30_dikemodel', 34, 8, half=1); m.deco('c30_screen', 39, 8, half=1, up=1)
    for x, y in ((12, 4), (32, 4), (2, 11), (41, 11)): m.deco('c30_tree', x, y, half=1)
    for x, y in ((12, 12), (31, 12), (12, 21), (31, 21)): m.deco('c30_lamp', x, y)
    m.deco('c30_hedge', 13, 9, half=1); m.deco('c30_hedge', 30, 9, half=1)
    m.deco('c30_bench', 9, 17, half=1); m.deco('c30_bench', 35, 17, half=1)
    m.deco('c30_rope', 33, 12, half=1); m.deco('c30_camera', 35, 12)
    for ch, x in DOORS.items():
        door(m, {'p': 'c30_door_berlin', 'q': 'c30_door_moscow', 'u': 'c30_door_guate', 'x': 'c30_door_ny'}[ch], x, 24, ch)
    m.idle(((4, 15), 'c30_reporter'), ((8, 15), 'c30_islanddel'), ((37, 15), 'c30_reporter'), ((41, 21), 'c30_scientist'),
           ((17, 21), 'c30_germandel'), ((27, 21), 'c30_islanddel'), ((15, 10), 'c30_reporter'))
    m.move('crowd', 2, 26, ['c30_reporter', 20]); m.move('crowd', 41, 25, ['c30_islanddel', 24])
    m.move('crowd', 14, 22, ['c30_scientist', 30])
    m.who('chair', 22, 11); m.who('scientist', 37, 10); m.who('island', 8, 21); m.who('dutch', 33, 10)
    m.who('us', 15, 17); m.who('china', 29, 17); m.who('saudi', 18, 14); m.who('german', 26, 14)
    m.who('reporter', 36, 13)
    m.put(3, 22, 'G')
    m.put(1, 1, '*'); m.put(42, 1, '*'); m.put(42, 26, '*')
    m.put(22, 22, '@')
    return m


SUMMIT = dict([
    P('chair', 'Summit Chair', 'c30_chair',
      S(["Welcome to Paris, 2016. Delegates from 196 nations have come to sign a pact on climate change.",
         "To reach a deal, we must understand how the world changed after 1989. Hear two delegates first."], ['!c30_chair_met'],
        'In 2016 a climate pact in Paris was signed by 196 nations. It sought to limit global warming to no more than 1.5 degrees Celsius over preindustrial levels.', 'c30_chair_met'),
      S(["Good. Now step through the rift doors behind you. Each one opens on a turn in the story since 1989.",
         "Start with Berlin. Take this. The doors drop these stones when they open."], ['c30_delegates>=2', '!c30_summit_done'],
        'The end of the Cold War, the spread of democracy, new conflicts and global warming all shaped the world from 1990 to 2019.', 'c30_summit_done', shard=1),
      S(["You have walked through Berlin, Moscow, Guatemala and New York. Now help me close the deal.",
         "Every delegate wants something different. Find words they can all sign."], ['dike_played', '!table_played'], mod='game:table'),
      S(["Signed! Every nation sets its own targets. Old and new industrial nations finally agree.",
         "But there are no penalties if they miss. The real work starts tomorrow. Here, the last stone."], ['table_played', '!c30_final'],
        'At Paris each country pledged its own targets, and old and new industrial nations agreed for once. But no enforcement was set up, and big oil and coal producers objected.', 'c30_final', shard=1),
      T(["Talk to the scientist by the screen and the delegate from the islands."], ['c30_chair_met', 'c30_delegates<2']),
      T(["The doors open one by one: Berlin, then Moscow, then Guatemala, then New York."], ['c30_summit_done', '!c30_ny_done']),
      T(["Before the table, see the Dutch delegate by the dike model. Water does not negotiate."], ['c30_ny_done', '!dike_played']),
      T(["The rift is open in the corner. Go home, heroes."], ['c30_final']),
      T(["196 nations. One room. No pressure."])),
    P('scientist', 'Climate Scientist', 'c30_scientist',
      S(["See this line? Carbon dioxide and other gases build up and trap heat. We call it the greenhouse effect.",
         "Homes, factories and cars burn the most fuel. Cutting tropical forests makes it worse."], ['c30_chair_met', '!seen_sci'],
        'Global warming comes from the greenhouse effect: carbon dioxide and other gases trap heat. Energy use, air pollution and cutting tropical forests all add to it.', 'seen_sci', 'c30_delegates'),
      T(["Glaciers in the Himalayas are melting fast. India and China depend on that water."])),
    P('island', 'Island Delegate', 'c30_islanddel',
      S(["Ice at the poles is melting, fastest in the Arctic. The sea is rising.",
         "For island nations like mine, that is not a debate. It is our coastline going under."], ['c30_chair_met', '!seen_island'],
        'Melting ice, especially in the Arctic, began to raise sea levels, threatening island groups and shorelines in many parts of the world.', 'seen_island', 'c30_delegates'),
      T(["Storms, hurricanes and typhoons grow stronger every year. We feel each one."])),
    P('dutch', 'Dutch Delegate', 'c30_dutchdel',
      S(["26 percent of the Netherlands lies below sea level. We test new ways to hold back tide surges.",
         "Try it on my model. Build the basins before the storm comes."], ['c30_ny_done', '!dike_played'], mod='game:dike'),
      T(["Cities like Miami are building sea walls too. Adapting is part of the answer."], ['dike_played']),
      T(["The Netherlands builds protective basins against tide surges. Ask me after your journey."])),
    P('us', 'U.S. Delegate', 'c30_usdel',
      T(["We will sign. But back home, many say sweeping limits on oil and coal would hurt growth."]),
      T(["Some new nationalist movements call global deals a trap that holds back the economy."])),
    P('china', 'Chinese Delegate', 'c30_chinadel',
      T(["China is working to clean the air at home. Cars and factories made Beijing dangerous to breathe."]),
      T(["We plan to cut coal, and one day even gasoline cars. France has the same goal."])),
    P('saudi', 'Saudi Delegate', 'c30_saudidel',
      T(["My country lives on oil. Sweeping measures against carbon fuels worry us, and Russia too."])),
    P('german', 'German Delegate', 'c30_germandel',
      T(["Germany pushes hard for the climate. Yet cutting our own coal has been very hard."])),
    P('reporter', 'Reporter', 'c30_reporter',
      quiz(["Quick, before my live shot. Do you know the words of this era? Test yourself."], ['c30_chair_met', '!c30_q1'], 'c30_q1', "Sharp. Here, this fell on my camera."),
      T(["Kyoto in 1997, now Paris. The talks keep going."])),
])


# ==========================================================================
# 2. Berlin, November 1989: the Wall comes down
# ==========================================================================

SLABS = (8, 16, 23)


def berlin():
    m = Map(44, 28)
    m.rect(1, 5, 42, 3, '_')                                       # an East Berlin street
    m.rect(1, 8, 42, 4, ':')                                       # the death strip: raked sand
    m.rect(1, 18, 42, 2, ',')                                      # a West Berlin avenue
    m.rect(29, 1, 3, 26, ',')                                      # the road through the crossing
    m.frame('westhouse', gaps=[(29, 27), (30, 27), (31, 27)])
    m.exit('e', [(29, 27), (30, 27), (31, 27)])
    m.wall('flats', 1, 1, 12, 3); m.wall('flats', 15, 1, 12, 3); m.wall('flats', 34, 1, 9, 3)
    # the Wall itself, with three slabs left for the hammers
    for x0, x1 in ((1, 6), (10, 14), (18, 21), (25, 28), (32, 42)):
        m.wall('berlinwall', x0, 12, x1 - x0 + 1, 1)
    for x in SLABS:
        m.rect(x - 1, 12, 3, 1, 'X')
        m.decor.append(['c30_slab_open', x, 12, {'if': ['c30_wall_done'], 'stand': True}])
    m.wall('westhouse', 1, 23, 11, 3); m.wall('westhouse', 14, 23, 12, 3); m.wall('westhouse', 34, 23, 9, 3)
    m.deco('c30_tower', 5, 10, half=1); m.deco('c30_tower', 38, 9, half=1)
    for x, y in ((14, 10), (21, 9), (35, 11)): m.deco('c30_flood', x, y)
    for x, y in ((10, 9), (19, 11), (25, 9), (41, 10), (2, 9)): m.deco('c30_trap', x, y)
    m.flat('c30_wire', (12, 8), (17, 8), (36, 8), (3, 8))
    m.flat('c30_sand', (8, 10), (23, 10), (40, 9))
    m.deco('c30_booth', 33, 16, half=1, up=1)
    m.deco('c30_boom', 28, 14, solid=False, stand=True)
    m.deco('c30_kiosk', 8, 16, half=1, up=1)
    for x in (4, 13, 22, 36, 41): m.deco('c30_oldlamp', x, 17)
    for x in (3, 20, 38): m.deco('c30_tree', x, 22, half=1)
    m.deco('c30_car', 14, 20, half=1); m.deco('c30_car', 39, 6, half=1)
    m.flat('c30_chips', (4, 13), (12, 14), (20, 13), (26, 14), (37, 13))
    # people on top of the Wall and in front of it, the hammer people chipping away
    for x, s in ((3, 'c30_crowd_w'), (12, 'c30_berliner'), (20, 'c30_crowd_e'), (27, 'c30_crowd_w'), (35, 'c30_crowd_e'), (40, 'c30_crowd_w')):
        m.move('perch', x, 12, [s])
    m.idle(((2, 13), 'c30_crowd_w'), ((6, 14), 'c30_berliner'), ((11, 13), 'c30_crowd_e'), ((19, 14), 'c30_crowd_w'), ((25, 13), 'c30_crowd_e'),
           ((34, 14), 'c30_crowd_w'), ((39, 13), 'c30_berliner'), ((42, 14), 'c30_crowd_e'), ((16, 6), 'c30_crowd_e'), ((26, 6), 'c30_crowd_e'))
    for x in (4, 26, 39): m.move('sparks', x, 13)
    m.move('beam', 5, 10); m.move('beam', 38, 9)
    m.move('crowdv', 30, 2, ['c30_crowd_e', 24]); m.move('crowdv', 29, 25, ['c30_crowd_w', 3])
    m.move('crowd', 2, 19, ['c30_crowd_w', 26]); m.move('crowd', 41, 18, ['c30_crowd_e', 33]); m.move('car', 2, 18, ['c30_car', 26])
    m.who('berliner', 12, 15); m.who('pole', 18, 16); m.who('hungarian', 24, 16); m.who('czech', 36, 15)
    m.who('bulgarian', 40, 16); m.who('guard', 27, 10)
    m.put(1, 4, '*'); m.put(42, 4, '*'); m.put(12, 26, '*')
    m.coop = []
    for i, x in enumerate(SLABS):
        m.coop.append({'id': f'e{i}', 'mission': 'c30_wall', 'role': 'east', 'at': [x, 11], 'label': 'swing from the East', 'pic': [x, 12]})
        m.coop.append({'id': f'w{i}', 'mission': 'c30_wall', 'role': 'west', 'at': [x, 13], 'label': 'swing from the West'})
    return m


BERLIN = dict([
    P('berliner', 'West Berliner', 'c30_berliner',
      S(["Berlin, November 1989! The border is open and people are climbing all over the Wall.",
         "East Germany has thrown out its communist government. Hear the visitors from the rest of Eastern Europe."], ['!c30_be_met'],
        'In 1989 East Germany removed its communist government and moved fast toward unification with West Germany. The Berlin Wall was dismantled.', 'c30_be_met'),
      S(["You heard them. Each country took its own road out. Can you keep them straight?"], ['c30_bloc_voices>=3', '!bloc_played'], mod='game:bloc'),
      S(["Now let's open the Wall for good. Those slabs need hammers on both sides, East and West."], ['bloc_played', '!c30_wall_job'], flag='c30_wall_job'),
      S(["Look at that. You can see straight through to the East.",
         "In 1990 noncommunists win a free election here, and Germany unites later that year. Take this, from the rubble."], ['c30_wall_done', '!c30_berlin_done'],
        'Noncommunists won a free East German election in 1990, and Germany was unified later that year, a dramatic sign that postwar Soviet foreign policy had collapsed.', 'c30_berlin_done', shard=1),
      T(["Hear three of the visitors along the Wall."], ['c30_be_met', 'c30_bloc_voices<3']),
      T(["Three slabs. One of you swings from the East, one from the West."], ['c30_wall_job', '!c30_wall_done']),
      T(["Go back through the rift. Moscow is next. The changes started there."], ['c30_berlin_done']),
      T(["Twenty-eight years this Wall stood. Not one more night."])),
    P('pole', 'Visitor from Poland', 'c30_pole',
      S(["Poland put in a noncommunist government in 1988. We are tearing down the state-run economy fast.",
         "Solidarity leads us now. It joined labor leaders with Catholic intellectuals."], ['c30_be_met', '!seen_pole'],
        'Poland installed a noncommunist government in 1988. Solidarity, a merger of labor leaders and Catholic intellectuals, became the dominant political force.', 'seen_pole', 'c30_bloc_voices'),
      T(["A free market brings prices up and jobs down at first. People are grumbling already."])),
    P('hungarian', 'Visitor from Hungary', 'c30_hungarian',
      S(["Hungary changed leaders in 1988 and installed a noncommunist president. Free elections are planned.",
         "We even looked back at 1956 and called it a popular uprising against a system that humiliated us."], ['c30_be_met', '!seen_hun'],
        'Hungary installed a noncommunist president in 1988, planned free elections and reviewed its 1956 rising as a popular uprising. It moved fast toward a free market.', 'seen_hun', 'c30_bloc_voices'),
      T(["The Communist Party renamed itself Socialist. Names change fast this year."])),
    P('czech', 'Visitor from Prague', 'c30_czech',
      S(["Czechoslovakia has a new government, and it is headed by a playwright!",
         "Free elections are coming, and a more market-driven economy."], ['c30_be_met', '!seen_czech'],
        'Czechoslovakia installed a new government in 1989, headed by a playwright, and sought free elections and a more market-driven economy.', 'seen_czech', 'c30_bloc_voices'),
      T(["Mass demonstrations did it, not guns."])),
    P('bulgarian', 'Visitor from Bulgaria', 'c30_bulgarian',
      S(["Bulgaria tried to loosen its economy in 1987, but the Soviets held us back.",
         "This year the pressure came back. Our party leader was ousted and free elections are arranged."], ['c30_be_met', '!seen_bul'],
        'Bulgaria moved toward economic liberalization in 1987 but was held back by the Soviets. In 1989 its party leader was ousted and free elections were arranged.', 'seen_bul', 'c30_bloc_voices'),
      T(["The Communist Party still keeps a lot of power with us. Reform will be slower."])),
    P('guard', 'Border Guard', 'c30_guard',
      quiz(["Two weeks ago I would have stopped you here. Now I just ask questions. Dates, please."], ['c30_be_met', '!c30_q2'], 'c30_q2', "Correct. Pass, and take this with you.", kind='timeline'),
      T(["The gate stays open now. Nobody gave me new orders, so I watch."])),
])


# ==========================================================================
# 3. Moscow, 1990 to 1991: a burger line and a coup
# ==========================================================================

def moscow():
    m = Map(44, 28)
    m.rect(1, 12, 42, 2, ',')                                      # the boulevard
    m.rect(1, 15, 6, 11, ':'); m.rect(36, 15, 7, 11, ':')          # birch parks
    m.rect(14, 20, 16, 3, '_')                                     # the open square before the parliament
    m.frame('ochre', gaps=[(0, 12), (0, 13)])
    m.exit('e', [(0, 12), (0, 13)])
    m.wall('ochre', 1, 1, 8, 3); m.wall('ochre', 28, 1, 15, 3)
    m.deco('c30_restaurant', 14, 6, half=3, up=4)
    m.deco('c30_news', 24, 7, half=1, up=1)
    m.deco('c30_grill', 4, 8, half=1); m.deco('c30_pass', 8, 8, half=1)
    m.wall('govt', 14, 23, 16, 3)
    for x, y in ((10, 11), (19, 11), (27, 11), (36, 11), (10, 14), (27, 14), (36, 14)): m.deco('c30_lamp_m', x, y)
    for x, y in ((2, 17), (5, 21), (3, 25), (38, 16), (41, 20), (37, 24)): m.deco('c30_birch', x, y, half=1)
    for x, y in ((1, 19), (42, 17), (40, 25)): m.deco('c30_fir', x, y)
    m.deco('c30_bench', 4, 18, half=1); m.deco('c30_bench', 39, 22, half=1)
    m.flat('c30_puddle', (16, 13), (33, 12), (22, 17), (8, 16))
    m.rect(14, 16, 4, 2, ':'); m.rect(26, 16, 4, 2, ':')            # flower beds in the lower square
    for x in (15, 16, 27, 28): m.put(x, 17, ':')
    m.deco('c30_bench', 12, 20, half=1); m.deco('c30_bench', 32, 21, half=1)
    for x, y in ((11, 22), (33, 23)): m.deco('c30_birch', x, y, half=1)
    m.deco('c30_news', 31, 15, half=1, up=1)
    m.idle(((24, 15), 'c30_muscovite'), ((19, 17), 'c30_babushka'), ((30, 15), 'c30_muscovite'))
    m.flat('c30_leaf', (5, 15), (39, 18), (12, 10), (30, 9))
    # the line around the block for the new restaurant
    m.idle(((15, 8), 'c30_muscovite'), ((16, 8), 'c30_babushka'), ((17, 8), 'c30_muscovite'), ((18, 8), 'c30_farmer'),
           ((19, 8), 'c30_muscovite'), ((20, 8), 'c30_babushka'), ((21, 9), 'c30_muscovite'), ((21, 10), 'c30_muscovite'))
    # the coup: tanks in the street and crowds in front of them
    for x, y in ((10, 18), (32, 18)): m.deco('c30_tank', x, y, solid=False, stand=True, cond=['c30_coup_job'])
    m.deco('c30_barricade', 21, 16, solid=False, stand=True, cond=['c30_coup_job'])
    for x, y in ((8, 17), (34, 17)): m.deco('c30_soldier', x, y, solid=False, stand=True, cond=['c30_coup_job'])
    for x, y in ((16, 21), (19, 21), (25, 21), (28, 21), (18, 19), (26, 19)):
        m.deco('c30_crowd_w' if x % 2 else 'c30_muscovite', x, y, solid=False, stand=True, cond=['c30_coup_job'])
    m.move('crowd', 41, 12, ['c30_muscovite', 4]); m.move('crowd', 2, 13, ['c30_babushka', 30])
    m.move('leaves', 20, 6); m.move('leaves', 38, 18); m.move('smoke', 4, 7)
    m.who('gorbachev', 26, 10); m.who('farmer', 6, 11); m.who('economist', 33, 9); m.who('cook', 12, 8)
    m.who('yeltsin', 22, 19); m.who('latvian', 39, 19); m.who('babushka', 3, 15)
    m.put(1, 4, '*'); m.put(42, 4, '*'); m.put(42, 26, '*')
    m.coop = [{'id': 'grill', 'mission': 'c30_burger', 'role': 'cook', 'at': [4, 9], 'label': 'flip the patties', 'pic': [4, 8]},
              {'id': 'pass', 'mission': 'c30_burger', 'role': 'server', 'at': [8, 9], 'label': 'hand burgers down the line', 'pic': [8, 8]}]
    return m


MOSCOW = dict([
    NPC_AT('gorbachev', 'Mikhail Gorbachev', 'c30_gorbachev', ['c30_coup_job'],
      S(["I am Mikhail Gorbachev. Since 1985 I have led the Soviet Union, and I want it to change.",
         "Glasnost means openness, the freedom to criticize. Perestroika means rebuilding the economy."], ['!c30_mo_met'],
        'Gorbachev came to power in 1985. Glasnost was openness and new freedom to criticize. Perestroika was economic restructuring with more private ownership and local control.', 'c30_mo_met'),
      S(["Some ask why I let an American burger restaurant open here in 1990. We need the world economy.",
         "A new constitution in 1988 created the Congress of People's Deputies. In 1990 I was elected president.",
         "Radicals want faster reform, hard-liners want none. I am pressed from both sides. Be careful out there."], ['c30_burger_done', '!c30_coup_job'],
        'A 1988 constitution gave power to a new parliament, the Congress of People\'s Deputies, and ended the Communist monopoly on elections. Gorbachev became president in 1990.', 'c30_coup_job'),
      T(["Talk to the farmer and the economist. They know what my reforms feel like."], ['c30_mo_met', 'c30_mo_voices<2']),
      T(["The cook could use a hand with that line. It goes around the block."], ['c30_mo_voices>=2', '!c30_burger_done']),
      T(["I ended the war in Afghanistan and brought our soldiers home. In 1987 we limited missiles in Europe."])),
    P('farmer', 'Collective Farmer', 'c30_farmer',
      S(["Under perestroika I can lease land for 50 years, and my children can inherit it.",
         "Will the big planning offices let go, though? Nobody knows yet."], ['c30_mo_met', '!seen_farmer'],
        'Under perestroika farmers could lease land for 50 years with rights of inheritance.', 'seen_farmer', 'c30_mo_voices'),
      T(["The shops are still empty some days. Reform is slow to reach the table."])),
    P('economist', 'Factory Economist', 'c30_economist',
      S(["Our factories may now buy from private or state firms. Foreign investment is welcome.",
         "But the central plan still runs the main lines of the economy. Can we fix it without breaking it?"], ['c30_mo_met', '!seen_econ'],
        'Factories were allowed to buy from private or state operations, and foreign investment was encouraged, but central planning still ran most of the Soviet economy.', 'seen_econ', 'c30_mo_voices'),
      T(["Gorbachev wants fewer tanks and more consumer goods. I want both to arrive on time."])),
    P('cook', 'Restaurant Cook', 'c30_cook',
      S(["Fourteen years of talks before this place could open! Now the line goes around the block.",
         "We set up a grill outside. One of you flips, one hands them down the line."], ['c30_mo_voices>=2', '!c30_burger_job'], flag='c30_burger_job'),
      T(["Flip at the grill, then pass them down. Keep it moving!"], ['c30_burger_job', '!c30_burger_done']),
      T(["People came to taste the West. A whole new world of contacts with foreigners."], ['c30_burger_done']),
      T(["Hear what people say about the reforms first. Then come see me."])),
    P('yeltsin', 'Boris Yeltsin', 'c30_yeltsin',
      S(["Summer 1991. Military and police leaders are trying to seize power and undo the reforms.",
         "The people are coming out to stand in their way. Help me hold this square!"], ['c30_coup_job', '!square_played'], mod='game:square'),
      S(["The coup has failed. The people held. But Gorbachev's power is broken.",
         "By the end of 1991 we leaders of the republics will end the Soviet Union. Take this, from the square."], ['square_played', '!c30_moscow_done'],
        'The 1991 coup failed against massive demonstrations. By the end of 1991 Yeltsin and other leaders ended the Soviet Union, replaced by a loose Commonwealth of Independent States.', 'c30_moscow_done', shard=1),
      T(["The Soviet Union is ending. Through the rift, the next door is open."], ['c30_moscow_done']),
      T(["I am Boris Yeltsin, president of the Russian Republic. I have given up on communism."])),
    P('latvian', 'Latvian Visitor', 'c30_latvian',
      S(["In 1990 our new parliament in Latvia said we would move toward independence.",
         "Fifty years we stayed quiet. Tens of thousands were killed or sent to Siberia after the war."], ['c30_mo_met', '!seen_latvia'],
        'Latvians elected a parliament that in 1990 proclaimed a move toward independence, 50 years after the Soviet takeover of 1939.', 'seen_latvia'),
      S(["The coup failed, and it opened the door for us. Riga is free!",
         "One of the first things we did was pull down the statues of Lenin."], ['square_played', '!seen_lenin'],
        'After the failed August 1991 coup, Latvia gained full independence. One of the first acts was to topple statues of Soviet leaders like Lenin.', 'seen_lenin'),
      T(["The three Baltic states will be fully independent. Others will follow."])),
    P('babushka', 'Babushka', 'c30_babushka',
      quiz(["Sit, sit. My grandson studies maps. Do you know where all these names belong?"], ['c30_mo_met', '!c30_q3'], 'c30_q3', "Clever child. Take this, I found it in my bread.", kind='region'),
      T(["In my day we queued for bread. Now we queue for burgers. Progress!"])),
])


# ==========================================================================
# 4. Guatemala City, 1998: the report that told the truth
# ==========================================================================

FAMILIES = (((4, 16), 'c30_mother', 'f0', (4, 17)), ((17, 21), 'c30_elder', 'f1', (17, 22)), ((38, 12), 'c30_son', 'f2', (38, 13)))


def guatemala():
    m = Map(44, 28)
    m.rect(1, 24, 42, 2, ',')                                      # the street
    m.rect(19, 13, 7, 4, ':')                                      # garden beds round the fountain
    m.rect(1, 18, 10, 5, 'd')                                      # the market yard
    m.frame('colonial', gaps=[(43, 24), (43, 25)])
    m.exit('e', [(43, 24), (43, 25)])
    m.wall('colonial', 1, 1, 15, 3); m.wall('colonial', 29, 1, 14, 3)
    m.deco('c30_cathedral', 22, 9, half=5, up=6)
    m.deco('c30_office', 8, 8, half=3, up=3)
    m.deco('c30_telex', 13, 9)
    m.deco('c30_photos', 31, 11, half=1)
    m.deco('c30_fountain', 22, 15, half=1, up=1)
    for x in (35, 40): m.deco('c30_stall', x, 17, half=1, up=1)
    m.deco('c30_stall', 5, 19, half=1, up=1)
    for x, y in ((3, 12), (15, 18), (29, 18), (41, 9), (14, 4), (30, 4)): m.deco('c30_palm', x, y, half=1)
    m.deco('c30_bus', 30, 22, half=2)
    m.deco('c30_bench', 26, 18, half=1); m.deco('c30_bench', 10, 14, half=1)
    for x, y in ((17, 11), (27, 11), (17, 19), (27, 19)): m.deco('c30_lamp', x, y)
    m.flat('c30_candles', (30, 12), (32, 12))
    m.decor.append(['c30_candles', 22, 11, {'flat': True, 'if': ['c30_guate_done']}])
    for (x, y), s, _, _ in FAMILIES: m.idle(((x, y), s))
    m.idle(((7, 21), 'c30_vendor'), ((36, 18), 'c30_vendor'), ((24, 18), 'c30_voter'), ((34, 10), 'c30_mother'))
    m.move('crowd', 2, 25, ['c30_traveler', 40]); m.move('crowd', 42, 24, ['c30_voter', 3])
    m.move('fountain', 22, 15); m.move('leaves', 6, 10); m.move('leaves', 40, 14)
    m.who('activist', 10, 11); m.who('investigator', 7, 13); m.who('voter', 25, 20); m.who('gerardi', 22, 11)
    m.who('traveler', 38, 21)
    m.put(1, 4, '*'); m.put(42, 4, '*'); m.put(1, 26, '*')
    m.coop = [{'id': 'telex', 'mission': 'c30_report', 'role': 'sender', 'at': [13, 10], 'label': 'send the story abroad', 'pic': [13, 9]}]
    for (x, y), s, i, at in FAMILIES:
        m.coop.append({'id': i, 'mission': 'c30_report', 'role': 'listener', 'at': list(at), 'label': 'listen and write it down', 'pic': [x, y]})
    return m


GUATEMALA = dict([
    P('activist', 'Rights Activist', 'c30_activist',
      S(["Guatemala City, 1998. Our civil war lasted more than three decades. 200,000 people were killed or disappeared.",
         "In the 1980s we said it plainly: if nobody outside knows, the people doing the killing make you disappear."], ['!c30_gt_met'],
        'In more than three decades of civil war, 200,000 Guatemalans were killed or disappeared and more than a million were forced from their homes.', 'c30_gt_met'),
      S(["The families still have stories nobody wrote down. One of you listens, one sends.",
         "That telex reaches Americas Watch, Amnesty International and the World Council of Churches."], ['c30_gt_met', '!c30_report_job'], flag='c30_report_job'),
      T(["Three families. Listen, then send each story out on the telex."], ['c30_report_job', '!c30_report_done']),
      T(["The stories are out. The world is reading. Talk to the voter by the fountain."], ['c30_report_done', '!vote_played']),
      S(["Bishop Gerardi's report said what everyone knew. 90 percent of the abuses were by the government.",
         "Two days after he released it, he was beaten to death. He was 75. We light candles where he stood."], ['c30_gerardi_heard', '!c30_guate_done'],
        'Two days after Bishop Gerardi issued the church report, the 75-year-old bishop was bludgeoned to death. Throngs of mourners witnessed his funeral procession.', 'c30_guate_done', shard=1),
      T(["Hear the bishop on the cathedral steps."], ['vote_played', '!c30_gerardi_heard']),
      T(["Without contacts outside, we would have been dead years ago. Keep telling."])),
    P('investigator', 'Church Investigator', 'c30_investigator',
      T(["After the peace agreement of 1996, the church set up a commission to look into the war."]),
      T(["More than a million people were forced out of their homes. Every file is a family."])),
    P('voter', 'First-time Voter', 'c30_voter',
      S(["Across Latin America and beyond, people are voting in free elections. Not everywhere, though.",
         "Help me sort the countries. Which moved toward democracy, and which did not?"], ['c30_report_done', '!vote_played'], mod='game:vote'),
      T(["Movement of people, church groups, labor groups and the UN all pushed for democracy here."])),
    NPC_AT('gerardi', 'Bishop Gerardi', 'c30_gerardi', ['c30_guate_done'],
      S(["I am Juan José Gerardi. Our commission listened to the victims of the war.",
         "Our report finds that 90 percent of the abuses were committed by the government. It must be said aloud."], ['vote_played', '!c30_gerardi_heard'],
        'A church commission headed by Bishop Juan José Gerardi investigated the civil war and found that 90 percent of the abuses had been committed by the government.', 'c30_gerardi_heard'),
      T(["The truth is a kind of peace too. Go well."], ['c30_gerardi_heard']),
      T(["Peace was signed in 1996. Now comes the harder work, remembering."])),
    P('traveler', 'Traveler', 'c30_traveler',
      quiz(["I travel between countries and I see how one thing leads to another. Can you follow the chain?"], ['c30_gt_met', '!c30_q4'], 'c30_q4', "You see it too. Here, a stone from the road.", kind='cause'),
      T(["People moving between countries carried new ideas about free speech."])),
])


# ==========================================================================
# 5. New York, 2001 to 2008: the sole superpower
# ==========================================================================

def newyork():
    m = Map(44, 28)
    m.rect(15, 1, 14, 3, 'd')                                      # the cleared site
    m.rect(1, 13, 42, 3, ',')                                      # the avenue
    m.rect(20, 13, 3, 3, '_')                                      # the crosswalk
    m.rect(30, 16, 2, 11, ',')                                     # the cross street south
    for x, y in ((6, 11), (16, 11), (28, 11), (40, 11), (6, 17), (16, 17), (25, 17), (38, 17)):
        m.put(x, y, ':'); m.deco('c30_streettree', x, y)
    m.frame('brick', gaps=[(30, 27), (31, 27)])
    m.exit('e', [(30, 27), (31, 27)])
    m.wall('brick', 1, 1, 5, 4); m.wall('glass', 40, 1, 3, 5)
    m.deco('c30_firehouse', 10, 6, half=2, up=4)
    m.deco('c30_memorial', 21, 5, half=3, up=1)
    m.deco('c30_bankfront', 36, 6, half=3, up=4)
    m.wall('brick', 1, 22, 13, 4); m.wall('glass', 34, 22, 9, 4)
    for x, y in ((13, 12), (24, 12), (34, 12), (12, 16), (35, 16)): m.deco('c30_lamp_ny', x, y)
    m.deco('c30_hydrant', 3, 12); m.deco('c30_hydrant', 33, 17)
    m.deco('c30_subway', 20, 18, half=1)
    m.deco('c30_cart', 8, 19, half=1)
    m.deco('c30_sign', 29, 16); m.deco('c30_bench', 22, 24, half=1)
    m.flat('c30_note', (19, 7), (23, 7))
    # the February 2003 march, and the people around the memorial
    m.idle(((18, 7), 'c30_visitor'), ((24, 7), 'c30_firefighter'), ((17, 21), 'c30_protester'), ((19, 22), 'c30_protester'),
           ((24, 22), 'c30_protester'), ((26, 21), 'c30_protester'), ((40, 19), 'c30_jobless'), ((14, 8), 'c30_visitor'))
    m.move('car', 1, 13, ['c30_taxi', 40]); m.move('car', 42, 15, ['c30_taxi', 3]); m.move('car', 25, 14, ['c30_taxi', 2])
    m.move('crowd', 2, 10, ['c30_visitor', 12]); m.move('crowd', 42, 9, ['c30_banker', 30]); m.move('crowdv', 31, 26, ['c30_jobless', 17])
    m.move('steam', 9, 14); m.move('steam', 36, 13)
    m.who('neighbor', 15, 9); m.who('firefighter', 10, 8); m.who('veteran', 21, 8); m.who('protester', 22, 20)
    m.who('jobless', 38, 19); m.who('banker', 36, 8); m.who('visitor', 4, 18); m.who('vendor', 9, 20)
    m.put(1, 6, '*'); m.put(42, 6, '*'); m.put(15, 26, '*')
    return m


NEWYORK = dict([
    P('neighbor', 'New Yorker', 'c30_neighbor',
      S(["New York. On September 11, 2001, hijacked planes hit the World Trade Center, right there.",
         "The world changed that morning. Talk to people here. Every year after brought something new."], ['!c30_ny_met'],
        'On September 11, 2001, Islamic militants hijacked airliners and crashed them into the World Trade Center and the Pentagon, killing about 3,000 people.', 'c30_ny_met'),
      S(["You heard them. Wars, marches, a crash. Before you go, make sense of it with the visitor."], ['c30_ny_voices>=3', '!chains_played'], flag='c30_ny_heard'),
      S(["The United States is the sole superpower, but it found real limits to its power.",
         "Back to Paris now. The last problem is bigger than any one country. Take this."], ['chains_played', '!c30_ny_done'],
        'After the Cold War the United States was the only superpower, but wars abroad, world opinion and the 2008 crisis showed the limits of its power.', 'c30_ny_done', shard=1),
      T(["Hear three people on this street."], ['c30_ny_met', 'c30_ny_voices<3']),
      T(["Through the rift, Paris is waiting."], ['c30_ny_done'])),
    P('firefighter', 'Firefighter', 'c30_firefighter',
      S(["About 3,000 people were killed. We lost a lot of our own that day.",
         "Now there is screening for every visitor at the airports. War on Terror, they call it."], ['c30_ny_met', '!seen_fire'],
        'The attacks led to a War on Terror, with measures such as heightened screening of international visitors. The problem dominated U.S. foreign policy for over a decade.', 'seen_fire', 'c30_ny_voices'),
      T(["We keep the engine clean and the door open. That's how we remember."])),
    P('veteran', 'Army Veteran', 'c30_veteran',
      S(["The first response was Afghanistan. We toppled the regime that sheltered Al Qaeda.",
         "Most of the world supported that one. Then new bases went up near possible centers of terror."], ['c30_ny_met', '!seen_vet'],
        'The first U.S. response toppled the fundamentalist regime in Afghanistan that sheltered Al Qaeda. World opinion largely supported it.', 'seen_vet', 'c30_ny_voices'),
      T(["I left a flag on the fence. Some names on it were friends."])),
    P('protester', 'Marcher', 'c30_protester',
      S(["February 2003. Millions of us are marching in cities around the world to stop a war in Iraq.",
         "Iraq is accused of building dangerous weapons and helping terrorists. We are not convinced."], ['c30_ny_met', '!seen_march'],
        'In 2003 the U.S. invaded Iraq, accused of amassing dangerous weapons and aiding terrorists. The evidence proved largely wrong, and world opinion turned against the war.', 'seen_march', 'c30_ny_voices'),
      T(["The war came anyway. Britain joined. The occupation that followed was deeply troubled."], ['seen_march']),
      T(["Grab a sign if you want one."])),
    P('banker', 'Bank Clerk', 'c30_banker',
      S(["2008. House prices went up and up, and banks bet on them going higher.",
         "Then it all fell. Look at that ticker. Red all day."], ['c30_ny_met', '!seen_bank'],
        'The 2008 recession began with inflated real estate markets and bank speculation in the United States. U.S. output fell more than 4 percent.', 'seen_bank', 'c30_ny_voices'),
      T(["I'm boxing up my desk. Ask the people across the street how they're doing."])),
    P('jobless', 'Laid-off Worker', 'c30_jobless',
      S(["I lost my job in the crash. Now the only offers pay less than before.",
         "Factories use more machines, and work moves to places with lower wages."], ['c30_ny_met', '!seen_job'],
        'After 2008 recovery was slow, and new jobs often paid lower salaries. Automation and competition from lower-wage economies added to pressure on workers.', 'seen_job', 'c30_ny_voices'),
      T(["In 2013 the top 1 percent here earned 20 percent of all income. It was 10 percent thirty years before."])),
    P('visitor', 'Visitor', 'c30_visitor',
      S(["So much happened so fast. Help me put it in order, what led to what?"], ['c30_ny_heard', '!chains_played'], mod='game:chains'),
      T(["Thanks. The neighbor by the firehouse wanted to talk to you."], ['chains_played']),
      T(["First time in the city. It looks so different from the postcards."])),
    P('vendor', 'Street Vendor', 'c30_vendor',
      quiz(["Coffee? It's on me if you know your words. Ready?"], ['c30_ny_met', '!c30_q5'], 'c30_q5', "Smart. Coffee's on me, and take this too."),
      T(["Hot coffee, fresh pretzels!"])),
])


# ==========================================================================
# The chapter
# ==========================================================================

def area(m, people, **a):
    c30 = {'walls': m.walls, 'decor': m.decor, 'moving': m.moving, 'stations': m.stations, 'coop': m.coop, 'people': []}
    if set(m.at) != set(people): raise SystemExit(f'{a["name"]}: people do not match places')
    for key, d in people.items():
        c30['people'].append(dict(d, id=key, at=list(m.at[key])))
    a['map'] = m.rows()
    a['c30'] = c30
    a['clouds'] = False
    return a


def EX(to, at, travel, cond=None, locked=None):
    e = {'to': to, 'at': at, 'travel': travel}
    if cond: e.update({'if': [cond], 'locked': locked})
    return e


AREAS = {
    'summit': area(summit(), SUMMIT, name='Paris, 2016', sub='196 nations and one climate pact',
        scrolls=["Many scientists began to call global warming the world's leading issue. The five warmest years on record came between 2014 and 2018.",
                 "A spill in the Gulf of Mexico poured almost 5 million barrels of oil into the water and shore, the biggest such accident in history.",
                 "In 2017 the United States said it would pull out of the Paris pact. A 2018 meeting in Poland still found agreement in principle."],
        exits={'p': EX('berlin', 'e', "Back to where the old order cracked...\n\nBerlin, November 1989.", 'c30_summit_done', 'The chair wants a word first.'),
               'q': EX('moscow', 'e', "East, to the heart of the Soviet Union...\n\nMoscow, 1990.", 'c30_berlin_done', 'Berlin first. The left door.'),
               'u': EX('guatemala', 'e', "South, to a country healing from war...\n\nGuatemala City, 1998.", 'c30_moscow_done', 'Moscow first. Second door.'),
               'x': EX('newyork', 'e', "Across the ocean to a changed city...\n\nNew York, 2001 to 2008.", 'c30_guate_done', 'Guatemala first. Third door.')}),
    'berlin': area(berlin(), BERLIN, name='Berlin, 1989', sub='The night the Wall opened',
        scrolls=["In Romania the dictator was overthrown and executed in 1989. Romania was the only country in the bloc where change came with violence.",
                 "In 1988 Gorbachev said the Soviet Union would no longer interfere in the affairs of other communist countries.",
                 "In 1991 Slovenia and Croatia left Yugoslavia. Wars followed, with attacks on civilians later judged acts of genocide."],
        exits={'e': EX('summit', 'p', 'Back through the rift...\n\nParis, 2016.')}),
    'moscow': area(moscow(), MOSCOW, name='Moscow, 1990 to 1991', sub='Reform, a long line, and a coup', ambient='leaves',
        scrolls=["Late in 1979 the Soviets invaded Afghanistan. The war went badly and grew unpopular at home.",
                 "From 1988 Muslims and Armenian Christians rioted in the south, and Baltic peoples pressed for independence.",
                 "A war broke out in Chechnya. Vladimir Putin became president in 1999 and tightened his hold on the state and media."],
        exits={'e': EX('summit', 'q', 'Back through the rift...\n\nParis, 2016.')}),
    'guatemala': area(guatemala(), GUATEMALA, name='Guatemala City, 1998', sub='Telling the truth about the war', ambient='dust',
        scrolls=["By the 1990s every Latin American country except Cuba was in the democratic camp. Paraguay was the last to yield.",
                 "In 2000 Mexico elected its first president from a party other than the PRI.",
                 "In Rwanda in 1994, Hutus and Tutsis clashed. Hundreds of thousands were killed and over 2 million driven from home."],
        exits={'e': EX('summit', 'u', 'Back through the rift...\n\nParis, 2016.')}),
    'newyork': area(newyork(), NEWYORK, name='New York, 2001 to 2008', sub='The sole superpower',
        scrolls=["In 1990 Iraq invaded Kuwait. A coalition of Western and moderate Arab states defeated Iraq in the first U.S.-Iraq War in 1991.",
                 "In 2002 the euro became the common currency in much of the European Union.",
                 "In 2011 and 2012 the Arab Spring brought uprisings in Tunisia, Egypt, Libya, Syria and the Gulf States."],
        exits={'e': EX('summit', 'x', 'Back through the rift...\n\nParis, 2016.')}),
}


def quest(qid, title, start, *steps):
    q = {'id': qid, 'title': title, 'steps': [{'text': t, 'done': d} for d, t in steps]}
    if start: q['start'] = start
    return q


QUESTS = [
    quest('paris', 'Before the Signing', None, ('c30_chair_met', 'Meet the summit chair'), ('c30_delegates>=2', 'Hear 2 delegates'),
          ('c30_summit_done', 'Return to the chair')),
    quest('berlin', 'The Wall Comes Down', 'c30_summit_done', ('c30_be_met', 'Meet the West Berliner'), ('c30_bloc_voices>=3', 'Hear 3 visitors at the Wall'),
          ('bloc_played', 'Match each country to its change'), ('c30_wall_done', 'Co-op: break 3 Wall slabs'), ('c30_berlin_done', 'Return to the Berliner')),
    quest('moscow', 'Openness and Restructuring', 'c30_berlin_done', ('c30_mo_met', 'Meet Mikhail Gorbachev'), ('c30_mo_voices>=2', 'Hear the farmer and economist'),
          ('c30_burger_done', 'Co-op: feed the long line'), ('c30_coup_job', 'Return to Gorbachev'), ('square_played', 'Hold the square with Yeltsin'),
          ('c30_moscow_done', 'Talk to Yeltsin')),
    quest('guate', 'The Truth Goes Out', 'c30_moscow_done', ('c30_gt_met', 'Meet the rights activist'), ('c30_report_done', 'Co-op: send 3 stories abroad'),
          ('vote_played', 'Sort the new democracies'), ('c30_gerardi_heard', 'Hear Bishop Gerardi'), ('c30_guate_done', 'Return to the activist')),
    quest('newyork', 'Limits of Power', 'c30_guate_done', ('c30_ny_met', 'Meet the New Yorker'), ('c30_ny_voices>=3', 'Hear 3 people on the street'),
          ('chains_played', 'Order what led to what'), ('c30_ny_done', 'Return to the New Yorker')),
    quest('finale', 'The Paris Pact', 'c30_ny_done', ('dike_played', 'Hold back the tide'), ('table_played', 'Bring the delegates together'),
          ('c30_final', 'Talk to the chair')),
    quest('rift', 'The Last Rift', 'c30_chair_met', ('shards>=18', 'Collect 18 time shards'), ('never', 'Enter the rift at the summit')),
]

VOCAB = [
    ('Glasnost', "Gorbachev's policy of openness and freedom to criticize"),
    ('Perestroika', "Gorbachev's economic restructuring with more private ownership"),
    ('Mikhail Gorbachev', 'Soviet leader from 1985 who tried to reform the system'),
    ('Boris Yeltsin', 'Russian president who stood up to the 1991 coup'),
    ('Vladimir Putin', 'Former intelligence leader, president of Russia from 2000'),
    ('Solidarity', 'Polish movement of labor leaders and Catholic intellectuals'),
    ("Congress of Deputies", 'New Soviet parliament created by the 1988 constitution'),
    ('Commonwealth', 'Loose union of former Soviet republics after 1991'),
    ('Tiananmen Square', 'Beijing square where a 1989 democracy movement was crushed'),
    ('Arab Spring', 'Uprisings in Tunisia, Egypt, Libya, Syria and others in 2011'),
    ('War on Terror', 'U.S. focus on fighting terrorism after September 11, 2001'),
    ('Al Qaeda', 'Group behind the September 11 attacks'),
    ('Taliban', 'Regime in Afghanistan toppled by a U.S.-led coalition in 2001'),
    ('First U.S.-Iraq War', 'The 1991 war that drove Iraq out of Kuwait, or Gulf War'),
    ('Euro', 'Common currency of much of the European Union from 2002'),
    ('Brexit', "Britain's 2016 vote to leave the European Union"),
    ('Belt and Road', 'Chinese plan from 2013 of huge loans and new infrastructure'),
    ('Greenhouse effect', 'Carbon dioxide and other gases trapping heat in the air'),
    ('Paris climate pact', '2016 pact of 196 nations to limit global warming'),
    ('Kyoto', 'Japanese city of the second World Environmental Conference'),
    ('Ethnic cleansing', 'The label used for genocide against Albanians in Kosovo'),
    ('Hutus and Tutsis', 'Groups whose conflict led to genocide in Rwanda in 1994'),
    ('Juan José Gerardi', 'Guatemalan bishop whose report blamed the government'),
    ('Americas Watch', 'Human rights group that publicized abuses in Guatemala'),
]

TIMELINE = [('Gorbachev takes power', 1985), ('Soviets leave Afghanistan', 1988), ('The Berlin Wall falls', 1989),
            ('Iraq invades Kuwait', 1990), ('Breakup of the Soviet Union', 1991), ('Genocide in Rwanda', 1994),
            ('Peace agreement in Guatemala', 1996), ('Kyoto environmental conference', 1997), ('Putin becomes president', 1999),
            ('Attacks on the World Trade Center', 2001), ('Euro becomes common currency', 2002), ('U.S. invasion of Iraq', 2003),
            ('Global economic crisis', 2008), ('Arab Spring revolts', 2011), ('Xi Jinping president of China', 2013),
            ('Paris climate pact signed', 2016)]

REGIONS = [('Solidarity', 'Poland'), ('Glasnost', 'Soviet Union'), ('Chechnya revolt', 'Russia'), ('Tiananmen Square', 'China'),
           ('Belt and Road', 'China'), ('Bishop Gerardi', 'Guatemala'), ('Kosovo', 'Balkans'), ('Hutus and Tutsis', 'Rwanda'),
           ('Brexit', 'Britain'), ('Protective tide basins', 'Netherlands'), ('Women gain the vote', 'Kuwait'), ('First non-PRI president', 'Mexico'),
           ('Lenin statues toppled', 'Latvia'), ('A playwright leads', 'Czechoslovakia')]

CAUSE = [('Gorbachev allowed openness and criticism', 'Opposition groups grew and minority nationalities stirred'),
         ('Soviets said they would not interfere in the bloc', 'Eastern European nations threw out communist governments'),
         ('Military and police tried a coup in 1991', 'Massive demonstrations defeated it, and Gorbachev weakened'),
         ('Rights groups abroad publicized abuses', 'Repression in Central America became harder to hide'),
         ('Iraq invaded Kuwait in 1990', 'A coalition defeated Iraq in the first U.S.-Iraq War'),
         ('Al Qaeda attacked the U.S. on September 11, 2001', 'The U.S. began a War on Terror and invaded Afghanistan'),
         ('Inflated real estate markets and bank speculation', 'The 2008 recession hit older industrial countries hard'),
         ('Carbon dioxide built up in the atmosphere', 'Average global temperatures rose steadily'),
         ('Polar ice caps began to melt', 'Sea levels rose, threatening islands and shorelines'),
         ('Slovenia and Croatia declared independence', 'Serbia went to war to hold Yugoslavia together')]

CUTSCENES = {
    'intro': [
        {'anim': 'ch30/wall', 'title': 'Power, Politics, and Conflict', 'sub': 'The world, 1990 to 2019',
         'lines': [
             {'text': 'In November 1989, crowds climbed the Berlin Wall. The Cold War was ending.'},
             {'text': 'What came after was not calm. New democracies, new wars and a warming planet.'}]},
        {'anim': 'ch30/map', 'title': 'A new map', 'sub': '1989 to 2008', 'cut': 'wipe',
         'lines': [
             {'text': 'The Soviet Union broke apart. The United States stood alone as the sole superpower.'},
             {'text': 'Yet terror, crisis and protest showed that even a superpower had limits.'}]},
        {'anim': 'ch30/summit', 'title': 'The last rift', 'sub': 'Paris, 2016', 'cut': 'wipe',
         'lines': [
             {'text': 'In Paris, delegates from 196 nations gather to face the biggest problem of all.'},
             {'text': 'Over the great hall, the final rift tears open, and the heroes land among the flags.'}]},
    ],
    'outro': [
        {'anim': 'ch30/signing', 'title': 'The pact', 'sub': 'Paris, 2016',
         'lines': [
             {'text': 'Old and new industrial nations agree, for once. The work of keeping the promise has just begun.'},
             {'text': 'From the first farmers to this room, people kept finding ways to live together, and to argue.'}]},
        {'anim': 'ch30/rift',
         'lines': [
             {'text': 'The last rift closes. Every age you walked through is woven back into one story.'},
             {'text': 'History does not end here. It is yours to write next.'}]},
    ],
}

CHAPTER = {
    'id': 'ch30-power-conflict',
    'title': 'Chapter 30: Power, Politics, and Conflict in World History, 1990-2019',
    'boss': {'name': 'The Rift Storm', 'hp': 2400, 'sprite': 'c30_storm',
             'bullets': {'rain': 'c30_b_drop', 'side': 'c30_b_wave', 'aimed': 'c30_b_bolt', 'fan': 'c30_b_map'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'The World Since 1990', 'start': 'summit', 'shardsNeeded': 18, 'zoom': 1.5, 'music': 'europe',
        'gateAt': 'the bottom left corner of the Paris summit', 'module': 'chapters/ch30/mod.js',
        'intro': 'Find 18 time shards to open the last rift. Start with the summit chair in front of the great hall. Follow the gold arrow. Press J for your journal.',
        'quests': QUESTS, 'areas': AREAS},
}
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


MOD_FLAGS = {'never', 'carrying', 'c30_wall_done', 'c30_burger_done', 'c30_report_done',
             'square_played', 'table_played', 'dike_played', 'bloc_played', 'vote_played', 'chains_played'}
GAME_KINDS = {'square', 'table', 'dike', 'bloc', 'vote', 'chains'}
COOP_ROLES = {'c30_wall': {'east', 'west'}, 'c30_burger': {'cook', 'server'}, 'c30_report': {'listener', 'sender'}}
CARRY = set()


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
        for n in a['c30']['people']:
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
        d.get('shards', 0) for a in AREAS.values() for n in a['c30']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < CHAPTER['world']['shardsNeeded'] + 1: errs.append(f'only {available} shards for {CHAPTER["world"]["shardsNeeded"]} needed')
    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c30']['people']} for aid, a in AREAS.items()}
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
        for n in a['c30']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c = a['c30']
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
