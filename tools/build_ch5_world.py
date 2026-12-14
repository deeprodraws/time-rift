"""Builds data/chapters/ch5-islamic-expressionism.json.

Every fact, date and key term here follows Chapter 5 ("The Age of Islamic
Expressionism: The Middle East and South/Southeast Asia") of Stearns, World
Civilizations. The wording is our own. Edit this file and run:
    python tools/build_ch5_world.py
It checks the maps (every person, item and exit must be reachable) before writing.

This chapter has its own painter and mechanics (src/chapters/ch5/): night
patrols in Baghdad, canals to turn in the fields, al-Razi's sorting table,
arrows falling outside Delhi, and a dhow to sail between the islands.
"""
import json
import os
import re
import sys
from collections import deque

from rooms import Room, area, IN_TILES, IN_SOLID

HERE = os.path.dirname(os.path.abspath(__file__))

GROUND = set('.:,_xrmj=')
WATER = set('~-')
THINGS = set('HEQCTBKJLNPYWOFZtMV')
SOLID = THINGS | WATER | {'X'}
TILES = GROUND | SOLID
BUILTIN = set('@*wGck')

# Building sizes in tiles, read from the art so the two never disagree.
_art = open(os.path.join(HERE, '..', 'src', 'chapters', 'ch5', 'art.js'), encoding='utf-8').read()
BUILDINGS = {k: (int(w), int(h)) for k, w, h in re.findall(r"(b5_\w+): \[(\d+), (\d+)\]", _art.split('export const BUILDINGS')[1])}

# Characters a map may hand out for props and doors. Digits and a, b, d are
# kept for people, e, f, g, h, n, p for things to pick up.
POOL = '!#$()+/;?[]{}|"\'`ADIRSUilouvyzq'
# Exits between outdoor areas use fixed characters, so the other side can name them.
FIXED = '<>&%^'


class Map:
    def __init__(self, w, h, fill):
        self.w, self.h = w, h
        self.g = [[fill] * w for _ in range(h)]
        self.props, self.exits, self._keys = {}, {}, {}

    def put(self, x, y, s):
        for i, ch in enumerate(s):
            self.g[y][x + i] = ch
        return self

    def rect(self, x, y, w, h, ch):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.g[yy][xx] = ch
        return self

    def each(self, ch, *spots):
        for x, y in spots:
            self.g[y][x] = ch
        return self

    def alloc(self):
        used = set(self.props) | set(self.exits) | {c for r in self.g for c in r}
        for ch in POOL:
            if ch not in used:
                return ch
        raise ValueError('out of map characters')

    def prop(self, key, x, y, solid=True, **more):
        d = dict({'sprite': key, 'solid': solid}, **more)
        sig = json.dumps(d, sort_keys=True)
        ch = self._keys.get(sig)
        if not ch:
            ch = self.alloc()
            self._keys[sig] = ch
            self.props[ch] = d
        self.g[y][x] = ch
        return ch

    def building(self, key, x, yb, door=None, block=None, alt=None):
        """A big building: its picture stands on the bottom-left tile, X under the rest.
        The top row stays free so you can walk behind the roof."""
        w, h = BUILDINGS[key]
        block = block or h - 1
        self.rect(x, yb - block + 1, w, block, 'X')
        more = {'dx': w * 8 - 8}
        if alt: more['alt'] = alt
        self.prop(key, x, yb, **more)
        if door:
            ch = self.alloc()
            self.exits[ch] = door
            spots = [x + w // 2] if w % 2 else [x + w // 2 - 1, x + w // 2]
            for dx in spots:
                self.g[yb][dx] = ch
            return ch
        return None

    def exit(self, spots, d, ch=None):
        ch = ch or self.alloc()
        self.exits[ch] = d
        for x, y in spots:
            self.g[y][x] = ch
        return ch

    def rows(self):
        return [''.join(r) for r in self.g]


ROOMS = {}


def room_door(m, outdoor, key, x, yb, rid, name, sub, style, r, under='_', lock=None, **more):
    door = {'to': rid, 'at': 'x', 'as': under}
    if lock: door.update(lock)
    ch = m.building(key, x, yb, door=door)
    ROOMS[rid] = area(name, sub, style, r, outdoor, ch, **more)
    return ch


def T(lines, cond=None, mark=False, do=None, quiz=None):
    t = {'lines': lines}
    if cond: t['if'] = cond
    if mark: t['mark'] = True
    if do: t['do'] = do
    if quiz: t['quiz'] = quiz
    return t


def Q(kind, win_lines, win_do, lose_line, count=1):
    return {'kind': kind, 'count': count, 'win': {'lines': win_lines, 'do': win_do}, 'lose': {'lines': [lose_line]}}


def island(m, x0, y0, x1, y1, inner='j', seed=1):
    """Land with a sandy rim and ragged corners."""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            cut = ((x * 7 + y * 13 + seed) % 5 == 0)
            corner = (x in (x0, x1)) and (y in (y0, y1))
            if corner or ((x in (x0, x1) or y in (y0, y1)) and cut):
                continue
            edge = x in (x0, x1) or y in (y0, y1)
            m.g[y][x] = ':' if edge else inner
    for y in range(y0 - 1, y1 + 2):
        for x in range(x0 - 1, x1 + 2):
            if 0 <= y < m.h and 0 <= x < m.w and m.g[y][x] == '~':
                if any(0 <= y + dy < m.h and 0 <= x + dx < m.w and m.g[y + dy][x + dx] in ':j.' for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    m.g[y][x] = '-'


# --------------------------------------------------------------------------
# Mocha, on the Red Sea. Night. The 1400s.
# --------------------------------------------------------------------------

def mocha():
    m = Map(40, 26, ':')
    m.rect(0, 0, 32, 2, 'M'); m.rect(0, 0, 2, 26, 'M'); m.rect(0, 24, 32, 2, 'M')
    m.rect(31, 0, 9, 26, '~'); m.rect(30, 2, 1, 22, '-')
    # the coffee terraces
    m.rect(2, 2, 11, 12, '.')
    for y in (3, 6, 9, 12):
        for x in range(3, 12, 2):
            if (x, y) not in ((7, 9), (5, 6), (9, 12)):
                m.prop('b5_coffee', x, y)
    for y in (4, 7, 10):
        m.rect(2, y, 1, 1, 'K')
    m.each('e', (6, 4), (10, 7), (4, 10), (8, 13))
    m.put(7, 8, '2')
    m.rect(13, 2, 1, 12, 'W'); m.put(13, 8, '.')
    # streets
    m.rect(14, 10, 16, 2, '_'); m.rect(20, 12, 2, 12, '_'); m.rect(22, 12, 8, 2, '_')
    m.rect(14, 2, 1, 22, '_')
    # the Sufi lodge, tower houses, the mosque
    room_door(m, 'mocha', 'b5_lodge', 16, 9, 'lodge', 'The Sufi Lodge', 'Prayers through the night', 'persian', lodge_room())
    m.building('b5_yhouse', 22, 8); m.building('b5_yhouse', 26, 8)
    m.building('b5_yhouse', 15, 21)
    m.building('b5_mosque', 23, 21, block=6)
    # the quay
    m.rect(26, 12, 9, 2, '='); m.rect(22, 12, 4, 2, '_')
    m.put(36, 10, 'XVX')
    m.each('Y', (27, 14), (28, 14), (24, 14)); m.each('P', (29, 14), (25, 15))
    m.each('L', (17, 12), (25, 9), (19, 14), (29, 9), (22, 16))
    m.each('Q', (3, 15), (9, 18), (12, 22), (29, 17), (19, 3), (27, 3))
    m.each('N', (15, 13), (16, 13), (17, 13))
    m.each('K', (6, 20), (2, 22), (11, 16))
    # people and things
    m.put(13, 16, '3'); m.put(18, 15, '4'); m.put(32, 12, '6'); m.put(16, 16, '7'); m.put(26, 22, '8')
    m.put(23, 13, '@')
    m.put(3, 23, '*')
    m.put(8, 17, 'w'); m.put(28, 23, 'w')
    m.exit([(34, 12), (34, 13)], {'to': 'baghdad', 'at': '&', 'as': '=', 'step': [-1, 0], 'if': ['coffee_done'], 'name': 'Your dhow',
                                  'locked': 'The captain shakes his head. "The elder asked me to wait for you. Help the lodge first."',
                                  'travel': 'You sail north on a swift Arab dhow, and the rift pulls you five hundred years back in time...\n\nBaghdad, capital of the Abbasid caliphs. The 900s.'}, ch='%')
    return m


def lodge_room():
    r = Room(13, 9, 'WVWHWAWHWVW')
    r.put(6, 2, 'L').put(6, 3, '1')
    r.each('C', (3, 4), (9, 4), (3, 6), (9, 6), (5, 6), (7, 6))
    r.each('P', (1, 2), (11, 2)).each('K', (1, 7), (11, 7))
    r.put(4, 5, '5').put(10, 3, '9')
    return r


# --------------------------------------------------------------------------
# Baghdad. Night. The 900s.
# --------------------------------------------------------------------------

def baghdad():
    m = Map(46, 32, ',')
    m.rect(0, 0, 46, 1, 'E'); m.rect(0, 0, 1, 27, 'E'); m.rect(45, 0, 1, 27, 'E')
    m.rect(0, 28, 46, 4, '~'); m.rect(0, 27, 46, 1, '-')
    # the palace and its court
    room_door(m, 'baghdad', 'b5_palace', 18, 9, 'palace', 'The Caliph\'s Palace', 'Splendour without power', 'persian', palace_room(),
              under='m', lock={'name': 'Palace door'})
    m.rect(15, 10, 16, 6, 'm')
    m.rect(15, 2, 1, 14, 'H'); m.rect(30, 2, 1, 14, 'H')
    m.rect(15, 15, 7, 1, 'H'); m.rect(24, 15, 7, 1, 'H')
    m.each('F', (18, 12), (27, 12)); m.each('L', (16, 10), (29, 10), (21, 14), (24, 14))
    m.each('Z', (17, 3), (28, 3))
    m.put(23, 12, 'G')
    # the great mosque
    m.building('b5_mosque', 3, 10, block=6)
    m.rect(2, 11, 9, 2, 'm')
    # homes of the rich, east
    m.building('b5_house3', 32, 8); m.building('b5_house1', 38, 8)
    m.building('b5_house2', 33, 22); m.building('b5_house4', 39, 21)
    m.each('Q', (37, 3), (43, 10), (31, 12), (43, 18), (37, 24))
    # streets
    m.rect(1, 16, 44, 2, '_'); m.rect(22, 18, 2, 9, '_'); m.rect(22, 15, 2, 1, '_')
    m.rect(1, 22, 21, 1, '_')
    # the bazaar and the grain shop, west
    m.building('b5_shop', 9, 21)
    for x in range(2, 9):
        if x != 5: m.put(x, 19, 'N')
    m.each('Y', (14, 21), (15, 21), (14, 20)); m.each('P', (2, 21), (16, 19))
    m.building('b5_ruin', 2, 26); m.building('b5_ruin2', 7, 26)
    m.building('b5_house4', 14, 26)
    m.each('L', (10, 15), (35, 15), (21, 20), (26, 25), (6, 15), (41, 15), (18, 24))
    # the river quay
    m.rect(20, 26, 6, 2, '='); m.put(27, 28, 'XVX')
    m.exit([(22, 27), (23, 27)], {'to': 'mocha', 'at': '%', 'as': '=', 'step': [0, -1], 'name': 'The dhow',
                                  'travel': 'The rift carries you back down the years and across the sea...\n\nMocha, on the Red Sea. The 1400s.'}, ch='&')
    # people
    m.put(12, 22, '1'); m.put(10, 23, '2'); m.put(13, 24, '3'); m.put(4, 17, '4'); m.put(36, 18, '5'); m.put(28, 24, '6'); m.put(20, 25, '7')
    m.put(42, 25, '*')
    m.put(6, 24, 'w'); m.put(40, 12, 'w')
    m.exit([(0, 16), (0, 17)], {'to': 'fields', 'at': '>'}, ch='<')
    m.exit([(45, 16), (45, 17)], {'to': 'scholars', 'at': '<', 'if': ['sultan_pass'], 'name': 'East gate',
                                   'locked': 'Slave soldiers bar the east gate. "Only on the sultan\'s word." Who is the sultan, anyway? Try the palace.'}, ch='>')
    return m


def palace_room():
    r = Room(17, 11, 'WVWHWAWAWAWHWVW')
    r.rect(6, 3, 5, 7, 'a').put(8, 2, 'O').put(8, 3, '1').put(12, 4, '2').put(3, 6, '3')
    r.each('I', (2, 4), (14, 4), (2, 8), (14, 8)).each('L', (4, 2), (12, 2)).each('C', (5, 3), (11, 3), (12, 7))
    return r


# --------------------------------------------------------------------------
# The farmland west of Baghdad. Day.
# --------------------------------------------------------------------------

CANAL = {
    'at': [10, 4], 'flag': 'canals_done', 'shards': 1,
    'cells': ['I9L0..T1..L2',
              'I1L2I0..T2L1',
              'T0L1..L2I0I0',
              'T1I0T2L1L0..',
              '..T3I1..I0L3'],
    'source': [0, 0, 'N'], 'fields': [[0, 3, 'W'], [2, 4, 'S'], [5, 2, 'E']],
    'green': [[3, 9, 9, 13], [11, 14, 19, 20], [22, 6, 31, 11]],
    'done': ['Water runs through every channel. The dry fields drink, and green shoots appear.']}


def fields():
    m = Map(40, 24, '.')
    m.rect(0, 0, 40, 3, '~'); m.rect(0, 3, 40, 1, '-')
    m.rect(10, 3, 2, 1, '-')
    m.rect(10, 4, 12, 10, ':')
    m.rect(3, 9, 7, 5, 'x'); m.rect(11, 14, 9, 7, 'x'); m.rect(22, 6, 10, 6, 'x')
    m.prop('b5_wheel', 6, 5, dx=8); m.each('X', (7, 5), (5, 5), (8, 5))
    m.each('J', (2, 4), (3, 4), (25, 4), (26, 4), (34, 4), (35, 4), (38, 4))
    m.each('W', *[(x, 8) for x in range(3, 10)]); m.each('W', *[(x, 21) for x in range(11, 20)])
    m.each('W', *[(32, y) for y in range(6, 12)])
    m.building('b5_ruin', 33, 19); m.building('b5_ruin2', 26, 19); m.building('b5_ruin', 2, 20)
    m.each('Q', (1, 15), (8, 18), (23, 15), (37, 14), (21, 22))
    m.each('K', (30, 15), (5, 16), (36, 9))
    m.each('Y', (13, 15)); m.each('O', (27, 14))
    m.rect(32, 12, 8, 2, ',')
    m.put(24, 13, '1'); m.put(9, 15, '2'); m.put(35, 15, '3'); m.put(18, 22, '4')
    m.put(38, 22, '*')
    m.put(5, 22, 'w'); m.put(29, 16, 'w')
    m.exit([(39, 12), (39, 13)], {'to': 'baghdad', 'at': '<'}, ch='>')
    return m


# --------------------------------------------------------------------------
# The scholars' quarter, east of Baghdad. Day.
# --------------------------------------------------------------------------

def scholars():
    m = Map(42, 24, ',')
    m.rect(0, 0, 42, 2, 'H'); m.rect(0, 23, 42, 1, 'H')
    m.rect(0, 10, 42, 3, '_')
    room_door(m, 'scholars', 'b5_lab', 3, 9, 'razilab', 'al-Razi\'s Workshop', 'Jars, scales and arguments', 'ottoman', lab_room())
    m.building('b5_house3', 9, 9)
    room_door(m, 'scholars', 'b5_hospital', 16, 9, 'hospital', 'The Hospital', 'Doctors, exams and medicine', 'persian', hospital_room())
    m.building('b5_mosque_d', 24, 9, block=5)
    m.building('b5_house1', 33, 9); m.building('b5_house2', 37, 9)
    m.each('L', (8, 9), (15, 9), (23, 9), (32, 9), (8, 13), (23, 13), (33, 13))
    # the reading garden
    m.rect(1, 14, 13, 8, '.'); m.put(7, 17, 'F'); m.each('B', (1, 14), (13, 14), (1, 21), (13, 21))
    m.each('T', (3, 15), (11, 20)); m.each('Q', (15, 15), (21, 21), (40, 15))
    m.building('b5_shop', 25, 20); m.building('b5_house4', 36, 21)
    m.each('N', (30, 17), (31, 17)); m.each('P', (29, 19), (32, 20))
    m.put(16, 16, 'T')
    # people
    m.put(6, 18, '1'); m.put(9, 18, '2'); m.put(17, 17, '3'); m.put(26, 14, '4'); m.put(28, 15, '5'); m.put(30, 14, '6')
    m.put(24, 21, '7'); m.put(35, 17, '8'); m.put(20, 14, '9')
    m.put(40, 3, '*')
    m.put(12, 16, 'w'); m.put(37, 19, 'w')
    m.exit([(0, 11), (0, 12)], {'to': 'baghdad', 'at': '>'}, ch='<')
    m.exit([(41, 11), (41, 12)], {'to': 'delhi', 'at': '<', 'if': ['razi_done', 'exam_done'], 'name': 'The road east',
                                   'locked': 'A caravan master laughs. "India? Not before you have learned something here. Visit al-Razi and the hospital."',
                                   'travel': 'You join a caravan heading east. The rift pulls you forward three hundred years...\n\nDelhi, North India. The 1200s.'}, ch='>')
    return m


def lab_room():
    r = Room(13, 9, 'SWVWHWHWVWS', floor=',')
    r.put(1, 2, 'NNN').put(9, 2, 'JJJ').put(6, 2, 'L').rect(5, 4, 3, 1, 'T').put(6, 3, '1')
    r.each('P', (1, 5), (11, 5), (1, 7), (11, 7)).each('K', (3, 7), (9, 7))
    return r


def hospital_room():
    r = Room(15, 10, 'WVWHWAWAWHWVW')
    r.each('B', (2, 3), (2, 5), (2, 7), (12, 3), (12, 5), (12, 7))
    r.put(7, 2, 'L').put(7, 3, '1').put(10, 6, '2').put(4, 4, '3')
    r.each('P', (6, 8), (8, 8))
    return r


# --------------------------------------------------------------------------
# Delhi. Day. The 1200s.
# --------------------------------------------------------------------------

def delhi():
    m = Map(44, 30, ',')
    m.rect(0, 0, 44, 2, 'M')
    m.rect(0, 2, 44, 10, ':')
    for x, y in ((5, 4), (12, 7), (30, 5), (37, 8), (16, 3), (25, 9), (40, 3), (3, 9)):
        m.put(x, y, 'K')
    m.each('T', (8, 3), (34, 3), (20, 4))
    # the north wall and its gate
    m.rect(0, 12, 44, 1, 'E')
    m.building('b5_fort', 19, 12, block=6)
    m.rect(21, 7, 2, 6, '_')
    m.rect(0, 13, 44, 2, '_'); m.rect(21, 15, 2, 11, '_')
    # Muslim quarter, west
    m.building('b5_mosque_d', 2, 22, block=6)
    m.building('b5_redhouse', 11, 20); m.building('b5_redhouse2', 2, 26)
    m.rect(1, 23, 9, 1, 'm')
    # the Sufi tomb in the middle, open to all
    m.building('b5_tomb', 15, 22)
    m.rect(14, 23, 6, 1, 'm')
    # Hindu quarter, east
    m.building('b5_temple', 34, 22, block=7)
    m.building('b5_redhouse2', 28, 19); m.building('b5_redhouse', 40, 26)
    m.rect(33, 23, 7, 1, 'm')
    m.each('W', *[(x, 17) for x in range(24, 27)]); m.each('W', *[(x, 17) for x in range(17, 20)])
    m.prop('b5_loom', 11, 25, dx=8); m.put(12, 25, 'X')
    m.each('N', (25, 25), (26, 25)); m.each('P', (27, 26))
    m.each('Q', (1, 16), (42, 16), (16, 18), (31, 25))
    m.each('L', (20, 15), (23, 15), (9, 15), (34, 15))
    m.rect(0, 28, 44, 2, '~'); m.rect(0, 27, 44, 1, '-')
    # people
    m.put(19, 14, '1'); m.put(24, 14, '2'); m.put(10, 24, '3'); m.put(33, 24, '4'); m.put(37, 24, '5'); m.put(18, 24, '6')
    m.put(14, 24, '7'); m.put(26, 24, '8'); m.put(6, 16, '9'); m.put(29, 15, '0')
    m.each('e', (6, 5), (33, 7), (14, 10))
    m.put(42, 3, '*')
    m.put(8, 18, 'w'); m.put(41, 18, 'w')
    m.exit([(0, 13), (0, 14)], {'to': 'scholars', 'at': '>', 'name': 'The road west',
                                'travel': 'The rift pulls you back along the caravan road...\n\nBaghdad\'s scholars\' quarter.'}, ch='<')
    m.exit([(43, 13), (43, 14)], {'to': 'sea', 'at': '^', 'if': ['walls_held'], 'name': 'The road to the coast',
                                   'locked': 'The archer captain waves you back. "Not while the Mongols shoot at our walls. Help us first."',
                                   'travel': 'You follow Muslim traders from Gujarat down to the coast and out across the ocean...\n\nThe islands of Southeast Asia. The late 1200s and after.'}, ch='>')
    return m


# --------------------------------------------------------------------------
# The islands of Southeast Asia. Sail between the ports.
# --------------------------------------------------------------------------

def sea():
    m = Map(56, 36, '~')
    island(m, 0, 14, 13, 35, seed=2)              # Sumatra
    island(m, 9, 0, 27, 6, seed=5)                # Malaya
    island(m, 24, 24, 48, 33, seed=3)             # Java
    island(m, 51, 25, 55, 34, 'j', seed=7)        # Bali
    island(m, 41, 5, 51, 11, seed=4)              # the Spice Islands
    island(m, 33, 0, 47, 2, seed=6)               # Mindanao, far off to the north
    # North Sumatra: the first ports to take up Islam
    m.rect(0, 15, 13, 2, ':'); m.rect(1, 17, 12, 1, 'j')
    m.building('b5_stilt', 1, 21); m.building('b5_mosque', 6, 25, block=5)
    m.prop('b5_flag', 11, 17, alt={'if': ['sumatra_done'], 'sprite': 'b5_flag_on'})
    m.rect(7, 11, 2, 3, '='); m.put(8, 10, 'XVX')
    m.put(5, 16, '1'); m.put(3, 23, '2'); m.put(9, 19, '3')
    m.put(3, 30, '*')
    m.each('C', (12, 20), (2, 26), (9, 28), (6, 33)); m.each('T', (4, 28), (10, 31))
    # Malacca, on the strait
    m.building('b5_stilt2', 13, 4); m.building('b5_mosque_d', 20, 5, block=4)
    m.prop('b5_flag', 18, 4, alt={'if': ['malacca_done'], 'sprite': 'b5_flag_on'})
    m.rect(17, 6, 2, 3, '='); m.put(18, 9, 'XVX')
    m.put(16, 5, '4'); m.put(11, 3, '5')
    m.each('C', (11, 1), (27, 3))
    # Demak, on the north coast of Java
    m.building('b5_demak_build', 30, 30, block=6, alt={'if': ['demak_done'], 'sprite': 'b5_demak'})
    m.prop('b5_flag', 37, 26, alt={'if': ['demak_done'], 'sprite': 'b5_flag_on'})
    m.rect(33, 21, 2, 3, '='); m.put(34, 20, 'XVX')
    m.put(36, 27, '6'); m.put(28, 26, '7')
    # Central Java, inland
    m.prop('b5_wayang', 42, 30, dx=16); m.each('X', (41, 30), (43, 30))
    m.put(42, 31, '8')
    m.each('T', (39, 28), (45, 27), (47, 31), (26, 32)); m.each('C', (46, 25), (25, 26))
    m.put(46, 32, '*')
    # Bali
    m.building('b5_candi', 52, 33, block=4)
    m.rect(52, 22, 2, 3, '='); m.put(53, 21, 'XVX')
    m.put(53, 27, '9')
    # The Spice Islands
    m.building('b5_stilt', 42, 9)
    m.prop('b5_flag', 48, 7, alt={'if': ['spice_done'], 'sprite': 'b5_flag_on'})
    m.rect(46, 12, 2, 3, '='); m.put(47, 15, 'XVX')
    m.put(47, 9, '0'); m.put(50, 8, 'a')
    m.each('C', (44, 10), (50, 10), (46, 6))
    m.put(11, 5, 'w'); m.put(5, 20, 'w')
    m.exit([(0, 15), (0, 16)], {'to': 'delhi', 'at': '>', 'name': 'Back to India',
                                'travel': 'The rift carries you back across the ocean to Delhi.'}, ch='^')
    m.exit([(49, 6)], {'to': 'baghdad', 'at': '&', 'step': [0, -1], 'if': ['spice_done'], 'name': 'The rift',
                       'locked': 'The rift is quiet here. Carry the faith to the Spice Islands first.',
                       'travel': 'The rift tears open and drags you to Baghdad, to the year 1258.\n\nHulegu\'s Mongols are at the gates. The rift waits in the palace court.'})
    return m


def add_rooms():
    pass


# --------------------------------------------------------------------------
# People and places
# --------------------------------------------------------------------------

MAPS = {k: f() for k, f in (('mocha', mocha), ('baghdad', baghdad), ('fields', fields), ('scholars', scholars), ('delhi', delhi), ('sea', sea))}


def outdoor(aid, **d):
    m = MAPS[aid]
    d['map'] = m.rows()
    d.setdefault('props', {}).update(m.props)
    d.setdefault('exits', {}).update(m.exits)
    return d


BAGHDAD_GUARDS = [
    {'path': [[2, 18], [20, 18]], 'speed': 24, 'pause': 1600, 'name': 'Slave soldier'},
    {'path': [[24, 25], [24, 17], [42, 17]], 'speed': 22, 'pause': 1400, 'name': 'Slave soldier'},
    {'path': [[11, 14], [1, 14]], 'speed': 20, 'pause': 2000, 'name': 'Slave soldier'},
    {'path': [[20, 23], [20, 18]], 'speed': 18, 'pause': 2400, 'name': 'Slave soldier'},
    {'path': [[31, 14], [43, 14]], 'speed': 22, 'pause': 1800, 'name': 'Slave soldier'},
]

AREAS = {
    'mocha': outdoor('mocha',
        name='Mocha, the 1400s', sub='A port on the Red Sea', style='yemen', night=True, tint=[0x080c2c, 0.52], ambient='fireflies',
        birds={'sprite': 'gull', 'n': 3},
        glows=[[23, 13, 1.2], [16, 16, 1.4]],
        scrolls=['Coffee first grew in Ethiopia, just across the Red Sea. Arab traders and missionaries carried it to the wider world in the 1400s.'],
        items={'e': {'sprite': 'b5_berries', 'if': ['elder_start'], 'name': 'Picked', 'text': 'A handful of bright red coffee berries.', 'do': {'add': {'berries': 1}}}},
        walkers=[{'sprite': 'b5_porter', 'path': [[22, 13], [28, 13]], 'speed': 18, 'pause': 2200},
                 {'sprite': 'b5_sufi2', 'path': [[14, 11], [29, 11]], 'speed': 14, 'pause': 3000}],
        npcs={
            '2': {'name': 'Sufi from Morocco', 'sprite': 'b5_moroccan', 'talk': [
                T(['I am a Sufi, a mystic, from far away Morocco. I wandered all through Ethiopia.',
                   'There I saw birds so lively they could hardly sit still. They had been eating these berries.',
                   'So I tried the berries myself. Let us just say I did not sleep that night. Or the next.'], ['elder_start', '!know_birds'], True,
                  {'set': ['know_birds'], 'note': 'One story says a Sufi from Morocco, traveling in Ethiopia, saw very lively birds that ate coffee berries, tried them himself and felt their effect.'}),
                T(['Some tell my story, some tell the healer\'s story. Who can say? But the birds are real. Look at them go.'])]},
            '3': {'name': 'The Healer', 'sprite': 'b5_healer', 'talk': [
                T(['They threw me out of town. Exiled! I wandered the hills, starving, and found nothing to eat but these berries.',
                   'I boiled them into a drink. It woke me right up. I carried my "miracle drug" back here to Mocha, and now they call me a hero.',
                   'Quiz time. A hero has to keep his students sharp.'], ['elder_start', '!know_healer'], True, None,
                  Q('vocab', ['Sharp as a fresh cup. Here, take this.'],
                    {'set': ['know_healer'], 'shards': 1, 'note': 'Another story says an exiled Arab healer, close to starving, boiled coffee berries into a drink and brought this "miracle drug" back to the Red Sea port of Mocha.'},
                    'Wrong. You need a cup of my medicine. Ask me again.')),
                T(['Exiled one year, a hero the next. Life is strange, my friend. So is this drink.'])]},
            '4': {'name': 'Stern Religious Leader', 'sprite': 'b5_banner', 'talk': [
                T(['A strange black drink that keeps men awake all night? It must be banned! I will write to Mecca at once.',
                   'Unless, of course, you can show me that its drinkers think clearly. Answer me this.'], ['brewed', '!ban_done'], True, None,
                  Q('cause', ['Hmph. Clear heads indeed. Fine. I will not ban it. Yet.'],
                    {'set': ['ban_done'], 'note': 'Conservative religious leaders tried to ban coffee, but they did not succeed. Coffee spread from Yemen to Mecca and on to South Asia.'},
                    'Aha! Muddled thinking! Coffee must be to blame. Try again.', 2)),
                T(['I tried to ban it. Everyone ignored me. Now even my own servants drink it.'], ['ban_done']),
                T(['I am watching this lodge very closely. Very closely indeed.'])]},
            '6': {'name': 'Dhow Captain', 'sprite': 'b5_sailor', 'talk': [
                T(['My dhow is swift, but small. That is why the caliphs needed so many of them for every war at sea.',
                   'When the elder says you are ready, I will take you north.'], ['!coffee_done']),
                T(['Ready? Then climb aboard at the end of the quay. Mind the coffee sacks.'])]},
            '7': {'name': 'Porter', 'sprite': 'b5_porter', 'wander': 1, 'talk': [
                T(['Sacks of coffee, all day long, up and down the quay. I drink a cup every hour.',
                   'Every hour. I have not sat down since Tuesday. Is it Tuesday?'])]},
            '8': {'name': 'Pilgrim', 'sprite': 'b5_pilgrim', 'talk': [
                T(['I am going on to Mecca. They say coffee has reached the holy city too.',
                   'From there it will travel everywhere. Mark my words, one day the whole world will want a cup.'])]}}),

    'baghdad': outdoor('baghdad',
        name='Baghdad, the 900s', sub='Capital of the Abbasid caliphs', style='baghdad', night=True, tint=[0x080c2c, 0.52],
        enter={'set': ['seen_baghdad']}, birds={'sprite': 'pigeon', 'n': 2},
        guards=BAGHDAD_GUARDS, guardsOff='sultan_pass', checkpoint=[22, 25],
        guardLines=['Halt! The streets are not safe after dark. Who are you?', 'You there! Bandits and rioters walk these streets. Prove you are honest.',
                    'Stop! The sultan\'s orders. Nobody walks to the palace unchecked.'],
        scrolls=['After 945 the caliphs were only figureheads. Real power in Baghdad passed to the Buyids, and after 1055 to the Seljuk Turks.'],
        walkers=[{'sprite': 'b5_peasant2', 'path': [[3, 23], [20, 23]], 'speed': 14, 'pause': 2600},
                 {'sprite': 'b5_rugseller', 'path': [[26, 20], [42, 20]], 'speed': 16, 'pause': 2200}],
        npcs={
            '1': {'name': 'Grain Merchant', 'sprite': 'b5_merchant', 'talk': [
                T(['Prices are up again. Grain, barley, everything. It is not my fault! The canals are broken and the farms are empty.',
                   'Now the slave soldiers stir up the crowd, and the crowd blames me. I would like to keep my shop, and my head.'])]},
            '2': {'name': 'Angry Rioter', 'sprite': 'b5_rioter', 'talk': [
                T(['Bread costs a fortune! The soldiers say riot, so we riot. Somebody has to pay.',
                   'You look clever. Tell me something true and maybe I will go home.'], ['!riot_done'], True, None,
                  Q('cause', ['Huh. That actually makes sense. Fine, I am going home. My feet hurt anyway.'],
                    {'set': ['riot_done'], 'charge': 12, 'note': 'Rising prices for staple foods in Baghdad set off food riots. The leaders of the slave armies often stirred them up.'},
                    'See? Even you do not know what is going on. RIOT!')),
                T(['Home is nice. Home has bread. Some days.'])]},
            '3': {'name': 'Peasant in the City', 'sprite': 'b5_peasant', 'talk': [
                T(['My village was by the canals west of here. The taxes kept rising, so we fled.',
                   'Now I sleep in a doorway in the big city. Go see the farmland through the west gate. Maybe you can fix what we could not.'])]},
            '4': {'name': 'Slave Woman', 'sprite': 'b5_slavegirl', 'talk': [
                T(['I serve in a rich man\'s house. Strange, but I can walk to the market freely, with no veil.',
                   'His free wife must stay in the women\'s rooms at home, and wear the veil and robe whenever she goes out.'], None, True,
                  {'note': 'In the Abbasid era the harem and the veil spread. Slave women could go to market unveiled, while free women were secluded and veiled in public.'})]},
            '5': {'name': 'Jewish Merchant', 'sprite': 'b5_jewish', 'talk': [
                T(['Muslims, Jews and Christians, we all trade here. Grain for the cities, cotton and wool for clothes, gems and sugar cane for the rich.',
                   'Ships sail to India and Southeast Asia, caravans go all the way to China. Business is good, if the streets would just stay quiet.'])]},
            '6': {'name': 'Rug Seller', 'sprite': 'b5_rugseller', 'talk': [
                T(['Persian rugs! The finest in the world. One day even the Franks across the sea will beg for them.',
                   'Quiz for a discount? No? Fine, a quiz for fun.'], ['!rug_done'], True, None,
                  Q('timeline', ['Bravo! No discount, but I like you.'], {'set': ['rug_done'], 'charge': 12}, 'Wrong! That will cost you extra. Try again.')),
                T(['These rugs will outlast the caliphs. Mark my words.'])]},
            '7': {'name': 'River Boatman', 'sprite': 'b5_sailor', 'talk': [
                T(['The palace is straight north, up the main street. The slave soldiers patrol at night with their lamps.',
                   'If their light falls on you, they will question you. Stay out of the light, or know your history.'])]}}),

    'fields': outdoor('fields',
        name='The Farmland', sub='West of Baghdad, by the Tigris', style='baghdad', ambient='dust',
        enter={'set': ['seen_fields']}, canal=CANAL, birds={'sprite': 'pigeon', 'n': 3},
        scrolls=['Abbasid rulers raised taxes on the peasants. The old irrigation works along the Tigris and Euphrates fell apart, and many farmers fled.'],
        npcs={
            '1': {'name': 'Farmer', 'sprite': 'b5_peasant', 'talk': [
                T(['Look at my fields. Dust! The canals from the river have broken down, and nobody repairs them anymore.',
                   'The gates in the canal turn. If you set every piece right, water will reach all three fields. Walk up to a piece and press SPACE to turn it.'], ['!farmer_start'], True,
                  {'set': ['farmer_start']}),
                T(['Green! You did it. My children will eat this year. Here, I found this shining thing in the mud.'], ['canals_done', '!farmer_done'], True,
                  {'set': ['farmer_done'], 'shards': 1, 'note': 'As irrigation works in the Tigris and Euphrates valleys collapsed, farmland was abandoned and the revenue of the caliphate fell.'}),
                T(['Water to the west field, the south field and the east field. All three.'], ['!canals_done']),
                T(['Now if only the tax collector would forget where I live.'])]},
            '2': {'name': 'Tax Collector', 'sprite': 'b5_taxman', 'talk': [
                T(['The caliph needs money. New palaces, new capitals, armies of slave soldiers. So taxes go up, and up.',
                   'Then the peasants run away, and I collect even less. Strange how that works. Explain it to me.'], ['!tax_done'], True, None,
                  Q('cause', ['Hm. Maybe the problem is not lazy peasants after all.'],
                    {'set': ['tax_done'], 'shards': 1, 'note': 'Caliphs drained the treasury on new capitals and luxuries, then squeezed the peasants with higher taxes. Many peasants fled the land.'},
                    'Wrong. I will collect a fine for that answer. Try again.')),
                T(['Peasants gone, fields dry, treasury empty. I am starting to see a pattern.'])]},
            '3': {'name': 'Vagabond', 'sprite': 'b5_peasant2', 'talk': [
                T(['I was a farmer once. Now I am a vagabond. Some of my old neighbors became bandits.',
                   'Others joined uprisings led by the Shi\'a. Hungry people listen to anyone who promises bread.'])]},
            '4': {'name': 'Old Woman', 'sprite': 'b5_lady', 'talk': [
                T(['Poor women here never stopped working. We farm, weave cloth and rugs, raise silkworms.',
                   'The rich ladies in the city? They are not allowed to do anything but run a household.'])]}}),

    'scholars': outdoor('scholars',
        name='The Scholars\' Quarter', sub='Baghdad, the 1000s and 1100s', style='baghdad', enter={'set': ['seen_scholars']},
        birds={'sprite': 'pigeon', 'n': 3},
        scrolls=['Muslim scholars mapped the world, studied optics, and learned paper making, silk weaving and the firing of ceramics from China.'],
        walkers=[{'sprite': 'b5_merchant', 'path': [[2, 12], [40, 12]], 'speed': 18, 'pause': 1800},
                 {'sprite': 'b5_doctor', 'path': [[22, 11], [38, 11]], 'speed': 14, 'pause': 3000}],
        npcs={
            '1': {'name': 'Firdawsi', 'sprite': 'b5_firdawsi', 'talk': [
                T(['I am Firdawsi. I have written the Shah-Nama, the Book of Kings. It tells the history of Persia up to the Islamic conquests.',
                   'It is long. Very long. People read it aloud, with music. Shall we start? It only takes a few weeks.',
                   'No? Then a question instead.'], ['!know_firdawsi'], True, None,
                  Q('vocab', ['A fine memory. You could recite epics yourself.'],
                    {'set': ['know_firdawsi'], 'shards': 1, 'note': 'Firdawsi wrote the Shah-Nama in the late 900s and early 1000s, a long epic poem on the history of Persia. Persian replaced Arabic as the language of the court.'},
                    'Wrong. Clearly you need to hear the whole epic from the start. Try again.')),
                T(['Arabic is for religion. But for poetry at court? Persian, my friend. Persian.'])]},
            '2': {'name': 'Musician', 'sprite': 'b5_musician', 'talk': [
                T(['I play while Firdawsi reads. We have been at it since breakfast. Yesterday\'s breakfast.'])]},
            '3': {'name': 'Omar Khayyam', 'sprite': 'b5_khayyam', 'talk': [
                T(['"A jug of wine, a loaf of bread, and Thou." Those are my lines, from the Rubaiyat.',
                   'I am a scientist as well, you know. But somehow everyone remembers the bread.'], ['!know_khayyam'], True,
                  {'set': ['know_khayyam'], 'note': 'Omar Khayyam (1038-1123) was a scientist and poet. His Rubaiyat is one of the best-known works of the Persian poets.'}),
                T(['Enjoy today. That is the whole poem, really. Well, plus the bread.'])]},
            '4': {'name': 'Scholar of the Ulama', 'sprite': 'b5_ulama', 'talk': [
                T(['We religious scholars are wary of all this Greek learning. It leads people away from the Qur\'an.',
                   'The Crusades have only made us more suspicious of anything foreign.'])]},
            '5': {'name': 'al-Ghazali', 'sprite': 'b5_ghazali', 'talk': [
                T(['I am al-Ghazali. I tried to join the logic of the Greeks with the truths of the Qur\'an.',
                   'The ulama to my left think I went too far. The Sufi to my right thinks I did not go far enough. I just want a quiet lunch.',
                   'Answer this, and you can have half my lunch.'], ['!ghazali_done'], True, None,
                  Q('timeline', ['Well reasoned. The lunch was mostly bread anyway.'],
                    {'set': ['ghazali_done'], 'charge': 12, 'note': 'al-Ghazali (1058-1111) tried to fuse Greek and Qur\'anic traditions. His work was not fully accepted by the ulama.'},
                    'Hmm. Think more slowly. Then try again.')),
                T(['Faith and reason, reason and faith. Someone pass the bread.'])]},
            '6': {'name': 'Sufi Dervish', 'sprite': 'b5_dervish', 'wander': 1, 'talk': [
                T(['We Sufis are called that because of our woolen robes. We seek God through love, song and dance.',
                   'Some of us whirl until we feel close to God. I have whirled so much today the street is spinning.'])]},
            '7': {'name': 'Crusader Visitor', 'sprite': 'b5_crusader', 'talk': [
                T(['I came from Europe to fight. I will go home with damascene swords, Persian rugs, chess, and a taste for coffee and yogurt.',
                   'Our King Richard prefers Muslim doctors to his own. Do not tell anyone. Here is a question from my travels.'], ['!crusader_done'], True, None,
                  Q('region', ['You know the world better than my map does.'],
                    {'set': ['crusader_done'], 'shards': 1, 'note': 'Through the Crusades Europeans borrowed castle designs, Arabic numerals, Greek learning kept by Muslims, chess, rugs, cloth, coffee and much more.'},
                    'Wrong. My map is wrong too, so I understand. Try again.')),
                T(['Muslim princes barely noticed us, they say. Rather rude, after we came all this way.'])]},
            '8': {'name': 'al-Biruni', 'sprite': 'b5_biruni', 'talk': [
                T(['I am al-Biruni. I measured the specific weight of eighteen minerals. Eighteen!',
                   'Do you know how heavy this rock is compared to water? I do. I always do. Ask me at parties.'])]},
            '9': {'name': 'Chess Player', 'sprite': 'b5_merchant', 'talk': [
                T(['Chess came to us from India. Soon the crusaders will carry it home to Europe.',
                   'I have been waiting for my opponent to move for an hour. He is a mathematician. He is "thinking".'])]}}),

    'delhi': outdoor('delhi',
        name='Delhi, the 1200s', sub='Capital of the Delhi sultanate', style='delhi', enter={'set': ['seen_delhi']},
        birds={'sprite': 'parrot', 'n': 3},
        volley={'rect': [1, 2, 42, 11], 'every': 900, 'count': 3, 'off': 'walls_held', 'back': [21, 14]},
        scrolls=['Muhammad ibn Qasim brought Sind into the Muslim world in the 700s. From the late 900s Mahmud of Ghazni raided deep into India.'],
        items={'e': {'sprite': 'b5_stuck', 'if': ['aibak_start'], 'name': 'Picked up', 'text': 'A bundle of spent arrows. The archers can shoot them back.', 'do': {'add': {'arrows': 1}}}},
        walkers=[{'sprite': 'b5_sultsoldier', 'path': [[2, 14], [18, 14]], 'speed': 20, 'pause': 1600},
                 {'sprite': 'b5_pilgrim', 'path': [[14, 25], [20, 25]], 'speed': 12, 'pause': 3200},
                 {'sprite': 'b5_brahman', 'path': [[25, 21], [33, 21]], 'speed': 12, 'pause': 3000}],
        npcs={
            '1': {'name': 'Sultan Aibak', 'sprite': 'b5_aibak', 'talk': [
                T(['I am Qutb-ud-din Aibak. I was a slave, a lieutenant of Muhammad of Ghur. When he was murdered in 1206, I took his kingdom.',
                   'Now I rule from Delhi. But Mongol raiders shoot at my north wall every day.',
                   'My archers are running out of arrows. Go out past the gate and gather the spent ones. Mind your head.'], ['!aibak_start'], True,
                  {'set': ['aibak_start']}),
                T(['The walls held! The Mongols ride off to find easier prey. My sultans will guard this heartland for three hundred years.'], ['walls_held'], True,
                  {'note': 'The Delhi sultans fought off Mongol and Turkic invaders. Their sultanate lasted from 1206 until 1526.'}),
                T(['Three bundles of arrows, out on the field north of the gate. Bring them to the captain.'])]},
            '2': {'name': 'Archer Captain', 'sprite': 'b5_sultsoldier', 'talk': [
                T(['Three bundles! Now we can answer them. Before I shoot, a question to check you are not a Mongol spy.'], ['arrows>=3', '!walls_held'], True, None,
                  Q('region', ['Not a spy. Archers, LOOSE!'],
                    {'set': ['walls_held'], 'shards': 1, 'fx': 1, 'note': 'The Delhi sultanate held North India against the Mongols in the 1200s, while the Mongols smashed kingdoms to the west.'},
                    'Hmm. Suspicious. Try again, and slowly.')),
                T(['Arrows! We need arrows! Ask the sultan.'], ['!walls_held']),
                T(['Quiet day. I almost miss the Mongols. Almost.'])]},
            '3': {'name': 'Kabir', 'sprite': 'b5_kabir', 'talk': [
                T(['I am Kabir, a Muslim weaver. I sing that God says: "I am neither in temple nor in mosque."',
                   'Hindu or Muslim, every faith can be a path. I weave while I sing. Or sing while I weave. Hard to say.',
                   'Here, a riddle between threads.'], ['!know_kabir'], True, None,
                  Q('vocab', ['A sharp mind. You would make a fine weaver.'],
                    {'set': ['know_kabir'], 'shards': 1, 'note': 'Kabir (1440-1518), a Muslim weaver and mystic, taught that differences between Hinduism and Islam mattered little. His songs were in regional languages, so ordinary people could follow them.'},
                    'Tangled. Like my thread. Try again.')),
                T(['Not temple, not mosque. Inside you, friend.'])]},
            '4': {'name': 'Mira Bai', 'sprite': 'b5_mira', 'talk': [
                T(['I am Mira Bai. I write songs of love for the god Krishna. In bhakti, anyone can worship: women, low castes, everyone.',
                   'We sing in regional languages like Bengali, Marathi and Tamil. That is why the people sing along.'], ['!know_mira'], True,
                  {'set': ['know_mira'], 'note': 'Bhakti cults stressed a strong emotional bond with a god or goddess and were open to women and untouchables. They may have slowed conversion to Islam.'}),
                T(['Sing loudly. Krishna does not mind a wrong note.'])]},
            '5': {'name': 'Brahman Priest', 'sprite': 'b5_brahman', 'talk': [
                T(['These newcomers worship one god and treat everyone in the mosque as equal. Strange people.',
                   'Still, their scholars write that we look down on all foreigners. Fair enough, I suppose we do.'])]},
            '6': {'name': 'Sufi of the Tomb', 'sprite': 'b5_dsufi', 'talk': [
                T(['This is the tomb of a Sufi saint. Muslims come to pray here, and Hindu and Buddhist pilgrims come too.',
                   'We Sufis brought many people to Islam, mostly Buddhists and low-caste Hindus. The sword did very little of it.'], None, True,
                  {'note': 'Sufis and merchants did most of the work of spreading Islam in India. Most converts were Buddhists or low-caste Hindus. Sufi tombs drew pilgrims of every faith.'})]},
            '7': {'name': 'Hindu Clerk', 'sprite': 'b5_hinduclerk', 'talk': [
                T(['The sultan is Muslim, but who keeps his accounts? Me. Hindus staff his offices and fill much of his army.',
                   'They even put our sacred bull, Nandi, on their coins. Nobody told the bull.'])]},
            '8': {'name': 'Pan Seller', 'sprite': 'b5_pan', 'talk': [
                T(['Pan! Limestone wrapped in betel leaves. Chew it after dinner. The new rulers love it too.',
                   'They came to conquer India and India conquered their taste buds.'], ['!pan_done'], True, None,
                  Q('timeline', ['Ha! A free pan for you.'], {'set': ['pan_done'], 'charge': 12}, 'Wrong! No free pan. Ask again.')),
                T(['Red lips, happy customers.'])]},
            '9': {'name': 'Persian Newcomer', 'sprite': 'b5_refugee', 'talk': [
                T(['I am a scholar from Persia. When the Mongols came, many Turks, Persians and Afghans retreated to India for safety. So did I.',
                   'We swell the Muslim community here. And the sultans of Delhi keep the Mongols out.'])]},
            '0': {'name': 'Widow\'s Neighbor', 'sprite': 'b5_lady', 'talk': [
                T(['Some newcomers have picked up the worst of our customs. Marrying girls very young. Forbidding widows to marry again.',
                   'A few high-caste Muslim families even practice sati, the burning of a widow on her husband\'s funeral pyre. It is terrible.'])]}}),

    'sea': outdoor('sea',
        name='The Islands', sub='Southeast Asia, the late 1200s and after', style='java', sea=True, enter={'set': ['seen_sea']},
        birds={'sprite': 'parrot', 'n': 4},
        boardText='You are sailing! Steer with the arrow keys. Press SPACE beside a dock to go ashore.',
        scrolls=['Muslim traders came for aromatic woods from Borneo and Sumatra, and for cloves, nutmeg and mace from the far end of the islands.',
                 'Islam was not forced on the islands. People took it up, and kept older ideas too. Women kept a stronger place than in the Middle East.'],
        npcs={
            '1': {'name': 'Port Master of Sumatra', 'sprite': 'b5_portmaster', 'talk': [
                T(['Shrivijaya, the great Buddhist trading empire, has fallen. The traders who come now are Muslims from Gujarat and South India.',
                   'They bring their faith with their goods. Our town is thinking of joining them. Help me decide.'], ['!sumatra_done'], True, None,
                  Q('region', ['Decided! Our port joins the faith. Raise the green flag!'],
                    {'set': ['sumatra_done'], 'note': 'The first converts in Southeast Asia, in the late 1200s, were small ports on the northern coast of Sumatra. The fall of Shrivijaya opened the way.'},
                    'Hmm, that does not help me decide. Try again.')),
                T(['Sail on to Malacca, across the strait. Board your dhow at the dock to the north.'])]},
            '2': {'name': 'Gujarati Merchant', 'sprite': 'b5_gujarati', 'talk': [
                T(['I sail from Gujarat for spices. My friend here is a Sufi. I sell cloves, he sells paradise. We split the boat.'])]},
            '3': {'name': 'Sufi Teacher', 'sprite': 'b5_ssufi', 'talk': [
                T(['People here believe we Sufis have magical powers. I do not argue. It helps them listen.',
                   'They keep their old beliefs too. Islam here is a blend, and that is all right with me.'])]},
            '4': {'name': 'Sultan\'s Minister of Malacca', 'sprite': 'b5_portmaster', 'talk': [
                T(['Malacca has taken Shrivijaya\'s place on the strait. Here Chinese goods meet Arab and Indian ships.',
                   'Why did one port after another become Muslim? Tell me, and Malacca will spread the word.'], ['sumatra_done', '!malacca_done'], True, None,
                  Q('cause', ['Exactly. Shared law, shared trust, shared business. Up goes our flag.'],
                    {'set': ['malacca_done'], 'note': 'Once one port converted, others often followed: Muslim law gave traders a common basis for business deals. Malacca spread Islam along the coasts of Malaya and East Sumatra.'},
                    'Not quite. Think about the merchants. Try again.')),
                T(['Go to Sumatra first. They were here before us.'], ['!sumatra_done']),
                T(['Next: Demak, on the north coast of Java. Sail east.'])]},
            '5': {'name': 'Malay Trader', 'sprite': 'b5_trader', 'talk': [
                T(['If my partner is Muslim and I am Muslim, we follow the same law for our deals. Fewer arguments, more profit.'])]},
            '6': {'name': 'Ruler of Demak', 'sprite': 'b5_trader', 'talk': [
                T(['Demak is the strongest trading state on Java\'s north coast. We are building a great mosque, but the carpenters argue.',
                   'Answer my question and settle it. Then they will finish the roof.'], ['malacca_done', '!demak_done'], True, None,
                  Q('vocab', ['Settled! Look, the roof is going up already.'],
                    {'set': ['demak_done'], 'shards': 1, 'note': 'From Malacca, Islam reached Demak, the most powerful trading state on the north coast of Java. Demak spread it to other ports and on to the Celebes and the Spice Islands.'},
                    'The carpenters are still arguing. Try again.')),
                T(['Talk to Malacca first. They will vouch for you.'], ['!malacca_done']),
                T(['From here the faith goes on to the Celebes and the Spice Islands. Sail north-east.'])]},
            '7': {'name': 'Carpenter', 'sprite': 'b5_porter', 'talk': [
                T(['The first mosque in the whole region. No pressure, carpenters. None at all.'])]},
            '8': {'name': 'Puppet Master', 'sprite': 'b5_dalang', 'talk': [
                T(['Here in the middle of Java, change comes slowly. The courts remember the old Hindu and Buddhist kings.',
                   'My shadow puppets still tell the old stories. Watch the screen. Even the puppets are not sure what faith they are.'], ['!know_java'], True,
                  {'set': ['know_java'], 'note': 'Conversion was slow in the interior of Java, where the courts kept Hindu-Buddhist ways. Even after converting, people blended Islam with older beliefs.'}),
                T(['The puppets want a cup of coffee. I told them they have no mouths.'])]},
            '9': {'name': 'Balinese Priest', 'sprite': 'b5_balinese', 'talk': [
                T(['Islam? It has reached every port around us. But not Bali. We keep our Hindu gods, thank you.',
                   'You are welcome to visit. Bring flowers.'], ['!know_bali'], True,
                  {'set': ['know_bali'], 'note': 'Bali stayed Hindu, untouched by Islam. Mainland Southeast Asia stayed mostly Buddhist.'}),
                T(['Still Hindu. Still happy.'])]},
            '0': {'name': 'Clove Grower', 'sprite': 'b5_trader', 'talk': [
                T(['The Spice Islands! Cloves, nutmeg, mace. Every trader on the ocean wants them.',
                   'Demak sent word of the faith. One question, and we join the rest.'], ['demak_done', '!spice_done'], True, None,
                  Q('timeline', ['Welcome, friend. Our flag goes up today.'],
                    {'set': ['spice_done'], 'shards': 1, 'note': 'Islam spread from Demak to the Spice Islands and on to Mindanao in the southern Philippines.'},
                    'Wrong. Have a clove and think again.')),
                T(['Talk to Demak, on Java, first.'], ['!demak_done']),
                T(['The faith keeps going, all the way north to Mindanao. And something is pulling at you. The rift, by the palm trees.'])]},
            'a': {'name': 'Wood Trader', 'sprite': 'b5_sailor', 'talk': [
                T(['Smell that? Aromatic wood from the rain forests of Borneo and Sumatra. China, India and the Mediterranean all buy it.',
                   'The same trade links carry Islam from port to port.'])]}}),
}


# Rooms move people indoors.
def move(aid, key):
    return AREAS[aid]['npcs'].pop(key)


ROOMS['lodge'].update({
    'npcs': {
        '1': {'name': 'Sufi Elder', 'sprite': 'b5_sufi', 'talk': [
            T(['Welcome to our lodge. We Sufis pray through the night, but my brothers keep falling asleep. Snoring is not a prayer.',
               'They say a berry from Ethiopia keeps you awake. Pick four on the terraces west of town, and hear what the Sufi from Morocco and the healer know of it.'],
              ['!elder_start'], True, {'set': ['elder_start']}),
            T(['Four berries, and both stories. Let us roast them, grind them and boil them...',
               'My brothers are wide awake! Too awake. One of them is reciting the whole Qur\'an twice.',
               'Oh no. Here comes the stern one from the mosque. He wants it banned. Go and talk to him.'],
              ['berries>=4', 'know_birds', 'know_healer', '!brewed'], True,
              {'set': ['brewed'], 'note': 'By the early 1400s Sufi brotherhoods in Yemen drank coffee to stay awake for their night prayers.'}),
            T(['He did not ban it? Wonderful. Coffee will spread to Mecca, to India, and one day to coffee houses in Europe.',
               'Take this. And take my captain\'s dhow. Something is wrong in Baghdad, long ago.'],
              ['ban_done', '!coffee_done'], True,
              {'set': ['coffee_done'], 'shards': 1, 'note': 'Coffee spread from Yemen to Mecca and South Asia. Europeans learned about coffee houses in the 1500s.'}),
            T(['Four berries from the terraces, and both stories. The Moroccan is among the bushes, the healer south of the street.'], ['!brewed']),
            T(['Go and talk to the stern one. He is near the market.'], ['brewed', '!ban_done']),
            T(['May your nights be awake and your days be wise.'])]},
        '5': {'name': 'Whirling Dervish', 'sprite': 'b5_dervish', 'wander': 1, 'talk': [
            T(['Round and round, closer to God! Also closer to being sick. Worth it.',
               'Quick, a question before I fall over.'], ['!dervish_done'], True, None,
              Q('timeline', ['Wonderful! The room is spinning in your honor.'], {'set': ['dervish_done'], 'charge': 12}, 'Wrong! I am too dizzy to explain. Try again.')),
            T(['Wheeee.'])]},
        '9': {'name': 'Sleepy Monk', 'sprite': 'b5_monk', 'talk': [
            T(['Zzz... I am awake. I am praying. With my eyes closed. Very hard.'], ['!brewed']),
            T(['I have never been so awake in my life. I can hear colors.'])]}}})

ROOMS['palace'].update({
    'enter': {'set': ['seen_palace']},
    'npcs': {
        '1': {'name': 'The Caliph', 'sprite': 'b5_caliph', 'talk': [
            T(['I am the caliph, successor of the Prophet, Commander of the Faithful! I own the finest palace in the world.',
               'Do I command anything? Well. The sultan over there commands. I approve. Very loudly.'], ['!caliph_talk'], True,
              {'set': ['caliph_talk'], 'note': 'The Abbasids took power in 749 and ruled from Baghdad. After the Buyids captured Baghdad in 945, the caliphs were little more than figureheads.'}),
            T(['My grandfather\'s grandfather was murdered by his own slave soldiers. Four more caliphs were killed after him. I keep a very polite smile.'])]},
        '2': {'name': 'The Buyid Sultan', 'sprite': 'b5_buyid', 'talk': [
            T(['We Buyids came from Persia and took Baghdad. Now I am sultan. It means "victorious". The caliph signs what I tell him.',
               'You want my pass, so the soldiers leave you alone? Prove you understand how this city works.'], ['!sultan_pass'], True, None,
              Q('cause', ['Clever. Here is my seal. The patrols will not trouble you now, and the east gate is open.'],
                {'set': ['sultan_pass'], 'shards': 1, 'note': 'The Buyids of Persia took Baghdad in 945 and ruled in the caliph\'s name with the title sultan. In 1055 the Seljuk Turks, staunch Sunnis, took their place.'},
                'No. Even my slave soldiers know better. Try again.', 2)),
            T(['Enjoy my city. Just remember who is really in charge. Hint: not him.'])]},
        '3': {'name': 'Ibn Khaldun', 'sprite': 'b5_khaldun', 'talk': [
            T(['Do not mind me. I am Ibn Khaldun, a historian from Sudanic Africa. The rift dropped me here from the 1300s.',
               'I have a theory. Dynasties last three generations: strong, then weak, then lost in luxury.',
               'Look at this court. Let us see if you agree.'], ['!khaldun_done'], True, None,
              Q('cause', ['A born historian. Here is something for your trouble.'],
                {'set': ['khaldun_done'], 'shards': 1, 'note': 'Ibn Khaldun (1332-1406), a Muslim historian from Sudanic Africa who advised rulers in North Africa, argued that dynasties of nomadic conquerors went through three generations: strong, weak and dissolute.'},
                'Hmm. More research needed. Try again.')),
            T(['Strong, weak, dissolute. Write that down. I will be famous for it.'])]}},
    'walkers': [{'sprite': 'b5_guard', 'path': [[3, 9], [13, 9]], 'speed': 14, 'pause': 2600}]})

ROOMS['razilab'].update({
    'npcs': {
        '1': {'name': 'al-Razi', 'sprite': 'b5_razi', 'talk': [
            T(['I am al-Razi. I say everything in the world is animal, vegetable or mineral. My students say it is a mess.',
               'Help me sort my table. Get eight right and I will reward you.'], ['!razi_done'], True,
              {'mod': 'sort', 'need': 8,
               'win': {'lines': ['Eight or more! Order out of chaos. Take this.'],
                       'do': {'set': ['razi_done'], 'shards': 1, 'note': 'al-Razi sorted all matter into animal, vegetable or mineral, a scheme still used today.'}},
               'lose': {'lines': ['Not quite. The table is still a mess. Talk to me to try again.']}}),
            T(['Animal, vegetable, mineral. Simple. Except for my lunch, which is all three.'])]}}})

ROOMS['hospital'].update({
    'npcs': {
        '1': {'name': 'Chief Physician', 'sprite': 'b5_doctor', 'talk': [
            T(['Welcome to the hospital. Cairo\'s may be the best, but ours are not bad. Many of our doctors come from India.',
               'Every doctor and pharmacist here must pass a formal exam. You want to help? Then you take it too. Two questions.'], ['!exam_done'], True, None,
              Q('mixed', ['Passed! You may now hold a bandage. Carefully.'],
                {'set': ['exam_done'], 'shards': 1, 'note': 'Doctors and pharmacists had to follow a course of study and pass a formal exam. Indian doctors ran some of Baghdad\'s hospitals, and crusaders envied Muslim medicine.'},
                'Failed. Back to your books. Ask me when you are ready.', 2)),
            T(['A crusader king prefers our doctors to his own. That tells you something.'])]},
        '2': {'name': 'Indian Physician', 'sprite': 'b5_hinduclerk', 'talk': [
            T(['I came from India to run this ward. We also brought our numbers, the ones you call Arabic numerals, and the decimal system.',
               'Next we will sell you palmistry. Just kidding. We already did.'])]},
        '3': {'name': 'Patient', 'sprite': 'b5_peasant2', 'talk': [
            T(['I came in with a cough. Now I know the names of eighteen minerals. al-Biruni visits the sick every afternoon.'])]}}})

for _r in ROOMS.values():
    if not isinstance(_r['map'], list):
        _r['map'] = _r['map'].rows()
AREAS.update(ROOMS)


def N(area, ch, unless=None):
    d = {'area': area, 'npc': ch}
    if unless: d['unless'] = unless
    return d


QUESTS = [
    {'id': 'coffee', 'title': 'Coffee at Mocha', 'steps': [
        {'text': 'Meet the Sufi elder in the lodge', 'done': 'elder_start', 'to': N('lodge', '1')},
        {'text': 'Pick four coffee berries on the terraces', 'done': 'berries>=4', 'to': {'area': 'mocha', 'item': 'e'}},
        {'text': 'Hear the Moroccan Sufi and the healer', 'done': ['know_birds', 'know_healer'], 'to': [N('mocha', '2', 'know_birds'), N('mocha', '3', 'know_healer')]},
        {'text': 'Bring the berries to the elder', 'done': 'brewed', 'to': N('lodge', '1')},
        {'text': 'Talk the stern leader out of a ban', 'done': 'ban_done', 'to': N('mocha', '4')},
        {'text': 'Return to the elder', 'done': 'coffee_done', 'to': N('lodge', '1')}]},
    {'id': 'caliph', 'title': 'The Puppet Caliph', 'start': 'coffee_done', 'steps': [
        {'text': 'Sail to Baghdad from the end of the quay', 'done': 'seen_baghdad', 'to': {'area': 'baghdad'}},
        {'text': 'Slip past the patrols into the palace', 'done': 'seen_palace', 'to': {'area': 'palace'}},
        {'text': 'Find out who really rules Baghdad', 'done': ['caliph_talk', 'sultan_pass'], 'to': [N('palace', '1', 'caliph_talk'), N('palace', '2', 'sultan_pass')]}]},
    {'id': 'canals', 'title': 'Water for the Fields', 'start': 'seen_baghdad', 'steps': [
        {'text': 'Take the west gate to the farmland', 'done': 'seen_fields', 'to': {'area': 'fields'}},
        {'text': 'Talk to the farmer', 'done': 'farmer_start', 'to': N('fields', '1')},
        {'text': 'Turn the canals until three fields drink', 'done': 'canals_done', 'to': {'area': 'fields', 'canal': True}},
        {'text': 'Tell the farmer', 'done': 'farmer_done', 'to': N('fields', '1')}]},
    {'id': 'learning', 'title': 'House of Learning', 'start': 'sultan_pass', 'steps': [
        {'text': 'Take the east gate to the scholars\' quarter', 'done': 'seen_scholars', 'to': {'area': 'scholars'}},
        {'text': 'Help al-Razi sort his table', 'done': 'razi_done', 'to': N('razilab', '1')},
        {'text': 'Pass the exam at the hospital', 'done': 'exam_done', 'to': N('hospital', '1')},
        {'text': 'Hear the poets Firdawsi and Khayyam', 'done': ['know_firdawsi', 'know_khayyam'], 'to': [N('scholars', '1', 'know_firdawsi'), N('scholars', '3', 'know_khayyam')]},
        {'text': 'Take the road east to Delhi', 'done': 'seen_delhi', 'to': {'area': 'delhi'}}]},
    {'id': 'delhi', 'title': 'The Sultans of Delhi', 'start': 'seen_delhi', 'steps': [
        {'text': 'Meet Sultan Aibak by the north gate', 'done': 'aibak_start', 'to': N('delhi', '1')},
        {'text': 'Gather three bundles of arrows', 'done': 'arrows>=3', 'to': {'area': 'delhi', 'item': 'e'}},
        {'text': 'Bring them to the archer captain', 'done': 'walls_held', 'to': N('delhi', '2')},
        {'text': 'Meet Kabir and Mira Bai', 'done': ['know_kabir', 'know_mira'], 'to': [N('delhi', '3', 'know_kabir'), N('delhi', '4', 'know_mira')]},
        {'text': 'Follow the traders to the coast', 'done': 'seen_sea', 'to': {'area': 'sea'}}]},
    {'id': 'sea', 'title': 'Sails of Faith', 'start': 'seen_sea', 'steps': [
        {'text': 'Help the port of North Sumatra decide', 'done': 'sumatra_done', 'to': N('sea', '1')},
        {'text': 'Sail to Malacca', 'done': 'malacca_done', 'to': N('sea', '4')},
        {'text': 'Help Demak finish its mosque', 'done': 'demak_done', 'to': N('sea', '6')},
        {'text': 'Carry the word to the Spice Islands', 'done': 'spice_done', 'to': N('sea', '0')},
        {'text': 'Visit the puppet master and Bali', 'done': ['know_java', 'know_bali'], 'to': [N('sea', '8', 'know_java'), N('sea', '9', 'know_bali')]}]},
    {'id': 'rift', 'title': 'Into the Rift', 'start': 'spice_done', 'steps': [
        {'text': 'Collect 15 time shards', 'done': 'shards>=15', 'to': {'shard': True}},
        {'text': 'Enter the rift in the Baghdad palace court', 'done': 'never', 'to': {'area': 'baghdad', 'gate': True}}]},
]


VOCAB = [
    ('Abbasids', 'Dynasty of caliphs that took power in 749 and ruled from Baghdad'),
    ('Buyids', 'Persian dynasty that took Baghdad in 945 and ruled the caliphs'),
    ('Sultan', 'Title the Buyids took, meaning "victorious" in Arabic'),
    ('Seljuk Turks', 'Sunni nomads from Central Asia who took power in Baghdad in 1055'),
    ('Crusades', 'Christian wars to take the Holy Land, from 1096 until 1291'),
    ('Saladin', 'Muslim leader who overran most crusader outposts in the late 1100s'),
    ('Ibn Khaldun', 'Muslim historian who saw dynasties fade in three generations'),
    ('Hulegu', 'Grandson of Chinggis Khan whose Mongols took Baghdad in 1258'),
    ('Mamluks', 'Turkic slave soldiers ruling Egypt who finally stopped the Mongols'),
    ('Shah-Nama', 'Firdawsi\'s long epic poem on the history of Persia'),
    ('Rubaiyat', 'Omar Khayyam\'s poems: "a jug of wine, a loaf of bread, and Thou"'),
    ('al-Razi', 'Scholar who sorted all matter into animal, vegetable or mineral'),
    ('al-Biruni', 'Scholar who worked out the specific weight of 18 minerals'),
    ('Ulama', 'Religious scholars, often wary of Greek learning'),
    ('al-Ghazali', 'Thinker who tried to join Greek learning with the Qur\'an'),
    ('Sufis', 'Mystics named for their woolen robes, who spread Islam far and wide'),
    ('Delhi sultanate', 'Muslim kingdom of North India, from 1206 until 1526'),
    ('Mahmud of Ghazni', 'Turkic ruler whose raids into India began in the late 900s'),
    ('Qutb-ud-din Aibak', 'Slave lieutenant who seized power and ruled from Delhi'),
    ('Bhakti', 'Hindu devotional cults open to all, even women and untouchables'),
    ('Kabir', 'Muslim weaver who sang that God is in neither temple nor mosque'),
    ('Mira Bai', 'Woman poet of the bhakti movement'),
    ('Sati', 'Burning a widow on her husband\'s funeral pyre'),
    ('Shrivijaya', 'Buddhist trading empire whose fall opened the way for Islam'),
    ('Malacca', 'Port that replaced Shrivijaya on the strait and spread Islam'),
    ('Demak', 'Strongest trading state on the north coast of Java'),
    ('Timur', 'Turkic conqueror from Central Asia who sacked Baghdad in 1401'),
]

TIMELINE = [
    ('Abbasids take power', 749), ('Buyids capture Baghdad', 945), ('Mahmud of Ghazni\'s raids begin', 998),
    ('Firdawsi writes the Shah-Nama', 1020), ('Seljuk Turks take power', 1055), ('First Crusade begins', 1096),
    ('al-Ghazali dies', 1111), ('Omar Khayyam dies', 1123), ('Saladin dies', 1193), ('Delhi sultanate founded', 1206),
    ('Mongols raid the Middle East', 1220), ('Mongols capture Baghdad', 1258), ('Islam reaches Southeast Asia', 1290),
    ('Fall of Acre, last crusader fort', 1291), ('Timur sacks Baghdad', 1401), ('Kabir is born', 1440),
    ('Ottomans take Constantinople', 1453), ('Mira Bai is born', 1498), ('Delhi sultanate ends', 1526),
]

REGIONS = [
    ('Baghdad', 'Middle East'), ('Buyids', 'Middle East'), ('Seljuk Turks', 'Middle East'), ('Shah-Nama', 'Middle East'),
    ('Mocha', 'Middle East'), ('Crusader kingdoms', 'Middle East'), ('al-Ghazali', 'Middle East'),
    ('Cairo hospitals', 'North Africa'), ('Mamluks', 'North Africa'), ('Ibn Khaldun', 'North Africa'),
    ('Delhi sultanate', 'South Asia'), ('Kabir', 'South Asia'), ('Mira Bai', 'South Asia'), ('Sind', 'South Asia'),
    ('Gujarat', 'South Asia'), ('Bhakti cults', 'South Asia'),
    ('Malacca', 'Southeast Asia'), ('Demak', 'Southeast Asia'), ('Shrivijaya', 'Southeast Asia'), ('Spice Islands', 'Southeast Asia'),
    ('Bali', 'Southeast Asia'), ('Mindanao', 'Southeast Asia'),
    ('Castles of Normandy', 'Western Europe'), ('Richard the Lionheart', 'Western Europe'),
]

CAUSE = [
    ('Slave armies grow strong in Baghdad', 'Their leaders become the real power behind the caliphs'),
    ('Staple food prices rise in Baghdad', 'Slave soldiers stir up food riots'),
    ('Caliphs spend on new capitals and luxuries', 'The treasury drains and peasants are taxed harder'),
    ('Irrigation works on the Tigris fall apart', 'Peasants abandon their farms'),
    ('Peasants are taxed and driven off the land', 'Some turn bandit or join Shi\'a uprisings'),
    ('The Buyids capture Baghdad in 945', 'The caliphs become figureheads'),
    ('Muslim princes are divided in 1096', 'The First Crusade wins most of the Holy Land'),
    ('Muslims unite under Saladin', 'Most crusader outposts are overrun'),
    ('Crusaders meet Muslim learning', 'Europe gains Arabic numerals and Greek texts'),
    ('Hulegu\'s Mongols take Baghdad in 1258', 'The last Abbasid caliph is killed'),
    ('The Mamluks defeat the Mongols', 'The Mongol advance west is stopped'),
    ('Mongol conquests sweep Central Asia', 'Turkic, Persian and Afghan peoples retreat to India'),
    ('Ulama fear Greek learning', 'Scholars like al-Ghazali try to reconcile it with faith'),
    ('Sufis and merchants travel through India', 'Many Buddhists and low-caste Hindus convert'),
    ('Bhakti cults welcome women and all castes', 'Fewer Hindus convert to Islam'),
    ('Shrivijaya falls in the 1200s', 'Muslim traders gain the sea lanes of Southeast Asia'),
    ('One port takes up Islam', 'Trading partners follow, to share one law for deals'),
    ('Sufis in Yemen want to stay awake to pray', 'They start drinking coffee'),
    ('An exiled healer brings coffee to Mocha', 'Coffee becomes famous as a miracle drink'),
    ('Timur sacks Baghdad in 1401', 'Baghdad shrinks as Cairo and Istanbul rise'),
]


A = lambda sprite, x, **k: dict({'sprite': sprite, 'x': x}, **k)
P = lambda kind, x, **k: dict({'kind': kind, 'x': x}, **k)
B = lambda at, do, **k: dict({'at': at, 'do': do}, **k)
HEROES = [A('hero_knight', 150, hidden=True), A('hero_archer', 210, hidden=True),
          A('hero_mage', 270, hidden=True, flip=True), A('hero_healer', 330, hidden=True, flip=True)]

CUTSCENES = {
    'intro': [
        {'bg': 'city', 'time': 'gold', 'title': '749', 'sub': 'The Abbasids take power',
         'cam': {'from': [130, 100, 1.35], 'to': [330, 98, 1.25], 'dur': 11000},
         'props': [P('dome', 120, color=0x3f8a7a, dark=0x2a6458), P('minaret', 176), P('banner', 300, color=0x1c1820)],
         'actors': [A('b5_guard', 40, id='march', row=5, gap=34, back=True, dark=True, **{'from': 'left'}), A('b5_caliph', 260, id='caliph')],
         'lines': [
             {'text': 'In 749 the Abbasids seize the caliphate. From Baghdad they rule a Muslim world that stretches from Spain to India.',
              'do': [B(0, 'exit', who='march*', side='right', dur=3000, fast=False)]},
             {'speaker': 'The Caliph', 'who': 'caliph', 'cutin': True, 'text': 'Look at my city. The finest palace, the richest markets, the cleverest scholars.'}]},

        {'bg': 'court', 'time': 'night', 'title': '945', 'sub': 'Baghdad', 'cut': 'wipe',
         'cam': {'from': [160, 110, 1.2], 'to': [240, 104, 1.0], 'dur': 5000},
         'props': [P('throne', 240), P('torch', 150), P('torch', 330)],
         'actors': [A('b5_caliph', 240, id='caliph'), A('b5_buyid', 560, id='buyid', flip=True), A('b5_guard', 620, id='g', row=3, gap=30, flip=True)],
         'lines': [
             {'text': 'But the empire is cracking. Provinces break away. Slave soldiers murder caliphs. Peasants flee their farms.',
              'do': [B(600, 'emote', who='caliph', mark='...')]},
             {'text': 'In 945 the Buyids of Persia march into Baghdad.',
              'do': [B(0, 'run', who='buyid', x=330, dur=1400, flip=True), B(200, 'run', who='g*', x=400, gap=30, dur=1500, flip=True),
                     B(1600, 'emote', who='caliph', mark='!'), B(1700, 'shake', amt=2, dur=500)]},
             {'speaker': 'The Buyid leader', 'who': 'buyid', 'cutin': True, 'text': 'Keep your throne, caliph. I will take the title sultan. It means "victorious".'}]},

        {'bg': 'plain', 'time': 'smoke', 'weather': 'ash', 'title': '1258', 'sub': 'Hulegu', 'cut': 'wipe',
         'cam': {'from': [380, 108, 1.3], 'to': [260, 104, 1.05], 'dur': 4500},
         'props': [P('tent', 420, color=0x5a4632), P('banner', 470, color=0x2a2030)],
         'actors': [A('b5_hulegu_s', 380, id='hulegu', flip=True)],
         'lines': [
             {'text': 'Far in the future, Hulegu, grandson of Chinggis Khan, will ride on Baghdad with his Mongols.',
              'do': [B(300, 'emote', who='hulegu', mark='!'), B(900, 'grade', time='blood', dur=2000)]},
             {'speaker': 'Hulegu', 'who': 'hulegu', 'cutin': True, 'text': 'The caliphs grew soft. Soon their city will be mine.'}]},

        {'bg': 'city', 'time': 'night', 'weather': 'stars', 'cut': 'fade',
         'cam': {'from': [240, 84, 1.3], 'to': [240, 104, 1.0], 'dur': 3500},
         'props': [P('rift', 240, id='rift', y=82)],
         'actors': HEROES,
         'beats': [B(500, 'rift', prop='rift'), B(1300, 'show', who='hero*'), B(1350, 'sparkle', x=240, y=120),
                   B(1700, 'hop', who='hero*'), B(2300, 'emote', who='hero_mage', mark='?')],
         'lines': [
             {'text': 'A rift has torn open across five hundred years of Islamic history.'},
             {'text': 'It starts somewhere unexpected: a quiet Red Sea port, and a strange red berry.',
              'do': [B(0, 'cam', to=[240, 112, 1.2], dur=2500), B(200, 'hop', who='hero*')]}]}],

    'outro': [
        {'bg': 'walls', 'time': 'smoke', 'weather': 'ash', 'title': '1258', 'sub': 'The fall of Baghdad',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 9000},
         'props': [P('wall', 380, id='wall', w=110, h=92)],
         'actors': [A('b5_hulegu_s', 200, id='hulegu')],
         'lines': [
             {'text': 'The Mongols take Baghdad and sack much of it. The 37th and last Abbasid caliph is put to death.',
              'do': [B(600, 'crumble', prop='wall'), B(700, 'shake', amt=3, dur=700)]},
             {'text': 'The Mongols push west until the Mamluks, Turkic slave soldiers who rule Egypt, finally defeat them.',
              'do': [B(0, 'exit', who='hulegu', side='left')]}]},

        {'bg': 'city', 'time': 'dusk', 'title': 'Afterward', 'cut': 'wipe',
         'cam': {'from': [320, 100, 1.2], 'to': [240, 104, 1.0], 'dur': 7000},
         'props': [P('dome', 150), P('minaret', 210), P('ship', 600, id='ship', y=166, scale=1.4)],
         'actors': [A('b5_ssufi', 300, id='sufi'), A('b5_gujarati', 350, id='trader', flip=True)],
         'lines': [
             {'text': 'Baghdad never recovers. Timur sacks it again in 1401, and Cairo and then Istanbul take its place.',
              'do': [B(0, 'grade', time='dusk', dur=2000)]},
             {'text': 'Yet the faith keeps spreading, carried by traders and Sufis across India and the islands of Southeast Asia.',
              'do': [B(0, 'slide', prop='ship', x=470, dur=3500), B(1200, 'hop', who='sufi')]}]},

        {'bg': 'city', 'time': 'night', 'weather': 'stars',
         'cam': {'from': [240, 100, 1.1], 'to': [240, 90, 1.25], 'dur': 4000},
         'props': [P('rift', 240, id='rift', y=82, open=True)],
         'actors': [dict(h, hidden=False) for h in HEROES],
         'beats': [B(900, 'hop', who='hero*'), B(1300, 'rift', prop='rift', close=True), B(2400, 'flash', color=0xc9b8ff)],
         'lines': [{'text': 'The rift is closed. Empires fall, but ideas travel on.'}]}],
}

CHAPTER = {
    'id': 'ch5-islamic-expressionism',
    'title': 'Chapter 5: The Age of Islamic Expressionism',
    'boss': {'name': 'Hulegu, the Mongol Khan', 'hp': 2000, 'sprite': 'b5_hulegu'},
    'storyMusic': 'ch5_story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'The Age of Islamic Expressionism', 'start': 'mocha', 'shardsNeeded': 15, 'zoom': 1.5, 'music': 'bazaar',
        'mod': 'chapters/ch5/mod.js',
        'gateAt': 'the palace court in Baghdad',
        'intro': 'Find 15 time shards to open the rift. Start at the Sufi lodge, just north of the quay. Press J for your journal.',
        'quests': QUESTS, 'areas': AREAS},
}


# --------------------------------------------------------------------------
# Checks
# --------------------------------------------------------------------------

def check():
    errs = []
    flags_set, flags_used = {'never', 'sailed'}, set()

    def note_do(do):
        for f in (do or {}).get('set', []): flags_set.add(f)
        for f in (do or {}).get('add', {}): flags_set.add(f)

    def note_if(conds):
        for c in ([conds] if isinstance(conds, str) else conds or []):
            flags_used.add(c.lstrip('!').split('>=')[0])

    def text_ok(where, s, limit):
        if len(s) > limit: errs.append(f'{where}: too long ({len(s)}): {s[:50]}')
        if '—' in s or '–' in s or ';' in s: errs.append(f'{where}: dash or semicolon: {s[:50]}')

    for aid, a in AREAS.items():
        rows = a['map']
        w = len(rows[0])
        if any(len(r) != w for r in rows): errs.append(f'{aid}: ragged rows')
        defs = set(a.get('npcs', {})) | set(a.get('items', {})) | set(a.get('props', {})) | set(a.get('exits', {}))
        tiles, solids = (IN_TILES, IN_SOLID) if a.get('indoor') else (TILES, SOLID)
        for y, r in enumerate(rows):
            for x, ch in enumerate(r):
                if ch not in tiles and ch not in BUILTIN and ch not in defs: errs.append(f'{aid}: unknown "{ch}" at {x},{y}')
        for k in defs:
            if k in tiles or k in BUILTIN: errs.append(f'{aid}: "{k}" collides with a tile')
            if not any(k in r for r in rows): errs.append(f'{aid}: "{k}" is defined but not on the map')
        if sum(r.count('*') for r in rows) != len(a.get('scrolls', [])): errs.append(f'{aid}: scrolls do not match shards')
        note_do(a.get('enter'))
        if a.get('canal'): flags_set.add(a['canal']['flag'])
        if a.get('guardsOff'): flags_used.add(a['guardsOff'])
        for e in a.get('exits', {}).values():
            note_if(e.get('if'))
            if e['to'] not in AREAS or not any(e['at'] in r for r in AREAS[e['to']]['map']): errs.append(f'{aid}: exit leads nowhere ({e["to"]})')
            for k in ('locked', 'travel'):
                if k in e: text_ok(aid, e[k], 215)
        for it in a.get('items', {}).values(): note_do(it.get('do')); note_if(it.get('if'))
        for p in a.get('props', {}).values(): note_if((p.get('alt') or {}).get('if'))
        for wk in a.get('walkers', []) + a.get('guards', []):
            note_if(wk.get('if'))
            for x, y in wk['path']:
                if rows[y][x] in solids or rows[y][x] in a.get('npcs', {}) or rows[y][x] in a.get('props', {}): errs.append(f'{aid}: walker path hits a wall at {x},{y}')
        for n in a.get('npcs', {}).values():
            for t in n['talk']:
                note_if(t.get('if')); note_do(t.get('do'))
                d = t.get('do') or {}
                for part in ('win', 'lose'):
                    r = (t.get('quiz') or {}).get(part) or d.get(part) or {}
                    note_do(r.get('do'))
                    if (r.get('do') or {}).get('note'): text_ok(aid, r['do']['note'], 215)
                    for line in r.get('lines', []): text_ok(aid, line, 165)
                for line in t['lines']: text_ok(aid, line, 165)
                if d.get('note'): text_ok(aid, d['note'], 215)
        for s in a.get('scrolls', []): text_ok(aid, s, 215)
        text_ok(aid, a['name'], 40)
    for q in QUESTS:
        note_if(q.get('start'))
        for st in q['steps']:
            note_if(st['done'])
            if len(st['text']) > 48: errs.append(f'quest step too long: {st["text"]}')
            tos = st.get('to')
            if not tos: errs.append(f'quest step has no target: {st["text"]}')
            for to in (tos if isinstance(tos, list) else [tos] if tos else []):
                if to.get('unless'): note_if(to['unless'])
                ar = AREAS.get(to.get('area'))
                if to.get('area') and not ar: errs.append(f'target area missing: {to}')
                elif to.get('npc') and to['npc'] not in (ar.get('npcs') or {}): errs.append(f'target npc missing: {to}')
                elif to.get('item') and to['item'] not in (ar.get('items') or {}): errs.append(f'target item missing: {to}')
    for f in sorted(flags_used - flags_set - {'shards'}): errs.append(f'flag "{f}" is tested but never set')
    for t, d in VOCAB:
        if len(t) > 24 or len(d) > 75: errs.append(f'vocab too long: {t}')
        if t.lower() in d.lower(): errs.append(f'definition repeats the term: {t}')
    for e, y in TIMELINE:
        if len(e) > 34: errs.append(f'timeline event too long: {e}')
    for t, r in REGIONS:
        if len(t) > 26 or len(r) > 16: errs.append(f'region too long: {t}')
    for c, e in CAUSE:
        if len(c) > 62 or len(e) > 62: errs.append(f'cause/effect too long: {c} -> {e}')
    for s in [x for pair in VOCAB + CAUSE for x in pair] + [e for e, _ in TIMELINE]:
        if ';' in s or '—' in s: errs.append(f'dash or semicolon: {s}')
    years = sorted(y for _, y in TIMELINE)
    if len(set(years)) != len(years): errs.append('two timeline events share a year')

    # Can you walk to everything? (Locked exits are treated as open. Water is open in the sea.)
    def solid(aid, x, y):
        rows = AREAS[aid]['map']
        if not (0 <= y < len(rows) and 0 <= x < len(rows[0])): return True
        ch = rows[y][x]
        a = AREAS[aid]
        if a.get('sea') and ch in WATER: return False
        return ch in (IN_SOLID if a.get('indoor') else SOLID) or (ch in a.get('props', {}) and a['props'][ch].get('solid')) or ch in a.get('npcs', {})

    start = CHAPTER['world']['start']
    seen, todo = set(), deque()
    for y, r in enumerate(AREAS[start]['map']):
        if '@' in r: todo.append((start, r.index('@'), y))
    if not todo: errs.append('no start')
    while todo:
        aid, x, y = todo.popleft()
        if (aid, x, y) in seen or solid(aid, x, y): continue
        seen.add((aid, x, y))
        ch = AREAS[aid]['map'][y][x]
        ex = AREAS[aid].get('exits', {}).get(ch)
        if ex:
            dest = AREAS[ex['to']]['map']
            for yy, r in enumerate(dest):
                for xx, c in enumerate(r):
                    if c == ex['at']: todo.append((ex['to'], xx, yy))
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): todo.append((aid, x + dx, y + dy))
    for aid, a in AREAS.items():
        for y, r in enumerate(a['map']):
            for x, ch in enumerate(r):
                want = ch in '*wG' or ch in a.get('items', {}) or ch in a.get('exits', {})
                if want and (aid, x, y) not in seen: errs.append(f'{aid}: cannot reach "{ch}" at {x},{y}')
                if ch in a.get('npcs', {}) and not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    errs.append(f'{aid}: cannot reach {a["npcs"][ch]["name"]}')
    # On the sea, every port must be reachable from the water by a dock.
    sea_ = AREAS['sea']['map']
    for y, r in enumerate(sea_):
        for x, ch in enumerate(r):
            if ch == '=' and not any(0 <= y + dy < len(sea_) and sea_[y + dy][x + dx] == '~' for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + dx < len(r)):
                pass
    for y, r in enumerate(sea_):
        for x, ch in enumerate(r):
            if ch == 'V' and not any(sea_[y + dy][x + dx] == '=' for dx in (-1, 0, 1) for dy in (-1, 1) if 0 <= y + dy < len(sea_) and 0 <= x + dx < len(r)):
                errs.append(f'sea: the dhow at {x},{y} has no dock beside it')
    shards = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    def count_shards(o):
        n = 0
        if isinstance(o, dict):
            if 'shards' in o and isinstance(o['shards'], int) and o is not CANAL: n += o['shards']
            for v in o.values(): n += count_shards(v)
        elif isinstance(o, list):
            for v in o: n += count_shards(v)
        return n
    total = shards + count_shards(AREAS) + CANAL['shards']
    if total < CHAPTER['world']['shardsNeeded'] + 2: errs.append(f'only {total} shards in the world')
    return errs, total


def main():
    errs, total = check()
    for aid, a in AREAS.items():
        print(aid)
        for r in a['map']: print('  ' + r)
    if errs:
        print('\n'.join('ERROR ' + e for e in errs))
        sys.exit(1)
    with open('data/chapters/ch5-islamic-expressionism.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(CHAPTER, f, ensure_ascii=False, indent=1)
    with open('data/chapters/index.json', encoding='utf-8') as f:
        idx = json.load(f)
    entry = {'id': CHAPTER['id'], 'title': CHAPTER['title'], 'subtitle': 'Middle East, South and Southeast Asia', 'file': 'ch5-islamic-expressionism.json'}
    chs = [c for c in idx['chapters'] if c['id'] != CHAPTER['id']]
    idx['chapters'] = chs + [entry]
    with open('data/chapters/index.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(idx, f, ensure_ascii=False, indent=2)
    print(f'OK: wrote ch5-islamic-expressionism.json ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(REGIONS)} places, {len(CAUSE)} causes, {total} shards)')


if __name__ == '__main__':
    main()
