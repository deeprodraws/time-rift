"""Builds data/chapters/ch9-world-in-1450.json.

Every fact and key term follows Chapter 9, "The World in 1450: Changing Balance
of World Power" (Stearns, World Civilizations): the compass opener, 9.1 the
decline of the Middle East, 9.2 the end of the Mongol system and the Ming
treasure fleets, 9.3 the rise of the West (the Black Death, the Italian
Renaissance, the first Atlantic voyages), 9.4 outside the world network
(Polynesia, Hawaii, the Maori). The wording is our own.

    python tools/build_ch9_world.py

This chapter brings its own art and gameplay in src/chapters/ch9/ (world.module).
The "c9" block of each area is read only by that code:
  decor    [sprite, x, y, {if, sprite, dx, dy}?]  big pictures (their footprint is marked X here)
  people   NPC defs placed by the mod (same fields as "npcs", plus "at", "showIf", "hideIf")
  ...      and one block per mechanic, documented in src/chapters/ch9/mod.js.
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
OUT = 'ch9-world-in-1450.json'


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

    def deco(self, sprite, ax, ay, half=0, up=0, solid=True, alt=None, dx=0, dy=0):
        """A painted picture anchored bottom-centre on tile (ax, ay); its footprint blocks walking."""
        if solid: self.rect(ax - half, ay - up, half * 2 + 1, up + 1, 'X')
        d = [sprite, ax, ay]
        opt = {}
        if alt: opt.update({'if': alt[0], 'sprite': alt[1]})
        if dx: opt['dx'] = dx
        if dy: opt['dy'] = dy
        if opt: d.append(opt)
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


def border(m, ch='H'):
    m.rect(0, 0, m.w, 1, ch); m.rect(0, m.h - 1, m.w, 1, ch)
    m.rect(0, 0, 1, m.h, ch); m.rect(m.w - 1, 0, 1, m.h, ch)


# A quest reward that also fills in a piece of the mapmaker's chart in Genoa.
def chart(piece, **more):
    d = {'set': ['chart_' + piece], 'add': {'chart': 1}}
    d.update(more)
    return d


# ==========================================================================
# 1. GENOA, about 1400: the hub. Ships ready for new roles.
# ==========================================================================

def genoa():
    m = Map(46, 30, '_')
    border(m)
    # The city: the mapmaker's workshop, houses, the city hall where taxes are kept.
    m.deco('c9_workshop', 8, 6, half=3, up=2)
    m.deco('c9_chart0', 13, 6, alt=None)
    for x in (18, 23, 40): m.deco('c9_house', x, 5, half=1, up=1)
    m.deco('c9_palazzo', 32, 6, half=3, up=2)
    for x, y in ((1, 1), (44, 1), (27, 2), (14, 2), (36, 1)): m.put(x, y, 'C')
    m.put(15, 9, 'L'); m.put(27, 9, 'L'); m.put(38, 9, 'L')
    m.who('mapmaker', 9, 8); m.who('taxman', 32, 8); m.who('knight', 41, 8)
    m.put(3, 3, '*')

    # The market on the quay: wool and crates, the compass maker's stall.
    for x in range(14, 20): m.put(x, 11, 'N')
    m.put(27, 11, 'N'); m.put(28, 11, 'N')
    m.deco('c9_crates', 21, 12)
    m.deco('c9_bales', 12, 12)
    m.who('woolman', 16, 12); m.who('compassmaker', 28, 12); m.who('venetian', 36, 13)
    m.who('columbus', 25, 10)
    m.put(22, 14, '@')
    m.put(12, 15, 'w'); m.put(34, 16, 'w')
    m.put(45, 13, 'x'); m.put(45, 14, 'x')           # the east road to Florence
    # tears in time along the west wall
    m.put(2, 11, 'u'); m.put(2, 14, '1'); m.put(2, 17, '2')
    m.put(44, 17, '*')

    # The harbor: three piers, the Vivaldi galleys, a trade galley, a caravel.
    m.rect(1, 20, 44, 9, '~')
    m.rect(8, 20, 2, 6, 'v')
    m.rect(22, 20, 2, 8, 'v')
    m.rect(36, 20, 2, 6, 'v')
    m.put(22, 27, 'G')
    m.put(36, 25, 'p'); m.put(37, 25, 'p')           # the caravel for Portugal
    m.deco('c9_galleys', 13, 26, solid=False, alt=('vivaldi_gone', ''))
    m.deco('c9_galley', 29, 25, solid=False)
    m.deco('c9_caravel', 41, 26, solid=False)
    for x in (5, 19, 26, 33): m.deco('c9_bollard', x, 19)
    m.who('vivaldi1', 8, 18); m.who('vivaldi2', 10, 18); m.who('watchman', 6, 17)
    m.who('oarsman', 30, 18); m.who('envoy', 24, 17)
    return m


CITY_NOTE = 'Ambitious Italian city-states like Genoa encouraged new ventures. They wanted tax money and saw promoting commerce as one of their jobs.'

GENOA_PEOPLE = {
    'mapmaker': NPC('Master Mapmaker', 'c9_mapmaker', [
        T(['Visitors! Good. I make maps, and mapmaking has improved steadily this century.',
           'But the world is changing faster than I can draw it. The Mongols are fading and the old overland roads are no longer safe.',
           'Bring me news from five places and I will draw the world as it is in 1450. Start with those tears in the air by the west wall.'],
          ['!map_met'], True, {'set': ['map_met'], 'note': 'With the Mongol empires fading, overland travel became more dangerous. Trade did not shrink, but it turned to the sea, above all the Indian Ocean.'}),
        T(['Five pieces of news: the Chinese fleet, the plague, Florence, Portugal and the far Pacific islands.',
           'The three tears are by the west wall. Florence is up the east road. The caravel for Portugal waits on the east pier.'], ['map_met', 'chart<5']),
        T(['The whole world on one chart! China called its fleets home. Plague emptied towns. Florence reborn. Portugal heading into the Atlantic. Hawaii alone.',
           'In 1400 the balance of world power was shifting toward the West. Take this, and good luck with that rift at the end of the long pier.'],
          ['chart>=5', '!chart_done'], True,
          {'set': ['chart_done'], 'shards': 1, 'note': 'Around 1450 the Arabs were in partial decline and China had pulled back. Western Europe, led by Italy, Spain and Portugal, began reaching out to the world.'}),
        T(['European ships can now make voyages that were impossible just a century ago. My maps will help.']),
    ]),
    'taxman': NPC('City Tax Collector', 'c9_taxman', [
        T(['Genoa sits farther from the eastern trade than Venice does. So we look for new ventures.',
           'The city backs every voyage. New trade means new tax money. Promoting commerce is part of a government\'s job.'],
          ['!tax_met'], True, {'set': ['tax_met'], 'note': CITY_NOTE}),
        T(['Bring back spices and I will bring back the tax forms.']),
    ]),
    'knight': NPC('Knight in Armor', 'c9_knight', [
        T(['A tournament tomorrow! Jousting and court ceremonies, that is the life. Real war is such a bother.',
           'This armor is the finest money can buy. I can barely walk in it, let alone fight.'],
          ['!knight_met'], True, {'set': ['knight_met'], 'note': 'By 1400 Western warrior aristocrats preferred court rituals and jousting tournaments, and wore armor so heavy that real fighting was difficult.'}),
        T(['Could you help me up the steps? No? Fair enough.']),
    ]),
    'woolman': NPC('Wool Merchant', 'c9_merchant', [
        T(['Europe wants cinnamon, nutmeg, silk, sugar, perfume and jewels from Asia. And what do we send back? Wool, tin, copper, honey and salt.',
           'Crude goods. They never pay for what comes in, so we make up the rest in gold. Now Europe is running out of gold.',
           'Help me sort today\'s crates? LEFT for goods coming in from Asia, RIGHT for goods going out from Europe.'],
          ['!sort_won'], True, {'mod': 'game:sort'}),
        T(['Neatly sorted. And look how small the outgoing pile is. That is the gold famine, right there on the dock.',
           'Take this. It rolled out of a crate of nutmeg.'], ['sort_won', '!sort_done'], True,
          {'set': ['sort_done'], 'shards': 1, 'note': 'Europe imported spices, silks, sugar, perfumes and jewels from Asia but sold only wool, tin, copper, honey and salt. The gap was paid in gold, and by 1400 a gold famine threatened Europe.'}),
        T(['If we could reach the spice lands ourselves, without going through the Middle East... every sailor in this port dreams of it.']),
    ]),
    'compassmaker': NPC('Compass Maker', 'c9_compassmaker', [
        T(['A compass is simple. An iron needle and a magnet. Yet with it a sailor knows north in the dark, in a storm or in fog.',
           'The Chinese made it first, from lodestone. They used it for feng shui, then at sea by 1100. Their voyages taught it to Arab merchants.',
           'Europeans first used one in 1187. We Italians added the compass card. Now, a test. Which came first?'],
          ['!compass_done'], True, None,
          Q('timeline', ['A sailor\'s sense of order. Take this, it points somewhere.'],
            {'set': ['compass_done'], 'shards': 1, 'note': 'The Chinese invented the compass and used it at sea by 1100. Arab merchants had it by the 1100s, Europeans by 1187, and Italians added the compass card.'},
            'Wrong way. Even a needle knows better. Try again.', 2)),
        T(['Malaysians and Europeans have made it easier to read and steadier at sea. It reached Scandinavia by 1300.']),
    ]),
    'venetian': NPC('Venetian Trader', 'c9_venetian', [
        T(['In 1291 the Muslims took Acre, the last crusader city in the east. No Western ports are left there. Egyptian traders stand between us and Asia.',
           'So Venice conquered towns along the eastern Adriatic coast. And you Genoese? You keep looking west.'],
          ['!venice_met'], True, {'set': ['venice_met'], 'note': 'After Muslims took Acre in 1291, Egyptian traders became middlemen in the Asian trade. Venice responded with conquests along the eastern Adriatic coast.'}),
        T(['You rarely see Arab coins in Europe minted after 1100. European merchants are taking over more of the Mediterranean every year.']),
    ]),
    'columbus': NPC('Christopher Columbus', 'c9_columbus', [
        T(['Christopher Columbus, of Genoa. That rift keeps dropping me in the wrong decade. No matter.',
           'A seafarer should chase glory, the way poets do. Look at this world map. See how close India looks? You only have to get around Africa.',
           'With a compass and the sun and stars, a sailor can go anywhere.'],
          ['!col_met'], True, {'set': ['col_met'], 'note': 'Columbus is supposed to have had a copy of a world map from about 1489 that made India look reachable. The compass, the sun and the stars would guide his voyages.'}),
        T(['Glory, my friend. Some find it in poems. I will find it at sea.']),
    ]),
    'vivaldi1': NPC('The Elder Vivaldi', 'c9_vivaldi', [
        T(['Is it still 1291? This harbor looks odd. No matter. We are the Vivaldi brothers of Genoa.',
           'Today we take two galleys through the Straits of Gibraltar and sail west for the Indies, where the spices grow. Nobody has tried it.',
           'Wish us luck, stranger. Here, a keepsake.'],
          ['!vivaldi_gone'], True,
          {'set': ['vivaldi_gone'], 'shards': 1, 'fx': True, 'note': 'In 1291 the Vivaldi brothers of Genoa sailed two galleys through the Straits of Gibraltar to find a western route to the Indies. They were never heard from again.'}),
    ], hideIf='vivaldi_gone'),
    'vivaldi2': NPC('The Younger Vivaldi', 'c9_vivaldi2', [
        T(['My brother does the talking. I do the rowing. Galleys need a lot of rowing.']),
    ], hideIf='vivaldi_gone'),
    'watchman': NPC('Harbor Watchman', 'c9_watchman', [
        T(['The Vivaldi galleys went west past Gibraltar. Nobody has heard from them since.',
           'They led the way into the southern Atlantic. Funny thing is, nobody is quite sure which Indies they meant.']),
    ], showIf='vivaldi_gone'),
    'oarsman': NPC('Galley Oarsman', 'c9_oarsman', [
        T(['Our galleys are rowed with oars and sit shallow in the water. Fine for the Mediterranean.',
           'Out on the open Atlantic? We would be swamped. That needs an oceangoing sailing ship.']),
    ]),
    'envoy': NPC('Envoy from Constantinople', 'c9_envoy', [
        T(['Westerners gape at my city. The great bureaucracy, the rich treasury. Constantinople still awes them.',
           'But the Ottoman Turks grow stronger every year. I fear for us.']),
    ]),
}


# ==========================================================================
# 2. THE EAST AFRICAN COAST: Zheng He's treasure fleet, 1405-1433
# ==========================================================================

def fleet():
    m = Map(44, 28, 'd')
    m.rect(0, 0, 44, 7, '~')
    m.rect(4, 7, 36, 2, 'v')                         # the long dock
    m.rect(0, 9, 44, 4, ':')                         # beach
    for y in range(9, 28): m.put(0, y, 'T'); m.put(43, y, 'T')
    m.rect(0, 27, 44, 1, 'T')
    m.put(0, 7, 'T'); m.put(1, 7, 'T'); m.put(2, 7, 'T'); m.put(3, 7, 'T')
    m.put(40, 7, 'T'); m.put(41, 7, 'T'); m.put(42, 7, 'T'); m.put(43, 7, 'T'); m.rect(0, 8, 4, 1, ':'); m.rect(40, 8, 3, 1, ':'); m.put(43, 8, 'T'); m.put(0, 8, 'T')
    # the treasure ship and two smaller junks, gone once the fleet is called home
    m.deco('c9_treasure', 22, 6, solid=False, alt=('halted', ''))
    m.deco('c9_junk', 8, 5, solid=False, alt=('halted', ''))
    m.deco('c9_junk', 36, 5, solid=False, alt=('halted', ''))
    # the pen on the beach where the animals wait to be loaded
    m.rect(30, 9, 7, 1, 'W'); m.rect(30, 12, 7, 1, 'W'); m.rect(30, 9, 1, 4, 'W'); m.rect(36, 9, 1, 4, 'W')
    m.put(33, 12, ':')
    m.deco('c9_crates', 27, 11)
    m.who('zhenghe', 20, 10); m.who('messenger', 22, 10)
    m.who('trader', 12, 10); m.who('navigator', 25, 8); m.who('gardener', 16, 8)
    m.who('soldier', 38, 10); m.who('official', 6, 10)
    m.put(10, 11, 'e')
    # the coast's own people and the savanna
    m.deco('c9_hut', 8, 17, half=1, up=1)
    m.deco('c9_hut', 13, 21, half=1, up=1)
    for x, y in ((24, 16), (31, 21), (20, 24), (37, 16), (5, 24)): m.deco('c9_acacia', x, y)
    m.who('ruler', 10, 18)
    m.put(2, 15, 'u')
    m.put(40, 24, '*'); m.put(3, 20, '*')
    m.put(28, 18, 'w')
    return m


FLEET_PEOPLE = {
    'zhenghe': NPC('Admiral Zheng He', 'c9_zhenghe', [
        T(['I am Zheng He, admiral of the Ming. I command the emperor\'s treasure fleets.',
           'I am a Muslim from western China, and a eunuch of the court. That makes me well suited to deal with the Muslims of Southeast Asia.',
           'The local ruler has sent animals for the emperor\'s zoo. Get them into the pen on the beach before they run off!'],
          ['!zheng_met'], True, {'set': ['zheng_met'], 'note': 'Zheng He, a Muslim from western China and a court eunuch, commanded the Ming trading expeditions from 1405 to 1433 under the emperor Yunglo.'}),
        T(['One giraffe, two ostriches, two zebras. Walk behind them to drive them into the pen. The ostriches are fast.'], ['zheng_met', '!animals_done']),
        T(['Splendid. At court they will call the giraffe a unicorn, the beast of our old fables.', 'Here, from the emperor\'s gifts.'],
          ['animals_done', '!fleet_done'], True,
          {'set': ['fleet_done'], 'shards': 1, 'note': 'From Africa, Zheng He\'s fleets brought ostriches, zebras and giraffes for the Ming emperor\'s zoo. The giraffes became the unicorns of Chinese fable.'}),
        T(['Next the Persian Gulf, then the Red Sea. Unless the emperor calls us home.', 'Something shimmers down the beach. Did you see it?']),
    ], hideIf='halted'),
    'messenger': NPC('Court Messenger', 'c9_messenger', [
        T(['It is 1433. By order of the emperor, the voyages are over. The fleet sails home and stays home.',
           'Do you know why? Answer me, and you can carry the news back with you.'],
          ['!halt_heard'], True, None,
          Q('cause', ['Exactly so. Here, the last gift the fleet will ever give.'],
            dict(chart('fleet'), set=['chart_fleet', 'halt_heard'], shards=1,
                 note='In 1433 the Ming halted the voyages. Wars with the Mongols, a bigger northern wall and a lavish new capital at Beijing cost too much, and a young emperor wanted new policies.'),
            'No, that is not why. Think again.')),
        T(['The bureaucrats opposed the voyages all along. China needs few foreign goods, they say, except some from Southeast Asia.',
           'Chinese merchants will keep trading there. But the great fleets will not come back.']),
    ], showIf='halted'),
    'trader': NPC('Ming Trader', 'c9_trader', [
        T(['Chinaware and copper coins, in exchange for your local goods! The finest porcelain in the world.',
           'The first fleet left in 1405 for India. 62 ships, 28,000 men. Now we reach the Middle East and Africa.'],
          ['!trader_met'], True, {'set': ['trader_met'], 'note': 'The first Ming fleet sailed in 1405 to India with 62 ships and 28,000 men. Later voyages reached the Middle East and East Africa, trading chinaware and copper coins.'}),
        T(['Porcelain! Copper! Do not touch unless you are buying.']),
    ]),
    'navigator': NPC('Ming Navigator', 'c9_navigator', [
        T(['Out of sight of land? Not us. We usually hug the coast. But I have an improved compass and excellent maps.',
           'Nine great treasure ships, the most advanced in the world. Here is a sailor\'s question for you.'],
          ['!nav_done'], True, None,
          Q('cause', ['A true navigator. Take this, it fell from the crow\'s nest.'],
            {'set': ['nav_done'], 'shards': 1, 'note': 'Nine great treasure ships, the most sophisticated in the world, explored the Indian Ocean, Persian Gulf and Red Sea, seeking trade and tribute.'},
            'Off course! Try again.')),
        T(['The Persian Gulf, the Red Sea, the whole Indian Ocean. Trade everywhere, and tribute too.']),
    ]),
    'gardener': NPC('Ship\'s Gardener', 'c9_gardener', [
        T(['Yes, I am a gardener. On a ship! The treasure ships are so huge they carry gardens along with all the supplies and trade goods.',
           'The sailors complain about the food anyway.']),
    ]),
    'soldier': NPC('Ming Soldier', 'c9_soldier', [
        T(['Gifts in one hand, well-armed troops in the other. That is how the admiral sails.',
           'Most rulers along this ocean take one look at us and pay tribute to the emperor.']),
    ]),
    'official': NPC('Confucian Official', 'c9_official', [
        T(['Write about the admiral in the chronicles? I will not. Hardly a word.',
           'Trade fleets! Eunuchs in command! Scholar-officials should run the empire, not sailors and merchants.'],
          ['!off_met'], True, {'set': ['off_met'], 'note': 'Confucian bureaucrats resented Zheng He and refused to write much about him in their chronicles. They opposed the trade voyages out of rivalry.'}),
        T(['Mark my words. These voyages will not last.']),
    ]),
    'ruler': NPC('Local Ruler', 'c9_ruler', [
        T(['The Chinese bring gifts. Chinaware, copper coins. They also bring soldiers. Many, many soldiers.',
           'So yes, I send tribute to their emperor. And animals for his zoo. A wise ruler knows when to be generous.']),
    ]),
}


# ==========================================================================
# 3. A TOWN IN 1348: the Black Death
# ==========================================================================

BEDS = ((5, 5), (9, 5), (13, 5), (5, 9), (9, 9))

def plague():
    m = Map(40, 28, '_')
    border(m, 'E')
    # The Hotel-Dieu, a hospital run by sisters: a walled ward with five beds and a hearth.
    m.rect(2, 2, 18, 1, 'E'); m.rect(2, 12, 18, 1, 'E'); m.rect(2, 2, 1, 11, 'E'); m.rect(19, 2, 1, 11, 'E')
    m.rect(3, 3, 16, 9, 'v')
    m.put(10, 12, 'v'); m.put(11, 12, 'v')
    for i, (x, y) in enumerate(BEDS): m.deco('c9_bed', x, y, alt=('got_bed%d' % i, 'c9_bed_fed'))
    m.deco('c9_hearth', 16, 4, half=1, up=0)
    m.deco('c9_pot', 16, 8)
    m.deco('c9_hoteldieu', 10, 2, solid=False)
    m.who('sister', 13, 9); m.who('cook', 16, 10)
    # The church, shut: its timid priests have gone.
    m.deco('c9_church', 30, 7, half=3, up=3)
    m.who('friar', 27, 9)
    for x, y in ((24, 2), (36, 2), (22, 11)): m.put(x, y, 'T')
    # The market, where everything costs twice as much.
    for x in range(24, 30): m.put(x, 15, 'N')
    m.who('seller', 26, 16)
    m.who('venette', 20, 15)
    m.deco('c9_desk', 21, 14)
    # The school with hardly anyone left to teach.
    m.deco('c9_school', 8, 18, half=2, up=1)
    m.who('schoolmaster', 8, 20)
    m.who('doctor', 15, 20)
    m.deco('c9_cart', 32, 21, half=1, up=0)
    m.put(35, 22, 'h'); m.who('peasant', 34, 21)
    m.put(36, 25, 'u'); m.who('alwardi', 34, 25)
    m.put(37, 2, '*'); m.put(2, 25, '*')
    m.put(24, 23, 'w')
    return m


PLAGUE_PEOPLE = {
    'sister': NPC('Sister of the Hotel-Dieu', 'c9_sister', [
        T(['The sick fill every bed in the Hotel-Dieu. We sisters nurse them. We are not afraid to die.',
           'Will you help? Carry broth from the pot by the hearth to each of the five beds.'],
          ['!sister_met'], True, {'set': ['sister_met']}),
        T(['Five beds. The broth is in the pot by the hearth.'], ['sister_met', 'fed<5']),
        T(['Every bed fed. So many of us sisters have died doing this, and others always take their place.',
           'Take the news to your mapmaker. This plague came out of Asia along the trade routes, through the Middle East, and now it is here.'],
          ['fed>=5', '!plague_done'], True,
          dict(chart('plague'), shards=1, set=['chart_plague', 'plague_done'],
               note='Jean de Venette praised the sisters of the Hotel-Dieu, who nursed the sick with no thought of honor and without fear of death. Many of them died of it.')),
        T(['Rest when you can. We cannot.']),
    ]),
    'cook': NPC('Sister at the Hearth', 'c9_sister2', [
        T(['Every bed has had its broth. Go and tell the sister by the beds.'], ['fed>=5']),
        T(['Here, a tray of broth bowls. Carefully now. Feed every bed that has not had one.'], ['sister_met', '!carrying'], True, {'mod': 'carry:broth'}),
        T(['You already have the bowls. Take them to the beds.'], ['carrying']),
        T(['The broth is for the sick. Talk to the sister by the beds if you want to help.']),
    ]),
    'venette': NPC('Jean de Venette', 'c9_venette', [
        T(['I am Jean de Venette, a monk. I write a chronicle of these terrible years.',
           'A Muslim scholar named Ibn al-Wardi came through that crack in the air. He writes of the same plague. Can you tell our words apart?',
           'Press LEFT for his words, RIGHT for mine.'],
          ['!wrote_won'], True, {'mod': 'game:wrote'}),
        T(['Well read. He puts his trust in God and calls the plague a martyrdom for believers. I see a world grown greedier. Same plague, different eyes.',
           'Take this for your trouble.'], ['wrote_won', '!wrote_done'], True,
          {'set': ['wrote_done'], 'shards': 1, 'note': 'Ibn al-Wardi, a Muslim scholar who died of plague in 1349, saw it as God\'s will and a martyrdom. Jean de Venette, a monk, wrote of fear, greed and rising prices.'}),
        T(['There is no famine this year, yet everything costs twice as much. Men are greedier than before. The world has not changed for the better.']),
    ]),
    'alwardi': NPC('Ibn al-Wardi', 'c9_alwardi', [
        T(['I am Ibn al-Wardi, a Muslim scholar. This plague began in the land of darkness. China was not spared, nor could the strongest fortress stop it.',
           'It struck India. It destroyed people in Cairo, Gaza, Acre and Jerusalem. I put my trust in God alone.']),
    ]),
    'friar': NPC('Daring Friar', 'c9_friar', [
        T(['The timid priests have run off and left their churches. So we who are more daring do the work instead.',
           'A healthy man who visits the sick rarely escapes. I go anyway.'],
          ['!friar_met'], True, {'set': ['friar_met'], 'note': 'Venette wrote that in many towns timid priests withdrew, leaving their duties to more daring members of the religious orders.'}),
        T(['Pray for us. Then wash your hands, if you like. It cannot hurt.']),
    ]),
    'seller': NPC('Market Seller', 'c9_seller', [
        T(['Twice the price! Everything costs twice as much. Pots, food, cloth, hired hands.',
           'Strange, is it not? There is plenty of everything. No famine this year. It just costs double.']),
    ]),
    'schoolmaster': NPC('Schoolmaster', 'c9_schoolmaster', [
        T(['Who will teach the children their grammar now? Hardly anyone is left who knows how, or wants to.',
           'Sit down. Three questions. A school without pupils is a sad thing.'],
          ['!school_done'], True, None,
          Q('vocab', ['Top of the class! Not that there is much of a class. Take this.'],
            {'set': ['school_done'], 'shards': 1, 'note': 'Venette wrote that after the plague few people in the towns and castles knew how, or were willing, to teach children the rudiments of grammar.'},
            'Wrong. Back to your slate and try again.', 3)),
        T(['Come back tomorrow. Bring friends. Please.']),
    ]),
    'doctor': NPC('Town Doctor', 'c9_doctor', [
        T(['The doctors call this sickness an epidemic. Some say it comes from infected air and water.',
           'I say it passes from the sick to the well. Keep your distance if you can.']),
    ]),
    'peasant': NPC('Angry Peasant', 'c9_peasant', [
        T(['So many dead, and still the lords squeeze us for their dues. Wages, prices, everything is upside down.',
           'We are striking! Peasants are rising up all over!'],
          ['!peasant_met'], True, {'set': ['peasant_met'], 'note': 'The Black Death killed 30 million Europeans, one-third of the population, between 1348 and 1375. The economic chaos led to bitter strikes and peasant uprisings.'}),
        T(['Down with the dues!']),
    ]),
}


# ==========================================================================
# 4. FLORENCE, early 1400s: the Renaissance
# ==========================================================================

def florence():
    m = Map(40, 26, '_')
    border(m, 'E')
    m.put(0, 12, 'x'); m.put(0, 13, 'x')             # the road back to Genoa
    # The cathedral, waiting for its dome.
    m.deco('c9_duomo', 20, 8, half=4, up=4, alt=('dome_done', 'c9_duomo2'))
    m.who('bru', 26, 8); m.deco('c9_crane', 14, 8, alt=('dome_done', ''))
    m.who('mason', 13, 10)
    # Palaces and public buildings, the bank, the studio.
    m.deco('c9_bank', 33, 6, half=2, up=2)
    m.who('banker', 33, 8)
    m.deco('c9_studio', 7, 17, half=3, up=2)
    m.deco('c9_easel', 12, 18)
    m.who('giotto', 10, 19); m.who('cimabue', 6, 19)
    m.deco('c9_palace', 30, 16, half=3, up=2)
    m.who('painter', 25, 18)
    m.deco('c9_statue', 19, 15)
    m.who('petrarch', 21, 16)
    m.deco('c9_dante', 34, 21)
    m.who('traveler', 4, 12)
    for x, y in ((2, 2), (37, 2), (2, 23), (37, 23), (16, 22), (26, 22)): m.put(x, y, 'C')
    m.put(36, 10, '*'); m.put(15, 23, '*')
    m.put(28, 12, 'w')
    m.put(4, 4, 'F')
    return m


FLORENCE_PEOPLE = {
    'bru': NPC('Filippo Brunelleschi', 'c9_bru', [
        T(['Filippo Brunelleschi, architect. The nave of this cathedral was finished last century. The dome? Nobody could work out how to build it.',
           'Until me. No wooden scaffolding at all. Eight big ribs, eight pairs of thinner ribs, tied together by nine sets of horizontal ties.',
           'The ribs hold the workers up as the dome rises. Help me set them? Each rib goes up when you match a name to what they did.'],
          ['!dome_won'], True, {'set': ['bru_met'], 'mod': 'game:dome'}),
        T(['Eight ribs, all in place! Florence will have its dome.',
           'There is more to this city than stone, though. Visit young Giotto\'s studio by the west houses.'], ['dome_won', '!dome_done'], True,
          {'set': ['dome_done'], 'fx': True, 'note': 'Brunelleschi built the dome of Florence Cathedral without wooden scaffolding, using eight large ribs and eight pairs of thinner ribs held by nine sets of horizontal ties.'}),
        T(['Have you seen Giotto\'s painting yet? The studio by the west houses.'], ['dome_done', '!fly_done']),
        T(['A dome, a painted fly, and new ideas everywhere. Tell your mapmaker that Florence is reborn.',
           'Rebirth. That is what they will call this age. The styles of Greece and Rome, alive again.'], ['dome_done', 'fly_done', '!flor_done'], True,
          dict(chart('florence'), set=['chart_florence', 'flor_done'], shards=1,
               note='The Renaissance began in Florence in the 1300s and 1400s. It revived the styles of ancient Greece and Rome and celebrated human achievement.')),
        T(['Architecture is turning away from the Gothic, toward the classical styles of Greece and Rome.']),
    ]),
    'giotto': NPC('Young Giotto', 'c9_giotto', [
        T(['Shh! My master Cimabue is about to come back. I painted a fly on the nose of his portrait. Can you spot it?',
           'Find the one card that does not fit, the way you would spot a painted fly.'], ['!fly_won'], True, {'mod': 'game:fly'}),
        T(['You found it! So did Cimabue. He tried to swat it three times before he noticed.',
           'Painting should look like nature, like real people. No more stiff old pictures. Here, keep this.'], ['fly_won', '!fly_done'], True,
          {'set': ['fly_done'], 'shards': 1, 'note': 'As an apprentice, Giotto painted a fly on one of Cimabue\'s portraits so real that Cimabue tried to swat it. Giotto led painting away from medieval stiffness.'}),
        T(['Nature and people. That is what I want to paint.']),
    ]),
    'cimabue': NPC('Cimabue', 'c9_cimabue', [
        T(['A fly! On my painting! Get off, you... oh. It is painted. Giotto!'], ['!fly_done']),
        T(['That apprentice will be the greatest painter in Florence. Do not tell him I said so.']),
    ]),
    'petrarch': NPC('Francesco Petrarch', 'c9_petrarch', [
        T(['I am Petrarch, a writer. I am proud of my city and proud of my age.',
           'What a person can achieve on their own is glorious. Let us see what you have achieved. Some questions.'],
          ['!pet_done'], True, None,
          Q('vocab', ['Splendid. A personal achievement worth celebrating. Here.'],
            {'set': ['pet_done'], 'shards': 1, 'note': 'Petrarch, a leading fourteenth-century writer, took pride in his city and his age and explored the glories of personal achievement with new confidence.'},
            'Not quite. Even great writers revise. Try again.', 3)),
        T(['Write well, live well, and behave as a proper city gentleman should.']),
    ]),
    'banker': NPC('Florentine Banker', 'c9_banker', [
        T(['Why did this new spirit start in Italy? Our cities are rich. By the 1300s Italy led the West in banking and trade.',
           'And Italy has more contact with the old Roman tradition than the rest of Europe.']),
    ]),
    'painter': NPC('Florentine Painter', 'c9_painter', [
        T(['Painters now show cityscapes, nature and portraits of the rich and powerful. Even religious paintings look real.',
           'We are starting to use perspective, and new colors and materials too. Things in front look near, things behind look far.']),
    ]),
    'mason': NPC('Stonemason', 'c9_mason', [
        T(['Pointed Gothic arches are going out of style. Everyone wants columns and round arches like the Greeks and Romans.',
           'And the statues! So real you expect them to step down and walk away.']),
    ]),
    'traveler': NPC('Traveler from the North', 'c9_traveler', [
        T(['Back home, nobody has heard of any of this. These new ideas have hardly left Italy.',
           'Even here it is for the rich and learned. Poets and painters, not common people. And hardly anyone studies science.']),
    ]),
}


# ==========================================================================
# 5. THE COAST OF PORTUGAL, 1430s: Henry the Navigator
# ==========================================================================

def portugal():
    m = Map(42, 26, '.')
    m.rect(0, 0, 9, 26, '~')                         # the Atlantic
    m.rect(9, 0, 2, 26, ':')
    m.rect(0, 0, 42, 1, 'M'); m.rect(0, 25, 42, 1, 'M'); m.rect(41, 0, 1, 26, 'M')
    m.rect(0, 0, 9, 1, '~'); m.rect(0, 25, 9, 1, '~')
    m.rect(5, 12, 6, 2, 'v')                         # the quay
    m.deco('c9_caravel', 5, 17, solid=False)
    m.put(5, 12, 'p'); m.put(5, 13, 'p')
    m.deco('c9_tower', 28, 6, half=3, up=3)          # Henry's school of navigation
    m.who('henry', 28, 8); m.who('clerk', 32, 9)
    m.deco('c9_shipyard', 17, 21, half=3, up=2)
    m.deco('c9_hull', 23, 22, half=1, up=0)
    m.who('shipwright', 20, 23)
    m.who('navigator', 13, 10); m.deco('c9_astrolabe', 15, 9)
    m.who('captain', 13, 16); m.who('sailor', 13, 19)
    m.who('castilian', 36, 16)
    m.who('colonist', 22, 13)
    m.deco('c9_sugar', 25, 13, alt=('!azores', ''), solid=False)
    for x, y in ((34, 3), (38, 7), (37, 22), (30, 22), (39, 13)): m.put(x, y, 'C')
    m.put(38, 3, '*'); m.put(38, 20, '*')
    m.put(30, 14, 'w')
    return m


PORTUGAL_PEOPLE = {
    'henry': NPC('Prince Henry', 'c9_henry', [
        T(['Prince Henry of Portugal. Some call me Henry the Navigator, though I mostly study astronomy and the science of the sea.',
           'Out there is the open Atlantic. Our old ships cannot face it. Ask my shipwright about that, and my navigator about the stars.'],
          ['!henry_met'], True, {'set': ['henry_met']}),
        T(['A new ship, a new way to steer, and the Azores are ours. This is only the beginning.',
           'Tell your mapmaker that Portugal is heading out into the Atlantic, and around Africa one day, toward India.'],
          ['ship_done', 'azores', '!port_done'], True,
          dict(chart('portugal'), set=['chart_portugal', 'port_done'], shards=1,
               note='Prince Henry the Navigator studied astronomy and nautical science and sponsored about a third of Portugal\'s voyages of exploration before he died in 1460.')),
        T(['A ship that can sail the ocean, and a way to find our place by the stars. Talk to my shipwright and my navigator.'], ['henry_met', '!port_done']),
        T(['Curiosity, faith and profit. All three send our ships south.']),
    ]),
    'clerk': NPC('Henry\'s Clerk', 'c9_clerk', [
        T(['The prince pays for about a third of all our voyages. Why? Ask three people, get three answers.',
           'He is curious about the world. He wants to spread the name of Christ to new lands. And there is money to be made.'],
          ['!clerk_met'], True, {'set': ['clerk_met'], 'note': 'Henry the Navigator\'s motives mixed scientific curiosity, a desire to spread Christianity to new lands, and financial interest.'}),
        T(['Curiosity, faith and money. The prince is a busy man.']),
    ]),
    'shipwright': NPC('Shipwright', 'c9_shipwright', [
        T(['Mediterranean galleys sit shallow and run on oars. Out on the Atlantic, they would be swamped.',
           'So we are building a new oceangoing ship that runs on sails. Let us see if you understand why. Answer me this.'],
          ['!ship_done'], True, None,
          Q('cause', ['You think like a shipwright. Take this. It was stuck in the keel.'],
            {'set': ['ship_done'], 'shards': 1, 'note': 'Until 1430 Europeans lacked the ships and instruments for wider Atlantic voyages. They replaced oar-driven galleys with oceangoing sailing vessels.'},
            'That would sink us. Try again.')),
        T(['Sails, not oars. Deep hulls, not shallow ones. The ocean will not beat us.']),
    ]),
    'navigator': NPC('Ship\'s Navigator', 'c9_navnav', [
        T(['A compass tells us north. This astrolabe tells us how far north, our latitude, by reckoning from the stars.',
           'We learned of both through Arab merchants and the Chinese. Take the helm with me tonight. Steer to the Azores!',
           'First, the story of how we got here. Put each chain of events in order.'],
          ['!sail_won'], True, {'mod': 'game:sail'}),
        T(['The Azores! Land ho! By 1439 Portugal holds these islands and gives land to colonists.'], ['sail_won', '!azores'], True,
          {'set': ['azores'], 'fx': True, 'mod': 'shift', 'note': 'Portugal took control of the Azores by 1439 and granted land to colonists. Spaniards and Portuguese also colonized the Madeiras and Canaries.'}),
        T(['Compass for direction. Astrolabe for latitude. And good maps. That is all a sailor needs.']),
    ]),
    'captain': NPC('Barcelona Captain', 'c9_captain', [
        T(['My ship comes from Barcelona, in northeastern Spain. Not long after 1351 we sailed down the African coast as far as Sierra Leone.',
           'Before 1430, though, nobody dared go much farther. Not without better ships and instruments.']),
    ]),
    'sailor': NPC('Genoese Sailor', 'c9_genoese', [
        T(['Genoese sailors rediscovered the Canary Islands. People there live by hunting and gathering.',
           'We visited the Madeiras too, and most likely reached the Azores by 1351. The Portuguese followed where we went.']),
    ]),
    'castilian': NPC('Castilian Envoy', 'c9_castilian', [
        T(['Castile and Aragon are great kingdoms now. A royal marriage will unite them one day.',
           'Our rulers believe they have a mission to spread the Christian faith. They keep strong armies of foot soldiers and noble cavalry.']),
    ]),
    'colonist': NPC('Island Colonist', 'c9_colonist', [
        T(['The prince granted me land on the islands. I will grow sugar, to sell in Europe. Sugar once had to come all the way from Asia.',
           'Big estates, cash crops. Later cotton and tobacco too.'],
          ['!colonist_met'], True, {'set': ['colonist_met'], 'note': 'Colonists set up large estates on the Atlantic islands to grow sugar, then cotton and tobacco, using enslaved workers from Northwestern Africa brought mainly in Portuguese ships.'}),
        T(['The islands are a test. What works here, people will try in bigger places.']),
    ], showIf='azores'),
}


# ==========================================================================
# 6. HAWAII, about 1300: outside the world network
# ==========================================================================

GIFTS = (('fish', (16, 16)), ('crops', (20, 18)), ('game', (24, 16)))

def hawaii():
    m = Map(42, 30, ',')
    m.rect(0, 0, 42, 30, ',')
    m.rect(0, 0, 42, 6, 'M')                          # the volcanic mountains
    m.rect(0, 6, 42, 4, 'a')                          # highland hunting grounds
    m.rect(0, 24, 42, 6, '~'); m.rect(0, 22, 42, 2, ':')   # sea and beach
    for y in range(6, 22): m.put(0, y, 'M'); m.put(41, y, 'M')
    for x, y in ((4, 7), (9, 8), (15, 7), (28, 8), (34, 7), (38, 9)): m.put(x, y, 'T')
    # mid-mountain gardens
    m.rect(4, 12, 7, 4, 'f'); m.rect(30, 12, 8, 4, 'f')
    # the chief's house and its offerings place
    m.deco('c9_hale', 20, 13, half=3, up=2)
    m.who('chief', 20, 15)
    for item, (x, y) in GIFTS: m.deco('c9_mat', x, y, alt=('got_' + item, 'c9_mat_' + item))
    # the lands reserved for priests and nobles, fenced off
    m.rect(30, 17, 9, 1, 'W'); m.rect(30, 17, 1, 6, 'W'); m.rect(38, 17, 1, 6, 'W'); m.rect(30, 22, 9, 1, 'W')
    m.put(34, 17, ',')
    m.deco('c9_heiau', 34, 20, half=2, up=1)
    m.who('priest', 31, 19); m.who('guard', 35, 16)
    m.who('fisher', 10, 22); m.who('farmer', 7, 16); m.who('hunter', 20, 9)
    m.who('weaver', 27, 19); m.who('warrior', 14, 19); m.who('keeper', 27, 14); m.who('voyager', 30, 23)
    m.deco('c9_canoe', 25, 25, solid=False)
    m.deco('c9_nets', 5, 21)
    m.put(2, 18, 'u'); m.who('maori', 4, 18)
    for x, y in ((12, 11), (27, 11), (16, 20)): m.put(x, y, 'Q')
    m.put(39, 11, '*'); m.put(36, 22, '*')
    m.put(18, 22, 'w')
    return m


HAWAII_PEOPLE = {
    'chief': NPC('Hawaiian Chief', 'c9_chief', [
        T(['Strangers! You did not come by canoe. Interesting.',
           'My people use all of this island. Fish from the coast, vegetables from the slopes, game from the highlands.',
           'Bring me one gift from each, and I will know you understand how we live.'],
          ['!chief_met'], True, {'set': ['chief_met']}),
        T(['Fish from the coast, crops from the slopes, game from the highlands. Lay each on its mat by my house.'], ['chief_met', 'land<3']),
        T(['Coast, slopes and highlands. One island feeds us all, year after year.',
           'Tell your mapmaker that we are here, far from everyone, and we do very well. You may enter the priests\' lands now.'],
          ['land>=3', '!chief_ok'], True,
          dict(chart('hawaii'), set=['chart_hawaii', 'chief_ok'], shards=1,
               note='Hawaiians combined coastal fisheries, mid-mountain vegetable crops and highland hunting in a land use system that lasted for centuries.')),
        T(['Our kingdoms fight one another often. But no one fights about my gardens.']),
    ]),
    'fisher': NPC('Fisher', 'c9_fisher', [
        T(['The chief wants fish? Take this one. Fresh from the coast.'], ['chief_met', '!got_fish', '!hold_fish'], True, {'mod': 'carry:fish'}),
        T(['Our fishing villages run all along the coast. The sea gives us plenty.']),
    ]),
    'farmer': NPC('Farmer', 'c9_farmer', [
        T(['Vegetables for the chief? Here. Grown on the slopes, halfway up the mountain.'], ['chief_met', '!got_crops', '!hold_crops'], True, {'mod': 'carry:crops'}),
        T(['Coast below, gardens in the middle, hunting above. Every part of the mountain has a job.']),
    ]),
    'hunter': NPC('Highland Hunter', 'c9_hunter', [
        T(['The chief wants game? Up here in the highlands we hunt. Take this.'], ['chief_met', '!got_game', '!hold_game'], True, {'mod': 'carry:game'}),
        T(['The highlands are cold and quiet. Good hunting, though.']),
    ]),
    'guard': NPC('Noble\'s Guard', 'c9_hguard', [
        T(['These lands are kept for the priests and nobles. Commoners may not enter.'], ['!chief_ok']),
        T(['The chief has spoken for you. Go in.']),
    ]),
    'priest': NPC('Priest', 'c9_priest', [
        T(['Priests and nobles stand at the top. Commoners are almost a separate people, barred from many things.',
           'You have the chief\'s favor. Here, a gift from the sacred lands.'], ['!priest_done'], True,
          {'set': ['priest_done'], 'shards': 1, 'note': 'Hawaiian society was a caste system with priests and nobles at the top. They reserved many lands for themselves and barred commoners from certain activities.'}),
        T(['The gods favor this island. Mostly.']),
    ]),
    'keeper': NPC('Keeper of Genealogies', 'c9_keeper', [
        T(['We have no writing. So we remember. I chant the families of our chiefs, all the way back to the first war canoes.',
           'Paddle with me. Catch what fits the region I call, and let the rest pass.'], ['!chant_won'], True, {'mod': 'game:chant'}),
        T(['You remember well. Our stories give everyone the same past and the same values. Take this.'], ['chant_won', '!chant_done'], True,
          {'set': ['chant_done'], 'shards': 1, 'note': 'Without writing, Hawaiians kept legends and oral histories tracing chiefly families back to the original war canoes. These stories gave them shared values.'}),
        T(['Every chief, every canoe. Back to the very beginning.']),
    ]),
    'weaver': NPC('Net Weaver', 'c9_weaver', [
        T(['Grass makes everything. Cloth, cords, and these fishing nets.',
           'We use no metal at all on this island. We never needed it.']),
    ]),
    'warrior': NPC('Warrior', 'c9_warrior', [
        T(['The island is split into kingdoms, and the kingdoms are always at war.',
           'Our ancestors came here in great war canoes. They brought pigs too. The pigs did not ask permission.']),
    ]),
    'voyager': NPC('Old Voyager', 'c9_voyager', [
        T(['Our people came from the islands to the south, Tahiti and the Society Islands, long ago. Before the seventh century.',
           'Canoes still cross now and then. But fewer every year. One day, I think, they will stop coming.'],
          ['!voy_met'], True, {'set': ['voy_met'], 'note': 'Hawaii kept contact with the Society Islands until about 1300 or 1400. From then until European explorers came in 1778, it was cut off even from Polynesia.'}),
        T(['The sea is wide. It is easy to be forgotten out here.']),
    ]),
    'maori': NPC('Maori Carver', 'c9_maori', [
        T(['Greetings. I fell through this crack from the two big islands far to the southwest. Today they are called New Zealand.',
           'Our ancestors sailed there by canoe, perhaps in the eighth century. It is colder and harsher than these islands.',
           'So we carve. Our art is the finest in all Polynesia, if I say so myself.'],
          ['!maori_met'], True, {'set': ['maori_met'], 'note': 'The Maori settled New Zealand perhaps as early as the eighth century. They adapted to a colder land and made the most elaborate art in Polynesia.'}),
        T(['Our war leaders and priests hold great power. One day there will be 200,000 of us.']),
    ]),
}


# ==========================================================================
# Areas
# ==========================================================================

def area(m, people, **a):
    c9 = dict(a.pop('c9', {}))
    c9['decor'] = m.decor
    c9['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c9['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c9'] = c9
    return a


LOCKED = 'The mapmaker wants a word before you go. His workshop is just north of here.'
BACK = 'The tear in time pulls you back to Genoa, around 1400.'
AREAS = {
    'genoa': area(genoa(), GENOA_PEOPLE,
        name='Genoa, about 1400', sub='A port city looking west', birds={'sprite': 'gull', 'n': 5},
        scrolls=[
            'Genoa was less well placed than Venice for the eastern Mediterranean trade. By the 1400s its ships were ready for new roles.',
            'Around 1400 the Mongol system fell apart, Arab power slowly declined and China pulled back. For the first time, Western Europe began to reach out to the world.'],
        exits={
            'u': {'to': 'fleet', 'at': 'u', 'if': ['map_met'], 'locked': LOCKED,
                  'travel': 'The tear pulls you east, across oceans...\n\nThe east African coast. A Chinese fleet is in harbor.'},
            '1': {'to': 'plague', 'at': 'u', 'if': ['map_met'], 'locked': LOCKED,
                  'travel': 'The tear pulls you north and back fifty years...\n\nA French town, 1348. The plague has come.'},
            '2': {'to': 'hawaii', 'at': 'u', 'if': ['map_met'], 'locked': LOCKED,
                  'travel': 'The tear pulls you halfway around the world, far from every trade route...\n\nHawaii, about 1300.'},
            'x': {'to': 'florence', 'at': 'x', 'if': ['map_met'], 'locked': LOCKED,
                  'travel': 'Up the east road, over the hills...\n\nFlorence.'},
            'p': {'to': 'portugal', 'at': 'p', 'if': ['map_met'], 'locked': LOCKED, 'step': [0, -1],
                  'travel': 'The caravel sails west, past the Straits of Gibraltar...\n\nThe coast of Portugal, the 1430s.'}},
        c9={'tears': ['u', '1', '2'], 'chart': True}),
    'fleet': area(fleet(), FLEET_PEOPLE,
        name='The east African coast', sub='The Ming treasure fleet, 1405 - 1433', ambient='dust', birds={'sprite': 'gull', 'n': 3},
        tint=[0x5a3a10, 0.08],
        scrolls=['Chinese shipping at its height had 2,700 coastal vessels, 400 armed naval ships and at least as many long-distance ships.',
                 'Under the early Ming, Korea, Vietnam and Tibet paid tribute again, reviving much of the East Asian system of the Tang dynasty.'],
        items={'e': {'sprite': 'c9_ripple', 'if': ['fleet_done', '!halted'], 'name': 'A ripple in time',
                     'text': 'Time lurches forward. Voyage after voyage... and then an order arrives from the emperor. It is 1433.',
                     'do': {'set': ['halted'], 'fx': True, 'mod': 'shift'}}},
        exits={'u': {'to': 'genoa', 'at': 'u', 'travel': BACK}},
        c9={'tears': ['u'],
            'herd': {'kinds': [['c9_giraffe', 1, 0.55], ['c9_ostrich', 2, 1.3], ['c9_zebra', 2, 0.95]],
                     'roam': [4, 14, 40, 25], 'pen': [31, 10, 35, 11], 'gate': [33, 12], 'if': 'zheng_met', 'done': 'animals_done'},
            'shift': {'flag': 'halted', 'name': 'The east African coast, 1433', 'sub': 'The fleet is called home', 'tint': [0x203050, 0.12]}}),
    'plague': area(plague(), PLAGUE_PEOPLE,
        name='A French town, 1348', sub='The Black Death', ambient='smoke', tint=[0x30383a, 0.18], clouds=False,
        scrolls=['Some blamed infected air and water. Venette wrote that Jews were falsely charged with poisoning wells and were massacred in Germany and elsewhere.',
                 'From about 1300, Europe\'s population outgrew its food supply. Repeated famines weakened people, and that left Europe more open to the plague.'],
        exits={'u': {'to': 'genoa', 'at': '1', 'travel': BACK}},
        c9={'tears': ['u'], 'carry': {'broth': 'Carrying a bowl of broth'},
            'stations': [{'id': 'bed%d' % i, 'item': 'broth', 'at': [x, y], 'name': 'bed'} for i, (x, y) in enumerate(BEDS)], 'count': 'fed'}),
    'florence': area(florence(), FLORENCE_PEOPLE,
        name='Florence, early 1400s', sub='The Renaissance begins', ambient='petals', birds={'sprite': 'pigeon', 'n': 4},
        scrolls=['A painting of 1465 by Domenico di Michelino shows the writer Dante holding his Divine Comedy, with hell on one side and the classical buildings of Florence on the other.',
                 'Renaissance artists and writers wanted personal fame and glory. The doings of human beings deserved attention for their own sake.'],
        exits={'x': {'to': 'genoa', 'at': 'x', 'travel': 'Back down the road to the sea...\n\nGenoa.'}}),
    'portugal': area(portugal(), PORTUGAL_PEOPLE,
        name='The coast of Portugal, 1430s', sub='Prince Henry\'s sailors', ambient='leaves', birds={'sprite': 'gull', 'n': 4},
        scrolls=['To work the sugar estates on the Atlantic islands, colonists brought in enslaved people from Northwestern Africa, mostly in Portuguese ships. It was a new, commercial kind of slavery.',
                 'In 1498 the Portuguese explorer Vasco da Gama became the first European to reach India by sea.'],
        exits={'p': {'to': 'genoa', 'at': 'p', 'step': [1, 0], 'travel': 'The caravel turns east, back through the Straits...\n\nGenoa.'}},
        c9={'shift': {'flag': 'azores', 'name': 'The coast of Portugal, 1439', 'sub': 'The Azores are Portuguese', 'tint': [0x103050, 0.06]}}),
    'hawaii': area(hawaii(), HAWAII_PEOPLE,
        name='Hawaii, about 1300', sub='Outside the world network', ambient='fireflies', birds={'sprite': 'gull', 'n': 3},
        scrolls=['Polynesians spread out from islands such as Tahiti, Samoa and Fiji. The first of them reached Hawaii before the seventh century, in great war canoes.',
                 'The pigs the settlers brought did real damage to Hawaii\'s native plants and animals.'],
        exits={'u': {'to': 'genoa', 'at': '2', 'travel': BACK}},
        c9={'tears': ['u'], 'carry': {'fish': 'Carrying a fish', 'crops': 'Carrying vegetables', 'game': 'Carrying highland game'},
            'stations': [{'id': item, 'item': item, 'at': [x, y], 'name': 'mat'} for item, (x, y) in GIFTS], 'count': 'land',
            'checks': [{'at': [34, 17], 'unless': 'chief_ok', 'back': [34, 15], 'who': 'Noble\'s Guard',
                        'line': 'These lands are for priests and nobles only. Back you go.'}]}),
}


QUESTS = [
    {'id': 'chart', 'title': 'The World in 1450', 'steps': [
        {'text': 'Meet the mapmaker in his workshop', 'done': 'map_met'},
        {'text': 'Bring news from 5 places (tears, road, pier)', 'done': 'chart>=5'},
        {'text': 'Return to the mapmaker', 'done': 'chart_done'}]},
    {'id': 'genoa', 'title': 'The Port of Genoa', 'start': 'map_met', 'steps': [
        {'text': 'Sort crates for the wool merchant', 'done': 'sort_done'},
        {'text': 'Pass the compass maker\'s test', 'done': 'compass_done'},
        {'text': 'See off the Vivaldi brothers', 'done': 'vivaldi_gone'}]},
    {'id': 'fleet', 'title': 'The Treasure Fleet', 'start': 'map_met', 'steps': [
        {'text': 'Meet Zheng He (first tear)', 'done': 'zheng_met'},
        {'text': 'Pen the giraffe, ostriches and zebras', 'done': 'animals_done'},
        {'text': 'Return to Zheng He', 'done': 'fleet_done'},
        {'text': 'Follow the ripple in time', 'done': 'halted'},
        {'text': 'Hear the court messenger', 'done': 'halt_heard'}]},
    {'id': 'plague', 'title': 'The Black Death', 'start': 'map_met', 'steps': [
        {'text': 'Meet the sister (second tear)', 'done': 'sister_met'},
        {'text': 'Bring broth to 5 beds', 'done': 'fed>=5'},
        {'text': 'Return to the sister', 'done': 'plague_done'},
        {'text': 'Help Jean de Venette', 'done': 'wrote_done'}]},
    {'id': 'florence', 'title': 'Rebirth', 'start': 'map_met', 'steps': [
        {'text': 'Raise the dome with Brunelleschi', 'done': 'dome_done'},
        {'text': 'Find the fly in Giotto\'s studio', 'done': 'fly_done'},
        {'text': 'Return to Brunelleschi', 'done': 'flor_done'}]},
    {'id': 'portugal', 'title': 'Into the Atlantic', 'start': 'map_met', 'steps': [
        {'text': 'Meet Prince Henry (east pier)', 'done': 'henry_met'},
        {'text': 'Pass the shipwright\'s test', 'done': 'ship_done'},
        {'text': 'Sail to the Azores by the stars', 'done': 'azores'},
        {'text': 'Return to Prince Henry', 'done': 'port_done'}]},
    {'id': 'hawaii', 'title': 'Alone in the Pacific', 'start': 'map_met', 'steps': [
        {'text': 'Meet the chief (third tear)', 'done': 'chief_met'},
        {'text': 'Bring gifts from coast, slopes, highlands', 'done': 'land>=3'},
        {'text': 'Return to the chief', 'done': 'chief_ok'},
        {'text': 'Chant with the keeper of genealogies', 'done': 'chant_done'}]},
    {'id': 'rift', 'title': 'The Balance Shifts', 'start': 'map_met', 'steps': [
        {'text': 'Collect 22 time shards', 'done': 'shards>=22'},
        {'text': 'Enter the rift at the end of the long pier', 'done': 'never'}]},
]


# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

VOCAB = [
    ('Compass', 'Chinese invention, a magnetized needle that shows direction at sea'),
    ('Lodestone', 'Naturally magnetized iron used to make early compass needles'),
    ('Compass card', 'Italian addition that set the needle over a set of indicators'),
    ('Astrolabe', 'Instrument for finding latitude at sea by reckoning from the stars'),
    ('Sufi movement', 'Islamic mystics whose new piety shaped Middle Eastern culture'),
    ('Al-Ghazali', 'Muslim thinker who wrote The Destruction of the Philosophers'),
    ('Ottoman Turks', 'Muslim power that took Constantinople in 1453'),
    ('Ming dynasty', 'Chinese dynasty, meaning "brilliant," that ruled from 1368 to 1644'),
    ('Zhu Yuanzhang', 'Rebel from a peasant family who founded the Ming dynasty'),
    ('Zheng He', 'Muslim eunuch admiral who led the Ming fleets from 1405 to 1433'),
    ('Yunglo', 'Third Ming emperor, who sent out the treasure fleets'),
    ('Treasure ships', 'Huge Ming ships that sailed the Indian Ocean for trade and tribute'),
    ('Tribute', 'Payments sent to the Chinese emperor by rulers who accepted his power'),
    ('Black Death', 'Bubonic plague that killed a third of Europeans from 1348 to 1375'),
    ('Hundred Years\' War', 'War between Britain and France that brought in paid soldiers'),
    ('Gold famine', 'Shortage of gold in Europe caused by paying for Asian luxuries'),
    ('Acre', 'Last crusader stronghold, taken by Muslims in 1291'),
    ('Renaissance', 'Rebirth of Greek and Roman styles that began in Florence'),
    ('Petrarch', 'Italian writer who took pride in his age and in personal achievement'),
    ('Brunelleschi', 'Architect who built the dome of Florence Cathedral'),
    ('Giotto', 'Florentine painter who turned art toward nature and real people'),
    ('Perspective', 'Painting technique for showing depth, used from the later 1300s'),
    ('Vivaldi brothers', 'Genoese who sailed west for the Indies in 1291 and vanished'),
    ('Henry the Navigator', 'Portuguese prince who sponsored about a third of the voyages'),
    ('Vasco da Gama', 'Portuguese explorer, first European to reach India by sea, 1498'),
    ('Ferdinand and Isabella', 'Rulers whose 1469 marriage united Castile and Aragon'),
    ('Polynesians', 'Pacific islanders who spread out from Tahiti, Samoa and Fiji'),
    ('Maori', 'Polynesians of New Zealand who made the most elaborate Polynesian art'),
    ('Caste system', 'Hawaiian social order with priests and nobles at the top'),
]

TIMELINE = [
    ('Europeans first use the compass', 1187),
    ('The Vivaldis sail west', 1291),
    ('Black Death reaches Europe', 1348),
    ('Genoese reach the Azores', 1351),
    ('Zhu Yuanzhang founds the Ming', 1368),
    ('First Ming fleet sails to India', 1405),
    ('The Ming halt the voyages', 1433),
    ('Portugal controls the Azores', 1439),
    ('Ottomans take Constantinople', 1453),
    ('Henry the Navigator dies', 1460),
    ('Castile and Aragon unite', 1469),
    ('Da Gama reaches India by sea', 1498),
    ('Europeans reach Hawaii', 1778),
]

REGIONS = [
    ('Sufi piety', 'Middle East'), ('Al-Ghazali', 'Middle East'), ('Peasants become serfs', 'Middle East'),
    ('Ottoman Turks', 'Middle East'), ('Few coins after 1100', 'Middle East'),
    ('Zheng He', 'Ming China'), ('Treasure ships', 'Ming China'), ('Giraffes as unicorns', 'Ming China'),
    ('New capital at Beijing', 'Ming China'), ('Confucian bureaucrats', 'Ming China'),
    ('Brunelleschi\'s dome', 'Italy'), ('Petrarch', 'Italy'), ('Giotto\'s painted fly', 'Italy'),
    ('Venetian conquests', 'Italy'), ('Genoese shipping', 'Italy'),
    ('Henry the Navigator', 'Iberia'), ('Castile and Aragon', 'Iberia'), ('Barcelona ships', 'Iberia'),
    ('Azores colonists', 'Iberia'),
    ('Caste system', 'Polynesia'), ('Genealogy chants', 'Polynesia'), ('Great war canoes', 'Polynesia'),
    ('Maori carving', 'Polynesia'), ('Fishing nets of grass', 'Polynesia'),
]

CAUSE = [
    ('The Mongol empires fell apart', 'Overland travel across Asia became more dangerous'),
    ('Overland routes became unsafe', 'Trade turned to the sea, above all the Indian Ocean'),
    ('Landlords seized power over Middle Eastern peasants', 'Peasants became serfs and farm output suffered'),
    ('Confucian bureaucrats resented Zheng He', 'They opposed the voyages and barely wrote about him'),
    ('Mongol wars, a new wall and Beijing cost a fortune', 'The Ming emperor halted the voyages in 1433'),
    ('Zheng He\'s fleets carried well-armed troops', 'Many local rulers paid tribute to the Chinese emperor'),
    ('Europe\'s population outgrew its food supply', 'Recurrent famine weakened resistance to disease'),
    ('Plague followed the trade routes from Asia', 'It spread into India, the Middle East and Europe'),
    ('The plague killed a third of Europe', 'Bitter strikes and peasant uprisings broke out'),
    ('Europe bought spices and silks from Asia', 'Gold drained away, threatening a gold famine'),
    ('Muslims took Acre in 1291', 'Egyptian traders became middlemen in the Asian trade'),
    ('Europe wanted to bypass the Middle East', 'Europeans began exploring other routes to Asia'),
    ('Italy had more contact with Roman tradition', 'The Renaissance began in Italy'),
    ('Brunelleschi used ribs tied with horizontal ties', 'The dome rose without wooden scaffolding'),
    ('City-states wanted tax money', 'Italian governments encouraged new ventures'),
    ('Galleys were shallow and run by oars', 'Europeans needed an oceangoing sailing ship'),
    ('Arab merchants and Chinese shared the astrolabe', 'European sailors could find their latitude at sea'),
    ('Colonists wanted cash crops for Europe', 'Sugar estates spread on the Atlantic islands'),
    ('Settlers brought pigs to Hawaii', 'Native plants and animals suffered'),
    ('Contact with the Society Islands ended about 1400', 'Hawaii was cut off until Europeans came in 1778'),
    ('Hawaiians had no written language', 'Oral genealogies kept their shared history'),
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
            'anim': 'ch9/compass',
            'bg': 'seanight',
            'weather': 'stars',
            'title': 'About 1100',
            'sub': 'A needle and a magnet',
            'props': [{'kind': 'junk', 'x': 240, 'id': 'junk'}],
            'lines': [
                {
                    'text': 'Chinese sailors steer by a magnetized needle. The compass lets a ship keep its course in the dark, in storms, in fog.',
                },
                {'text': 'Arab merchants learn it on the Indian Ocean. By 1187 Europeans have it too.'},
            ],
        },
        {
            'anim': 'ch9/steppe',
            'bg': 'steppe',
            'time': 'dusk',
            'weather': 'sand',
            'title': 'The 1300s',
            'sub': 'The end of the Mongol roads',
            'cut': 'wipe',
            'actors': [{'sprite': 'c9_rider', 'x': 360, 'id': 'r', 'flip': True}],
            'lines': [
                {
                    'text': 'The great Mongol empires fall apart. The overland roads across Asia are no longer safe.',
                    'do': [{'at': 0, 'do': 'exit', 'who': 'r', 'side': 'left', 'dur': 3000}],
                },
                {
                    'text': 'The Arab world slowly declines. China builds great fleets. Western Europe, hit by plague, looks for a way out to the world.',
                },
            ],
        },
        {
            'anim': 'ch9/genoa',
            'bg': 'harbor',
            'title': 'Genoa',
            'sub': 'About 1400',
            'cut': 'fade',
            'actors': [{'sprite': 'c9_mapmaker', 'x': 240, 'id': 'mm'}],
            'lines': [
                {'text': 'In the port of Genoa, a mapmaker is trying to draw the world as it really is.'},
                {
                    'text': 'Then time tears open around his workshop. The heroes arrive, and he has a job for them.',
                    'do': [
                        {'at': 0, 'do': 'emote', 'who': 'mm', 'mark': '!'},
                        {'at': 600, 'do': 'flash', 'color': 13220095},
                    ],
                },
            ],
        },
    ],
    'outro': [
        {
            'anim': 'ch9/walls',
            'bg': 'walls',
            'time': 'smoke',
            'weather': 'ash',
            'title': '1453',
            'sub': 'Constantinople',
            'props': [{'kind': 'cannon', 'x': 140}, {'kind': 'dome', 'x': 330}],
            'lines': [
                {
                    'text': 'The Ottoman Turks take Constantinople. They control the Black Sea and press into the Balkans.',
                    'do': [{'at': 0, 'do': 'boom'}, {'at': 200, 'do': 'shake', 'amt': 0.01, 'dur': 900}],
                },
            ],
        },
        {
            'anim': 'ch9/gama',
            'bg': 'ocean',
            'title': '1498',
            'sub': 'Around Africa',
            'cut': 'wipe',
            'props': [{'kind': 'ship', 'x': 200, 'id': 'car'}],
            'lines': [
                {
                    'text': 'Vasco da Gama of Portugal sails around Africa and becomes the first European to reach India by sea.',
                },
                {
                    'text': 'China has gone home. The Arabs have slipped. The balance of world power is shifting toward the West.',
                },
            ],
        },
        {
            'anim': 'ch9/home',
            'bg': 'harbor',
            'time': 'night',
            'weather': 'stars',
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
            'lines': [
                {
                    'text': "The rift closes. The mapmaker's chart is finished. The world will never look the same.",
                },
            ],
        },
    ],
}

CHAPTER = {
    'id': 'ch9-world-in-1450',
    'title': 'Chapter 9: The World in 1450',
    'boss': {'name': 'The Great Pestilence', 'hp': 2300, 'sprite': 'c9_pestilence',
             'bullets': {'rain': 'c9_puff', 'side': 'c9_rat', 'aimed': 'c9_puff', 'fan': 'c9_puff'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'The World in 1450', 'start': 'genoa', 'shardsNeeded': 22, 'zoom': 1.5, 'music': 'europe',
        'gateAt': 'the end of the long pier in Genoa', 'module': 'chapters/ch9/mod.js',
        'intro': 'Find 22 time shards to open the rift. Start with the mapmaker in his workshop, just north of you. Press J for your journal.',
        'quests': QUESTS, 'areas': AREAS},
}


# ==========================================================================
# Checks
# ==========================================================================

BANNED = re.compile('[;—–]')
GAMES = ('sort', 'dome', 'fly', 'sail', 'chant', 'wrote')


def player_text():
    """Every string a player can read."""
    out = []

    def walk(o, key=''):
        if isinstance(o, str):
            if key not in ('sprite', 'to', 'at', 'as', 'if', 'mod', 'id', 'showIf', 'hideIf', 'module', 'start', 'kind', 'done', 'item',
                           'bg', 'time', 'weather', 'cut', 'do', 'side', 'mark', 'prop', 'map', 'flag', 'unless', 'count', 'who_'):
                out.append(o)
        elif isinstance(o, dict):
            for k, v in o.items():
                if k in ('map', 'decor', 'herd', 'tears'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


def check():
    errs = []
    flags_set, flags_used = {'never', 'carrying', 'hold_fish', 'hold_crops', 'hold_game'} | {g + '_won' for g in GAMES}, set()
    for a in AREAS.values():
        c9 = a['c9']
        for st in c9.get('stations', []): flags_set.add('got_' + st['id'])
        if c9.get('count'): flags_set.add(c9['count'])
        if c9.get('herd'): flags_set.add(c9['herd']['done'])

    def note_do(do):
        for f in (do or {}).get('set', []): flags_set.add(f)
        for f in (do or {}).get('add', {}): flags_set.add(f)
        mod = (do or {}).get('mod') or ''
        if mod.startswith('game:') and mod[5:] not in GAMES: errs.append(f'unknown minigame {mod}')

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
        note_do(a.get('enter'))
        for e in a.get('exits', {}).values():
            note_if(e.get('if'))
            if e['to'] not in AREAS or not any(e['at'] in r for r in AREAS[e['to']]['map']): errs.append(f'{aid}: exit leads nowhere')
        for it in a.get('items', {}).values(): note_do(it.get('do')); note_if(it.get('if'))
        for d in a['c9']['decor']:
            if len(d) > 3 and 'if' in d[3]: note_if(d[3]['if'])
        for ch in a['c9'].get('checks', []): note_if(ch['unless'])
        if a['c9'].get('herd'): note_if(a['c9']['herd']['if'])
        if a['c9'].get('shift'): note_if(a['c9']['shift']['flag'])
        for n in a['c9']['people']:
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
    if len({y for _, y in TIMELINE}) != len(TIMELINE): errs.append('timeline years must differ')
    for t, r in REGIONS:
        if len(t) > 26 or len(r) > 16: errs.append(f'region too long: {t}')
    for c, e in CAUSE:
        if len(c) > 62 or len(e) > 75: errs.append(f'cause/effect too long: {c} -> {e}')
    for s in player_text():
        if BANNED.search(s): errs.append(f'em dash or semicolon in: {s[:60]}')

    # Can you walk to everything? (Locked exits count as open. Decor footprints are X.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c9']['people']} for aid, a in AREAS.items()}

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
    near = lambda aid, x, y: any((aid, x + dx, y + dy) in seen for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)))
    for aid, a in AREAS.items():
        for y, r in enumerate(a['map']):
            for x, ch in enumerate(r):
                if (ch in '*wG' or ch in a.get('items', {}) or ch in a.get('exits', {})) and (aid, x, y) not in seen:
                    errs.append(f'{aid}: cannot reach "{ch}" at {x},{y}')
        for n in a['c9']['people']:
            if not near(aid, *n['at']): errs.append(f'{aid}: cannot reach {n["name"]} at {n["at"]}')
        c9 = a['c9']
        for st in c9.get('stations', []):
            if not near(aid, *st['at']): errs.append(f'{aid}: station {st["id"]} out of reach')
        for ch in c9.get('checks', []):
            if (aid, *ch['at']) not in seen or (aid, *ch['back']) not in seen: errs.append(f'{aid}: checkpoint not walkable')
        h = c9.get('herd')
        if h:
            if (aid, *h['gate']) not in seen: errs.append(f'{aid}: pen gate not walkable')
            x0, y0, x1, y1 = h['pen']
            for yy in range(y0, y1 + 1):
                for xx in range(x0, x1 + 1):
                    if (aid, xx, yy) not in seen: errs.append(f'{aid}: pen tile {xx},{yy} not walkable')
        # exits arrive one step off the exit tile: that tile must be walkable
        for ch, e in a.get('exits', {}).items():
            pass
    for aid, a in AREAS.items():
        for ch, e in a.get('exits', {}).items():
            dest = AREAS[e['to']]
            tiles = [(x, y) for y, r in enumerate(dest['map']) for x, c in enumerate(r) if c == e['at']]
            ex, ey = tiles[len(tiles) // 2]
            w, hh = len(dest['map'][0]), len(dest['map'])
            dx = 1 if ex == 0 else -1 if ex >= w - 1 else 0
            dy = 1 if ey == 0 else -1 if ey >= hh - 1 else 0
            back = dest.get('exits', {}).get(e['at'], {})
            if back.get('step'): dx, dy = back['step']
            elif not dx and not dy: dy = 1
            if solid(e['to'], ex + dx, ey + dy): errs.append(f'{aid} -> {e["to"]}: arrive on a solid tile {ex + dx},{ey + dy}')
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
    entry = {'id': CHAPTER['id'], 'title': CHAPTER['title'], 'subtitle': 'Ming fleets, plague, Renaissance, Polynesia',
             'file': OUT, 'number': 9, 'years': '1300 - 1453'}
    old = next((c for c in idx['chapters'] if c['id'] == CHAPTER['id']), None)
    if old: old.update(entry)    # keep its place in the list
    else: idx['chapters'].append(entry)
    with open('data/chapters/index.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(idx, f, ensure_ascii=False, indent=2)
        f.write('\n')
    quest_shards = sum(1 for a in AREAS.values() for n in a['c9']['people'] for t in n['talk']
                       for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}] if d.get('shards'))
    scrolls = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote {OUT} ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {scrolls} map shards + {quest_shards} earned)')


if __name__ == '__main__':
    main()
