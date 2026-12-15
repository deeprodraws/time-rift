"""Builds data/chapters/ch25-globalization.json.

Every place, person and fact follows Chapter 25 of Stearns, World
Civilizations ("Globalization and Industrial Growth"), in our own words.
    python tools/build_ch25_world.py

The "c25" block of each area is read only by src/chapters/ch25: walls (kind,
x, y, w, h), decor, moving things, stations, people and the co-op plates.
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
OUT = 'ch25-globalization.json'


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
        self.levels, self.steps = [], []

    def lift(self, x, y, w, h, lv):
        """Sets how high a stretch of ground stands (drawn by src/chapters/ch25/world.js)."""
        self.levels.append([x, y, w, h, lv])

    def ledge(self, y, x0, x1, gaps=()):
        """The bottom row of a raised terrace: its drop blocks walking except where steps go down."""
        for x in range(x0, x1 + 1):
            if x in gaps: self.steps.append([x, y])
            elif self.g[y][x] in GROUND: self.g[y][x] = 'X'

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


def quiz(lines, cond, flag, win, kind='vocab', count=1):
    return T(lines, cond, True, quiz=Q(kind, [win], {'set': [flag], 'shards': 1}, 'Not quite. Ask me again.', count))


def give(kind, line, job, done):
    return (S([line], [job, '!' + done, '!carrying'], mod='carry:' + kind),
            T(['Get those where they belong first.'], ['carrying']))


# ==========================================================================
# 1. Kerala, around 2000: red earth, a TV shop, a bottling plant, backwater
# ==========================================================================

def kerala():
    m = Map(42, 28)
    # an upper terrace of house gardens, the village street, a sunken main
    # road, the street again, then a lower grassy bank down to the backwater
    m.rect(1, 12, 40, 3, ',')
    m.rect(1, 18, 40, 4, ':')
    m.rect(0, 22, 42, 6, '~')
    m.rect(19, 21, 3, 4, 'v')
    m.rect(11, 1, 4, 3, 'g'); m.rect(29, 1, 5, 2, 'g')          # vegetable beds
    m.rect(4, 1, 2, 6, 'd'); m.rect(20, 2, 2, 5, 'd')            # footpaths down the terrace
    m.rect(1, 7, 40, 1, 'd')                                     # the lane along the houses
    m.rect(5, 15, 2, 3, 'd'); m.rect(20, 15, 2, 3, 'd'); m.rect(34, 15, 2, 3, 'd')
    m.frame('laterite', gaps=side(41, (12, 13)))
    m.exit('p', side(41, (12, 13)))
    m.lift(1, 1, 40, 6, 2)                                       # the garden terrace
    m.lift(1, 18, 40, 4, 0)                                      # the grassy bank, a step down
    m.deco('c25_house', 5, 10, half=2, up=2); m.deco('c25_house2', 12, 10, half=2, up=2)
    m.deco('c25_tvshop', 21, 10, half=3, up=3)
    m.deco('c25_plant', 34, 9, half=4, up=4)
    m.deco('c25_stage', 9, 19, half=3, up=1)
    m.deco('c25_well', 30, 18)
    for x, y in ((3, 4), (16, 3), (27, 4), (38, 17), (15, 18), (25, 19), (2, 18)): m.deco('c25_palm', x, y)
    m.ledge(6, 1, 40, gaps=(4, 5, 20, 21, 39, 40))
    m.ledge(17, 1, 40, gaps=(5, 6, 20, 21, 28, 34, 35))
    for x, y in ((8, 2), (19, 2), (24, 2), (36, 2), (40, 19), (1, 15)): m.deco('c25_banana', x, y)
    for x, y in ((13, 4), (25, 5), (22, 19), (27, 20), (17, 11)): m.deco('c25_hibiscus', x, y)
    m.deco('c25_pots', 7, 5); m.deco('c25_pots', 2, 10); m.deco('c25_pots', 36, 16)
    m.deco('c25_crates', 39, 10); m.deco('c25_crates', 16, 10)
    m.deco('c25_teastall', 28, 10, half=1, up=1)
    m.deco('c25_chairs', 31, 11); m.deco('c25_scooter', 25, 10)
    m.deco('c25_handcart', 26, 16); m.deco('c25_pole', 10, 11); m.deco('c25_pole', 33, 15)
    m.flat('c25_puddle', (8, 15), (30, 13), (17, 16))
    m.flat('c25_fronds', (21, 15), (9, 16))
    m.flat('c25_coconuts', (17, 20), (29, 5)); m.flat('c25_canoe', (11, 21)); m.flat('c25_sari', (33, 20))
    m.move('boat', 30, 25, 2); m.move('crowd', 3, 13, ['c25_rider', 16]); m.move('crowd', 38, 14, ['c25_tvowner', 26])
    m.move('washing', 13, 7)
    m.who('gulfworker', 18, 13); m.who('tvowner', 25, 12); m.who('rider', 33, 14); m.who('wellkeeper', 31, 18)
    m.who('tech', 5, 16); m.who('courier', 36, 19); m.who('organizer', 12, 16); m.who('dishman', 23, 5)
    m.put(2, 2, '*'); m.put(39, 2, '*'); m.put(4, 20, '*')
    m.put(11, 13, '@')
    m.stations = [{'at': [21, 11], 'name': 'the TV shop', 'id': 'shop'}]
    m.plates = [{'id': 'crank', 'at': [6, 4], 'mission': 'dish', 'role': 'crank', 'label': 'Turn the dish'},
                {'id': 'tuner', 'at': [37, 20], 'mission': 'dish', 'role': 'tuner', 'label': 'Tune the set'}]
    return m


KERALA = dict([
    P('gulfworker', 'Gulf Worker', 'c25_gulfworker',
      S(["Kerala, southern India, around 2000. I just came home from a building job in the Persian Gulf. Many of us work abroad.",
         "Home looks different every time. Listen to the town. What is new here, and who is worried about it?"], ['!c25_ker_met'],
        'By the early 2000s Kerala, a state in southern India, felt the pull of the world. Many residents worked abroad, mainly in the Persian Gulf.', 'c25_ker_met'),
      T(["You heard them. Now the engineer by the old houses wants a hand with the dishes."], ['c25_voices>=3', '!relay_played'], True),
      S(["The signals are flowing. The shop has new TV sets coming. Bring three from the courier by the water."], ['relay_played', '!c25_tv_job'], flag='c25_tv_job'),
      S(["Three sets, three more homes tuned to the world. Some cheer it. Some fear it. Both are part of the story.",
         "Take this. It rolled out of my suitcase from the Gulf."], ['c25_tv_done', '!c25_ker_done'],
        'Globalization brought new contact with the outside world, and new debate. Some welcomed new consumer standards. Others pushed back to protect local culture.', 'c25_ker_done', shard=1),
      T(["Hear three people around town first: the shop owner, the rider and the woman at the well."], ['c25_ker_met', 'c25_voices<3']),
      T(["Three TV sets from the courier by the water, carried to the shop."], ['c25_tv_job', '!c25_tv_done']),
      T(["The road east leads to the halls where the world tried to make rules for itself."])),
    P('tvowner', 'TV Shop Owner', 'c25_tvowner',
      S(["Channel V is the Indian version of MTV. It plays Japanese, Filipino and Arab music, and Indian music too.",
         "The DJs are women of Indian origin from Britain or North America, and they speak English."], ['c25_ker_met', '!seen_tvowner'],
        'Channel V, the Indian version of MTV, played Japanese, Filipino, Arab and Indian music. Its DJs were women of Indian origin from Britain or North America, speaking English.', 'seen_tvowner', 'c25_voices'),
      T(["One satellite dish and the whole world is in your living room."])),
    P('rider', 'Young Rider', 'c25_rider',
      S(["Look at this motorbike. Chetu! That means cool. It started as lower-caste slang.",
         "Jeans, cars, a new bike. Everybody wants the new things now."], ['c25_ker_met', '!seen_rider'],
        'A word from lower-caste slang, chetu, came to mean cool in Kerala. It was used for jeans, cars and a new motorbike, signs of new consumer standards.', 'seen_rider', 'c25_voices'),
      T(["Chetu. Say it right and people will think you are from here."])),
    P('wellkeeper', 'Woman at the Well', 'c25_wellkeeper',
      S(["Not everything new is welcome. People here accuse the big bottling plant of contaminating our water.",
         "A global soft drink, and a local well. Which one matters more?"], ['c25_ker_met', '!seen_wellkeeper'],
        'Opposition surfaced too. A local Coca-Cola bottling plant in Kerala was accused of contaminating the water.', 'seen_wellkeeper', 'c25_voices'),
      T(["Our water came first. We will keep asking questions."])),
    P('tech', 'Satellite Engineer', 'c25_tech',
      S(["Each new link made the world smaller. Lock onto each signal, then tell me which link came next."], ['c25_voices>=3', '!relay_played'], mod='game:relay'),
      T(["Jet planes, satellites, phones, the Web. Distance keeps shrinking."], ['relay_played']),
      T(["Busy aligning dishes. Talk to the man back from the Gulf first."])),
    P('courier', 'Courier', 'c25_courier',
      *give('tv', "Three TV sets, fresh off the boat. The shop is up on the main road.", 'c25_tv_job', 'c25_tv_done'),
      T(["Boxes from everywhere land on this jetty."])),
    P('organizer', 'Pageant Organizer', 'c25_organizer',
      S(["Beauty pageants spread across India after an Indian woman won Miss Universe in the 1990s.",
         "Hindu nationalists objected: in India, they said, the woman is not meant to be sold."], ['c25_ker_met', '!c25_pag_met'],
        'Beauty pageants spread in India after an Indian woman won Miss Universe in the 1990s. Hindu nationalists condemned them.', 'c25_pag_met'),
      quiz(["So we tried a compromise. Traditional costume, plus a test on Keralan culture. It failed.",
            "Those who wanted the pageant lacked the knowledge, and those with the knowledge skipped it. Now you take my test."],
           ['c25_pag_met', '!c25_q1'], 'c25_q1', "You passed. That is more than our contestants did."),
      T(["The global contest and the local one did not mix easily."])),
    P('dishman', 'Dish Installer', 'c25_dishman',
      T(["This big dish needs two people. One turns it from the crank by the old wall. One tunes the TV set down by the water.",
         "With a friend, stand on both pads together. Alone, step on the crank, then run to the set before the dish drifts back."], ['!c25_coop_dish'], True),
      T(["Three channels clear. Japanese, Filipino and Arab music, all in Kerala."], ['c25_coop_dish'])),
])

# ==========================================================================
# 2. Halls of the World, 1944 to 1995: glass halls, a council ring, flags
# ==========================================================================

def halls():
    m = Map(42, 28, '_')
    m.rect(1, 12, 40, 4, ',')
    m.rect(14, 3, 14, 8, ':')
    m.frame('glass', gaps=side(0, (13, 14)) + side(41, (13, 14)))
    m.exit('x', side(0, (13, 14))); m.exit('p', side(41, (13, 14)))
    m.deco('c25_council', 21, 8, half=4, up=2)
    for x in (4, 10, 32, 38): m.deco('c25_desk', x, 8, half=1)
    for x in (5, 12, 30, 37): m.deco('c25_desk', x, 21, half=1)
    m.wall('glass', 1, 18, 7, 1); m.wall('glass', 34, 18, 7, 1)
    m.wall('kerb', 19, 18, 4, 1)
    m.deco('c25_press', 35, 24, half=2, up=1)
    m.deco('c25_plant_pot', 2, 11); m.deco('c25_plant_pot', 39, 11); m.deco('c25_plant_pot', 2, 16); m.deco('c25_plant_pot', 39, 16)
    for x in (15, 18, 24, 27): m.move('flag', x, 3)
    m.move('crowd', 3, 14, ['c25_delegate2', 14]); m.move('crowd', 38, 15, ['c25_runner', 27])
    # the council floor is a raised dais up a wide stair
    m.lift(14, 3, 14, 8, 2)
    m.ledge(10, 14, 27, gaps=(19, 20, 21, 22, 23))
    for x in (8, 14, 27, 33): m.deco('c25_column', x, 11); m.deco('c25_column', x, 16)
    m.deco('c25_bench', 17, 25); m.deco('c25_bench', 26, 25)
    m.deco('c25_files', 2, 19); m.deco('c25_files', 40, 22); m.deco('c25_globe', 21, 20)
    m.who('delegate', 21, 13); m.who('imf', 4, 10); m.who('bank', 10, 10); m.who('wto', 32, 10)
    m.who('archivist', 7, 24); m.who('sc', 25, 9); m.who('rights', 14, 19); m.who('women', 21, 22)
    m.who('child', 28, 19); m.who('runner', 13, 25)
    m.put(2, 2, '*'); m.put(39, 2, '*'); m.put(21, 26, '*')
    m.stations = [{'at': [35, 25], 'name': 'the press room', 'id': 'press'}]
    m.plates = []
    return m


HALLS = dict([
    P('delegate', 'UN Delegate', 'c25_delegate',
      S(["After the Second World War the winners built new world bodies. The United Nations was formed in 1945.",
         "These halls stand for them all. Meet the people from the three money bodies first."], ['!c25_hall_met'],
        'The United Nations was formed in 1945 and began meeting in 1946, with headquarters in New York. It was one of several world bodies built after World War II.', 'c25_hall_met'),
      T(["Three bodies, three jobs. The archivist down south has a muddle of papers to sort."], ['c25_inst>=3', '!halls_played'], True),
      S(["Well sorted. Now the declaration must go out. The runner has copies for the press room."], ['halls_played', '!c25_decl_job'], flag='c25_decl_job'),
      S(["The words are out in the world. Rules on paper do not change lives overnight, but they set a standard.",
         "Take this glowing seal. It was stuck to the treaty folder."], ['c25_decl_done', '!c25_hall_done'],
        'UN human rights campaigns, joined with growing cities and economies, encouraged change. Child marriage rates fell fast by the late 1900s and schooling spread.', 'c25_hall_done', shard=1),
      T(["Hear the money bodies first: the IMF, the World Bank and the trade official."], ['c25_hall_met', 'c25_inst<3']),
      T(["Three copies to the press room in the south-east corner."], ['c25_decl_job', '!c25_decl_done']),
      T(["East of here the factories and ports go global."])),
    P('imf', 'IMF Official', 'c25_imf',
      S(["A 1944 conference at Bretton Woods, New Hampshire, made the International Monetary Fund.",
         "We help steady currencies and lend to nations with short-term money trouble. The goal: no repeat of the 1930s."], ['c25_hall_met', '!seen_imf'],
        'The Bretton Woods conference of 1944 created the International Monetary Fund to stabilize currencies and lend to nations with temporary economic problems.', 'seen_imf', 'c25_inst'),
      T(["The communist bloc stayed out of these bodies at first."])),
    P('bank', 'World Bank Officer', 'c25_bank',
      S(["The body that became the World Bank was given funds for development.",
         "First we paid to rebuild after the war. Later the loans went to help poorer regions grow."], ['c25_hall_met', '!seen_bank'],
        'Another body from the same agreements became the World Bank. It funded development, first postwar recovery and then help for regional growth.', 'seen_bank', 'c25_inst'),
      T(["Loans are never free. Many borrowers had to accept our conditions."])),
    P('wto', 'Trade Official', 'c25_wto',
      S(["The World Trade Organization came much later, in 1995. Its job is to lower barriers to trade.",
         "Fewer tariffs, more goods crossing borders. Not everyone likes that, as you will see in Seattle."], ['c25_hall_met', '!seen_wto'],
        'The World Trade Organization was formed in 1995 to cut trade barriers. It later became a target of protest.', 'seen_wto', 'c25_inst'),
      T(["Open trade made some regions rich fast and left others behind."])),
    P('archivist', 'Archivist', 'c25_archivist',
      S(["My folders are all mixed up. IMF, World Bank, United Nations. Put each job in the right box."], ['c25_inst>=3', '!halls_played'], mod='game:halls'),
      T(["Thank you. Order in the archive, at least."], ['halls_played']),
      T(["Ask the delegate in the middle of the hall what we do here."])),
    P('sc', 'Security Council Aide', 'c25_sc',
      S(["The Security Council has five permanent members: the United States, Russia, China, Britain and France.",
         "Between 1945 and 2013 the UN sent forces into conflicts 68 times. But a big power can block action."], ['c25_hall_met', '!c25_sc_met'],
        'The UN Security Council has five permanent members with power to block action. From 1945 to 2013 the UN intervened in 68 conflicts.', 'c25_sc_met'),
      T(["Peacekeepers can calm a war. They cannot always stop one."])),
    P('rights', 'Rights Advocate', 'c25_rights',
      S(["In 1948 the UN issued the Universal Declaration of Human Rights. Freedom of religion, education, rights for minorities.",
         "In the 1990s some East Asian governments objected that these were Western values."], ['c25_hall_met', '!c25_rights_met'],
        "The UN's Universal Declaration of Human Rights of 1948 named rights for all, such as religion and education. Some East Asian countries objected in the 1990s.", 'c25_rights_met'),
      T(["A right on paper is a promise someone still has to keep."])),
    P('women', 'Conference Organizer', 'c25_women',
      S(["From 1965 the UN held world conferences on women. Delegates from every region compared notes.",
         "Global standards met local ones, and the arguments were fierce."], ['c25_hall_met', '!c25_women_met'],
        'From 1965 the UN held international conferences on the rights and conditions of women.', 'c25_women_met'),
      T(["We did not agree on everything. We did meet."])),
    P('child', 'Youth Delegate', 'c25_child',
      S(["The 1989 treaty on the rights of the child was signed by almost everyone.",
         "The United States alone did not sign. It saw the treaty as a meddling in national sovereignty."], ['c25_hall_met', '!c25_child_met'],
        'The 1989 UN convention on the rights of the child won almost every nation. The United States, citing national sovereignty, was the only one not to sign.', 'c25_child_met'),
      quiz(["Child labor fell, and more children went to school. Answer my question and this shiny pin is yours."],
           ['c25_child_met', '!c25_q2'], 'c25_q2', "Good answer. Keep the pin.", kind='cause'),
      T(["Rates of child marriage began to fall fast by the late 1900s."])),
    P('runner', 'Document Runner', 'c25_runner',
      *give('decl', "Copies of the declaration. Mind the desks. The press room is in the south-east.", 'c25_decl_job', 'c25_decl_done'),
      T(["Paper, paper, paper. The world runs on it."])),
])

# ==========================================================================
# 3. A container port, 1980s and 1990s: stacks, cranes, rail, a ship
# ==========================================================================

def port():
    m = Map(42, 28, ':')
    m.rect(0, 23, 42, 5, '~')
    m.rect(1, 21, 40, 2, 'v')
    m.rect(1, 12, 40, 1, 'r')
    m.rect(1, 13, 40, 3, '.')
    m.frame('fence', gaps=side(0, (13, 14)) + side(41, (13, 14)))
    m.exit('x', side(0, (13, 14))); m.exit('p', side(41, (13, 14)))
    for r in ((3, 3, 4, 2), (9, 3, 4, 2), (3, 7, 4, 2), (30, 3, 4, 2), (36, 3, 4, 2), (36, 7, 4, 2), (4, 17, 5, 2), (31, 17, 5, 2)):
        m.wall('container', *r)
    m.deco('c25_office', 21, 8, half=4, up=4)
    m.deco('c25_crane', 13, 20, half=2, up=2); m.deco('c25_crane', 27, 20, half=2, up=2)
    m.deco('c25_truck', 18, 17, half=1)
    m.deco('c25_lamp', 2, 11); m.deco('c25_lamp', 39, 11); m.deco('c25_lamp', 21, 19)
    m.flat('c25_oil', (8, 15), (33, 14), (25, 9))
    m.move('boat', 21, 25, 1); m.move('smoke', 21, 2)
    m.move('crowd', 2, 15, ['c25_loader', 12]); m.move('crowd', 39, 13, ['c25_autoworker', 29])
    # the container yard stands on a raised loading deck above the road
    m.lift(1, 1, 40, 11, 2)
    m.ledge(11, 1, 40, gaps=(6, 7, 20, 21, 22, 35, 36))
    m.deco('c25_drums', 8, 10); m.deco('c25_drums', 14, 6); m.deco('c25_drums', 28, 5)
    m.deco('c25_pallets', 24, 10); m.deco('c25_pallets', 16, 10); m.deco('c25_forklift', 35, 9)
    for x in (6, 16, 26, 35): m.deco('c25_bollard', x, 22)
    m.deco('c25_cones', 22, 16); m.deco('c25_cones', 10, 19)
    m.flat('c25_rope', (10, 21), (30, 21))
    m.who('exec', 21, 10); m.who('autoworker', 9, 14); m.who('boardmaker', 30, 10); m.who('callcenter', 34, 14)
    m.who('dispatcher', 14, 9); m.who('borderworker', 25, 17); m.who('loader', 7, 20)
    m.put(2, 2, '*'); m.put(39, 9, '*'); m.put(39, 20, '*')
    m.stations = []
    m.plates = [{'id': 'cab', 'at': [11, 10], 'mission': 'crane', 'role': 'cab', 'label': 'Run the crane'},
                {'id': 'hook', 'at': [36, 20], 'mission': 'crane', 'role': 'hook', 'label': 'Hook the load'}]
    return m


PORT = dict([
    P('exec', 'Company Executive', 'c25_exec',
      S(["Welcome to the age of multinational companies. We make things wherever it is cheapest and sell them everywhere.",
         "In the first half of the 1970s American investment abroad almost doubled. Go meet the people who make our goods."], ['!c25_port_met'],
        'International investment rose fast after World War II. US investment abroad almost doubled in the first half of the 1970s, and multinational corporations spread.', 'c25_port_met'),
      T(["You met the links in the chain. The dispatcher needs help routing containers."], ['c25_link>=3', '!chain_played'], True),
      S(["Every container to the right dock. By the 1980s our foreign work earned 25 to 40 percent of US company profits.",
         "Here, a bonus. It was in the petty cash box, glowing."], ['chain_played', '!c25_port_done'],
        'By the 1980s foreign operations earned 25 to 40 percent of all US corporate profits. Companies moved work wherever wages were lower.', 'c25_port_done', shard=1),
      T(["Talk to three workers first: the car maker, the circuit board maker and the phone operator."], ['c25_port_met', 'c25_link<3']),
      T(["Next stop is the street, where people are pushing back."])),
    P('autoworker', 'Car Worker', 'c25_autoworker',
      S(["In the 1980s Japanese carmakers built factories in the United States and Europe. Japan's investment abroad rose 15-fold in the 1970s.",
         "The new Volkswagen bug of the late 1990s? Built entirely in Mexico, sold all over the world."], ['c25_port_met', '!seen_autoworker'],
        "Japan's foreign investment rose 15-fold in the 1970s, and its carmakers built plants abroad in the 1980s. The updated VW bug was made entirely in Mexico.", 'seen_autoworker', 'c25_link'),
      T(["One American car can hold parts from Japan, Korea and Mexico."])),
    P('boardmaker', 'Circuit Board Maker', 'c25_boardmaker',
      S(["Computer boards for big firms are made by women in the West Indies and in Africa.",
         "The design comes from one country, the hands from another. That is the new division of labor."], ['c25_port_met', '!seen_boardmaker'],
        'Multinationals divided labor worldwide. Computer boards, for example, were made by women in the West Indies and Africa.', 'seen_boardmaker', 'c25_link'),
      T(["Small fingers, fine wires, long hours."])),
    P('callcenter', 'Phone Operator', 'c25_callcenter',
      S(["Hello, how can I help you? I answer calls for an American company, from India.",
         "Wages here are lower, and English is widely spoken. Even office work can be moved now."], ['c25_port_met', '!seen_callcenter'],
        'Even clerical jobs were outsourced. Telephone services for many American companies moved to India, where wages were lower and English was widely spoken.', 'seen_callcenter', 'c25_link'),
      T(["Night shift here is daytime for the caller."])),
    P('dispatcher', 'Dock Dispatcher', 'c25_dispatcher',
      S(["Containers are coming fast. Flip the switches and send each one to the right dock."], ['c25_link>=3', '!chain_played'], mod='game:chain'),
      T(["Firms chase cheap wages. Jobs left Mexico for China and Vietnam."], ['chain_played']),
      T(["Too busy. See the executive in the office first."])),
    P('borderworker', 'Factory Worker from Mexico', 'c25_borderworker',
      S(["I work in an American factory in northern Mexico. We make goods to sell back in the United States.",
         "Our wages are barely a tenth of a US worker's. The plant leaks chemicals. Still, it pays better than many Mexican firms."], ['c25_port_met', '!c25_border_met'],
        'American factories in northern Mexico paid barely 10 percent of US wages and often leaked chemical waste, yet often paid better than Mexican firms.', 'c25_border_met'),
      quiz(["Many of us are women, and we found the foreign bosses better behaved. Test me on the new economy words."],
           ['c25_border_met', '!c25_q3'], 'c25_q3', "Right. Here, from my lunch tin."),
      T(["Will our skills lead to better jobs? Nobody knows yet."])),
    P('loader', 'Crane Loader', 'c25_loader',
      T(["This crane takes two. One runs it from the cab up north, one hooks the load down at the far dock.",
         "With a friend, stand on both pads at once. Alone, start the cab, then dash to the hook before it stalls."], ['!c25_coop_crane'], True),
      T(["Engines from Japan, parts from Korea and Mexico. One car, many countries."], ['c25_coop_crane'])),
])

# ==========================================================================
# 4. Seattle, December 1999: wet streets, a burger bar, a church, a march
# ==========================================================================

def seattle():
    m = Map(42, 28, '.')
    m.rect(1, 1, 40, 5, ',')
    m.rect(1, 20, 40, 3, ',')
    m.rect(15, 6, 2, 14, '_'); m.rect(26, 6, 2, 14, '_')
    m.frame('brick', gaps=side(0, (13, 14)) + side(41, (13, 14)))
    m.exit('x', side(0, (13, 14))); m.exit('p', side(41, (13, 14)))
    m.deco('c25_burger', 8, 4, half=4, up=3)
    m.deco('c25_block', 33, 4, half=4, up=3)
    m.deco('c25_shop', 21, 4, half=3, up=2)
    m.deco('c25_shop2', 8, 25, half=3, up=2); m.deco('c25_shop', 33, 25, half=3, up=2)
    for x, y in ((3, 19), (38, 19), (14, 19), (29, 19), (14, 7), (29, 7)): m.deco('c25_lamp', x, y)
    m.wall('barrier', 19, 9, 4, 1); m.wall('barrier', 19, 17, 4, 1)
    m.wall('kerb', 1, 6, 12, 1); m.wall('kerb', 29, 6, 12, 1)
    m.flat('c25_puddle', (5, 12), (22, 13), (36, 15), (10, 21), (31, 11))
    m.flat('c25_sign', (12, 15), (25, 11), (34, 16))
    m.move('crowd', 3, 11, ['c25_turtle', 13]); m.move('crowd', 38, 12, ['c25_steel', 29]); m.move('crowd', 3, 16, ['c25_steel', 12])
    m.move('crowd', 38, 17, ['c25_turtle', 30])
    for x, y in ((14, 3), (27, 3), (3, 21), (24, 22), (38, 22)): m.deco('c25_car', x, y, dx=8)
    m.deco('c25_hydrant', 31, 18); m.deco('c25_hydrant', 10, 18)
    m.deco('c25_bin', 2, 12); m.deco('c25_bin', 40, 10); m.deco('c25_newsbox', 13, 9); m.deco('c25_newsbox', 30, 16)
    m.deco('c25_shelter', 21, 19, half=1)
    m.who('volunteer', 21, 12); m.who('tokyo', 4, 7); m.who('hk', 11, 7); m.who('cook', 18, 7)
    m.who('writer', 24, 7); m.who('turtle', 9, 14); m.who('bove', 6, 18); m.who('steel', 33, 13)
    m.who('migrant', 30, 21); m.who('reporter', 12, 21); m.who('marshal', 21, 15)
    m.put(2, 8, '*'); m.put(39, 8, '*'); m.put(21, 26, '*')
    m.stations = []
    m.plates = [{'id': 'left', 'at': [15, 12], 'mission': 'banner', 'role': 'left', 'label': 'Hold the left pole'},
                {'id': 'right', 'at': [27, 12], 'mission': 'banner', 'role': 'right', 'label': 'Hold the right pole'}]
    return m


SEATTLE = dict([
    P('volunteer', 'March Volunteer', 'c25_volunteer',
      S(["Seattle, December 1999. The World Trade Organization meets here, and thousands have come to protest.",
         "To get why, first see how one burger chain went global. Talk to the people by the burger bar."], ['!c25_sea_met'],
        'In December 1999 a World Trade Organization meeting in Seattle drew huge protests against globalization.', 'c25_sea_met'),
      T(["You see how far it spread. The writer by the shops is building a timeline."], ['c25_mix>=3', '!order_played'], True),
      T(["Now meet the marchers: the sea turtle, the French farmer and the steelworker."], ['order_played', 'c25_march<3'], True),
      S(["Environmentalists and unions, side by side. People called it the battle for Seattle.",
         "Take this. Someone dropped it in the march."], ['c25_march>=3', '!c25_sea_done'],
        'In Seattle environmental groups and labor unions marched together against the WTO, chanting that the people would never be divided.', 'c25_sea_done', shard=1),
      T(["Talk to three people by the burger bar first."], ['c25_sea_met', 'c25_mix<3']),
      T(["East lie the new factory giants."])),
    P('tokyo', 'Tokyo Visitor', 'c25_tokyo',
      S(["The burger chain began in Illinois in 1955. It reached Tokyo's Ginza district in 1971.",
         "In Japan they call it makadonaldo. Some thought it was a Japanese company!"], ['c25_sea_met', '!seen_tokyo'],
        "McDonald's began in Illinois in 1955 and opened in Tokyo's Ginza in 1971. In Japan it was called makadonaldo.", 'seen_tokyo', 'c25_mix'),
      T(["Fast food, eaten with chopsticks sometimes."])),
    P('hk', 'Hong Kong Student', 'c25_hk',
      S(["In Hong Kong a fast-food outlet is a place to see and be seen. Young people hang out for hours.",
         "The food is not always the point. It is the feeling of being part of the modern world."], ['c25_sea_met', '!seen_hk'],
        "In Hong Kong, McDonald's became a place for young people to see and be seen, a symbol of modern life.", 'seen_hk', 'c25_mix'),
      T(["Each place made the chain a bit its own."])),
    P('cook', 'Fry Cook', 'c25_cook',
      S(["In India we added vegetarian items to the menu. Menus everywhere mixed local tastes in.",
         "By 1998 the chain was in 109 countries. In the 1990s it had a quarter of all restaurant dining in France."], ['c25_sea_met', '!seen_cook'],
        "McDonald's spread to 109 countries by 1998 and adapted menus, with vegetarian items in India. It drew 26 percent of French restaurant dining in the 1990s.", 'seen_cook', 'c25_mix'),
      T(["Order up! One burger, made to local taste."])),
    P('writer', 'History Writer', 'c25_writer',
      S(["I am mapping how things spread. Put the events in the right order for me."], ['c25_mix>=3', '!order_played'], mod='game:order'),
      T(["From one stand in Illinois to the whole world."], ['order_played']),
      T(["Ask the volunteer in the middle of the street first."])),
    P('turtle', 'Sea Turtle Marcher', 'c25_turtle',
      S(["Over 500 of us dressed as sea turtles. Why? A WTO panel ruled against a US law.",
         "The law made shrimp boats use turtle-safe nets. The WTO called it an unfair trade barrier."], ['order_played', '!seen_turtle'],
        "Marchers dressed as sea turtles. A WTO tribunal had ruled that a US law requiring turtle excluder devices on shrimp nets was an unfair trade barrier.", 'seen_turtle', 'c25_march'),
      T(["Trade rules versus nature rules. We know which side we are on."])),
    P('bove', 'José Bové', 'c25_bove',
      S(["I am a sheep farmer from Millau, in southern France. I led a raid on a McDonald's being built in Larzac.",
         "The US had put a heavy tariff on our Roquefort cheese. Here, have a piece."], ['order_played', '!seen_bove'],
        "José Bové, a French sheep farmer, raided a McDonald's under construction in Larzac to protest a heavy US tariff on Roquefort cheese.", 'seen_bove', 'c25_march'),
      T(["I do not want mercy. I want justice."])),
    P('steel', 'Steelworker', 'c25_steel',
      S(["Steelworkers and longshoremen joined the march too. A union man led it beside an environmentalist.",
         "A longshoreman from Tacoma carried a sign: Teamsters and Turtles Together at Last!"], ['order_played', '!seen_steel'],
        'Steelworkers and longshoremen joined environmentalists in Seattle. One sign read Teamsters and Turtles Together at Last!', 'seen_steel', 'c25_march'),
      T(["The people will never be divided!"])),
    P('migrant', 'Guest Worker', 'c25_migrant',
      S(["In the 1950s and 1960s Western Europe brought in guest workers from Turkey and North Africa. My father was one.",
         "Now many of us travel back and forth. Home is in two places."], ['c25_sea_met', '!c25_mig_met'],
        'Western Europe used guest workers from Turkey and North Africa from the 1950s. By 2000 a quarter of Americans came from homes where English was not the first language.', 'c25_mig_met'),
      T(["Japan, whose people barely grew in number, brought workers from the Philippines and Southeast Asia."])),
    P('reporter', 'Street Reporter', 'c25_reporter',
      S(["Global culture runs every way, not just from America. Kids here are crazy for Pokémon from Japan.",
         "Japanese music and anime found fans in South Korea and the US. Jeans are everywhere."], ['c25_sea_met', '!c25_rep_met'],
        'Culture spread from many sources. Japanese Pokémon games swept American children in the 1990s, and anime gained fans in South Korea and the United States.', 'c25_rep_met'),
      quiz(["Quick, for my story. Which came first?"], ['c25_rep_met', '!c25_q4'], 'c25_q4', "Nice. You can keep my lucky press pass.", kind='timeline'),
      T(["World Cup soccer and the Olympics drew the whole planet."])),
    P('marshal', 'March Marshal', 'c25_marshal',
      T(["This banner needs two pole holders, one on each side of the street.",
         "With a friend, stand on both pads together. Alone, grab the left pole, then run to the right before it slips."], ['!c25_coop_banner'], True),
      T(["Teamsters and Turtles Together at Last! What a sight."], ['c25_coop_banner'])),
])

# ==========================================================================
# 5. The rising giants, 1978 to 2010: cranes over concrete, smog, rail
# ==========================================================================

def rising():
    m = Map(42, 28, ',')
    m.rect(1, 12, 40, 3, '_')
    m.rect(1, 25, 40, 1, 'r')
    m.rect(1, 17, 12, 6, ':')
    m.frame('fence', gaps=side(0, (12, 13)) + side(41, (12, 13)))
    m.exit('x', side(0, (12, 13))); m.exit('p', side(41, (12, 13)))
    m.deco('c25_factory', 9, 9, half=5, up=4)
    m.deco('c25_tower', 30, 9, half=3, up=5)
    m.deco('c25_site', 33, 20, half=3, up=2)
    m.deco('c25_mixtruck', 24, 21, half=1)
    m.deco('c25_stack', 19, 6); m.deco('c25_stack', 21, 6)
    m.wall('scaffold', 37, 3, 3, 3)
    m.wall('kerb', 15, 17, 5, 1); m.wall('kerb', 15, 22, 5, 1)
    m.flat('c25_oil', (17, 13), (28, 14), (6, 13))
    m.flat('c25_bricks', (26, 17), (38, 15), (22, 24))
    for x in (5, 13, 22, 30, 37): m.move('smoke', x, 3)
    m.move('crowd', 2, 14, ['c25_cyclist', 16]); m.move('crowd', 39, 12, ['c25_mixer', 27])
    # the factory compound sits on a raised concrete deck; the brick yard is
    # stacked high on a platform
    m.lift(1, 1, 40, 11, 2); m.lift(1, 17, 12, 6, 2)
    m.ledge(11, 1, 40, gaps=(6, 7, 17, 18, 33, 34))
    m.ledge(22, 1, 12, gaps=(4, 5, 9))
    m.deco('c25_barrow', 13, 16); m.deco('c25_pipes', 25, 16, dx=8); m.deco('c25_pipes', 9, 24, dx=8)
    m.deco('c25_cementbags', 29, 22); m.deco('c25_cementbags', 20, 23)
    m.deco('c25_bikes', 38, 17, dx=8); m.deco('c25_scooter', 23, 16); m.deco('c25_drums', 36, 10)
    m.deco('c25_cones', 13, 15); m.deco('c25_cones', 33, 15)
    m.who('foreman', 21, 13); m.who('mixer', 6, 20); m.who('toymaker', 15, 10); m.who('smog', 25, 10)
    m.who('phones', 36, 15); m.who('trader', 18, 20); m.who('brazil', 11, 23); m.who('india', 3, 15)
    m.who('banker', 39, 22)
    m.put(2, 2, '*'); m.put(39, 2, '*'); m.put(2, 23, '*')
    m.stations = [{'at': [33, 21], 'name': 'the building site', 'id': 'site'}]
    m.plates = []
    return m


RISING = dict([
    P('foreman', 'Chinese Foreman', 'c25_foreman',
      S(["China, after 1978. Mao is gone, and the country is opening up. Exports first, foreign advice welcome.",
         "By the 1990s our output grows 10 percent a year. Listen to people here, they will tell you the cost."], ['!c25_rise_met'],
        'After Mao died, China changed course in 1978. It promoted exports, sought foreign advice and allowed private business. By the 1990s output grew 10 percent a year.', 'c25_rise_met'),
      T(["You have heard them. The trader by the park wants help sorting goods by country."], ['c25_rise>=3', '!lanes_played'], True),
      S(["Now we build. Fetch three loads of cement from the mixer by the park."], ['lanes_played', '!c25_cement_job'], flag='c25_cement_job'),
      S(["In 2003 China used half the world's concrete. Factories, homes, roads, railways.",
         "Here. It was in the cement sack, glowing like a coal."], ['c25_cement_done', '!c25_rise_done'],
        "In 2003 China used half the world's concrete for factories, housing and infrastructure. By 2010 it passed Japan as the world's second-largest economy.", 'c25_rise_done', shard=1),
      T(["Hear three first: the toy maker, the phone seller and the woman in the mask."], ['c25_rise_met', 'c25_rise<3']),
      T(["Three loads from the mixer to the building site."], ['c25_cement_job', '!c25_cement_done']),
      T(["The last stop looks at the whole planet."])),
    P('toymaker', 'Toy Factory Worker', 'c25_toymaker',
      S(["We make cheap toys for export. By the 1990s China made almost half the toys sold in the US.",
         "Many of us came from villages. We still send money home."], ['c25_rise_met', '!seen_toymaker'],
        'China filled almost half the US toy market by the 1990s. Hundreds of thousands of rural workers took factory jobs without cutting village ties.', 'seen_toymaker', 'c25_rise'),
      T(["Cheap labor built this. We are the labor."])),
    P('phones', 'Phone Seller', 'c25_phones',
      S(["Toys were the start. Now we build high-tech goods like cell phones too.",
         "Rich business owners buy TV sets and tape recorders. Even villagers ride new bicycles."], ['c25_rise_met', '!seen_phones'],
        'China moved into high technology such as cell phones. New entrepreneurs bought TVs and tape recorders, and many villagers got bicycles.', 'seen_phones', 'c25_rise'),
      T(["New phone? Made right here."])),
    P('smog', 'Woman in a Mask', 'c25_smog',
      S(["The air here is thick. People call the industrial gases the Yellow Dragon. The rivers are polluted too.",
         "By 2000 China was second in the world for emissions that cause global warming. Coal burns everywhere."], ['c25_rise_met', '!seen_smog'],
        'Chinese cities were choked by industrial gases called the Yellow Dragon. By 2000 China ranked second in global warming emissions and was the top coal miner.', 'seen_smog', 'c25_rise'),
      T(["Growth first, clean air later. That is the plan, they say."])),
    P('trader', 'Export Trader', 'c25_trader',
      S(["Goods from three rising giants are piling up. Send each one down the lane of its country."], ['c25_rise>=3', '!lanes_played'], mod='game:lanes'),
      T(["China, India and Brazil. The world economy is rebalancing."], ['lanes_played']),
      T(["Talk to the foreman on the road first."])),
    P('mixer', 'Cement Mixer', 'c25_mixer',
      *give('cement', "Three loads, heavy ones. The building site is on the east side.", 'c25_cement_job', 'c25_cement_done'),
      T(["Mix, pour, set. Again and again."])),
    P('brazil', 'Brazilian Engineer', 'c25_brazil',
      S(["Brazil's navy backed computer research from 1959. By 1971 we designed our own computer.",
         "By 1990, 22 percent of Brazilians owned cars, 56 percent TVs and 63 percent fridges."], ['c25_rise_met', '!c25_braz_met'],
        'Brazil built a computer industry with navy-backed research from 1959 and its own model by 1971. Its growth topped 6 percent a year in the 1960s and 1970s.', 'c25_braz_met'),
      T(["We still imported microchips from Japan. Nobody builds alone."])),
    P('india', 'Indian Programmer', 'c25_india',
      S(["India opened its economy after 1992. Now we export software to the industrial world and Southeast Asia.",
         "Our middle class is 80 million strong or more."], ['c25_rise_met', '!c25_ind_met'],
        'India liberalized its economy after 1992, exported software and phone services, and built a middle class of 80 million or more.', 'c25_ind_met'),
      quiz(["English and high-tech skills, that is our edge. Try my question."], ['c25_ind_met', '!c25_q5'], 'c25_q5', "Correct. Compiled and shipped.", kind='region'),
      T(["Sales calls for the whole English-speaking world come through here."])),
    P('banker', 'Tokyo Banker', 'c25_banker',
      S(["Japan grew fast for decades, then from the 1990s only slowly.",
         "A world recession began in 2008. The old industrial leaders kept an edge in high tech, banking and design."], ['c25_rise_met', '!c25_bank_met'],
        "Japan's growth slowed from the 1990s. A global recession began in 2008. Older industrial nations kept strength in high technology, banking and design.", 'c25_bank_met'),
      T(["After 2008 the rich nations' club grew into a Group of 20."])),
])

# ==========================================================================
# 6. Under One Sky, 1972 to 2012: a summit dome, a clinic, a city of towers
# ==========================================================================

def sky():
    m = Map(42, 28, ',')
    m.rect(1, 12, 40, 3, '.')
    m.rect(1, 19, 18, 8, ':')
    m.rect(28, 21, 13, 6, '~')
    m.frame('glass', gaps=side(0, (12, 13)))
    m.exit('x', side(0, (12, 13)))
    m.deco('c25_dome', 21, 9, half=5, up=4)
    m.deco('c25_tent', 7, 8, half=3, up=2)
    m.deco('c25_towers', 35, 9, half=4, up=5)
    m.deco('c25_cart', 13, 17)
    m.deco('c25_reactor', 9, 24, half=3, up=2)
    for x, y in ((3, 19), (16, 21), (24, 18), (26, 25)): m.deco('c25_tree', x, y)
    m.wall('kerb', 20, 17, 6, 1)
    m.flat('c25_oil', (31, 20), (36, 19))
    m.move('smoke', 9, 19); m.move('flag', 18, 4); m.move('flag', 24, 4)
    m.move('crowd', 2, 14, ['c25_nurse', 14]); m.move('crowd', 39, 13, ['c25_dubai', 28])
    # the summit plaza is raised above the path; the park lies a step down
    m.lift(1, 1, 40, 11, 2); m.lift(1, 19, 18, 8, 0)
    m.ledge(11, 1, 40, gaps=(8, 9, 20, 21, 22, 33, 34))
    m.ledge(18, 1, 18, gaps=(5, 6, 14))
    m.deco('c25_bench', 28, 10); m.deco('c25_bench', 3, 10); m.deco('c25_bikes', 13, 10, dx=8)
    m.deco('c25_planter', 29, 17); m.deco('c25_planter', 38, 18); m.deco('c25_recycle', 18, 16)
    m.deco('c25_solar', 6, 26); m.deco('c25_solar', 15, 26)
    m.deco('c25_bench', 22, 24); m.deco('c25_bench', 31, 18); m.deco('c25_planter', 20, 21); m.deco('c25_planter', 25, 16)
    m.deco('c25_bikes', 22, 26, dx=8); m.deco('c25_recycle', 40, 16)
    m.who('delegate72', 21, 13); m.who('who', 4, 10); m.who('nurse', 10, 10); m.who('amnesty', 15, 6)
    m.who('scientist', 27, 10); m.who('peddler', 14, 17); m.who('chernobyl', 13, 24); m.who('dubai', 33, 12)
    m.who('demographer', 4, 16); m.who('kyoto', 24, 21)
    m.put(2, 2, '*'); m.put(39, 2, '*'); m.put(2, 25, '*')
    m.put(36, 16, 'G')
    m.stations = []
    m.plates = []
    return m


SKY = dict([
    P('delegate72', 'Summit Delegate', 'c25_delegate72',
      S(["Some problems cross every border. A first world conference on the environment met in Sweden in 1972.",
         "Disease, rights and pollution ignore maps. Meet the health officer, the nurse and the rights worker."], ['!c25_sky_met'],
        'A major international environmental conference met in Sweden in 1972. Global problems like disease and pollution called for cooperation across borders.', 'c25_sky_met'),
      T(["Now the scientist under the dome wants help with the big pipes."], ['c25_health>=3', '!valves_played'], True),
      S(["Some valves shut, some still open. Ozone came back. Greenhouse gases are still the hard one.",
         "This one fell from the sky. I think it is yours."], ['valves_played', '!c25_sky_done'],
        'After the 1987 Montreal Protocol phased out ozone-harming chemicals, the ozone layer was gradually restored. Limits on greenhouse gases proved much harder.', 'c25_sky_done', shard=1),
      T(["Hear the health officer, the nurse and the rights worker first."], ['c25_sky_met', 'c25_health<3']),
      T(["The rift is opening by the towers. Gather your shards."])),
    P('who', 'WHO Officer', 'c25_who',
      S(["The World Health Organization tracks new diseases like AIDS and Ebola.",
         "In 2003 SARS broke out in East Asia and Canada. Quick quarantines stopped a global outbreak."], ['c25_sky_met', '!seen_who'],
        'The World Health Organization helped limit new diseases such as AIDS and Ebola. A threatened SARS outbreak in 2003 met prompt international quarantines.', 'seen_who', 'c25_health'),
      T(["A germ can cross the world in one plane ride now."])),
    P('nurse', 'Clinic Nurse', 'c25_nurse',
      S(["People live longer almost everywhere now. The big killers shift from infections to cancer and heart disease.",
         "AIDS is worst in parts of Africa. Elsewhere, prevention has slowed it."], ['c25_sky_met', '!seen_nurse'],
        'Health shifted from contagious disease toward degenerative ones like cancer and heart disease. AIDS stayed most acute in parts of Africa.', 'seen_nurse', 'c25_health'),
      T(["Japan's population is even shrinking. Who will care for the old?"])),
    P('amnesty', 'Rights Worker', 'c25_amnesty',
      S(["Amnesty International began in London in 1961. In the 1970s groups like ours multiplied.",
         "By the 1990s online petitions against torture and labor abuse were common. Some even worked."], ['c25_sky_met', '!seen_amnesty'],
        'International nongovernmental organizations grew fast. Amnesty International began in London in 1961, and humanitarian groups multiplied in the 1970s.', 'seen_amnesty', 'c25_health'),
      T(["By the 1990s rape was recognized as a war crime. That took a long fight."])),
    P('scientist', 'Atmosphere Scientist', 'c25_scientist',
      S(["These pipes feed the world's air. Shut the ones each treaty or rule targeted."], ['c25_health>=3', '!valves_played'], mod='game:valves'),
      T(["One sky. Every smokestack shares it."], ['valves_played']),
      T(["See the delegate first."])),
    P('peddler', 'Oxygen Peddler', 'c25_peddler',
      S(["Mexico City, the 1980s. The air is so bad I sell oxygen on the street!",
         "By 2012 vehicle controls had made the air measurably better here."], ['c25_sky_met', '!c25_ox_met'],
        'In 1980s Mexico City pollution was so bad that peddlers sold oxygen on the streets. By 2012 vehicle controls had measurably improved the air.', 'c25_ox_met'),
      T(["Taller smokestacks in Europe and the US just blew smoke onto Scandinavia and Canada."])),
    P('chernobyl', 'Plant Survivor', 'c25_chernobyl',
      S(["April 1986, Chernobyl in the Soviet Union. A reactor exploded and radiation drifted across borders.",
         "The land around the plant is still a contaminated wasteland."], ['c25_sky_met', '!c25_cher_met'],
        'In April 1986 a reactor at Chernobyl in the Soviet Union exploded, spreading radiation abroad. In Bhopal, India, explosions at an American chemical company killed hundreds.', 'c25_cher_met'),
      T(["Oil spills fouled Alaska, Malaysia and Spain for decades too."])),
    P('dubai', 'Construction Worker', 'c25_dubai',
      S(["I build towers in Dubai. Most of us come from Pakistan, Palestine and the Philippines.",
         "The pay is low and few of us can become citizens. Still, it is better than at home."], ['c25_sky_met', '!c25_dub_met'],
        'Dubai became a world commercial center. Most of its builders were immigrants from Pakistan, Palestine and the Philippines, often low-paid and rarely citizens.', 'c25_dub_met'),
      T(["Two faces of globalization: the shiny tower, and the hands that built it."])),
    P('demographer', 'Population Expert', 'c25_demographer',
      S(["Birth rates are falling in more and more places. Italy, Greece and Japan almost stopped growing.",
         "Many older nations now face a big elderly population and fewer workers."], ['c25_sky_met', '!c25_dem_met'],
        'Population growth slowed in many regions. Italy, Greece and Japan almost stopped growing, raising questions about caring for many elderly people.', 'c25_dem_met'),
      T(["Fewer babies, longer lives. A new kind of world."])),
    P('kyoto', 'Climate Negotiator', 'c25_kyoto',
      S(["At Kyoto, in Japan, nations set limits on greenhouse gas emissions to slow global warming.",
         "The United States opposed the limits from 2001 to 2009."], ['c25_sky_met', '!c25_kyo_met'],
        'A conference in Kyoto, Japan, set limits on greenhouse gas emissions to curb global warming. The United States opposed them from 2001 to 2009.', 'c25_kyo_met'),
      quiz(["One last question before the rift. What caused what?"], ['c25_kyo_met', '!c25_q6'], 'c25_q6', "Exactly. Take this one too.", kind='cause'),
      T(["Some deals work. Others take a long time."])),
])



def area(m, people, **a):
    c25 = {'walls': m.walls, 'decor': m.decor, 'moving': m.moving, 'stations': m.stations, 'people': [], 'plates': m.plates, 'levels': m.levels, 'steps': m.steps}
    if set(m.at) != set(people): raise SystemExit(f'{a["name"]}: people do not match places')
    for key, d in people.items():
        c25['people'].append(dict(d, id=key, at=list(m.at[key])))
    a['map'] = m.rows()
    a['c25'] = c25
    a['clouds'] = False
    return a


def EX(to, at, travel, cond=None, locked=None):
    e = {'to': to, 'at': at, 'travel': travel}
    if cond: e.update({'if': [cond], 'locked': locked})
    return e


AREAS = {
    'kerala': area(kerala(), KERALA, name='Kerala, India, around 2000', sub='The world comes home',
        scrolls=["Globalization means more and faster links of trade, travel, ideas and culture across the whole world.",
                 "Globalization sped up after World War II and kept speeding up into the 2000s.",
                 "For decades it seemed to widen the gap between rich and poor regions. Then several big countries began to grow fast."],
        exits={'p': EX('halls', 'x', "Back to where the new world order began...\n\nThe Halls of the World, 1944 to 1995.", 'c25_ker_done', 'The man back from the Gulf still needs you.')}),
    'halls': area(halls(), HALLS, name='Halls of the World, 1944 to 1995', sub='Rules for one world',
        scrolls=["The world bodies aimed to stop a repeat of the trade breakdowns of the 1930s.",
                 "The communist bloc did not join the new money bodies at first. China opened up in 1978 and the Soviet Union in 1985.",
                 "Rape was recognized as an international war crime by the 1990s, a major step for human rights."],
        exits={'x': EX('kerala', 'p', 'Back to southern India...\n\nKerala.'),
               'p': EX('port', 'x', "Out to the docks...\n\nA container port, 1980s and 1990s.", 'c25_hall_done', 'The delegate still needs your help.')}),
    'port': area(port(), PORT, name='A Container Port, 1980s', sub='Made everywhere, sold everywhere', ambient='smoke',
        scrolls=["Stock exchanges now held shares in Chinese utilities and Brazilian steel as well as Western firms.",
                 "German cars, French tires and Dutch oil all had big operations in the United States.",
                 "Some regions, like parts of Africa, saw unemployment of 30 percent while capital rushed elsewhere."],
        exits={'x': EX('halls', 'p', 'Back to the halls...\n\nThe Halls of the World.'),
               'p': EX('seattle', 'x', "Across the Pacific...\n\nSeattle, December 1999.", 'c25_port_done', 'The executive is not done with you.')}),
    'seattle': area(seattle(), SEATTLE, name='Seattle, December 1999', sub='The battle for Seattle', ambient='rain',
        scrolls=["Global culture spread: American Christmas trappings reached Istanbul, and northern Mexico took up Halloween.",
                 "Basketball leagues grew in most of Europe, Latin America and Asia by the early 2000s.",
                 "Some movements, like the Taliban in Afghanistan, rejected global culture completely."],
        exits={'x': EX('port', 'p', 'Back to the docks...\n\nThe container port.'),
               'p': EX('rising', 'x', "West to the new workshops of the world...\n\nThe rising giants, 1978 to 2010.", 'c25_sea_done', 'The march is not over yet.')}),
    'rising': area(rising(), RISING, name='The Rising Giants', sub='China, India and Brazil, 1978 to 2010', ambient='smoke',
        scrolls=["Mexico, Turkey and Brazil became important industrial exporters by the 1980s.",
                 "Many Chinese factory workers moved from villages to cities but kept their village ties.",
                 "Some observers wondered if a vast East Asian industrial zone was forming, following Japan's lead."],
        exits={'x': EX('seattle', 'p', 'Back to Seattle...\n\nThe march.'),
               'p': EX('sky', 'x', "Up to the problems that cross every border...\n\nUnder One Sky.", 'c25_rise_done', 'The foreman still needs you.')}),
    'sky': area(sky(), SKY, name='Under One Sky', sub='Health and environment, 1972 to 2012',
        scrolls=["Fridge and air-conditioner chemicals were damaging the ozone layer by the 1970s.",
                 "Several regional deals, such as between the United States and Canada, tackled cross-border smoke in the late 1980s.",
                 "China and South Korea began to hope for a few more births, as their people aged."],
        exits={'x': EX('rising', 'p', 'Back to the factories...\n\nThe rising giants.')}),
}


def quest(qid, title, start, *steps):
    q = {'id': qid, 'title': title, 'steps': [{'text': t, 'done': d} for d, t in steps]}
    if start: q['start'] = start
    return q


QUESTS = [
    quest('ker', 'The World Comes Home', None, ('c25_ker_met', 'Meet the Gulf worker'), ('c25_voices>=3', 'Hear 3 voices of Kerala'),
          ('relay_played', 'Help the satellite engineer'), ('c25_tv_job', 'Return to the Gulf worker'),
          ('c25_tv_done', 'Carry 3 TV sets to the shop'), ('c25_ker_done', 'Report to the Gulf worker')),
    quest('halls', 'Rules for One World', 'c25_ker_done', ('c25_hall_met', 'Meet the UN delegate'), ('c25_inst>=3', 'Hear the 3 money bodies'),
          ('halls_played', "Sort the archivist's folders"), ('c25_decl_job', 'Return to the delegate'),
          ('c25_decl_done', 'Carry 3 copies to the press'), ('c25_hall_done', 'Report to the delegate')),
    quest('port', 'The Global Factory', 'c25_hall_done', ('c25_port_met', 'Meet the executive'), ('c25_link>=3', 'Meet 3 links in the chain'),
          ('chain_played', 'Route the containers'), ('c25_port_done', 'Report to the executive')),
    quest('sea', 'The Battle for Seattle', 'c25_port_done', ('c25_sea_met', 'Meet the march volunteer'), ('c25_mix>=3', 'See how the burger spread'),
          ('order_played', "Help the history writer"), ('c25_march>=3', 'Meet 3 marchers'), ('c25_sea_done', 'Return to the volunteer')),
    quest('rise', 'The Rising Giants', 'c25_sea_done', ('c25_rise_met', 'Meet the Chinese foreman'), ('c25_rise>=3', 'Hear 3 factory voices'),
          ('lanes_played', 'Sort exports with the trader'), ('c25_cement_job', 'Return to the foreman'),
          ('c25_cement_done', 'Carry 3 loads of cement'), ('c25_rise_done', 'Report to the foreman')),
    quest('sky', 'Under One Sky', 'c25_rise_done', ('c25_sky_met', 'Meet the summit delegate'), ('c25_health>=3', 'Hear 3 who work worldwide'),
          ('valves_played', 'Shut the right valves'), ('c25_sky_done', 'Return to the delegate')),
    quest('coop_dish', 'Two to Tune (co-op)', 'c25_ker_met', ('c25_coop_dish', 'Turn and tune the big dish')),
    quest('coop_crane', 'One Car, Many Lands (co-op)', 'c25_port_met', ('c25_coop_crane', 'Run the crane and hook 3 loads')),
    quest('coop_banner', 'Together at Last (co-op)', 'c25_sea_met', ('c25_coop_banner', 'Raise the march banner')),
    quest('rift', 'Out of the Rift', 'c25_ker_met', ('shards>=18', 'Collect 18 time shards'), ('never', 'Enter the rift by the towers')),
]

VOCAB = [
    ('Globalization', 'Fast-growing links of trade, travel and culture across the world'),
    ('United Nations', 'World body formed in 1945 to keep the peace, based in New York'),
    ('Security Council', 'UN body whose five permanent members can block action'),
    ('Bretton Woods', 'US conference of 1944 that created the IMF'),
    ('IMF', 'Fund that steadies currencies and lends for short-term trouble'),
    ('World Bank', 'Lender for development, first for postwar rebuilding'),
    ('WTO', 'Trade body formed in 1995 to lower trade barriers'),
    ('Multinational company', 'Firm that works across borders and divides labor worldwide'),
    ('Human rights declaration', 'UN statement of 1948 naming rights for all people'),
    ('Channel V', 'Indian version of MTV that played music from many lands'),
    ('Chetu', 'Kerala slang for cool, used for jeans, cars and motorbikes'),
    ('Jet lag', 'Tiredness from fast flights across time zones, named in 1966'),
    ('Sputnik 1', 'Soviet satellite launched in 1957'),
    ('Intelsat', 'Body that ran the system of communications satellites'),
    ('World Wide Web', 'System that made the Internet a world network from about 1990'),
    ('Guest workers', 'Migrants from Turkey and North Africa who worked in Western Europe'),
    ('José Bové', 'French sheep farmer who raided a McDonald\'s under construction'),
    ('Sea turtle costumes', 'Symbol of protest against WTO rulings on environmental laws'),
    ('Amnesty International', 'London-based human rights group founded in 1961'),
    ('INGOs', 'International nongovernmental groups for rights, labor and environment'),
    ('WHO', 'World Health Organization, which helps limit new diseases'),
    ('SARS', 'Disease that broke out in East Asia and Canada in 2003'),
    ('Group of 20', 'Wider club of big economies that formed after 2008'),
    ('NAFTA', 'Free trade agreement of Canada, Mexico and the United States'),
    ('European Union', 'Regional bloc that made a free trade zone across much of Europe'),
    ('Yellow Dragon', 'Name for the industrial gases that choked Chinese cities'),
    ('Montreal Protocol', 'Agreement of 1987 to phase out ozone-harming chemicals'),
    ('Kyoto', 'Japanese city where nations set limits on greenhouse gases'),
    ('Chernobyl', 'Soviet nuclear plant where a reactor exploded in 1986'),
    ('AIDS', 'Disease of the 1980s on, worst in parts of Africa'),
]

TIMELINE = [('Bretton Woods conference', 1944), ('United Nations formed', 1945), ('Human rights declaration', 1948),
    ('McDonald\'s opens in Illinois', 1955), ('Sputnik 1 launched', 1957), ('Amnesty International begins', 1961),
    ('McDonald\'s reaches Tokyo', 1971), ('Environment conference in Sweden', 1972), ('China opens its economy', 1978),
    ('Chernobyl explosion', 1986), ('Montreal Protocol', 1987), ('Rights of the child treaty', 1989),
    ('World Trade Organization formed', 1995), ('Seattle WTO protests', 1999), ('SARS outbreak', 2003), ('Group of 20 meets', 2008)]

REGIONS = [('Channel V', 'India'), ('Kerala', 'India'), ('Telephone services', 'India'), ('Software exports', 'India'),
    ('Yellow Dragon', 'China'), ('Half the US toy market', 'China'), ('Half the world\'s concrete', 'China'),
    ('Navy computer research', 'Brazil'), ('New VW bug factory', 'Mexico'), ('Northern factories', 'Mexico'),
    ('Ginza burger bar', 'Japan'), ('Kyoto', 'Japan'), ('Larzac', 'France'), ('Roquefort cheese', 'France'),
    ('Chernobyl', 'Soviet Union'), ('Bhopal', 'India')]

CAUSE = [('The 1930s saw trade break down', 'Bretton Woods made new money bodies'),
    ('Jet planes and satellites sped up travel and calls', 'Contact across the world grew fast'),
    ('Wages were lower in Mexico', 'US companies built factories in northern Mexico'),
    ('Wages were lower and English was spoken in India', 'Phone services for US firms moved to India'),
    ('The WTO ruled against a US turtle-safe net law', 'Marchers dressed as sea turtles in Seattle'),
    ('The US put a heavy tariff on Roquefort cheese', 'José Bové raided a McDonald\'s in Larzac'),
    ('China changed its economic course in 1978', 'Output grew 10 percent a year by the 1990s'),
    ('China burned more and more coal', 'China became second in global warming emissions'),
    ('Fridge and air-conditioner chemicals hurt ozone', 'The Montreal Protocol phased them out'),
    ('Vehicle pollution controls in Mexico City', 'Air quality there improved by 2012'),
    ('Taller smokestacks in Europe and the US', 'Pollution blew onto Scandinavia and Canada'),
    ('Birth rates fell and people lived longer', 'Many societies grew older')]

# every shot is painted in src/cutscenes/ch25.js
CUTSCENES = {
    'intro': [
        {'anim': 'ch25/orbit', 'title': 'One World', 'sub': 'After 1945',
         'lines': [
             {'text': 'After the Second World War, jets, satellites and cables start to tie the planet together.'},
             {'text': 'Goods, money, people and songs cross borders faster than ever before.'}]},
        {'anim': 'ch25/kerala', 'title': 'The world comes home', 'sub': 'Kerala, India', 'cut': 'wipe',
         'lines': [
             {'text': 'In a town in southern India, a dish on a roof brings in music from Japan, the Philippines and the Arab world.'}]},
        {'anim': 'ch25/rift', 'title': 'A crack in the signal', 'sub': 'Kerala, around 2000', 'cut': 'wipe',
         'lines': [
             {'text': 'Then the screen tears, and the heroes fall through the static into the globalized world.'}]},
    ],
    'outro': [
        {'anim': 'ch25/planet', 'title': 'Two faces', 'sub': 'Globalization and its costs',
         'lines': [
             {'text': 'New wealth for many, new skills, new cities. Also smog, low wages and the loss of local ways.'},
             {'text': 'People everywhere argued over what to welcome and what to resist.'}]},
        {'anim': 'ch25/close',
         'lines': [
             {'text': 'The rift closes under one shared sky. The arguments go on.'}]},
    ],
}

CHAPTER = {
    'id': 'ch25-globalization',
    'title': 'Chapter 25: Globalization and Industrial Growth',
    'boss': {'name': 'The Yellow Dragon', 'hp': 2400, 'sprite': 'c25_dragon',
             'bullets': {'rain': 'c25_b_soot', 'side': 'c25_b_box', 'aimed': 'c25_b_coal', 'fan': 'c25_b_smog'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'Globalization', 'start': 'kerala', 'shardsNeeded': 18, 'zoom': 1.5, 'music': 'europe',
        'gateAt': 'the glass towers in Under One Sky', 'module': 'chapters/ch25/mod.js',
        'intro': 'Find 18 time shards to open the rift. Start with the man back from the Gulf. Follow the gold arrow. Press J for your journal.',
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


MOD_FLAGS = {'never', 'carrying', 'c25_tv_done', 'c25_decl_done', 'c25_cement_done',
             'relay_played', 'halls_played', 'chain_played', 'order_played', 'lanes_played', 'valves_played',
             'c25_tv_n', 'c25_decl_n', 'c25_cement_n', 'c25_coop_dish', 'c25_coop_crane', 'c25_coop_banner'}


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
        for n in a['c25']['people']:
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
        d.get('shards', 0) for a in AREAS.values() for n in a['c25']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < CHAPTER['world']['shardsNeeded'] + 1: errs.append(f'only {available} shards for {CHAPTER["world"]["shardsNeeded"]} needed')
    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c25']['people']} for aid, a in AREAS.items()}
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
        for n in a['c25']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c = a['c25']
        for pl in c.get('plates', []):
            x, y = pl['at']
            if (aid, x, y) not in seen: errs.append(f'{aid}: plate {pl["id"]} not walkable')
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
