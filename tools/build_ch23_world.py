"""Builds data/chapters/ch23-between-the-wars.json.

Every place, person and fact follows Chapter 23 of Stearns, World
Civilizations, in our own words.    python tools/build_ch23_world.py

The "c23" block of each area is read only by src/chapters/ch23: walls (kind,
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
OUT = 'ch23-between-the-wars.json'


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
# 1. New York, 1928: neon, jazz and a skyscraper craze
# ==========================================================================

def jazz():
    m = Map(42, 28)
    m.rect(1, 13, 40, 3, ':'); m.rect(19, 1, 3, 12, ':'); m.rect(19, 16, 3, 11, ':')
    m.rect(1, 12, 40, 1, ','); m.rect(1, 16, 40, 1, ',')
    m.frame('brown', gaps=side(41, (13, 14, 15)))
    m.exit('p', side(41, (13, 14, 15)))
    m.deco('c23_tower', 9, 8, half=4, up=6)
    m.deco('c23_studio', 31, 7, half=4, up=4)
    m.deco('c23_club', 9, 23, half=4, up=3)
    m.deco('c23_theater', 30, 23, half=4, up=3)
    m.deco('c23_showroom', 38, 23, half=2, up=2)
    for r in ((1, 1, 3, 3), (15, 1, 3, 4), (24, 1, 2, 3), (38, 1, 3, 4), (1, 19, 2, 4), (15, 22, 3, 3), (24, 22, 1, 3)):
        m.wall('brown', *r)
    for x, y in ((17, 11), (23, 11), (17, 17), (23, 17), (5, 11), (35, 11)): m.deco('c23_lamp', x, y)
    m.deco('c23_stand', 16, 8)
    m.deco('c23_hydrant', 27, 11); m.deco('c23_hydrant', 12, 17)
    m.flat('c23_manhole', (8, 14), (28, 14), (20, 5), (20, 21))
    m.flat('c23_ticker', (6, 17), (33, 12), (18, 19), (26, 10))
    m.move('car', 2, 14, 38); m.move('car', 38, 15, 2)
    m.deco('c23_parked', 8, 13, half=1); m.deco('c23_parked', 31, 13, half=1)   # parked by the kerb
    m.move('neon', 9, 19); m.move('neon', 30, 19); m.move('neon', 38, 20)
    m.move('notes', 11, 19); m.move('beam', 30, 19)
    m.move('crowd', 3, 18, ['c23_dancer', 14]); m.move('crowd', 38, 17, ['c23_clerk', 26])
    m.who('host', 31, 10); m.who('jazz', 13, 19); m.who('flapper', 5, 18); m.who('painter', 13, 10)
    m.who('ford', 37, 19); m.who('senator', 26, 5); m.who('usher', 27, 19)
    m.put(2, 5, '*'); m.put(39, 6, '*'); m.put(2, 26, '*')
    m.put(20, 18, '@')
    m.stations = [{'at': [31, 9], 'name': 'the radio studio', 'id': 'studio'}]
    return m


JAZZ = dict([
    P('host', 'Radio Host', 'c23_host',
      S(["You're on the air! New York, 1928. The war is over and America is booming.",
         "Europe came out of the war tired and in debt. Here, factories and new companies grow every year.",
         "Meet the jazz player, the modern young woman and the painter. They are the sound of the new age."], ['!c23_ny_met'],
        'After World War I the US economy boomed. Big corporations added research and development, and the first commercial radio station opened in Pittsburgh in 1922.', 'c23_ny_met'),
      T(["You heard them all. Now the Ford worker by the car showroom has a puzzle for you."], ['c23_boom>=3', '!line_played'], True),
      S(["Speed and sameness, that's the age. Now my show needs music.",
         "Fetch three jazz records from the club, and bring them up to the studio door."], ['line_played', '!c23_rec_job'], flag='c23_rec_job'),
      S(["Records spinning, the whole city dancing. And under it all, a stock market climbing higher and higher.",
         "Take this. It fell out of the sky into my microphone."], ['c23_rec_done', '!c23_ny_done'],
        'The 1920s brought a skyscraper craze to New York in 1928 and 1929. Much of the boom ran on loans and on stock prices pushed far too high.', 'c23_ny_done', shard=1),
      T(["Three voices of the new age first. The club, the young woman, the painter."], ['c23_ny_met', 'c23_boom<3']),
      T(["Three records from the club, then up to the studio."], ['c23_rec_job', '!c23_rec_done']),
      T(["Radio sends one voice into a million homes at once. Think about what that could do."])),
    P('jazz', 'Jazz Trumpeter', 'c23_jazz',
      heard('jazz', ["This music was born in the African American South. Now it plays in Paris and Berlin too.",
                     "America sends its new sounds over the ocean, along with its movies."], ['c23_ny_met'],
            'Jazz spread from the African American South to Europe. American culture, from jazz to Hollywood films, began to win a worldwide audience.', 'c23_boom'),
      *give('records', "Three of my best records. The studio is across the avenue. Don't scratch them!", 'c23_rec_job', 'c23_rec_done'),
      T(["Listen. That's the sound of a new century."])),
    P('flapper', 'Modern Young Woman', 'c23_flapper',
      heard('flapper', ["I go to nightclubs, I smoke in public and I dance the newest crazes.",
                        "And now women vote in Germany, Britain, the United States and Turkey."], ['c23_ny_met'],
            'Middle-class women after the war went out more freely, to nightclubs and dances. Women won the vote in Germany, Britain, the United States and Turkey.', 'c23_boom'),
      T(["Some people call us shocking. We call it living."])),
    P('painter', 'European Painter', 'c23_painter',
      heard('painter', ["In Paris, Picasso leads a style we call cubism. The world is broken into geometric shapes.",
                        "Science broke things up too. Einstein's relativity changed how we see space and time."], ['c23_ny_met'],
            'Artists led by Picasso created cubism, built of geometric shapes. In science, Einstein\'s theory of relativity won him a Nobel Prize in 1921.', 'c23_boom'),
      T(["Old rules in art, science and music are breaking. Exciting, and a little frightening."])),
    P('ford', 'Ford Worker', 'c23_ford',
      S(["Come help on the line! Since 1913 Ford moves the cars past us on conveyor belts.",
         "Each of us does one small task, over and over. Try to keep up."], ['c23_boom>=3', '!line_played'], mod='game:line'),
      T(["Cars got cheap enough for workers to buy. The method spread to Europe, Japan and even Russia."], ['line_played']),
      T(["The radio host is looking for help. Go and say hello first."])),
    P('senator', 'US Senator', 'c23_senator',
      S(["We said no to the Treaty of Versailles. The United States will not join the League of Nations.",
         "Let Europe sort out its own troubles. That's my view."], ['c23_ny_met', '!c23_senator_met'],
        'The US Senate rejected the Versailles treaty and the League of Nations. For two decades the United States held to isolationism, while a Red Scare hunted suspected communists.', 'c23_senator_met'),
      T(["They say there are communists everywhere now. People are frightened of their own neighbors."])),
    P('usher', 'Movie Palace Usher', 'c23_usher',
      quiz(["By 1920 Hollywood was the film capital of the world. Want a ticket? Answer me this first."], ['c23_ny_met', '!c23_q1'], 'c23_q1', "Right! Here's your ticket. It glows a bit."),
      T(["Stars come from all over the world to make films in Hollywood."])),
])


# ==========================================================================
# 2. Mexico, 1910s to 1930s: sugar fields, a railroad and a painted wall
# ==========================================================================

def mexico():
    m = Map(44, 28)
    m.rect(2, 2, 16, 8, 'f')
    m.rect(1, 20, 42, 2, 'r')
    m.rect(19, 11, 7, 6, ',')
    m.frame('adobe', gaps=side(0, (13, 14)) + side(43, (13, 14)))
    m.exit('x', side(0, (13, 14))); m.exit('p', side(43, (13, 14)))
    m.wall('fence', 1, 10, 8, 1); m.wall('fence', 11, 10, 8, 1); m.wall('fence', 18, 1, 1, 9)
    m.deco('c23_hacienda', 31, 6, half=5, up=3)
    m.deco('c23_kiosk', 22, 13, half=1, up=1)
    m.deco('c23_muralwall', 10, 17, half=4, up=2)
    m.deco('c23_depot', 34, 18, half=3, up=2)
    m.deco('c23_shop', 20, 25, half=2, up=1)
    for r in ((23, 2, 2, 3), (38, 2, 4, 3), (2, 13, 3, 2), (40, 16, 2, 2), (27, 24, 4, 2), (6, 24, 3, 2)):
        m.wall('adobe', *r)
    for x, y in ((14, 13), (27, 10), (36, 11), (3, 18), (37, 25), (12, 25)): m.deco('c23_cactus', x, y)
    m.deco('c23_well', 29, 15)
    m.flat('c23_crack', (6, 15), (25, 18), (39, 9), (16, 22), (33, 26))
    m.flat('c23_hay', (4, 11), (14, 11), (22, 8))
    m.move('train', 2, 20, 41); m.move('leaves', 8, 4); m.move('leaves', 14, 7)
    m.move('flag', 22, 11)
    m.move('crowd', 2, 23, ['c23_rider', 15]); m.move('crowd', 41, 12, ['c23_campesino', 30])
    m.who('zapatista', 12, 12); m.who('soldadera', 30, 19); m.who('printer', 24, 25); m.who('officer', 39, 23)
    m.who('muralist', 10, 18); m.who('singer', 22, 15); m.who('agrarian', 9, 11)
    m.put(2, 26, '*'); m.put(41, 7, '*'); m.put(41, 26, '*')
    m.coop('ejido', (9, 6), [(4, 3), (16, 3), (5, 8)], name='the land survey', holdName='the survey pole', targetName='stake',
           roles=['Hold the pole', 'Set the stakes'], start='c23_ejido_job', done='c23_coop_ejido_done', owner='agrarian',
           note='Under Lázaro Cárdenas, 1934 to 1940, Mexico handed out over 40 million acres, mostly as ejidos, communal farmland held by villages.')
    return m


MEXICO = dict([
    P('zapatista', 'Zapatista Farmer', 'c23_zapatista',
      S(["Mexico. For decades Porfirio Díaz ruled, and he sold our mines and railroads to foreign companies.",
         "In Morelos the sugar estates swallowed our village lands. Zapata gave us a cry: Land and Liberty!",
         "Talk to the printer, the soldadera and the officer. They saw the revolution from other sides."], ['!c23_mx_met'],
        'Díaz ruled Mexico from 1876, giving foreigners rights to mines and railroads. In Morelos, Emiliano Zapata led villagers whose lands sugar estates had taken, under the cry Land and Liberty.', 'c23_mx_met'),
      S(["The land is ours again, and the children learn to read in the village schools.",
         "Take this shard. It grew out of the field like a seed."], ['c23_coop_ejido_done', 'demands_played', '!c23_mx_done'],
        'Mexico\'s revolution cost about 1.5 million lives. It produced the Constitution of 1917 and later a single ruling party, the PRI, whose presidents served one six-year term.', 'c23_mx_done', shard=1),
      T(["Hear the printer, the soldadera and the officer first."], ['c23_mx_met', 'c23_rev<3']),
      T(["The muralist by the painted wall wants help. So does the land officer by the fields."], ['c23_rev>=3', '!c23_mx_done']),
      T(["Tierra y Libertad. Land and Liberty."])),
    P('printer', 'Printer', 'c23_printer',
      heard('printer', ["In 1910 Díaz was 80 and still rigging elections. Madero ran against him and got arrested.",
                        "So Madero called for revolt. By 1911 Díaz was gone. Then in 1913 Madero was murdered in a coup."], ['c23_mx_met'],
            'Francisco Madero challenged Díaz in 1910, was jailed and called for revolt. Díaz fell in 1911. In 1913 a coup killed Madero and General Huerta took power.', 'c23_rev'),
      T(["Huerta had the landowners, the army and the foreign companies. He was still out by 1914."])),
    P('soldadera', 'Soldadera', 'c23_soldadera',
      heard('soldadera', ["The trains carry the armies, and we ride with them. We cook, we nurse, and sometimes we fight.",
                          "Up north Pancho Villa leads cowboys, railroad men and small farmers. He was a bandit once!"], ['c23_mx_met'],
            'Railroads moved whole armies, along with soldaderas, women who traveled with the troops and sometimes took up arms. In the north, Pancho Villa led farmers, railroaders and cowboys.', 'c23_rev'),
      T(["A train is a moving town in this war."])),
    P('officer', 'Obregón\'s Officer', 'c23_officer',
      heard('officer', ["General Obregón studied the war in Europe. Machine guns and trenches beat Villa's cavalry in 1915.",
                        "The United States seized Veracruz in 1914 and later chased Villa. They never caught him."], ['c23_mx_met'],
            'Álvaro Obregón used machine guns and trenches to defeat Villa\'s cavalry in 1915, and became president in 1920. The US seized Veracruz in 1914 and failed to capture Villa.', 'c23_rev'),
      T(["The 1917 Constitution promised land reform, limits on foreign owners and rights for workers."])),
    P('muralist', 'Muralist', 'c23_muralist',
      S(["The new government pays artists like Rivera and Orozco to paint the walls of public buildings.",
         "My wall shows what each side fought for. Help me paint each demand under the right banner."], ['c23_rev>=3', '!demands_played'], mod='game:demands'),
      T(["Murals for everyone, not just the rich in their galleries. Our history, painted where people walk."], ['demands_played']),
      T(["Talk to people around the plaza first. Then come and paint with me."])),
    P('agrarian', 'Land Officer', 'c23_agrarian',
      S(["It's the 1930s and President Cárdenas is giving land back to the villages. These fields become an ejido.",
         "Help me survey it. One of us holds the survey pole, the other runs to set the three stakes."], ['c23_rev>=3', '!c23_ejido_job'], flag='c23_ejido_job'),
      S(["The ejido is marked. These fields now belong to the whole village. Here, take this."], ['c23_coop_ejido_done', '!c23_ejido_paid'],
        'An ejido is farmland held in common by a village. Land reform was the heart of the Mexican Revolution\'s promise.', 'c23_ejido_paid', shard=1),
      T(["Stand on the pole spot to hold it. With a friend, one holds while the other sets stakes. Alone, wedge it and run."], ['c23_ejido_job', '!c23_coop_ejido_done']),
      T(["Talk to people around the plaza first. Then the land waits for you."])),
    P('singer', 'Corrido Singer', 'c23_singer',
      quiz(["I sing corridos, ballads about heroes and battles. Answer me one and I'll sing you a gift."], ['c23_mx_met', '!c23_q2'], 'c23_q2', "Bravo! Here, a shard for your song."),
      T(["Not everyone loved the revolution. The Cristeros, farmers backed by the church, fought against it."])),
])


# ==========================================================================
# 3. Russia, 1917 to 1924: a frozen city of canals and red banners
# ==========================================================================

def russia():
    m = Map(42, 28, fill='s')
    m.rect(1, 9, 40, 2, '~')
    for bx in (8, 31):
        m.rect(bx, 9, 3, 2, 'v')
    m.rect(12, 12, 18, 6, ',')
    m.rect(1, 21, 40, 1, 'r')
    m.frame('granite', gaps=side(0, (18, 19)) + side(41, (18, 19)))
    m.exit('x', side(0, (18, 19))); m.exit('p', side(41, (18, 19)))
    m.wall('rail', 1, 8, 7, 1); m.wall('rail', 11, 8, 20, 1); m.wall('rail', 34, 8, 7, 1)
    m.wall('rail', 1, 11, 7, 1); m.wall('rail', 11, 11, 20, 1); m.wall('rail', 34, 11, 7, 1)
    m.deco('c23_palace', 21, 6, half=7, up=4)
    m.deco('c23_bakery', 7, 16, half=2, up=2)
    m.deco('c23_soviet', 33, 16, half=4, up=3)
    m.deco('c23_church', 4, 6, half=2, up=3)
    m.deco('c23_stall', 13, 25, half=1); m.deco('c23_stall', 18, 25, half=1)
    m.deco('c23_cart', 27, 25, half=1)
    for r in ((36, 2, 4, 4), (1, 23, 3, 3), (37, 23, 3, 3), (22, 23, 2, 2)):
        m.wall('granite', *r)
    for x, y in ((12, 13), (29, 13), (12, 17), (29, 17)): m.deco('c23_slamp', x, y)
    m.flat('c23_drift', (5, 13), (24, 19), (38, 20), (16, 3), (31, 26))
    m.flat('c23_leaflet', (20, 14), (25, 16), (9, 19))
    m.move('flag', 30, 13); m.move('flag', 36, 13); m.move('snow', 0, 0)
    m.move('tram', 2, 21, 39)
    m.move('crowd', 3, 18, ['c23_babushka', 10]); m.move('crowd', 39, 19, ['c23_redguard', 24])
    m.who('queue', 10, 17); m.who('minister', 21, 7); m.who('bolshevik', 33, 18); m.who('redarmy', 36, 22)
    m.who('nep', 26, 26); m.who('clerk', 5, 26); m.who('teacher', 20, 13)
    m.put(2, 2, '*'); m.put(39, 26, '*'); m.put(11, 2, '*')
    m.stations = [{'at': [16, 26], 'name': 'the market stalls', 'id': 'market'}]
    return m


RUSSIA = dict([
    P('queue', 'Woman in the Bread Line', 'c23_queue',
      S(["St. Petersburg, March 1917. No bread again! We workers struck, and the women rioted for food.",
         "Soldiers would not shoot us. Our soviet, a council of workers, took over the city. The tsar gave up his throne!",
         "Now a new government sits in the palace. Go and ask them what happens next."], ['!c23_ru_met'],
        'In March 1917 strikes and food riots broke out in St. Petersburg. A council of workers called a soviet took over the city, and the tsar abdicated.', 'c23_ru_met'),
      S(["Land for the peasants, bread in the shops. It took years and a civil war.",
         "This bright stone was frozen into the ice. It's yours."], ['c23_grain_done', '!c23_ru_done'],
        'Russia\'s revolution moved from a liberal government to the Bolsheviks, through civil war, to the NEP. In 1923 a new constitution made the USSR, with Moscow as capital.', 'c23_ru_done', shard=1),
      T(["The minister by the palace first. Then the man at the soviet hall."], ['c23_ru_met', '!c23_minister_met']),
      T(["The peasant by the cart could use a hand with her grain."], ['soviet_played', '!c23_grain_done']),
      T(["Bread, peace and land. That's all we ever asked."])),
    P('minister', 'Provisional Minister', 'c23_minister',
      S(["I serve the provisional government under Kerensky. We are liberals, and we keep our promises to our allies.",
         "So the war goes on, and land reform must wait. The people will understand. Won't they?"], ['c23_ru_met', '!c23_minister_met'],
        'A liberal provisional government ruled for eight months after the tsar fell. Led at the end by Kerensky, it kept Russia in the war and held back land reform.', 'c23_minister_met'),
      T(["The soldiers are deserting and the peasants are taking land on their own. This is not going well."])),
    P('bolshevik', 'Bolshevik Organizer', 'c23_bolshevik',
      S(["Lenin's Bolsheviks are organized in small, tight cells. In November we took power.",
         "So much happened so fast. Put it in the right order for me, comrade."], ['c23_minister_met', '!soviet_played'], mod='game:soviet'),
      T(["We made a hard peace with Germany and gave up much land. Then we shut the elected parliament."], ['soviet_played']),
      T(["Hear what the provisional government has to say first. Then come to me."])),
    P('redarmy', 'Red Army Soldier', 'c23_redarmy',
      S(["Civil war, 1918 to 1921! Tsarist generals and armies from Britain, France, the US and Japan came against us.",
         "Trotsky built our Red Army. A humble man with talent can rise to command here."], ['c23_ru_met', '!c23_red_met'],
        'From 1918 to 1921 the Bolsheviks fought a civil war against tsarist generals, minorities and foreign forces. Trotsky built the Red Army, promoting able men from humble backgrounds.', 'c23_red_met'),
      T(["We won. The land went to the peasants and the factories went to the state."])),
    P('nep', 'Peasant Trader', 'c23_nep',
      S(["The war wrecked everything. So in 1921 Lenin gave us the New Economic Policy.",
         "Small shops and peasant farms are allowed again. Carry three sacks of my grain to the market stalls."], ['soviet_played', '!c23_grain_job'], flag='c23_grain_job'),
      *give('grain', "Here's a sack. The stalls are just along the snow. I get to sell what I grow!", 'c23_grain_job', 'c23_grain_done'),
      T(["Food production is back on its feet. For now."], ['c23_grain_done']),
      T(["Times are hard. Ask the man at the soviet hall what the new rulers plan."])),
    P('clerk', 'Moscow Shop Clerk', 'c23_clerk',
      S(["I work at GUM, the state store on Red Square in Moscow. Everything for Everybody, says the sign!",
         "We call ourselves workers of the counter. The shelves? Mostly empty. The service? Slow."], ['c23_ru_met', '!c23_gum_met'],
        'GUM, the state department store on Red Square, advertised that it had everything you need. In practice supplies were poor and service was slow.', 'c23_gum_met'),
      T(["Lenin died in 1924. Stalin, the man of steel, rose after him. People whisper about the police."])),
    P('teacher', 'Literacy Teacher', 'c23_teacher',
      quiz(["In the mid-1920s everyone is learning: youth groups, women's groups, workers. Are you? Answer this."], ['c23_ru_met', '!c23_q3'], 'c23_q3', "Excellent, comrade student! Take this."),
      T(["Teaching people to read is the most hopeful work in Russia right now."])),
])


# ==========================================================================
# 4. China, 1919 to 1934: lanes, lanterns and a river port
# ==========================================================================

def china():
    m = Map(42, 28)
    m.rect(1, 23, 40, 4, '~')
    m.rect(1, 22, 40, 1, '=')
    m.rect(1, 11, 40, 2, ',')
    m.rect(19, 1, 4, 22, ',')
    m.frame('tile', gaps=side(0, (11, 12)) + side(41, (11, 12)))
    m.exit('x', side(0, (11, 12))); m.exit('p', side(41, (11, 12)))
    m.deco('c23_univ', 10, 6, half=4, up=3)
    m.deco('c23_yamen', 31, 6, half=5, up=3)
    m.deco('c23_teahouse', 30, 17, half=3, up=2)
    for r in ((1, 14, 4, 3), (8, 15, 5, 3), (14, 18, 4, 3), (35, 14, 5, 2), (24, 1, 2, 2), (1, 1, 3, 2)):
        m.wall('lane', *r)
    for x, y in ((18, 10), (23, 10), (18, 13), (23, 13), (34, 20), (26, 20)): m.deco('c23_lantern', x, y)
    m.deco('c23_willow', 3, 20); m.deco('c23_willow', 38, 9)
    m.flat('c23_petals', (6, 12), (28, 11), (35, 18), (12, 20))
    m.flat('c23_flyer', (20, 4), (21, 16), (9, 12), (30, 12))
    m.move('junk', 4, 24, 37); m.move('junk', 36, 25, 6)
    m.move('flag', 27, 9); m.move('flag', 35, 9)
    m.move('crowd', 2, 11, ['c23_marcher', 16]); m.move('crowd', 40, 12, ['c23_coolie', 26])
    m.who('student', 14, 11); m.who('guard', 31, 9); m.who('li', 6, 9); m.who('merchant', 37, 17)
    m.who('cadet', 25, 15); m.who('peasant', 4, 19); m.who('veteran', 12, 21)
    m.put(2, 4, '*'); m.put(39, 2, '*'); m.put(39, 21, '*')
    m.coop('meeting', (30, 19), [(2, 9), (39, 13), (16, 7)], name='the secret meeting', holdName='the lamp in the window', targetName='delegate',
           roles=['Watch the lamp', 'Fetch the delegates'], start='c23_meet_job', done='c23_coop_meeting_done', owner='li',
           note='In the summer of 1921 a handful of leaders met in secret in Shanghai, watched by the local warlord\'s agents, and founded the Communist Party of China.')
    return m


CHINA = dict([
    P('student', 'May Fourth Student', 'c23_student',
      S(["May 4, 1919! At Versailles the powers gave Germany's lands in China to Japan. We were their allies too!",
         "We march, we strike, we boycott Japanese goods. We want democracy, simpler writing so all can read, and freedom for women.",
         "Talk to the warlord's guard, the merchant and the peasant. China has many would-be masters."], ['!c23_cn_met'],
        'On May 4, 1919, students and nationalists protested in many Chinese cities after Versailles gave Germany\'s concessions in China to Japan. Protests grew into strikes and boycotts.', 'c23_cn_met'),
      S(["The communists survived, and Japan's invasions are coming. China's revolution is far from over.",
         "Take this shard. May it light your road."], ['march_played', 'c23_coop_meeting_done', '!c23_cn_done'],
        'In the 1930s Japan\'s invasions of China forced Chiang to ally with the communists, and gave the communists a new advantage.', 'c23_cn_done', shard=1),
      T(["The guard, the merchant and the peasant. Then the teacher by the university."], ['c23_cn_met', 'c23_cn<3']),
      T(["Professor Li needs a lookout. And the old marcher by the river has a story to tell."], ['c23_cn>=3', '!c23_cn_done']),
      T(["Down with the old Confucian rules! Long live the new youth!"])),
    P('guard', 'Warlord\'s Guard', 'c23_guard',
      heard('guard', ["The emperor is gone since 1912. Now the generals rule, each in his own region. Mine is the strongest.",
                      "Yuan Shikai wanted to be emperor himself. Japan sent him Twenty-One Demands in 1915. He fell anyway."], ['c23_cn_met'],
            'After the Qing fell in 1912, regional warlords dominated China. Yuan Shikai hoped to found a new dynasty, but Japan\'s Twenty-One Demands and rival warlords brought him down by 1916.', 'c23_cn'),
      T(["Move along. Students make my general nervous."])),
    P('merchant', 'Coastal Merchant', 'c23_merchant',
      heard('merchant', ["We bankers and merchants of the coast pay for whoever might win. Generals, politicians, Sun Yat-sen.",
                         "Sun's Nationalist Party, the Guomindang, has Soviet advisors and a new military school at Whampoa."], ['c23_cn_met'],
            'Sun Yat-sen reorganized his followers as the Guomindang, or Nationalist Party. With Soviet help it founded the Whampoa Military Academy in 1924, first headed by Chiang Kai-shek.', 'c23_cn'),
      T(["Money talks, even in a revolution."])),
    P('peasant', 'Tenant Farmer', 'c23_peasant',
      heard('peasant', ["Nine of every ten Chinese are peasants like me. The landlords take, the canals crumble, famine comes.",
                        "Those clever men in the cities talk of politics. Who talks of us?"], ['c23_cn_met'],
            'Peasants were 90 percent of China\'s people and suffered from famine, disease and greedy landlords. Mao Zedong came to believe revolution must rest on the peasants.', 'c23_cn'),
      T(["A young man called Mao listened to us once. He grew up on a farm, you know."])),
    P('li', 'Professor Li Dazhao', 'c23_li',
      S(["I run a Marxist study circle at the university. I say China's peasants, not just workers, will lead the change.",
         "Summer 1921. Leaders meet in secret to found a party, and the warlord's agents are watching.",
         "One of us must keep the lamp in the window lit. The other must bring three delegates safely here."], ['c23_cn>=3', '!c23_meet_job'], flag='c23_meet_job'),
      S(["All three arrived unseen. The Communist Party of China is born, very small for now. Take this."], ['c23_coop_meeting_done', '!c23_meet_paid'],
        'Li Dazhao led a Marxist study circle at Beijing University. Unlike Lenin, he saw the peasants as the leaders of revolution. Young Mao Zedong joined his circle.', 'c23_meet_paid', shard=1),
      T(["Stand by the lamp at the teahouse to keep it lit. A friend can fetch the delegates. Alone, light it and run."], ['c23_meet_job', '!c23_coop_meeting_done']),
      T(["Talk to people in the streets first. I must know you can be trusted."])),
    P('cadet', 'Whampoa Cadet', 'c23_cadet',
      S(["I trained at Whampoa under Chiang Kai-shek. After Sun died in 1925, Chiang marched north and beat the warlords.",
         "Then in 1927 in Shanghai he turned on the communists. Many workers were killed."], ['c23_cn_met', '!c23_cadet_met'],
        'After Sun Yat-sen died in 1925, Chiang Kai-shek took over the Nationalists, marched north and took Shanghai in 1927. He then turned on the communists in a brutal massacre there.', 'c23_cadet_met'),
      T(["Chiang is master of China in name. The warlords still keep their own armies."])),
    P('veteran', 'Long March Veteran', 'c23_veteran',
      S(["1934. Chiang's armies surrounded our base. So Mao led 90,000 of us on a Long March to the northwest.",
         "Mountains, rivers, hunger. Lead the march with me and see how far you get."], ['c23_cn>=3', '!march_played'], mod='game:march'),
      T(["The march made Mao our leader. We felt we could never be beaten."], ['march_played']),
      T(["Hear the people of the city first, young one."])),
])


# ==========================================================================
# 5. The Great Depression, 1929 to 1936: a shut bank and a busy work site
# ==========================================================================

def crash():
    m = Map(42, 28)
    m.rect(1, 12, 40, 2, ':'); m.rect(1, 11, 40, 1, ','); m.rect(1, 14, 40, 1, ',')
    m.rect(24, 17, 16, 9, 'd')
    m.rect(2, 19, 16, 7, 'm')
    m.frame('brick', gaps=side(0, (12, 13)) + side(41, (12, 13)))
    m.exit('x', side(0, (12, 13))); m.exit('p', side(41, (12, 13)))
    m.deco('c23_bank', 10, 6, half=5, up=3)
    m.deco('c23_soup', 30, 6, half=4, up=3)
    m.deco('c23_crane', 37, 19, half=1, up=2)
    for x, y in ((4, 21), (9, 24), (14, 21)): m.deco('c23_shack', x, y, half=1)
    for r in ((17, 1, 3, 4), (37, 1, 3, 3), (20, 17, 3, 3), (1, 16, 2, 2)):
        m.wall('brick', *r)
    m.wall('scaffold', 24, 16, 6, 1); m.wall('scaffold', 33, 16, 7, 1)
    for x, y in ((5, 10), (17, 10), (25, 10), (36, 10)): m.deco('c23_lamp', x, y)
    m.deco('c23_beams', 27, 24, half=1)
    m.flat('c23_ticker', (8, 9), (13, 12), (22, 15), (35, 8))
    m.flat('c23_fire', (8, 21))
    m.move('smoke', 8, 20); m.move('smoke', 13, 23)
    m.move('car', 39, 12, 2)
    m.deco('c23_parked', 9, 13, half=1); m.deco('c23_parked', 28, 13, half=1)
    m.move('crowd', 24, 9, ['c23_jobless', 36]); m.move('crowd', 2, 15, ['c23_jobless', 17])
    m.who('broker', 10, 8); m.who('farmer', 21, 9); m.who('german', 6, 17); m.who('swede', 21, 16)
    m.who('foreman', 30, 18); m.who('grower', 16, 23); m.who('kid', 28, 9); m.who('mayor', 38, 15)
    m.put(2, 2, '*'); m.put(39, 26, '*'); m.put(22, 2, '*')
    m.coop('crane', (34, 20), [(26, 19), (31, 25), (38, 24)], name='the New Deal crane', holdName='the crane brake', targetName='beam spot',
           roles=['Hold the brake', 'Guide the beams'], start='c23_crane_job', done='c23_coop_crane_done', owner='foreman',
           note='Under the New Deal many unemployed Americans were given jobs on public works projects, building roads, dams and public buildings.')
    return m


CRASH = dict([
    P('broker', 'Ruined Broker', 'c23_broker',
      S(["October 1929. The New York stock market crashed. Prices had been pushed far too high, and then everyone sold.",
         "The banks had bet on stocks too. This one shut its doors with people's savings inside.",
         "Talk to the farmer, the German worker and the coffee grower. It's not just us."], ['!c23_cr_met'],
        'In October 1929 the New York stock market collapsed. Banks that had invested in stocks failed and took their depositors\' savings down with them.', 'c23_cr_met'),
      S(["Jobs, benefits, a safety net. It didn't end the Depression, but people trust the government again.",
         "My last good investment. A shard. Take it."], ['budget_played', 'c23_coop_crane_done', '!c23_cr_done'],
        'The New Deal did not end the Depression, which lasted until wartime spending in the early 1940s. But it restored most Americans\' trust in their political system.', 'c23_cr_done', shard=1),
      T(["The farmer, the German worker, the coffee grower. Hear them first."], ['c23_cr_met', 'c23_hard<3']),
      T(["The mayor wants advice, and the foreman needs a crew on the work site."], ['c23_hard>=3', '!c23_cr_done']),
      T(["Up to a third of factory workers in the West lost their jobs. Imagine that."])),
    P('farmer', 'Struggling Farmer', 'c23_farmer',
      heard('farmer', ["The war made us grow more food than ever. We borrowed money for machines.",
                       "Now everyone grows too much. Prices fell, and I can't pay my debts."], ['c23_cr_met'],
            'Farmers in Europe and North America faced overproduction and low prices through the 1920s. Many had borrowed to buy equipment and could not repay.', 'c23_hard'),
      T(["My children left for the city. There's no work there either."])),
    P('german', 'German Worker', 'c23_german',
      heard('german', ["American banks called back their loans. Then our banks in Germany and Austria failed.",
                       "Six million Germans have no work. People want someone strong to fix it, whatever the cost."], ['c23_cr_met'],
            'Key banks in Austria and Germany failed after the US crash. By the early 1930s Germany had six million unemployed, and Britain 22 percent of its workforce.', 'c23_hard'),
      T(["Production fell by up to a third. No buyers, no jobs. No jobs, no buyers."])),
    P('grower', 'Brazilian Coffee Grower', 'c23_grower',
      heard('grower', ["Brazil lives by selling coffee. In 1929 the price collapsed and so did our economy.",
                       "Places that sell cheap crops, coffee, sugar, rubber, were hurting before the crash even started."], ['c23_cr_met'],
            'Economies that relied on cheap exports, like coffee, sugar and rubber in Latin America and Africa, suffered from overproduction even before 1929. Brazil\'s coffee economy collapsed in the crash.', 'c23_hard'),
      T(["Japan is hurting too. Its silk and other exports fell by half."])),
    P('swede', 'Scandinavian Official', 'c23_swede',
      S(["In Scandinavia our moderate socialist governments spend more, not less.",
         "We give people insurance against illness and unemployment. It's an early welfare state."], ['c23_cr_met', '!c23_swede_met'],
        'Scandinavian governments, mostly led by moderate socialists, raised spending and offered insurance against illness and unemployment, an early form of the welfare state.', 'c23_swede_met'),
      T(["France formed a Popular Front in 1936, but it could not act strongly."])),
    P('mayor', 'Worried Mayor', 'c23_mayor',
      S(["It's 1931 and you're in charge of a country. Every choice moves jobs, trade and hope.",
         "Some leaders raise tariffs and cut spending. Others try something new. What will you do?"], ['c23_hard>=3', '!budget_played'], mod='game:budget'),
      T(["President Hoover raised tariffs and cut spending. It made things worse. Roosevelt tried a New Deal in 1933."], ['budget_played']),
      T(["Hear from the people on the street first."])),
    P('foreman', 'New Deal Foreman', 'c23_foreman',
      S(["Roosevelt's New Deal put us back to work on public projects. This building needs steel beams.",
         "One holds the crane brake steady, the other guides three beams into place. Ready?"], ['c23_hard>=3', '!c23_crane_job'], flag='c23_crane_job'),
      S(["Beams up! Social Security, unemployment benefits, bank rules. A new deal for working people. Here."], ['c23_coop_crane_done', '!c23_crane_paid'],
        'Roosevelt\'s New Deal from 1933 raised unemployment benefits, created public works jobs, began Social Security for old age and unemployment, and regulated banks.', 'c23_crane_paid', shard=1),
      T(["Stand at the brake lever to hold it. A buddy guides the beams. Alone, lock it and hurry."], ['c23_crane_job', '!c23_coop_crane_done']),
      T(["Talk to folks around here first, then come see me about work."])),
    P('kid', 'Newsboy', 'c23_kid',
      quiz(["Times are tough, but Hollywood movies and a new comic hero, Superman, cheer us up. Quiz time!"], ['c23_cr_met', '!c23_q4'], 'c23_q4', "Swell! Here's a shiny thing I found."),
      T(["Extra! Extra! Still no work in sight!"])),
])


# ==========================================================================
# 6. The City of Banners, 1930s: posters, searchlights and the rift
# ==========================================================================

def posters():
    m = Map(44, 28, fill=',')
    m.rect(19, 9, 6, 18, '_')
    m.rect(1, 14, 42, 2, '.')
    m.frame('slab', gaps=side(0, (14, 15)))
    m.exit('x', side(0, (14, 15)))
    m.deco('c23_ministry', 22, 7, half=7, up=5)
    m.deco('c23_plinth', 22, 12, half=1)
    for r in ((2, 2, 6, 3), (36, 2, 6, 3), (2, 22, 5, 2), (37, 20, 2, 4), (10, 10, 4, 2), (30, 10, 4, 2)):
        m.wall('poster', *r)
    m.deco('c23_press', 9, 25, half=1)
    for x, y in ((14, 13), (30, 13), (14, 17), (30, 17)): m.deco('c23_speaker', x, y)
    m.flat('c23_torn', (6, 12), (33, 16), (12, 21), (40, 12), (26, 25))
    m.move('beam', 6, 1); m.move('beam', 38, 1); m.move('flag', 16, 8); m.move('flag', 28, 8)
    m.move('march', 20, 26, 17); m.move('crowd', 2, 14, ['c23_citizen', 14]); m.move('crowd', 42, 15, ['c23_citizen', 31])
    m.who('reporter', 22, 17); m.who('italian', 6, 8); m.who('german', 37, 8); m.who('spanish', 8, 19)
    m.who('brazil', 15, 24); m.who('argentine', 29, 24); m.who('japanese', 38, 17); m.who('soviet', 5, 16)
    m.put(2, 26, '*'); m.put(41, 26, '*'); m.put(9, 6, '*')
    m.put(41, 6, 'G')
    return m


POSTERS = dict([
    P('reporter', 'Foreign Reporter', 'c23_reporter',
      S(["Welcome to the City of Banners. The rift copied every strongman of the 1930s onto these walls.",
         "Hard times made people listen to anyone who promised order. Talk to the visitors. Four of them saw it happen."], ['!c23_po_met'],
        'The Depression came on top of the shock of the war. Many people decided parliamentary democracy had failed, and extremist movements of left and right grew.', 'c23_po_met'),
      S(["Now my real job. Help me check these posters. Some tell the truth, some are pure propaganda."], ['c23_strong>=4', '!poster_played'], mod='game:poster'),
      S(["You can tell a fact from a slogan. That's the best weapon against the thing behind that rift.",
         "Here. Every shard counts now."], ['poster_played', '!c23_po_done'],
        'Many new regimes of the 1930s used propaganda, secret police and attacks on unions to rule. Western-style democracy was in retreat across much of the world.', 'c23_po_done', shard=1),
      T(["Four visitors first. Italy, Germany, Spain, Japan, the Soviet Union. Pick any four."], ['c23_po_met', 'c23_strong<4']),
      T(["Something waits beyond the rift in the north-east corner. It calls itself the Architect of Order."])),
    P('italian', 'Italian Veteran', 'c23_italian',
      heard('italian', ["After the war, Mussolini gathered veterans like me into his fascist bands in 1919.",
                        "In 1922 the king asked him to form a government. By 1926 there were no more elections."], ['c23_po_met'],
            'Benito Mussolini founded fascist combat groups in 1919. The king made him prime minister in 1922, and by 1926 he had suspended elections and built a corporate state.', 'c23_strong'),
      T(["In 1935 we attacked Ethiopia. The League of Nations complained, and did nothing."])),
    P('german', 'German Shopkeeper', 'c23_germanshop',
      heard('germanshop', ["The Nazis never won a majority in a free election. But in 1932 they won the biggest share.",
                           "By 1933 Hitler was in power, legally. Then the Gestapo came, and the unions were gone."], ['c23_po_met'],
            'The Nazis never won a free majority but became the largest party in 1932, and Hitler rose to power legally in 1933. He banned other parties and his Gestapo arrested many thousands.', 'c23_strong'),
      T(["Hitler blamed Germany's Jews for everything. They were forced to wear emblems, robbed, sent to camps."])),
    P('spanish', 'Spanish Refugee', 'c23_spanish',
      heard('spanish', ["In 1936 General Franco's army rose against our republic. Peasants, workers and volunteers fought back.",
                        "German and Italian planes bombed our towns. Guernica burned for three days."], ['c23_po_met'],
            'Spain\'s civil war began in 1936. Franco\'s forces, backed by the fascist Falange, beat the republic by 1939. German and Italian planes bombed cities such as Guernica.', 'c23_strong'),
      T(["Picasso painted Guernica in 1937. The whole world saw what bombs do to a town."])),
    P('japanese', 'Japanese Officer', 'c23_japanese',
      heard('japanese', ["The army took Manchuria in 1931 without asking the government. Some young officers even tried a revolt in 1936.",
                         "Since then the generals have the last word. In 1937 we invaded China."], ['c23_po_met'],
            'Japan\'s army seized Manchuria in 1931. Younger officers revolted in 1936, and militarist leaders gained control. In 1937 Japan invaded China.', 'c23_strong'),
      T(["The big business groups, the zaibatsu, work hand in hand with the state now."])),
    P('soviet', 'Soviet Planner', 'c23_soviet',
      heard('soviet', ["Comrade Stalin's five-year plans build factories at record speed. The West crashes, we grow!",
                       "Peasants are forced onto collective farms. In Ukraine the famine was terrible. Then came the purges."], ['c23_po_met'],
            'From 1928 Stalin pushed five-year plans for heavy industry and forced peasants onto collective farms. Famine followed in Ukraine in the early 1930s, and purges peaked in 1936 to 1938.', 'c23_strong'),
      T(["Do not write down that I mentioned the famine. Please."])),
    P('brazil', 'Brazilian Clerk', 'c23_brazil',
      S(["In Brazil, Getúlio Vargas took power after 1930. In 1937 he made the Estado Novo, the New State.",
         "It copied ideas from Mussolini's Italy. One leader, no rival parties."], ['c23_po_met', '!c23_vargas_met'],
        'Getúlio Vargas set federal administrators over Brazil\'s states and in 1937 created the authoritarian Estado Novo, based on ideas from Mussolini\'s Italy.', 'c23_vargas_met'),
      T(["Later Vargas joined the Allies in the next war. Politics are strange."])),
    P('argentine', 'Argentine Worker', 'c23_argentine',
      quiz(["In Argentina, Colonel Perón raised our wages and spoke to us on the radio. A test for you!"], ['c23_po_met', '!c23_q5'], 'c23_q5', "Bien! For you, from the descamisados."),
      T(["Evita Perón speaks for the poor, the descamisados. Perón later took over the foreign-owned railroads."])),
])



# Street clutter, placed by rule so no place has big empty stretches:
# props lean against walls and buildings, never block a path, a door,
# a person, a shard, a quest spot or anything that moves.
CLUTTER = {
    'jazz': [('c23_crates', 0), ('c23_barrel', 0), ('c23_bin', 0), ('c23_bundle', 0), ('c23_mailbox', 0), ('c23_board', 0), ('c23_milk', 0), ('c23_bench', 1)],
    'mexico': [('c23_cart', 1), ('c23_jars', 0), ('c23_sacks', 0), ('c23_barrel', 0), ('c23_crates', 0)],
    'russia': [('c23_logs', 0), ('c23_sled', 0), ('c23_barrel', 0), ('c23_crates', 0), ('c23_bin', 0)],
    'china': [('c23_rickshaw', 1), ('c23_baskets', 0), ('c23_jars', 0), ('c23_crates', 0), ('c23_barrel', 0)],
    'crash': [('c23_crates', 0), ('c23_bin', 0), ('c23_barrel', 0), ('c23_bundle', 0), ('c23_board', 0), ('c23_bench', 1)],
    'posters': [('c23_sandbags', 1), ('c23_barrier', 1), ('c23_bin', 0), ('c23_crates', 0), ('c23_board', 0)],
}
ROADS = {'jazz': ':', 'mexico': 'rf', 'russia': 'r~', 'china': '~', 'crash': ':', 'posters': '_'}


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


GROUND_CHARS = {'jazz': '.,:', 'mexico': '.,frs', 'russia': 's,rv', 'china': '.,=', 'crash': '.,:dm', 'posters': ',._'}


def area(m, people, **a):
    aid = {v: k for k, v in AREA_NAMES.items()}[a['name']]
    clutter(aid, m)
    c23 = {'walls': m.walls, 'decor': m.decor, 'moving': m.moving, 'stations': m.stations, 'coops': m.coops, 'people': []}
    if set(m.at) != set(people): raise SystemExit(f'{a["name"]}: people do not match places')
    for key, d in people.items():
        c23['people'].append(dict(d, id=key, at=list(m.at[key])))
    a['map'] = m.rows()
    a['c23'] = c23
    a['clouds'] = False
    return a


def EX(to, at, travel, cond=None, locked=None):
    e = {'to': to, 'at': at, 'travel': travel}
    if cond: e.update({'if': [cond], 'locked': locked})
    return e


AREA_NAMES = {'jazz': 'New York, 1928', 'mexico': 'Mexico, 1910 to 1940', 'russia': 'Russia, 1917 to 1924', 'china': 'China, 1919 to 1934', 'crash': 'The Great Depression, 1929 to 1936', 'posters': 'The City of Banners, 1930s'}
AREAS = {
    'jazz': area(jazz(), JAZZ, name='New York, 1928', sub='The roaring boom',
        scrolls=["Britain's dominions, like Canada and Australia, became equal partners with Britain in a Commonwealth.",
                 "Germany suffered terrible inflation in 1923 and 1924. Money became almost worthless.",
                 "In 1927 Lindbergh flew alone across the Atlantic. In 1923 a great earthquake shook Tokyo."],
        exits={'p': EX('mexico', 'x', "South across the border...\n\nMexico, in the years of revolution.", 'c23_ny_done', 'The radio host still needs you.')}),
    'mexico': area(mexico(), MEXICO, name='Mexico, 1910 to 1940', sub='Land and liberty', ambient='dust',
        scrolls=["Before 1910, companies from the United States owned about a fifth of Mexico's land.",
                 "On the haciendas, great estates, peasants worked land they did not own.",
                 "Novelists like Mariano Azuela wrote about the revolution, and musicians sang it in corridos."],
        exits={'x': EX('jazz', 'p', 'North again...\n\nNew York.'),
               'p': EX('russia', 'x', "Across the ocean to a frozen city...\n\nRussia, 1917.", 'c23_mx_done', 'The Zapatista farmer still needs you.')}),
    'russia': area(russia(), RUSSIA, name='Russia, 1917 to 1924', sub='Bread, peace and land',
        scrolls=["Lenin moved the capital to Moscow. After his death St. Petersburg was renamed Leningrad.",
                 "The Comintern spread communist ideas to other countries.",
                 "In the 1923 constitution the new USSR became a union of republics."],
        exits={'x': EX('mexico', 'p', 'Back across the ocean...\n\nMexico.'),
               'p': EX('china', 'x', "East across Asia...\n\nChina, 1919.", 'c23_ru_done', 'The woman in the bread line still needs you.')}),
    'china': area(china(), CHINA, name='China, 1919 to 1934', sub='Students, warlords and a long march',
        scrolls=["Puyi, the last emperor, was just a boy when he gave up the throne in 1912.",
                 "May Fourth writers mocked old Confucian ways and called for an end to foot-binding.",
                 "Chiang Kai-shek won support from the West and from landlords and police at home."],
        exits={'x': EX('russia', 'p', 'Back to the west...\n\nRussia.'),
               'p': EX('crash', 'x', "Ten years go by. The whole world falls on hard times...\n\nThe Great Depression.", 'c23_cn_done', 'The May Fourth student still needs you.')}),
    'crash': area(crash(), CRASH, name='The Great Depression, 1929 to 1936', sub='Breadlines and a new deal', ambient='smoke',
        scrolls=["Many nations built tariff walls to protect their own industries. It shrank trade and made the slump worse.",
                 "In Germany 600,000 of 4 million office workers had lost their jobs by 1931.",
                 "The United States raised tariffs in 1930. Other countries soon answered with their own."],
        exits={'x': EX('china', 'p', 'Back in time...\n\nChina.'),
               'p': EX('posters', 'x', "Hard times breed hard men...\n\nThe City of Banners.", 'c23_cr_done', 'The broker still needs you.')}),
    'posters': area(posters(), POSTERS, name='The City of Banners, 1930s', sub='The age of the strongman',
        scrolls=["Fascists attacked parliaments, unions and socialist parties, and promised a strong state led by one leader.",
                 "A totalitarian state tries to control almost every part of people's lives.",
                 "In 1938 Hitler declared Austria part of Germany. The democracies gave only weak answers."],
        exits={'x': EX('crash', 'p', 'Back to the hard years...\n\nThe Great Depression.')}),
}

def quest(qid, title, start, *steps):
    q = {'id': qid, 'title': title, 'steps': [{'text': t, 'done': d} for d, t in steps]}
    if start: q['start'] = start
    return q


QUESTS = [
    quest('ny', 'The Roaring Boom', None, ('c23_ny_met', 'Meet the radio host'), ('c23_boom>=3', 'Hear 3 voices of the new age'),
          ('line_played', 'Work the Ford assembly line'), ('c23_rec_job', 'Return to the radio host'),
          ('c23_rec_done', 'Carry 3 records to the studio'), ('c23_ny_done', 'Report to the radio host')),
    quest('mx', 'Land and Liberty', 'c23_ny_done', ('c23_mx_met', 'Meet the Zapatista farmer'), ('c23_rev>=3', 'Hear 3 voices of the revolution'),
          ('demands_played', 'Paint the mural'), ('c23_coop_ejido_done', 'Survey the ejido'), ('c23_mx_done', 'Return to the farmer')),
    quest('ru', 'Bread, Peace, Land', 'c23_mx_done', ('c23_ru_met', 'Meet the woman in the bread line'), ('c23_minister_met', 'Hear the provisional government'),
          ('soviet_played', 'Order the revolution'), ('c23_grain_done', 'Carry 3 sacks of grain to market'), ('c23_ru_done', 'Return to the bread line')),
    quest('cn', 'The May Fourth Road', 'c23_ru_done', ('c23_cn_met', 'Meet the May Fourth student'), ('c23_cn>=3', 'Hear 3 voices of China'),
          ('c23_coop_meeting_done', 'Guard the secret meeting'), ('march_played', 'Lead the Long March'), ('c23_cn_done', 'Return to the student')),
    quest('cr', 'Hard Times', 'c23_cn_done', ('c23_cr_met', 'Meet the ruined broker'), ('c23_hard>=3', 'Hear 3 stories of hard times'),
          ('budget_played', 'Steer a country through 1931'), ('c23_coop_crane_done', 'Build with the New Deal crew'), ('c23_cr_done', 'Return to the broker')),
    quest('po', 'The City of Banners', 'c23_cr_done', ('c23_po_met', 'Meet the foreign reporter'), ('c23_strong>=4', 'Hear 4 who saw strongmen rise'),
          ('poster_played', 'Check the posters'), ('c23_po_done', 'Return to the reporter')),
    quest('rift', 'The Architect of Order', 'c23_ny_met', ('shards>=18', 'Collect 18 time shards'), ('never', 'Enter the rift in the City of Banners')),
]

VOCAB = [
    ('Cubism', 'Art style led by Picasso, built from geometric shapes'),
    ('Assembly line', 'Ford\'s method of moving work past workers on conveyor belts'),
    ('Isolationism', 'US policy of staying out of world affairs after 1919'),
    ('Red Scare', 'Fear of communists that swept the United States after the war'),
    ('Commonwealth', 'Britain and its self-governing dominions as equal partners'),
    ('Zaibatsu', 'Huge Japanese business groups'),
    ('Porfirio Díaz', 'Dictator who ruled Mexico from 1876 until 1911'),
    ('Francisco Madero', 'Mexican reformer who called for revolt against Díaz'),
    ('Emiliano Zapata', 'Morelos leader who fought for Land and Liberty'),
    ('Pancho Villa', 'Former bandit who led rebels in northern Mexico'),
    ('Soldaderas', 'Women who traveled with Mexico\'s armies and sometimes fought'),
    ('Constitution of 1917', 'Mexican charter promising land reform and workers\' rights'),
    ('Ejido', 'Farmland held in common by a Mexican village'),
    ('Muralism', 'Mexican art of huge paintings on public walls'),
    ('Soviet', 'Council of workers or soldiers in revolutionary Russia'),
    ('Bolsheviks', 'Lenin\'s party that seized power in Russia in 1917'),
    ('New Economic Policy', 'Lenin\'s 1921 plan allowing small business and peasant farms'),
    ('Comintern', 'Body that spread communist ideas to other countries'),
    ('May Fourth movement', '1919 Chinese protests against Japan\'s gains at Versailles'),
    ('Guomindang', 'China\'s Nationalist Party'),
    ('Chiang Kai-shek', 'Whampoa leader who took over the Nationalists'),
    ('Long March', '1934 trek of Mao\'s communists to China\'s northwest'),
    ('Great Depression', 'Worldwide economic collapse that began in 1929'),
    ('New Deal', 'Roosevelt\'s program of jobs, benefits and Social Security'),
    ('Fascism', 'Movement for a strong state ruled by one powerful leader'),
    ('Gestapo', 'Hitler\'s secret police'),
    ('Totalitarian state', 'Government that controls almost every part of life'),
    ('Falange', 'Fascist party that backed Franco in Spain'),
    ('Estado Novo', 'Vargas\'s New State in Brazil, based on Mussolini\'s ideas'),
    ('Descamisados', 'The poor of Argentina, who saw hope in Perón and Evita'),
    ('Collectivization', 'Forcing Soviet peasants onto large state-run farms'),
    ('Five-year plans', 'Stalin\'s plans to build heavy industry fast'),
]

TIMELINE = [('Díaz takes power in Mexico', 1876), ('Ford assembly line', 1913), ('Mexico\'s new constitution', 1917),
    ('Bolsheviks seize power', 1917), ('May Fourth protests', 1919), ('Lenin\'s New Economic Policy', 1921),
    ('Communist Party of China founded', 1921), ('Stock market crash', 1929), ('Japan seizes Manchuria', 1931),
    ('Hitler comes to power', 1933), ('New Deal begins', 1933), ('Long March', 1934), ('Italy attacks Ethiopia', 1935),
    ('Spanish Civil War begins', 1936), ('Estado Novo in Brazil', 1937)]

REGIONS = [('Emiliano Zapata', 'Mexico'), ('Ejidos', 'Mexico'), ('Soldaderas', 'Mexico'), ('Soviets', 'Russia'),
    ('New Economic Policy', 'Russia'), ('Kerensky', 'Russia'), ('May Fourth movement', 'China'), ('Whampoa Academy', 'China'),
    ('Long March', 'China'), ('New Deal', 'United States'), ('Ford assembly line', 'United States'), ('Gestapo', 'Germany'),
    ('Guernica', 'Spain'), ('Falange', 'Spain'), ('Estado Novo', 'Brazil'), ('Descamisados', 'Argentina'), ('Zaibatsu', 'Japan')]

CAUSE = [('Díaz sold mines and railroads to foreign companies', 'Reformers and peasants rose against him in 1910'),
    ('Sugar estates took village lands in Morelos', 'Zapata led a fight for Land and Liberty'),
    ('The provisional government kept Russia in the war', 'The Bolsheviks won support and seized power in November 1917'),
    ('Civil war left Russia\'s economy in ruins', 'Lenin\'s NEP allowed small business and peasant farms'),
    ('Versailles gave Germany\'s Chinese lands to Japan', 'Students led the May Fourth protests of 1919'),
    ('Stock prices were pushed far too high', 'The New York market crashed in October 1929'),
    ('Banks had invested heavily in stocks', 'Many banks failed and took people\'s savings with them'),
    ('Nations raised tariffs to protect their industries', 'Trade shrank and the Depression got worse'),
    ('The Depression hit Germany hard', 'The Nazis became the largest party in 1932'),
    ('The League of Nations did nothing about Ethiopia', 'Italy won its new colony'),
    ('Chiang Kai-shek attacked the communists\' base', 'Mao led the Long March to the northwest')]

# every shot is painted in src/cutscenes/ch23.js
CUTSCENES = {
    'intro': [
        {'anim': 'ch23/boom', 'title': 'The World Between the Wars', 'sub': 'New York, 1928',
         'lines': [
             {'text': 'The Great War is over. Europe is tired and in debt, but America is booming.'},
             {'text': 'Jazz on the radio, skyscrapers in the sky, and stock prices climbing ever higher.'}]},
        {'anim': 'ch23/revolution', 'title': 'Revolutions', 'sub': 'Mexico, Russia, China', 'cut': 'wipe',
         'lines': [
             {'text': 'Far from the dance halls, whole peoples rise against old rulers.'}]},
        {'anim': 'ch23/ticker', 'title': 'The crash is coming', 'sub': 'October 1929', 'cut': 'wipe',
         'lines': [
             {'text': 'The ticker tape runs faster and faster.'},
             {'text': 'Above the city a rift tears open, and the heroes fall into the roaring twenties.'}]},
    ],
    'outro': [
        {'anim': 'ch23/banners', 'title': 'A darker decade', 'sub': 'The rise of the strongmen',
         'lines': [
             {'text': 'The Depression made many people give up on democracy.'},
             {'text': 'Strongmen in Germany, Italy, Japan and the Soviet Union promised order and prepared for war.'}]},
        {'anim': 'ch23/seal',
         'lines': [
             {'text': 'The rift closes. A storm is gathering over the world.'}]},
    ],
}

CHAPTER = {
    'id': 'ch23-between-the-wars',
    'title': 'Chapter 23: The World Between the Wars: Revolutions, Depression, and Authoritarian Response',
    'boss': {'name': 'The Architect of Order', 'hp': 2500, 'sprite': 'c23_architect',
             'bullets': {'rain': 'c23_b_leaflet', 'side': 'c23_b_banner', 'aimed': 'c23_b_eye', 'fan': 'c23_b_static'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'Between the Wars', 'start': 'jazz', 'shardsNeeded': 18, 'zoom': 1.5, 'music': 'world',
        'gateAt': 'the north-east corner of the City of Banners', 'module': 'chapters/ch23/mod.js',
        'intro': 'Find 18 time shards to open the rift. Start with the radio host. Follow the gold arrow. Press J for your journal.',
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


MOD_FLAGS = {'never', 'carrying', 'c23_rec_done', 'c23_grain_done', 'c23_rec_n', 'c23_grain_n',
             'line_played', 'demands_played', 'soviet_played', 'march_played', 'budget_played', 'poster_played',
             'c23_coop_ejido_done', 'c23_coop_meeting_done', 'c23_coop_crane_done'}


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
        for n in a['c23']['people']:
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
        d.get('shards', 0) for a in AREAS.values() for n in a['c23']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < CHAPTER['world']['shardsNeeded'] + 1: errs.append(f'only {available} shards for {CHAPTER["world"]["shardsNeeded"]} needed')
    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c23']['people']} for aid, a in AREAS.items()}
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
        for n in a['c23']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c = a['c23']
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
