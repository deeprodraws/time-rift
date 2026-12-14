"""Builds data/chapters/ch15-muslim-empires.json.

Every fact, date and key term here follows Chapter 15 ("The Muslim Empires")
of Stearns, World Civilizations: The Global Experience, 8th ed. The wording is
our own. Edit this file and run:   python tools/build_ch15_world.py
It checks the maps (every person, item and exit must be reachable) before writing.
"""
import json
import sys
from collections import deque

from rooms import Room, area, IN_TILES, IN_SOLID

GROUND = set('.,:_vr=~zmsagdlf')
SOLID = set('~zTSPBMKoLbhWE#I^AYUVX[]lFQCJHRijONty&%$|Z"')
THINGS = set('TSPBMKoLbhWE#ID^AnYUVFQCJHRijONty&%$|Z"')
TILES = GROUND | SOLID | THINGS
BUILTIN = set('@*wGck')


class Map:
    def __init__(self, w, h, fill):
        self.w, self.h = w, h
        self.g = [[fill] * w for _ in range(h)]

    def put(self, x, y, s):
        for i, ch in enumerate(s):
            self.g[y][x + i] = ch

    def rect(self, x, y, w, h, ch):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.g[yy][xx] = ch

    def land(self, ch, ax, ay, half=3, up=4):
        """A great building: blocked footprint with the picture anchored bottom-centre."""
        self.rect(ax - half, ay - up, half * 2 + 1, up + 1, 'X')
        self.put(ax, ay, ch)

    def rows(self):
        return [''.join(r) for r in self.g]


# --------------------------------------------------------------------------
# Maps
# --------------------------------------------------------------------------

def constantinople():
    m = Map(40, 24, '_')
    m.rect(0, 0, 40, 4, '~')
    m.put(6, 2, 'XyX'); m.put(21, 1, 'XyX'); m.put(32, 2, 'XyX')
    m.rect(0, 4, 1, 20, 'H'); m.rect(39, 4, 1, 20, 'H'); m.rect(0, 23, 40, 1, 'H')
    for x in (3, 15, 27): m.put(x, 4, 'Q')
    # the Suleymaniye and its precinct
    m.rect(2, 6, 13, 11, 'm'); m.land('&', 8, 12); m.put(8, 12, '?')
    for x, y in ((2, 7), (14, 7), (2, 15), (14, 15)): m.put(x, y, 'C')
    m.put(12, 14, 'F'); m.rect(2, 16, 3, 1, 'g'); m.rect(12, 16, 3, 1, 'g')
    m.put(5, 14, '4')
    # the bazaar
    m.rect(18, 9, 10, 3, 'a')
    for x in range(18, 28):
        if x not in (22, 23):
            m.put(x, 8, 'N'); m.put(x, 12, 'N')
    m.put(20, 10, '5'); m.put(26, 10, '6')
    m.rect(17, 14, 12, 2, '.'); m.put(17, 14, 'Q'); m.put(28, 14, 'Q'); m.put(20, 14, 'J'); m.put(25, 14, 'J'); m.rect(22, 14, 2, 1, 'g')
    # the palace
    m.rect(30, 6, 8, 3, 'H'); m.put(31, 6, 'O'); m.put(36, 6, 'O'); m.put(34, 8, '{')
    m.rect(30, 9, 8, 5, 'm'); m.rect(34, 9, 1, 3, 'a'); m.put(31, 11, 'F'); m.put(30, 13, 'Q'); m.put(37, 13, 'Q'); m.put(36, 12, '2')
    # coffeehouse
    m.rect(2, 18, 6, 2, 'H'); m.put(4, 19, '}'); m.rect(2, 20, 6, 2, 'a'); m.put(9, 19, 'Q')
    # Janissary barracks
    for x in (30, 33, 36): m.put(x, 19, 't')
    m.put(28, 19, 'Z'); m.put(31, 21, '('); m.put(35, 21, '('); m.put(33, 21, '3')
    # quay
    m.put(10, 5, '8'); m.put(20, 5, '@')
    m.put(39, 16, '>'); m.put(39, 17, '>')
    m.put(31, 5, 'p'); m.put(11, 21, 'q'); m.put(37, 22, 'u')
    m.put(37, 4, '*')
    m.put(23, 17, 'w'); m.put(12, 19, 'w')
    return m.rows()


def chaldiran():
    m = Map(34, 18, 'd')
    for x in range(1, 33):
        if x % 7: m.put(x, 0, 'K')
        if (x + 3) % 6: m.put(x, 17, 'K')
    for x, y in ((3, 4), (3, 13), (6, 6), (6, 11)): m.put(x, y, 't')
    m.put(9, 3, 'Z'); m.put(9, 14, 'Z')
    for y in (3, 5, 7, 10, 12, 14): m.put(12, y, '(')
    m.put(8, 8, '1'); m.put(10, 6, '2')
    m.put(26, 3, '"'); m.put(26, 14, '"'); m.put(25, 8, '3'); m.put(23, 12, '4')
    for x, y in ((14, 6), (19, 11), (29, 5), (21, 15), (16, 13)): m.put(x, y, 'K')
    m.put(2, 2, 'e'); m.put(15, 15, 'e'); m.put(18, 2, 'e')
    m.put(31, 15, '*'); m.put(17, 8, 'w'); m.put(20, 5, 'w')
    m.put(0, 8, '<'); m.put(0, 9, '<'); m.put(33, 8, '>'); m.put(33, 9, '>')
    return m.rows()


def isfahan():
    m = Map(40, 24, 'f')
    m.rect(0, 0, 40, 2, 'i'); m.rect(0, 23, 40, 1, 'i'); m.rect(0, 2, 1, 21, 'i'); m.rect(39, 2, 1, 21, 'i')
    m.land('%', 20, 7); m.put(20, 7, '?')
    m.rect(4, 5, 11, 2, 'i'); m.put(6, 5, 'O'); m.put(12, 5, 'O')
    m.rect(26, 5, 11, 2, 'i'); m.put(28, 5, 'O'); m.put(34, 5, 'O')
    # the great square
    m.rect(11, 9, 19, 9, ':'); m.rect(18, 12, 5, 3, 'l'); m.put(14, 13, 'F'); m.put(26, 13, 'F')
    for x in list(range(12, 17)) + list(range(25, 30)): m.put(x, 9, 'N')
    # the palace
    m.rect(2, 10, 6, 3, 'i'); m.put(4, 10, 'O'); m.put(5, 12, '{'); m.rect(4, 13, 3, 3, 'a')
    # workshops and the gun foundry
    m.rect(32, 9, 5, 3, 'a'); m.put(34, 10, '3')
    for x in (32, 33, 35, 36): m.put(x, 8, 'N')
    m.put(34, 15, '('); m.put(36, 15, '('); m.put(33, 14, '4'); m.put(36, 13, '5')
    # gardens
    m.rect(1, 18, 38, 5, '.'); m.rect(7, 19, 6, 2, 'l'); m.rect(27, 19, 6, 2, 'l'); m.rect(17, 20, 6, 2, 'g')
    for x in (3, 15, 24, 36): m.put(x, 18, 'C')
    for x in (5, 14, 25, 34): m.put(x, 21, 'J')
    m.put(2, 22, 'Q'); m.put(37, 22, 'Q')
    m.put(17, 8, '9'); m.put(18, 8, ')')
    m.put(10, 21, '6'); m.put(20, 19, '7'); m.put(27, 16, '8')
    m.put(2, 16, 'e'); m.put(37, 11, 'e'); m.put(20, 22, 'e'); m.put(13, 3, 'e')
    m.put(37, 3, '*'); m.put(1, 22, '*'); m.put(15, 15, 'w'); m.put(30, 21, 'w')
    m.put(0, 16, '<'); m.put(0, 17, '<'); m.put(39, 16, '>'); m.put(39, 17, '>')
    return m.rows()


def agra():
    m = Map(38, 22, 's')
    m.rect(0, 0, 38, 1, 'R'); m.rect(0, 21, 38, 1, 'R'); m.rect(0, 1, 1, 20, 'R'); m.rect(37, 1, 1, 20, 'R')
    m.rect(12, 2, 14, 3, 'R'); m.put(14, 2, 'O'); m.put(23, 2, 'O'); m.put(19, 4, '{')
    m.rect(17, 5, 5, 6, 'a')
    m.put(5, 4, 't'); m.put(8, 4, 't'); m.put(3, 5, 'Z'); m.put(6, 7, '2')
    m.rect(28, 3, 6, 2, 'R'); m.put(31, 4, '}')
    for x in range(4, 14):
        if x not in (8, 9): m.put(x, 15, 'N')
    m.rect(4, 16, 10, 2, 'a'); m.put(9, 17, '7')
    m.rect(26, 14, 10, 6, '.'); m.put(27, 14, 'Q'); m.put(35, 14, 'Q'); m.put(28, 18, 'J'); m.put(34, 18, 'J'); m.rect(30, 16, 3, 2, 'l'); m.rect(27, 19, 8, 1, 'g')
    m.put(33, 15, '8')
    m.put(35, 2, '*'); m.put(2, 19, '*'); m.put(20, 17, 'w'); m.put(10, 10, 'w')
    m.put(0, 11, '<'); m.put(0, 12, '<'); m.put(37, 11, '>'); m.put(37, 12, '>')
    return m.rows()


def taj():
    m = Map(40, 24, '.')
    m.rect(0, 0, 40, 3, '~')
    m.rect(0, 3, 1, 21, 'R'); m.rect(39, 3, 1, 21, 'R'); m.rect(0, 23, 40, 1, 'R')
    m.rect(10, 9, 21, 2, 'm'); m.land('$', 20, 8, half=4); m.put(20, 8, '?')
    for x in (3, 7, 11, 29, 33, 37): m.put(x, 5, 'C')
    # the garden of four parts
    m.rect(19, 12, 3, 8, 'l')
    m.rect(17, 11, 7, 1, 'm'); m.rect(17, 11, 1, 10, 'm'); m.rect(23, 11, 1, 10, 'm')
    m.rect(1, 15, 38, 1, 'm'); m.rect(4, 20, 32, 1, 'm')
    for x, y in ((16, 12), (16, 17), (24, 12), (24, 17), (16, 19), (24, 19)): m.put(x, y, 'C')
    for x, y in ((5, 12), (27, 12), (5, 17), (27, 17)): m.rect(x, y, 9, 2, 'g')
    m.put(8, 14, 'F'); m.put(31, 14, 'F'); m.put(3, 18, 'J'); m.put(36, 13, 'J')
    m.put(2, 22, 'N'); m.put(3, 22, 'N'); m.put(4, 22, 'N')
    m.put(13, 10, '2'); m.put(6, 21, '3'); m.put(30, 16, '4'); m.put(28, 21, '5'); m.put(27, 10, '6')
    m.put(7, 13, 'e'); m.put(33, 18, 'e'); m.put(12, 22, 'e')
    m.put(20, 22, 'G')
    m.put(37, 5, '*'); m.put(36, 22, '*'); m.put(25, 16, 'w'); m.put(12, 19, 'w')
    m.put(0, 15, '<'); m.put(0, 16, '<')
    return m.rows()


# --------------------------------------------------------------------------
# People, quests and notes
# --------------------------------------------------------------------------

def T(lines, cond=None, mark=False, do=None, quiz=None):
    t = {'lines': lines}
    if cond: t['if'] = cond
    if mark: t['mark'] = True
    if do: t['do'] = do
    if quiz: t['quiz'] = quiz
    return t


def Q(kind, win_lines, win_do, lose_line, count=1):
    return {'kind': kind, 'count': count, 'win': {'lines': win_lines, 'do': win_do}, 'lose': {'lines': [lose_line]}}


CANNON = {'sprite': 'cannon', 'solid': True}

AREAS = {
    'constantinople': {
        'name': 'Constantinople, 1550s', 'sub': 'Capital of the Ottoman Empire', 'birds': {'sprite': 'gull', 'n': 5},
        'map': constantinople(),
        'scrolls': [
            'The Ottomans were a sea power as well as a land power. Galley fleets took Rhodes, Crete and Cyprus and drove Venice and Genoa from much of the eastern Mediterranean.',
            'After 1453 Mehmed II rebuilt Constantinople: Saint Sophia became a mosque, aqueducts brought water, markets reopened. Later sultans added mosques, schools, hospitals and gardens.'],
        'exits': {'>': {'to': 'chaldiran', 'at': '<', 'if': ['sul_done'], 'name': 'City gate',
                        'locked': 'The gate guards will not let a stranger out on the east road. Earn the Sultan\'s trust first.',
                        'travel': 'The rift pulls you back in time and far to the east...\n\nChaldiran, north-west Persia. August 1514.'}},
        'props': {'(': CANNON},
        'items': {
            'p': {'sprite': 'spice', 'if': ['goods_start'], 'name': 'Found', 'text': 'A sack of spice from the East Indies.', 'do': {'add': {'goods': 1}}},
            'q': {'sprite': 'ivory', 'if': ['goods_start'], 'name': 'Found', 'text': 'A tusk of African ivory.', 'do': {'add': {'goods': 1}}},
            'u': {'sprite': 'carpetroll', 'if': ['goods_start'], 'name': 'Found', 'text': 'A fine carpet from Persia.', 'do': {'add': {'goods': 1}}}},
        'walkers': [
            {'sprite': 'porter', 'path': [[3, 5], [36, 5]], 'speed': 24},
            {'sprite': 'townsman', 'path': [[18, 10], [27, 10], [27, 13], [16, 13]], 'speed': 18},
            {'sprite': 'townswoman', 'path': [[16, 6], [16, 21], [26, 21]], 'speed': 17},
            {'sprite': 'janissary', 'path': [[29, 15], [38, 15]], 'speed': 20, 'pause': 1500},
            {'sprite': 'porter', 'path': [[22, 7], [22, 13], [29, 17]], 'speed': 21},
            {'sprite': 'cat', 'path': [[9, 21], [14, 22], [10, 18]], 'speed': 30, 'pause': 2600, 'beat': 120}],
        'npcs': {
            '1': {'name': 'Sultan Suleyman', 'sprite': 'suleyman', 'talk': [
                T(['(The Sultan looks straight through you. A guard mutters: "No one reaches him except through the grand vizier.")'], ['!viz_done']),
                T(['I am Suleyman. My armies stand in Hungary, Egypt and Arabia, and my galleys rule the eastern sea.',
                   'Yet something is tearing at time itself. In 1514 Sultan Selim met the Safavid shah at Chaldiran. That day is coming undone.',
                   'Take this shard and the east road. See that the day ends as it should.'], ['viz_done', '!sul_done'], True, {'set': ['sul_done'], 'shards': 1}),
                T(['An empire built on conquest must keep conquering, or learn to live without it. That is the question I leave my sons.'])]},
            '2': {'name': 'Grand Vizier', 'sprite': 'vizier', 'talk': [
                T(['Halt. I am the grand vizier. I head the Sultan\'s government, and little reaches him that does not pass through me.',
                   'Before you stand before Suleyman, learn what holds his empire up.',
                   'Ask the Janissary at the barracks, the inspector in the bazaar, and Sinan at the great mosque.'], ['!viz_start'], True, {'set': ['viz_start']}),
                T(['You have listened well. Soldiers, markets and stone: an empire needs all three.', 'Go. The Sultan will hear you.'],
                  ['know_jan', 'know_guild', 'know_sinan', '!viz_done'], True,
                  {'set': ['viz_done'], 'note': 'The grand vizier headed the Ottoman bureaucracy and often held more real power than the sultan, though early sultans led their own armies and took an active part in decisions.'}),
                T(['The barracks are in the south-east, the bazaar in the middle of the city, and the mosque to the west.'], ['!viz_done']),
                T(['The Sultan is in his hall, through the palace gate behind me.'], ['!sul_done']),
                T(['Sultans are absolute in name. In truth they keep power by playing the warrior nobles, the Janissaries and the scholars against each other.'])]},
            '3': {'name': 'Janissary', 'sprite': 'janissary', 'talk': [
                T(['We were Christian boys from the Balkans: taken young, schooled, converted to Islam. By law we are the Sultan\'s slaves.',
                   'But we hold the muskets and the cannon. No army wins without us, and no sultan forgets it.',
                   'Show me you were listening.'], ['viz_start', '!know_jan'], True, None,
                  Q('cause', ['Good. Tell the vizier the Janissaries send their regards.'],
                    {'set': ['know_jan'], 'shards': 1, 'note': 'Janissaries were infantry conscripted as boys from conquered Balkan lands. Because they controlled artillery and firearms, they became the strongest force in the army and later in court politics.'},
                    'Wrong. Come back when you can think under fire.')),
                T(['The old Turkic cavalry were paid in land and peasants. We are paid in coin, and in a say over who sits on the throne.'])]},
            '4': {'name': 'Sinan the Architect', 'sprite': 'sinan', 'wander': 1, 'talk': [
                T(['I am Sinan, architect to the Sultan. This is the Suleymaniye, one of the largest domed buildings in the world.',
                   'We learned from the Byzantines and their Saint Sophia, then went further. See the thin minarets? That is our own mark.',
                   'Now, a question for you.'], ['viz_start', '!know_sinan'], True, None,
                  Q('vocab', ['Just so. A good eye and a good memory.'],
                    {'set': ['know_sinan'], 'shards': 1, 'note': 'Sinan designed the Suleymaniye mosque for Suleyman the Magnificent in the 1550s. Ottoman builders drew on Byzantine architecture; slim minarets around a great central dome became their signature.'},
                    'Not quite. Look again, and ask me once more.')),
                T(['In architecture and engineering we Ottomans have carried Islamic civilization to new heights.'])]},
            '5': {'name': 'Bazaar Merchant', 'sprite': 'dhimmi', 'talk': [
                T(['I am a merchant of this city, and a Christian. The law calls us dhimmis, "people of the book". The Sultan protects us and we trade freely.',
                   'Three bundles of mine have gone astray: spice from the Indies, African ivory, and a Persian carpet. Could you find them?'], ['!goods_start'], True, {'set': ['goods_start']}),
                T(['All three! This city links Asia and Europe, the Black Sea and the Mediterranean. Everything passes through our hands.'], ['goods>=3', '!goods_done'], True,
                  {'set': ['goods_done'], 'shards': 1, 'note': 'Christian and Jewish merchants, protected as dhimmis, handled much Ottoman trade. Constantinople\'s bazaars sold spices from the East Indies, African ivory, Russian forest goods and Persian carpets.'}),
                T(['Try along the quay, near the Janissary tents, and down in the south-west of the city.'], ['!goods_done']),
                T(['Merchants come here from as far as England and Malaya.'])]},
            '6': {'name': 'Market Inspector', 'sprite': 'inspector', 'wander': 2, 'talk': [
                T(['I inspect the bazaar for the government. Honest weights, honest measures, and no shop opens without a licence.',
                   'The artisans belong to guilds. Guild officers set the standards of each craft, settle disputes and help members who fall on hard times.'], ['viz_start', '!know_guild'], True,
                  {'set': ['know_guild'], 'note': 'The Ottoman state closely regulated trade: inspectors checked weights and measures and licensed shops. Artisans were organized in guilds that set craft standards and supported their members.'}),
                T(['Weights and measures, weights and measures. An empire runs on them.'])]},
            '7': {'name': 'Coffeehouse Poet', 'sprite': 'ot_poet', 'talk': [
                T(['Welcome to the coffeehouse! Here men drink, play chess, talk business and argue politics while poets read their newest work.',
                   'That would be me. Two riddles for my guest.'], ['!poet_done'], True, None,
                  Q('vocab', ['Ha! You may sit at my table any day.'],
                    {'set': ['poet_done'], 'shards': 1, 'note': 'Coffeehouses were central to social and cultural life in Constantinople: places to do business, play chess, and hear poets and scholars read and debate.'},
                    'No, no. Have some coffee, clear your head, and try again.', 2)),
                T(['Our first poets wrote in Persian. Now Turkish is the language of the court, the poets and the government.'])]},
            '8': {'name': 'Galley Captain', 'sprite': 'captain', 'wander': 2, 'talk': [
                T(['Our galleys took Rhodes, Crete and Cyprus. Venice and Genoa fear us.',
                   'But the Portuguese now sail around Africa, straight to the spices of India. If that trade stops flowing through our ports, the treasury will feel it.',
                   'You look sharp. Which came first?'], ['!cap_done'], True, None,
                  Q('timeline', ['A navigator\'s memory. Fair winds to you.'], {'set': ['cap_done'], 'charge': 12}, 'Wrong tack. Ask me again.')),
                T(['Galleys ram and board. Out on the great oceans, they say, ships fight with cannon instead.'])]}}},

    'chaldiran': {
        'name': 'Chaldiran, 1514', 'sub': 'Ottoman guns against Safavid horse', 'ambient': 'dust', 'tint': [0x6a5a30, 0.10],
        'enter': {'set': ['seen_chaldiran']},
        'map': chaldiran(),
        'scrolls': ['Sunnis accept the first successors to Muhammad as rightful. The Shi\'a hold that only Ali, his cousin and son-in-law, had the right to succeed him. The Ottoman-Safavid rivalry sharpened this old split.'],
        'exits': {
            '<': {'to': 'constantinople', 'at': '>'},
            '>': {'to': 'isfahan', 'at': '<', 'if': ['chaldiran_done'], 'name': 'The road east',
                  'locked': 'Two armies block the road east. This day has to end first.',
                  'travel': 'A century passes. The Safavids recover, and a great shah builds a new capital...\n\nIsfahan, Persia. The 1620s.'}},
        'props': {'(': CANNON},
        'items': {'e': {'sprite': 'keg', 'if': ['kegs_start'], 'name': 'Found', 'text': 'A keg of gunpowder.', 'do': {'add': {'kegs': 1}}}},
        'walkers': [
            {'sprite': 'rider_red', 'path': [[28, 3], [28, 14]], 'speed': 34, 'pause': 500, 'beat': 130, 'if': ['!chaldiran_done']},
            {'sprite': 'rider_red', 'path': [[30, 13], [30, 4]], 'speed': 30, 'pause': 700, 'beat': 130, 'if': ['!chaldiran_done']},
            {'sprite': 'rider_red', 'path': [[21, 9], [31, 9]], 'speed': 38, 'pause': 400, 'beat': 120, 'if': ['!chaldiran_done']},
            {'sprite': 'rider_sipahi', 'path': [[5, 2], [5, 15]], 'speed': 26, 'pause': 900, 'beat': 140},
            {'sprite': 'gunner', 'path': [[11, 4], [11, 13]], 'speed': 16, 'pause': 1400},
            {'sprite': 'janissary', 'path': [[10, 11], [10, 15], [7, 15]], 'speed': 16}],
        'npcs': {
            '1': {'name': 'Sultan Selim', 'sprite': 'selim', 'talk': [
                T(['The guns are ready, and the shah means to charge them? Then stand well back.', 'FIRE!'], ['kegs_given', 'ismail_heard', '!chaldiran_done'], True,
                  {'set': ['chaldiran_done'], 'fx': 1, 'shards': 1, 'note': 'Chaldiran, 1514: Ottoman cannon and massed muskets shattered the Safavid cavalry. The Ottomans could not hold Tabriz, but the defeat stopped Shi\'ism spreading west. It stayed centred on Persia.'}),
                T(['Winter is close and Tabriz is too far from our supplies. We cannot stay.', 'But the shah will not come west again. The road east is open to you.'], ['chaldiran_done']),
                T(['I am Selim, sultan of the Ottomans. The Safavids\' Shi\'a teaching spreads among the Turkic tribes on my border. It ends here.',
                   'See to my gunner, and find out what the shah intends.'])]},
            '2': {'name': 'Ottoman Gunner', 'sprite': 'gunner', 'talk': [
                T(['Cannon in the centre, muskets massed beside them. But my powder kegs are scattered across the field!', 'Three kegs. Bring them and we are ready.'], ['!kegs_start'], True, {'set': ['kegs_start']}),
                T(['That is all three. Now the cannon can speak. Tell the Sultan.'], ['kegs>=3', '!kegs_given'], True,
                  {'set': ['kegs_given'], 'note': 'By the 1500s firearms decided battles and built empires. Janissary musketeers and heavy artillery drove Ottoman expansion; the Safavids\' lack of artillery at Chaldiran was critical.'}),
                T(['Three kegs, somewhere around the field.'], ['!kegs_given']),
                T(['Horsemen against cannon. It was never a fair fight.'])]},
            '3': {'name': "Shah Isma'il", 'sprite': 'ismail', 'talk': [
                T(['Beaten. My riders, broken by powder and shot. I have no heart left for conquest.'], ['chaldiran_done']),
                T(['I am Isma\'il, shah of Persia. I took Tabriz in 1501, and my Red Heads drove the Ozbegs back into the steppe.',
                   'My own cannon are far to the east, fighting other enemies. No matter. My horsemen will ride the Ottomans down.'], ['!ismail_heard'], True,
                  {'set': ['ismail_heard'], 'note': 'Isma\'il led the Safavids, a Sufi order that had turned to Shi\'ism, to conquer Persia after 1501. At Chaldiran his artillery was away in the east, so he threw cavalry against Ottoman guns.'}),
                T(['The sultan slaughters Shi\'a in his lands, and Sunnis suffer in mine. Today the matter is decided.'])]},
            '4': {'name': 'Red Head Warrior', 'sprite': 'redhead', 'wander': 1, 'talk': [
                T(['They call us Red Heads, for our caps. The shah\'s family were Sufi mystics at Ardabil long before they were kings.', 'Do you know whose world this is? Answer me.'], ['!red_done'], True, None,
                  Q('region', ['You know your empires, stranger.'], {'set': ['red_done'], 'shards': 1}, 'No. You know nothing of us.')),
                T(['We ride for our faith as much as for our shah.'])]}}},

    'isfahan': {
        'name': 'Isfahan, 1620s', 'sub': 'Capital of Safavid Persia', 'birds': {'sprite': 'pigeon', 'n': 6},
        'enter': {'set': ['seen_isfahan']},
        'map': isfahan(),
        'scrolls': [
            'Isfahan was laid out around a great square lined with two-storey shops, mosques, government offices and soaring arches that opened onto formal gardens.',
            'Ottoman and Safavid society had much in common: warrior aristocrats supported by peasant villages, rulers who sponsored workshops and public works, and growing hardship for peasants over time.'],
        'exits': {
            '<': {'to': 'chaldiran', 'at': '>'},
            '>': {'to': 'agra', 'at': '<', 'if': ['abbas_done'], 'name': 'The road to India',
                  'locked': 'The shah\'s guards hold the eastern road. Finish your business with Shah Abbas first.',
                  'travel': 'You follow the road Prince Humayan once took home from his Persian exile...\n\nAgra, Mughal India. 1582.'}},
        'props': {'(': CANNON, ')': {'sprite': 'gap', 'alt': {'if': ['tiles_done'], 'sprite': 'bluetile'}}},
        'items': {'e': {'sprite': 'bluetile', 'if': ['tiles_start'], 'name': 'Found', 'text': 'A glazed blue tile, painted with flowers.', 'do': {'add': {'tiles': 1}}}},
        'walkers': [
            {'sprite': 'townsman', 'path': [[11, 11], [29, 11]], 'speed': 18},
            {'sprite': 'porter', 'path': [[29, 16], [11, 16], [11, 10]], 'speed': 22},
            {'sprite': 'ghulam', 'path': [[9, 17], [9, 9]], 'speed': 18, 'pause': 1500},
            {'sprite': 'townswoman', 'path': [[25, 18], [25, 22], [16, 22]], 'speed': 16},
            {'sprite': 'pe_lady', 'path': [[31, 12], [31, 17], [38, 17]], 'speed': 17},
            {'sprite': 'cat', 'path': [[14, 19], [22, 18], [18, 22]], 'speed': 30, 'pause': 2400, 'beat': 120}],
        'npcs': {
            '1': {'name': 'Shah Abbas', 'sprite': 'abbas', 'talk': [
                T(['I am Abbas. When I took the throne this empire was pressed on every side. Look at it now.',
                   'See my capital for yourself: the carpet workshops, my new musketeers, and the mullahs who teach my people.',
                   'Then come and tell me what you make of it.'], ['!abbas_start'], True, {'set': ['abbas_start']}),
                T(['You have seen it. Roads, rest houses, safe merchants, and a standing army of nearly forty thousand.',
                   'And yet I trust no one. I have had my own sons killed or blinded, so that none could take my throne. Who rules after me?',
                   '...Take this, and go east.'], ['know_weaver', 'know_sherley', 'know_mullah', '!abbas_done'], True,
                  {'set': ['abbas_done'], 'shards': 1, 'note': 'Abbas the Great (1587-1629) brought the Safavids to their peak. But he killed or blinded his heirs; a weak grandson followed, and decline set in. In 1722 Afghan tribes took Isfahan and the dynasty fell.'}),
                T(['The workshops are east of the square, the soldiers by the gun foundry, the mullah inside the mosque.'], ['!abbas_done']),
                T(['India lies to the east. A Mughal prince, Humayan, once sheltered at our court before he won back his throne.'])]},
            '2': {'name': 'Mullah', 'sprite': 'mullah', 'talk': [
                T(['The Safavids began as Sufi mystics. Now Shi\'a Islam is the faith of the state, and the shah claims descent from the imams.',
                   'We mullahs lead prayers and teach in the mosque schools. The state supervises and supports us.', 'Tell me what you have learned.'], ['abbas_start', '!know_mullah'], True, None,
                  Q('vocab', ['Good. Knowledge is a kind of prayer.'],
                    {'set': ['know_mullah'], 'note': 'Under the Safavids, state-supervised mullahs and mosque schools converted most Iranians to Shi\'ism. It became part of Iranian identity, setting Persia apart from its Arab and Turkic neighbours.'},
                    'That is not right. Reflect, and return.')),
                T(['Every Friday the sermon names the shah. Faith and throne hold each other up.'])]},
            '3': {'name': 'Carpet Weaver', 'sprite': 'weaver', 'talk': [
                T(['The shah set up these workshops. Our silks and carpets sell as far away as Europe and Southeast Asia.',
                   'He tells our merchants to trade with everyone: India, China, and the Portuguese, Dutch and English too.'], ['abbas_start', '!know_weaver'], True,
                  {'set': ['know_weaver'], 'note': 'Abbas I built roads and rest houses, kept merchants and travellers safe, and set up workshops for silk textiles and carpets. He encouraged trade with India, China and European sea traders.'}),
                T(['A good carpet takes a year. A great one takes a lifetime.'])]},
            '4': {'name': 'Robert Sherley', 'sprite': 'sherley', 'talk': [
                T(['Sherley, of England. The shah has my brother and me teaching his men to cast cannon and drill with muskets.',
                   'His slave regiments carry the firearms: boys captured in southern Russia, then schooled and converted. Rather like the Sultan\'s Janissaries.',
                   'Now then. What follows from what?'], ['abbas_start', '!know_sherley'], True, None,
                  Q('cause', ['Capital. You have a head for this.'],
                    {'set': ['know_sherley'], 'shards': 1, 'note': 'Abbas\'s slave regiments, captured as boys in southern Russia, monopolized firearms much as the Janissaries did. English advisers, the Sherley brothers, helped cast cannon and train his infantry.'},
                    'Afraid not. Do have another go.')),
                T(['The Persians had guns long before we Europeans turned up. But they do not mind borrowing an expert.'])]},
            '5': {'name': 'Slave Soldier', 'sprite': 'ghulam', 'talk': [
                T(['I was taken as a boy in the north. Now I carry the shah\'s musket, and men like me govern provinces.', 'The old Turkic chiefs hate us for it. That is exactly why the shah raised us up.'])]},
            '6': {'name': 'Miniature Painter', 'sprite': 'painter', 'wander': 1, 'talk': [
                T(['In the shah\'s workshops we paint miniatures: tiny, brilliant, every leaf in its place.', 'A steady hand needs a steady mind. Which of these came first?'], ['!paint_done'], True, None,
                  Q('timeline', ['Precisely placed.'], {'set': ['paint_done'], 'charge': 12}, 'Smudged. Try again.')),
                T(['Painters and styles travel between the Ottoman, Safavid and Mughal courts. We all learn from each other.'])]},
            '7': {'name': 'Woman of Isfahan', 'sprite': 'pe_lady', 'wander': 2, 'talk': [
                T(['Travellers stare because we wear bright robes and many of us do not cover our faces. Let them stare.',
                   'Women here trade and lend money, and the courts uphold our rights to inheritance. Still, most women\'s lives are kept within the household.'], ['!lady_done'], True,
                  {'set': ['lady_done'], 'note': 'Under the Ottomans and Safavids women faced seclusion, veiling and legal limits. Yet many traded and lent money, and used Islamic law courts to protect inheritance and fair treatment.'}),
                T(['The wives of shahs and sultans have long had influence behind the throne.'])]},
            '8': {'name': 'Portuguese Trader', 'sprite': 'portuguese', 'talk': [
                T(['We reached these waters by sailing around Africa. Now the spices go straight to Lisbon.', 'The shah welcomes our trade. The Ottomans, who used to tax it all, are less pleased.'], ['!port_done'], True,
                  {'set': ['port_done'], 'note': 'Portuguese ships sailing around Africa carried spices directly to Europe, bypassing Muslim trading centres. Ottoman merchants and tax collectors lost critical revenue.'}),
                T(['Your Muslim galleys could not drive us from the Indian Ocean. That mattered more than any battle in the Mediterranean.'])]},
            '9': {'name': 'Tile Master', 'sprite': 'tiler', 'talk': [
                T(['The Shah Mosque must gleam. Blue tiles turn our domes and minarets into a glimpse of paradise in this dry, dusty land.',
                   'I am four tiles short for this panel. They have been carried off around the city.'], ['!tiles_start'], True, {'set': ['tiles_start']}),
                T(['Geometry, flowers, and verses of the Qur\'an in fine script. There. Finished.'], ['tiles>=4', '!tiles_done'], True,
                  {'set': ['tiles_done'], 'shards': 1, 'note': 'Safavid mosques were covered in vivid blue ceramic tiles with geometric designs, floral patterns and Qur\'anic verses. Gardens and reflecting pools made cool refuges in a dry land.'}),
                T(['Four tiles. Look behind the shops, in the gardens, and at the edges of the square.'], ['!tiles_done']),
                T(['Look up at the dome when the sun hits it.'])]}}},

    'agra': {
        'name': 'Agra, 1582', 'sub': 'Court of the Mughal emperor Akbar', 'birds': {'sprite': 'parrot', 'n': 5},
        'enter': {'set': ['seen_agra']},
        'map': agra(),
        'scrolls': [
            'Babur, founder of the Mughal dynasty, was descended from Timur. At Panipat in 1526 his cannon panicked the Lodi sultan\'s war elephants, and he went on to take Delhi.',
            'Humayan, Babur\'s son, was driven from India in 1540 and lived for years at the Safavid court. He restored Mughal rule by 1556, then died after a fall on his library steps.'],
        'exits': {
            '<': {'to': 'isfahan', 'at': '>'},
            '>': {'to': 'taj', 'at': '<', 'if': ['akbar_done'], 'name': 'The rift',
                  'locked': 'The way forward shimmers and will not open. Akbar\'s story is not finished.',
                  'travel': 'Seventy years slip by. Akbar\'s grandson rules, and by the river a white tomb is rising...\n\nAgra, the 1650s.'}},
        'walkers': [
            {'sprite': 'elephant', 'path': [[3, 12], [34, 12]], 'speed': 13, 'pause': 2200, 'beat': 260},
            {'sprite': 'sepoy', 'path': [[15, 13], [24, 13]], 'speed': 18, 'pause': 1200},
            {'sprite': 'marketwoman', 'path': [[4, 18], [14, 18], [14, 13]], 'speed': 17},
            {'sprite': 'townsman', 'path': [[26, 9], [35, 9], [35, 12]], 'speed': 18},
            {'sprite': 'cat', 'path': [[3, 9], [9, 12], [3, 14]], 'speed': 30, 'pause': 2500, 'beat': 120}],
        'npcs': {
            '1': {'name': 'Emperor Akbar', 'sprite': 'akbar', 'talk': [
                T(['Sati? I have outlawed it. No widow in my empire is to be forced onto a pyre. I once rode out myself to stop one.', 'Tell her she is under my protection.'], ['sati_start', '!sati_decree'], True, {'set': ['sati_decree']}),
                T(['I am Akbar. I became emperor at thirteen, and every enemy of my house thought India was theirs for the taking. They were wrong.',
                   'Most of my subjects are Hindu. No empire lasts if its ruler treats most of his people as enemies.',
                   'Carry my decree to the tax collector: the jizya, the head tax on non-Muslims, is abolished. Then speak with the Rajput prince.'], ['!akbar_start'], True, {'set': ['akbar_start']}),
                T(['The tax is ended and the Rajputs ride with us. Hindus hold the highest offices in my government.',
                   'But tolerance is only a beginning. I have made a new faith, the Din-i-Ilahi, drawn from all the religions of India.',
                   'Ask the three scholars at my court what they think of it.'], ['jizya_done', 'rajput_done', '!akbar_mid'], True,
                  {'set': ['akbar_mid'], 'shards': 1, 'note': 'Akbar reconciled the Hindu majority to Mughal rule: he abolished the jizya, encouraged marriage with Rajput families, promoted Hindus to high office and allowed new temples.'}),
                T(['None of them? Not the Hindus, and not the Muslims...', 'Then it will die with me. Still, the peace holds.',
                   'Take this. Go and see what my grandson builds.'], ['ask_pandit', 'ask_christian', 'ask_muslim', '!akbar_done'], True,
                  {'set': ['akbar_done'], 'shards': 1, 'note': 'Akbar\'s Din-i-Ilahi blended elements of many faiths to end quarrels between Hindus and Muslims. Both rejected it, and it did not outlast him.'}),
                T(['The tax collector keeps his office east of this hall. The Rajput prince is camped to the west.'], ['!akbar_mid']),
                T(['The scholars stand here in my hall. Ask each of them.'], ['!akbar_done']),
                T(['I sleep three hours a night. There is an empire to run.'])]},
            '2': {'name': 'Rajput Prince', 'sprite': 'rajput', 'talk': [
                T(['I am a Rajput prince, and a Hindu. My fathers fought the Muslim sultans of Delhi.',
                   'Akbar offers marriage between our houses and high rank in his service. Show me you understand what he is building.'], ['akbar_start', '!rajput_done'], True, None,
                  Q('cause', ['Then my house will ride with the Mughals.'], {'set': ['rajput_done'], 'shards': 1}, 'You do not understand it yet. Think again.')),
                T(['We are granted villages for our support. In return we bring cavalry whenever the emperor calls.'])]},
            '3': {'name': 'Hindu Scholar', 'sprite': 'pandit', 'talk': [
                T(['The emperor ended the ban on new temples, and has told Muslims to respect the cow. For that we honour him.', 'But a new religion, invented at court? No. We will keep our own.'], ['akbar_mid', '!ask_pandit'], True, {'set': ['ask_pandit']}),
                T(['Akbar cannot read, yet he has books read aloud to him and forgets nothing.'])]},
            '4': {'name': 'Christian Scholar', 'sprite': 'jesuit', 'talk': [
                T(['I came from Europe to debate before the emperor. He questions Christians, Muslims and Hindus alike.', 'His new creed takes a piece of each faith. It is none of ours, and I doubt it will outlive him.'], ['akbar_mid', '!ask_christian'], True, {'set': ['ask_christian']}),
                T(['I have never met a ruler so curious.'])]},
            '5': {'name': 'Muslim Scholar', 'sprite': 'mullah', 'talk': [
                T(['He ended the head tax and lets new temples rise. Now this Din-i-Ilahi. Many of us believe he goes too far.', 'The faithful will not follow him there.'], ['akbar_mid', '!ask_muslim'], True, {'set': ['ask_muslim']}),
                T(['Earlier Muslim rulers of India all collected the jizya. Akbar is something new.'])]},
            '6': {'name': 'Tax Collector', 'sprite': 'collector', 'talk': [
                T(['A decree? ...The head tax on unbelievers, ended. Every Muslim ruler before him levied it.', 'The Hindu villages will bless his name. Very well. It is done.'], ['akbar_start', '!jizya_done'], True, {'set': ['jizya_done']}),
                T(['Local notables, many of them Hindu, keep their posts as long as they swear loyalty and pay their taxes on time.'])]},
            '7': {'name': 'Market Woman', 'sprite': 'marketwoman', 'talk': [
                T(['Today the market is for women only! The emperor asked the merchants to set days aside for women kept in purdah.', 'Buying? No? Then answer me this instead.'], ['!market_done'], True, None,
                  Q('vocab', ['Clever! Come back on market day.'],
                    {'set': ['market_done'], 'charge': 12, 'note': 'Purdah was the seclusion of women in their homes. Akbar encouraged merchants to hold special market days for women only.'},
                    'Wrong! Ask me again.')),
                T(['Cotton, spices, brass, sweets. What do you need?'])]},
            '8': {'name': 'Rajput Widow', 'sprite': 'widow', 'talk': [
                T(['My husband is dead. His family say a widow of our caste should follow him onto the funeral pyre. They call it sati.',
                   'I do not want to die. They say the emperor has forbidden it. Is that true? Please, ask him.'], ['!sati_start'], True, {'set': ['sati_start']}),
                T(['Under his protection... Then I will live. Thank you.'], ['sati_decree', '!sati_done'], True,
                  {'set': ['sati_done'], 'shards': 1, 'note': 'Akbar prohibited sati, the burning of high-caste Hindu widows, and encouraged widow remarriage. He also discouraged child marriage, though with little effect.'}),
                T(['Please. Ask the emperor.'], ['!sati_done']),
                T(['I am learning what it is to have a life of my own.'])]}}},

    'taj': {
        'name': 'Agra, 1650s', 'sub': 'The Taj Mahal', 'ambient': 'petals', 'birds': {'sprite': 'parrot', 'n': 4},
        'enter': {'set': ['seen_taj']},
        'map': taj(),
        'scrolls': [
            'Europeans came to the Muslim empires mainly as traders seeking warehouses and small forts. None of the three empires closely followed the technological changes under way in Europe.',
            'All three empires weakened in similar ways: rulers raised in palace seclusion, warrior elites keeping revenue for themselves, peasant revolts, and rivals who made better use of gunpowder.'],
        'exits': {'<': {'to': 'agra', 'at': '>'}},
        'items': {'e': {'sprite': 'gem', 'if': ['gems_start'], 'name': 'Found', 'text': 'A polished green stone, cut for inlay.', 'do': {'add': {'gems': 1}}}},
        'walkers': [
            {'sprite': 'sepoy', 'path': [[25, 21], [35, 21]], 'speed': 18, 'pause': 1500},
            {'sprite': 'townswoman', 'path': [[4, 15], [16, 15]], 'speed': 16},
            {'sprite': 'mu_mason', 'path': [[11, 9], [18, 9]], 'speed': 16, 'pause': 2000},
            {'sprite': 'townsman', 'path': [[35, 20], [23, 20], [23, 12]], 'speed': 17},
            {'sprite': 'cat', 'path': [[30, 17], [34, 19], [26, 19]], 'speed': 30, 'pause': 2500, 'beat': 120}],
        'npcs': {
            '1': {'name': 'Shah Jahan', 'sprite': 'shahjahan', 'talk': [
                T(['I built this for Mumtaz Mahal, my wife. She lies at its heart.',
                   'My father Jahangir and I added little land to Akbar\'s empire. We gave it beauty instead: paintings, gardens, marble.',
                   'They say my people have paid dearly for it. Perhaps. Take this shard.'], ['!jahan_done'], True,
                  {'set': ['jahan_done'], 'shards': 1, 'note': 'Under Jahangir and Shah Jahan, Mughal India reached its peak of splendour. But the bureaucracy and army grew bloated and backward, and ordinary people paid heavily for wonders like the Taj Mahal.'}),
                T(['I planned a second tomb for myself, in black marble, across the river. My sons had other ideas.'])]},
            '2': {'name': 'Marble Mason', 'sprite': 'mu_mason', 'talk': [
                T(['White marble, and into it we set flowers cut from coloured stone. The Persians cover their domes in tile; we do this.',
                   'I need three more stones for this panel. They were dropped somewhere in the gardens.'], ['!gems_start'], True, {'set': ['gems_start']}),
                T(['Persian domes and arches, and the Hindu love of ornament. Put them together and you get this.'], ['gems>=3', '!gems_done'], True,
                  {'set': ['gems_done'], 'shards': 1, 'note': 'Mughal architecture blended Persian and Hindu traditions: domes, arches and minarets finished in white marble inlaid with semiprecious stones, in place of Persian ceramic tile.'}),
                T(['Three stones, somewhere in the gardens.'], ['!gems_done']),
                T(['The pools are there so the marble can see itself.'])]},
            '3': {'name': 'Cloth Seller', 'sprite': 'clothmaker', 'talk': [
                T(['Our cotton cloth goes to Europe by the shipload. Calico, chintz, muslin: even their words for it are ours.', 'Their traders bring little that we want, so they pay in silver.'], ['!cloth_done'], True,
                  {'set': ['cloth_done'], 'note': 'Indian cotton textiles were in great demand in Europe; calico, chintz, muslin and pajamas are words from this trade. Europeans brought few goods India wanted and paid largely in American silver.'}),
                T(['Light, washable and cheap. No wonder they want it.'])]},
            '4': {'name': 'Francois Bernier', 'sprite': 'bernier', 'wander': 1, 'talk': [
                T(['Bernier, a traveller from France. Such wealth at this court! Yet the poor live in misery, and the soldiers, for all their numbers, lack discipline.',
                   'In science and invention India has fallen behind Europe, and no one here seems troubled by it.', 'Tell me, what follows?'], ['!bern_done'], True, None,
                  Q('cause', ['Exactly as I would have written it.'], {'set': ['bern_done'], 'shards': 1}, 'Hmm, no. Consider it again.')),
                T(['Their armies are vast: elephants, artillery, cavalry without number. But size is not everything.'])]},
            '5': {'name': 'Prince Aurangzeb', 'sprite': 'aurangzeb', 'talk': [
                T(['I am Aurangzeb, the emperor\'s son. My father and grandfather neglected the state for their pleasures. I will not.',
                   'I will bring all of India under Mughal rule, and cleanse our faith of Hindu influence. The head tax on unbelievers will return.',
                   '(You have already seen where that road leads.)'], ['!aur_done'], True,
                  {'set': ['aur_done'], 'shards': 1, 'note': 'Aurangzeb (1658-1707) conquered most of India but drained the treasury. He restored the jizya and limited Hindus at court, undoing Akbar\'s alliances. Marattas and Sikhs rose against Mughal rule.'}),
                T(['Duty first. Always.'])]},
            '6': {'name': 'Court Chronicler', 'sprite': 'chronicler', 'talk': [
                T(['I keep the court\'s history. In Jahangir\'s day his wife Nur Jahan ran the empire while he drank, and filled the court with her relatives.',
                   'Mumtaz Mahal also took part in politics. Yet outside the palace life grew harder for women: child marriage spread and seclusion tightened.',
                   'Now, let me test your own memory.'], ['!chron_done'], True, None,
                  Q('vocab', ['I shall write that you answered well.'], {'set': ['chron_done'], 'shards': 1}, 'I shall leave that answer out. Try again.')),
                T(['On the audience hall at Delhi it is written: "If there is paradise on earth, it is here."'])]}}},
}


# --------------------------------------------------------------------------
# Rooms: the buildings you can walk into. Their owners live inside.
# --------------------------------------------------------------------------

def add_rooms():
    def move(src, key):
        return AREAS[src]['npcs'].pop(key)

    def door(a, ch, to, as_, **more):
        AREAS[a].setdefault('exits', {})[ch] = dict({'to': to, 'at': 'x', 'as': as_}, **more)

    # Constantinople
    r = Room(15, 10, 'WVWHWAWAWHWVW')
    r.rect(7, 3, 1, 6, 'a').put(7, 2, 'O').put(7, 3, '1')
    r.each('I', (3, 4), (11, 4), (3, 7), (11, 7)).each('L', (1, 2), (13, 2)).each('P', (5, 2), (9, 2)).each('C', (5, 5), (9, 5)).each('K', (1, 8), (13, 8))
    door('constantinople', '{', 'throne', 'j', **{'if': ['viz_done'], 'name': 'Palace guard',
         'locked': 'The guards cross their spears. "No one sees the Sultan unless the grand vizier allows it."'})
    AREAS['throne'] = area("The Sultan's Hall", 'Inside the palace', 'ottoman', r, 'constantinople', '{',
                           npcs={'1': move('constantinople', '1')},
                           walkers=[{'sprite': 'janissary', 'path': [[4, 8], [10, 8]], 'speed': 14, 'pause': 2600}])

    r = Room(13, 9, 'SWVWHWHWVWS', floor=',')
    r.put(1, 2, 'NNN').put(10, 2, 'JJ').put(6, 2, 'L').rect(5, 4, 3, 2, 'a').put(6, 4, '7')
    r.each('T', (2, 5), (10, 5)).each('C', (1, 5), (3, 5), (2, 6), (9, 5), (11, 5), (10, 6))
    door('constantinople', '}', 'coffeehouse', 'j')
    AREAS['coffeehouse'] = area('A Coffeehouse', 'Chess, gossip and poetry', 'ottoman', r, 'constantinople', '}',
                                npcs={'7': move('constantinople', '7')},
                                walkers=[{'sprite': 'porter', 'path': [[4, 3], [9, 3]], 'speed': 16, 'pause': 2400},
                                         {'sprite': 'townsman', 'path': [[4, 7], [8, 7]], 'speed': 13, 'pause': 3600}])

    r = Room(17, 11, 'VWHWVWAAAWVWHWV')
    r.rect(5, 3, 7, 6, 'a').each('I', (3, 4), (13, 4), (3, 7), (13, 7)).each('L', (1, 2), (15, 2)).put(8, 3, '*').put(11, 6, '1')
    door('constantinople', '?', 'suleymaniye', '&')
    AREAS['suleymaniye'] = area('The Suleymaniye', 'Under the great dome', 'ottoman', r, 'constantinople', '?',
                                scrolls=['After 1453 Mehmed II rebuilt Constantinople: Saint Sophia became a mosque, aqueducts brought water, markets reopened. Later sultans added mosques, schools, hospitals and gardens.'],
                                npcs={'1': {'name': 'Student', 'sprite': 'townsman', 'wander': 1, 'talk': [T([
                                    'A great mosque is more than a prayer hall. Schools and hospitals stand around this one, paid for by the Sultan.'])]}})
    c = AREAS['constantinople']
    c['scrolls'] = c['scrolls'][:1]

    # Isfahan
    r = Room(15, 10, 'WVWHWAWAWHWVW')
    r.rect(6, 3, 3, 6, 'a').put(7, 2, 'O').put(7, 3, '1').each('F', (3, 5), (11, 5)).each('P', (1, 2), (13, 2)).each('C', (5, 4), (9, 4)).each('I', (3, 8), (11, 8))
    door('isfahan', '{', 'shahpalace', 'j')
    AREAS['shahpalace'] = area("The Shah's Palace", 'Court of Abbas the Great', 'persian', r, 'isfahan', '{',
                               npcs={'1': move('isfahan', '1')},
                               walkers=[{'sprite': 'ghulam', 'path': [[2, 7], [5, 7]], 'speed': 14, 'pause': 2800}])

    r = Room(15, 10, 'VWAWVAAAVWAWV')
    r.rect(4, 3, 7, 5, 'a').each('I', (2, 4), (12, 4), (2, 7), (12, 7)).each('L', (1, 2), (13, 2)).put(7, 3, '2')
    door('isfahan', '?', 'shahmosque', '%')
    AREAS['shahmosque'] = area('The Shah Mosque', 'Blue tile and quiet', 'persian', r, 'isfahan', '?',
                               npcs={'2': move('isfahan', '2')},
                               walkers=[{'sprite': 'townsman', 'path': [[5, 8], [9, 8]], 'speed': 12, 'pause': 4000}])

    # Akbar's Agra
    r = Room(17, 11, 'WVWHWVWAWVWHWVW')
    r.rect(6, 3, 5, 7, 'a').put(8, 2, 'O').put(8, 3, '1').put(5, 5, '3').put(11, 5, '4').put(5, 8, '5')   # apart, so it is always clear who you are facing
    r.each('I', (2, 4), (14, 4), (2, 8), (14, 8)).each('L', (3, 2), (13, 2)).each('C', (11, 8), (12, 3), (4, 3))
    door('agra', '{', 'akbarhall', 'j')
    AREAS['akbarhall'] = area("Akbar's Audience Hall", 'Where every faith is heard', 'mughal', r, 'agra', '{',
                              npcs={k: move('agra', k) for k in '1345'})

    r = Room(11, 8, 'SWVWHWVWS')
    r.each('K', (1, 2), (9, 2)).put(1, 5, 'J').put(5, 4, 'T').put(5, 3, '6').put(8, 5, 'L')
    door('agra', '}', 'taxoffice', 'j')
    AREAS['taxoffice'] = area('The Tax Office', 'Ledgers and strongboxes', 'mughal', r, 'agra', '}',
                              npcs={'6': move('agra', '6')})

    # the Taj Mahal
    r = Room(13, 10, 'AWVWAAAWVWA')
    r.put(6, 4, 'M').each('I', (3, 3), (9, 3), (3, 7), (9, 7)).each('L', (1, 2), (11, 2)).each('P', (4, 5), (8, 5)).put(6, 6, '1')
    door('taj', '?', 'tomb', '$')
    AREAS['tomb'] = area('Inside the Taj Mahal', 'The tomb of Mumtaz Mahal', 'taj', r, 'taj', '?',
                         npcs={'1': move('taj', '1')})


add_rooms()
for _a in AREAS.values():
    if not isinstance(_a['map'], list):
        _a['map'] = _a['map'].rows()


QUESTS = [
    {'id': 'court', 'title': 'The Sultan\'s Court', 'steps': [
        {'text': 'Speak with the grand vizier at the palace', 'done': 'viz_start'},
        {'text': 'Visit the Janissary, the inspector and Sinan', 'done': ['know_jan', 'know_guild', 'know_sinan']},
        {'text': 'Return to the grand vizier', 'done': 'viz_done'},
        {'text': 'Enter the palace and meet the Sultan', 'done': 'sul_done'}]},
    {'id': 'chaldiran', 'title': 'Fire and Horse', 'start': 'sul_done', 'steps': [
        {'text': 'Take the east gate to Chaldiran, 1514', 'done': 'seen_chaldiran'},
        {'text': 'Find three powder kegs for the gunner', 'done': 'kegs_given'},
        {'text': "Hear Shah Isma'il's plan", 'done': 'ismail_heard'},
        {'text': 'Tell Sultan Selim the guns are ready', 'done': 'chaldiran_done'}]},
    {'id': 'isfahan', 'title': 'The Shah\'s Capital', 'start': 'chaldiran_done', 'steps': [
        {'text': 'Travel east to Isfahan', 'done': 'seen_isfahan'},
        {'text': 'Find Shah Abbas in his palace', 'done': 'abbas_start'},
        {'text': 'Visit the weaver, the Englishman and the mullah', 'done': ['know_weaver', 'know_sherley', 'know_mullah']},
        {'text': 'Return to Shah Abbas', 'done': 'abbas_done'}]},
    {'id': 'akbar', 'title': 'Akbar\'s India', 'start': 'abbas_done', 'steps': [
        {'text': 'Take the east road to Mughal India', 'done': 'seen_agra'},
        {'text': 'Meet Akbar in his audience hall', 'done': 'akbar_start'},
        {'text': 'Take the decree to the tax collector', 'done': 'jizya_done'},
        {'text': 'Win over the Rajput prince', 'done': 'rajput_done'},
        {'text': 'Report to Akbar', 'done': 'akbar_mid'},
        {'text': 'Ask the three scholars about the new faith', 'done': ['ask_pandit', 'ask_christian', 'ask_muslim']},
        {'text': 'Tell Akbar what they said', 'done': 'akbar_done'}]},
    {'id': 'taj', 'title': 'Paradise on Earth', 'start': 'akbar_done', 'steps': [
        {'text': 'Step forward to Agra in the 1650s', 'done': 'seen_taj'},
        {'text': 'Find Shah Jahan inside the Taj Mahal', 'done': 'jahan_done'},
        {'text': 'Speak with Prince Aurangzeb', 'done': 'aur_done'}]},
    {'id': 'rift', 'title': 'Into the Rift', 'start': 'seen_taj', 'steps': [
        {'text': 'Collect 12 time shards', 'done': 'shards>=12'},
        {'text': 'Enter the rift in the Taj gardens', 'done': 'never'}]},
    {'id': 'goods', 'title': 'Lost in the Bazaar', 'start': 'goods_start', 'steps': [
        {'text': 'Find the spice, the ivory and the carpet', 'done': 'goods>=3'},
        {'text': 'Return to the bazaar merchant', 'done': 'goods_done'}]},
    {'id': 'tiles', 'title': 'Blue for the Dome', 'start': 'tiles_start', 'steps': [
        {'text': 'Find four blue tiles around Isfahan', 'done': 'tiles>=4'},
        {'text': 'Return to the tile master', 'done': 'tiles_done'}]},
    {'id': 'sati', 'title': 'The Widow', 'start': 'sati_start', 'steps': [
        {'text': 'Ask Emperor Akbar about sati', 'done': 'sati_decree'},
        {'text': 'Bring his answer to the widow', 'done': 'sati_done'}]},
    {'id': 'gems', 'title': 'Flowers in Stone', 'start': 'gems_start', 'steps': [
        {'text': 'Find three inlay stones in the gardens', 'done': 'gems>=3'},
        {'text': 'Return to the marble mason', 'done': 'gems_done'}]},
]

# --------------------------------------------------------------------------
# Questions (used by the boss fight and by every test in the overworld)
# --------------------------------------------------------------------------

VOCAB = [
    ('Ottomans', 'Turkic dynasty from Asia Minor that took Constantinople and ruled three continents for 600 years'),
    ('Mehmed II', 'Ottoman sultan, "the Conqueror", who captured Constantinople in 1453'),
    ('Janissaries', 'Ottoman infantry conscripted as boys in the Balkans; legally slaves, they controlled the firearms'),
    ('Vizier', 'Head of the Ottoman bureaucracy, often more powerful than the sultan'),
    ('Dhimmis', '"People of the book": Christians and Jews protected under Ottoman rule'),
    ('Suleymaniye', 'Great domed mosque in Constantinople built for Suleyman the Magnificent'),
    ('Safavid dynasty', 'Dynasty of Sufi origin that conquered Persia and made Shi\'a Islam its faith; fell in 1722'),
    ('Sail al-Din', 'Early 1300s Sufi mystic who began a campaign to purify Islam; first of the Safavid line'),
    ('Red Heads', 'Name for the Safavids\' followers, from their distinctive red headgear'),
    ("Isma'il", 'Sufi commander who took Tabriz in 1501 and became the first Safavid shah'),
    ('Chaldiran', '1514 battle where Ottoman guns crushed the Safavids and checked the spread of Shi\'ism'),
    ('Abbas the Great', 'Safavid shah (1587-1629) who led the empire to its height and armed slave regiments with guns'),
    ('Imams', 'In Shi\'a belief, rulers who could trace descent from the successors of Ali'),
    ('Mullahs', 'Local mosque officials and prayer leaders who helped convert Persia to Shi\'ism'),
    ('Isfahan', 'Safavid capital planned by Abbas the Great around a great square'),
    ('Nadir Khan Afshar', 'Soldier-adventurer who proclaimed himself shah in 1736 after the Safavids fell'),
    ('Mughal Empire', 'Empire founded in India by Babur in 1526; weakened after Aurangzeb'),
    ('Babur', 'Turkic warrior descended from Timur who founded the Mughal dynasty in 1526'),
    ('Humayan', 'Babur\'s son; expelled from India in 1540, he restored Mughal rule by 1556'),
    ('Akbar', 'Mughal emperor who built its army and administration and worked with Hindu princes'),
    ('Din-i-Ilahi', 'Faith created by Akbar to unite Hindus and Muslims; it failed'),
    ('Jizya', 'Head tax on non-Muslims; abolished by Akbar, restored by Aurangzeb'),
    ('Sati', 'The burning of high-caste Hindu widows on their husbands\' funeral pyres'),
    ('Purdah', 'The seclusion of Indian women in their homes'),
    ('Taj Mahal', 'Marble tomb built by Shah Jahan for his wife Mumtaz Mahal'),
    ('Nur Jahan', 'Wife of Jahangir who built a court faction of her male relatives and ran the empire'),
    ('Mumtaz Mahal', 'Wife of Shah Jahan, active in court politics, entombed in the Taj Mahal'),
    ('Aurangzeb', 'Mughal emperor after Shah Jahan, known for religious zeal and endless wars'),
    ('Marattas', 'People of western India who rebelled against Mughal control'),
    ('Sikhs', 'Sect of north-west India that turned anti-Muslim after Mughal persecution'),
]

TIMELINE = [
    ('Mongols invade Asia Minor', 1243), ('Ottoman dynasty founded', 1281), ('Ottomans cross into Europe', 1350),
    ('Timur\'s invasion sets the Ottomans back', 1402), ('Ottomans capture Constantinople', 1453),
    ('Isma\'il takes Tabriz and is proclaimed shah', 1501), ('Battle of Chaldiran', 1514),
    ('Ottomans take Syria and Egypt', 1517), ('Suleyman the Magnificent becomes sultan', 1520),
    ('Battle of Panipat: Babur conquers North India', 1526), ('First Ottoman siege of Vienna', 1529),
    ('Humayan driven from India', 1540), ('Mughal rule restored in North India', 1556), ('Battle of Lepanto', 1571),
    ('Akbar proclaims his new religion', 1582), ('Death of Abbas the Great', 1629), ('Aurangzeb becomes emperor', 1658),
    ('Last Ottoman siege of Vienna', 1683), ('Treaty of Carlowitz: Ottomans cede land in Europe', 1699),
    ('Fall of the Safavid dynasty', 1722), ('Nadir Shah sacks Delhi', 1739),
]

REGIONS = [
    ('Janissaries', 'Ottoman'), ('Constantinople', 'Ottoman'), ('Suleymaniye mosque', 'Ottoman'), ('Grand vizier', 'Ottoman'),
    ('Sieges of Vienna', 'Ottoman'), ('Battle of Lepanto', 'Ottoman'), ('Mehmed the Conqueror', 'Ottoman'), ('Coffeehouses and guilds', 'Ottoman'),
    ('Red Heads', 'Safavid'), ('Isfahan', 'Safavid'), ('Abbas the Great', 'Safavid'), ('Shi\'a Islam as state faith', 'Safavid'),
    ('Tabriz', 'Safavid'), ('Mullahs', 'Safavid'), ('Blue-tiled mosques', 'Safavid'), ('Sufi shrine at Ardabil', 'Safavid'),
    ('Akbar', 'Mughal'), ('Taj Mahal', 'Mughal'), ('Din-i-Ilahi', 'Mughal'), ('Rajput alliances', 'Mughal'),
    ('Babur', 'Mughal'), ('Aurangzeb', 'Mughal'), ('Cotton textile exports', 'Mughal'), ('Battle of Panipat', 'Mughal'),
]

CAUSE = [
    ('Mongols shatter the Seljuk kingdom in Anatolia', 'Turkic peoples flood in and the Ottomans rise to the top'),
    ('Mehmed II\'s siege cannon batter the walls in 1453', 'Constantinople falls and the Byzantine Empire ends'),
    ('Janissaries control the artillery and firearms', 'They become the strongest force in army and court'),
    ('Ottoman rules of succession stay vague', 'A sultan\'s death often brings war among his sons'),
    ('Later Ottoman princes are kept shut in the palace', 'Sultans reach the throne unprepared to rule'),
    ('Ottoman conquests run out', 'The empire struggles to pay its huge army and bureaucracy'),
    ('Janissaries block changes that threaten their power', 'Ottoman armies fall behind European rivals'),
    ('Portuguese ships carry spices around Africa', 'Ottoman merchants and tax collectors lose revenue'),
    ('American silver pours into Ottoman lands', 'Long-term inflation weakens the empire\'s finances'),
    ('Isma\'il throws cavalry against Ottoman guns at Chaldiran', 'The Safavids suffer a devastating defeat'),
    ('The Ottomans win at Chaldiran', 'Shi\'ism stays concentrated in Persia and southern Iraq'),
    ('Safavid shahs fear the Turkic warrior chiefs', 'They recruit Persians and slave regiments as a counterweight'),
    ('Abbas I builds roads, rest houses and workshops', 'Persia becomes a centre of trade in silk and carpets'),
    ('State-backed mullahs preach and teach', 'Most Iranians convert to Shi\'ism'),
    ('Abbas I kills or blinds his possible heirs', 'A weak grandson succeeds him and Safavid decline begins'),
    ('Babur\'s cannon panic the Lodi war elephants', 'He takes Delhi and founds the Mughal dynasty'),
    ('Akbar ends the jizya and allies with Rajput princes', 'The Hindu majority is reconciled to Mughal rule'),
    ('Jahangir and Shah Jahan neglect daily government', 'Wives such as Nur Jahan gain power at court'),
    ('Aurangzeb fights for decades to conquer all India', 'The treasury is drained and the empire overstretched'),
    ('Aurangzeb restores the head tax on non-Muslims', 'Akbar\'s alliances weaken and revolts spread'),
    ('Europeans crave Indian cotton cloth', 'India becomes a major destination for European traders'),
    ('The Muslim empires ignore Europe\'s new technology', 'They fall behind in trade and in war'),
]

A = lambda sprite, x, **k: dict({'sprite': sprite, 'x': x}, **k)
P = lambda kind, x, **k: dict({'kind': kind, 'x': x}, **k)
B = lambda at, do, **k: dict({'at': at, 'do': do}, **k)
HEROES = [A('hero_knight', 150, hidden=True), A('hero_archer', 210, hidden=True),
          A('hero_mage', 270, hidden=True, flip=True), A('hero_healer', 330, hidden=True, flip=True)]
# Directed cutscenes: see the notes at the top of src/scenes/CutsceneScene.js.
CUTSCENES = {
    'intro': [
        {'bg': 'city', 'title': '1450 - 1750', 'sub': 'The age of the gunpowder empires',
         'cam': {'from': [130, 100, 1.35], 'to': [350, 96, 1.35], 'dur': 12000},
         'actors': [A('janissary', 60, id='march', row=6, gap=34, back=True, dark=True, **{'from': 'left'})],
         'lines': [
             {'text': 'Three great Muslim empires rise in the Early Modern age: Ottoman, Safavid and Mughal.'},
             {'text': 'Each is founded by Turkic warriors from Central Asia. Each is built with gunpowder.',
              'do': [B(0, 'exit', who='march*', side='right', dur=2600, fast=False)]}]},

        {'bg': 'walls', 'time': 'dawn', 'title': '1453', 'sub': 'Constantinople', 'cut': 'wipe',
         'cam': {'from': [150, 110, 1.2], 'to': [240, 106, 1.0], 'dur': 5000},
         'props': [P('banner', 26), P('cannon', 60, id='gun2', scale=0.85), P('cannon', 112, id='gun1'),
                   P('wall', 404, id='wall', w=110, h=92)],
         'actors': [A('gunner', 160, id='gunner'), A('janissary', -70, id='jan', row=3, gap=34, hidden=True)],
         'lines': [
             {'text': 'Mehmed II turns his giant siege cannon on the walls of Constantinople.',
              'do': [B(300, 'emote', who='gunner', mark='!'), B(900, 'fire', to=[386, 108], **{'from': 'gun1'}),
                     B(1700, 'fire', to=[400, 126], **{'from': 'gun2'}), B(2600, 'fire', to=[392, 98], **{'from': 'gun1'}),
                     B(3250, 'cam', to=[380, 104, 1.3], dur=700), B(3300, 'crumble', prop='wall'), B(3350, 'flash')]},
             {'text': 'The old Byzantine capital falls. It becomes the heart of the Ottoman Empire.',
              'do': [B(0, 'cam', to=[250, 106, 1.05], dur=1300), B(200, 'show', who='jan*'),
                     B(260, 'run', who='jan*', x=226, gap=42, dur=1300), B(1900, 'hop', who='jan*')]}]},

        {'bg': 'plain', 'weather': 'sand', 'title': '1514', 'sub': 'Chaldiran', 'cut': 'wipe',
         'cam': {'from': [120, 108, 1.25], 'to': [240, 104, 1.0], 'dur': 4000},
         'props': [P('banner', 22), P('cannon', 96, id='c2', scale=0.85), P('cannon', 232, id='c1')],
         'actors': [A('selim', 52, id='selim'), A('janissary', 132, id='jan', row=3, gap=30),
                    A('ismail', 440, id='ismail', flip=True), A('rider_red', 560, id='rider', row=3, gap=46, flip=True)],
         'lines': [
             {'text': 'The Sunni Ottomans meet the Shi\'a Safavids of Persia. Shah Isma\'il trusts the charge of his horsemen.',
              'do': [B(400, 'cam', to=[400, 108, 1.25], dur=900), B(900, 'emote', who='ismail', mark='!'),
                     B(1500, 'run', who='rider*', x=312, gap=40, dur=1500, flip=True), B(1500, 'cam', to=[300, 104, 1.05], dur=1400)]},
             {'speaker': 'Sultan Selim', 'who': 'selim', 'cutin': True, 'text': 'Hold the line. Let the guns answer them.'},
             {'text': 'Cannon and muskets tear the Safavid cavalry apart. The Safavid drive to the west is stopped.',
              'do': [B(150, 'volley', who='jan*'), B(350, 'fire', to=[320, 140], **{'from': 'c1'}), B(800, 'fall', who='rider0'),
                     B(1000, 'volley', who='jan*'), B(1250, 'fire', to=[366, 140], **{'from': 'c2'}), B(1800, 'fall', who='rider1'),
                     B(2100, 'exit', who='rider2', side='right'), B(2300, 'emote', who='ismail', mark='...'),
                     B(2400, 'grade', time='smoke', dur=1500)]}]},

        {'bg': 'plain', 'time': 'dusk', 'weather': 'embers', 'title': '1526', 'sub': 'Panipat', 'cut': 'wipe',
         'cam': {'from': [110, 108, 1.2], 'to': [240, 104, 1.0], 'dur': 5000},
         'props': [P('tent', 24, color=0x2f8f5a), P('cannon', 150, id='c1')],
         'actors': [A('babur', 84, id='babur'), A('elephant', 540, id='ele', row=2, gap=74, flip=True)],
         'lines': [
             {'text': 'Babur faces the sultan of Delhi with a far smaller army. But he has brought cannon.',
              'do': [B(300, 'run', who='ele*', x=296, gap=74, dur=1900, flip=True), B(400, 'shake', amt=2, dur=1800),
                     B(450, 'sfx', name='rumble')]},
             {'text': 'His guns panic the war elephants, and they trample their own side. Babur takes Delhi and founds the Mughal dynasty.',
              'do': [B(200, 'fire', to=[286, 136], **{'from': 'c1'}), B(800, 'fire', to=[352, 136], **{'from': 'c1'}),
                     B(1000, 'emote', who='ele*', mark='!'), B(1500, 'exit', who='ele*', side='right'), B(2700, 'hop', who='babur')]}]},

        {'bg': 'city', 'time': 'gold', 'cam': {'from': [240, 100, 1.2], 'to': [240, 104, 1.0], 'dur': 6000},
         'props': [P('minaret', 74, id='m1', hidden=True), P('dome', 126, id='d1', hidden=True), P('minaret', 178, id='m2', hidden=True),
                   P('dome', 372, id='d2', hidden=True, color=0xc8553a, dark=0xa03c2a)],
         'actors': [A('suleyman', 214, id='suleyman'), A('abbas', 264, id='abbas'), A('shahjahan', 314, id='shahjahan', flip=True)],
         'lines': [
             {'text': 'With their conquests secure, the empires build. Mosques, palaces, gardens and markets fill their capitals.',
              'do': [B(300, 'rise', prop='m1'), B(600, 'rise', prop='d1'), B(900, 'rise', prop='m2'), B(1500, 'rise', prop='d2'),
                     B(2400, 'sparkle', x=126, y=84), B(2600, 'sparkle', x=372, y=84)]},
             {'text': 'But the gunpowder that built them is changing the world faster than they are.',
              'do': [B(0, 'grade', time='night', dur=2600), B(400, 'cam', to=[264, 100, 1.25], dur=3000),
                     B(1300, 'emote', who='suleyman', mark='...')]}]},

        {'bg': 'city', 'time': 'night', 'weather': 'stars', 'cut': 'fade',
         'cam': {'from': [240, 84, 1.3], 'to': [240, 104, 1.0], 'dur': 3500},
         'props': [P('rift', 240, id='rift', y=82)],
         'actors': HEROES,
         'beats': [B(500, 'rift', prop='rift'), B(1300, 'show', who='hero*'), B(1350, 'sparkle', x=240, y=120),
                   B(1700, 'hop', who='hero*'), B(2300, 'emote', who='hero_knight', mark='?')],
         'lines': [
             {'text': 'A rift has torn through all three empires.'},
             {'text': 'Walk their capitals, learn how they rose, and find out why they fell.',
              'do': [B(0, 'cam', to=[240, 112, 1.2], dur=2500), B(200, 'hop', who='hero*')]}]}],

    'outro': [
        {'bg': 'garden', 'time': 'dusk', 'weather': 'ash', 'title': '1707', 'sub': 'The death of Aurangzeb',
         'cam': {'from': [240, 110, 1.35], 'to': [240, 104, 1.0], 'dur': 11000},
         'actors': [A('aurangzeb', 240, id='aurangzeb')],
         'lines': [
             {'text': 'Aurangzeb conquers almost all of India, but decades of war empty the treasury. After him the Mughal Empire breaks apart.'},
             {'text': 'By the 1720s the Safavids have fallen too. The Ottomans endure, but they are in retreat.',
              'do': [B(0, 'grade', time='night', dur=3000)]}]},

        {'bg': 'walls', 'title': 'The 1700s', 'sub': 'A shifting balance', 'cut': 'wipe',
         'cam': {'from': [320, 108, 1.2], 'to': [240, 104, 1.0], 'dur': 6000},
         'props': [P('ship', 580, id='ship', y=166, scale=1.6), P('crate', 150), P('goods', 190)],
         'actors': [A('clothmaker', 110, id='maker'), A('portuguese', 256, id='trader', **{'from': 'right'}),
                    A('bernier', 308, id='bernier', **{'from': 'right'})],
         'lines': [
             {'text': 'Europe\'s trading companies are moving in, hungry for Indian cotton and Persian silk.',
              'do': [B(0, 'slide', prop='ship', x=424, dur=3500), B(2200, 'emote', who='maker', mark='?')]},
             {'text': 'The Muslim empires paid little attention to Europe\'s new science and weapons. The balance of world power is shifting.',
              'do': [B(0, 'grade', time='dusk', dur=2500)]}]},

        {'bg': 'city', 'time': 'night', 'weather': 'stars',
         'cam': {'from': [240, 100, 1.1], 'to': [240, 90, 1.25], 'dur': 4000},
         'props': [P('rift', 240, id='rift', y=82, open=True)],
         'actors': [dict(h, hidden=False) for h in HEROES],
         'beats': [B(900, 'hop', who='hero*'), B(1300, 'rift', prop='rift', close=True), B(2400, 'flash', color=0xc9b8ff)],
         'lines': [{'text': 'The rift is closed, and you know why.'}]}],
}

CHAPTER = {
    'id': 'ch15-muslim-empires',
    'title': 'Chapter 15: The Muslim Empires',
    'boss': {'name': 'The Gunpowder Wraith', 'hp': 2000},
    'storyMusic': 'caravan',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'The Muslim Empires', 'start': 'constantinople', 'shardsNeeded': 12, 'zoom': 1.5, 'music': 'bazaar',
        'gateAt': 'the Taj Mahal gardens',
        'intro': 'Find 12 time shards to open the rift. Start with the grand vizier at the palace, in the east of the city. Press J for your journal.',
        'quests': QUESTS, 'areas': AREAS},
}


# --------------------------------------------------------------------------
# Checks
# --------------------------------------------------------------------------

def check():
    errs = []
    flags_set, flags_used = {'never'}, set()

    def note_do(do):
        for f in (do or {}).get('set', []): flags_set.add(f)
        for f in (do or {}).get('add', {}): flags_set.add(f)

    def note_if(conds):
        for c in ([conds] if isinstance(conds, str) else conds or []):
            flags_used.add(c.lstrip('!').split('>=')[0])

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
        for e in a.get('exits', {}).values():
            note_if(e.get('if'))
            if e['to'] not in AREAS or not any(e['at'] in r for r in AREAS[e['to']]['map']): errs.append(f'{aid}: exit leads nowhere')
        for it in a.get('items', {}).values(): note_do(it.get('do')); note_if(it.get('if'))
        for p in a.get('props', {}).values(): note_if((p.get('alt') or {}).get('if'))
        for wk in a.get('walkers', []):
            note_if(wk.get('if'))
            for x, y in wk['path']:
                if rows[y][x] in solids or rows[y][x] in a.get('npcs', {}): errs.append(f'{aid}: walker {wk["sprite"]} path hits a wall at {x},{y}')
        for n in a.get('npcs', {}).values():
            for t in n['talk']:
                note_if(t.get('if')); note_do(t.get('do'))
                for part in ('win', 'lose'):
                    r = (t.get('quiz') or {}).get(part) or {}
                    note_do(r.get('do'))
                    for line in r.get('lines', []):
                        if len(line) > 165: errs.append(f'{aid}: line too long: {line[:40]}')
                for line in t['lines']:
                    if len(line) > 165: errs.append(f'{aid}: line too long ({len(line)}): {line[:40]}')
        for s in a.get('scrolls', []):
            if len(s) > 215: errs.append(f'{aid}: scroll too long ({len(s)})')
    for q in QUESTS:
        note_if(q.get('start'))
        for st in q['steps']:
            note_if(st['done'])
            if len(st['text']) > 48: errs.append(f'quest step too long: {st["text"]}')
    for f in sorted(flags_used - flags_set - {'shards'}): errs.append(f'flag "{f}" is tested but never set')
    for a in AREAS.values():
        for n in a.get('npcs', {}).values():
            for t in n['talk']:
                note = (t.get('do') or {}).get('note') or ((t.get('quiz') or {}).get('win', {}).get('do') or {}).get('note')
                if note and len(note) > 215: errs.append(f'note too long ({len(note)}): {note[:40]}')
    for t, d in VOCAB:
        if len(d) > 100: errs.append(f'definition too long ({len(d)}): {t}')
    for c, e in CAUSE:
        if len(c) > 62 or len(e) > 62: errs.append(f'cause/effect too long: {c} -> {e}')

    # Can you walk to everything? (Locked exits are treated as open.)
    def solid(aid, x, y):
        rows = AREAS[aid]['map']
        if not (0 <= y < len(rows) and 0 <= x < len(rows[0])): return True
        ch = rows[y][x]
        a = AREAS[aid]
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
    return errs


def main():
    errs = check()
    for aid, a in AREAS.items():
        print(aid)
        for r in a['map']: print('  ' + r)
    if errs:
        print('\n'.join('ERROR ' + e for e in errs))
        sys.exit(1)
    with open('data/chapters/ch15-muslim-empires.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(CHAPTER, f, ensure_ascii=False, indent=1)
    with open('data/chapters/index.json', encoding='utf-8') as f:
        idx = json.load(f)
    entry = {'id': CHAPTER['id'], 'title': CHAPTER['title'], 'subtitle': 'Ottomans, Safavids, Mughals', 'file': 'ch15-muslim-empires.json'}
    idx['chapters'] = [entry] + [c for c in idx['chapters'] if c['id'] != CHAPTER['id']]
    with open('data/chapters/index.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(idx, f, ensure_ascii=False, indent=2)
    shards = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote ch15-muslim-empires.json ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {shards} map shards)')


if __name__ == '__main__':
    main()
