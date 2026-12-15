"""Builds data/chapters/ch28-era-of-independence.json.

Every place, person and fact follows Chapter 28 of Stearns, World
Civilizations, in our own words.    python tools/build_ch28_world.py

The "c28" block of each area is read only by src/chapters/ch28: walls (kind,
x, y, w, h), decor, moving things, stations, co-op jobs and people.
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
OUT = 'ch28-era-of-independence.json'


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




class Map(Map):
    def __init__(self, w, h, fill='.'):
        super().__init__(w, h, fill)
        self.walls, self.moving, self.stations, self.coops = [], [], [], []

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

    def coop(self, cid, hold, targets, **more):
        """A two-player job: one keeps the hold spot, the other reaches the targets."""
        self.coops.append(dict({'id': cid, 'hold': list(hold), 'targets': [list(t) for t in targets]}, **more))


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


def quiz(lines, cond, flag, win, kind='vocab'):
    return T(lines, cond, True, quiz=Q(kind, [win], {'set': [flag], 'shards': 1}, 'Not quite. Ask me again.'))


def give(kind, line, job, done):
    return (S([line], [job, '!' + done, '!carrying'], mod='carry:' + kind),
            T(['Get those where they belong first.'], ['carrying']))


def heard(key, lines, cond, note, count):
    """Someone you only need to hear once. Counts toward a quest step."""
    return S(lines, cond + ['!seen_' + key], note, 'seen_' + key, count)



# ==========================================================================
# 1. India since 1947: a red sandstone avenue, Parliament, a garden and the Punjab fields
# ==========================================================================

def delhi():
    m = Map(44, 28)
    m.rect(1, 12, 42, 1, ','); m.rect(1, 16, 42, 1, ','); m.rect(1, 13, 42, 3, ':')
    m.rect(26, 1, 17, 10, 'g')
    m.rect(1, 18, 19, 9, 'f')
    m.rect(1, 22, 8, 1, '~'); m.rect(12, 22, 8, 1, '~')
    m.frame('sandstone', gaps=side(43, (13, 14, 15)))
    m.exit('p', side(43, (13, 14, 15)))
    m.wall('fence', 1, 17, 8, 1); m.wall('fence', 12, 17, 8, 1); m.wall('fence', 20, 17, 1, 10)
    m.deco('c28_parliament', 10, 8, half=6, up=5)
    m.deco('c28_bungalow', 35, 6, half=4, up=3)
    m.deco('c28_cinema', 30, 24, half=4, up=3)
    m.deco('c28_booth', 39, 21, half=2, up=1)
    m.deco('c28_tubewell', 13, 21, half=1, up=1)
    for x, y in ((28, 3), (41, 3), (28, 9)): m.deco('c28_banyan', x, y, half=1, up=1)
    for x, y in ((6, 11), (20, 11), (24, 11), (40, 11), (24, 17), (36, 17)): m.deco('c28_lamp', x, y)
    for r in ((22, 1, 3, 3), (1, 1, 2, 2), (36, 25, 6, 2), (22, 21, 3, 3)): m.wall('sandstone', *r)
    m.flat('c28_roses', (33, 9), (38, 9), (31, 2))
    m.flat('c28_marigold', (8, 11), (18, 11), (30, 17))
    m.move('car', 2, 14, 41); m.move('car', 41, 13, 2)
    m.move('flag', 19, 9); m.move('leaves', 28, 3); m.move('leaves', 41, 3)
    m.move('crowd', 42, 23, ['c28_voter', 35])
    m.who('aide', 33, 8); m.who('voter', 36, 19); m.who('engineer', 23, 9); m.who('veteran', 4, 11)
    m.who('clerk', 17, 10); m.who('farmer', 13, 19); m.who('landless', 6, 19)
    m.put(3, 3, '*'); m.put(41, 26, '*'); m.put(24, 26, '*')
    m.put(22, 14, '@')
    m.coop('canal', (10, 20), [(4, 25), (16, 25), (16, 19)], name='the new planting', holdName='the pump', targetName='plot',
           roles=['Run the pump', 'Sow the new seed'], start='c28_canal_job', done='c28_coop_canal_done', owner='farmer',
           note='The Green Revolution brought improved seeds, fertilizers and irrigation to farmers like those in the Punjab, and yields of rice, wheat and corn rose.')
    return m


DELHI = dict([
    P('aide', 'Congress Party Volunteer', 'c28_aide',
      S(["New Delhi. India won its freedom from Britain in 1947, and we chose democracy.",
         "Nehru and the Congress Party led us. Free elections, a loud free press, and the old caste system abolished by law.",
         "Hear the voter, the engineer and the old soldier. They know what freedom brought."], ['!c28_in_met'],
        'India won independence in 1947 and kept civilian rule. Nehru and the Congress Party pushed reform and development, and India abolished the caste system, though its remnants lived on.', 'c28_in_met'),
      T(["You heard them. The clerk on the Parliament steps needs help with his files, and the Punjab farmer needs a hand."], ['c28_in>=3', '!india_played'], True),
      S(["One more story. Nehru's daughter Indira Gandhi became prime minister in 1966. People called her the mother of the nation.",
         "In 1984 she sent the army to drive Sikh separatists out of the Golden Temple. Months later, two of her own Sikh guards shot her in her garden.",
         "Her son Rajiv took her place, and India voted on. Take this shard. It fell among the roses."], ['india_played', 'c28_coop_canal_done', '!c28_in_done'],
        'Indira Gandhi led India from 1966 to 1984, apart from three years after a 1977 defeat. After the army stormed the Golden Temple, two Sikh bodyguards killed her in 1984.', 'c28_in_done', shard=1),
      T(["Hear the voter, the engineer and the old soldier first."], ['c28_in_met', 'c28_in<3']),
      T(["The clerk on the Parliament steps and the farmer in the fields are both waiting for you."], ['c28_in>=3', '!c28_in_done']),
      T(["Hundreds of millions of voters. No democracy on earth is bigger."])),
    P('voter', 'Village Voter', 'c28_voter',
      heard('voter', ["I walked in from my village to vote. Here even the poorest man has a ballot.",
                      "The Congress Party rules in Delhi, but other parties run many of the states. Nobody owns this country."], ['c28_in_met'],
            'India remains the world\'s largest functioning democracy. Opposition parties have run many state and local governments, and free elections have been upheld.', 'c28_in'),
      T(["Free elections, every few years. We do not take that lightly."])),
    P('engineer', 'Bangalore Engineer', 'c28_engineer',
      heard('engineer', ["India started out with more factories, scientists and skilled workers than most new nations.",
                         "Now cities like Bangalore in the south are our silicon valleys. We send computer experts all over the world."], ['c28_in_met'],
            'India began with a bigger industrial and scientific base than most new nations. Bangalore became a high-tech center, and India sent tens of thousands of computer experts abroad.', 'c28_in'),
      T(["Nehru mixed state industry with private business. That gave people like me room to build."])),
    P('veteran', 'Old Soldier', 'c28_veteran',
      heard('veteran', ["When the British left, the land split into India and Pakistan. Pakistan came in two halves, over 1,000 miles apart.",
                        "In 1971 the eastern half rose up. We fought a war with Pakistan, and Bangladesh was born."], ['c28_in_met'],
            'Pakistan was made in two parts separated by more than 1,000 miles. In 1971 the east revolted, India and Pakistan fought, and in 1972 Bangladesh became independent.', 'c28_in'),
      T(["Our army defends the democracy. It does not try to rule."])),
    P('clerk', 'Planning Clerk', 'c28_clerk',
      S(["Our first five-year plan began in 1951. Nehru took aid from both sides of the Cold War.",
         "My files are all mixed up. Help me put India's story back in order."], ['c28_in>=3', '!india_played'], mod='game:india'),
      T(["India stayed nonaligned. We took help from both blocs and joined neither."], ['india_played']),
      T(["Busy, busy. Talk to people along the avenue first."])),
    P('farmer', 'Punjab Farmer', 'c28_farmer',
      S(["Here in the Punjab we bet everything on the Green Revolution. New seeds, fertilizer and water.",
         "Help me plant. One of us runs the pump, the other sows the three plots while the water flows."], ['c28_in>=3', '!c28_canal_job'], flag='c28_canal_job'),
      S(["Look at that wheat coming up. More than my father ever grew. Here, this was in the seed sack."], ['c28_coop_canal_done', '!c28_canal_paid'],
        'The Green Revolution raised harvests, but it favored farmers who could pay for new seeds and fertilizer, and it widened the gap between rich and poor.', 'c28_canal_paid', shard=1),
      T(["Stand at the pump to run it. With a friend, one pumps while the other sows. Alone, start it and run."], ['c28_canal_job', '!c28_coop_canal_done']),
      T(["Talk to people on the avenue first, then come and plant."])),
    P('landless', 'Landless Laborer', 'c28_landless',
      quiz(["The new seeds cost money. Rich farmers got richer, and men like me still own nothing. Answer me one."], ['c28_in_met', '!c28_q1'], 'c28_q1', "Right. Here, I found this in the furrow."),
      T(["About half of India gained little from all the plans. Big landlords still rule the villages."])),
])


# ==========================================================================
# 2. The megacity, 1970s to 1990s: shantytown and high-rise across a dirty canal
# ==========================================================================

def megacity():
    m = Map(46, 28)
    m.rect(1, 1, 19, 26, 'm')
    m.rect(20, 1, 2, 26, '~'); m.rect(20, 13, 2, 2, 'v')
    m.rect(22, 12, 23, 1, ','); m.rect(22, 15, 23, 1, ','); m.rect(22, 13, 23, 2, ':')
    m.frame('tin', gaps=side(0, (13, 14)) + side(45, (13, 14)))
    m.exit('x', side(0, (13, 14))); m.exit('p', side(45, (13, 14)))
    m.deco('c28_hotel', 29, 8, half=4, up=6)
    m.deco('c28_highrise', 40, 8, half=3, up=6)
    m.deco('c28_ration', 32, 23, half=3, up=2)
    m.deco('c28_billboard', 41, 22, half=2, up=1)
    for i, (x, y) in enumerate(((4, 6), (10, 6), (16, 6), (4, 10), (16, 10), (4, 19), (10, 19), (16, 19), (4, 24), (16, 24))):
        m.deco('c28_shack%d' % (i % 3 + 1), x, y, half=2, up=1)
    m.deco('c28_tree', 10, 10, half=1, up=1)
    m.deco('c28_tap', 10, 23)
    m.flat('c28_puddle', (7, 13), (13, 16), (3, 15), (12, 26))
    m.flat('c28_trash', (8, 2), (18, 15), (6, 22), (14, 2))
    m.move('smoke', 4, 17); m.move('smoke', 16, 4); m.move('smoke', 10, 26)
    m.move('car', 23, 14, 44); m.move('car', 44, 13, 23)
    m.move('neon', 29, 9); m.move('neon', 40, 9)
    m.move('crowd', 37, 25, ['c28_queuer', 29])
    m.who('migrant', 23, 11); m.who('mother', 7, 8); m.who('vendor', 36, 20); m.who('ranger', 12, 16)
    m.who('economist', 38, 10); m.who('candidate', 27, 17); m.who('writer', 42, 17)
    m.put(2, 2, '*'); m.put(44, 2, '*'); m.put(2, 26, '*')
    m.stations = [{'at': [10, 12], 'name': 'the meeting tree', 'id': 'tree'}]
    return m


MEGACITY = dict([
    P('migrant', 'Newcomer from the Village', 'c28_migrant',
      S(["I came in from my village yesterday. Too many people there, and not enough land.",
         "The neon lights promised work. But a hundred of us chase every job.",
         "Talk to the mother, the kerosene seller and the ranger. They'll tell you how cities like this grew."], ['!c28_mc_met'],
        'Crowded villages sent millions to cities that had few factory jobs. Many newcomers lived by street vending, scavenging or begging.', 'c28_mc_met'),
      T(["You heard them. The adviser by the bank tower is testing people with a budget, and the candidate needs a runner."], ['c28_city>=3', '!budget_played'], True),
      S(["Cities like this one became some of the biggest in the world. They take food from the countryside and give little back.",
         "But we keep coming, and we keep hoping. Take this shard. I found it in the gutter."], ['budget_played', 'c28_leaf_done', '!c28_mc_done'],
        'Experts called these parasitic cities. They lived on food and resources from the countryside or abroad and had few factories to drive growth.', 'c28_mc_done', shard=1),
      T(["Hear the mother, the kerosene seller and the ranger first."], ['c28_mc_met', 'c28_city<3']),
      T(["The adviser by the bank tower and the candidate in the plaza both want you."], ['c28_city>=3', '!c28_mc_done']),
      T(["Glass towers on one side of the canal, tin roofs on the other."])),
    P('mother', 'Shantytown Mother', 'c28_mother',
      heard('mother', ["New crops from the Americas and railroads ended the old famines, so more babies live.",
                       "Families want sons to look after them when they are old. In some places, 40 of every 100 people are under 15."], ['c28_mc_met'],
            'Population soared in the new nations. New World crops and railroads cut famine deaths, and many families wanted sons. In some places 40 percent of people were under 15.', 'c28_city'),
      T(["Every year the shantytown spreads a little farther."])),
    P('vendor', 'Kerosene Seller', 'c28_vendor',
      heard('vendor', ["The government keeps bread and kerosene cheap. It pays part of the price.",
                       "Why? Because it is afraid of us. When prices jump, the crowds riot."], ['c28_mc_met'],
            'Fear of city crowds pushed governments to spend scarce money keeping the price of bread, kerosene and other basics low.', 'c28_city'),
      T(["The city poor are cheered on and paid off by every politician. And feared by all of them."])),
    P('ranger', 'Forest Ranger', 'c28_ranger',
      heard('ranger', ["Loggers clear whole rain forests for one wood, like ebony. Villagers cut trees for fuel.",
                       "By the 1980s new desert in Africa covered twice the size of India. Poachers kill elephants just for their ivory."], ['c28_mc_met'],
            'Deforestation and overgrazing spread desert across an area of Africa twice the size of India by the 1980s. In 1989 the UN said 3,800 species faced extinction.', 'c28_city'),
      T(["The smog over this city comes partly from forests burning far away."])),
    P('economist', 'World Bank Adviser', 'c28_economist',
      S(["A new nation borrows to build. Then the lenders want to be paid back.",
         "Try running the budget yourself. Food, schools, the army, the plans. Keep the people calm and the books in order."], ['c28_city>=3', '!budget_played'], mod='game:budget'),
      T(["The World Bank and the IMF told governments to cut subsidies. Prices jumped, and riots followed."], ['budget_played']),
      T(["Come back once you know this city a little better."])),
    P('candidate', 'Woman Candidate', 'c28_candidate',
      S(["New nations wrote votes for women into their constitutions. On paper, women are equal.",
         "Women like Corazon Aquino and Benazir Bhutto rose to the top. I'm running too. Will you carry my leaflets?"], ['c28_city>=3', '!c28_leaf_job'], flag='c28_leaf_job'),
      *give('leaflets', "Three stacks of leaflets. Take them over the bridge to the meeting tree in the shantytown.", 'c28_leaf_job', 'c28_leaf_done'),
      T(["Thank you. A woman's vote counts the same as a man's here. Now let's see who comes."], ['c28_leaf_done']),
      T(["Most women leaders came from powerful families. I want to show you don't need one."])),
    P('writer', 'Young Novelist', 'c28_writer',
      quiz(["I write about people caught between village ways and the West, like Chinua Achebe does. Answer me one."], ['c28_mc_met', '!c28_q2'], 'c28_q2', "Well read! Take this. It was my bookmark."),
      T(["Achebe's novel No Longer at Ease is about a young man pulled between his people's ways and Western culture."])),
])


# ==========================================================================
# 3. Ghana, 1957 to 1966: a parade ground, a giant statue, cocoa and the sea
# ==========================================================================

def accra():
    m = Map(44, 28, fill='g')
    m.rect(1, 13, 42, 2, '.')
    m.rect(13, 8, 18, 10, '_')
    m.rect(1, 21, 42, 3, 'a')
    m.rect(1, 24, 42, 3, '~')
    m.frame('mudwall', gaps=side(0, (13, 14)) + side(43, (13, 14)))
    m.exit('x', side(0, (13, 14))); m.exit('p', side(43, (13, 14)))
    m.deco('c28_statue', 21, 11, half=1, up=2)
    m.deco('c28_partyhall', 6, 7, half=4, up=3)
    m.deco('c28_buying', 8, 19, half=3, up=2)
    m.deco('c28_jail', 38, 18, half=2, up=2)
    for x, y in ((15, 9), (27, 9)): m.deco('c28_flagpole', x, y)
    for x, y in ((34, 3), (38, 3), (41, 6), (35, 7), (39, 9)): m.deco('c28_cocoa', x, y, half=1, up=1)
    m.deco('c28_rack', 34, 11, half=1)
    for x, y in ((14, 21), (28, 21), (40, 22), (3, 22)): m.deco('c28_palm', x, y)
    for x, y in ((13, 8), (30, 8), (13, 17), (30, 17)): m.deco('c28_lamp', x, y)
    for r in ((1, 1, 2, 2), (24, 1, 4, 3), (12, 19, 3, 1)): m.wall('mudwall', *r)
    m.flat('c28_pods', (36, 12), (32, 5), (40, 11))
    m.flat('c28_confetti', (16, 12), (25, 15), (19, 16), (29, 11))
    m.move('flag', 15, 8); m.move('flag', 27, 8)
    m.move('boat', 2, 25, 41); m.move('boat', 41, 24, 3)
    m.move('leaves', 35, 3); m.move('leaves', 39, 9)
    m.move('crowd', 14, 16, ['c28_celebrant', 29])
    m.who('cpp', 19, 15); m.who('cocoa', 36, 13); m.who('rival', 38, 20); m.who('mp', 12, 10)
    m.who('sculptor', 24, 10); m.who('teacher', 24, 19)
    m.put(3, 4, '*'); m.put(42, 2, '*'); m.put(42, 23, '*')
    m.stations = [{'at': [8, 20], 'name': 'the cocoa buying shed', 'id': 'buying'}]
    return m


ACCRA = dict([
    P('cpp', 'Party Organizer', 'c28_cpp',
      S(["1957! The Gold Coast is free, and our new nation is called Ghana.",
         "Kwame Nkrumah chose the name from an ancient African kingdom, though it lay far to the north of here.",
         "Talk to the cocoa farmer, the member of parliament and the man by the jail."], ['!c28_gh_met'],
        'In 1957 the Gold Coast colony became independent Ghana, led by Kwame Nkrumah. The name came from an ancient kingdom that lay far to the north.', 'c28_gh_met'),
      S(["You heard them. The cocoa farmer could use help getting his crop to the buying shed by the shore."], ['c28_gh>=3', '!c28_cocoa_job'], flag='c28_cocoa_job'),
      S(["In 1966 Nkrumah flew off on a peace mission to Vietnam. While he was away, the army overthrew him.",
         "He died in exile in 1972. Take this shard, and remember both the hope and the fall."], ['c28_cocoa_done', 'ghana_played', '!c28_gh_done'],
        'In 1966, while Nkrumah was abroad on a peace mission to Vietnam, a military coup deposed him. He died in exile in 1972, and military rulers took Ghana another way.', 'c28_gh_done', shard=1),
      T(["Hear the cocoa farmer, the member of parliament and the man by the jail first."], ['c28_gh_met', 'c28_gh<3']),
      T(["The cocoa needs carrying, and the statue carver wants a word."], ['c28_gh>=3', '!c28_gh_done']),
      T(["Freedom at last. Now comes the hard part."])),
    P('cocoa', 'Cocoa Farmer', 'c28_cocoafarmer',
      heard('cocoa', ["Cocoa is Ghana's biggest export. It pays for the new roads and schools.",
                      "But soon after freedom, the price began to fall hard. Tens of thousands of us were hit."], ['c28_gh_met'],
            'Soon after independence the price of cocoa, Ghana\'s largest export, fell sharply. Farmers were hard hit, and money for Nkrumah\'s plans dried up.', 'c28_gh'),
      *give('cocoa', "Three baskets of pods for the buying shed by the shore. Let's hope the price holds.", 'c28_cocoa_job', 'c28_cocoa_done'),
      T(["The world decides what my cocoa is worth. Not me, and not Nkrumah."])),
    P('rival', 'Jailed Rival', 'c28_rival',
      heard('rival', ["I led another party. In the early 1960s Nkrumah banned every party but his own.",
                      "Now his Convention People's Party rules alone, and men like me sit in jail."], ['c28_gh_met'],
            'In the early 1960s Nkrumah crushed all opposition, banning rival parties and jailing their leaders. He ruled through his own Convention People\'s Party.', 'c28_gh'),
      T(["Many of my people never wanted to be ruled from Accra. Old rivalries did not vanish with the British."])),
    P('mp', 'Member of Parliament', 'c28_mp',
      heard('mp', ["In parliament we compared Nkrumah to Confucius, Muhammad, Shakespeare and Napoleon!",
                   "He speaks for African socialism, and for the nonaligned nations who join neither Cold War side."], ['c28_gh_met'],
            'Nkrumah\'s followers praised him without limit. He spoke for a uniquely African socialism and took a leading part in the nonaligned movement.', 'c28_gh'),
      T(["They say his birthplace will be a Mecca for all of Africa's leaders."])),
    P('sculptor', 'Statue Carver', 'c28_sculptor',
      S(["I carve the great man's statues. Big plans, bigger statues, and less and less money every year.",
         "Help me sort out what Ghana hoped for, what went wrong, and how he held on."], ['c28_gh>=3', '!ghana_played'], mod='game:ghana'),
      T(["The statues cover up the failures. Leaders of many new nations tried the same trick."], ['ghana_played']),
      T(["Talk to people around the parade ground first."])),
    P('teacher', 'Schoolteacher', 'c28_teacher',
      quiz(["Even before freedom, Nkrumah wore the robes of Ghana's old elite. Now, a question for you."], ['c28_gh_met', '!c28_q3'], 'c28_q3', "Very good! You may keep this."),
      T(["Our borders were drawn by Europeans. Peoples who never shared a country must share one now."])),
])


# ==========================================================================
# 4. Egypt, 1952 to 1970: an empty palace, a minaret, a clinic and the Nile
# ==========================================================================

def cairo():
    m = Map(44, 28, fill=',')
    m.rect(1, 13, 33, 2, '.')
    m.rect(34, 1, 2, 26, '.')
    m.rect(36, 1, 7, 26, '~'); m.rect(36, 13, 7, 2, 'v')
    m.frame('cairo', gaps=side(0, (13, 14)) + side(43, (13, 14)))
    m.exit('x', side(0, (13, 14))); m.exit('p', side(43, (13, 14)))
    m.deco('c28_palace', 9, 7, half=5, up=4)
    m.deco('c28_mosque', 24, 7, half=4, up=5)
    m.deco('c28_clinic', 7, 21, half=3, up=2)
    m.deco('c28_factory', 22, 22, half=4, up=3)
    m.deco('c28_bakery', 30, 19, half=2, up=1)
    for x, y in ((34, 4), (34, 9), (34, 20), (34, 24)): m.deco('c28_palm', x, y)
    for r in ((30, 2, 3, 3), (1, 17, 2, 2), (13, 24, 3, 2), (29, 24, 3, 2)): m.wall('cairo', *r)
    for x, y in ((16, 11), (30, 11), (16, 16), (30, 16)): m.deco('c28_lamp', x, y)
    m.flat('c28_tiles', (12, 12), (25, 15), (5, 15), (20, 10))
    m.flat('c28_leaflet', (17, 17), (28, 12), (10, 26))
    m.move('boat', 37, 6, 42); m.move('boat', 42, 20, 37)
    m.move('flag', 14, 3); m.move('crowd', 2, 16, ['c28_cairene', 20])
    m.who('officer', 16, 12); m.who('brother', 8, 23); m.who('govclerk', 30, 21); m.who('fellah', 32, 26)
    m.who('dam', 32, 9); m.who('student', 18, 17)
    m.put(2, 2, '*'); m.put(32, 6, '*'); m.put(2, 26, '*')
    return m


CAIRO = dict([
    P('officer', 'Free Officer', 'c28_officer',
      S(["Cairo, July 1952. We Free Officers took power in a coup with almost no blood spilled.",
         "King Farouk's jeweled throne is empty. For the first time since the 500s BCE, Egyptians rule Egypt.",
         "Speak with the Brotherhood teacher, the clerk and the farmer from the delta."], ['!c28_eg_met'],
        'In July 1952 Nasser and the Free Officers ousted King Farouk in a nearly bloodless coup. Egyptians ruled themselves for the first time since the sixth century BCE.', 'c28_eg_met'),
      T(["You heard them. Now the dam engineer by the river wants to show you something."], ['c28_eg>=3', '!dam_played'], True),
      S(["In 1956 Nasser forced the British and French out of the Suez Canal zone. America and the Soviets both backed him.",
         "But the money ran short and the people kept multiplying. Take this shard. It was lying on the empty throne."], ['dam_played', '!c28_eg_done'],
        'Nasser\'s greatest success came in 1956, when he ousted the British and French from the Suez zone. Later his plans ran out of money, and Egypt lost the 1967 war with Israel.', 'c28_eg_done', shard=1),
      T(["Hear the Brotherhood teacher, the clerk and the delta farmer first."], ['c28_eg_met', 'c28_eg<3']),
      T(["By 1954 every party was dissolved. Even the Brotherhood."])),
    P('brother', 'Brotherhood Teacher', 'c28_brother',
      heard('brother', ["Hasan al-Banna, a schoolteacher, founded our Muslim Brotherhood in 1928.",
                        "We built clinics, backed trade unions, taught women and called for land reform. Now Nasser fears us."], ['c28_eg_met'],
            'The Muslim Brotherhood, founded by Hasan al-Banna in 1928, built clinics, backed unions, educated women and pushed land reform. Al-Banna was murdered in 1949.', 'c28_eg'),
      T(["Our clinic is open to anyone who needs it."])),
    P('govclerk', 'Government Clerk', 'c28_govclerk',
      heard('govclerk', ["The state is the biggest boss in Egypt now. And school is free, right through college.",
                         "Bread and cooking oil are cheap too, because the state pays part of the price."], ['c28_eg_met'],
            'Nasser\'s state paid for education through college and kept wheat and cooking oil cheap. By 1980 over 30 percent of Egypt\'s workers were on the state payroll.', 'c28_eg'),
      T(["Five-year plans, like the Soviets. Factories first."])),
    P('fellah', 'Delta Farmer', 'c28_fellah',
      heard('fellah', ["Nasser limited how much land one family could own. A good law.",
                       "But the landlords found tricks to keep their estates, and the officials took bribes."], ['c28_eg_met'],
            'Land reform capped how much land a family could hold, but corrupt officials and clever landlords frustrated much of it.', 'c28_eg'),
      T(["My fields in the delta used to be black with river silt."])),
    P('dam', 'Dam Engineer', 'c28_damengineer',
      S(["The Aswan Dam is the heart of Nasser's plans. New fields and steady water, all year round.",
         "Run the gates for a few seasons and see what the river does."], ['c28_eg>=3', '!dam_played'], mod='game:dam'),
      T(["New land, yes. But more people ate up the gains, the silt stopped, and a parasite that causes blindness spread."], ['dam_played']),
      T(["Talk to the officer in the square first."])),
    P('student', 'University Student', 'c28_student',
      quiz(["My studies cost my family nothing, thanks to the state. Want to test what you know?"], ['c28_eg_met', '!c28_q4'], 'c28_q4', "Excellent. This is for you."),
      T(["Some say Nasser wants to lead the whole Arab world."])),
])


# ==========================================================================
# 5. Iran, 1978 to 1979: a covered bazaar, a blue mosque and a wide avenue
# ==========================================================================

def tehran():
    m = Map(44, 28)
    m.rect(1, 1, 18, 26, '=')
    m.rect(19, 14, 24, 1, ','); m.rect(19, 18, 24, 1, ','); m.rect(19, 15, 24, 3, ':')
    m.frame('brick', gaps=side(0, (13, 14)) + side(43, (15, 16, 17)))
    m.exit('x', side(0, (13, 14))); m.exit('p', side(43, (15, 16, 17)))
    for r in ((2, 3, 6, 2), (10, 3, 7, 2), (2, 9, 6, 2), (10, 9, 7, 2), (2, 19, 6, 2), (10, 19, 7, 2), (2, 24, 6, 2), (10, 24, 7, 2)):
        m.wall('bazaar', *r)
    m.deco('c28_teahouse', 5, 16, half=2, up=1)
    m.deco('c28_mosque_ir', 31, 8, half=4, up=5)
    m.deco('c28_truck', 24, 22, half=2, up=1)
    m.deco('c28_oilsign', 40, 22, half=1, up=1)
    m.deco('c28_fountain', 31, 11, half=1)
    for x, y in ((3, 6), (13, 6), (6, 12), (14, 22), (3, 22)): m.deco('c28_stall', x, y, half=1)
    for x, y in ((21, 13), (36, 13), (21, 19), (36, 19)): m.deco('c28_lamp', x, y)
    m.flat('c28_rug', (12, 15), (8, 7), (5, 26))
    m.flat('c28_leaflet', (26, 16), (33, 17), (22, 12))
    m.move('crowd', 20, 16, ['c28_marcher', 41]); m.move('crowd', 41, 17, ['c28_marcher', 24])
    m.move('flag', 27, 4); m.move('smoke', 9, 1)
    m.flat('c28_fire', (24, 24), (38, 23))
    m.who('merchant', 17, 12); m.who('mullah', 34, 11); m.who('soldier', 27, 22); m.who('irstudent', 38, 12)
    m.who('worker', 22, 11); m.who('oilman', 40, 25)
    m.put(2, 1, '*'); m.put(42, 2, '*'); m.put(42, 26, '*')
    m.coop('bazaar', (19, 12), [(28, 11), (5, 17), (13, 7)], name='passing the word', holdName='the corner', targetName='message',
           roles=['Keep watch', 'Pass the word'], start='c28_word_job', done='c28_coop_bazaar_done', owner='merchant',
           note='Bazaar merchants had long kept close ties with the mullahs. When they turned against the shah together, word of protest spread from stall to mosque.')
    return m


TEHRAN = dict([
    P('merchant', 'Bazaar Merchant', 'c28_merchant',
      S(["Tehran, 1978. The shah rules with oil money and a vast secret police.",
         "He favors foreign companies and a few rich friends. We small merchants are squeezed.",
         "Hear the prayer leader, the soldier and the student. Then we'll talk."], ['!c28_ir_met'],
        'Muhammad Reza Shah ruled Iran as an absolute monarch, backed by oil wealth and a huge secret security force. His favors to foreign investors angered the bazaar merchants.', 'c28_ir_met'),
      S(["We merchants are close to the mullahs. Word goes from stall to mosque in an hour.",
         "Help me pass it on. One keeps watch at the corner, the other takes the word to the mosque, the teahouse and the stalls."], ['c28_ir>=3', '!c28_word_job'], flag='c28_word_job'),
      S(["The word is everywhere. Tomorrow the bazaar shuts and the streets fill. Here, for your trouble."], ['c28_coop_bazaar_done', '!c28_word_paid'],
        'The shah\'s rule alienated the middle classes, the ayatollahs and mullahs, the bazaar merchants, landowners and even urban workers. Few were left to defend him.', 'c28_word_paid', shard=1),
      S(["In 1979 the shah fled, sick with cancer. Ayatollah Khomeini came home from exile in Paris.",
         "He made Iran an Islamic republic. Veils became law, and many who marched saw their hopes cut short. Take this shard."], ['c28_coop_bazaar_done', 'crowd_played', '!c28_ir_done'],
        'After the shah fled in 1979, Khomeini replaced secular law with strict Islamic codes and made veiling required. Iraq invaded in 1980, and the war lasted until 1988.', 'c28_ir_done', shard=1),
      T(["Hear the prayer leader, the soldier and the student first."], ['c28_ir_met', 'c28_ir<3']),
      T(["Stand at the corner to keep watch. With a friend, one watches while the other runs. Alone, check the street and go."], ['c28_word_job', '!c28_coop_bazaar_done']),
      T(["The builder by the avenue is waiting for you."], ['c28_coop_bazaar_done', '!crowd_played']),
      T(["Buy something? No? Then watch the street for me a while."])),
    P('mullah', 'Prayer Leader', 'c28_mullah',
      heard('mullah', ["I lead prayers at the neighborhood mosque. People bring me their troubles.",
                       "The shah mocks Islamic custom and neglects our mosques. The ayatollahs, our great scholars, are furious."], ['c28_ir_met'],
            'The shah\'s neglect of Islamic worship enraged the ayatollahs, the religious experts, and the mullahs, the local prayer leaders who guided most Iranians.', 'c28_ir'),
      T(["The ayatollah speaks from exile in Paris, and people listen."])),
    P('soldier', 'Young Soldier', 'c28_soldier',
      heard('soldier', ["The shah treats his officers well. Us? Low pay and no respect.",
                        "If they order us to fire on the crowds, many of us won't do it."], ['c28_ir_met'],
            'The shah treated his officers well but neglected the army\'s rank and file. In 1978 his soldiers refused to fire on the growing crowds.', 'c28_ir'),
      T(["These are my neighbors out there. My own cousins."])),
    P('irstudent', 'University Student', 'c28_irstudent',
      heard('irstudent', ["The shah's reforms opened university to women like me. But his police jail anyone who speaks out.",
                          "So I march, and women march with me, thousands of us."], ['c28_ir_met'],
            'Women played a vital part in the mass demonstrations against the shah. Educated middle class women had gained most from his reforms.', 'c28_ir'),
      T(["What comes after the shah? Nobody agrees on that part."])),
    P('worker', 'Building Worker', 'c28_worker',
      S(["Oil prices fell, the building boom stopped, and half my crew lost their jobs.",
         "Everyone in this city is angry now. Bring them together before the secret police break us up."], ['c28_ir>=3', '!crowd_played'], mod='game:crowd'),
      T(["Merchants, mullahs, students, workers, even soldiers. Nobody was left to stand up for the shah."], ['crowd_played']),
      T(["Talk to the merchant at the bazaar mouth first."])),
    P('oilman', 'Oil Worker', 'c28_oilman',
      quiz(["Oil made the shah rich, and Iran's oil was why America brought him back in 1953. A question for you."], ['c28_ir_met', '!c28_q5'], 'c28_q5', "Correct. Take this, it's yours."),
      T(["In 1953 a coup the United States arranged put the shah back after Mosaddegh rose to power."])),
])


# ==========================================================================
# 6. South Africa, 1948 to 1994: the long queue to the first free vote
# ==========================================================================

def southafrica():
    m = Map(46, 28, fill='g')
    m.rect(1, 13, 44, 2, '.')
    m.rect(18, 8, 13, 5, ',')
    m.frame('fence', gaps=side(0, (13, 14)))
    m.exit('x', side(0, (13, 14)))
    m.deco('c28_school', 24, 7, half=5, up=4)
    m.deco('c28_headframe', 40, 7, half=2, up=5)
    m.deco('c28_dump', 34, 4, half=2, up=2)
    for x, y in ((4, 19), (10, 19), (16, 19), (4, 24), (10, 24), (16, 24)): m.deco('c28_house', x, y, half=2, up=1)
    m.deco('c28_waterpost', 13, 21)
    for x, y in ((8, 4), (13, 7), (30, 21), (40, 25)): m.deco('c28_acacia', x, y, half=1, up=1)
    for r in ((1, 1, 3, 2), (42, 22, 3, 3), (26, 25, 4, 2)): m.wall('fence', *r)
    m.flat('c28_ballots', (22, 11), (28, 9), (26, 16))
    m.flat('c28_dust', (6, 15), (35, 16), (20, 20), (44, 12))
    m.move('flag', 20, 8); m.move('flag', 28, 8); m.flat('c28_fire', (34, 20))
    m.move('crowd', 2, 16, ['c28_queuer2', 16]); m.move('crowd', 44, 16, ['c28_queuer2', 32])
    m.who('elder', 21, 11); m.who('miner', 38, 10); m.who('sastudent', 12, 10); m.who('prisoner', 30, 19)
    m.who('teacher2', 8, 11); m.who('pollofficer', 27, 11); m.who('afrikaner', 40, 20)
    m.put(2, 4, '*'); m.put(43, 26, '*'); m.put(2, 26, '*')
    m.put(44, 2, 'G')
    m.coop('ballot', (24, 10), [(6, 16), (40, 16), (24, 22)], name='the first free vote', holdName='the ballot box', targetName='voter',
           roles=['Guard the ballot box', 'Bring in the voters'], start='c28_ballot_job', done='c28_coop_ballot_done', owner='pollofficer',
           note='In 1994 all adult South Africans could vote for the first time. People waited for hours in long lines, often in stifling heat, at polling stations across the country.')
    return m


SOUTHAFRICA = dict([
    P('elder', 'Grandmother in the Queue', 'c28_elder',
      S(["1994. I am an old woman, and today I vote for the first time in my life.",
         "From 1948 the Nationalist Party ran this country. It passed thousands of apartheid laws, and people like me had no vote.",
         "Speak with the miner, the student and the man who was in prison. Then help the election officer."], ['!c28_sa_met'],
        'From 1948 the Afrikaner-led Nationalist Party built apartheid, thousands of laws for white minority rule and strict segregation. The black majority could not vote.', 'c28_sa_met'),
      S(["The ANC won, and Nelson Mandela became the first black president of South Africa.",
         "De Klerk's party lost and handed over power in peace. Take this shard, child, and go well."], ['africa_played', 'c28_coop_ballot_done', '!c28_sa_done'],
        'The ANC won the well-run 1994 elections and Nelson Mandela became South Africa\'s first black president. De Klerk\'s losing party gave up power peacefully.', 'c28_sa_done', shard=1),
      T(["Hear the miner, the student and the man who was in prison first."], ['c28_sa_met', 'c28_sa<3']),
      T(["The teacher and the election officer both want you. I'll keep my place in line."], ['c28_sa>=3', '!c28_sa_done']),
      T(["I have waited my whole life. A few more hours is nothing."])),
    P('miner', 'Mine Worker', 'c28_miner',
      heard('miner', ["My wife and children live far away in a homeland, on poor land the government chose for our people.",
                      "For years I carried a pass that said where I could live and work. Without it, they jailed you."], ['c28_sa_met'],
            'Apartheid set up homelands on poor land for each African group, keeping cheap labor for mines and farms. Passes listed where nonwhites could live and work.', 'c28_sa'),
      T(["The gold under this ground paid for the whole apartheid state."])),
    P('sastudent', 'Black Consciousness Student', 'c28_sastudent',
      heard('sastudent', ["Steve Biko taught us to be proud of who we are. He was murdered in police custody.",
                          "The government banned the ANC, so from the 1960s many turned to guerrilla war."], ['c28_sa_met'],
            'The government banned the ANC and repressed even peaceful protest. Steve Biko of the Black Consciousness movement was murdered in custody, and many turned to guerrilla resistance.', 'c28_sa'),
      T(["Today I vote. Biko never got the chance."])),
    P('prisoner', 'Freed Prisoner', 'c28_prisoner',
      heard('prisoner', ["Leaders like Walter Sisulu and Nelson Mandela spent decades in maximum security prisons. Mandela walked free in 1990.",
                         "A world boycott and costly wars in Namibia and Angola pushed leaders like F. W. de Klerk to talk."], ['c28_sa_met'],
            'An international boycott and costly wars in Namibia and Angola weakened the apartheid state. F. W. de Klerk began reforms, and Nelson Mandela was freed in 1990.', 'c28_sa'),
      T(["The talks were hard. But here we are."])),
    P('teacher2', 'Township Teacher', 'c28_teacher2',
      S(["My pupils ask how we got here. Help me put South Africa's long road in order, first step first."], ['c28_sa>=3', '!africa_played'], mod='game:africa'),
      T(["Remember the order. It took nearly a century."], ['africa_played']),
      T(["Talk to people in the queue first."])),
    P('pollofficer', 'Election Officer', 'c28_pollofficer',
      S(["So many voters! The lines go all the way round the school and down the road.",
         "Help me run this station. One guards the ballot box, the other brings in a voter from each queue."], ['c28_sa>=3', '!c28_ballot_job'], flag='c28_ballot_job'),
      S(["Every vote counted, every box sealed. A well-run election. Here, for you."], ['c28_coop_ballot_done', '!c28_ballot_paid'],
        'For the first time the Bantu-speaking peoples, coloreds and Indians who make up most South Africans voted in free elections.', 'c28_ballot_paid', shard=1),
      T(["Stand at the ballot box to guard it. With a friend, one guards while the other fetches voters. Alone, seal it and run."], ['c28_ballot_job', '!c28_coop_ballot_done']),
      T(["Talk to the people in the queue first."])),
    P('afrikaner', 'Afrikaner Farmer', 'c28_afrikaner',
      quiz(["My party lost today, and we hand over power in peace. Answer me one, and this is yours."], ['c28_sa_met', '!c28_q6'], 'c28_q6', "Right. Keep it."),
      T(["Not everyone in my community accepts this. But most of us will."])),
])


# Ground clutter, placed by rule so no place has big empty stretches:
# props lean against walls and buildings, never block a path, a door,
# a person, a shard, a quest spot or anything that moves.
CLUTTER = {
    'delhi': [('c28_pots', 0), ('c28_bicycle', 0), ('c28_sacks', 0), ('c28_charpai', 1), ('c28_crates', 0), ('c28_bench', 1)],
    'megacity': [('c28_tins', 0), ('c28_crates', 0), ('c28_tyres', 0), ('c28_sacks', 0), ('c28_bicycle', 0), ('c28_drum', 0)],
    'accra': [('c28_pots', 0), ('c28_baskets', 0), ('c28_drum', 0), ('c28_crates', 0), ('c28_bench', 1)],
    'cairo': [('c28_jars', 0), ('c28_crates', 0), ('c28_sacks', 0), ('c28_bicycle', 0), ('c28_cart', 1)],
    'tehran': [('c28_rolls', 0), ('c28_jars', 0), ('c28_sacks', 0), ('c28_crates', 0), ('c28_cart', 1)],
    'southafrica': [('c28_drum', 0), ('c28_tyres', 0), ('c28_crates', 0), ('c28_tins', 0), ('c28_bench', 1)],
}
ROADS = {'delhi': ':', 'megacity': ':~v', 'accra': '.', 'cairo': '.v', 'tehran': ':', 'southafrica': '.'}
GROUND_CHARS = {'delhi': '.,g', 'megacity': '.,m', 'accra': 'g,_', 'cairo': ',', 'tehran': '=.,', 'southafrica': 'g,'}
def clutter(aid, m, how_many=26):
    import random
    rnd = random.Random(aid)
    g, H, W = m.g, m.h, m.w
    walk = lambda x, y: 0 <= x < W and 0 <= y < H and g[y][x] not in SOLID
    keep = set()
    def guard(x, y, r=1):
        for yy in range(y - r, y + r + 1):
            for xx in range(x - r, x + r + 1): keep.add((xx, yy))
    for y in range(H):
        for x in range(W):
            ch = g[y][x]
            if ch in '@*G' or ch.isalpha() and ch not in 'X' and ch not in ROADS[aid] and ch not in GROUND_CHARS[aid]: guard(x, y, 2)
    for x, y in m.at.values(): guard(x, y, 1)
    for st in m.stations: guard(*st['at'], 1)
    for co in m.coops:
        guard(*co['hold'], 1)
        for t in co['targets']: guard(*t, 1)
    for d in m.decor:
        k, ax, ay = d[0], d[1], d[2]
        guard(ax, ay, 1)
        for yy in (ay + 1, ay + 2):
            for xx in range(ax - 2, ax + 3): keep.add((xx, yy))   # in front of doors
    for mv in m.moving:
        kind, x, y = mv[0], mv[1], mv[2]
        if kind in ('crowd', 'march', 'car', 'train', 'tram', 'junk'):
            x2 = mv[3][1] if kind == 'crowd' else (mv[3] if len(mv) > 3 else x)
            if kind == 'march':
                for yy in range(min(y, x2), max(y, x2) + 1): guard(x, yy, 1)
            else:
                for xx in range(min(x, x2) - 1, max(x, x2) + 2):
                    for yy in (y - 1, y, y + 1): keep.add((xx, yy))
        else: guard(x, y, 0)
    def reach():
        start = next((x, y) for y in range(H) for x in range(W) if g[y][x] in '@px')
        seen, todo = {start}, [start]
        while todo:
            x, y = todo.pop()
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if (nx, ny) not in seen and walk(nx, ny): seen.add((nx, ny)); todo.append((nx, ny))
        return len(seen)
    total = sum(1 for y in range(H) for x in range(W) if walk(x, y))
    if reach() != total: raise SystemExit(f'{aid}: some ground cannot be reached even before clutter')
    spots = [(x, y) for y in range(2, H - 1) for x in range(2, W - 2)
             if g[y][x] in GROUND_CHARS[aid] and g[y][x] not in ROADS[aid]
             and (g[y - 1][x] == 'X' or g[y][x - 1] == 'X' or g[y][x + 1] == 'X' or (g[y + 1][x] == ',' and g[y][x] != ',') or (g[y - 1][x] == ',' and g[y][x] != ','))]
    rnd.shuffle(spots)
    placed, used = 0, set()
    for x, y in spots:
        if placed >= how_many: break
        sprite, half = rnd.choice(CLUTTER[aid])
        cells = [(xx, y) for xx in range(x - half, x + half + 1)]
        if any(c in keep or c in used or not walk(*c) or g[c[1]][c[0]] not in GROUND_CHARS[aid] for c in cells): continue
        if any((xx + dx, y + dy) in used for xx, _ in cells for dx in (-1, 0, 1) for dy in (-1, 0, 1)): continue
        old = [g[cy][cx] for cx, cy in cells]
        for cx, cy in cells: g[cy][cx] = 'X'
        if reach() != total - len(cells):
            for (cx, cy), o in zip(cells, old): g[cy][cx] = o
            continue
        total -= len(cells)
        for c in cells: used.add(c)
        m.decor.append([sprite, x, y])
        placed += 1
    return placed


def area(m, people, **a):
    aid = {v: k for k, v in AREA_NAMES.items()}[a['name']]
    clutter(aid, m)
    c28 = {'walls': m.walls, 'decor': m.decor, 'moving': m.moving, 'stations': m.stations, 'coops': m.coops, 'people': []}
    if set(m.at) != set(people): raise SystemExit(f'{a["name"]}: people do not match places')
    for key, d in people.items():
        c28['people'].append(dict(d, id=key, at=list(m.at[key])))
    a['map'] = m.rows()
    a['c28'] = c28
    a['clouds'] = False
    return a


def EX(to, at, travel, cond=None, locked=None):
    e = {'to': to, 'at': at, 'travel': travel}
    if cond: e.update({'if': [cond], 'locked': locked})
    return e


AREA_NAMES = {'delhi': 'India since 1947', 'megacity': 'The Megacity, 1970s to 1990s', 'accra': 'Ghana, 1957 to 1966',
              'cairo': 'Egypt, 1952 to 1970', 'tehran': 'Iran, 1978 to 1979', 'southafrica': 'South Africa, 1948 to 1994'}
AREAS = {
    'delhi': area(delhi(), DELHI, name='India since 1947', sub='The largest democracy', ambient='leaves',
        scrolls=["Pakistan's two halves lay more than 1,000 miles apart. In 1971 the eastern half revolted, and it became Bangladesh.",
                 "Caste was abolished by law in India, though traces of it lived on in daily life.",
                 "India's film industry grew into the largest in the world, full of stories about city life."],
        exits={'p': EX('megacity', 'x', "Out to the edge of a giant city...\n\nThe megacity.", 'c28_in_done', 'The Congress volunteer still needs you.')}),
    'megacity': area(megacity(), MEGACITY, name='The Megacity, 1970s to 1990s', sub='Shacks in the shadow of towers', ambient='smoke',
        scrolls=["New World crops and railroads helped stop great famines, so populations grew fast. In some lands 40 percent of people were under 15.",
                 "Loggers cut forests of ebony and other hardwoods. By the 1980s desert had spread over African land twice the size of India.",
                 "Poachers killed elephants just for their ivory. In 1989 UN agencies counted 3,800 kinds of plants and animals facing extinction."],
        exits={'x': EX('delhi', 'p', 'Back to the garden city...\n\nIndia.'),
               'p': EX('accra', 'x', "West across the ocean to a flag going up...\n\nGhana, 1957.", 'c28_mc_done', 'The migrant by the canal still needs you.')}),
    'accra': area(accra(), ACCRA, name='Ghana, 1957 to 1966', sub='Freedom and its first test', ambient='leaves',
        scrolls=["The Gold Coast took the name Ghana from an ancient kingdom that once stood far to the north.",
                 "Nkrumah wore the robes of the old elite and put up giant statues of himself.",
                 "In 1966 Nkrumah was overthrown while away on a peace mission to Vietnam. He died in exile in 1972."],
        exits={'x': EX('megacity', 'p', 'Back to the crowded city...\n\nThe megacity.'),
               'p': EX('cairo', 'x', "North across the Sahara to the Nile...\n\nEgypt, 1952.", 'c28_gh_done', 'The party organizer still needs you.')}),
    'cairo': area(cairo(), CAIRO, name='Egypt, 1952 to 1970', sub='The officers and the river', ambient='dust',
        scrolls=["Hasan al-Banna studied in his youth with the reformer Muhammad Abduh, years before he founded the Brotherhood.",
                 "Nasser planned the economy with five-year plans and kept foreign investment on a tight leash.",
                 "The Aswan Dam's lake held back the river silt, so the delta's fields slowly grew less fertile."],
        exits={'x': EX('accra', 'p', 'Back across the desert...\n\nGhana.'),
               'p': EX('tehran', 'x', "East to a city on the edge of revolt...\n\nIran, 1978.", 'c28_eg_done', 'The Free Officer still needs you.')}),
    'tehran': area(tehran(), TEHRAN, name='Iran, 1978 to 1979', sub='The bazaar against the throne',
        scrolls=["In 1953 a coup the United States arranged brought the shah back to power after Mosaddegh.",
                 "Iraq invaded Iran in 1980, and the war dragged on until 1988.",
                 "By the early 2000s women made up 55 percent of Iran's university students."],
        exits={'x': EX('cairo', 'p', 'Back to the Nile...\n\nEgypt.'),
               'p': EX('southafrica', 'x', "South to the end of a long road...\n\nSouth Africa, 1994.", 'c28_ir_done', 'The bazaar merchant still needs you.')}),
    'southafrica': area(southafrica(), SOUTHAFRICA, name='South Africa, 1948 to 1994', sub='The long walk to the ballot box', ambient='dust',
        scrolls=["Apartheid laws kept separate facilities for each race and saved the skilled jobs for whites.",
                 "In the 1980s the government declared a state of emergency, which only tightened its grip.",
                 "Old rivalries, like the fighting between Zulus and Xhosas in the 1990s, were not settled by the vote."],
        exits={'x': EX('tehran', 'p', 'Back to the bazaar...\n\nIran.')}),
}


def quest(qid, title, start, *steps):
    q = {'id': qid, 'title': title, 'steps': [{'text': t, 'done': d} for d, t in steps]}
    if start: q['start'] = start
    return q


QUESTS = [
    quest('in', 'The Largest Democracy', None, ('c28_in_met', 'Meet the Congress volunteer'), ('c28_in>=3', 'Hear 3 voices of India'),
          ('india_played', 'Sort the new India'), ('c28_coop_canal_done', 'Plant the new seed'), ('c28_in_done', 'Return to the volunteer')),
    quest('mc', 'Shacks and Towers', 'c28_in_done', ('c28_mc_met', 'Meet the migrant'), ('c28_city>=3', 'Hear 3 voices of the city'),
          ('budget_played', "Balance a new nation's budget"), ('c28_leaf_done', 'Carry leaflets to the tree'), ('c28_mc_done', 'Return to the migrant')),
    quest('gh', 'Freedom Day', 'c28_mc_done', ('c28_gh_met', 'Meet the party organizer'), ('c28_gh>=3', 'Hear 3 voices of Ghana'),
          ('c28_cocoa_done', 'Carry cocoa to the shed'), ('ghana_played', "Sort Nkrumah's Ghana"), ('c28_gh_done', 'Return to the organizer')),
    quest('eg', 'The Officers and the River', 'c28_gh_done', ('c28_eg_met', 'Meet the Free Officer'), ('c28_eg>=3', 'Hear 3 voices of Egypt'),
          ('dam_played', 'Run the Aswan Dam'), ('c28_eg_done', 'Return to the officer')),
    quest('ir', 'The Bazaar and the Throne', 'c28_eg_done', ('c28_ir_met', 'Meet the bazaar merchant'), ('c28_ir>=3', 'Hear 3 voices of Tehran'),
          ('c28_coop_bazaar_done', 'Pass the word'), ('crowd_played', 'Bring the crowds together'), ('c28_ir_done', 'Return to the merchant')),
    quest('sa', 'The First Free Vote', 'c28_ir_done', ('c28_sa_met', 'Meet the grandmother'), ('c28_sa>=3', 'Hear 3 voices in the queue'),
          ('africa_played', 'Order the long road'), ('c28_coop_ballot_done', 'Run the polling station'), ('c28_sa_done', 'Return to the grandmother')),
    quest('rift', 'The Border Drawer', 'c28_in_met', ('shards>=18', 'Collect 18 time shards'), ('never', 'Enter the rift in South Africa')),
]

VOCAB = [
    ('Green Revolution', 'New seeds, fertilizer and irrigation that raised crop yields'),
    ('Congress Party', 'Nehru\'s party, which led India for decades after 1947'),
    ('Indira Gandhi', 'Nehru\'s daughter, India\'s prime minister from 1966'),
    ('Bangladesh', 'Pakistan\'s eastern half, which broke away as its own nation'),
    ('Nonaligned movement', 'Nations that refused to join either side in the Cold War'),
    ('Parasitic city', 'City that lives off its countryside but makes little'),
    ('Shantytown', 'Crowded settlement of shacks at the edge of a big city'),
    ('Desertification', 'The spread of desert over land once farmed or grazed'),
    ('Corazon Aquino', 'President of the Philippines from 1986 to 1992'),
    ('Benazir Bhutto', 'Woman who was twice prime minister of Pakistan'),
    ('Kwame Nkrumah', 'Leader who brought Ghana to independence in 1957'),
    ('African socialism', 'Nkrumah\'s plan for a state-led economy in Ghana'),
    ('CPP', 'Convention People\'s Party, the one party Nkrumah allowed'),
    ('Free Officers', 'Army officers who overthrew King Farouk of Egypt in 1952'),
    ('Gamal Abdul Nasser', 'Free Officer who led Egypt until his death in 1970'),
    ('Muslim Brotherhood', 'Movement founded in 1928 by schoolteacher Hasan al-Banna'),
    ('Suez Crisis', '1956 crisis that ended with Britain and France out of Suez'),
    ('Aswan Dam', 'Huge Nile dam meant to bring Egypt new farmland and power'),
    ('Ayatollah', 'A leading religious expert in Iran'),
    ('Mullah', 'A local prayer leader and mosque attendant'),
    ('Ayatollah Khomeini', 'Exiled cleric who led Iran\'s 1979 revolution'),
    ('Apartheid', 'South Africa\'s laws for white rule and strict segregation'),
    ('Homelands', 'Poor lands set aside for black South Africans'),
    ('ANC', 'African National Congress, banned, then winner of the 1994 vote'),
    ('Nelson Mandela', 'ANC leader jailed for decades, president from 1994'),
    ('Steve Biko', 'Black Consciousness leader murdered in police custody'),
    ('F. W. de Klerk', 'President who began reforms and freed Mandela in 1990'),
]

TIMELINE = [('Muslim Brotherhood founded', 1928), ('India and Pakistan independent', 1947), ('Apartheid begins', 1948),
    ('Free Officers seize Egypt', 1952), ('Coup restores the shah', 1953), ('Suez Crisis', 1956), ('Ghana independent', 1957),
    ('Indira Gandhi leads India', 1966), ('Nkrumah overthrown', 1966), ('Six-Day War', 1967),
    ('Bangladesh becomes a nation', 1972), ('The shah flees Iran', 1979), ('Iran-Iraq War begins', 1980),
    ('Mandela freed', 1990), ('South Africa\'s first free vote', 1994)]

REGIONS = [('Green Revolution', 'India'), ('Congress Party', 'India'), ('Bangalore tech hub', 'India'), ('Golden Temple', 'India'),
    ('Kwame Nkrumah', 'Ghana'), ('Convention People\'s Party', 'Ghana'), ('Free Officers', 'Egypt'), ('Suez Canal', 'Egypt'),
    ('Aswan Dam', 'Egypt'), ('Muslim Brotherhood', 'Egypt'), ('Ayatollahs', 'Iran'), ('Bazaar merchants', 'Iran'),
    ('Apartheid', 'South Africa'), ('Homelands', 'South Africa'), ('ANC', 'South Africa'), ('Steve Biko', 'South Africa')]

CAUSE = [('Green Revolution seeds needed fertilizer and water', 'Farmers with money gained most, and the gap between rich and poor grew'),
    ('Indira Gandhi sent the army into the Golden Temple', 'Two of her Sikh bodyguards killed her months later'),
    ('Governments feared angry crowds in the cities', 'They paid part of the price of bread and kerosene'),
    ('Cocoa prices fell soon after independence', 'Ghana lost money for Nkrumah\'s big plans'),
    ('Nkrumah banned parties and jailed his rivals', 'The army overthrew him in 1966'),
    ('Britain and France held on to the Suez Canal zone', 'Nasser forced them out in 1956 with US and Soviet support'),
    ('Egypt\'s population kept growing fast', 'The new farmland from the Aswan Dam was soon used up'),
    ('The shah favored foreign investors', 'Bazaar merchants turned against him'),
    ('The shah neglected the army\'s rank and file', 'Soldiers refused to fire on the crowds in 1978'),
    ('A world boycott and costly wars hurt South Africa', 'De Klerk began reforms and freed Mandela in 1990')]

# every shot is painted in src/cutscenes/ch28.js
CUTSCENES = {
    'intro': [
        {'anim': 'ch28/flags', 'title': 'The Era of Independence', 'sub': 'Asia, Africa and the Middle East, after 1945',
         'lines': [
             {'text': 'The empires are gone. One after another, new flags go up over old colonies.'},
             {'text': 'Freedom has come. Now each new nation has to feed its people and decide who rules.'}]},
        {'anim': 'ch28/city', 'title': 'Growing pains', 'sub': 'More people, bigger cities', 'cut': 'wipe',
         'lines': [
             {'text': 'Villages empty into giant cities. Towers rise beside miles of shacks.'}]},
        {'anim': 'ch28/rift', 'title': 'Lines on a map', 'sub': 'Delhi', 'cut': 'wipe',
         'lines': [
             {'text': 'Something is redrawing the borders, again and again.'},
             {'text': 'A rift tears open over Delhi, and the heroes fall through.'}]},
    ],
    'outro': [
        {'anim': 'ch28/vote', 'title': 'The long walk ends', 'sub': 'South Africa, 1994',
         'lines': [
             {'text': 'Some new nations fell to strongmen, coups and holy wars. Some held on to their votes.'},
             {'text': 'In South Africa, people who had never voted waited for hours in the sun to choose their leaders.'}]},
        {'anim': 'ch28/seal',
         'lines': [
             {'text': 'The rift closes. The borders stay where the people put them.'}]},
    ],
}

CHAPTER = {
    'id': 'ch28-era-of-independence',
    'title': 'Chapter 28: Africa, the Middle East, and Asia in the Era of Independence',
    'boss': {'name': 'The Border Drawer', 'hp': 2600, 'sprite': 'c28_borderdrawer',
             'bullets': {'rain': 'c28_b_ink', 'side': 'c28_b_ruler', 'aimed': 'c28_b_pin', 'fan': 'c28_b_map'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'The Era of Independence', 'start': 'delhi', 'shardsNeeded': 18, 'zoom': 1.5, 'music': 'world',
        'gateAt': 'the north-east corner of South Africa', 'module': 'chapters/ch28/mod.js',
        'intro': "Find 18 time shards to open the rift. Start with the Congress volunteer. Follow the gold arrow. Press J for your journal.",
        'quests': QUESTS, 'areas': AREAS},
}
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


MOD_FLAGS = {'never', 'carrying', 'c28_leaf_done', 'c28_cocoa_done', 'c28_leaf_n', 'c28_cocoa_n',
             'india_played', 'budget_played', 'ghana_played', 'dam_played', 'crowd_played', 'africa_played',
             'c28_coop_canal_done', 'c28_coop_bazaar_done', 'c28_coop_ballot_done'}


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
        for n in a['c28']['people']:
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
        d.get('shards', 0) for a in AREAS.values() for n in a['c28']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < CHAPTER['world']['shardsNeeded'] + 1: errs.append(f'only {available} shards for {CHAPTER["world"]["shardsNeeded"]} needed')
    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c28']['people']} for aid, a in AREAS.items()}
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
        for n in a['c28']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c = a['c28']
        for co in c.get('coops', []):
            for x, y in [co['hold']] + co['targets']:
                if (aid, x, y) not in seen: errs.append(f'{aid}: co-op spot {x},{y} not walkable')
            if co['owner'] not in {n['id'] for n in c['people']}: errs.append(f'{aid}: co-op owner missing')
            if co['start'] not in flags_set: errs.append(f'{aid}: co-op start flag never set')
            if co['done'] not in flags_used: errs.append(f'{aid}: co-op done flag never used')
            if len(co['note']) > 230: errs.append(f'{aid}: co-op note too long')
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
