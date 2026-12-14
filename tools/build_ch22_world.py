"""Builds data/chapters/ch22-world-war-one.json.

Every place, person and fact follows Chapter 22 of Stearns, World
Civilizations, in our own words.    python tools/build_ch22_world.py

The "c22" block of each area is read only by src/chapters/ch22: walls (kind,
x, y, w, h), decor, moving things, stations and people.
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
OUT = 'ch22-world-war-one.json'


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
# 1. Calicut, 1498: da Gama in the great market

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
            T(['Get that one where it belongs first.'], ['carrying']))


# ==========================================================================
# 1. Sarajevo, 1914: a river town of bridges and crooked alleys
# ==========================================================================

def sarajevo():
    m = Map(42, 28)
    m.rect(1, 13, 40, 2, ':'); m.rect(1, 20, 40, 2, ':'); m.rect(0, 15, 42, 5, '~')
    for bx in (9, 30):
        m.rect(bx, 15, 3, 5, 'v')
        m.wall('rail', bx - 1, 15, 1, 5); m.wall('rail', bx + 3, 15, 1, 5)
    m.frame('stone', gaps=side(41, (7, 8)))
    m.exit('p', side(41, (7, 8)))
    m.rect(15, 8, 13, 5, ',')
    m.deco('c22_hall', 21, 7, half=5, up=3)
    for r in ((3, 4, 6, 2), (10, 2, 4, 4), (29, 2, 5, 3), (36, 4, 3, 2), (3, 9, 4, 2), (10, 9, 4, 2), (30, 9, 6, 2), (37, 11, 3, 1)):
        m.wall('stone', *r)
    m.rect(1, 26, 40, 1, 'r')
    m.deco('c22_station', 8, 25, half=4, up=3)
    m.deco('c22_house', 26, 24, half=2, up=2); m.deco('c22_house2', 33, 24, half=2, up=2)
    m.deco('c22_lamp', 14, 12); m.deco('c22_lamp', 27, 12)
    m.flat('c22_cobble', (4, 7), (17, 4), (27, 7), (20, 23), (36, 9))
    m.flat('c22_papers', (20, 11), (13, 21), (33, 13))
    m.move('flag', 16, 8); m.move('flag', 27, 8)
    m.move('crowd', 2, 13, ['c22_student', 7]); m.move('crowd', 39, 21, ['c22_clerk', 34]); m.move('crowd', 14, 14, ['c22_worker', 27])
    m.who('editor', 18, 11); m.who('diplomat', 25, 9); m.who('admiral', 6, 13); m.who('worker', 37, 13)
    m.who('clerk', 29, 12); m.who('student', 17, 23)
    m.put(2, 2, '*'); m.put(39, 2, '*'); m.put(39, 23, '*')
    m.put(21, 11, '@')
    m.stations = [{'at': [15, 25], 'name': 'the news train', 'id': 'train'}]
    return m


SARAJEVO = dict([
    P('editor', 'Newspaper Editor', 'c22_editor',
      S(["Sarajevo, July 1914. A Serbian nationalist, Gavrilo Princip, has shot Archduke Franz Ferdinand and his wife.",
         "He was heir to the Austro-Hungarian throne. But one shot needs dry wood to start a fire.",
         "Ask the admiral, the worker and the colonial clerk what has been piling up."], ['!c22_ed_met'],
        'In July 1914 Gavrilo Princip, a Serbian nationalist, assassinated Archduke Franz Ferdinand, heir to the Austro-Hungarian throne, and his wife in Sarajevo.', 'c22_ed_met'),
      T(["Now you know the dry wood. The old diplomat can show you who stands with whom."], ['c22_causes>=3', '!sides_played'], True),
      S(["Two camps, and both armed. My papers must get on the train. Take three bundles from the newsboy."], ['sides_played', '!c22_news_job'], flag='c22_news_job'),
      S(["All aboard with the news. Russia backs Serbia, Germany must mobilize, and Europe is locked into war.",
         "Take this glowing stone. It landed in my ink pot."], ['c22_news_done', '!c22_sar_done'],
        'Russia vowed to support Serbia against Austria. For Germany mobilization meant war: its plan struck France first through neutral Belgium, and Britain then entered.', 'c22_sar_done', shard=1),
      T(["Hear all three first: the admiral, the worker and the clerk."], ['c22_ed_met', 'c22_causes<3']),
      T(["Three bundles to the train at the station, across the river."], ['c22_news_job', '!c22_news_done']),
      T(["East of here the war has dug itself into the ground. Go carefully."])),
    P('admiral', 'Old Admiral', 'c22_admiral',
      S(["Germany built a navy to challenge British rule of the seas. Britain answered with giant ships like the Dreadnought.",
         "The greatest arms race in history. Armies grew too."], ['c22_ed_met', '!seen_admiral'],
        'An arms race, above all the naval rivalry between Germany and Britain (the Dreadnought of 1906), pushed Europe toward war and ended hopes of arms limits.', 'seen_admiral', 'c22_causes'),
      T(["Ships, guns, bigger armies. Somebody was bound to want to use them."])),
    P('worker', 'Striking Worker', 'c22_worker',
      S(["Strikes, unions, socialist votes. The bosses are nervous.",
         "So leaders wave the flag and point at foreign enemies, to stop us looking at troubles at home."], ['c22_ed_met', '!seen_worker'],
        'Labor unrest worried the ruling classes. They used quarrels with rival powers to distract people from problems at home, and arms spending gave jobs and profits.', 'seen_worker', 'c22_causes'),
      T(["Funny how there is always money for a new battleship."])),
    P('clerk', 'Colonial Clerk', 'c22_clerk',
      S(["A great power must have colonies, they say. But by 1900 most of the land was taken.",
         "So France and Germany quarreled over Morocco, twice. Germany had to be bought off."], ['c22_ed_met', '!seen_clerk'],
        'Colonial rivalry raised tensions. Germany twice threatened war over French moves into Morocco, and jingoism, warlike nationalism, spread among ordinary people.', 'seen_clerk', 'c22_causes'),
      T(["Loud, warlike national pride. We call it jingoism."])),
    P('diplomat', 'Old Diplomat', 'c22_diplomat',
      S(["Since the 1890s two alliances have grown. France wants back Alsace and Lorraine, lost in 1870.",
         "Put each friend in the right camp for me."], ['c22_causes>=3', '!sides_played'], mod='game:sides'),
      T(["Austria holds a blank check from the kaiser. Serbia cannot accept its demands."], ['sides_played']),
      T(["Come back when you have heard what is piling up in this town."])),
    P('student', 'Newsboy', 'c22_student',
      *give('news', "Here, one bundle. The station is over the river. Mind the bridge!", 'c22_news_job', 'c22_news_done'),
      quiz(["Test me! What do the words of the war mean? Get it right and I will give you my lucky stone."], ['c22_ed_met', '!c22_q1'], 'c22_q1', "Correct! A deal is a deal."),
      T(["Extra! Extra! Some say a war would sort out all the quarrels. I doubt it."])),
])

# ==========================================================================
# 2. The Western Front, 1916: mud, wire and zigzag trenches
# ==========================================================================

def front():
    m = Map(44, 28)
    m.rect(1, 1, 42, 9, ':'); m.rect(1, 13, 42, 5, ','); m.rect(1, 21, 42, 3, '_')
    m.frame('bags', gaps=side(0, (23, 24)) + side(43, (15, 16)))
    m.exit('x', side(0, (23, 24))); m.exit('p', side(43, (15, 16)))
    for r in ((1, 10, 8, 1), (8, 11, 1, 2), (9, 12, 6, 1), (18, 12, 7, 1), (24, 10, 1, 2), (25, 10, 9, 1), (37, 10, 6, 1),
              (1, 18, 5, 1), (9, 18, 6, 1), (14, 19, 6, 1), (23, 19, 6, 1), (29, 18, 5, 1), (37, 18, 6, 1)):
        m.wall('bags', *r)
    for r in ((3, 7, 7, 1), (14, 5, 8, 1), (26, 7, 6, 1), (35, 4, 6, 1), (6, 3, 4, 1)):
        m.wall('wire', *r)
    for r in ((2, 25, 3, 1), (13, 24, 2, 2), (39, 23, 2, 1)):
        m.wall('crate', *r)
    m.deco('c22_dugout', 21, 15, half=2, up=2)
    m.deco('c22_gun', 36, 25, half=2, up=1); m.deco('c22_gun', 23, 25, half=2, up=1)
    for x, y in ((5, 5), (18, 2), (31, 3), (12, 8), (39, 8)): m.deco('c22_stump', x, y)
    m.flat('c22_crater', (10, 5), (23, 3), (33, 6), (17, 8), (3, 9), (29, 9), (38, 2), (26, 24), (8, 22))
    m.flat('c22_mud', (5, 15), (14, 16), (31, 14), (20, 22), (37, 21))
    m.flat('c22_puddle', (16, 3), (28, 5), (11, 17), (35, 16))
    m.flat('c22_trench', (5, 8), (33, 8), (19, 9))
    m.move('flare', 9, 8); m.move('flare', 30, 7, 1700); m.move('flare', 41, 6, 3400)
    m.move('smoke', 22, 3); m.move('smoke', 40, 2)
    m.move('crowd', 3, 21, ['c22_african', 9]); m.move('crowd', 40, 14, ['c22_german', 34])
    m.who('sergeant', 12, 15); m.who('french', 28, 15); m.who('german', 40, 16); m.who('african', 18, 22)
    m.who('canadian', 31, 22); m.who('quarter', 7, 23)
    m.put(2, 2, '*'); m.put(41, 2, '*'); m.put(2, 14, '*')
    m.stations = [{'at': [22, 16], 'name': 'the dugout', 'id': 'dugout'}]
    return m


FRONT = dict([
    P('sergeant', 'British Sergeant', 'c22_sergeant',
      S(["The Western Front, 1916. The German plan was to knock out France fast. At the river Marne they were stopped.",
         "Then everyone dug. Bring three crates from the quartermaster to our dugout."], ['!c22_wf_met'],
        "Germany's plan for a quick win over France failed. Belgian resistance, a small British army and a French stand at the Marne halted it, and both sides dug trenches.", 'c22_wf_met'),
      S(["Crates dry, messages through. A year like this one costs hundreds of thousands of men to each army.",
         "Keep this. I dug it out of the trench wall."], ['trench_played', '!c22_wf_done'],
        'In 1916 alone, on the Western Front, Germany lost about 850,000 troops, France 700,000 and Britain over 400,000. Neither side could break through.', 'c22_wf_done', shard=1),
      T(["Three crates to the dugout. The quartermaster is behind the lines."], ['c22_wf_met', '!c22_supply_done']),
      T(["The French runner needs help with messages. Keep your head down."], ['c22_supply_done', '!trench_played']),
      T(["Rats, lice, cold rain. And we were told it would be short."])),
    P('quarter', 'Quartermaster', 'c22_quarter',
      *give('supply', "One crate. Boots, bread and shells. An army short of these slows right down.", 'c22_wf_met', 'c22_supply_done'),
      quiz(["Quick question for a quick reward. What does this word mean?"], ['c22_wf_met', '!c22_q2'], 'c22_q2', "Right. Here, extra ration. It glows."),
      T(["By the Marne the Germans were tired and short of boots, food and ammunition."])),
    P('french', 'French Runner', 'c22_french',
      S(["Three messages must cross the line. Run in the dark, freeze in the flare light, hide from shells."], ['c22_supply_done', '!trench_played'], mod='game:trench'),
      T(["Cab drivers from Paris once rushed soldiers to the front. Now we all just wait in the mud."], ['trench_played']),
      T(["The sergeant has crates to move first."])),
    P('german', 'German Soldier', 'c22_german',
      S(["The front is a cage. We wait under the shells and do not know where chance will fall.",
         "At home they cheer. They have no idea."], ['!c22_german_met'],
        'Soldiers lived in constant fear in rat and lice infested trenches, and grew angry at cheering civilians and leaders who had little idea of the horror.', 'c22_german_met'),
      T(["Few generals understand that charging machine guns is suicide."])),
    P('african', 'West African Soldier', 'c22_african',
      S(["France brought many of us from North and West Africa. We serve well, for scant reward.",
         "Here I learned that the white men can be afraid too."], ['!c22_african_met'],
        'France recruited tens of thousands of soldiers, mainly in North and West Africa, for the Western Front. War showed colonized soldiers that Europeans were divided and vulnerable.', 'c22_african_met'),
      T(["In East Africa, African soldiers under German officers held out until after the war ended in Europe."])),
    P('canadian', 'Canadian Soldier', 'c22_canadian',
      S(["Canada, Australia, New Zealand, India: the empire is all here or on the way.",
         "In the east it is worse. Russia sends peasants with poor training against better guns."], ['!c22_canadian_met'],
        "Britain's empire joined the war. On the Eastern Front, poorly led Russian peasant armies suffered the most, feeding the revolution that toppled Tsar Nicholas II in 1917.", 'c22_canadian_met'),
      T(["Italy joined our side in 1915 and attacked uphill in the Alps. It went badly."])),
])

# ==========================================================================
# 3. The home front, Britain 1917: brick halls, belts and a goods line
# ==========================================================================

def home():
    m = Map(40, 28)
    m.rect(1, 8, 38, 12, ':'); m.rect(1, 18, 38, 3, ','); m.rect(1, 24, 38, 1, 'r')
    m.frame('brick', gaps=side(0, (19, 20)) + side(39, (19, 20)))
    m.exit('x', side(0, (19, 20))); m.exit('p', side(39, (19, 20)))
    m.deco('c22_factory', 20, 6, half=5, up=3)
    for x, y in ((4, 10), (24, 10), (4, 15), (24, 15)): m.wall('belt', x, y, 12, 1)
    m.wall('brick', 1, 7, 9, 1); m.wall('brick', 30, 7, 9, 1); m.wall('brick', 19, 10, 2, 4)
    m.wall('crate', 2, 12, 2, 2); m.wall('crate', 36, 12, 2, 2)
    m.deco('c22_bench', 7, 13, half=1); m.deco('c22_bench', 32, 13, half=1)
    m.deco('c22_wagon', 31, 23, half=2, up=1)
    m.deco('c22_house3', 6, 26, half=2, up=1); m.deco('c22_house', 13, 26, half=2, up=1); m.deco('c22_house2', 36, 26, half=2, up=1)
    m.deco('c22_lamp', 3, 22); m.deco('c22_lamp', 19, 22)
    m.flat('c22_papers', (9, 21), (27, 19))
    m.flat('c22_puddle', (16, 22), (24, 26))
    m.move('smoke', 14, 1); m.move('smoke', 17, 2); m.move('smoke', 25, 0)
    m.move('crowd', 3, 9, ['c22_munitions', 16]); m.move('crowd', 36, 18, ['c22_union', 25])
    m.who('munitions', 10, 12); m.who('union', 11, 17); m.who('nurse', 30, 17); m.who('suffragist', 29, 12)
    m.who('minister', 22, 19)
    m.put(2, 9, '*'); m.put(37, 9, '*'); m.put(20, 26, '*')
    m.stations = [{'at': [27, 23], 'name': 'the goods wagon', 'id': 'wagon'}]
    return m


HOME = dict([
    P('munitions', 'Munitions Worker', 'c22_munitions',
      S(["Britain, 1917. With the men at the front, women run these machines. Munitions are dangerous work.",
         "Load three shells on the wagon. The filler has them."], ['!c22_home_met'],
        'Women joined the labor force in great numbers, above all in Germany, Britain and the United States, doing heavy and dangerous work such as making munitions.', 'c22_home_met'),
      S(["Well run. Better pay and hard skills give us confidence. Many of us will want the vote after this.",
         "Here, it was in the sweepings."], ['home_played', '!c22_home_done'],
        'War work sparked new freedoms for women. Many lost jobs when men returned, but in Britain, Germany and the United States women gained the vote.', 'c22_home_done', shard=1),
      T(["Three shells to the goods wagon, down by the tracks."], ['c22_home_met', '!c22_shell_done']),
      T(["The man from the ministry wants a censor. Go and see him."], ['c22_shell_done', '!home_played']),
      T(["Shorter hems, smoking in public, going out without a chaperone. Gran is shocked."])),
    P('union', 'Shell Filler', 'c22_union',
      *give('shell', "One shell. Do not drop it. Please.", 'c22_home_met', 'c22_shell_done'),
      S(["Union chiefs now sit on boards that run production. Some workers say our leaders went too far to the government side."], ['!c22_union_met'],
        'Governments gave socialist and union leaders seats on boards running war industry. Some workers rejected them and became louder critics of the war.', 'c22_union_met'),
      T(["In Russia and Germany the protests keep growing."])),
    P('suffragist', 'Suffrage Campaigner', 'c22_suffragist',
      S(["We fought for the vote for decades before 1914. Now look who keeps the country running.",
         "In Germany, women march over food shortages."], ['!c22_suff_met'],
        'In Germany, food shortages, sharpened by the British naval blockade, and anti-war feeling drew tens of thousands of women into political protest.', 'c22_suff_met'),
      T(["The new woman is coming. Watch the 1920s."])),
    P('nurse', 'War Nurse', 'c22_nurse',
      quiz(["I nursed at the front. Soldiers come home resenting people who cheer and do not know.",
            "Test yourself on what these words mean."], ['c22_home_met', '!c22_q3'], 'c22_q3', "Good. Take this, and take care."),
      T(["This is total war. Factories, families and even bombed towns are all part of it."])),
    P('minister', 'Man from the Ministry', 'c22_minister',
      S(["We ration food, run the railways and watch the news. The public must stay cheerful.",
         "Take the censor's stamp. Decide what gets printed."], ['c22_shell_done', '!home_played'], mod='game:home'),
      T(["Splendid. In Germany the generals hid so much that defeat came as a shock."], ['home_played']),
      T(["Come back when those shells are loaded."])),
])

# ==========================================================================
# 4. Paris and Versailles, 1919: terraces, stairs, hedges and a long pool
# ==========================================================================

def paris():
    m = Map(42, 30)
    m.rect(1, 1, 40, 9, '_')
    m.rect(19, 11, 4, 15, ','); m.rect(1, 12, 40, 2, ','); m.rect(1, 24, 40, 2, ',')
    m.rect(6, 15, 9, 6, ':'); m.rect(28, 15, 9, 6, ':')
    m.rect(19, 15, 4, 8, '~')
    m.frame('balustrade', gaps=side(0, (24, 25)) + side(41, (24, 25)))
    m.exit('x', side(0, (24, 25))); m.exit('p', side(41, (24, 25)))
    m.wall('ledge', 1, 10, 17, 1); m.wall('ledge', 24, 10, 17, 1)
    m.rect(18, 9, 6, 3, 's')
    for r in ((5, 14, 10, 1), (5, 15, 1, 6), (5, 21, 10, 1), (27, 14, 10, 1), (36, 15, 1, 6), (27, 21, 10, 1)):
        m.wall('hedge', *r)
    m.wall('balustrade', 1, 27, 17, 1); m.wall('balustrade', 24, 27, 17, 1)
    m.deco('c22_palace', 21, 6, half=6, up=3)
    m.deco('c22_table', 10, 6, half=2); m.deco('c22_table', 32, 6, half=2)
    for x in (16, 25): m.deco('c22_lamp', x, 23); m.deco('c22_lamp', x, 12)
    m.flat('c22_papers', (13, 8), (30, 9), (23, 24), (7, 13))
    m.flat('c22_tuft', (8, 17), (12, 19), (31, 18), (34, 16), (3, 18), (39, 17))
    m.move('flag', 14, 9); m.move('flag', 28, 9)
    m.move('fountain', 20, 16); m.move('fountain', 20, 21)
    m.move('leaves', 8, 13); m.move('leaves', 34, 13); m.move('leaves', 20, 6)
    m.move('crowd', 3, 26, ['c22_clerk', 16])
    m.who('envoy', 21, 13); m.who('wilson', 11, 8); m.who('clemenceau', 31, 8); m.who('lloyd', 36, 4)
    m.who('german', 3, 3); m.who('feisal', 10, 18); m.who('ho', 32, 18); m.who('china', 15, 25)
    m.who('dubois', 27, 25); m.who('zionist', 39, 13); m.who('senghor', 6, 25)
    m.put(2, 8, '*'); m.put(39, 2, '*'); m.put(21, 28, '*')
    return m


PARIS = dict([
    P('envoy', 'Conference Clerk', 'c22_clerk',
      S(["Paris, 1919. The guns stopped on November 11, 1918. About 10 million soldiers are dead and 20 million wounded.",
         "Now three men dominate the peace. Hear Wilson, Clemenceau and Lloyd George on the terrace."], ['!c22_paris_met'],
        'Germany agreed to an armistice on November 11, 1918. At least 10 million soldiers had died and 20 million were wounded. An influenza pandemic then killed millions more.', 'c22_paris_met'),
      S(["You heard the big three. Now sort my files: who wanted what?"], ['c22_three>=3', '!peace_played'], mod='game:peace'),
      T(["Some people crossed the world to be heard. Find Prince Feisal, Ho Chi Minh and the Chinese delegate."], ['peace_played', 'c22_pet<3']),
      S(["So many promises, so few kept. Many watching say this is how not to end a war.",
         "This fell out of the treaty folder. You keep it."], ['c22_pet>=3', '!c22_paris_done'],
        'The Versailles peace failed: Germany was dictated to, Russia was left out, colonized peoples were ignored, and the U.S. Congress later rejected the League and made a separate peace.', 'c22_paris_done', shard=1),
      T(["The three are waiting up the stairs."], ['c22_paris_met', 'c22_three<3']),
      T(["The next stop is India. They were promised something too."])),
    P('wilson', 'President Wilson', 'c22_wilson',
      S(["I call for self-determination: peoples choosing their own government. And a League of Nations.",
         "Peoples such as the Poles. No, I did not mean Arabs or Vietnamese."], ['c22_paris_met', '!seen_wilson'],
        'Woodrow Wilson called for self-determination and a League of Nations, but meant mainly white groups such as Poles, not colonized peoples.', 'seen_wilson', 'c22_three'),
      T(["The United States entered in April 1917, after German submarines returned to unlimited attacks."])),
    P('clemenceau', 'Georges Clemenceau', 'c22_clemenceau',
      S(["France suffered most. Germany must be called the aggressor, pay huge sums and be cut down to size."], ['c22_paris_met', '!seen_clemenceau'],
        'French premier Clemenceau pushed to brand Germany the aggressor, to make it pay huge reparations and to shrink it.', 'seen_clemenceau', 'c22_three'),
      T(["Mark my words. They will attack us again."])),
    P('lloyd', 'David Lloyd George', 'c22_lloyd',
      S(["My voters want Germany to pay. But crush it too hard and communist revolution may spread there.",
         "I try to stand between these two gentlemen. With little success."], ['c22_paris_met', '!seen_lloyd'],
        'British prime minister Lloyd George tried to mediate between Clemenceau and Wilson, fearing a weakened Germany might turn to communism.', 'seen_lloyd', 'c22_three'),
      T(["Our empire, I should add, is not up for discussion."])),
    P('german', 'German Delegate', 'c22_envoy',
      S(["We came in by the servants' entrance and stood while the treaty was read. We may not change a word.",
         "A dictated peace. Germans will try to overturn it."], ['!c22_germ_met'],
        'Germany had no part in drafting the Versailles Treaty. Many Germans later believed a false story of betrayal at home, which Hitler and the Nazis used.', 'c22_germ_met'),
      T(["Austria-Hungary is gone. Czechoslovakia, Hungary, Yugoslavia and Poland are on the new map."])),
    P('feisal', 'Prince Feisal', 'c22_feisal',
      S(["Britain promised Arabs independence if we rose against the Turks. Sharif Hussein believed it.",
         "Now Britain and France rule our lands as mandates."], ['peace_played', '!seen_feisal'],
        "Arabs revolted against Ottoman rule on British promises to Sharif Hussein. After the war Britain and France split the region into 'mandates', new colonies in all but name.", 'seen_feisal', 'c22_pet'),
      T(["My British friend Lawrence knows what was promised."])),
    P('ho', 'Ho Chi Minh', 'c22_ho',
      S(["I am young and from Vietnam. I asked to see President Wilson about my people. I was turned away."], ['peace_played', '!seen_ho'],
        'A young Ho Chi Minh, later leader of Vietnam, was rudely refused a meeting with Wilson.', 'seen_ho', 'c22_pet'),
      T(["If they will not listen here, people will find other ways."])),
    P('china', 'Chinese Delegate', 'c22_china',
      S(["Japan seized German holdings in Shandong. We asked for protection. Our plea was dismissed."], ['peace_played', '!seen_china'],
        "Japan took German colonies in China and the Pacific during the war. China's appeal over the Shandong peninsula was dismissed at Versailles.", 'seen_china', 'c22_pet'),
      T(["Japan asked for a mild line against racism. Even that was left out."])),
    P('zionist', 'Zionist Delegate', 'c22_herzlfan',
      S(["Attacks on Jews in Russia led Pinsker and others to seek a homeland. The Dreyfus affair moved Herzl too.",
         "In 1917 the Balfour Declaration promised British support for a Jewish home in Palestine."], ['!c22_zion_met'],
        'Zionism grew from persecution. Herzl formed the World Zionist Organization in 1897. In 1917 the Balfour Declaration backed a Jewish homeland in Palestine, where Arabs also had British promises.', 'c22_zion_met'),
      T(["Both we and the Arabs believe Palestine was promised to us. That will not end quietly."])),
    P('dubois', 'W. E. B. Du Bois', 'c22_dubois',
      S(["Pan-African meetings gather in Paris. We speak against racism and for Africans and people of African descent."], ['!c22_du_met'],
        'African American leaders such as W. E. B. Du Bois and Marcus Garvey inspired young African nationalists. The Pan-African meetings in Paris stirred anticolonial feeling.', 'c22_du_met'),
      T(["Unity for all Africa is hard when each colony has a different master."])),
    P('senghor', 'Léopold Senghor', 'c22_senghor',
      S(["In the years to come I will write poems with friends in this city. Our movement, négritude, says black is beautiful.",
         "Africa had its own strengths before Europe came."], ['!c22_sen_met'],
        'In the years after the war, writers such as Senghor and Césaire built the négritude movement in Paris, celebrating African culture against racist stereotypes.', 'c22_sen_met'),
      T(["You time travellers arrive early. The poems are not finished."])),
])

# ==========================================================================
# 5. Bombay, 1919: sea steps, a square and narrow lanes in the monsoon
# ==========================================================================

def bombay():
    m = Map(42, 28)
    m.rect(0, 0, 7, 28, '~'); m.rect(7, 1, 2, 26, 's'); m.rect(3, 19, 6, 3, 'v')
    m.rect(9, 8, 32, 2, ','); m.rect(9, 17, 32, 2, ','); m.rect(17, 8, 2, 19, ','); m.rect(31, 8, 2, 11, ',')
    m.rect(20, 12, 9, 5, '_')
    m.frame('stucco', gaps=[(19, 27), (20, 27)] + side(41, (13, 14)))
    m.exit('x', [(19, 27), (20, 27)]); m.exit('p', side(41, (13, 14)))
    m.deco('c22_bombay', 24, 6, half=5, up=3)
    for r in ((11, 3, 5, 3), (33, 3, 6, 3), (11, 12, 4, 3), (35, 11, 4, 3), (11, 21, 4, 3), (34, 21, 5, 3), (22, 22, 6, 3)):
        m.wall('stucco', *r)
    m.deco('c22_stall', 16, 16, half=1); m.deco('c22_stall', 33, 16, half=1); m.deco('c22_stall', 15, 25, half=1)
    m.deco('c22_wheel', 12, 25, half=1); m.deco('c22_wheel', 9, 25)
    m.deco('c22_crates', 10, 4, half=1)
    m.flat('c22_puddle', (13, 9), (26, 19), (37, 18), (20, 25), (29, 9))
    m.flat('c22_mud', (30, 24), (38, 8), (10, 18))
    m.flat('c22_cobble', (22, 10), (27, 20))
    m.move('washing', 12, 8); m.move('washing', 36, 17); m.move('washing', 30, 24)
    m.move('boat', 2, 8, 10); m.move('boat', 1, 25, -8)
    m.move('crowd', 10, 10, ['c22_peasant', 29]); m.move('crowd', 38, 19, ['c22_spinner', 22])
    m.who('gandhi', 24, 13); m.who('lawyer', 29, 10); m.who('spinner', 11, 26); m.who('peasant', 19, 18)
    m.who('merchant', 33, 14); m.who('tagore', 4, 20); m.who('tilak', 16, 5)
    m.put(9, 2, '*'); m.put(40, 2, '*'); m.put(40, 26, '*')
    m.stations = [{'at': [24, 15], 'name': 'the meeting ground', 'id': 'ground'}]
    return m


BOMBAY = dict([
    P('gandhi', 'Mohandas Gandhi', 'c22_gandhi',
      S(["India gave soldiers and loans to this war. We were promised steps to self-government.",
         "My answer to broken promises is satyagraha, truth-force. Strong, but without violence.",
         "Bring three bundles of homespun cloth from the spinners."], ['!c22_gandhi_met'],
        'Gandhi first worked out satyagraha, or truth-force, among Indians in South Africa: boycotts, strikes, noncooperation and mass demonstrations without violence.', 'c22_gandhi_met'),
      S(["You walked without striking back. That is how a movement grows.", "Take this. I have no use for shiny things."], ['raj_played', '!c22_raj_done'],
        'Gandhi joined the skills of a Western-educated lawyer with the image of a holy man, so he won both the educated politicians and the peasants and laborers.', 'c22_raj_done', shard=1),
      T(["The spinners are by the sea steps, south of here."], ['c22_gandhi_met', '!c22_cloth_done']),
      T(["Speak with the lawyer. Our march needs a steady hand."], ['c22_cloth_done', '!raj_played']),
      T(["Cloth we spin ourselves means we need not buy what Britain makes."])),
    P('spinner', 'Spinner', 'c22_spinner',
      *give('cloth', "One bundle of our own cloth. Every thread spun by hand, much of it by women.", 'c22_gandhi_met', 'c22_cloth_done'),
      T(["Women do the spinning, and more and more of us march too."])),
    P('lawyer', 'Congress Lawyer', 'c22_lawyer',
      S(["The Congress Party began in 1885 like a study club. Now we face the police.",
         "Lead the march. Keep every temper cool."], ['c22_cloth_done', '!raj_played'], mod='game:raj'),
      S(["In 1919 Britain gave reforms with one hand, and took away rights with the Rowlatt Act with the other."], ['raj_played'],
        'The Montagu-Chelmsford reforms of 1919 gave Indians more power, but the Rowlatt Act the same year restricted rights such as freedom of the press.', mark=False),
      T(["First the cloth. Then the march."])),
    P('peasant', 'Indian Peasant', 'c22_peasant',
      S(["They capped the price of my crops while everything else grew dear. Some villages starved.",
         "My bosses in the war factories? Rich."], ['!c22_peas_met'],
        'Wartime inflation, price ceilings on farm produce, falling real wages, shipping shortages and famine spread unrest through India.', 'c22_peas_met'),
      T(["I walked many miles to see Gandhi. He looks like a holy man to me."])),
    P('merchant', 'Indian Businessman', 'c22_merchant',
      S(["British rules favor British investors. Our taxes pay their army and their pensions.",
         "We call it the drain of India's wealth."], ['!c22_merch_met'],
        "Indian nationalists attacked the 'drain' of wealth: India paid for the army and British officials, and the government bought British goods.", 'c22_merch_met'),
      T(["I help pay for the Congress Party. Someone must."])),
    P('tagore', 'Rabindranath Tagore', 'c22_tagore',
      S(["Europe's war shows what comes of worshipping efficiency while the human soul goes hungry.",
         "Why should the West be our only teacher?"], ['!c22_tag_met'],
        'The slaughter of the war undermined European claims to be more rational and civilized. Writers such as the Bengali poet Tagore questioned the Western model.', 'c22_tag_met'),
      T(["A poet may win a great prize and still ask hard questions."])),
    P('tilak', "Tilak's Follower", 'c22_tilakfan',
      S(["B. G. Tilak built a mass following with Hindu festivals and boycotts. He demanded full independence.",
         "But Muslims and others felt shut out, and the British jailed him."], ['!c22_tilak_met'],
        'B. G. Tilak, the first Indian nationalist with a mass following, appealed to Hindu religion. This alarmed Muslims and moderates, and the British exiled him to Burma.', 'c22_tilak_met'),
      T(["The Morley-Minto reforms of 1909 drew many toward the peaceful, legal path."])),
])

# ==========================================================================
# 6. Cairo, 1919: the Nile, its fields and a maze of mud-brick lanes
# ==========================================================================

def cairo():
    m = Map(44, 28)
    for y in range(28):
        x = 9 + int(y * 0.3)
        m.rect(1, y, x - 1, 1, ':')
        m.rect(x, y, 6, 1, '~')
    m.rect(9, 13, 15, 3, 'v')
    m.rect(1, 13, 10, 3, ','); m.rect(20, 13, 23, 3, ',')
    m.frame('mud', gaps=side(0, (14, 15)))
    m.exit('x', side(0, (14, 15)))
    m.deco('c22_govhouse', 34, 6, half=5, up=3)
    m.deco('c22_mosque', 25, 24, half=3, up=3)
    for r in ((20, 2, 3, 3), (20, 8, 4, 3), (26, 9, 4, 2), (32, 10, 3, 2), (38, 9, 4, 3), (22, 18, 5, 2), (29, 17, 3, 4),
              (34, 19, 3, 3), (39, 17, 3, 3), (31, 23, 5, 2), (20, 6, 2, 1)):
        m.wall('mud', *r)
    m.deco('c22_mudhouse', 4, 6, half=1, up=1); m.deco('c22_mudhouse', 6, 22, half=1, up=1); m.deco('c22_mudhouse', 3, 20, half=1, up=1)
    m.deco('c22_stall', 29, 12, half=1); m.deco('c22_stall', 37, 17, half=1)
    m.flat('c22_sand', (25, 7), (31, 15), (40, 13), (37, 25), (28, 3))
    m.flat('c22_tuft', (3, 3), (7, 10), (4, 18), (10, 25), (2, 24))
    m.move('boat', 11, 8, 26); m.move('boat', 15, 22, -20); m.move('smoke', 4, 4)
    m.move('washing', 25, 12); m.move('washing', 37, 22)
    m.move('crowd', 24, 16, ['c22_elite', 41]); m.move('crowd', 40, 13, ['c22_hamida', 30])
    m.who('hamida', 23, 14); m.who('fellah', 5, 9); m.who('baker', 29, 14); m.who('journalist', 36, 13)
    m.who('zaghlul', 34, 8); m.who('anzac', 25, 4); m.who('armenian', 41, 23); m.who('turk', 31, 21)
    m.put(2, 2, '*'); m.put(42, 2, '*'); m.put(2, 26, '*')
    m.put(40, 26, 'G')
    return m


CAIRO = dict([
    P('hamida', 'Hamida Khalil', 'c22_hamida',
      S(["Cairo, 1919. I work with my hands, unveiled but well covered, and I march.",
         "Find out why everyone is angry: a peasant in the fields, the bread seller and a journalist."], ['!c22_cairo_met'],
        'In 1919 thousands of Egyptian women, both veiled elite women and working women like Hamida Khalil and Shafika Muhammad, joined mass protests against British rule.', 'c22_cairo_met'),
      S(["Now you know why we rose. Shafika Muhammad was shot on March 14. We do not forget.",
         "Take this through your rift, and take her name with it."], ['nile_played', '!c22_cairo_done'],
        'British troops restored control at the cost of many lives, but had to listen. Egypt won limited independence from 1922, while the British kept rights around the Suez Canal.', 'c22_cairo_done', shard=1),
      T(["The fields are across the bridge. The others are in these lanes."], ['c22_cairo_met', 'c22_griev<3']),
      T(["Sa'd Zaghlul is by the government house. He wants a sharp delegate."], ['c22_griev>=3', '!nile_played']),
      T(["Women who march will not quietly go back indoors."])),
    P('fellah', 'Egyptian Peasant', 'c22_fellah',
      S(["The army took our animals and made men into porters. Great landlords grow rich on cotton.",
         "Most of us are left with little land or none."], ['c22_cairo_met', '!seen_fellah'],
        'In wartime Egypt, forced labor and seizure of draft animals enraged peasants. The great landlords, the ayan, had gained most under British rule.', 'seen_fellah', 'c22_griev'),
      T(["Without my donkey, how do I plough?"])),
    P('baker', 'Bread Seller', 'c22_baker',
      S(["Bread, cloth, lamp oil: every price runs away. Soldiers from all over the empire eat our food.",
         "Some people have starved."], ['c22_cairo_met', '!seen_baker'],
        'Runaway inflation and food shortages hit ordinary Egyptians as large British and empire forces were stationed there. Some died of malnutrition.', 'seen_baker', 'c22_griev'),
      T(["Cotton jobs came with the war, but the pay could not keep up."])),
    P('journalist', 'Egyptian Journalist', 'c22_journalist',
      S(["1906, Dinshawai. Officers shooting pigeons hit a woman. A fight followed, and four villagers were hanged.",
         "After that, many swore never to cooperate with the British."], ['c22_cairo_met', '!seen_journalist'],
        'The harsh British reprisals after the 1906 Dinshawai incident turned Egyptians of many classes against the occupation. Journalists led Egyptian nationalism.', 'seen_journalist', 'c22_griev'),
      T(["In India lawyers lead. Here it is we journalists."])),
    P('zaghlul', "Sa'd Zaghlul", 'c22_zaghlul',
      S(["We asked to send a delegation, a wafd, to the peace conference. Britain said no. The country rose.",
         "Show me you know one nationalist road from another."], ['c22_griev>=3', '!nile_played'], mod='game:nile'),
      T(["Our Wafd Party now speaks with one strong voice. Freedom will come in stages."], ['nile_played']),
      T(["Hear the people first. A leader who does not listen leads nobody."])),
    P('anzac', 'Australian Soldier', 'c22_anzac',
      S(["Egypt was our base. In 1915 we went to Gallipoli in Turkey. The Turks held, and we paid dearly.",
         "Guarding the Suez Canal mattered most to London."], ['!c22_anzac_met'],
        'Egypt was a staging ground for British, Australian and New Zealand forces. In 1915 the Turks defeated the British-led landing at Gallipoli.', 'c22_anzac_met'),
      T(["My country is a British Dominion. We came when called."])),
    P('turk', 'Turkish Veteran', 'c22_turk',
      S(["The Ottoman Empire is gone. But Mustafa Kemal, Ataturk, rallied us against invasion.",
         "By 1923 we had a republic. Later came new letters and votes for women."], ['!c22_turk_met'],
        'Ataturk drove back Greek armies and founded the Turkish republic by 1923, expelling many Greeks. His reforms included a Latin alphabet and votes for women.', 'c22_turk_met'),
      T(["Much of what he changes began under the Ottomans."])),
    P('armenian', 'Armenian Refugee', 'c22_armenian',
      S(["In 1915 the Young Turk leaders blamed our people for their own defeats and attacked us.",
         "As many as a million Armenians died. I fled. Please remember it."], ['!c22_arm_met'],
        'The Armenian genocide of 1915: Ottoman leaders covering military failures attacked the Armenians. As many as a million died and hundreds of thousands fled.', 'c22_arm_met'),
      T(["Most of us had been loyal or had taken no side at all."])),
])


def area(m, people, **a):
    c22 = {'walls': m.walls, 'decor': m.decor, 'moving': m.moving, 'stations': m.stations, 'people': []}
    if set(m.at) != set(people): raise SystemExit(f'{a["name"]}: people do not match places')
    for key, d in people.items():
        c22['people'].append(dict(d, id=key, at=list(m.at[key])))
    a['map'] = m.rows()
    a['c22'] = c22
    a['clouds'] = False
    return a


def EX(to, at, travel, cond=None, locked=None):
    e = {'to': to, 'at': at, 'travel': travel}
    if cond: e.update({'if': [cond], 'locked': locked})
    return e


AREAS = {
    'sarajevo': area(sarajevo(), SARAJEVO, name='Sarajevo, July 1914', sub='A shot in the Balkans',
        scrolls=["The Balkans were a knot of peoples and rival states. Russia backed Serbia against the advance of Austria-Hungary.",
                 "Italy was a shaky partner of Germany and Austria. It claimed lands Austria held, and in 1915 it joined the other side.",
                 "Many leaders expected a short war, and some thought it would settle old quarrels for good."],
        exits={'p': EX('front', 'x', "West across Europe to France...\n\nThe Western Front, two years later.", 'c22_sar_done', 'The editor still needs your help.')}),
    'front': area(front(), FRONT, name='Western Front, 1916', sub='Trenches from Belgium to Switzerland', ambient='rain',
        scrolls=["Machine guns, heavy artillery, barbed wire and poison gas made attack deadly and favored the defender.",
                 "War spread to the Middle East, West and East Africa, the oceans, China and the Pacific.",
                 "Britain's navy blockaded the Central Powers. At Jutland in 1916 the German fleet was driven back into port."],
        exits={'x': EX('sarajevo', 'p', 'Back to the Balkans...\n\nSarajevo.'),
               'p': EX('home', 'x', "Across the Channel...\n\nA British factory town, 1917.", 'c22_wf_done', 'The sergeant is not done with you.')}),
    'home': area(home(), HOME, name='British Home Front, 1917', sub='A munitions town at total war', ambient='smoke',
        scrolls=["Executives took power from parliaments. In Germany the General Staff was practically running the country by late 1916.",
                 "Britain was best at propaganda, much of it aimed at drawing in the United States.",
                 "American firms sold food and arms, and loans made the United States the world's largest creditor."],
        exits={'x': EX('front', 'p', 'Back to the lines...\n\nThe Western Front.'),
               'p': EX('paris', 'x', "The war ends. Delegates pour into France...\n\nParis, 1919.", 'c22_home_done', 'The factory still needs you.')}),
    'paris': area(paris(), PARIS, name='Paris and Versailles, 1919', sub='The peace that failed',
        scrolls=["In 1918 a huge German offensive nearly reached Paris. Tanks, counterattacks and fresh American troops turned it back.",
                 "Across Belgium, northern France, Italy and east central Europe, farms and cities lay in ruins.",
                 "Russia's new Bolshevik leaders were not invited to the peace conference."],
        exits={'x': EX('home', 'p', 'Back to England...\n\nThe factory town.'),
               'p': EX('bombay', 'x', "A long voyage east...\n\nBombay, India, 1919.", 'c22_paris_done', 'The clerk still has files for you.')}),
    'bombay': area(bombay(), BOMBAY, name='Bombay, India, 1919', sub='Truth-force in the rain', ambient='rain',
        scrolls=["Indian soldiers bore the brunt of Britain's war effort in East Africa and the Middle East.",
                 "The war forced Britain to let India build more industry, the largest in the colonized world.",
                 "Some young Bengalis formed secret societies and used bombs. The British crushed them before the war."],
        exits={'x': EX('paris', 'p', 'Back to Europe...\n\nParis, 1919.'),
               'p': EX('cairo', 'x', "West over the sea to the Nile...\n\nCairo, spring 1919.", 'c22_raj_done', 'Gandhi would like a word first.')}),
    'cairo': area(cairo(), CAIRO, name='Cairo, Egypt, 1919', sub='A country rises', ambient='dust',
        scrolls=["Britain took Egypt in 1882. Lord Cromer's reforms and irrigation works mostly enriched a small upper class.",
                 "The effendi, prosperous business and professional families, gave Egypt many of its nationalists.",
                 "When the war began, Britain declared Egypt a protectorate and put it under martial law."],
        exits={'x': EX('bombay', 'p', 'East to India...\n\nBombay.')}),
}


def quest(qid, title, start, *steps):
    q = {'id': qid, 'title': title, 'steps': [{'text': t, 'done': d} for d, t in steps]}
    if start: q['start'] = start
    return q


QUESTS = [
    quest('sar', 'The Spark', None, ('c22_ed_met', 'Meet the newspaper editor'), ('c22_causes>=3', 'Hear 3 pressures building up'),
          ('sides_played', 'Sort the alliances with the diplomat'), ('c22_news_job', 'Return to the editor'),
          ('c22_news_done', 'Carry 3 news bundles to the train'), ('c22_sar_done', 'Report to the editor')),
    quest('front', 'The Trench Line', 'c22_sar_done', ('c22_wf_met', 'Meet the British sergeant'), ('c22_supply_done', 'Carry 3 crates to the dugout'),
          ('trench_played', 'Run messages for the French runner'), ('c22_wf_done', 'Report to the sergeant')),
    quest('home', 'Total War', 'c22_wf_done', ('c22_home_met', 'Meet the munitions worker'), ('c22_shell_done', 'Load 3 shells on the wagon'),
          ('home_played', "Take the censor's stamp"), ('c22_home_done', 'Return to the munitions worker')),
    quest('paris', 'A Peace That Failed', 'c22_home_done', ('c22_paris_met', 'Meet the conference clerk'), ('c22_three>=3', 'Hear the big three'),
          ('peace_played', "Sort the clerk's files"), ('c22_pet>=3', 'Hear 3 who were turned away'), ('c22_paris_done', 'Report to the clerk')),
    quest('india', 'Truth-Force', 'c22_paris_done', ('c22_gandhi_met', 'Meet Gandhi'), ('c22_cloth_done', 'Carry 3 bundles of homespun'),
          ('raj_played', 'Lead the march'), ('c22_raj_done', 'Return to Gandhi')),
    quest('egypt', 'The Nile Rises', 'c22_raj_done', ('c22_cairo_met', 'Meet Hamida Khalil'), ('c22_griev>=3', 'Hear 3 grievances'),
          ('nile_played', "Help Sa'd Zaghlul"), ('c22_cairo_done', 'Return to Hamida')),
    quest('rift', 'Out of the Abyss', 'c22_ed_met', ('shards>=18', 'Collect 18 time shards'), ('never', 'Enter the rift in Cairo')),
]

VOCAB = [
    ('Franz Ferdinand', 'Austro-Hungarian heir whose assassination started the war'),
    ('Sarajevo', 'Bosnian city where the Archduke was shot in 1914'),
    ('Triple Entente', 'Alliance of Britain, France and Russia'),
    ('Central Powers', 'Alliance of Germany, Austria-Hungary and later the Ottomans'),
    ('Jingoism', 'Warlike nationalism popular before the war'),
    ('Western Front', 'Trench line from Belgium to Switzerland'),
    ('Eastern Front', "Most mobile front, where the tsar's armies broke"),
    ('Nicholas II', 'Russian tsar overthrown by revolution in 1917'),
    ('Total war', 'War that draws in whole societies, not just armies'),
    ('Gallipoli', 'Turkish victory over Australians and New Zealanders in 1915'),
    ('Armenian genocide', '1915 assault in which up to a million Armenians died'),
    ('Georges Clemenceau', 'French premier who wanted heavy German payments'),
    ('David Lloyd George', 'British prime minister during the war and peace talks'),
    ('Self-determination', 'Right of a people to choose its own government'),
    ('League of Nations', 'Peace organization made by the Versailles Treaty'),
    ('National Congress Party', "Led India's movement for independence"),
    ('B. G. Tilak', 'Built Indian nationalism on appeals to Hindu religion'),
    ('Satyagraha', "Gandhi's truth-force, strong but nonviolent protest"),
    ('Rowlatt Act', '1919 law that cut Indian rights such as a free press'),
    ('Dinshawai incident', '1906 clash that led to harsh British reprisals in Egypt'),
    ('Effendi', "Egypt's business and professional families"),
    ('Ayan', 'Great landlords of rural Egypt'),
    ('Wafd Party', 'Egyptian nationalist party born of a refused delegation'),
    ("Sa'd Zaghlul", "Leader of Egypt's Wafd Party"),
    ('Ataturk', 'Leader who built the Turkish republic'),
    ('Mandates', 'Lands Britain and France ruled under the League'),
    ('Balfour Declaration', '1917 British support for a Jewish homeland in Palestine'),
    ('Zionism', 'Movement for Jews to return to a Middle Eastern homeland'),
    ('Theodor Herzl', 'Founded the World Zionist Organization'),
    ('Négritude', 'Literary movement that celebrated African culture'),
    ('W. E. B. Du Bois', 'African American thinker who inspired African nationalists'),
]

TIMELINE = [('Congress Party formed', 1885), ('World Zionist Organization', 1897), ('Dinshawai incident', 1906),
    ('Morley-Minto reforms', 1909), ('World War I begins', 1914), ('Italy joins the Entente', 1915),
    ('United States enters the war', 1917), ('Armistice', 1918), ('Egypt rises in revolt', 1919),
    ('Egypt wins partial independence', 1922), ('Turkish republic', 1923)]

REGIONS = [('Sarajevo', 'Balkans'), ('Gavrilo Princip', 'Balkans'), ('Marne River', 'Western Europe'), ('Versailles', 'Western Europe'),
    ('Satyagraha', 'India'), ('Rowlatt Act', 'India'), ('B. G. Tilak', 'India'), ('Wafd Party', 'Egypt'), ('Dinshawai', 'Egypt'),
    ('Suez Canal', 'Egypt'), ('Gallipoli', 'Turkey'), ('Ataturk', 'Turkey'), ('Sharif of Mecca', 'Arabia'), ('Senghor', 'West Africa')]

CAUSE = [('Germany built a navy to rival Britain', 'Britain moved closer to France and Russia'),
    ('Russia vowed to support Serbia', 'The alliances turned a Balkan quarrel into a great war'),
    ('Germany planned to strike France through Belgium', 'Britain entered the war'),
    ('Machine guns and artillery favored defense', 'The Western Front became a stalemate'),
    ('Germany resumed unrestricted submarine warfare', 'The United States entered in 1917'),
    ('Men left factories to fight', 'Women took industrial jobs in great numbers'),
    ('Germany had no say in the treaty', 'Germans set out to reverse it'),
    ('Britain broke wartime promises to India', 'Gandhi led mass nonviolent protest'),
    ('Egyptian delegates were barred from Versailles', 'Mass revolt broke out in 1919'),
    ('Britain promised Palestine to two peoples', 'Hostility grew between Arabs and Zionists')]

A = lambda sprite, x, **k: dict({'sprite': sprite, 'x': x}, **k)
PR = lambda kind, x, **k: dict({'kind': kind, 'x': x}, **k)
B = lambda at, do, **k: dict({'at': at, 'do': do}, **k)
HEROES = [A('hero_knight', 150, hidden=True), A('hero_archer', 210, hidden=True),
          A('hero_mage', 270, hidden=True, flip=True), A('hero_healer', 330, hidden=True, flip=True)]


def shot(bg, lines, actors, **k):
    return dict({'bg': bg, 'actors': actors, 'lines': [l if isinstance(l, dict) else {'text': l} for l in lines],
                 'cam': {'from': [190, 104, 1.2], 'to': [290, 104, 1.2], 'dur': 8500}}, **k)


CUTSCENES = {
    'intro': [
        shot('city', ['Europe has split into two armed camps, rivals in colonies, warships and armies.',
                      'Then a shot in Sarajevo kills the heir to the Austro-Hungarian throne.'],
             [A('c22_student', 200, id='stu'), A('c22_editor', 280, id='ed', flip=True)], time='smoke', title='Descent into the Abyss', sub='Sarajevo, July 1914'),
        shot('storm', ['One power mobilizes, then another. Within weeks the great powers and their empires are at war.'],
             [A('c22_german', 190, id='g'), A('c22_french', 290, id='f', flip=True)], time='dark', cut='wipe', title='The alliances lock', sub='August 1914',
             props=[PR('cannon', 130), PR('cannon', 350, flip=True)]),
        shot('battle', ['Most expected a short war. Instead millions dig into the mud.',
                        {'text': 'Above the wire a rift tears open, and the heroes fall into the trenches of time.', 'do': [B(0, 'flash', color=0xc9b8ff)]}],
             [A('c22_sergeant', 210, id='s'), A('c22_african', 270, id='a', flip=True)], time='smoke', cut='wipe', title='Stalemate', sub='The Western Front'),
    ],
    'outro': [
        shot('desert', ['The war drained Europe and lifted the United States and Japan.',
                        'The winners kept their empires for now, but the fight to end them had gathered strength.'],
             [A('c22_gandhi', 200, id='gan'), A('c22_hamida', 250, id='ham'), A('c22_zaghlul', 300, id='zag', flip=True)],
             time='dusk', title='A world shaken', sub="Europe's grip begins to slip"),
        {'bg': 'seanight', 'weather': 'stars',
         'cam': {'from': [240, 100, 1.1], 'to': [240, 90, 1.25], 'dur': 4000},
         'props': [PR('rift', 240, id='rift', y=82, open=True)],
         'actors': [dict(h, hidden=False) for h in HEROES],
         'beats': [B(900, 'hop', who='hero*'), B(1300, 'rift', prop='rift', close=True), B(2400, 'flash', color=0xc9b8ff)],
         'lines': [{'text': 'The rift closes over the Nile. Many of those promises are still waiting.'}]}],
}

CHAPTER = {
    'id': 'ch22-world-war-one',
    'title': 'Chapter 22: Descent into the Abyss: World War I and the Crisis of the European Global Order',
    'boss': {'name': 'The Endless Stalemate', 'hp': 2400, 'sprite': 'c22_stalemate',
             'bullets': {'rain': 'c22_b_shell', 'side': 'c22_b_wire', 'aimed': 'c22_b_shot', 'fan': 'c22_b_gas'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'World War I', 'start': 'sarajevo', 'shardsNeeded': 18, 'zoom': 1.5, 'music': 'europe',
        'gateAt': 'the south-east corner of Cairo', 'module': 'chapters/ch22/mod.js',
        'intro': 'Find 18 time shards to open the rift. Start with the newspaper editor. Follow the gold arrow. Press J for your journal.',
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


MOD_FLAGS = {'never', 'carrying', 'c22_news_done', 'c22_supply_done', 'c22_shell_done', 'c22_cloth_done',
             'sides_played', 'trench_played', 'home_played', 'peace_played', 'raj_played', 'nile_played',
             'c22_news_n', 'c22_supply_n', 'c22_shell_n', 'c22_cloth_n'}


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
        for n in a['c22']['people']:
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
        d.get('shards', 0) for a in AREAS.values() for n in a['c22']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < CHAPTER['world']['shardsNeeded'] + 1: errs.append(f'only {available} shards for {CHAPTER["world"]["shardsNeeded"]} needed')
    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c22']['people']} for aid, a in AREAS.items()}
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
        for n in a['c22']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c = a['c22']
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
