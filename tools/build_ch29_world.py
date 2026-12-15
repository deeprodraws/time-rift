"""Builds data/chapters/ch29-east-asia-pacific-rim.json.

Every place, person and fact follows Chapter 29 of Stearns, World
Civilizations, in our own words.    python tools/build_ch29_world.py

The "c29" block of each area is read only by src/chapters/ch29: walls (kind,
x, y, w, h), decor, moving things, stations and people. Co-op consoles are
people whose talk runs "coop:<mission>:<role>" (src/chapters/ch29/coop24.js).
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
OUT = 'ch29-east-asia-pacific-rim.json'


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

def coop(mid, role, line, cond):
    """A co-op console: talking starts your half of a two-player job."""
    return S([line], cond, mod=f'coop:{mid}:{role}')




# ==========================================================================
# 1. Tokyo, 1950: a city rebuilding under the occupation
# ==========================================================================

def tokyo():
    m = Map(42, 28)
    m.rect(1, 9, 40, 2, ','); m.rect(1, 11, 40, 4, ':'); m.rect(1, 15, 40, 1, ',')
    m.rect(27, 1, 14, 8, 'm'); m.rect(32, 8, 3, 1, 's')
    m.frame('board', gaps=side(41, (12, 13)))
    m.exit('p', side(41, (12, 13)))
    m.wall('stone', 27, 8, 5, 1); m.wall('stone', 35, 8, 6, 1); m.wall('stone', 27, 1, 1, 7)
    m.deco('c29_hq', 9, 7, half=7, up=3)
    m.deco('c29_machiya', 21, 7, half=3, up=2)
    m.deco('c29_shrine', 35, 5, half=3, up=2)
    m.deco('c29_torii', 30, 4, half=1)
    m.deco('c29_lantern', 31, 7); m.deco('c29_lantern', 36, 7)
    m.deco('c29_pine', 39, 2); m.deco('c29_pine', 2, 17); m.deco('c29_pine', 40, 18)
    m.deco('c29_school', 21, 22, half=5, up=3)
    m.deco('c29_printshop', 6, 22, half=4, up=2)
    m.deco('c29_frame', 34, 22, half=4, up=2)
    m.deco('c29_jeep', 29, 13, half=1)
    m.deco('c29_streetlamp', 13, 15); m.deco('c29_streetlamp', 28, 15); m.deco('c29_streetlamp', 5, 9); m.deco('c29_streetlamp', 25, 9)
    m.flat('c29_lumber', (30, 25), (38, 25), (27, 18))
    m.deco('c29_teastall', 31, 17, half=1); m.deco('c29_tree', 12, 17); m.deco('c29_crates', 3, 25, half=1); m.deco('c29_crates', 28, 24, half=1)
    m.deco('c29_shrub', 15, 22); m.deco('c29_shrub', 27, 22); m.deco('c29_shrub', 17, 8); m.deco('c29_shrub', 25, 7); m.deco('c29_streetlamp', 3, 15)
    m.flat('c29_paper', (24, 17), (5, 19)); m.flat('c29_oil', (7, 25))
    m.flat('c29_rubble', (14, 18), (36, 17), (11, 26))
    m.flat('c29_puddle', (18, 12), (7, 13), (35, 14))
    m.move('flag', 17, 3); m.move('smoke', 33, 19)
    m.move('crowd', 2, 16, ['c29_tokyoite', 16]); m.move('crowd', 39, 11, ['c29_gi', 31]); m.move('crowd', 23, 26, ['c29_tokyoite2', 39])
    m.who('clerk', 20, 12); m.who('farmer', 8, 17); m.who('voter', 16, 25); m.who('union', 13, 13)
    m.who('mac', 9, 10); m.who('newsboy', 30, 10); m.who('printer', 11, 24); m.who('teacher', 39, 25)
    m.put(25, 3, '*'); m.put(39, 6, '*'); m.put(40, 26, '*')
    m.put(18, 13, '@')
    m.stations = [{'at': [21, 24], 'name': 'the polling station', 'id': 'poll'}]
    return m


TOKYO = dict([
    P('clerk', 'Reform Office Clerk', 'c29_clerk',
      S(["Tokyo, 1950. Since the surrender, the Americans run Japan, and the whole country is being rebuilt.",
         "The reforms touch every street. Ask three people what changed for them."], ['!c29_tok_met'],
        'After 1945 American forces led by General Douglas MacArthur occupied Japan until 1952. They set out to remake Japanese politics, schools and the economy.', 'c29_tok_met'),
      S(["Now the land. A landlord's estate is being broken up for the families who farm it. Draw the new plots."], ['c29_ref>=3', '!estate_played'], mod='game:estate'),
      S(["The vote is coming. Carry three bundles of ballots from the print shop to the polling station by the school."], ['estate_played', '!c29_ballot_job'], flag='c29_ballot_job'),
      S(["Votes for women, land for farmers, and a parliament above everyone. A new Japan.",
         "This glowing stone turned up in a ballot box. I think it is yours."], ['c29_ballot_done', '!c29_tok_done'],
        'The new constitution made parliament supreme, protected civil liberties and gave women the vote. The emperor stayed only as a symbol of the nation.', 'c29_tok_done', shard=1),
      T(["Hear three of them first. The farmer, the woman by the school and the union man."], ['c29_tok_met', 'c29_ref<3']),
      T(["Three bundles of ballots from the print shop to the school."], ['c29_ballot_job', '!c29_ballot_done']),
      T(["Japan is busy now. Building, not fighting."])),
    P('farmer', 'Tenant Farmer', 'c29_farmer',
      S(["All my life I rented my fields from a landlord. Now the big estates are broken up.",
         "The land goes to small farmers like me. I own what I plant."], ['c29_tok_met', '!seen_farmer'],
        'The occupation broke up large estates and sold the land to small farmers. This built a big class of independent farmers in the countryside.', 'seen_farmer', 'c29_ref'),
      T(["My own land. My father never had that."])),
    P('voter', 'Woman Voter', 'c29_voter',
      S(["Women vote now. I stood in line at the school to cast my first ballot.",
         "And the new constitution says husband and wife are equal in marriage."], ['c29_tok_met', '!seen_voter'],
        'The occupation gave Japanese women the vote, and the new constitution set equality between the sexes in marriage.', 'seen_voter', 'c29_ref'),
      T(["Equal on paper. Now we see if it is equal at home."])),
    P('union', 'Union Worker', 'c29_unionman',
      S(["We can form unions now and bargain together for our pay.",
         "The big business groups, the zaibatsu, were ordered broken up too. I doubt they stay broken."], ['c29_tok_met', '!seen_union'],
        'The occupation backed labor unions, and the constitution protected collective bargaining. The zaibatsu were dissolved, but with little lasting effect.', 'seen_union', 'c29_ref'),
      T(["The company will look after us, they say. We will see."])),
    P('mac', 'Douglas MacArthur', 'c29_macarthur',
      S(["Japan's army and navy are gone. The new constitution says Japan will never keep war potential.",
         "The police answer to the towns now, and Shinto is no longer the state religion."], ['c29_tok_met', '!seen_mac'],
        'The military was disbanded and the police decentralized. Shinto lost its place as the state religion. American bases stayed in Japan after 1952.', 'seen_mac'),
      T(["Korea is at war. I am off to command the United Nations forces there."])),
    P('newsboy', 'Newspaper Seller', 'c29_newsboy',
      S(["Extra! June 1950! North Korea has invaded the South!",
         "The United Nations is sending troops under General MacArthur. They call it a police action."], ['c29_tok_met', '!seen_news'],
        'In June 1950 North Korea attacked the South. President Truman sent US troops under the United Nations flag in what was called a police action.', 'seen_news'),
      T(["Army orders are pouring into Japanese factories. War next door is good business."])),
    P('printer', 'Print Shop Owner', 'c29_printer',
      *give('ballots', "Three bundles of ballots, still warm from the press. The polling station is the school across the road.", 'c29_ballot_job', 'c29_ballot_done'),
      T(["Newspapers, ballots, schoolbooks. The presses never stop."])),
    P('teacher', 'Schoolteacher', 'c29_teacher',
      quiz(["In the new Japan, exams decide your future. Practice with me? A right answer earns a prize."], ['c29_tok_met', '!c29_q1'], 'c29_q1', "Top marks. Here you are."),
      T(["Study hard. The exams wait for everyone."])),
])

# ==========================================================================
# 2. Quemoy, 1958: a shelled island off the China coast
# ==========================================================================

def quemoy():
    m = Map(42, 28)
    m.rect(1, 1, 40, 14, '.'); m.rect(1, 8, 40, 2, '_'); m.rect(20, 10, 2, 5, '_')
    m.rect(1, 15, 40, 6, ','); m.rect(1, 21, 40, 6, '~')
    m.rect(9, 19, 8, 2, ','); m.rect(10, 21, 6, 1, 'v')
    m.frame('concrete', gaps=side(0, (8, 9)) + side(41, (8, 9)))
    m.exit('x', side(0, (8, 9))); m.exit('p', side(41, (8, 9)))
    for r in ((1, 7, 6, 1), (9, 7, 9, 1), (23, 7, 8, 1), (35, 7, 6, 1), (1, 10, 12, 1), (24, 10, 17, 1)): m.wall('bags', *r)
    m.deco('c29_pillbox', 8, 5, half=4, up=2)
    m.deco('c29_radiohut', 20, 5, half=2, up=2)
    m.deco('c29_watchtower', 33, 5, half=1, up=1)
    m.deco('c29_supplyboat', 13, 23, half=3, up=1)
    m.deco('c29_crates', 27, 17, half=1); m.deco('c29_crates', 30, 16, half=1)
    m.deco('c29_shrub', 4, 13); m.deco('c29_shrub', 37, 13); m.deco('c29_shrub', 15, 2); m.deco('c29_shrub', 27, 3)
    m.deco('c29_fieldlamp', 24, 9)
    m.deco('c29_fieldlamp', 3, 14); m.deco('c29_fieldlamp', 38, 14); m.deco('c29_pine', 2, 5); m.deco('c29_pine', 25, 3)
    m.deco('c29_shrub', 34, 12); m.deco('c29_shrub', 8, 14); m.deco('c29_crates', 16, 13, half=1); m.deco('c29_crates', 35, 17, half=1)
    m.flat('c29_coil', (5, 18), (22, 18), (33, 18), (38, 16), (30, 13))
    m.deco('c29_stakes', 4, 20, half=2); m.deco('c29_stakes', 24, 20, half=2); m.deco('c29_stakes', 31, 20, half=2); m.deco('c29_stakes', 38, 20, half=2)
    m.deco('c29_nest', 10, 18, half=1); m.deco('c29_nest', 35, 15, half=1)
    m.flat('c29_crater', (6, 12), (31, 13), (36, 3), (25, 19))
    m.flat('c29_leaflets', (10, 12), (17, 17), (34, 18), (28, 2))
    m.move('flag', 9, 1); m.move('waves', 20, 24); m.move('gull', 30, 24); m.move('smoke', 36, 21); m.move('leaflets', 20, 0)
    m.move('crowd', 2, 16, ['c29_rocsoldier', 18])
    m.who('officer', 19, 9); m.who('vet', 5, 9); m.who('twfarmer', 12, 12); m.who('ussailor', 24, 18)
    m.who('watcher', 33, 9); m.who('pilot', 17, 19); m.who('leaflet', 28, 12); m.who('radio', 14, 9)
    m.put(2, 2, '*'); m.put(39, 2, '*'); m.put(39, 19, '*')
    return m


QUEMOY = dict([
    P('officer', 'Nationalist Officer', 'c29_rocofficer',
      S(["Quemoy, 1958. Our little island sits right off the China coast. The communists shell it from the mainland.",
         "Ask our people how we ended up out here. Three of them know the story."], ['!c29_que_met'],
        "After losing China's civil war, Chiang Kai-shek's Guomindang ruled Taiwan. In 1955 and 1958 the communists shelled the small islands of Quemoy and Matsu.", 'c29_que_met'),
      S(["Travelers from all round the Pacific Rim pass through here. Sort out which story belongs to which land."], ['c29_tw>=3', '!rim_played'], mod='game:rim'),
      T(["The shelling is heavy and there is no deal yet. The supply boats have to slip in where the shells are not falling. The watcher and the pilot need two of you."], ['rim_played', '!c29_supply_done'], True),
      S(["Supplies ashore. And news: the mainland will fire only on alternate days now, and the American ships bring supplies on the days between.",
         "Take this. It floated down with the leaflets."], ['c29_supply_done', '!c29_que_done'],
        'The crisis eased when China fired only on alternate days while US ships supplied the islands on the days between. Then both sides traded propaganda leaflets.', 'c29_que_done', shard=1),
      T(["Hear three of them first. The old soldier, the farmer and the American."], ['c29_que_met', 'c29_tw<3']),
      T(["Keep your head down on the shelling days."])),
    P('vet', 'Nationalist Veteran', 'c29_rocvet',
      S(["Between 1946 and 1948 our armies broke apart on the mainland. We fell back across the strait to Taiwan.",
         "The communists won, but they had no navy to follow us."], ['c29_que_met', '!seen_vet'],
        'Between 1946 and 1948 the Guomindang retreated to Taiwan. The communists had no navy, so the island stayed out of their reach.', 'seen_vet', 'c29_tw'),
      T(["Chiang runs Taiwan with an iron hand. Nobody argues with him."])),
    P('twfarmer', 'Taiwanese Farmer', 'c29_twfarmer',
      S(["On Taiwan the government took land from the big owners and gave it to farmers like me.",
         "Planning, new schools, American aid. The island grows faster every year."], ['c29_que_met', '!seen_twfarmer'],
        'Taiwan carried out land reform, economic planning and better schooling. US aid helped until the 1960s, and Japan became its main trading partner.', 'seen_twfarmer', 'c29_tw'),
      T(["Factories are going up all over the island."])),
    P('ussailor', 'American Sailor', 'c29_ussailor',
      S(["The United States backs Taiwan against the communist mainland. Our ships run supplies out here.",
         "Washington keeps telling Chiang not to try to invade the mainland."], ['c29_que_met', '!seen_ussailor'],
        'The United States protected Taiwan as a Cold War ally but pressed Chiang to give up attacking the mainland. In 1978 the US cut formal ties with Taiwan.', 'seen_ussailor', 'c29_tw'),
      T(["Washington backs Chiang, but it does not want this to turn into a wider war."])),
    P('watcher', 'Shore Watcher', 'c29_watcher',
      coop('supply', 'watch', "From the tower I can see where the shells fall. You call the safe beach, your partner brings the boat in. Alone? Do both.", ['rim_played', '!c29_supply_done']),
      T(["Quiet day today. The guns on the mainland are resting."])),
    P('pilot', 'Boat Pilot', 'c29_boatpilot',
      coop('supply', 'steer', "Climb aboard. The watcher calls a clear beach, you take us in before the next shell.", ['rim_played', '!c29_supply_done']),
      T(["Rice, ammunition, letters from home. Everything comes by boat."])),
    P('leaflet', 'Leaflet Loader', 'c29_leafletman',
      S(["Shells one day, paper the next. Both sides fire leaflets full of propaganda across the water.",
         "Theirs say come home to the motherland. Ours say the opposite."], ['c29_que_met', '!seen_leaflet'],
        'After the shelling crises, the two Chinas fought mostly with words, firing propaganda leaflets across the Taiwan Strait.', 'seen_leaflet'),
      T(["Paper does less damage than steel."])),
    P('radio', 'Radio Operator', 'c29_radioop',
      quiz(["Long hours on the radio. Quiz me to pass the time? Get it right and this shiny stone is yours."], ['c29_que_met', '!c29_q2'], 'c29_q2', "Loud and clear. Take it."),
      T(["Nothing but static and propaganda tonight."])),
])

# ==========================================================================
# 3. A Hyundai shipyard, South Korea, 1970s: steel, cranes and new towers
# ==========================================================================

def shipyard():
    m = Map(42, 28)
    m.rect(1, 1, 40, 5, '.'); m.rect(1, 6, 40, 21, '_')
    m.rect(19, 14, 16, 13, 'd'); m.rect(1, 11, 40, 2, 'r')
    m.rect(19, 14, 16, 1, 'g'); m.rect(19, 14, 1, 13, 'g'); m.rect(34, 14, 1, 13, 'g'); m.rect(26, 14, 2, 1, 'f')   # the dry dock: a step, then the floor, with stairs down
    m.frame('quay', gaps=side(0, (11, 12)) + side(41, (11, 12)))
    m.exit('x', side(0, (11, 12))); m.exit('p', side(41, (11, 12)))
    m.wall('concrete', 1, 6, 4, 1); m.wall('concrete', 7, 6, 28, 1); m.wall('concrete', 37, 6, 4, 1)
    m.rect(5, 6, 2, 1, 's'); m.rect(35, 6, 2, 1, 's')
    m.deco('c29_apartments', 8, 4, half=5, up=2); m.deco('c29_apartments2', 22, 4, half=5, up=2); m.deco('c29_apartments', 35, 4, half=4, up=2)
    m.deco('c29_hull', 27, 25, half=7, up=7)
    m.deco('c29_crane', 17, 14, half=1, up=1); m.deco('c29_crane', 37, 14, half=1, up=1)
    m.deco('c29_shed', 8, 18, half=5, up=3)
    m.deco('c29_cars', 8, 23, half=4, up=1); m.deco('c29_cars', 8, 26, half=4, up=1)
    m.deco('c29_hullblock', 31, 9, half=1); m.deco('c29_hullblock', 25, 9, half=1)
    m.deco('c29_floodlight', 15, 9); m.deco('c29_floodlight', 39, 9); m.deco('c29_floodlight', 2, 20)
    m.flat('c29_oil', (12, 13), (28, 12), (38, 22))
    m.flat('c29_coil', (4, 9), (36, 17))
    m.deco('c29_crates', 38, 25, half=1); m.deco('c29_crates', 36, 20, half=1); m.deco('c29_crates', 9, 9, half=1)
    m.deco('c29_scaffold', 22, 26, half=2); m.deco('c29_scaffold', 31, 26, half=2)
    m.deco('c29_gantry', 27, 26, solid=False, dx=-8)
    m.deco('c29_floodlight', 19, 13); m.deco('c29_floodlight', 35, 14)
    m.deco('c29_plates', 15, 19, half=1); m.deco('c29_plates', 39, 14, half=1); m.deco('c29_bottles', 17, 22); m.deco('c29_bottles', 40, 19)
    m.flat('c29_hose', (15, 24), (36, 15), (24, 16)); m.flat('c29_chain', (17, 17), (36, 23), (30, 15))
    m.move('crowd', 36, 18, ['c29_yardworker', 40])
    m.deco('c29_hullblock', 39, 22, half=1); m.deco('c29_floodlight', 36, 26)
    m.flat('c29_scrap', (16, 22), (16, 25), (3, 13))
    m.move('sparks', 24, 19); m.move('sparks', 30, 21); m.move('smoke', 9, 13); m.move('gull', 26, 10); m.move('flag', 21, 7)
    m.move('crowd', 2, 10, ['c29_yardworker', 14]); m.move('crowd', 39, 13, ['c29_yardworker2', 26])
    m.who('foreman', 20, 11); m.who('grandma', 2, 5); m.who('korvet', 15, 3); m.who('student', 29, 3)
    m.who('chung', 13, 8); m.who('plan', 16, 16); m.who('lift', 38, 16); m.who('welder', 33, 12)
    m.put(2, 2, '*'); m.put(39, 2, '*'); m.put(2, 26, '*')
    return m


SHIPYARD = dict([
    P('foreman', 'Hyundai Foreman', 'c29_foreman',
      S(["South Korea, the 1970s. This yard on the southeastern coast builds giant ships, even oil supertankers.",
         "Twenty years ago this land was a battlefield. Ask the people up by the new towers how we got here."], ['!c29_yard_met'],
        'Hyundai grew into a giant firm that ran much of the southeastern coast. It built ships, including petroleum supertankers, and housing and schools for its workers.', 'c29_yard_met'),
      S(["A fleet of cars ships out today, and we hold a ceremony for every one. Help load her, and keep her level."], ['c29_kor>=3', '!launch_played'], mod='game:launch'),
      T(["Next, a new hull. The shipwright with the plans and the crane operator need two of you."], ['launch_played', '!c29_crane_done'], True),
      S(["The hull is whole. Korean steel now sells for less than Japanese steel.",
         "Take this. A welder found it sealed inside a hull block."], ['c29_crane_done', '!c29_yard_done'],
        "By the 1970s Korea competed with Japan in steel and cars, and its steel pushed past Japan's. Seoul grew to 9 million people, with heavy pollution.", 'c29_yard_done', shard=1),
      T(["Hear three of them first. Grandmother, the old soldier and the student."], ['c29_yard_met', 'c29_kor<3']),
      T(["Six days a week. That is how a poor country catches up."])),
    P('grandma', 'Refugee Grandmother', 'c29_grandma',
      S(["In 1950 the North invaded. When the Americans neared China, Chinese armies poured in and pushed them back.",
         "We fled south in a bitter winter. So many died of cold and hunger on the roads."], ['c29_yard_met', '!seen_grandma'],
        'In 1950 North Korea attacked the South. When UN forces pushed toward the Chinese border, Chinese volunteers drove them back. Refugees fled in a harsh winter.', 'seen_grandma', 'c29_kor'),
      T(["Now my grandchildren live in a tall block with running water."])),
    P('korvet', 'Korean War Veteran', 'c29_korvet',
      S(["By 1952 the front settled near the old border. In 1953 we signed an armistice.",
         "Korea is still cut in two. Kim Il-sung rules the North, and the Americans stand with the South."], ['c29_yard_met', '!seen_korvet'],
        'In 1952 the front stabilized near the original border, and an armistice followed in 1953. The US signed a defense treaty with South Korea and sent aid.', 'seen_korvet', 'c29_kor'),
      T(["No peace treaty. Just a long pause."])),
    P('student', 'Former Student', 'c29_student',
      S(["In 1960 we students marched in the streets and forced President Rhee out.",
         "Then the army took over. General Park rules now, and the factories come first."], ['c29_yard_met', '!seen_student'],
        'In 1960 student protests forced Syngman Rhee from power. Army officers took over in 1961, and Park Chung-hee ruled until he was assassinated in 1979.', 'seen_student', 'c29_kor'),
      T(["One day students will end military rule for good."])),
    P('chung', 'Chung Ju-yung', 'c29_chung',
      S(["At sixteen I walked 150 miles from my village to Seoul to work as a day laborer.",
         "Now this company builds ships, cars, homes and even a college for its workers."], ['c29_yard_met', '!seen_chung'],
        'Hyundai was built by Chung Ju-yung, who walked 150 miles to Seoul for his first job at 16. By the 1980s the firm had 135,000 employees and 42 offices abroad.', 'seen_chung'),
      T(["Big groups like ours have great power in Korea."])),
    P('plan', 'Shipwright', 'c29_shipwright',
      coop('crane', 'plan', "I have the plans. You call which slot each block goes in, your partner works the crane. Alone? Do both.", ['launch_played', '!c29_crane_done']),
      T(["Every block in its place, or the hull will not hold."])),
    P('lift', 'Crane Operator', 'c29_craneop',
      coop('crane', 'lift', "Up to my cab. When the shipwright calls a slot, swing the block over and drop it in.", ['launch_played', '!c29_crane_done']),
      T(["From up there you can see the whole coast."])),
    P('welder', 'Welder', 'c29_welder',
      quiz(["Break time. Want to test what you know? I have a spare glowing stone for a right answer."], ['c29_yard_met', '!c29_q3'], 'c29_q3', "Good weld. It is yours."),
      T(["Mind the sparks."])),
])

# ==========================================================================
# 4. A people's commune, 1958: rice terraces and backyard furnaces
# ==========================================================================

def commune():
    m = Map(42, 28)
    m.rect(1, 1, 40, 4, 'a'); m.rect(1, 5, 40, 4, 'g'); m.rect(1, 9, 40, 4, 'd')
    m.rect(1, 13, 40, 14, '.'); m.rect(1, 19, 40, 2, ',')
    m.rect(36, 1, 1, 12, '~')
    m.frame('mudwall', gaps=side(0, (19, 20)) + side(41, (19, 20)))
    m.exit('x', side(0, (19, 20))); m.exit('p', side(41, (19, 20)))
    for y in (4, 8, 12):
        for x0, x1 in ((1, 9), (11, 29), (31, 36), (37, 39)):
            m.wall('bund', x0, y, x1 - x0, 1)
        for x in (9, 10, 29, 30, 39, 40): m.put(x, y, {4: 's', 8: 'f', 12: '='}[y])
    m.deco('c29_sluice', 36, 4); m.deco('c29_sluice', 36, 8); m.deco('c29_sluice', 36, 12)
    m.deco('c29_messhall', 20, 17, half=6, up=3)
    m.deco('c29_furnace', 5, 25, half=1, up=1); m.deco('c29_furnace', 10, 25, half=1, up=1); m.deco('c29_furnace', 15, 25, half=1, up=1)
    m.deco('c29_granary', 34, 17, half=3, up=2)
    m.deco('c29_tractor', 28, 25, half=2)
    m.deco('c29_banner', 12, 15); m.deco('c29_banner', 29, 15)
    m.deco('c29_tree', 3, 15); m.deco('c29_tree', 39, 24)
    m.flat('c29_stumps', (7, 16), (23, 24), (38, 15), (2, 22))
    m.flat('c29_scrap', (8, 22), (13, 22))
    m.flat('c29_scrap', (18, 23), (21, 26)); m.deco('c29_tree', 2, 17); m.deco('c29_shrub', 8, 14); m.deco('c29_shrub', 40, 16)
    m.move('crowd', 2, 10, ['c29_peasant', 14])
    m.deco('c29_sheaves', 26, 22, half=1); m.deco('c29_sheaves', 33, 22, half=1); m.deco('c29_sheaves', 36, 25, half=1)
    m.flat('c29_mat', (29, 22), (35, 23), (22, 22))
    m.move('fire', 5, 25); m.move('fire', 10, 25); m.move('fire', 15, 25)
    m.move('smoke', 5, 23); m.move('smoke', 15, 23); m.move('flag', 20, 13); m.move('sparrows', 20, 2)
    m.move('crowd', 2, 21, ['c29_peasant', 18]); m.move('crowd', 39, 6, ['c29_peasant2', 24])
    m.who('leader', 20, 19); m.who('elder', 5, 18); m.who('driver', 31, 25); m.who('boy', 15, 10)
    m.who('tender', 10, 22); m.who('watch', 24, 2); m.who('gate', 37, 14); m.who('teacher', 39, 21)
    m.put(2, 2, '*'); m.put(40, 2, '*'); m.put(2, 26, '*')
    return m


COMMUNE = dict([
    P('leader', 'Brigade Leader', 'c29_brigade',
      S(["A people's commune, 1958. Chairman Mao calls it the Great Leap Forward. Every village is one huge work brigade now.",
         "Hear what the people here say. Then help me meet the plan."], ['!c29_com_met'],
        'In the Great Leap Forward of 1958, Mao pushed small industry into huge rural communes. Commune leaders and labor brigade heads ran every part of peasant life.', 'c29_com_met'),
      S(["The plan wants grain and steel at once. You decide where the brigades work this year."], ['c29_leap>=3', '!harvest_played'], mod='game:harvest'),
      T(["The upper paddies are drying out. Someone on the top terrace must call it, and someone must work the sluices."], ['harvest_played', '!c29_water_done'], True),
      S(["The water flows again. But with so many hands at the furnaces, the harvest is failing everywhere.",
         "Take this. It was lying in the furnace ash."], ['c29_water_done', '!c29_com_done'],
        'The Great Leap was a disaster. Peasant resistance, abuses by leaders, useless furnace output and drought brought the worst famine of the communist era. China had to import grain.', 'c29_com_done', shard=1),
      T(["Hear three of them first. The old man, the tractor driver and the boy in the paddies."], ['c29_com_met', 'c29_leap<3']),
      T(["Mao says being backward is a strength. I hope he is right."])),
    P('elder', 'Old Peasant', 'c29_elder',
      S(["I remember the civil war. The Nationalists held the cities like islands in a sea of us peasants.",
         "In 1949 Mao declared the People's Republic, and the landlords lost everything."], ['c29_com_met', '!seen_elder'],
        "In the civil war the Nationalists were islands in a sea of revolutionary peasants. In 1949 Mao proclaimed the People's Republic, and a landlord purge followed.", 'seen_elder', 'c29_leap'),
      T(["Land reform, schools, clinics. Then the communes came."])),
    P('driver', 'Tractor Driver', 'c29_driver',
      S(["The Chairman says women hold up half of the heavens. I drive this tractor, and other women drive trucks.",
         "By law we are equal now and choose who we marry. We still do the cooking too."], ['c29_com_met', '!seen_driver'],
        'Communist women worked as teachers, nurses, truck drivers, laborers and soldiers. The law made them equal, but most still carried a double burden at work and home.', 'seen_driver', 'c29_leap'),
      T(["The communes are meant to build tractors. This is the only one we have."])),
    P('boy', 'Sparrow Chaser', 'c29_sparrowboy',
      S(["We banged pots for days so the sparrows could never land, all to save the grain.",
         "Now the sparrows are gone, and the insects eat everything instead."], ['c29_com_met', '!seen_boy'],
        'A campaign to wipe out sparrows backfired. With the birds gone, insect pests multiplied and did far worse damage to the crops.', 'seen_boy', 'c29_leap'),
      T(["Nobody thought about the bugs."])),
    P('tender', 'Furnace Tender', 'c29_tender',
      S(["Every village makes steel now, in backyard furnaces. We cut the hillside trees to feed them.",
         "With the trees gone, the rain washes the soil into the river."], ['c29_com_met', '!seen_tender'],
        'Backyard furnaces relied on masses of labor. Cutting trees for fuel stripped the land, and the erosion fouled rivers and shrank the fields that could be farmed.', 'seen_tender'),
      T(["More pots, more tools, more scrap. The furnace is always hungry."])),
    P('watch', 'Terrace Watcher', 'c29_terracewatch',
      coop('water', 'watch', "From the top terrace I can see which paddy is going dry. You call it, your partner opens its gate. Alone? Do both.", ['harvest_played', '!c29_water_done']),
      T(["Rice needs standing water, or it dies."])),
    P('gate', 'Sluice Keeper', 'c29_sluicekeeper',
      coop('water', 'gate', "The commune poured cement for these channels. When the watcher calls a paddy, open its gate.", ['harvest_played', '!c29_water_done']),
      T(["Cement for irrigation. That part of the plan works."])),
    P('teacher', 'Commune Teacher', 'c29_communeteacher',
      quiz(["Every child here goes to school now. Will you answer a question from my lesson? A right answer wins this."], ['c29_com_met', '!c29_q4'], 'c29_q4', "Very good. A prize, as promised."),
      T(["Reading, writing and the thoughts of the Chairman."])),
])

# ==========================================================================
# 5. Beijing, 1966: the Gate of Heavenly Peace
# ==========================================================================

def beijing():
    m = Map(42, 28)
    m.rect(1, 1, 40, 26, '.'); m.rect(4, 9, 34, 3, ','); m.rect(1, 13, 40, 2, ':')
    m.frame('redwall', gaps=side(0, (13, 14)) + side(41, (13, 14)))
    m.exit('x', side(0, (13, 14))); m.exit('p', side(41, (13, 14)))
    m.deco('c29_gate', 21, 8, half=9, up=5)
    m.wall('marble', 4, 11, 12, 1); m.wall('marble', 26, 11, 12, 1)
    m.deco('c29_pine', 3, 4); m.deco('c29_pine', 39, 4); m.deco('c29_pine', 2, 25); m.deco('c29_pine', 39, 25)
    m.deco('c29_redguards', 9, 21, half=3, up=1); m.deco('c29_redguards2', 33, 21, half=3, up=1)
    m.deco('c29_speaker', 15, 17); m.deco('c29_speaker', 27, 17)
    m.deco('c29_palacelamp', 4, 15); m.deco('c29_palacelamp', 38, 15); m.deco('c29_palacelamp', 16, 12); m.deco('c29_palacelamp', 26, 12)
    m.deco('c29_teastall', 4, 23, half=1)
    m.deco('c29_postboard', 21, 24, half=3)
    m.flat('c29_paper', (12, 16), (30, 18), (20, 21), (6, 10), (24, 26))
    m.deco('c29_banner', 6, 19); m.deco('c29_banner', 36, 19)
    m.rect(18, 15, 7, 8, ',')   # a raised stone walk down the middle of the square
    m.deco('c29_redguards2', 10, 26, half=3, up=1); m.deco('c29_redguards', 33, 26, half=3, up=1)
    m.deco('c29_banner', 17, 20); m.deco('c29_banner', 25, 20)
    m.move('crowd', 18, 19, ['c29_redguard2', 25])
    m.move('flag', 12, 1); m.move('flag', 30, 1); m.move('flag', 21, 15)
    m.move('crowd', 2, 16, ['c29_redguard', 13]); m.move('crowd', 39, 18, ['c29_redguard2', 28]); m.move('crowd', 14, 26, ['c29_redguard', 28])
    m.who('yun', 20, 14); m.who('guard', 10, 17); m.who('prof', 30, 23); m.who('worker', 34, 16)
    m.who('zhou', 24, 10); m.who('tea', 6, 24)
    m.put(2, 2, '*'); m.put(39, 2, '*'); m.put(39, 26, '*')
    return m


BEIJING = dict([
    P('yun', 'Yun Ruo', 'c29_yunruo',
      S(["Beijing, 1966. The Chairman has called on the young to rise against his rivals. My father is Liu Shaoqi, one of them.",
         "Listen to the people in the square. You will see what is coming."], ['!c29_bei_met'],
        'In late 1965 Mao launched the Cultural Revolution to strike at his rivals. Yun Ruo, son of the leader Liu Shaoqi, was one of millions caught up in it.', 'c29_bei_met'),
      S(["Help me make sense of it. Put what happened in order."], ['c29_cr>=3', '!purge_played'], mod='game:purge'),
      T(["Find Zhou Enlai on the terrace below the gate. He is one of the few who keeps his head."], ['purge_played', '!c29_zhou'], True),
      S(["I studied in the Soviet Union and fell in love with a Russian woman. They took our letters and called me a spy.",
         "They will give me eight years in prison for it. Take this, before they take it from me."], ['c29_zhou', '!c29_bei_done'],
        'Yun Ruo had studied in the USSR and loved a Russian woman. Their letters were seized, Jiang Qing called him a spy, and he spent eight years in prison.', 'c29_bei_done', shard=1),
      T(["Hear three of them first. The Red Guard, the professor and the worker from Shanghai."], ['c29_bei_met', 'c29_cr<3']),
      T(["Nobody is safe while this lasts."])),
    P('guard', 'Red Guard', 'c29_redguard',
      S(["We are the Red Guards! We wave the Chairman's little red book and hunt down the capitalist-roaders.",
         "Anyone who stands against Mao will be shamed in front of the crowd."], ['c29_bei_met', '!seen_guard'],
        "Mao's young Red Guards ridiculed and abused his rivals as capitalist-roaders, waving little red books of his sayings.", 'seen_guard', 'c29_cr'),
      T(["Long live Chairman Mao!"])),
    P('prof', 'University Professor', 'c29_prof',
      S(["My own students dragged me before a crowd and shouted at me for hours.",
         "Tomorrow I am sent to a rural commune, to learn from the peasants."], ['c29_bei_met', '!seen_prof'],
        'Professors, plant managers and the children of the old elite were publicly berated and sent to rural communes to work.', 'seen_prof', 'c29_cr'),
      T(["Thirty years of study, and now I will plant rice."])),
    P('worker', 'Shanghai Worker', 'c29_shworker',
      S(["In Shanghai we workers threw out the managers and seized the factories ourselves.",
         "Even the Chairman will call it all off before long. Late in 1968, mark my words."], ['c29_bei_met', '!seen_worker'],
        'In Shanghai, workers seized factories. The chaos spread so far that Mao called off the Cultural Revolution in late 1968.', 'seen_worker', 'c29_cr'),
      T(["Who runs the machines now? Good question."])),
    P('zhou', 'Zhou Enlai', 'c29_zhou',
      S(["I stay quiet and out of sight. Liu Shaoqi will die for this, and Deng Xiaoping will be locked away.",
         "When Mao and I are both gone in 1976, his wife's Gang of Four will fall. The pragmatists will return."], ['purge_played', '!c29_zhou'],
        'Liu Shaoqi was killed and Deng Xiaoping imprisoned, while Zhou Enlai withdrew. Zhou and Mao died in 1976, and the Gang of Four, led by Jiang Qing, was arrested.', 'c29_zhou'),
      T(["Early in the 1970s we will make peace with the Americans. Wait and see."], ['c29_zhou']),
      T(["Not now. Too many ears in this square."])),
    P('tea', 'Tea Seller', 'c29_teaseller',
      quiz(["Tea, and a question to go with it? Answer well and I will give you a little treasure."], ['c29_bei_met', '!c29_q5'], 'c29_q5', "Well answered. Here."),
      T(["I sell tea to everyone. Guards and professors both."])),
])

# ==========================================================================
# 6. Dien Bien Phu, 1954: the Viet Minh camp in the highlands
# ==========================================================================

def vietnam():
    m = Map(42, 28)
    m.rect(1, 1, 40, 5, 'm'); m.rect(1, 6, 40, 4, 'g'); m.rect(1, 10, 40, 17, '.')
    m.rect(1, 13, 40, 2, ','); m.rect(20, 6, 2, 4, 'f'); m.rect(20, 10, 2, 3, ','); m.rect(8, 15, 2, 9, ',')
    m.rect(25, 19, 16, 8, 'v')
    m.frame('stone', gaps=side(0, (13, 14)))
    m.exit('x', side(0, (13, 14)))
    m.wall('fence', 25, 18, 16, 1); m.wall('fence', 24, 18, 1, 9)
    m.wall('bund', 1, 5, 18, 1); m.wall('bund', 23, 5, 18, 1)
    m.rect(19, 5, 4, 1, 's')
    m.deco('c29_frenchfort', 33, 25, half=6, up=3)
    m.deco('c29_stilthouse', 5, 20, half=3, up=2); m.deco('c29_stilthouse2', 15, 21, half=3, up=2)
    m.deco('c29_kitchen', 12, 26, half=2, up=1)
    m.deco('c29_ricestore', 33, 11, half=3, up=2)
    m.deco('c29_bamboo', 2, 10); m.deco('c29_bamboo', 26, 8); m.deco('c29_bamboo', 39, 8); m.deco('c29_bamboo', 21, 25)
    m.deco('c29_banana', 14, 9); m.deco('c29_banana', 22, 17); m.deco('c29_banana', 3, 26)
    m.deco('c29_hilltree', 6, 3); m.deco('c29_hilltree', 32, 2); m.deco('c29_hilltree', 13, 2)
    m.flat('c29_ferns', (10, 11), (28, 12), (17, 17), (36, 16), (4, 8))
    m.deco('c29_banana', 39, 16); m.deco('c29_bamboo', 2, 17); m.flat('c29_ferns', (24, 9), (38, 11))
    m.move('washing', 10, 17)
    m.deco('c29_crates', 26, 20, half=1); m.deco('c29_nest', 39, 20, half=1); m.flat('c29_coil', (30, 20), (35, 20)); m.flat('c29_crater', (28, 26), (40, 25))
    m.move('fire', 12, 25); m.move('smoke', 31, 21); m.move('smoke', 36, 22); m.move('mist', 20, 1)
    m.move('crowd', 2, 14, ['c29_porter', 18])
    m.who('giap', 20, 13); m.who('scholar', 6, 23); m.who('planter', 13, 15); m.who('cadre', 28, 15)
    m.who('ho', 16, 7); m.who('diplomat', 29, 7); m.who('keeper', 29, 13); m.who('villager', 4, 12)
    m.put(2, 2, '*'); m.put(39, 2, '*'); m.put(2, 25, '*')
    m.put(24, 2, 'G')
    m.stations = [{'at': [12, 23], 'name': 'the village kitchen', 'id': 'kitchen'}]
    return m


VIETNAM = dict([
    P('giap', 'Vo Nguyen Giap', 'c29_giap',
      S(["The highlands near Laos, 1954. Down in that valley the French built a giant fortress, Dien Bien Phu.",
         "The hill peoples stand with us. First carry rice from the store to the village kitchen."], ['!c29_vn_met'],
        'Vo Nguyen Giap led the Viet Minh with guerrilla tactics and won the support of the hill peoples. In 1954 they captured the French fortress at Dien Bien Phu.', 'c29_vn_met'),
      T(["Three sacks of rice from the store to the kitchen by the stilt houses."], ['c29_vn_met', '!c29_rice_done']),
      T(["Now listen to the people of the camp. Three of them carry our history."], ['c29_rice_done', 'c29_viet<3']),
      S(["Match each leader to what they did. Then you will understand this war."], ['c29_rice_done', 'c29_viet>=3', '!people_played'], mod='game:people'),
      S(["The fortress has fallen. France is finished in Vietnam.",
         "The rift is humming on the ridge. Take this, and go well."], ['people_played', '!c29_vn_done'],
        'After Dien Bien Phu the Geneva Conference of 1954 split Vietnam at the 17th parallel. Elections were promised within two years but never held.', 'c29_vn_done', shard=1),
      T(["The rift on the ridge is open for those strong enough."])),
    P('scholar', 'Village Scholar', 'c29_scholar',
      S(["In 1802 Nguyen Anh won our long civil wars and became Emperor Gia Long. His capital at Hue copied Beijing's palace.",
         "A French bishop had helped him. French soldiers came later."], ['c29_vn_met', '!seen_scholar'],
        'With help from the French bishop of Adran, Nguyen Anh won power in 1802 as Gia Long and ruled from Hue. France conquered Vietnam from the late 1840s to the 1890s.', 'seen_scholar', 'c29_viet'),
      T(["The emperors at Hue became French puppets."])),
    P('planter', 'Plantation Worker', 'c29_planter',
      S(["The French turned the Mekong delta into plantations. We grew rice for export while our children went hungry.",
         "They even forced us to buy their opium and alcohol."], ['c29_vn_met', '!seen_planter'],
        'Under French rule the Mekong delta became plantations. Vietnam exported rice while its peasants ate less, and the French forced people to buy opium and alcohol.', 'seen_planter', 'c29_viet'),
      T(["Taxes on salt, taxes on rice, taxes on everything."])),
    P('cadre', 'Viet Minh Cadre', 'c29_cadre',
      S(["In the famine of 1944 the Viet Minh shared food with the villages. In the lands we freed we gave fields to farmers and taught people to read.",
         "That is why the villages are with us."], ['c29_vn_met', '!seen_cadre'],
        'In the areas it liberated, the Viet Minh carried out land reform and mass education, and gave aid during the famine of 1944 to 1945.', 'seen_cadre', 'c29_viet'),
      T(["A guerrilla army lives on the help of the people."])),
    P('ho', 'Ho Chi Minh', 'c29_ho',
      S(["After the Great War I went to the peace conference in Paris to speak for Vietnam. They ignored me.",
         "In August 1945, in Hanoi, I declared our country free. The French came back anyway."], ['c29_vn_met', '!seen_ho'],
        'Ho Chi Minh was ignored at the Paris Peace Conference. In August 1945 he proclaimed Vietnam independent in Hanoi, but the French returned with British help.', 'seen_ho'),
      T(["Independence is worth everything."])),
    P('diplomat', 'Geneva Diplomat', 'c29_diplomat',
      S(["At Geneva they will split Vietnam at the 17th parallel. Elections are promised but will never come.",
         "In the south Ngo Dinh Diem takes over. Half a million American troops will follow by 1968."], ['c29_vn_met', '!seen_diplomat'],
        'The US backed Ngo Dinh Diem in the south. By 1968 about 500,000 US troops were in Vietnam. Communist forces entered Saigon on April 30, 1975.', 'seen_diplomat'),
      T(["Two Vietnams. It will not last."])),
    P('keeper', 'Rice Store Keeper', 'c29_keeper',
      *give('rice', "Three sacks for the kitchen. We share what we have with the hill villages.", 'c29_vn_met', 'c29_rice_done'),
      T(["An army marches on rice."])),
    P('villager', 'Hill Villager', 'c29_hillfolk',
      quiz(["My people live in these hills. Test your wits with me? Win and this glowing stone is yours."], ['c29_vn_met', '!c29_q6'], 'c29_q6', "You are quick. Keep it."),
      T(["The French never understood these mountains."])),
])


def area(m, people, **a):
    c29 = {'walls': m.walls, 'decor': m.decor, 'moving': m.moving, 'stations': m.stations, 'people': []}
    if set(m.at) != set(people): raise SystemExit(f'{a["name"]}: people do not match places')
    for key, d in people.items():
        c29['people'].append(dict(d, id=key, at=list(m.at[key])))
    a['map'] = m.rows()
    a['c29'] = c29
    a['clouds'] = False
    return a


def EX(to, at, travel, cond=None, locked=None):
    e = {'to': to, 'at': at, 'travel': travel}
    if cond: e.update({'if': [cond], 'locked': locked})
    return e


AREAS = {
    'tokyo': area(tokyo(), TOKYO, name='Tokyo, 1950', sub='A new Japan under occupation', ambient='dust',
        scrolls=["Japan kept its emperor, but only as a symbol of the nation. Each New Year he still held a poetry contest.",
                 "From the mid-1950s Japan's economy grew about 10 percent a year. Big firms promised workers lifetime support.",
                 "Masters of old arts were honored as Living National Treasures, and Kabuki and Noh theater flourished."],
        exits={'p': EX('quemoy', 'x', "South across the sea...\n\nQuemoy, 1958.", 'c29_tok_done', 'The clerk still needs you.')}),
    'quemoy': area(quemoy(), QUEMOY, name='Quemoy, 1958', sub='Shells on alternate days', ambient='sea',
        scrolls=["Hong Kong stayed a British colony until 1997. People fleeing communism poured in, and it became a center of banking.",
                 "Singapore became independent in 1965. Lee Kuan Yew ruled it with tight controls, and it grew into a busy free port.",
                 "American aid to Taiwan ended in the 1960s, once the island's growing wealth seemed sure."],
        exits={'x': EX('tokyo', 'p', 'North, back to Japan...\n\nTokyo.'),
               'p': EX('shipyard', 'x', "North to Korea...\n\nA Hyundai shipyard, the 1970s.", 'c29_que_done', 'The officer still needs you.')}),
    'shipyard': area(shipyard(), SHIPYARD, name='A Hyundai shipyard, 1970s', sub='South Korea builds', ambient='sea',
        scrolls=["In 1948 Korea became two states: the Republic of Korea in the south, and a communist north under Kim Il-sung.",
                 "In 1988 the summer Olympic Games came to Seoul, a sign of how far South Korea had come.",
                 "South Korea, Taiwan, Hong Kong and Singapore grew so fast that they were called the Little Tigers of the Pacific Rim."],
        exits={'x': EX('quemoy', 'p', 'Back to the strait...\n\nQuemoy.'),
               'p': EX('commune', 'x', "West into China...\n\nA people's commune, 1958.", 'c29_yard_done', 'The foreman still needs you.')}),
    'commune': area(commune(), COMMUNE, name="A people's commune, 1958", sub='The Great Leap Forward', ambient='dust',
        scrolls=["China had about 550 million people when the communists won. By 1965 there were about 750 million.",
                 "Lin Biao, trained at Chiang Kai-shek's Whampoa Academy, proved a far better general than the Nationalist commanders.",
                 "Communes were meant to make tractors and cement for irrigation, not just steel. Mao preached the benefits of backwardness."],
        exits={'x': EX('shipyard', 'p', 'Back to Korea...\n\nThe shipyard.'),
               'p': EX('beijing', 'x', "To the capital...\n\nBeijing, 1966.", 'c29_com_done', 'The brigade leader still needs you.')}),
    'beijing': area(beijing(), BEIJING, name='Beijing, 1966', sub='The Cultural Revolution', ambient='dust',
        scrolls=["Huge crowds filled the square before the Gate of Heavenly Peace to cheer Mao and frighten his rivals.",
                 "From the mid-1960s China pushed family planning. By the 1980s most families were limited to one child.",
                 "After 1978 China turned toward the market. The communes were ended and farmers could sell more of their own crops."],
        exits={'x': EX('commune', 'p', 'Back to the countryside...\n\nThe commune.'),
               'p': EX('vietnam', 'x', "South to the mountains...\n\nDien Bien Phu, 1954.", 'c29_bei_done', 'Yun Ruo still needs you.')}),
    'vietnam': area(vietnam(), VIETNAM, name='Dien Bien Phu, 1954', sub='The end of French Indochina', ambient='mist',
        scrolls=["Emperor Minh Mang ruled by strict Confucian ideas and persecuted Vietnam's Catholics.",
                 "In 1968 the Tet Offensive shook the Americans. The war cost millions of Vietnamese lives.",
                 "On April 30, 1975, communist forces entered Saigon. Vietnam was united for the first time since the 1850s."],
        exits={'x': EX('beijing', 'p', 'North to China...\n\nBeijing.')}),
}


def quest(qid, title, start, *steps):
    q = {'id': qid, 'title': title, 'steps': [{'text': t, 'done': d} for d, t in steps]}
    if start: q['start'] = start
    return q


QUESTS = [
    quest('tok', 'A New Japan', None, ('c29_tok_met', 'Meet the reform office clerk'), ('c29_ref>=3', 'Hear 3 people on the reforms'),
          ('estate_played', "Split a landlord's estate"), ('c29_ballot_job', 'Return to the clerk'),
          ('c29_ballot_done', 'Carry 3 ballot bundles to the school'), ('c29_tok_done', 'Report to the clerk')),
    quest('que', 'The Quiet Days', 'c29_tok_done', ('c29_que_met', 'Meet the Nationalist officer'), ('c29_tw>=3', 'Hear 3 people on Taiwan'),
          ('rim_played', 'Sort the Pacific Rim stories'), ('c29_supply_done', 'Land supplies on a quiet day'), ('c29_que_done', 'Report to the officer')),
    quest('yard', 'Ships of Steel', 'c29_que_done', ('c29_yard_met', 'Meet the Hyundai foreman'), ('c29_kor>=3', 'Hear 3 people on Korea'),
          ('launch_played', 'Load the car ship evenly'), ('c29_crane_done', 'Build the hull with the crane'), ('c29_yard_done', 'Report to the foreman')),
    quest('com', 'The Great Leap', 'c29_yard_done', ('c29_com_met', 'Meet the brigade leader'), ('c29_leap>=3', 'Hear 3 people in the commune'),
          ('harvest_played', 'Run a year of the plan'), ('c29_water_done', 'Water the terraces'), ('c29_com_done', 'Report to the brigade leader')),
    quest('bei', 'Red Guards', 'c29_com_done', ('c29_bei_met', 'Meet Yun Ruo'), ('c29_cr>=3', 'Hear 3 people in the square'),
          ('purge_played', 'Order the Cultural Revolution'), ('c29_zhou', 'Speak with Zhou Enlai'), ('c29_bei_done', 'Return to Yun Ruo')),
    quest('vn', 'Dien Bien Phu', 'c29_bei_done', ('c29_vn_met', 'Meet Vo Nguyen Giap'), ('c29_rice_done', 'Carry rice to the kitchen'),
          ('c29_viet>=3', 'Hear 3 people in the camp'), ('people_played', 'Match the leaders'), ('c29_vn_done', 'Return to Giap')),
    quest('rift', 'Rebirth and Revolution', 'c29_tok_met', ('shards>=20', 'Collect 20 time shards'), ('never', 'Enter the rift at Dien Bien Phu')),
]

VOCAB = [
    ('Douglas MacArthur', 'American general who led the occupation of Japan'),
    ('Occupation of Japan', 'American rule of Japan from 1945 to 1952'),
    ('Zaibatsu', 'Huge Japanese business groups the occupation tried to break up'),
    ('Liberal Democratic Party', 'Party that ruled Japan from 1955 into the 1990s'),
    ('Japan Incorporated', 'Close teamwork of Japanese government and big business'),
    ('Korean War', 'War of 1950 to 1953 that began when the North invaded the South'),
    ('Police action', 'What the United Nations called its fight in Korea'),
    ('Kim Il-sung', 'Communist ruler of North Korea until 1994'),
    ('Syngman Rhee', 'South Korean president forced out by students in 1960'),
    ('Park Chung-hee', 'General who ruled South Korea from 1961 to 1979'),
    ('Hyundai', 'Korean industrial giant that built ships, cars and homes'),
    ('Chung Ju-yung', 'Founder of Hyundai who walked to Seoul at 16'),
    ('Guomindang', 'Nationalist party of Chiang Kai-shek that fell back to Taiwan'),
    ('Quemoy and Matsu', 'Nationalist islands the communists shelled in 1955 and 1958'),
    ('Lee Kuan Yew', 'Prime minister of independent Singapore from 1965'),
    ('Pacific Rim', 'Fast-growing lands around the edge of the Pacific'),
    ('Little Tigers', 'South Korea, Taiwan, Hong Kong and Singapore'),
    ("People's Republic", 'Communist China, proclaimed by Mao in 1949'),
    ('Lin Biao', 'Communist general trained at the Whampoa Academy'),
    ('Great Leap Forward', "Mao's 1958 push for industry in rural communes"),
    ('Backyard furnaces', 'Village furnaces meant to make steel by hand labor'),
    ('Communes', 'Huge rural units where peasants worked in labor brigades'),
    ('Cultural Revolution', "Mao's campaign against his rivals from 1965"),
    ('Red Guards', "Young followers who shamed and abused Mao's rivals"),
    ('Capitalist-roaders', "The Red Guards' name for Mao's rivals"),
    ('Gang of Four', 'Radicals led by Jiang Qing, arrested in 1976'),
    ('Zhou Enlai', 'Moderate communist leader who died in 1976'),
    ('Deng Xiaoping', 'Pragmatist jailed in the Cultural Revolution'),
    ('Viet Minh', 'Vietnamese movement that fought the French'),
    ('Ho Chi Minh', 'Leader who declared Vietnam independent in 1945'),
    ('Vo Nguyen Giap', 'Viet Minh general who used guerrilla tactics'),
    ('Dien Bien Phu', 'French fortress the Viet Minh captured in 1954'),
    ('Geneva Conference', '1954 meeting that split Vietnam at the 17th parallel'),
    ('Ngo Dinh Diem', 'American-backed leader of South Vietnam'),
    ('Gia Long', 'Emperor who united Vietnam in 1802 and ruled from Hue'),
]

TIMELINE = [('Ho declares Vietnam free', 1945), ('Republic of Korea founded', 1948), ("People's Republic proclaimed", 1949),
    ('North Korea invades the South', 1950), ('Occupation of Japan ends', 1952), ('Korean armistice', 1953),
    ('Dien Bien Phu falls', 1954), ('Great Leap Forward begins', 1958), ('Students force out Rhee', 1960),
    ('Singapore independent', 1965), ('Tet Offensive', 1968), ('Communists take Saigon', 1975), ('Mao and Zhou die', 1976)]

REGIONS = [('Tokyo', 'Japan'), ('Seoul', 'Korea'), ('Hyundai shipyards', 'Korea'), ('Quemoy', 'Taiwan Strait'), ('Matsu', 'Taiwan Strait'),
    ('Gate of Heavenly Peace', 'China'), ('Shanghai', 'China'), ('Hong Kong', 'China coast'), ('Singapore', 'Southeast Asia'),
    ('Hue', 'Vietnam'), ('Hanoi', 'Vietnam'), ('Saigon', 'Vietnam'), ('Mekong delta', 'Vietnam'), ('Dien Bien Phu', 'Vietnam')]

CAUSE = [('The occupation broke up big estates', 'Small farmers came to own their land'),
    ('North Korea invaded the South in 1950', 'UN forces under MacArthur joined the war'),
    ('UN forces pushed toward the Chinese border', 'Chinese volunteers drove them back'),
    ('Students protested in 1960', 'Syngman Rhee was forced from power'),
    ('The communists had no navy', 'The Guomindang held on in Taiwan'),
    ('China fired only on alternate days', 'US ships supplied Quemoy on the days between'),
    ('Villages cut trees to fuel backyard furnaces', 'Erosion fouled rivers and shrank farmland'),
    ('A campaign wiped out the sparrows', 'Insect pests ravaged the crops'),
    ('The Great Leap failed and drought struck', 'Famine forced China to import grain'),
    ('Mao wanted to crush rivals like Liu Shaoqi', 'He launched the Cultural Revolution'),
    ('The Viet Minh gave land and famine aid', 'Villagers backed the fight against France'),
    ('The Viet Minh took Dien Bien Phu', 'France left and Geneva split Vietnam in two')]

# every shot is painted in src/cutscenes/ch29.js
CUTSCENES = {
    'intro': [
        {'anim': 'ch29/ruins', 'title': 'Rebirth and Revolution', 'sub': 'East Asia, 1945',
         'lines': [
             {'text': 'The war is over. Japan lies in ashes, Korea is cut in two, and China is torn by civil war.'},
             {'text': 'From these ruins, new nations will rise. Some by revolution, some by hard work.'}]},
        {'anim': 'ch29/gate', 'title': 'The red tide', 'sub': 'Beijing', 'cut': 'wipe',
         'lines': [
             {'text': 'Red banners fill the square before the Gate of Heavenly Peace, and the crowds roar for Mao.'}]},
        {'anim': 'ch29/tear', 'title': 'Into the rift', 'sub': 'Tokyo, 1950', 'cut': 'wipe',
         'lines': [
             {'text': 'Above a rebuilding Tokyo, the sky splits open, and the heroes fall through.'}]},
    ],
    'outro': [
        {'anim': 'ch29/skyline', 'title': 'The Pacific Rim', 'sub': 'The 1980s',
         'lines': [
             {'text': 'Towers rise along the Pacific Rim. Japan and the Little Tigers race ahead.'},
             {'text': 'China and Vietnam paid in famine and war, and both now turn toward markets.'}]},
        {'anim': 'ch29/terraces',
         'lines': [
             {'text': 'The sun sets over the rice terraces. The rift closes on an Asia reborn.'}]},
    ],
}

CHAPTER = {
    'id': 'ch29-east-asia-pacific-rim',
    'title': 'Chapter 29: Rebirth and Revolution: Nation-Building in East Asia and the Pacific Rim',
    'boss': {'name': 'The Dividing Line', 'hp': 2500, 'sprite': 'c29_divider',
             'bullets': {'rain': 'c29_b_shell', 'side': 'c29_b_leaflet', 'aimed': 'c29_b_spark', 'fan': 'c29_b_star'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'East Asia and the Pacific Rim', 'start': 'tokyo', 'shardsNeeded': 20, 'zoom': 1.5, 'music': 'eastasia',
        'gateAt': 'the ridge above Dien Bien Phu', 'module': 'chapters/ch29/mod.js',
        'intro': 'Find 20 time shards to open the rift. Start with the clerk at the reform office. Follow the gold arrow. Press J for your journal.',
        'quests': QUESTS, 'areas': AREAS},
}

MOD_FLAGS = {'never', 'carrying', 'c29_ballot_done', 'c29_rice_done', 'c29_ballot_n', 'c29_rice_n',
             'estate_played', 'rim_played', 'launch_played', 'harvest_played', 'purge_played', 'people_played',
             'c29_supply_done', 'c29_crane_done', 'c29_water_done'}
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
        for n in a['c29']['people']:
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
        d.get('shards', 0) for a in AREAS.values() for n in a['c29']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < CHAPTER['world']['shardsNeeded'] + 1: errs.append(f'only {available} shards for {CHAPTER["world"]["shardsNeeded"]} needed')
    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c29']['people']} for aid, a in AREAS.items()}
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
        for n in a['c29']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c = a['c29']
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
