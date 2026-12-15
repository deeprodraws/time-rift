"""Builds data/chapters/ch26-cold-war-west-east.json.

Every place, person and fact follows Chapter 26 of Stearns, World
Civilizations, in our own words.    python tools/build_ch26_world.py

The "c26" block of each area is read only by src/chapters/ch26: walls (kind,
x, y, w, h), decor, moving things, stations and people. The co-op quests
(bridge, airlift, shop line) are people whose talk runs a "coop:" act.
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
OUT = 'ch26-cold-war-west-east.json'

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




class Map(Map):
    def __init__(self, w, h, fill='.'):
        super().__init__(w, h, fill)
        self.walls, self.moving, self.stations = [], [], []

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


def side(x, ys): return [(x, y) for y in ys]


def P(key, name, sprite, *talk): return key, NPC(name, sprite, list(talk))


def S(lines, cond, note=None, flag=None, count=None, shard=0, mod=None, set=(), mark=True):
    """A line that matters. flag sets one flag, count adds to a counter."""
    do = {}
    if flag or set: do['set'] = ([flag] if flag else []) + list(set)
    if count: do['add'] = {count: 1}
    if note: do['note'] = note
    if shard: do['shards'] = shard
    if mod: do['mod'] = mod
    return T(lines, cond, mark, do or None)


def quiz(lines, cond, flag, win):
    return T(lines, cond, True, quiz=Q('vocab', [win], {'set': [flag], 'shards': 1}, 'Not quite. Ask me again.'))


def give(kind, line, job, done):
    return (S([line], [job, '!' + done, '!carrying'], mod='carry:' + kind),
            T(['Get those where they belong first.'], ['carrying']))




# ==========================================================================
# 1. A ruined city, 1945: bridges down, refugees on the river bank
# ==========================================================================

def ruins():
    m = Map(42, 28)
    m.rect(1, 17, 40, 1, ':'); m.rect(0, 18, 42, 4, '~'); m.rect(1, 22, 40, 5, ',')
    m.rect(8, 18, 3, 4, 'v'); m.wall('rail', 7, 18, 1, 4); m.wall('rail', 11, 18, 1, 4)
    m.rect(30, 1, 2, 17, 'r'); m.rect(30, 22, 2, 5, 'r')
    m.frame('ruin', gaps=side(41, (5, 6)))
    m.exit('p', side(41, (5, 6)))
    # streets cleared through the rubble, lower than the heaps on either side
    m.rect(1, 7, 29, 2, ','); m.rect(1, 15, 29, 2, ','); m.rect(20, 9, 2, 6, ','); m.rect(32, 5, 9, 2, ',')
    m.deco('c26_wreck', 8, 6, half=4, up=3); m.deco('c26_wreck2', 22, 5, half=3, up=3); m.deco('c26_church', 37, 4, half=2, up=3)
    for r in ((14, 9, 3, 1), (3, 12, 4, 1), (24, 11, 3, 2), (36, 9, 2, 2), (18, 13, 2, 1)):
        m.wall('ruin', *r)
    # tall broken fronts and chimneys that rise over whoever walks behind them
    m.deco('c26_facade', 16, 6, half=1, up=0); m.deco('c26_facade2', 27, 13, half=1, up=0); m.deco('c26_facade2', 37, 13, half=1, up=0)
    for x, y in ((5, 11), (23, 10), (34, 10)): m.deco('c26_chimney', x, y)
    m.deco('c26_heap', 11, 10, half=1, up=0); m.deco('c26_heap', 14, 12, half=1, up=0); m.deco('c26_heap', 39, 15, half=1, up=0)
    m.deco('c26_heap2', 8, 13, half=1, up=0); m.deco('c26_heap2', 36, 7, half=1, up=0)
    for x, y in ((18, 9), (11, 14), (33, 14)): m.deco('c26_bricks', x, y)
    m.deco('c26_furniture', 23, 9); m.deco('c26_furniture', 7, 10)
    m.deco('c26_board', 19, 6); m.deco('c26_board', 32, 4)
    m.deco('c26_lantern', 22, 14); m.deco('c26_lantern', 17, 14)
    m.deco('c26_tent', 14, 23, half=2, up=1); m.deco('c26_tent2', 26, 24, half=2, up=1)
    m.deco('c26_tent2', 35, 24, half=2, up=1); m.deco('c26_tent2', 5, 24, half=2, up=1)
    m.deco('c26_cart', 21, 22, half=1, up=0)
    for x, y in ((11, 25), (23, 25), (37, 26), (27, 9), (2, 13)): m.deco('c26_fire', x, y)
    for x, y in ((2, 10), (28, 3), (33, 7)): m.deco('c26_stump', x, y)
    m.deco('c26_pier', 30, 21, solid=False); m.deco('c26_pier', 31, 19, solid=False)
    m.flat('c26_rubble', (4, 9), (12, 3), (17, 10), (27, 4), (34, 12), (39, 11))
    m.flat('c26_crater', (11, 12), (26, 10), (35, 2))
    m.flat('c26_puddle', (20, 25), (37, 23))
    m.move('smoke', 9, 3); m.move('smoke', 22, 2, 1700); m.move('smoke', 37, 1, 900); m.move('smoke', 27, 8, 500); m.move('smoke', 2, 12, 1300)
    m.move('washing', 19, 26); m.move('washing', 3, 26, 1200)
    m.move('crowd', 2, 22, ['c26_refugee', 12]); m.move('crowd', 39, 25, ['c26_refugee2', 32])
    m.who('officer', 17, 24); m.who('refugee', 29, 25); m.who('mother', 9, 25); m.who('railman', 28, 12)
    m.who('lever', 35, 16); m.who('gap', 31, 17); m.who('sailor', 5, 15); m.who('boy', 20, 11)
    m.put(2, 2, '*'); m.put(39, 25, '*'); m.put(12, 15, '*')
    m.put(20, 25, '@')
    m.stations = [{'at': [30, 17], 'name': 'the rail bridge', 'id': 'bridge'}]
    return m


RUINS = dict([
    P('officer', 'Rebuilding Officer', 'c26_officer',
      S(["1945. The war is over, but look around. Bridges and rail lines are down, so food cannot get through.",
         "Many in France and Germany go hungry. Talk to the people on this bank and hear what they lost."], ['!c26_ruin_met'],
        'After 1945 ruined bridges and rail lines cut off food supplies. Many in France and Germany were badly fed, and recovery looked uncertain for about two years.', 'c26_ruin_met'),
      T(["Now help me fix the rail bridge, so the food train can cross.",
         "One of you works the crane by the bank. The other bolts each beam in place at the gap. Alone, you can do both."], ['c26_ruin>=3', '!c26_bridge_done'], True),
      S(["The train is across. Bread on the south bank tonight.",
         "Europe has to rebuild everything like this. Take this stone. It glowed in the rubble."], ['c26_bridge_done', '!c26_ruin_done'],
        'Western Europe rebuilt fast once the first hard years passed. Rail lines and bridges were repaired, and food began to move again.', 'c26_ruin_done', shard=1),
      T(["Hear three people on this bank first: the refugee, the mother and the rail worker."], ['c26_ruin_met', 'c26_ruin<3']),
      T(["The road east goes to Berlin. They say it is the front line of a new kind of war."])),
    P('refugee', 'Refugee', 'c26_refugee',
      S(["The Germans took me west to work in their factories. Now the border has moved, and my village is in another country.",
         "Hundreds of thousands of us are stuck in camps, waiting for somewhere to go."], ['c26_ruin_met', '!seen_refugee'],
        'Forced foreign labor and new borders left hundreds of thousands of refugees in camps across Europe after the war.', 'seen_refugee', 'c26_ruin'),
      T(["Some of us will go home. Some of us will never see home again."])),
    P('mother', 'Hungry Mother', 'c26_mother',
      S(["There is no milk in the town and no flour. The farms have food, but there is no way to bring it here.",
         "My children eat one meal a day."], ['c26_ruin_met', '!seen_mother'],
        'With transport wrecked, food could not reach the cities, and many families in France and Germany went hungry.', 'seen_mother', 'c26_ruin'),
      T(["If the train comes, we eat."])),
    P('railman', 'Rail Worker', 'c26_railman',
      S(["Every rail bridge on this line was blown up. A track that ends in a river is no use to anyone.",
         "Fix the bridges and the trains run. Run the trains and the towns live."], ['c26_ruin_met', '!seen_railman'],
        'Downed bridges and broken rail lines were one of the biggest problems after the war, because they stopped food and coal from moving.', 'seen_railman', 'c26_ruin'),
      T(["The crane is on the bank. The gap is at the end of my track."])),
    P('lever', 'Bridge Crane', 'c26_lever',
      T([], ['c26_ruin_met', '!c26_bridge_done'], True, {'mod': 'coop:lift'}),
      T(["The crane rests. The bridge is whole."], ['c26_bridge_done']),
      T(["A crane for lifting heavy bridge beams. The officer on the south bank is in charge."])),
    P('gap', 'Broken Span', 'c26_gap',
      T([], ['c26_ruin_met', '!c26_bridge_done'], True, {'mod': 'coop:bolt'}),
      T(["Solid steel all the way across now."], ['c26_bridge_done']),
      T(["The track stops dead at the water. Ask the officer on the south bank."])),
    P('sailor', 'Dutch Sailor', 'c26_sailor',
      S(["I just came back from Indonesia. The Japanese drove us out in the war, and when we returned the people fought us.",
         "The British found the same in Malaya. The colonies want to be free."], ['c26_ruin_met', '!seen_sailor'],
        'When the British returned to Malaya and the Dutch to Indonesia after the war, they met resistance from people who wanted independence.', 'seen_sailor'),
      T(["One by one, Europe is letting its colonies go. Some go quietly and some do not."])),
    P('boy', 'Boy in the Rubble', 'c26_boy',
      quiz(["I know all the new words. Do you? Get one right and I will give you the shiny stone I found."], ['c26_ruin_met', '!c26_q1'], 'c26_q1', "Right! Here, it is yours."),
      T(["I am going to be an engineer and build bridges that never fall down."])),
])

# ==========================================================================
# 2. Berlin, 1948: the city fed from the sky
# ==========================================================================

def berlin():
    m = Map(44, 28)
    m.rect(1, 3, 42, 5, ':'); m.rect(1, 9, 42, 6, ','); m.rect(1, 16, 42, 11, '_')
    m.frame('brick', gaps=side(0, (12, 13)) + side(43, (20, 21)))
    m.exit('x', side(0, (12, 13))); m.exit('p', side(43, (20, 21)))
    m.wall('fence', 1, 8, 27, 1); m.wall('fence', 36, 8, 7, 1)
    m.deco('c26_terminal', 14, 13, half=5, up=3)
    m.deco('c26_depot', 6, 19, half=3, up=2)
    m.deco('c26_flat', 30, 19, half=3, up=2); m.deco('c26_flat2', 39, 18, half=2, up=2)
    m.deco('c26_flat2', 22, 19, half=2, up=2)
    m.deco('c26_zonesign', 37, 24, half=0, up=0)
    m.deco('c26_hangar', 40, 12, half=2, up=2)
    for r in ((2, 25, 2, 1), (12, 26, 3, 1), (28, 26, 2, 1)):
        m.wall('crate', *r)
    m.flat('c26_runmark', (6, 5), (14, 5), (22, 5), (38, 5))
    m.flat('c26_rubble', (16, 23), (33, 24), (25, 25))
    m.move('flag', 14, 9); m.move('flag', 37, 23)
    m.move('crowd', 2, 17, ['c26_berliner', 18]); m.move('crowd', 41, 25, ['c26_berliner2', 30])
    m.who('pilot', 20, 15); m.who('diplomat', 26, 17); m.who('marshall', 14, 22); m.who('banker', 31, 22)
    m.who('mapper', 22, 24); m.who('girl', 8, 24); m.who('soviet', 39, 24)
    m.who('radio', 24, 10); m.who('apron', 32, 9)
    m.put(2, 4, '*'); m.put(41, 15, '*'); m.put(19, 26, '*')
    m.stations = [{'at': [6, 20], 'name': 'the depot', 'id': 'depot'}]
    m.deco('c26_truck', 33, 13, half=1); m.deco('c26_truck', 11, 23, half=1)
    m.deco('c26_sacks', 25, 12); m.deco('c26_sacks', 8, 16); m.deco('c26_coalpile', 35, 15, half=1)
    m.deco('c26_crates2', 29, 12); m.deco('c26_crates2', 4, 22); m.deco('c26_pillar', 18, 21); m.deco('c26_bin', 26, 21)
    return m


BERLIN = dict([
    P('pilot', 'Airlift Officer', 'c26_pilot',
      S(["Berlin, 1948. The city sits deep inside the Soviet zone, and the Soviets have cut every road and railway in.",
         "So we fly everything in. But first, hear how Europe split in two."], ['!c26_ber_met'],
        'Germany was split into four zones. When the West set up a stable currency, the USSR blockaded Berlin, and a huge American airlift kept the city supplied.', 'c26_ber_met'),
      T(["You have heard how the lines were drawn. The mapmaker by the shops wants help with her map."], ['c26_ber>=3', '!bloc_played'], True),
      T(["Now the planes. One of you talks them down from the radio hut. The other unloads at the apron and runs crates to the depot."], ['bloc_played', '!c26_air_done'], True),
      S(["Three planeloads in the depot. Multiply that by a few hundred flights a day and Berlin lives.",
         "Here. This fell out of a flour sack."], ['c26_air_done', '!c26_ber_done'],
        'The Berlin airlift beat the blockade. Soon two German nations formed, one in the West and one in the East, divided by a fortified border.', 'c26_ber_done', shard=1),
      T(["Hear three people first: the British diplomat, the American official and the bank clerk."], ['c26_ber_met', 'c26_ber<3']),
      T(["The road east goes to the new West, where money is starting to flow again."])),
    P('diplomat', 'British Diplomat', 'c26_diplomat',
      S(["In 1946 Winston Churchill said an Iron Curtain had come down across Europe.",
         "East of it, the Soviets now control Poland, Czechoslovakia, Hungary, Romania, Bulgaria and East Germany."], ['c26_ber_met', '!seen_diplomat'],
        'Churchill named the Iron Curtain in 1946. The Soviet Union set up communist states in Poland, Czechoslovakia, Bulgaria, Romania, Hungary and East Germany.', 'seen_diplomat', 'c26_ber'),
      T(["America now backs Greece, Turkey and Iran against Soviet pressure."])),
    P('marshall', 'Marshall Plan Official', 'c26_marshall',
      S(["In 1947 the United States started the Marshall Plan. We lend money so Western Europe can rebuild.",
         "Moscow says it is a trick to make Europe depend on America. It also keeps the communists out of power in France and Italy."], ['c26_ber_met', '!seen_marshall'],
        'The Marshall Plan of 1947 gave loans to rebuild Western Europe. The Soviets saw it as a tool of American power, and it also aimed to weaken communists in France and Italy.', 'seen_marshall', 'c26_ber'),
      T(["Factories that make things do not turn communist, or so we hope."])),
    P('banker', 'Bank Clerk', 'c26_banker',
      S(["We in the West got a new, stable currency so German trade could recover.",
         "The Soviets answered by closing the roads to Berlin. That is why the planes are here."], ['c26_ber_met', '!seen_banker'],
        'The Western powers backed German recovery with a stable new currency. The Soviets answered with the Berlin blockade.', 'seen_banker', 'c26_ber'),
      T(["Good money is a strong weapon."])),
    P('mapper', 'Mapmaker', 'c26_mapper',
      S(["My map of Europe is a mess. Sort each country to its side: the Western alliance or the Soviet bloc."], ['c26_ber>=3', '!bloc_played'], mod='game:bloc'),
      T(["Two alliances. NATO in 1949, and the Warsaw Pact to answer it."], ['bloc_played']),
      T(["Hear how the lines were drawn first, then come back."])),
    P('girl', 'Berlin Girl', 'c26_girl',
      quiz(["A plane lands every few minutes, day and night! Answer my question and you get a shiny stone."], ['c26_ber_met', '!c26_q2'], 'c26_q2', "Yes! Here, catch!"),
      T(["When I grow up I want to fly one of those planes."])),
    P('soviet', 'Soviet Soldier', 'c26_soviet',
      S(["This is our zone. The war cost us more than anyone, so we take German factories home as payment.",
         "Then the West makes its own money and its own plans. We will not just watch."], ['c26_ber_met', '!seen_soviet'],
        'The Soviets took heavy reparations from their zone of Germany, shipping factories and goods back to the Soviet Union.', 'seen_soviet'),
      T(["The line is the line."])),
    P('radio', 'Radio Hut', 'c26_radio',
      T([], ['bloc_played', '!c26_air_done'], True, {'mod': 'coop:call'}),
      T(["The radio hums. Planes land every few minutes."], ['c26_air_done']),
      T(["The radio crew is busy. Talk to the airlift officer first."])),
    P('apron', 'Unloading Crew', 'c26_apron',
      T([], ['bloc_played', '!c26_air_done'], True, {'mod': 'coop:unload'}),
      T(["Coal, flour and milk powder, all day long."], ['c26_air_done']),
      T(["Crates come off the planes here. The airlift officer gives the orders."])),
])

# ==========================================================================
# 3. Western Europe, the 1950s: welfare, planning and the Common Market
# ==========================================================================

def boom():
    m = Map(42, 28)
    m.rect(1, 9, 40, 2, '_'); m.rect(15, 11, 12, 6, ','); m.rect(28, 12, 10, 6, ':'); m.rect(1, 21, 40, 2, '_')
    m.frame('stucco', gaps=side(0, (6, 7)) + side(41, (21, 22)))
    m.exit('x', side(0, (6, 7))); m.exit('p', side(41, (21, 22)))
    m.deco('c26_block', 8, 5, half=4, up=3); m.deco('c26_block', 34, 5, half=4, up=3)
    m.deco('c26_clinic', 20, 5, half=3, up=3)
    m.deco('c26_market', 21, 19, half=4, up=3)
    m.deco('c26_cafe', 8, 19, half=3, up=2)
    m.deco('c26_shop', 33, 25, half=2, up=1)
    for r in ((28, 12, 1, 6), (37, 12, 1, 6)):
        m.wall('hedge', *r)
    for x, y in ((4, 8), (13, 8), (26, 8), (36, 8), (3, 20), (14, 20), (28, 20)): m.deco('c26_tree', x, y)
    m.deco('c26_lamp', 14, 12); m.deco('c26_lamp', 27, 12); m.deco('c26_bench', 32, 14, half=1, up=0)
    m.flat('c26_tram', (6, 10), (34, 10)); m.flat('c26_tram', (12, 22), (28, 22))
    m.move('fountain', 21, 14)
    m.move('flag', 18, 16); m.move('flag', 24, 16)
    m.move('crowd', 2, 9, ['c26_shopper', 26]); m.move('crowd', 39, 22, ['c26_shopper2', 14])
    m.who('mayor', 20, 12); m.who('nurse', 20, 7); m.who('planner', 15, 13); m.who('parent', 9, 7)
    m.who('customs', 22, 21); m.who('veteran', 33, 16); m.who('suez', 37, 24); m.who('guest', 26, 24)
    m.who('kid', 4, 14)
    m.put(2, 2, '*'); m.put(39, 18, '*'); m.put(16, 25, '*')
    m.deco('c26_car_red', 8, 10, half=1); m.deco('c26_car_cream', 31, 10, half=1); m.deco('c26_car_teal', 30, 21, half=1)
    m.deco('c26_planter', 12, 11); m.deco('c26_planter', 29, 19); m.deco('c26_pillar', 13, 7); m.deco('c26_pillar', 27, 23); m.deco('c26_bin', 40, 8)
    return m


BOOM = dict([
    P('mayor', 'Christian Democrat Mayor', 'c26_mayor',
      S(["Welcome to the new Western Europe. My party, the Christian Democrats, stands for democracy and careful reform.",
         "Government now looks after people from cradle to grave. Ask around and see how."], ['!c26_boom_met'],
        'Christian Democratic parties led much of postwar Western Europe. They were committed to democracy and moderate reform, and they helped build the welfare state.', 'c26_boom_met'),
      T(["Now see the man from the Common Market, down by the new office. Borders are opening for trade."], ['c26_boom>=3', '!tariff_played'], True),
      S(["Six nations trading as one, and the shops are full. Take this. Someone paid their tax with it."], ['tariff_played', '!c26_boom_done'],
        'In 1957 West Germany, France, Italy, Belgium, the Netherlands and Luxembourg formed the Common Market, cutting tariffs and letting workers and money move freely.', 'c26_boom_done', shard=1),
      T(["Hear three people first: the nurse, the planner and the parent."], ['c26_boom_met', 'c26_boom<3']),
      T(["Young people want more than a full shop window. You will see them in the streets ahead."])),
    P('nurse', 'Clinic Nurse', 'c26_nurse',
      S(["In Britain, since 1947, a visit to the doctor is free. Many countries now pay part of everyone's medical bills.",
         "And if you lose your job, unemployment insurance helps until you find another."], ['c26_boom_met', '!seen_nurse'],
        'The welfare state gave unemployment insurance and medical care. Britain offered free health care from 1947, and other nations paid part of medical costs.', 'seen_nurse', 'c26_boom'),
      T(["Nobody should go without a doctor because they are poor."])),
    P('planner', 'Government Planner', 'c26_planner',
      S(["I trained in engineering and economics. My job is to plan: where to build roads, which industries to grow.",
         "People call us technocrats. We think good planning can make growth steady."], ['c26_boom_met', '!seen_planner'],
        'Technocrats, experts trained in engineering or economics, planned economic growth in Western governments.', 'seen_planner', 'c26_boom'),
      T(["Up to a quarter of the national income goes to welfare in some countries now."])),
    P('parent', 'Parent of Five', 'c26_parent',
      S(["We live in a new government flat, like over a quarter of people in Britain.",
         "With five children, the family allowance raises our income by up to 40 percent."], ['c26_boom_met', '!seen_parent'],
        'Welfare states paid family allowances and built public housing. By the 1950s over a quarter of Britons lived in government housing.', 'seen_parent', 'c26_boom'),
      T(["Five children and a warm flat. We are doing all right."])),
    P('customs', 'Common Market Official', 'c26_customs',
      S(["Six countries, one market. Help me wave the right trucks through and charge the right ones."], ['c26_boom>=3', '!tariff_played'], mod='game:tariff'),
      T(["No tariffs inside, one tariff outside. Britain and others will join later."], ['tariff_played']),
      T(["Hear what the welfare state means first. Then come and work the border with me."])),
    P('veteran', 'French Veteran', 'c26_veteran',
      S(["I fought in Algeria. It was France's oldest colony in Africa, and many Europeans had settled there.",
         "The fighting nearly caused civil war at home, until de Gaulle gave Algeria its independence in 1962."], ['c26_boom_met', '!seen_veteran'],
        'France fought hard to keep Algeria, its oldest African colony with a large European minority. The war threatened civil war in France until de Gaulle granted independence in 1962.', 'seen_veteran'),
      T(["France had already lost Vietnam in 1954."])),
    P('suez', 'Canal Pilot', 'c26_suez',
      S(["In 1956 Egypt took over the Suez Canal. Britain and France attacked to get it back.",
         "Then the United States and the Soviets both told them to stop, and they did."], ['c26_boom_met', '!seen_suez'],
        'In 1956 Egypt nationalized the Suez Canal. Britain and France attacked, but pressure from the United States and the Soviet Union quickly ended the fighting.', 'seen_suez'),
      T(["That was when we knew Europe could not order the world around anymore."])),
    P('guest', 'Guest Worker', 'c26_guest',
      S(["I came here from Turkey to work, because the factories need hands. They call us guest workers.",
         "The pay is low and the work is not steady. Many people keep us apart and treat us badly."], ['c26_boom_met', '!seen_guest'],
        'Western Europe needed workers, first from Southern Europe, then from Turkey, Africa and Asia. These guest workers often faced low pay, segregation and discrimination.', 'seen_guest'),
      T(["In France, half of all workers had service jobs by 1968. Clerks, teachers, nurses."])),
    P('kid', 'Schoolgirl', 'c26_kid',
      quiz(["We have a test tomorrow. Help me study! Answer one and you can have my lucky stone."], ['c26_boom_met', '!c26_q3'], 'c26_q3', "Thank you! Now I will pass for sure."),
      T(["My school is new, my doctor is free and my mum's flat has hot water."])),
])

# ==========================================================================
# 4. Streets of change, the 1960s and 70s
# ==========================================================================

def protest():
    m = Map(42, 28)
    m.rect(1, 10, 40, 4, '_'); m.rect(1, 14, 40, 1, ','); m.rect(1, 9, 40, 1, ',')
    m.rect(28, 17, 12, 4, ':'); m.rect(4, 17, 12, 7, ',')
    m.frame('brick', gaps=side(0, (20, 21)) + side(41, (6, 7)))
    m.exit('x', side(0, (20, 21))); m.exit('p', side(41, (6, 7)))
    m.deco('c26_univ', 10, 6, half=5, up=4)
    m.deco('c26_tvshop', 30, 5, half=3, up=2)
    m.deco('c26_records', 36, 24, half=2, up=2)
    m.deco('c26_cafe', 24, 25, half=3, up=2)
    for r in ((18, 12, 4, 1), (25, 11, 3, 1)):
        m.wall('barricade', *r)
    m.deco('c26_lamp', 3, 9); m.deco('c26_lamp', 38, 15)
    for x, y in ((29, 17), (38, 17), (9, 16), (26, 16)): m.deco('c26_tree', x, y)
    m.flat('c26_leaflet', (6, 11), (15, 13), (31, 11), (37, 12), (12, 20))
    m.flat('c26_chalk', (8, 19), (34, 19))
    m.move('crowd', 2, 11, ['c26_marcher', 38]); m.move('crowd', 39, 12, ['c26_marcher2', 4])
    m.move('crowd', 6, 22, ['c26_student', 14])
    m.move('flag', 22, 9); m.move('leaves', 33, 18)
    m.who('leader', 12, 8); m.who('marcher', 24, 15); m.who('feminist', 6, 17); m.who('antiwar', 18, 19)
    m.who('books', 14, 23); m.who('tv', 30, 7); m.who('green', 33, 19); m.who('fan', 36, 25)
    m.who('cafe', 20, 22)
    m.put(2, 2, '*'); m.put(39, 26, '*'); m.put(39, 2, '*')
    m.deco('c26_car_teal', 6, 13, half=1); m.deco('c26_car_cream', 33, 13, half=1)
    m.deco('c26_bin', 10, 8); m.deco('c26_pillar', 22, 7); m.deco('c26_bin', 30, 16)
    return m


PROTEST = dict([
    P('leader', 'Student Leader', 'c26_leader',
      S(["The 1960s. The shops are full and we are tired of being told to be quiet and buy things.",
         "Students, women, Black Americans and many others want change. Listen to three of them."], ['!c26_pro_met'],
        'In the 1960s students attacked the materialism and dullness of Western society and protested the Vietnam War. In France in 1968 the unrest became almost a revolution.', 'c26_pro_met'),
      T(["The bookseller by the square has a game about who stood for what. Go and see her."], ['c26_pro>=3', '!rights_played'], True),
      S(["Now you know what we are fighting for. Take this. It was stuck in a cobblestone."], ['rights_played', '!c26_pro_done'],
        'Protest movements in the West pushed for civil rights, women\'s rights, peace and the environment, and changed politics for decades.', 'c26_pro_done', shard=1),
      T(["Hear three people first: the marcher, the feminist and the student against the war."], ['c26_pro_met', 'c26_pro<3']),
      T(["East of here there is a wall nobody voted for."])),
    P('marcher', 'Civil Rights Marcher', 'c26_marcher',
      S(["In August 1963 more than 250,000 of us gathered in Washington with Martin Luther King Jr.",
         "Officials expected trouble. Instead the march was peaceful, and it was huge."], ['c26_pro_met', '!seen_marcher'],
        'In August 1963 over 250,000 people marched peacefully in Washington with Martin Luther King Jr. for civil rights.', 'seen_marcher', 'c26_pro'),
      T(["Equal rights, now. Not someday."])),
    P('feminist', 'Feminist Writer', 'c26_feminist',
      S(["Simone de Beauvoir wrote The Second Sex in 1949. Betty Friedan wrote The Feminine Mystique.",
         "Women are almost half of all workers now. We want equal pay and equal rights."], ['c26_pro_met', '!seen_feminist'],
        'A new feminism grew from books like The Second Sex and The Feminine Mystique. By the 1970s women were 44 percent of the labor force.', 'seen_feminist', 'c26_pro'),
      T(["A woman is not just somebody's wife."])),
    P('antiwar', 'Student Against the War', 'c26_antiwar',
      S(["By 1968 the United States had 550,000 soldiers in Vietnam.",
         "Campuses all over America and Europe are full of students saying it is wrong."], ['c26_pro_met', '!seen_antiwar'],
        'The Vietnam War set off campus protests. By 1968 the United States had 550,000 troops in Vietnam.', 'seen_antiwar', 'c26_pro'),
      T(["Make peace, not war."])),
    P('books', 'Bookseller', 'c26_books',
      S(["Everyone in my shop is arguing about who stood for what. Match each one to the cause."], ['c26_pro>=3', '!rights_played'], mod='game:rights'),
      T(["Books change minds. Slowly."], ['rights_played']),
      T(["Listen to the people in the street first, then come back to my shop."])),
    P('tv', 'Shopper at the TV Window', 'c26_tv',
      S(["Look at the news! The Soviets put missiles in Cuba, and the whole world held its breath.",
         "In the end Khrushchev took them out. That was 1962."], ['c26_pro_met', '!seen_tv'],
        'In the Cuban missile crisis of 1962 the Soviets placed missiles in Cuba. After a tense standoff with the United States, they removed them.', 'seen_tv'),
      T(["Everyone has a television now. The whole world watches the same news."])),
    P('green', 'Green Activist', 'c26_green',
      S(["In the 1970s some of us started the Greens. We are against growth that eats the land and poisons the rivers.",
         "Our members in the West German parliament even refuse to wear suits and ties."], ['c26_pro_met', '!seen_green'],
        'In the 1970s environmental movements opposed unlimited growth. Green members of the West German parliament refused the usual coats and ties.', 'seen_green'),
      T(["Protect the forests, the rivers and the air."])),
    P('fan', 'Beatles Fan', 'c26_fan',
      S(["The Beatles are from Liverpool. They took American rock and added a working-class British style.",
         "Old people say American films and Coca-Cola are taking over. They call it coca-colonization."], ['c26_pro_met', '!seen_fan'],
        'American culture spread across Europe. The Beatles from Liverpool built on American styles with a British working-class flavor, and critics spoke of coca-colonization.', 'seen_fan'),
      T(["She loves you, yeah, yeah, yeah."])),
    P('cafe', 'Café Owner', 'c26_cafeowner',
      T(["The students argue all night and buy one coffee each. Still, I like them."])),
])

# ==========================================================================
# 5. East Berlin, 1961: a wall across the city
# ==========================================================================

def wall():
    m = Map(44, 28)
    m.rect(1, 1, 9, 26, ','); m.rect(11, 1, 3, 26, '_'); m.rect(10, 13, 5, 2, ':')
    m.rect(15, 18, 28, 2, ':')
    m.frame('block', gaps=side(0, (13, 14)) + side(43, (19, 20)))
    m.exit('x', side(0, (13, 14))); m.exit('p', side(43, (19, 20)))
    m.wall('berlinwall', 10, 1, 1, 12); m.wall('berlinwall', 10, 15, 1, 12)
    m.wall('fence', 14, 1, 1, 12); m.wall('fence', 14, 15, 1, 12)
    m.deco('c26_tower', 12, 6, half=1, up=2); m.deco('c26_tower', 12, 23, half=1, up=2)
    m.deco('c26_booth', 12, 16, half=1, up=1)
    m.deco('c26_lamp', 3, 11); m.deco('c26_lamp', 8, 20); m.deco('c26_lamp', 26, 19)
    m.deco('c26_kiosk', 5, 5, half=2, up=1); m.deco('c26_flat', 5, 24, half=3, up=2)
    m.deco('c26_e_block', 22, 5, half=4, up=3); m.deco('c26_e_block', 36, 5, half=4, up=3)
    m.deco('c26_e_factory', 36, 15, half=3, up=2)
    for i, x in enumerate((19, 28, 37)):
        m.deco('c26_e_shop', x, 22, half=2, up=1)
    m.deco('c26_e_banner', 24, 13, half=1, up=0)
    m.flat('c26_e_crack', (18, 10), (27, 16), (40, 11), (31, 25))
    m.move('smoke', 35, 11); m.move('smoke', 38, 11, 1300)
    m.move('crowd', 16, 25, ['c26_easterner', 41])
    m.move('flag', 22, 1)
    m.who('teacher', 17, 12); m.who('striker', 24, 9); m.who('hungarian', 30, 15); m.who('party', 21, 16)
    m.who('eplanner', 38, 17); m.who('athlete', 32, 10); m.who('guard', 12, 12)
    m.who('westie', 6, 17)
    m.who('shop1', 19, 23); m.who('shop2', 28, 23); m.who('shop3', 37, 23)
    m.put(3, 25, '*'); m.put(41, 25, '*'); m.put(16, 2, '*')
    m.deco('c26_e_car', 28, 9, half=1); m.deco('c26_e_car', 40, 15, half=1); m.deco('c26_coalpile', 20, 8, half=1); m.deco('c26_bin', 16, 6)
    return m


WALL = dict([
    P('teacher', 'East Berlin Teacher', 'c26_teacher',
      S(["1961. Almost overnight they built this wall. So many people were leaving for the West that the state had to stop them.",
         "Barbed wire, guard towers and armed patrols. Ask my neighbors why so many wanted to go."], ['!c26_wall_met'],
        'In 1961 East Germany built the Berlin Wall to stop people fleeing west, where there were more goods and more freedom. Barbed wire and armed guards kept people in.', 'c26_wall_met'),
      T(["The state planner by the factory can show you how the plan works. Then try to buy something in our shops."], ['c26_wall>=3', '!plan_played'], True),
      T(["Now go shopping. One of you checks which shop has a delivery today. The other holds a place in the line."], ['plan_played', '!c26_queue_done'], True),
      S(["Three things bought, and only half a day gone. Lucky!",
         "Take this. It was in my change. It is worth more than our money."], ['c26_queue_done', '!c26_wall_done'],
        'Soviet bloc planners put heavy industry first. Cars, housing and even small things like bathtub plugs were scarce, and people waited in long lines.', 'c26_wall_done', shard=1),
      T(["Hear three of my neighbors first: the old striker, the Hungarian and the Party member."], ['c26_wall_met', 'c26_wall<3']),
      T(["East, all the way to Moscow, is the heart of it all."])),
    P('striker', 'Old Striker', 'c26_striker',
      S(["In 1953 we workers in East Germany went on strike against the government.",
         "Soviet tanks rolled in and crushed us. I learned to keep my head down."], ['c26_wall_met', '!seen_striker'],
        'In 1953 East German workers rose up against their communist government. Soviet troops put the uprising down.', 'seen_striker', 'c26_wall'),
      T(["Some things you only say in a whisper here."])),
    P('hungarian', 'Hungarian Refugee', 'c26_hungarian',
      S(["In 1956 Hungary tried to break free of Moscow. Soviet troops crushed us in days.",
         "Poland was luckier that year. Its new leader stopped forcing farms together and won more room for the church."], ['c26_wall_met', '!seen_hungarian'],
        'In 1956 a new Hungarian government was crushed by Soviet troops. Poland gained some freedom: its leader halted collective farms and the church gained more tolerance.', 'seen_hungarian', 'c26_wall'),
      T(["Moscow decides how far any of us may go."])),
    P('party', 'Party Member', 'c26_party',
      S(["Our country is part of the Warsaw Pact, and our economy is planned together with the other socialist countries.",
         "Steel and machines first. Shirts and refrigerators can wait."], ['c26_wall_met', '!seen_party'],
        'The Soviet bloc joined in the Warsaw Pact and coordinated economic plans. Heavy industry got priority over consumer goods.', 'seen_party', 'c26_wall'),
      T(["The plan is the plan."])),
    P('eplanner', 'State Planner', 'c26_eplanner',
      S(["The plan says what the factories make. Help me sort the goods as they come down the belt."], ['c26_wall>=3', '!plan_played'], mod='game:plan'),
      T(["Tanks and steel on time. Bathtub plugs, maybe next year."], ['plan_played']),
      T(["Hear my neighbors first, then come and see the plan."])),
    P('athlete', 'Young Athlete', 'c26_athlete',
      S(["The state finds talented kids and trains us for sport. Medals show the world our system works.",
         "In summer, workers get holidays on the Black Sea beaches."], ['c26_wall_met', '!seen_athlete'],
        'Communist states ran big sports programs that won many Olympic medals, and workers took state holidays at Black Sea beaches.', 'seen_athlete'),
      T(["Faster, higher, stronger. For the state."])),
    P('guard', 'Border Guard', 'c26_guard',
      T(["Papers. Keep moving. Do not look at the wall."])),
    P('westie', 'West Berliner', 'c26_westie',
      S(["My sister lives three streets that way, on the other side. Now I can only wave to her from a platform.",
         "Here in the West the shops are full. That is exactly why they built it."], ['c26_wall_met', '!seen_westie'],
        'The Berlin Wall split families overnight. The richer West and its consumer goods drew people from the East.', 'seen_westie'),
      T(["One day this wall will come down. It has to."])),
    P('shop1', 'Shoe Shop', 'c26_shopsign',
      T([], ['plan_played', '!c26_queue_done'], True, {'mod': 'coop:shop:0'}),
      T(["Empty shelves and a sign: back soon."])),
    P('shop2', 'Hardware Shop', 'c26_shopsign2',
      T([], ['plan_played', '!c26_queue_done'], True, {'mod': 'coop:shop:1'}),
      T(["Nails, maybe. Plugs, never."])),
    P('shop3', 'Grocery', 'c26_shopsign3',
      T([], ['plan_played', '!c26_queue_done'], True, {'mod': 'coop:shop:2'}),
      T(["Cabbage, potatoes, a long line."])),
])

# ==========================================================================
# 6. Moscow, 1957: rockets, thaw and a satellite
# ==========================================================================

def moscow():
    m = Map(42, 28)
    m.rect(1, 3, 40, 12, ','); m.rect(1, 15, 40, 3, '_')
    m.frame('kremlin', gaps=side(0, (20, 21)))
    m.exit('x', side(0, (20, 21)))
    m.wall('kremlin', 1, 1, 40, 2)
    m.deco('c26_spire', 6, 2, half=1, up=0, solid=False); m.deco('c26_spire', 36, 2, half=1, up=0, solid=False)
    m.deco('c26_dome', 34, 7, half=3, up=3)
    m.deco('c26_rocket', 10, 10, half=2, up=6)
    m.deco('c26_poster', 22, 6, half=2, up=1)
    m.deco('c26_e_block', 20, 24, half=4, up=3)
    m.deco('c26_mausoleum', 26, 12, half=2, up=1)
    for x, y in ((3, 20), (6, 24), (10, 21), (30, 24), (38, 22)): m.deco('c26_birch', x, y)
    m.deco('c26_lamp', 8, 14); m.deco('c26_lamp', 33, 14); m.deco('c26_lamp', 20, 18)
    m.flat('c26_snow', (14, 4), (29, 11), (18, 13), (4, 13), (39, 10))
    m.move('flag', 22, 3); m.move('flag', 30, 3)
    m.move('crowd', 14, 16, ['c26_muscovite', 38]); m.move('crowd', 39, 17, ['c26_muscovite2', 15])
    m.move('smoke', 12, 3)
    m.who('engineer', 10, 12); m.who('speech', 22, 10); m.who('writer', 28, 14); m.who('doctor', 6, 18)
    m.who('archivist', 15, 13); m.who('farmer', 31, 19); m.who('sailor2', 37, 12); m.who('painter', 24, 8)
    m.who('smog', 38, 17); m.who('grandma', 19, 19)
    m.put(2, 4, '*'); m.put(25, 26, '*'); m.put(40, 4, '*')
    m.put(39, 25, 'G')
    m.deco('c26_snowheap', 14, 11, half=1); m.deco('c26_snowheap', 36, 9, half=1); m.deco('c26_snowheap', 5, 13, half=1)
    m.deco('c26_snowheap', 9, 23, half=1); m.deco('c26_snowheap', 34, 20, half=1); m.deco('c26_birch', 13, 24); m.deco('c26_birch', 27, 20)
    return m


MOSCOW = dict([
    P('engineer', 'Rocket Engineer', 'c26_engineer',
      S(["Welcome to Moscow. Stalin is gone, and we are about to beat the Americans into space.",
         "But first understand what changed here. Talk to three Muscovites."], ['!c26_mos_met'],
        'After Stalin died in 1953, the Soviet Union stayed a one-party state but loosened some controls. Science got huge support.', 'c26_mos_met'),
      T(["The archivist can help you put the big events of these years in order."], ['c26_mos>=3', '!thaw_played'], True),
      S(["Now my rocket. Fill the tanks and fire each stage at the right moment."], ['thaw_played', '!sputnik_played'], mod='game:sputnik'),
      S(["Beep, beep, beep. Sputnik, the first satellite, going round the Earth! The Americans are stunned.",
         "This stone fell out of the sky the moment it launched. Take it to your rift."], ['sputnik_played', '!c26_mos_done'],
        'In 1957 the Soviet Union launched Sputnik, the first satellite, ahead of the United States. It showed the strength of Soviet science.', 'c26_mos_done', shard=1),
      T(["Hear three people first: the man who heard the secret speech, the writer and the doctor."], ['c26_mos_met', 'c26_mos<3']),
      T(["The rift is by the birches in the south-east corner."])),
    P('speech', 'Party Delegate', 'c26_speech',
      S(["In 1956 Khrushchev gave a secret speech. He said Stalin was a criminal who killed loyal people.",
         "Nobody had ever said that aloud. Things are a little looser now."], ['c26_mos_met', '!seen_speech'],
        'In 1956 Nikita Khrushchev denounced Stalin in a secret speech. Controls loosened a little, but critics could still be sent to mental hospitals or into exile.', 'seen_speech', 'c26_mos'),
      T(["Khrushchev says we will bury the West. He also says we can live side by side. Which is it?"])),
    P('writer', 'Young Reader', 'c26_writer',
      S(["I am reading Solzhenitsyn in secret. He writes about the prison camps.",
         "Writers who criticize the state can be thrown out of the country. Official art must praise workers and the Party."], ['c26_mos_met', '!seen_writer'],
        'Soviet art had to follow socialist realism. Writers like Solzhenitsyn exposed the prison camps, and he was later exiled to the United States.', 'seen_writer', 'c26_mos'),
      T(["They say he finds the West too greedy too. He likes nobody's rules."])),
    P('doctor', 'Woman Doctor', 'c26_doctor',
      S(["Most married women here work. Most doctors are women, like me.",
         "But we still do all the shopping and cooking, and doctors are not paid like engineers."], ['c26_mos_met', '!seen_doctor'],
        'In the Soviet Union most married women worked, and women came to dominate medicine, though such jobs had lower pay and status than many men\'s.', 'seen_doctor', 'c26_mos'),
      T(["Two jobs, really. One at the hospital, one at home."])),
    P('archivist', 'Archivist', 'c26_archivist',
      S(["My files are all out of order. Put the big events of these years in the right sequence."], ['c26_mos>=3', '!thaw_played'], mod='game:thaw'),
      T(["History in the right order. The rocket man is waiting for you."], ['thaw_played']),
      T(["Talk to the people in the square first."])),
    P('farmer', 'Farm Volunteer', 'c26_farmer',
      S(["Khrushchev sent us to plough new land in Siberia and Central Asia. The first harvests were good.",
         "Then the soil blew away. That failure will cost him his job."], ['c26_mos_met', '!seen_farmer'],
        'Khrushchev pushed to farm new lands in Siberia, but the plan failed and helped lead to his removal from power.', 'seen_farmer'),
      T(["Wheat does not grow just because a leader says so."])),
    P('sailor2', 'Soviet Sailor', 'c26_sailor2',
      S(["In 1962 I sailed missiles to Cuba. The Americans blocked the sea.",
         "We turned around and the missiles came home. The world was very close to war."], ['c26_mos_met', '!seen_sailor2'],
        'In 1962 the Soviet Union put missiles in Cuba. After a crisis with the United States the missiles were removed.', 'seen_sailor2'),
      T(["I never want to see a crisis like that again."])),
    P('painter', 'Poster Painter', 'c26_painter',
      T(["Strong workers, bright tractors, happy farmers. That is the only art they let me paint."])),
    P('grandma', 'Grandmother', 'c26_grandma',
      S(["Here the church may not teach anyone under 18, and the schools say faith is superstition.",
         "At church on Sunday it is mostly old women like me."], ['c26_mos_met', '!seen_grandma'],
        'Communist states attacked religion. In the Soviet Union the church could not teach anyone under 18, and by the 1950s mostly older people went to church.', 'seen_grandma'),
      T(["They can close the school, but not my heart."])),
    P('smog', 'Factory Worker', 'c26_smog',
      S(["The plan says make more steel, always more. Nobody plans for clean air or clean water.",
         "In some regions a quarter of the land is ruined by pollution."], ['c26_mos_met', '!seen_smog'],
        'Soviet bloc industry badly damaged the environment. Up to a quarter of the land in some areas was degraded.', 'seen_smog'),
      T(["You can taste the factory in the snow."])),
])
def area(m, people, **a):
    c26 = {'walls': m.walls, 'decor': m.decor, 'moving': m.moving, 'stations': m.stations, 'people': []}
    if set(m.at) != set(people): raise SystemExit(f'{a["name"]}: people do not match places')
    for key, d in people.items():
        c26['people'].append(dict(d, id=key, at=list(m.at[key])))
    a['map'] = m.rows()
    a['c26'] = c26
    a['clouds'] = False
    return a


def EX(to, at, travel, cond=None, locked=None):
    e = {'to': to, 'at': at, 'travel': travel}
    if cond: e.update({'if': [cond], 'locked': locked})
    return e


def quest(qid, title, start, *steps):
    q = {'id': qid, 'title': title, 'steps': [{'text': t, 'done': d} for d, t in steps]}
    if start: q['start'] = start
    return q




AREAS = {
    'ruins': area(ruins(), RUINS, name='A ruined city, 1945', sub='Europe after the war', ambient='dust',
        scrolls=["In 1954 the United States tested a nuclear weapon in the Marshall Islands. The Cold War made such tests a fear for the whole world.",
                 "Western Europe had led the world for centuries. After 1945 its power faded, and two new giants, the United States and the Soviet Union, took over.",
                 "France fought to keep Vietnam and gave it up only in 1954, after heavy defeats."],
        exits={'p': EX('berlin', 'x', "East across a divided land...\n\nBerlin, 1948.", 'c26_ruin_done', 'The officer still needs the bridge.')}),
    'berlin': area(berlin(), BERLIN, name='Berlin, 1948', sub='A city fed from the sky',
        scrolls=["After 1944 Germany was split into four zones, run by the United States, Britain, France and the Soviet Union.",
                 "The Baltic states, Estonia, Latvia and Lithuania, were swallowed up by the Soviet Union.",
                 "NATO, formed in 1949, joined the United States and Canada with Western Europe against possible Soviet attack."],
        exits={'x': EX('ruins', 'p', 'Back west...\n\nThe ruined city.'),
               'p': EX('boom', 'x', "Ten years on, the West is rebuilt...\n\nWestern Europe, the 1950s.", 'c26_ber_done', 'The airlift officer still needs you.')}),
    'boom': area(boom(), BOOM, name='Western Europe, 1950s', sub='Full shops and the welfare state',
        scrolls=["By the 1950s up to a quarter of the national income of France and Holland went to welfare.",
                 "Television and cars spread to almost every Western home, and millions took holidays on sunny beaches in Italy and Spain.",
                 "The Common Market later grew to include Britain, Ireland, Denmark, Greece, Spain, Portugal and others."],
        exits={'x': EX('berlin', 'p', 'Back to Berlin...\n\nThe airfield.'),
               'p': EX('protest', 'x', "The children of the boom grow up...\n\nThe streets of the 1960s.", 'c26_boom_done', 'The mayor is not done with you.')}),
    'protest': area(protest(), PROTEST, name='Streets of change, 1960s', sub='Students, marchers and new ideas',
        scrolls=["In 1968 students and workers in France rose up together. It came close to a revolution.",
                 "Protesters said Western life had become too focused on buying things, and the welfare state had grown stuffy and dull.",
                 "Britain lost its world role as its empire ended, but kept close ties with the United States."],
        exits={'x': EX('boom', 'p', 'Back to the 1950s...\n\nWestern Europe.'),
               'p': EX('wall', 'x', "Behind the Iron Curtain...\n\nEast Berlin, 1961.", 'c26_pro_done', 'The student leader still needs you.')}),
    'wall': area(wall(), WALL, name='East Berlin, 1961', sub='A wall across the city',
        scrolls=["In the late 1970s Polish workers formed an independent union called Solidarity.",
                 "In 1968 Soviet troops crushed a reform movement in Czechoslovakia.",
                 "Eastern European farmers disliked collective farms, and food was often short."],
        exits={'x': EX('protest', 'p', 'Back to the West...\n\nThe streets of change.'),
               'p': EX('moscow', 'x', "East to the center of the Soviet world...\n\nMoscow, the Khrushchev years.", 'c26_wall_done', 'The teacher still needs you.')}),
    'moscow': area(moscow(), MOSCOW, name='Moscow, the Khrushchev years', sub='Rockets, snow and a thaw',
        scrolls=["Khrushchev spoke of peaceful coexistence. He hoped to beat the West by growing faster, not by war.",
                 "After Khrushchev fell, Soviet life stayed steady into the 1980s, but growth was slow and harvests often failed.",
                 "Stalin's death in 1953 left a ruling committee that balanced the army, the police and the Party."],
        exits={'x': EX('wall', 'p', 'West again...\n\nEast Berlin.')}),
}


QUESTS = [
    quest('ruins', 'Rebuild', None, ('c26_ruin_met', 'Meet the rebuilding officer'), ('c26_ruin>=3', 'Hear 3 people on the bank'),
          ('c26_bridge_done', 'Fix the rail bridge'), ('c26_ruin_done', 'Report to the officer')),
    quest('berlin', 'The Airlift', 'c26_ruin_done', ('c26_ber_met', 'Meet the airlift officer'), ('c26_ber>=3', 'Hear how Europe split'),
          ('bloc_played', "Sort the mapmaker's map"), ('c26_air_done', 'Land and store 3 planeloads'), ('c26_ber_done', 'Report to the officer')),
    quest('boom', 'The Welfare State', 'c26_ber_done', ('c26_boom_met', 'Meet the mayor'), ('c26_boom>=3', 'Hear 3 people in town'),
          ('tariff_played', 'Work the Common Market border'), ('c26_boom_done', 'Return to the mayor')),
    quest('protest', 'Streets of Change', 'c26_boom_done', ('c26_pro_met', 'Meet the student leader'), ('c26_pro>=3', 'Hear 3 protesters'),
          ('rights_played', 'Match the causes'), ('c26_pro_done', 'Return to the student leader')),
    quest('wall', 'The Wall', 'c26_pro_done', ('c26_wall_met', 'Meet the teacher'), ('c26_wall>=3', 'Hear 3 neighbors'),
          ('plan_played', 'Run the state plan'), ('c26_queue_done', 'Buy 3 things in the shops'), ('c26_wall_done', 'Return to the teacher')),
    quest('moscow', 'Into Space', 'c26_wall_done', ('c26_mos_met', 'Meet the rocket engineer'), ('c26_mos>=3', 'Hear 3 Muscovites'),
          ('thaw_played', "Order the archivist's files"), ('sputnik_played', 'Launch the rocket'), ('c26_mos_done', 'Return to the engineer')),
    quest('rift', 'Through the Curtain', 'c26_ruin_met', ('shards>=18', 'Collect 18 time shards'), ('never', 'Enter the rift in Moscow')),
]

VOCAB = [
    ('Iron Curtain', "Churchill's name for the line dividing Europe"),
    ('Cold War', 'Long standoff between the United States and the Soviet Union'),
    ('Marshall Plan', 'American loans of 1947 to rebuild Western Europe'),
    ('Berlin airlift', 'American flights that supplied Berlin during the blockade'),
    ('NATO', 'Western military alliance formed in 1949'),
    ('Warsaw Pact', 'Military alliance of the Soviet Union and Eastern Europe'),
    ('Decolonization', 'European colonies winning their independence'),
    ('Welfare state', 'Government that gives health care, housing and other aid'),
    ('Technocrats', 'Experts in engineering or economics who plan for government'),
    ('Christian Democrats', 'Postwar parties for democracy and moderate reform'),
    ('Common Market', 'Six nations that cut tariffs between them in 1957'),
    ('Guest workers', 'Immigrant workers who often faced discrimination'),
    ('Coca-colonization', 'Complaint that American culture was taking over Europe'),
    ('Greens', 'Environmental movement against unlimited growth'),
    ('The Second Sex', "Simone de Beauvoir's book that inspired new feminism"),
    ('Berlin Wall', 'Barrier built in 1961 to stop East Germans leaving'),
    ('Socialist realism', 'Official Soviet art praising workers and the state'),
    ('De-Stalinization', "Khrushchev's attack on Stalin's rule"),
    ('Nikita Khrushchev', 'Soviet leader who denounced Stalin in 1956'),
    ('Peaceful coexistence', "Khrushchev's policy of competing with the West without war"),
    ('Sputnik', 'First space satellite, launched by the Soviets in 1957'),
    ('Solidarity', 'Independent Polish labor movement of the late 1970s'),
    ('Solzhenitsyn', 'Writer who exposed the Soviet prison camps'),
    ('Charles de Gaulle', 'French president who let Algeria go free'),
    ('Suez crisis', '1956 war after Egypt took over the Suez Canal'),
    ('Cuban missile crisis', '1962 standoff over Soviet missiles in Cuba'),
]

TIMELINE = [('Marshall Plan', 1947), ('Berlin airlift', 1948), ('NATO formed', 1949), ('Stalin dies', 1953),
    ("Khrushchev's speech", 1956), ('Suez crisis', 1956), ('Common Market', 1957), ('Sputnik', 1957),
    ('Berlin Wall built', 1961), ('Algeria independent', 1962), ('Cuban missile crisis', 1962),
    ('March on Washington', 1963), ('Czechoslovakia crushed', 1968)]

REGIONS = [('Berlin airlift', 'Germany'), ('Berlin Wall', 'Germany'), ('Solidarity', 'Poland'), ('1956 uprising', 'Hungary'),
    ('1968 reform movement', 'Czechoslovakia'), ('Suez Canal', 'Egypt'), ('Algerian war', 'North Africa'), ('Sputnik', 'Soviet Union'),
    ('Gulag camps', 'Soviet Union'), ('Common Market', 'Western Europe'), ('The Beatles', 'Britain'),
    ('March on Washington', 'United States'), ('Malaya', 'Southeast Asia'), ('Indonesia', 'Southeast Asia')]

CAUSE = [('Bridges and rail lines lay in ruins', 'Food could not reach hungry cities'),
    ('The Marshall Plan lent money to rebuild', 'Western Europe recovered and communists lost ground'),
    ('The West made a stable German currency', 'The Soviets blockaded Berlin'),
    ('The Soviets blockaded Berlin', 'An American airlift supplied the city'),
    ('NATO was formed', 'The Soviet bloc answered with the Warsaw Pact'),
    ('East Germans fled to the richer West', 'East Germany built the Berlin Wall'),
    ('Egypt nationalized the Suez Canal', 'Britain and France attacked, then backed down'),
    ('Planners put heavy industry first', 'Consumer goods were scarce and lines were long'),
    ("Khrushchev's Siberian farm plan failed", 'Khrushchev fell from power'),
    ('The Soviets put missiles in Cuba', 'A crisis ended with the missiles removed'),
    ('Western Europe needed more workers', 'Guest workers came from Turkey, Africa and Asia')]

# shots use the shared backdrops in src/core/backdrops.js
CUTSCENES = {
    'intro': [
        {'bg': 'city', 'weather': 'ash', 'title': 'West and East', 'sub': 'Europe, 1945',
         'lines': [
             {'text': 'The war is over. Cities lie in rubble, and food cannot get through.'},
             {'text': 'Two new giants stand over the ruins: the United States and the Soviet Union.'}]},
        {'bg': 'walls', 'title': 'An Iron Curtain', 'sub': '1946', 'cut': 'wipe',
         'lines': [
             {'text': 'A line comes down across Europe. Democracy on one side, communist rule on the other.'}]},
        {'bg': 'plain', 'weather': 'rain', 'title': 'The Cold War', 'sub': 'Berlin, 1948', 'cut': 'wipe',
         'lines': [
             {'text': 'No shots, but no peace either. Over a blockaded city, planes roar day and night.'},
             {'text': 'Then the sky tears open, and the heroes fall into the rubble of 1945.'}]},
    ],
    'outro': [
        {'bg': 'walls', 'title': 'Two Europes', 'sub': 'Divided for a generation',
         'lines': [
             {'text': 'The West grew rich and restless. The East grew steel and lines at the shops.'},
             {'text': 'Both lived under the shadow of the bomb.'}]},
        {'bg': 'rift', 'weather': 'stars',
         'lines': [
             {'text': 'A small beeping star crosses the sky, and the rift closes behind it.'}]},
    ],
}

CHAPTER = {
    'id': 'ch26-cold-war-west-east',
    'title': 'Chapter 26: Western Society and Eastern Europe in the Decades of the Cold War',
    'boss': {'name': 'The Iron Warden', 'hp': 2400, 'sprite': 'c26_warden',
             'bullets': {'rain': 'c26_b_brick', 'side': 'c26_b_wire', 'aimed': 'c26_b_bolt', 'fan': 'c26_b_star'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'The Cold War', 'start': 'ruins', 'shardsNeeded': 18, 'zoom': 1.5, 'music': 'europe',
        'gateAt': 'the south-east corner of Moscow', 'module': 'chapters/ch26/mod.js',
        'intro': 'Find 18 time shards to open the rift. Start with the rebuilding officer. Follow the gold arrow. Press J for your journal.',
        'quests': QUESTS, 'areas': AREAS},
}

MOD_FLAGS = {'never', 'carrying', 'c26_bridge_done', 'c26_air_done', 'c26_queue_done',
             'bloc_played', 'tariff_played', 'rights_played', 'plan_played', 'thaw_played', 'sputnik_played',
             'c26_spans', 'c26_stored', 'c26_bought'}
# ==========================================================================
# Checks
# ==========================================================================


BANNED = re.compile('[;—–]')


def player_text():
    out = []
    def walk(o, key=''):
        if isinstance(o, str):
            if key not in ('sprite', 'to', 'at', 'as', 'if', 'mod', 'id', 'showIf', 'hideIf', 'module', 'start', 'kind', 'done', 'bg', 'time', 'weather', 'cut', 'do', 'side', 'mark', 'prop', 'map', 'who'):
                out.append(o)
        elif isinstance(o, dict):
            for k, v in o.items():
                if k in ('map', 'decor', 'walls', 'moving'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out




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
        for n in a['c26']['people']:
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
        d.get('shards', 0) for a in AREAS.values() for n in a['c26']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < CHAPTER['world']['shardsNeeded'] + 1: errs.append(f'only {available} shards for {CHAPTER["world"]["shardsNeeded"]} needed')
    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c26']['people']} for aid, a in AREAS.items()}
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
        for n in a['c26']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c = a['c26']
        for st in c.get('stations', []):
            x, y = st['at']
            if (aid, x, y) not in seen: errs.append(f'{aid}: station {st["name"]} not walkable')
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
