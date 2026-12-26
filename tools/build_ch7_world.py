"""Builds data/chapters/ch7-african-civilizations.json.

Every place, person, event and quiz fact follows Chapter 7, "African
Civilizations and the Spread of Islam" (Stearns, World Civilizations): Mali,
Sundiata and Mansa Musa, Timbuktu, village life on the savanna, Songhay, the
Swahili coast and Kilwa, Great Zimbabwe, and the other states of the chapter.
The wording is our own.

    python tools/build_ch7_world.py

This chapter brings its own art and gameplay in src/chapters/ch7/ (world.module).
The "c7" block of each area is read only by that code:
  decor    [sprite, x, y, {if, sprite, dx}?]  big pictures (their footprint is marked X here)
  people   NPC defs placed by the mod (same fields as "npcs", plus "at", "showIf", "hideIf")
  ...      and one block per mechanic, documented in src/chapters/ch7/mod.js.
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
OUT = 'ch7-african-civilizations.json'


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

    def border(self, ch):
        self.rect(0, 0, self.w, 1, ch); self.rect(0, self.h - 1, self.w, 1, ch)
        self.rect(0, 0, 1, self.h, ch); self.rect(self.w - 1, 0, 1, self.h, ch)

    def deco(self, sprite, ax, ay, half=0, up=0, solid=True, alt=None, dx=0):
        """A painted picture anchored bottom-centre on tile (ax, ay); its footprint blocks walking."""
        if solid: self.rect(ax - half, ay - up, half * 2 + 1, up + 1, 'X')
        d = [sprite, ax, ay]
        if alt or dx: d.append(dict({'if': alt[0], 'sprite': alt[1]} if alt else {}, **({'dx': dx} if dx else {})))
        self.decor.append(d)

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
# 1. TIMBUKTU, Mali, the 1330s
# ==========================================================================

# The trodden paths, stalls and ground marks that dress the two towns.
TIMBUKTU_DRESSING = [
    ['c7_well', 9, 17], ['c7_pots', 7, 5], ['c7_pots', 12, 3], ['c7_pots', 34, 6], ['c7_pots', 8, 22],
    ['c7_pots', 24, 21], ['c7_pots', 14, 22], ['c7_baskets', 11, 13], ['c7_baskets', 29, 13], ['c7_baskets', 19, 17],
    ['c7_baskets', 13, 17], ['c7_baskets', 38, 22], ['c7_shrub', 3, 18], ['c7_shrub', 40, 23], ['c7_shrub', 2, 12],
    ['c7_shrub', 41, 5], ['c7_shrub', 7, 28], ['c7_shrub', 36, 28], ['c7_shrub', 24, 18], ['c7_shrub', 9, 9],
    ['c7_shrub', 33, 10], ['c7_shrub', 39, 3], ['c7_shrub', 18, 21], ['c7_shrub', 2, 24],
]
TIMBUKTU_GROUND = [
    ['c7_dune', 6, 18], ['c7_dune', 37, 10, {'flip': True}], ['c7_dune', 34, 17], ['c7_dune2', 12, 10],
    ['c7_dune2', 23, 19, {'flip': True}], ['c7_dune2', 40, 23], ['c7_dune2', 16, 23], ['c7_dune2', 31, 2],
    ['c7_dune', 20, 2, {'flip': True}], ['c7_dune2', 6, 28], ['c7_trod', 5, 6], ['c7_trod', 37, 7], ['c7_trod', 10, 4],
    ['c7_trod', 5, 23], ['c7_trod', 11, 23], ['c7_trod', 21, 24], ['c7_trod', 26, 22], ['c7_trod', 34, 23],
    ['c7_trod', 9, 18], ['c7_tracks', 12, 16], ['c7_tracks', 25, 16, {'flip': True}], ['c7_tracks', 36, 16],
    ['c7_tracks', 15, 19], ['c7_tracks', 24, 19, {'flip': True}], ['c7_tracks', 4, 12], ['c7_tracks', 36, 12],
    ['c7_mat', 20, 17], ['c7_mat', 12, 13], ['c7_mat', 28, 13, {'flip': True}], ['c7_mat', 15, 6],
]
KILWA_DRESSING = [
    ['c7_pots', 7, 12], ['c7_baskets', 23, 12], ['c7_pots', 33, 13], ['c7_baskets', 16, 14], ['c7_pots', 37, 13],
]
KILWA_GROUND = [
    ['c7_trod', 10, 7], ['c7_trod', 29, 7], ['c7_trod', 4, 13], ['c7_trod', 20, 13], ['c7_tracks', 12, 16],
    ['c7_tracks', 28, 16, {'flip': True}], ['c7_mat', 15, 15], ['c7_mat', 24, 10, {'flip': True}],
]
TIMBUKTU_PATHS = [
    [21, 12, 2], [21, 13, 2], [1, 14, 42], [1, 15, 38], [40, 15, 3], [29, 16, 2], [29, 17, 2], [29, 18, 2], [29, 19, 2],
    [29, 20, 2], [29, 21, 2], [29, 22, 2], [29, 23, 2], [29, 24, 2], [3, 25, 38], [3, 26, 38],
]


def timbuktu():
    m = Map(44, 30, ':')
    m.border('R')
    m.put(0, 14, 'x'); m.put(0, 15, 'x')               # west gate: out to a Malinke village

    # The Sankore mosque and its courtyard (rows 1-11).
    m.deco('c7_sankore', 22, 9, half=6, up=5)
    m.rect(14, 10, 17, 2, '_')
    m.deco('c7_clayhouse', 5, 5, half=2, up=1)
    m.deco('c7_clayhouse2', 10, 3, half=1, up=1)
    m.deco('c7_clayhouse', 37, 6, half=2, up=1)
    for x, y in ((34, 2), (41, 2), (2, 8), (41, 9), (13, 2)): m.put(x, y, 'Q')
    m.who('ishak', 13, 8); m.who('librarian', 31, 8)
    m.who('jurist', 16, 11); m.who('student', 28, 11)
    m.put(2, 2, '*'); m.put(36, 4, 'w')

    # The market street (rows 13-18): books, salt, gold and the juula.
    for x in range(5, 11): m.put(x, 13, 'N')
    for x in range(30, 36): m.put(x, 13, 'N')
    for x in range(14, 19): m.put(x, 17, 'N')
    m.deco('c7_camel', 39, 15, solid=True)
    m.deco('c7_saltslabs', 37, 13, solid=True)
    m.who('bookseller', 8, 14); m.who('salt', 34, 14); m.who('juula', 21, 15)
    m.who('trader', 26, 15); m.who('guard', 3, 15)
    m.put(41, 11, '*'); m.put(12, 19, 'w')

    # Houses and the mansa's pavilion (rows 19-28).
    m.deco('c7_clayhouse2', 5, 22, half=1, up=1)
    m.deco('c7_clayhouse', 11, 22, half=2, up=1)
    m.deco('c7_clayhouse', 21, 23, half=2, up=1)
    m.deco('c7_clayhouse2', 26, 21, half=1, up=1)
    m.deco('c7_pavilion', 34, 22, half=3, up=2)
    for x, y in ((16, 20), (40, 20), (29, 27), (14, 27)): m.put(x, y, 'Q')
    m.who('musa', 34, 24); m.who('chamberlain', 31, 24); m.who('royalguard', 38, 24)
    m.who('battuta', 9, 26)
    m.put(27, 20, 'w')
    m.put(21, 27, '@')
    m.put(41, 27, 'u')                                 # a tear in time: east, to Kilwa
    m.put(2, 27, 'q')                                  # a tear in time: south, to Great Zimbabwe

    # Four lost books for the Sankore library.
    for i, (x, y) in enumerate(((4, 10), (40, 17), (17, 27), (25, 2)), 1): m.put(x, y, str(i))
    for x, y, n in TIMBUKTU_PATHS: m.rect(x, y, n, 1, ',')
    m.put(9, 17, 'X')       # the well
    m.decor.extend(TIMBUKTU_DRESSING)
    return m


MUSA_NOTE = 'Mansa Kankan Musa ruled Mali about 1312 to 1337. His pilgrimage to Mecca in 1324 brought the attention of the Muslim world to Mali.'

TIMBUKTU_PEOPLE = {
    'musa': NPC('Mansa Musa', 'c7_musa', [
        T(['I am Mansa Kankan Musa, lord of Mali. Welcome to Timbuktu, at the great bend of the Niger.',
           'In 1324 I made the hajj to Mecca. More than a hundred camels crossed the Sahara with me, all the way to Cairo.',
           'I gave so much gold in the markets that the price of gold in Cairo fell. They still talk about it.',
           'But something is tearing at time around my city. Take this. You will need more of them, I think.'], ['!musa_met'], True,
          {'set': ['musa_met'], 'shards': 1, 'note': MUSA_NOTE}),
        T(['My city is full of wonders. Meet the architect I brought home from Mecca, by the mosque.',
           'The tears in the air lead far away. One east, to the coast. One by the south wall, to the land of stone houses.'], ['!clay_done']),
        T(['Mali grew rich on trade. Gold from the south, salt from the desert, and a court where merchants and scholars feel safe.'])
    ]),
    'chamberlain': NPC("The Mansa's Chamberlain", 'c7_chamberlain', [
        T(['The mansa is sacred. Rituals keep him apart from ordinary people. You do not just walk up to him.', 'Well, you just did. He seems to like you.'], ['musa_met']),
        T(['Approach the mansa with respect, stranger. He is expecting someone. Possibly you.'])
    ]),
    'royalguard': NPC('Royal Guard', 'c7_guard', [
        T(['The mansa\'s army made an empire from the Niger to the Senegal River.', 'Its access to gold and control of the caravan routes did the rest.'])
    ]),
    'guard': NPC('Garrison Soldier', 'c7_guard', [
        T(['The west gate leads out to the villages. The mansa wants to see you before you wander off.'], ['!musa_met'], True),
        T(['Sundiata placed garrisons all over the empire. Travel is safe and crime is punished hard.',
           'Merchants need that. Without safe roads, no trade. Without trade, no Mali.'], ['!guard_met'], True,
          {'set': ['guard_met'], 'note': 'Sundiata stationed garrisons to keep loyalty and security. Travel in Mali was secure, which mattered in a state that depended on commerce.'}),
        T(['West gate, out to the savanna. Mind the farmers, they are busy.'])
    ]),
    'ishak': NPC('Ishak al-Sahili', 'c7_ishak', [
        T(['Ishak al-Sahili, poet and architect, from Muslim Spain. The mansa brought me back from Mecca.',
           'Here we build with beaten clay, with wood beams for support and decoration. A new style, made from what this land gives.',
           'But the rains crack the clay. Help me patch the wall? Each crack closes when you match a name to its story.'], ['!clay_won'], True, {'mod': 'game:clay'}),
        T(['Perfect patches. This mosque will outlive us both. Take this, it fell out of the wall.'], ['clay_won', '!clay_done'], True,
          {'set': ['clay_done'], 'shards': 1, 'note': 'Ishak al-Sahili, a poet and architect from Muslim Spain, came to Mali with Mansa Musa. A distinctive Sudanic style of mosque made of beaten clay grew from his work. It can still be seen at Djenne.'}),
        T(['Clay, wood, an open courtyard and a mihrab tower. Not like the mosques of Cairo. Just as beautiful.'])
    ]),
    'librarian': NPC('Sankore Librarian', 'c7_librarian', [
        T(['The Sankore mosque has a library, and a university of scholars, jurists and theologians.',
           'And four of my books have gone missing. Borrowed and never returned. Scholars!',
           'Find them for me? Look around the city. They are worth more than gold here.'], ['!books_start'], True, {'set': ['books_start']}),
        T(['Still missing some. Try the courtyard, the market and the houses to the south.'], ['books_start', 'books<4']),
        T(['All four! The book is the symbol of civilization. Take this, with my thanks.'], ['books>=4', '!books_done'], True,
          {'set': ['books_done'], 'shards': 1, 'note': 'By the 1300s the Sankore mosque at Timbuktu held a library and a university of scholars, jurists and Muslim theologians. Mansa Musa began it in 1324.'}),
        T(['Shh. People are reading.'])
    ]),
    'jurist': NPC('Muslim Jurist', 'c7_juristold', [
        T(['I study the Sharia, the law of Islam. Answer me this, traveler.'], ['!jur_done'], True, None,
          Q('vocab', ['A sound answer. Take this for your trouble.'], {'set': ['jur_done'], 'shards': 1, 'note': 'Islam brought the Sharia, Islamic law, to West Africa. In Mali the old forms of kingship were reinforced by Islam, and Islam became something of a royal cult.'},
            'No. Study more, and come back.', 2)),
        T(['Some of us wish the law were followed more strictly here. The people mix old customs with new ones.'])
    ]),
    'student': NPC('Student', 'c7_student', [
        T(['I came all the way from the Sahel to study here. Scholars come from everywhere, because the mansa protects them.'])
    ]),
    'bookseller': NPC('Bookseller', 'c7_bookseller', [
        T(['Books! Fine books! In Timbuktu the book trade is the most profitable business there is.', 'Gold buys you a book. A book makes you wise. Wisdom, eventually, gets you more gold.'])
    ]),
    'salt': NPC('Salt Trader', 'c7_salt', [
        T(['I bring salt and dates up from the Sahara and take gold from the forests of the south.',
           'Camels came to the Sahara from Asia long ago. They thrive in the dry lands, but in the wet forests they die of disease.',
           'So the Sahel, the grassland at the edge of the desert, is where north and south meet to trade.'], ['!salt_met'], True,
          {'set': ['salt_met'], 'note': 'Camels could not survive the diseases of the forest zone, so the Sahel became the meeting point for trade between the forests to the south and North Africa.'}),
        T(['Salt for gold. Gold for salt. The desert and the forest each need what the other has.'])
    ]),
    'juula': NPC('Juula Merchant', 'c7_juula', [
        T(['We juula are Malinke merchants. We trade in small partnerships, all across the empire and beyond it.',
           'A good trader knows where everything comes from. So, where does this belong?'], ['!juula_done'], True, None,
          Q('regions', ['You would make a fine juula. Here, a small partnership gift.'], {'set': ['juula_done'], 'shards': 1, 'note': 'Malinke merchants called juula formed small partnerships to trade throughout the Mali Empire and eventually across much of West Africa.'},
            'No, no. Bad for business. Try again.', 2)),
        T(['My partners are in Djenne. My cousins are past the border. Business is family.'])
    ]),
    'trader': NPC('Market Woman', 'c7_marketwoman', [
        T(['Visitors from North Africa are shocked here. Women and men talk freely in the market, and we go where we please.',
           'Some families here trace descent through the mother. The law books say otherwise. We do it our way.'], ['!women_met'], True,
          {'set': ['women_met'], 'note': 'Several Sudanic societies were matrilineal. North African visitors were shocked by the easy familiarity between men and women and the freedom women enjoyed.'}),
        T(['Kola, cloth, grain! Buy something or move along, dear.'])
    ]),
    'battuta': NPC('Ibn Battuta', 'c7_battuta', [
        T(['Abdallah Ibn Battuta, of Morocco. I have seen the finest courts in the Islamic world.',
           'Honestly, I find the food and customs here less refined. Some practices shock me.',
           'But I will write this: of all peoples, these most hate injustice, and their ruler pardons no one who is guilty of it.',
           'Now, a traveler must reason well. Tell me why things happen.'], ['!battuta_done'], True, None,
          Q('cause', ['Good reasoning. Take this. I found it on the road.'], {'set': ['battuta_done'], 'shards': 1, 'note': 'The Moroccan traveler Ibn Battuta visited Mali not long after Mansa Musa\'s pilgrimage. He found its customs less refined than he was used to, but praised the safety and justice of the land.'},
            'Hmm. Not quite. Think about it and come back.')),
        T(['I mean to see Kilwa on the coast too, they say it is beautiful. A traveler never stops.'])
    ]),
}
for i in (1, 2, 3, 4):
    pass

BOOK_ITEMS = {str(i): {'sprite': 'c7_book', 'name': 'A lost book', 'if': ['books_start', f'!book{i}'],
                       'text': ('A book of Islamic law, with a Sankore stamp.', 'A book of astronomy. Someone used it as a sun shade.',
                                'A book of poetry, a little sandy.', 'A book on medicine, left on a roof.')[i - 1],
                       'do': {'set': [f'book{i}'], 'add': {'books': 1}}} for i in (1, 2, 3, 4)}


# ==========================================================================
# 2. A MALINKE VILLAGE on the savanna
# ==========================================================================

FIELD = (2, 2, 17, 8)          # x, y, w, h: the land to clear
PLOTS = [(4, 4), (8, 4), (12, 4), (4, 7), (8, 7), (12, 7)]


def village():
    m = Map(38, 26, '.')
    m.border('W')
    m.put(37, 12, 'x'); m.put(37, 13, 'x')             # east road back to Timbuktu
    m.rect(20, 12, 17, 2, ',')
    m.rect(22, 14, 2, 10, ',')
    m.rect(1, 1, 18, 10, 'd')                           # the scrubland to clear
    m.deco('c7_granary', 25, 4, half=1, up=1)
    m.deco('c7_granary', 29, 4, half=1, up=1)
    m.deco('c7_granary', 33, 5, half=1, up=1)
    for x, y in ((25, 17), (30, 17), (34, 15), (27, 22), (33, 22)): m.deco('c7_hut', x, y, half=1, up=1)
    m.deco('c7_bigtree', 10, 16, half=1, up=0)
    m.deco('c7_tree', 21, 3); m.deco('c7_tree', 3, 21); m.deco('c7_tree', 35, 9); m.deco('c7_tree', 14, 23)
    m.deco('c7_forge', 18, 21, half=1, up=1)
    m.who('elder', 20, 10); m.who('rival', 19, 5); m.who('farmer', 14, 12)
    m.who('griot', 8, 17); m.who('kid1', 7, 19); m.who('kid2', 10, 19)
    m.who('smith', 20, 22); m.who('hunter', 5, 23); m.who('mother', 29, 19)
    m.put(12, 19, 'G')
    m.put(35, 2, '*'); m.put(2, 24, '*')
    m.put(30, 8, 'w'); m.put(26, 24, 'w')
    m.put(36, 13, '@')
    return m


VILLAGE_PEOPLE = {
    'elder': NPC('Village Elder', 'c7_elder', [
        T(['Welcome, travelers. Most of us here live by farming. Eight in ten villagers, I would guess.',
           'Today we clear new land together. Clearing is done by everyone, with feasts and competitions.',
           'The family next door says they can clear more scrub than us. Help us win! Walk into the brush to clear it.'], ['!village_met'], True,
          {'set': ['village_met'], 'mod': 'race'}),
        T(['Ready to race the neighbors again? Walk into the brush to clear it. Clear more than they do!'], ['village_met', '!clear_won'], True, {'mod': 'race'}),
        T(['We won! Tonight we feast. But first, look at the sky. The first rains are coming.',
           'Take this hoe. Plant millet and sorghum in the six marked hills before the rain soaks the ground.'], ['clear_won', '!plant_start'], True,
          {'set': ['plant_start'], 'mod': 'rain'}),
        T(['The rain is here! Plant the six hills with the hoe. Walk onto each marked spot.'], ['plant_start', '!planted']),
        T(['All planted, and the rain still falling. A good year, if the insects and the drought leave us alone.',
           'Take this. It was buried in the new field.'], ['planted', '!feast'], True,
          {'set': ['feast'], 'shards': 1, 'note': 'Savanna soils were sandy and shallow, and plows were rarely used. Villagers were people of the hoe who waited for the first rains to plant. Land was often cleared communally, with feasts and competitions.'}),
        T(['Our farms are small. Even large ones rarely pass 10 acres. But each family works its own.'])
    ]),
    'rival': NPC('Neighbor', 'c7_rival', [
        T(['Ha! My family clears land faster than anyone in this village. Want to race?'], ['!clear_won']),
        T(['Fine, you won. This year. We will get you at the next clearing feast.'])
    ]),
    'farmer': NPC('Farmer', 'c7_farmer', [
        T(['Rice down in the river valleys, millet and sorghum up here, some wheat, fruit and vegetables.',
           'We feed ourselves, and we feed the caravan trade too. Not bad for sandy soil.'], ['!farm_met'], True,
          {'set': ['farm_met'], 'note': 'Rice in the river valleys, millet, sorghum, some wheat, fruits and vegetables were the basis of village life and also supplied the caravan trade.'}),
        T(['Drought, insects, bad storage. Farming here is hard. We manage with care and crop rotation.'])
    ]),
    'griot': NPC('Griot', 'c7_griot', [
        T(['I am a griot. I keep the history of our people in my head, and I advise kings.',
           'Sit, and hear how Mali began. Sundiata, the Lion Prince, came home from exile to fight Sumaworo, king of the Sosos.',
           'Sumaworo was a sorcerer. He boasted he was like hot ashes around Manden. Any child who crossed him would be burned.',
           'The armies met. Sundiata rode up the hill, and Sumaworo followed. Then came the ravine...',
           'You ride Sundiata\'s mare now. Catch only what fits the call!'], ['!ravine_won'], True, {'mod': 'game:ravine'}),
        T(['Sundiata\'s mare jumped the ravine. Sumaworo\'s horse fell to the bottom.',
           'Fakoli, a king and the founder of many blacksmith families, went back and struck Sumaworo with his axe.',
           'And so, as we sing, laughter returned to Manden. Take this, young listener.'], ['ravine_won', '!epic_won'], True,
          {'set': ['epic_won'], 'shards': 1, 'note': 'Griots, professional oral historians, began the epic of Mali with Sundiata, the Lion Prince. He defeated Sumaworo, king of the Sosos, with the help of his ally Fakoli. Sundiata died about 1260.'}),
        T(['Sundiata became mansa, emperor. They say he divided up the world, setting out who does what in our society.',
           'Our stories are not written down, but the voice remembers. A great prophet does not need to write.'])
    ]),
    'kid1': NPC('Child', 'c7_kid', [T(['Tell the part with the ravine again!'])]),
    'kid2': NPC('Child', 'c7_kid2', [T(['When I grow up I will be a griot. Or a horse.'])]),
    'smith': NPC('Blacksmith', 'c7_smith', [
        T(['My family goes back to Fakoli himself. Blacksmiths are one of the special clans.',
           'Sundiata set it all out. Sixteen clans of free people carry the bow and quiver. Five clans serve religion. Four are specialists, like us smiths and the griots.',
           'Let us see if you were listening.'], ['!clan_done'], True, None,
          Q('vocab', ['You listen like a griot. Take this, I hammered it out of a strange stone.'], {'set': ['clan_done'], 'shards': 1, 'note': 'Sundiata was said to have created the clans of Mali: 16 clans of free people who carried the bow and quiver, 5 clans with religious duties, and 4 clans of specialists such as blacksmiths and griots.'},
            'Wrong. Back to the forge with you. Think, then come back.', 2)),
        T(['Iron for hoes, iron for spears. A village needs both.'])
    ]),
    'hunter': NPC('Hunter', 'c7_hunter', [
        T(['The hoe and the bow. Those are the symbols of us common people of the savanna.', 'The hoe feeds the village. The bow guards it.'])
    ]),
    'mother': NPC('Mother', 'c7_mother', [
        T(['A man with two wives and many sons can work more land. Many families here have more than one wife.', 'More hands, more millet. That is how people see it.'])
    ]),
}


# ==========================================================================
# 3. KILWA, on the Swahili coast, 1417
# ==========================================================================

def kilwa():
    m = Map(40, 26, '_')
    m.border('H')
    m.rect(1, 16, 38, 4, ':')
    m.rect(0, 20, 40, 6, '~')
    m.rect(0, 16, 1, 4, 'H'); m.rect(39, 16, 1, 4, 'H')
    m.rect(19, 20, 2, 4, '=')                           # the pier
    m.deco('c7_coralmosque', 10, 6, half=4, up=3)
    m.deco('c7_palace', 29, 6, half=5, up=3)
    m.deco('c7_coralhouse', 5, 12, half=2, up=1)
    m.deco('c7_coralhouse', 20, 12, half=2, up=1)
    m.deco('c7_mudhut', 35, 13, half=1, up=1)
    m.deco('c7_mudhut', 31, 14, half=1, up=1)
    m.deco('c7_mudhut', 13, 14, half=1, up=1)
    m.deco('c7_junk', 27, 24, half=4, up=2)              # a ship of the Chinese fleet
    m.deco('c7_dhow', 8, 23, half=2, up=1)
    for x, y in ((25, 13), (2, 9), (37, 10), (17, 3)): m.put(x, y, 'Q')
    m.deco('c7_ivory', 34, 17, solid=False)
    m.deco('c7_goldpile', 26, 16, solid=False)
    m.deco('c7_woodpile', 37, 18, solid=False)
    m.who('officer', 18, 18); m.who('sultan', 29, 9); m.who('imam', 10, 9)
    m.who('teacher', 15, 10); m.who('mother', 4, 15); m.who('commoner', 35, 15)
    m.who('dhowman', 8, 19); m.who('guide', 4, 3)
    m.put(2, 2, 'u')
    m.put(37, 2, '*'); m.put(13, 18, '*')
    m.put(24, 3, 'w'); m.put(5, 18, 'w')
    m.decor.extend(KILWA_DRESSING)
    return m


KILWA_PEOPLE = {
    'officer': NPC('Officer of the Chinese Fleet', 'c7_chinese', [
        T(['You there! Our fleet sailed straight from China, by order of the emperor. It is 1417.',
           'We are here to load ivory, gold and rare woods. But the monsoon wind is about to turn, and then we are stuck for months.',
           'Help us load! Grab goods from all three piles on the beach, then run them to the pier. Hurry!'], ['!loaded_ok'], True,
          {'set': ['kilwa_met', 'load_start'], 'mod': 'load'}),
        T(['Every last tusk aboard, and the wind still with us. Take this, from the emperor\'s stores.'], ['loaded_ok', '!loaded'], True,
          {'set': ['loaded'], 'shards': 1, 'note': 'Large state-sponsored Chinese fleets stopped on the East African coast in 1417 and 1431 to load ivory, gold and rare woods. After 1431 China stopped, and Chinese goods came in Arab or Indian ships.'}),
        T(['Home to China. Our captains say this coast is the edge of the world. It feels like the middle of it.'])
    ]),
    'guide': NPC('Kilwa Guide', 'c7_swahili', [
        T(['Welcome to Kilwa! A great traveler called it one of the most beautiful and well constructed towns in the world.',
           'About thirty port towns line this coast. Mogadishu, Mombasa, Malindi, Pate, Zanzibar. Kilwa is the finest.',
           'Mosques, tombs and palaces of cut stone and coral. You will not see that in many places.'], ['!guide_met'], True,
          {'set': ['guide_met'], 'note': 'About 30 Swahili port towns dotted the East African coast, among them Mogadishu, Mombasa, Malindi, Kilwa, Pate and Zanzibar. Their mosques, tombs and palaces were built of cut stone and coral.'}),
        T(['Swahili means coastal. We are the coast people.'])
    ]),
    'sultan': NPC('Sultan of Kilwa', 'c7_sultan', [
        T(['I am the sultan. My family came from Shiraz in Persia, long ago. So we say.',
           'Gold comes to me from the interior. Ships from India can sail this far south and still get home in one monsoon. No farther.',
           'That is why Kilwa is rich. Now, prove you understand it.'], ['!sultan_done'], True, None,
          Q('cause', ['Clever. A sultan rewards cleverness. Take this.'], {'set': ['sultan_done'], 'shards': 1, 'note': 'Kilwa\'s advantage was its access to gold from the interior and its place as the farthest point south from which ships from India could return home in one monsoon season.'},
            'No. The sultan is not amused. Try again.', 2)),
        T(['Silks from Persia, porcelain from China. For the ruling families, only the best.'])
    ]),
    'imam': NPC('Imam', 'c7_imam', [
        T(['Islam is a bond of trust and law between merchants, from here to India and Indonesia.',
           'The mosque at Mogadishu was begun in 1231. Since then every port on this coast has built its own.'], ['!imam_met'], True,
          {'set': ['imam_met'], 'note': 'Islam gave Indian Ocean traders a shared bond of trust and law. The ruling families of the Swahili ports built mosques and palaces. The mosque at Mogadishu was begun in 1231.'}),
        T(['Most of the rulers and merchants are Muslim. Many of the common people keep their old beliefs.'])
    ]),
    'teacher': NPC('Swahili Teacher', 'c7_teacher', [
        T(['Swahili is a Bantu language, full of Arabic words. We write it in Arabic script.',
           'The ruling families speak Arabic too. Here, a lesson. What does this word mean?'], ['!swahili_done'], True, None,
          Q('vocab', ['Very good! You learn fast. A gift for my best student.'], {'set': ['swahili_done'], 'shards': 1, 'note': 'Swahili was a Bantu language with many Arabic words, written in Arabic script. Swahili culture mixed Islamic and African traditions and spread along the East African coast.'},
            'Not quite. Again tomorrow. Well, again now.', 2)),
        T(['A language is like a port town. Words come in from everywhere and stay.'])
    ]),
    'mother': NPC('Swahili Mother', 'c7_swmother', [
        T(['My children trace their family both ways. Property comes down through me, the old African way.',
           'Their father\'s line counts too, the Muslim way. Why choose? We have both.'], ['!lineage_met'], True,
          {'set': ['lineage_met'], 'note': 'Swahili families traced lineage through the mother, who controlled property as in African tradition, and also through the father, as was the Muslim custom.'}),
        T(['Swahili culture is a mixture. Like a good stew.'])
    ]),
    'commoner': NPC('Fisherman', 'c7_fisher', [
        T(['The rich live in stone and coral. We live in mud and thatch houses around them.', 'They pray at the mosque. Most of us keep to the old ways.'])
    ]),
    'dhowman': NPC('Arab Sailor', 'c7_sailor', [
        T(['Our dhows bring silks from Persia and porcelain from China, and take ivory, gold and iron home.',
           'The Chinese came in those giant ships. Impressive. But we sail here every single year.'])
    ]),
}


# ==========================================================================
# 4. GREAT ZIMBABWE, the 1400s
# ==========================================================================

def zimbabwe():
    m = Map(40, 28, '.')
    m.border('K')
    m.rect(4, 22, 32, 1, ','); m.rect(18, 17, 2, 6, ','); m.rect(30, 17, 1, 6, ',')
    # the hill with its boulders
    for x, y in ((3, 2), (4, 2), (6, 1), (7, 3), (9, 2), (11, 1), (12, 3), (14, 2)): m.put(x, y, 'K')
    m.deco('c7_hillwall', 9, 6, half=4, up=1)
    m.deco('c7_enclosure', 24, 14, half=6, up=4)
    m.deco('c7_stonewall', 8, 12, half=2)
    m.deco('c7_stonewall', 36, 8, half=2)
    for x, y in ((6, 19), (12, 25), (33, 21), (35, 17)): m.deco('c7_hut', x, y, half=1, up=1)
    m.deco('c7_stones', 13, 15)
    m.deco('c7_tree', 3, 13); m.deco('c7_tree', 37, 13); m.deco('c7_tree', 16, 8)
    m.who('elder', 6, 24); m.who('mason', 14, 16); m.who('medium', 22, 16)
    m.who('king', 29, 17); m.who('kguard', 27, 18); m.who('sofala', 20, 24); m.who('herder', 28, 25)
    m.put(3, 25, 'q')
    m.put(37, 25, '*'); m.put(19, 3, '*')
    m.put(10, 9, 'w'); m.put(31, 24, 'w')
    for i, (x, y) in enumerate(((2, 5), (37, 4), (8, 15)), 5): m.put(x, y, str(i))
    return m


ZIM_PEOPLE = {
    'elder': NPC('Shona Elder', 'c7_shona', [
        T(['Welcome to Great Zimbabwe, between the Zambezi and the Limpopo rivers. We are the Shona.',
           'Zimbabwe means stone house. There are about two hundred of them in this land. This one is the greatest.',
           'Go and see the mason by the stone pile. He is always short of hands.'], ['!zim_met'], True,
          {'set': ['zim_met'], 'note': 'Great Zimbabwe was the center of a Bantu confederation of Shona-speaking peoples between the Zambezi and Limpopo rivers. About 200 smaller zimbabwe, or stone house, sites have been found.'}),
        T(['Our ancestors began building in stone long ago. Each generation built better.'])
    ]),
    'mason': NPC('Stonemason', 'c7_mason', [
        T(['These walls are 15 feet thick and 30 feet high. And we use no mortar at all. Cut stone, stacked just right.',
           'Your turn. Each stone is a fact. Sort it by what shaped that kingdom.'], ['!wall_won'], True, {'mod': 'game:wall'}),
        T(['A wall with no mortar that stands straight! You have a mason\'s eye. Here, I found this in the quarry.'], ['wall_won', '!wall_done'], True,
          {'set': ['wall_done'], 'shards': 1, 'note': 'Great Zimbabwe had stone walls 15 feet thick and 30 feet high, a large conical tower, and cut-stone buildings made without mortar. Its finest building was done in the 1300s and 1400s.'}),
        T(['In the far future, some visitors will say we could not have built this. They will be wrong.'])
    ]),
    'medium': NPC('Spirit Medium', 'c7_medium', [
        T(['The bird of God, the eagle, links this world and the world of the spirits.',
           'Three carvings of the bird have been carried off around the town. Bring them back to the great enclosure?'], ['!birds_start'], True, {'set': ['birds_start']}),
        T(['Still missing. Look on the hill, by the old walls, and near the eastern ridge.'], ['birds_start', 'birds<3']),
        T(['All three birds watch over us again. The spirits are pleased. And so am I. Take this.'], ['birds>=3', '!birds_done'], True,
          {'set': ['birds_done'], 'shards': 1, 'note': 'Great Zimbabwe had religious importance. Its symbol was the bird of God, an eagle that linked the world and the spirits. The bird is found at the ruins and all through the lands it controlled.'}),
        T(['The tower, the walls, the birds. This place is for kings and for spirits.'])
    ]),
    'king': NPC('The Mwene Mutapa', 'c7_mutapa', [
        T(['I am the Mwene Mutapa. My kingdom rules the interior all the way to the Indian Ocean.',
           'We control the gold fields. Gold goes to the port of Sofala on the coast, and the trade makes us strong.',
           'A king must know the order of things. When did these happen?'], ['!mutapa_done'], True, None,
          Q('timeline', ['A good sense of history. A gift from the king.'], {'set': ['mutapa_done'], 'shards': 1, 'note': 'By the 1400s a centralized state ruled from Great Zimbabwe under a king called the Mwene Mutapa. Its control of the gold fields gave it great advantages in trade through the coastal port of Sofala.'},
            'Wrong. Even my youngest son knows that. Again.', 2)),
        T(['Gold from my mines. Beads and porcelain from across the sea. That is a good trade.'])
    ]),
    'kguard': NPC('Royal Guard', 'c7_zguard', [T(['The king\'s iron weapons are the finest anywhere. Do not test them.'])]),
    'sofala': NPC('Trader from Sofala', 'c7_trader', [
        T(['I come up from Sofala on the coast. Glass beads, porcelain from China. I go back with gold.',
           'Dig anywhere here and you will find my beads. Someday someone will.'])
    ]),
    'herder': NPC('Cattle Herder', 'c7_herder', [
        T(['A man\'s wealth here is counted in cattle. More cattle, more respect.',
           'Some of the old people worry. So many herds, they say, and the soil gets tired.'])
    ]),
}

BIRD_ITEMS = {str(i): {'sprite': 'c7_birdstone', 'name': 'A bird of God', 'if': ['birds_start', f'!bird{i}'],
                       'text': 'A carved stone eagle on a tall pillar. Heavy, but you manage.',
                       'do': {'set': [f'bird{i}'], 'add': {'birds': 1}}} for i in (5, 6, 7)}


# ==========================================================================
# Areas
# ==========================================================================

def area(m, people, **a):
    c7 = dict(a.pop('c7', {}))
    c7['decor'] = m.decor
    c7['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c7['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c7'] = c7
    return a


LOCKED = 'Mansa Musa wants to meet you first. His pavilion is to the east of here.'
AREAS = {
    'timbuktu': area(timbuktu(), TIMBUKTU_PEOPLE,
        name='Timbuktu, 1330s', sub='A city of the Mali Empire', ambient='dust', birds={'sprite': 'pigeon', 'n': 3},
        items=BOOK_ITEMS,
        scrolls=['Timbuktu lay just off the flood plain at the great bend of the Niger River. It was said to have 50,000 people.',
                 'Mali was created by the Malinke peoples in the 1200s, after they broke away from Ghana. Its rulers built mosques and supported preachers, and sermons urged loyalty to the king.'],
        exits={
            'x': {'to': 'village', 'at': 'x', 'if': ['musa_met'], 'locked': LOCKED, 'travel': 'Out through the west gate, onto the savanna.'},
            'u': {'to': 'kilwa', 'at': 'u', 'if': ['musa_met'], 'locked': 'A crack in the air, humming. ' + LOCKED,
                  'travel': 'The tear pulls you east across Africa, and eighty years ahead...\n\nKilwa, on the Swahili coast. 1417.'},
            'q': {'to': 'zimbabwe', 'at': 'q', 'if': ['musa_met'], 'locked': 'A crack in the air, humming. ' + LOCKED,
                  'travel': 'The tear pulls you far to the south and east...\n\nGreat Zimbabwe, the 1400s.'}},
        walkers=[{'sprite': 'c7_camel', 'path': [[40, 16], [20, 16]], 'speed': 16, 'beat': 260},
                 {'sprite': 'c7_camel', 'path': [[8, 19], [34, 19]], 'speed': 14, 'beat': 280},
                 {'sprite': 'c7_porter', 'path': [[3, 12], [40, 12]]},
                 {'sprite': 'c7_townswoman', 'path': [[18, 25], [38, 25], [38, 27]]}],
        c7={'tears': ['u', 'q'], 'ground': TIMBUKTU_GROUND}),
    'village': area(village(), VILLAGE_PEOPLE,
        name='A Malinke village', sub='Life on the savanna', ambient='leaves', birds={'sprite': 'gull', 'n': 2},
        scrolls=['Making a living from the land was the main work of most people in Mali. Life centered on the farming year and the village, not on the court or long-distance trade.',
                 'In the 1200s the Malinke broke away from Ghana. Sundiata created a unified state and became mansa, emperor. His successors pushed Mali almost to the Atlantic coast.'],
        exits={'x': {'to': 'timbuktu', 'at': 'x', 'travel': 'Back along the road, into Timbuktu.'}},
        walkers=[{'sprite': 'c7_villager', 'path': [[21, 11], [35, 11]]}, {'sprite': 'c7_goat', 'path': [[26, 20], [35, 20]], 'speed': 12, 'beat': 220}],
        c7={'race': {'field': list(FIELD), 'n': 24, 'win': 13, 'rivals': 3, 'done': 'clear_won'},
            'plots': {'at': [list(p) for p in PLOTS], 'if': 'plant_start', 'done': 'planted'}}),
    'kilwa': area(kilwa(), KILWA_PEOPLE,
        name='Kilwa, 1417', sub='A port of the Swahili coast', ambient='sand', birds={'sprite': 'gull', 'n': 4},
        scrolls=['From the 1200s to the 1400s Kilwa flourished in international trade. Ivory, gold and iron went out. Silks from Persia and porcelain from China came in.',
                 'The Portuguese arrived around 1500 and raided Kilwa and Mombasa. They built Fort Jesus at Mombasa in 1592 but never controlled the northern Swahili trade.'],
        exits={'u': {'to': 'timbuktu', 'at': 'u', 'travel': 'The tear pulls you back west, and back in time...\n\nTimbuktu, the 1330s.'}},
        walkers=[{'sprite': 'c7_porter2', 'path': [[2, 15], [37, 15]]}, {'sprite': 'c7_swahili2', 'path': [[16, 8], [37, 8]]}],
        c7={'tears': ['u'], 'ground': KILWA_GROUND,
            'load': {'seconds': 45, 'need': 6, 'drop': [19, 21], 'if': 'load_start', 'done': 'loaded_ok',
                     'piles': [{'item': 'ivory', 'at': [34, 17], 'name': 'ivory'}, {'item': 'gold', 'at': [26, 16], 'name': 'gold'},
                               {'item': 'wood', 'at': [37, 18], 'name': 'rare wood'}]}}),
    'zimbabwe': area(zimbabwe(), ZIM_PEOPLE,
        name='Great Zimbabwe, 1400s', sub='The stone houses of the Shona', ambient='leaves', birds={'sprite': 'pigeon', 'n': 2},
        items=BIRD_ITEMS,
        scrolls=['In the 1800s some Europeans claimed Phoenicians or Arabs built Great Zimbabwe. Their prejudice kept them from believing Africans could. Archeologists proved a Bantu kingdom built it.',
                 'Glass beads and porcelain dug up at Great Zimbabwe show its trade with the coast. By the 1500s internal divisions and rebellion split the kingdom apart.'],
        exits={'q': {'to': 'timbuktu', 'at': 'q', 'travel': 'The tear pulls you back north and west...\n\nTimbuktu, the 1330s.'}},
        walkers=[{'sprite': 'c7_cow', 'path': [[17, 24], [33, 24]], 'speed': 10, 'beat': 300},
                 {'sprite': 'c7_cow', 'path': [[35, 26], [22, 26]], 'speed': 9, 'beat': 320},
                 {'sprite': 'c7_cow', 'path': [[24, 23], [34, 23]], 'speed': 11, 'beat': 300}],
        c7={'tears': ['q']}),
}


QUESTS = [
    {'id': 'mali', 'title': "The Mansa's City", 'steps': [
        {'text': "Meet Mansa Musa at his pavilion", 'done': 'musa_met'},
        {'text': 'Help Ishak al-Sahili patch the mosque', 'done': 'clay_done'},
        {'text': 'Find 4 lost books for the Sankore library', 'done': 'books_done'},
        {'text': 'Talk with the traveler Ibn Battuta', 'done': 'battuta_done'}]},
    {'id': 'village', 'title': 'Hoe and Bow', 'start': 'musa_met', 'steps': [
        {'text': 'Take the west gate to a Malinke village', 'done': 'village_met'},
        {'text': 'Clear more land than the neighbors', 'done': 'clear_won'},
        {'text': 'Plant 6 hills at the first rains', 'done': 'feast'},
        {'text': "Hear the griot's tale of Sundiata", 'done': 'epic_won'}]},
    {'id': 'coast', 'title': 'The Monsoon Coast', 'start': 'musa_met', 'steps': [
        {'text': 'Step through the east tear to Kilwa', 'done': 'kilwa_met'},
        {'text': 'Load the fleet before the wind turns', 'done': 'loaded'},
        {'text': 'Take a Swahili lesson', 'done': 'swahili_done'}]},
    {'id': 'stone', 'title': 'The Stone Houses', 'start': 'musa_met', 'steps': [
        {'text': 'Step through the south tear to Zimbabwe', 'done': 'zim_met'},
        {'text': 'Stack a wall with no mortar', 'done': 'wall_done'},
        {'text': 'Find 3 carvings of the bird of God', 'done': 'birds>=3'},
        {'text': 'Return to the spirit medium', 'done': 'birds_done'}]},
    {'id': 'rift', 'title': 'Hot Ashes', 'start': 'epic_won', 'steps': [
        {'text': 'Collect 16 time shards', 'done': 'shards>=16'},
        {'text': "Enter the rift by the griot's tree", 'done': 'never'}]},
]


# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

VOCAB = [
    ('Mansa Musa', 'Ruler of Mali whose 1324 pilgrimage to Mecca made Mali famous'),
    ('Sundiata', 'The "Lion Prince" who created the unified state of Mali'),
    ('Griots', 'Oral historians who kept traditions and advised the kings of Mali'),
    ('Juula', 'Malinke merchants who traded in small partnerships across West Africa'),
    ('Timbuktu', 'Mali trading city on the Niger with a library and a university'),
    ('Sahel', 'Grassland region south of the Sahara desert'),
    ('Sudanic', 'Term for the major African languages from Ethiopia to Senegal'),
    ('Mansa', 'The title of the emperor of Mali'),
    ('Ishak al-Sahili', 'Architect from Muslim Spain who built mosques for Mansa Musa'),
    ('Ibn Battuta', 'Moroccan traveler who visited Mali and the Swahili coast'),
    ('Songhay', 'Empire that followed Mali, with its capital at Gao'),
    ('Sunni Ali', 'Ruthless commander who built the Songhay Empire'),
    ('Askia', 'Military title of the Muslim rulers of Songhay after Sunni Ali'),
    ('Hausa', 'People of northern Nigeria whose city-states mixed Muslim and old ways'),
    ('Sharia', 'Islamic law'),
    ('Umma', 'The community of all Muslim believers'),
    ('Maghrib', 'Arabic name for western North Africa'),
    ('Swahili', 'Bantu language of the East African coast, full of Arabic words'),
    ('Kilwa', 'Swahili port city with stone buildings and access to inland gold'),
    ('Great Zimbabwe', 'Stone capital of a Shona kingdom between the Zambezi and Limpopo'),
    ('Mwene Mutapa', 'Title of the king who ruled from Great Zimbabwe'),
    ('Manikongo', 'Title of the king of Kongo'),
    ('Oba', 'Title of the ruler of the kingdom of Benin'),
    ('Ife', 'Yoruba city-state famous for its metal and terra-cotta heads'),
    ('Lalibela', 'Ethiopian king who had 11 churches carved out of rock'),
    ('Copts', 'Egyptian Christians who kept their faith under Muslim rule'),
]

TIMELINE = [
    ('Gao becomes Songhay capital', 1010),
    ('King Lalibela dies', 1221),
    ('Mosque at Mogadishu begun', 1231),
    ('Sundiata dies', 1260),
    ("Mansa Musa's pilgrimage", 1324),
    ('Chinese fleet at the coast', 1417),
    ('Last Chinese fleet visits', 1431),
    ('Ewuare the Great begins rule', 1440),
    ('Sunni Ali begins rule', 1464),
    ('Benin meets the Portuguese', 1485),
    ('Portuguese reach Massawa', 1542),
    ('Morocco defeats Songhay', 1591),
    ('Portuguese build Fort Jesus', 1592),
]

REGIONS = [
    ('Sundiata', 'Mali Empire'), ('Mansa Musa', 'Mali Empire'), ('Sankore mosque', 'Mali Empire'), ('Juula merchants', 'Mali Empire'),
    ('Griots', 'Mali Empire'), ('Sunni Ali', 'Songhay Empire'), ('Capital at Gao', 'Songhay Empire'), ('Askia rulers', 'Songhay Empire'),
    ('Muhammad the Great', 'Songhay Empire'), ('Kilwa', 'Swahili Coast'), ('Fort Jesus', 'Swahili Coast'), ('Mogadishu mosque', 'Swahili Coast'),
    ('Shiraz ancestry claims', 'Swahili Coast'), ('Mwene Mutapa', 'Great Zimbabwe'), ('Bird of God', 'Great Zimbabwe'),
    ('Walls with no mortar', 'Great Zimbabwe'), ('Shona speakers', 'Great Zimbabwe'), ('Lalibela churches', 'Ethiopia'),
    ('Ge\'ez and Amharic', 'Ethiopia'), ('Manikongo', 'Kongo'), ('Capital Mbanza Kongo', 'Kongo'),
]

CAUSE = [
    ('Camels could not survive in the humid forests', 'The Sahel became the meeting point for desert and forest trade'),
    ('Mansa Musa spent huge amounts of gold in Cairo', 'The price of gold in Cairo fell'),
    ('Mansa Musa brought Ishak al-Sahili home from Mecca', 'A Sudanic style of beaten clay mosques developed'),
    ('Sundiata stationed garrisons across the empire', 'Travel was secure and trade prospered'),
    ('Mali protected merchants and scholars', 'Timbuktu grew into a center of trade and learning'),
    ('Savanna soils were sandy and shallow', 'Villagers farmed with hoes and waited for the first rains'),
    ('Islam taught that all believers were equal', 'Accepting new conquerors and rulers became easier'),
    ('Moroccan soldiers with muskets crossed the Sahara in 1591', 'Songhay was defeated and its empire broke apart'),
    ('Kilwa was the farthest south ships from India could reach', 'Ships could reach Kilwa and return in one monsoon season'),
    ('China ended its voyages after 1431', 'Chinese goods reached Africa in Arab or Indian ships'),
    ('Swahili rulers claimed ancestors from Shiraz', 'Their right to rule and their Islam seemed more legitimate'),
    ('Islam spread a shared law across the Indian Ocean', 'Merchants in distant ports could trust each other'),
    ('Great Zimbabwe controlled the gold fields', 'It gained great advantages in trade with the coast'),
    ('Herders counted wealth in cattle', 'The soil may have been exhausted'),
    ('Europeans in the 1800s held prejudices about Africa', 'They claimed others had built Great Zimbabwe'),
    ('A Muslim state backed by the Ottomans threatened Ethiopia', 'Portuguese help in 1542 saved the Christian kingdom'),
    ('Kongo kingship was hereditary but local chiefships were not', 'The king could control his chiefs'),
    ('Muslim rulers saw Christians as people of a revealed faith', 'The Copts of Egypt were able to keep their religion'),
]


# ==========================================================================
# Cutscenes
# ==========================================================================

A = lambda sprite, x, **k: dict({'sprite': sprite, 'x': x}, **k)
PR = lambda kind, x, **k: dict({'kind': kind, 'x': x}, **k)
B = lambda at, do, **k: dict({'at': at, 'do': do}, **k)
HEROES = [A('hero_knight', 150, hidden=True), A('hero_archer', 210, hidden=True),
          A('hero_mage', 270, hidden=True, flip=True), A('hero_healer', 330, hidden=True, flip=True)]

CUTSCENES = {
    'intro': [
        {
            'anim': 'ch7/hajj',
            'bg': 'desert',
            'time': 'dusk',
            'weather': 'sand',
            'title': '1324',
            'sub': 'The pilgrimage of Mansa Musa',
            'cam': {'from': [140, 100, 1.3], 'to': [340, 100, 1.3], 'dur': 11000},
            'actors': [
                {
                    'sprite': 'c7_camel',
                    'x': 60,
                    'id': 'car',
                    'row': 6,
                    'gap': 34,
                    'back': True,
                    'from': 'left',
                },
                {'sprite': 'c7_musa', 'x': 260, 'id': 'musa'},
            ],
            'lines': [
                {
                    'text': 'More than a hundred camels cross the Sahara and come into Cairo. Mansa Musa, lord of Mali, is making the hajj to Mecca.',
                },
                {
                    'text': 'He gives away so much gold that the price of gold in Cairo falls. The whole Muslim world hears about Mali.',
                    'do': [
                        {'at': 0, 'do': 'sparkle', 'x': 260, 'y': 90},
                        {
                            'at': 600,
                            'do': 'exit',
                            'who': 'car*',
                            'side': 'right',
                            'dur': 3000,
                            'fast': False,
                        },
                    ],
                },
            ],
        },
        {
            'anim': 'ch7/timbuktu',
            'bg': 'savanna',
            'title': 'Timbuktu',
            'sub': 'The 1330s',
            'cut': 'fade',
            'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.1], 'dur': 8000},
            'actors': [
                {'sprite': 'c7_musa', 'x': 240, 'id': 'musa'},
                {'sprite': 'c7_ishak', 'x': 280, 'id': 'ishak', 'flip': True},
                {'sprite': 'c7_guard', 'x': 170, 'id': 'g1'},
                {'sprite': 'c7_librarian', 'x': 330, 'id': 'lib', 'flip': True},
            ],
            'lines': [
                {
                    'text': 'Back home, Mansa Musa brings scholars and an architect to his cities. Timbuktu fills with books, mosques and merchants.',
                },
                {
                    'text': 'But something is tearing at time around Mali. The heroes arrive, right in the middle of the market.',
                    'do': [
                        {'at': 0, 'do': 'emote', 'who': 'musa', 'mark': '?'},
                        {'at': 600, 'do': 'flash', 'color': 13220095},
                    ],
                },
            ],
        },
    ],
    'outro': [
        {
            'anim': 'ch7/sundiata',
            'bg': 'savanna',
            'time': 'dusk',
            'weather': 'ash',
            'title': 'The epic of Sundiata',
            'sub': 'As the griots tell it',
            'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 9000},
            'actors': [
                {'sprite': 'c7_sundiata', 'x': 200, 'id': 'sun'},
                {'sprite': 'c7_fakoli', 'x': 160, 'id': 'fak'},
                {'sprite': 'c7_sumaworo_p', 'x': 320, 'id': 'sum', 'flip': True},
            ],
            'lines': [
                {
                    'text': "Sundiata's mare jumps the ravine. Sumaworo's horse falls. Fakoli strikes the sorcerer king down.",
                    'do': [
                        {'at': 0, 'do': 'fall', 'who': 'sum'},
                        {'at': 300, 'do': 'shake', 'amt': 5, 'dur': 600},
                    ],
                },
                {
                    'text': 'Sundiata becomes mansa of Mali, and laughter returns to Manden.',
                    'do': [{'at': 0, 'do': 'hop', 'who': 'sun'}],
                },
            ],
        },
        {
            'anim': 'ch7/songhay',
            'bg': 'savanna',
            'title': '1464 to 1591',
            'sub': 'After Mali',
            'cut': 'wipe',
            'cam': {'from': [320, 108, 1.2], 'to': [240, 104, 1.0], 'dur': 6000},
            'actors': [
                {'sprite': 'c7_songhay', 'x': 240, 'id': 'sa'},
                {'sprite': 'c7_guard', 'x': 120, 'id': 'r1', 'row': 3, 'gap': 26},
            ],
            'lines': [
                {
                    'text': 'As Mali fades, Songhay rises. Sunni Ali seizes Timbuktu and Djenne. The askia rulers push Songhay even farther.',
                },
                {
                    'text': 'In 1591 a Moroccan army with muskets crosses the Sahara and defeats Songhay. Revolts follow, and the empire breaks apart.',
                    'do': [{'at': 0, 'do': 'exit', 'who': 'r1*', 'side': 'left', 'dur': 2400}],
                },
            ],
        },
        {
            'anim': 'ch7/closed7',
            'bg': 'savanna',
            'time': 'night',
            'weather': 'stars',
            'cam': {'from': [240, 100, 1.1], 'to': [240, 90, 1.25], 'dur': 4000},
            'props': [{'kind': 'rift', 'x': 240, 'id': 'rift', 'y': 82, 'open': True}],
            'actors': [
                {'sprite': 'hero_knight', 'x': 150, 'hidden': False},
                {'sprite': 'hero_archer', 'x': 210, 'hidden': False},
                {'sprite': 'hero_mage', 'x': 270, 'hidden': False, 'flip': True},
                {'sprite': 'hero_healer', 'x': 330, 'hidden': False, 'flip': True},
            ],
            'beats': [
                {'at': 900, 'do': 'hop', 'who': 'hero*'},
                {'at': 1300, 'do': 'rift', 'prop': 'rift', 'close': True},
                {'at': 2400, 'do': 'flash', 'color': 13220095},
            ],
            'lines': [{'text': 'The rift closes. The griots will have a new story to tell.'}],
        },
    ],
}

CHAPTER = {
    'id': 'ch7-african-civilizations',
    'title': 'Chapter 7: African Civilizations and the Spread of Islam',
    'boss': {'name': 'Sumaworo, the Sorcerer King', 'hp': 2200, 'sprite': 'c7_sumaworo',
             'bullets': {'rain': 'c7_ash', 'side': 'c7_spear', 'aimed': 'c7_spear', 'fan': 'c7_ash'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'African Civilizations and the Spread of Islam', 'start': 'timbuktu', 'shardsNeeded': 16, 'zoom': 1.5, 'music': 'africa',
        'gateAt': "the griot's tree in the village", 'module': 'chapters/ch7/mod.js',
        'intro': 'Find 16 time shards to open the rift. Start with Mansa Musa at his pavilion, east of here. Follow the gold arrow. Press J for your journal.',
        'quests': QUESTS, 'areas': AREAS},
}


# ==========================================================================
# Checks
# ==========================================================================

BANNED = re.compile('[;—–]')


def player_text():
    """Every string a player can read."""
    out = []

    def walk(o, key=''):
        if isinstance(o, str):
            if key not in ('sprite', 'to', 'at', 'as', 'if', 'mod', 'id', 'showIf', 'hideIf', 'module', 'start', 'kind', 'done', 'item', 'bg', 'time', 'weather', 'cut', 'do', 'side', 'mark', 'prop', 'map', 'who'):
                out.append(o)
        elif isinstance(o, dict):
            for k, v in o.items():
                if k in ('map', 'decor'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


def check():
    errs = []
    flags_set, flags_used = {'never', 'clay_won', 'ravine_won', 'wall_won', 'clear_won', 'planted', 'loaded_ok', 'carrying'}, set()

    def note_do(do):
        for f in (do or {}).get('set', []): flags_set.add(f)
        for f in (do or {}).get('add', {}): flags_set.add(f)

    def note_if(conds):
        for c in ([conds] if isinstance(conds, str) else conds or []):
            flags_used.add(re.split('>=|<', c.lstrip('!'))[0])

    def line_ok(where, line, limit=165):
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
        for it in a.get('items', {}).values(): note_do(it.get('do')); note_if(it.get('if'))
        for n in a['c7']['people']:
            note_if(n.get('showIf')); note_if(n.get('hideIf'))
            x, y = n['at']
            if rows[y][x] in SOLID: errs.append(f'{aid}: {n["name"]} stands in a wall at {x},{y}')
            for t in n['talk']:
                note_if(t.get('if')); note_do(t.get('do'))
                for line in t['lines']: line_ok(aid, line)
                for part in ('win', 'lose'):
                    r = (t.get('quiz') or {}).get(part) or {}
                    note_do(r.get('do'))
                    for line in r.get('lines', []): line_ok(aid, line)
                note = (t.get('do') or {}).get('note') or ((t.get('quiz') or {}).get('win', {}).get('do') or {}).get('note')
                if note and len(note) > 215: errs.append(f'note too long ({len(note)}): {note[:40]}')
        for s in a.get('scrolls', []): line_ok(aid + ' scroll', s, 215)
    for q in QUESTS:
        note_if(q.get('start'))
        for st in q['steps']:
            note_if(st['done'])
            if len(st['text']) > 48: errs.append(f'quest step too long: {st["text"]}')
    for f in sorted(flags_used - flags_set - {'shards'}): errs.append(f'flag "{f}" is tested but never set')
    for t, d in VOCAB:
        if len(t) > 24 or len(d) > 75: errs.append(f'vocab too long: {t} ({len(d)})')
    for e, y in TIMELINE:
        if len(e) > 34: errs.append(f'timeline event too long: {e}')
    if len({y for _, y in TIMELINE}) != len(TIMELINE): errs.append('timeline years must be distinct')
    for t, r in REGIONS:
        if len(t) > 26 or len(r) > 16: errs.append(f'region too long: {t}')
    for c, e in CAUSE:
        if len(c) > 62 or len(e) > 75: errs.append(f'cause/effect too long: {c} -> {e}')
    for s in player_text():
        if BANNED.search(s): errs.append(f'em dash or semicolon in: {s[:60]}')

    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c7']['people']} for aid, a in AREAS.items()}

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
        for n in a['c7']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c7 = a['c7']
        for p in (c7.get('load') or {}).get('piles', []):
            x, y = p['at']
            if (aid, x, y) not in seen: errs.append(f'{aid}: pile {p["name"]} not walkable')
        if c7.get('load'):
            x, y = c7['load']['drop']
            if (aid, x, y) not in seen: errs.append(f'{aid}: drop point not walkable')
        for x, y in (c7.get('plots') or {}).get('at', []):
            if (aid, x, y) not in seen: errs.append(f'{aid}: plot not walkable at {x},{y}')
        if c7.get('race'):
            fx, fy, fw, fh = c7['race']['field']
            free = sum((aid, x, y) in seen and a['map'][y][x] not in SOLID for y in range(fy, fy + fh) for x in range(fx, fx + fw))
            if free < c7['race']['n'] + 6: errs.append(f'{aid}: field too small for the race')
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
    with open('data/chapters/index.json', encoding='utf-8') as f:
        idx = json.load(f)
    entry = {'id': CHAPTER['id'], 'title': CHAPTER['title'], 'subtitle': 'Mali, the Swahili coast, Great Zimbabwe', 'file': OUT,
             'number': 7, 'years': '1200 - 1600', 'color': '#d9822e'}
    old = next((c for c in idx['chapters'] if c['id'] == CHAPTER['id']), None)
    if old: old.update(entry)    # keep its place in the list
    else: idx['chapters'].append(entry)
    with open('data/chapters/index.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(idx, f, ensure_ascii=False, indent=2)
        f.write('\n')
    quest_shards = sum(1 for a in AREAS.values() for n in a['c7']['people'] for t in n['talk']
                       for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}] if d.get('shards'))
    scrolls = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote {OUT} ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {scrolls} map shards + {quest_shards} earned)')


if __name__ == '__main__':
    main()
