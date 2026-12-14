"""Builds data/chapters/ch16-asian-transitions.json.

Every place, person, event and fact follows Chapter 16, "Asian Transitions in
an Age of Global Change" (Stearns, World Civilizations): da Gama at Calicut,
the Asian trading world, the Portuguese and Dutch trading empires, the
missionaries, Ming China and the unification and closing of Japan. The
wording is our own. Source text: /mnt/project-files/time-rift/ch16/chapter16-text.txt

    python tools/build_ch16_asia.py

The chapter brings its own art and gameplay in src/chapters/ch16/ (world.module).
The "c16" block of each area is read only by that code:
  decor     [sprite, x, y, opt?]  big pictures (their footprint is marked X here)
  people    NPC defs placed by the mod (same fields as "npcs", plus "at", "showIf", "hideIf")
  stations  places you carry a load to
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
OUT = 'ch16-asian-transitions.json'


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
# ==========================================================================

MAKERS = ['arab', 'weaver', 'chinese']


def calicut():
    # One screen is about 20 by 11 tiles, so every screenful gets roofs, stalls or water.
    m = Map(44, 30, '.')
    m.rect(0, 0, 44, 3, 'X')                       # sky and the far hills
    m.rect(0, 3, 1, 16, 'Q'); m.rect(43, 3, 1, 9, 'Q')
    m.put(43, 13, 'p'); m.put(43, 14, 'p')
    m.rect(1, 6, 42, 2, 'H'); m.rect(14, 6, 3, 2, 'd'); m.rect(28, 6, 3, 2, 'd')   # the palace terrace
    m.deco('c16_kpalace', 22, 5, half=5, up=3)
    m.deco('c16_kshop', 8, 4, half=2, up=1)
    m.deco('c16_kshop2', 36, 4, half=2, up=1)
    # the street of shops behind the market
    m.deco('c16_kshop', 8, 13, half=2, up=2)
    m.deco('c16_kshop2', 15, 13, half=2, up=2)
    m.deco('c16_kshop2', 29, 13, half=2, up=2)
    m.deco('c16_kshop', 36, 13, half=2, up=2)
    m.rect(1, 14, 42, 4, ',')
    for key, x, y in (('c16_stall0', 20, 13), ('c16_stall1', 24, 13), ('c16_stall2', 4, 14),
                      ('c16_stall1', 6, 17), ('c16_stall0', 37, 17), ('c16_stall2', 41, 13)):
        m.deco(key, x, y, half=1)
    for x, y in ((10, 14), (18, 14), (26, 14), (34, 14), (9, 16), (35, 17)): m.deco('c16_sacks', x, y)
    m.deco('c16_jars', 3, 16, half=1)
    m.deco('c16_bales', 39, 15, half=1)
    for x, y in ((3, 4), (13, 4), (31, 4), (40, 4), (4, 10), (12, 10), (12, 8), (32, 10), (33, 8), (41, 9), (2, 17), (42, 18)): m.put(x, y, 'Q')
    # the harbor
    m.rect(1, 18, 42, 1, ':')
    m.rect(0, 20, 44, 10, '~'); m.rect(1, 19, 18, 1, 'E'); m.rect(24, 19, 19, 1, 'E')
    m.rect(19, 19, 5, 1, ':'); m.rect(20, 20, 3, 4, 'v')
    m.deco('c16_carrack', 30, 23, half=4, up=3)
    m.deco('c16_junk', 11, 24, half=3, up=2)
    m.who('dagama', 22, 17); m.who('sailor', 24, 18); m.who('pilot', 16, 18)
    m.who('arab', 12, 15); m.who('weaver', 17, 15); m.who('chinese', 27, 15); m.who('spicer', 32, 15)
    m.who('headman', 22, 14); m.who('ivory', 40, 17)
    m.put(2, 4, '*'); m.put(41, 4, '*'); m.put(2, 18, '*')
    m.put(21, 15, '@')
    return m


def maker(name, sprite, key, first, again, note):
    return NPC(name, sprite, [
        T(first, ['dagama_met', '!seen_' + key], True, {'set': ['seen_' + key], 'add': {'zones': 1}, 'note': note}),
        T(again),
    ])


CALICUT_PEOPLE = {
    'dagama': NPC("Vasco da Gama", 'c16_dagama', [
        T(["I am Vasco da Gama. Nearly five months at sea, round the Cape of Good Hope, and here we are. Calicut, on India's Malabar Coast.",
           "But the merchants sneer at what we brought. Cast-iron pots, coarse cloth, glass and coral beads. They want none of it.",
           "Go and see who makes the fine goods in this market. Three makers. Then tell me what we are up against."],
          ['!dagama_met'], True, {'set': ['dagama_met'], 'note': "In 1498 Vasco da Gama's four ships reached Calicut. The local merchants had little interest in the Portuguese goods, so the crew had to pay with the small supply of silver they had brought for emergencies."}),
        T(["Three makers, three parts of the sea trade. The market master has a ship. Carry his goods, and you will know this place."],
          ['zones>=3', '!zones_played'], True),
        T(["Arab glass, Indian cotton, Chinese silk. And all we have is a little silver.",
           "We cannot buy what we want. So we will come back with more ships and more guns. Take this, it fell from the sky as we landed."],
          ['zones_played', '!zones_won'], True,
          {'set': ['zones_won'], 'shards': 1, 'note': 'The Asian sea trade had three main zones: an Arab zone of glass, carpets and tapestries, India with its cotton textiles, and China with its paper, porcelain and silk.'}),
        T(["Talk to the makers of the fine goods. Three of them, in the market."], ['dagama_met', 'zones<3']),
        T(["East of here the trade goes on to Malacca. Follow the coast, the way the sailors do."]),
    ]),
    'headman': NPC("Market Master", 'c16_headman', [
        T(["This market belongs to our ruler, a Hindu king. Your captain thought he might be a Christian. He is not.",
           "Goods come here from every shore. Ride the monsoon between the three zones and bring each port what it wants."],
          ['zones>=3', '!zones_played'], True, {'mod': 'game:zones'}),
        T(["Meet the makers first. The Arab, the weaver and the man from China. Then come back to me."], ['dagama_met', 'zones<3']),
        T(["Well sailed. Your captain should hear about this."], ['zones_played', '!zones_won']),
        T(["Trade here is peaceful. Ships carry a few weapons only against pirates. Nobody here fights over the market."]),
    ]),
    'arab': maker("Arab Merchant", 'c16_arab', 'arab',
        ["Glass, carpets and tapestries. They come from the Islamic lands at the head of the Red Sea and the Persian Gulf.",
         "That is the western zone of this trade. Arab sailors are found in ports all along it."],
        ["We Arabs were here long before your Portuguese. There is no one ruler of this sea, and we like it that way."],
        'The western end of the Asian sea trade was an Arab zone, built on the glass, carpets and tapestries of the Islamic heartlands at the head of the Red Sea and the Persian Gulf.'),
    'weaver': maker("Indian Weaver", 'c16_weaver', 'weaver',
        ["Feel this cotton. India's cloth is the finest anywhere, and it fills the middle of the whole trade.",
         "Ships from east and west both come for it."],
        ["Cotton for the world. My loom never stops."],
        'India, with its superb cotton textiles, dominated the central part of the Asian sea trading network.'),
    'chinese': maker("Chinese Trader", 'c16_chinese', 'chinese',
        ["Paper, porcelain and silk. China makes them best, and this is the eastern end of the trade.",
         "Our big ships have compasses. We can cross open water, but we still like the old coastal routes."],
        ["Mind the porcelain. One crack and it is worth nothing."],
        'China, which excelled at making paper, porcelain and silk, formed the eastern pole of the Asian trade. The Arabs and Chinese had compasses and large ships.'),
    'spicer': NPC("Spice Seller", 'c16_spicer', [
        T(["Spices fetch the highest prices of all. Cinnamon comes from Ceylon. Cloves and nutmeg come from islands far to the east.",
           "Your captain wants them badly. Everyone does."],
          ['!spicer_met'], True, {'set': ['spicer_met'], 'note': 'Spices drew the highest prices in the Asian trade. Most came from Ceylon and the islands at the eastern end of what is now Indonesia.'}),
        T(["Smell that. Pepper, cinnamon, cloves. Worth more than gold in Lisbon, they say."]),
    ]),
    'pilot': NPC("Pilot from Malindi", 'c16_pilot', [
        T(["The sultan of Malindi lent me to your captain. I guided his ships across the Arabian Sea to here.",
           "We sail by the monsoon winds. Mostly we keep the shore in sight and steer by towns and landmarks."],
          ['!pilot_met'], True, {'set': ['pilot_met'], 'note': "The friendly sultan of Malindi gave da Gama a pilot to guide him across the Arabian Sea. Monsoon winds and coasting, sailing along the shore by landmarks, shaped the old trade routes."}),
        T(["Do you know the words of the sea trade? Answer me, and I will give you a stone I found on the beach."], ['pilot_met', '!pilot_quiz'], True,
          quiz=Q('vocab', ["Well answered. Here, it glows like the moon on the water."], {'set': ['pilot_quiz'], 'shards': 1}, "Not quite. Ask me again when you have learned more.")),
        T(["The winds turn with the seasons. A wise sailor waits for them."]),
    ]),
    'sailor': NPC("Da Gama's Sailor", 'c16_sailor', [
        T(["They laughed at our beads! I carried these pots all the way from Lisbon for nothing.",
           "Our thinkers say a kingdom is strong if it keeps its gold and silver. So we cannot just pay with silver."],
          ['!sailor_met'], True, {'set': ['sailor_met'], 'note': "Mercantilists taught that a kingdom's power depended on how much gold and silver it held, so sending silver to Asia seemed unthinkable to the Portuguese."}),
        T(["We beat Spain to the Indies. Columbus only found some islands nobody knew. That is what our captain says."]),
    ]),
    'ivory': NPC("Ivory Trader", 'c16_ivory', [
        T(["I bring ivory from Africa. On the way north your captain met trouble at Mombasa.",
           "The Arabs there turned hostile when they found out he was Christian. Malindi was much friendlier."],
          ['!ivory_met'], True, {'set': ['ivory_met'], 'note': 'On the East African coast, the Arabs at Mombasa turned hostile once they learned the Portuguese were Christians. The sultan and traders at Malindi were much friendlier.'}),
        T(["Ivory, gems, spices. The precious things travel far. Rice and timber stay close to home."]),
    ]),
}

# ==========================================================================
# 2. Malacca, after 1511: the Portuguese fort and the Dutch challenge
# ==========================================================================

def malacca():
    m = Map(44, 30, '.')
    m.rect(0, 0, 44, 2, 'X')
    m.rect(0, 2, 44, 5, '~')                       # the strait, behind the sea wall
    m.rect(0, 7, 44, 2, 'H')
    m.rect(4, 9, 24, 8, '_')                       # the fort yard
    m.rect(1, 11, 42, 2, '_')                      # the road through it
    m.rect(4, 17, 24, 1, 'H'); m.rect(14, 17, 3, 1, '_')
    m.put(0, 11, 'x'); m.put(0, 12, 'x'); m.put(43, 11, 'p'); m.put(43, 12, 'p')
    m.deco('c16_junk', 9, 6, half=3, up=2)
    m.deco('c16_dutchship', 33, 6, half=3, up=2)
    m.deco('c16_fort', 15, 10, half=4, up=1)
    for x in (5, 25): m.deco('c16_bastion', x, 10, half=1, up=1)
    for x in (4, 27): m.deco('c16_bastion', x, 17, half=1)
    m.deco('c16_factory', 8, 15, half=3, up=2)
    m.deco('c16_chapel', 22, 15, half=2, up=2)
    m.deco('c16_stilt', 31, 10, half=2, up=1)
    m.deco('c16_stilt', 39, 10, half=2, up=1)
    m.deco('c16_stilt', 35, 16, half=2, up=2)
    for x, y in ((10, 9), (21, 9)): m.put(x, y, 'Z')
    m.deco('c16_crates', 25, 14, half=1)
    # the docks
    m.rect(1, 18, 42, 3, ',')
    m.rect(0, 22, 44, 8, '~'); m.rect(1, 21, 17, 1, 'E'); m.rect(22, 21, 21, 1, 'E')
    m.rect(18, 21, 4, 1, ','); m.rect(19, 22, 3, 5, 'v')
    m.deco('c16_crates', 25, 19, half=1)
    m.deco('c16_carrack', 30, 27, half=4, up=3)
    m.deco('c16_dutchship', 39, 26, half=3, up=2, dx=-6)
    m.deco('c16_junk', 9, 27, half=3, up=2)
    for x, y in ((1, 9), (2, 17), (28, 14), (42, 17), (30, 15), (43, 9)): m.put(x, y, 'Q')
    m.who('captain', 15, 11); m.who('clerk', 12, 14); m.who('dock', 23, 19); m.who('xavier', 33, 13)
    m.who('friar', 39, 14); m.who('junk', 9, 20); m.who('cinnamon', 29, 16); m.who('english', 40, 19)
    m.who('dutch', 35, 19)
    m.put(2, 10, '*'); m.put(41, 9, '*'); m.put(24, 20, '*')
    return m


MALACCA_PEOPLE = {
    'captain': NPC("Portuguese Captain", 'c16_captain', [
        T(["Welcome to Malacca. We stormed it in 1511. Before that, Ormuz in 1507 and Goa in 1510.",
           "Raids at sea were not enough to control the spices. So now we hold the ports with forts.",
           "Crates of spice are on the dock. Carry three into our factory, the warehouse by the wall."],
          ['!cap_met'], True, {'set': ['cap_met'], 'note': 'From 1507 the Portuguese took towns and built forts at key points: Ormuz in 1507, Goa in 1510 and Malacca in 1511. These ports were naval bases and factories, or warehouses.'}),
        T(["Three crates in the factory. Good. Nutmeg and cinnamon, all ours, sold at the price we name.",
           "Take this for your trouble. Now, that Dutch captain on the dock keeps staring at my fort."],
          ['crates_done', '!crates_won'], True,
          {'set': ['crates_won'], 'shards': 1, 'note': 'The Portuguese aimed for a monopoly on key spices such as nutmeg and cinnamon, shipped only in their own vessels and sold at prices they could dictate.'}),
        T(["Three crates, from the dock to the factory."], ['cap_met', '!crates_done']),
        T(["We have too few soldiers and too few ships. Some days I wonder how long we can hold all this."]),
    ]),
    'dock': NPC("Dock Hand", 'c16_dock', [
        T(["For the factory? Here, take a crate. Mind your back."], ['cap_met', '!crates_done', '!carrying'], True, {'mod': 'carry:crate'}),
        T(["Your hands are full. Take that one in first."], ['cap_met', '!crates_done', 'carrying']),
        T(["Our ships are loaded too heavy and built badly. We lose so many of them at sea."]),
    ]),
    'clerk': NPC("Factory Clerk", 'c16_clerk', [
        T(["I keep the books for the king of Portugal. Every ship in this ocean is meant to buy a license from us.",
           "Most of them never do. We cannot catch them all."],
          ['!clerk_met'], True, {'set': ['clerk_met'], 'note': 'The Portuguese tried, with little success, to make every merchant ship in the Indian Ocean buy a license from them.'}),
        T(["We hold nutmeg and mace, which grow in only a few places. Pepper and cloves slip through our fingers."]),
    ]),
    'dutch': NPC("Dutch Captain", 'c16_dutch', [
        T(["The Portuguese are tired, and they cheat their own king. We Dutch have more ships and better guns.",
           "One day we will take this fort, and build our own port on Java. Batavia, we will call it.",
           "Sail with me. We uproot spice plants we do not rule, so our price stays high."],
          ['crates_won', '!sail_played'], True, {'mod': 'game:sail'}),
        T(["A hard trade, but it pays. In time our merchants will grow rich here, and Holland will have its golden age.",
           "Here. A little something from the Spice Islands."],
          ['sail_played', '!dutch_won'], True,
          {'set': ['dutch_won'], 'shards': 1, 'note': 'The Dutch captured Malacca from the Portuguese and built Batavia on Java in 1620. They uprooted clove, nutmeg and mace plants on islands they did not control.'}),
        T(["Help the Portuguese first, if you must. I can wait."], ['!crates_won']),
        T(["Further east is China. Their emperors let us trade only at Macao and Canton."]),
    ]),
    'xavier': NPC("Francis Xavier", 'c16_xavier', [
        T(["I am Francis Xavier, a Jesuit. On India's southwest coast I preach to poor fishermen and untouchables.",
           "Tens of thousands have become Christian. But the high castes will not even come near us."],
          ['!xavier_met'], True, {'set': ['xavier_met'], 'note': 'From the 1540s Francis Xavier and other missionaries converted tens of thousands of low-caste fishers and untouchables in southwest India, but made little headway with high-caste groups.'}),
        T(["An Italian brother, di Nobili, will try another way. He will dress like a brahman and read Sanskrit."]),
    ]),
    'friar': NPC("Spanish Friar", 'c16_friar', [
        T(["I sail for the Philippines. Spain took Luzon and the northern islands in the 1560s.",
           "Mindanao, in the south, is a Muslim kingdom. Our expeditions there fail again and again."],
          ['!friar_met'], True, {'set': ['friar_met'], 'note': 'Spain invaded the Philippines in the 1560s and conquered Luzon, but the Muslim kingdom of Mindanao fought off every Spanish expedition.'}),
        T(["The people there pray the rosary, but they keep their old ways too. Public bathing, ritual drinking, all of it."]),
    ]),
    'junk': NPC("Junk Captain", 'c16_junkman', [
        T(["Look at my junk. Thick walls, watertight rooms. Only ships like ours can take a Portuguese cannon shot.",
           "Long ago, the admiral Zheng He sailed dragon ships over 400 feet long."],
          ['!junk_met'], True, {'set': ['junk_met'], 'note': "Stout-walled Chinese junks were the only Asian ships that could stand up to the first Portuguese cannon. Some of Zheng He's ships were over 400 feet long."}),
        T(["You know why things happen in this sea? Tell me, and I will pay you in starlight."], ['junk_met', '!junk_quiz'], True,
          quiz=Q('cause', ["Sharp mind. Here, it was stuck to my anchor."], {'set': ['junk_quiz'], 'shards': 1}, "No. Think it over and try me again.")),
        T(["Silk and porcelain below deck. My hold is worth more than this whole fort."]),
    ]),
    'cinnamon': NPC("Cinnamon Peeler", 'c16_cinnamon', [
        T(["I come from Ceylon. Cinnamon grows in our southwest forests. The Portuguese took our coast to control it.",
           "Now we pay them tribute in cinnamon bark, picked by our own villages."],
          ['!cinnamon_met'], True, {'set': ['cinnamon_met'], 'note': 'The Portuguese, and the Dutch after them, conquered the coast of Ceylon to control cinnamon. Conquered peoples paid tribute in crops such as cinnamon bark.'}),
        T(["Our own leaders still run our villages. As long as the tribute is paid, the foreigners leave us alone."]),
    ]),
    'english': NPC("English Trader", 'c16_english', [
        T(["We English fought for the Spice Islands too, and lost. So we will fall back to India.",
           "Cotton cloth along the Indian coast. That is where our money will be."],
          ['!english_met'], True, {'set': ['english_met'], 'note': 'The English lost the struggle for the Spice Islands and fell back to India, where they traded along the coasts, mostly in cotton cloth.'}),
        T(["The Dutch and the Portuguese can fight over cloves. I will take cotton."]),
    ]),
}

# ==========================================================================
# 3. Beijing, around 1600: Ming China
# ==========================================================================

def beijing():
    m = Map(44, 30, '_')
    m.rect(0, 0, 44, 1, 'R'); m.rect(0, 29, 44, 1, 'R'); m.rect(0, 0, 1, 30, 'R'); m.rect(43, 0, 1, 30, 'R')
    m.put(0, 13, 'x'); m.put(0, 14, 'x'); m.put(43, 13, 'q'); m.put(43, 14, 'q')
    m.rect(0, 0, 44, 3, 'X')
    m.rect(1, 7, 42, 2, 'H'); m.rect(11, 7, 3, 2, 'd'); m.rect(31, 7, 3, 2, 'd')   # the marble terrace below the gate
    # the gate of the Forbidden City
    m.deco('c16_gate', 22, 6, half=7, up=4)
    for x in (12, 32): m.put(x, 5, 'L')
    m.rect(1, 11, 42, 4, ',')
    # the exam compound: rows of cells, a watchtower
    m.rect(1, 17, 18, 11, 's')
    m.deco('c16_cells', 9, 20, half=6, up=1)
    m.deco('c16_cells', 9, 25, half=6, up=1)
    m.deco('c16_tower', 17, 23, half=1, up=1)
    # Ricci's workshop and garden
    m.deco('c16_workshop', 34, 21, half=4, up=3)
    for x, y in ((25, 18), (25, 25), (41, 26), (3, 4), (40, 4)): m.put(x, y, 'T')
    m.put(29, 27, 'L')
    m.who('ricci', 30, 22); m.who('eunuch', 27, 9); m.who('examiner', 9, 16); m.who('candidate', 5, 22)
    m.who('farmer', 21, 26); m.who('silver', 38, 12); m.who('story', 16, 12); m.who('official', 25, 15)
    m.deco('c16_hutong', 6, 6, half=2, up=2)
    m.deco('c16_hutong', 38, 6, half=2, up=2)
    m.deco('c16_pagoda', 41, 19, half=1, up=1)
    m.put(2, 3, '*'); m.put(41, 3, '*'); m.put(41, 28, '*')
    return m


BEIJING_PEOPLE = {
    'ricci': NPC("Matteo Ricci", 'c16_ricci', [
        T(["I am Matteo Ricci, a Jesuit from Italy. I wear the robes of a Chinese scholar so the scholars will listen.",
           "At court I correct the calendars and mend the clocks from Europe. The palace eunuch has three broken ones for me. Bring them here?"],
          ['!ricci_met'], True, {'set': ['ricci_met'], 'note': 'From the 1580s Jesuits such as Matteo Ricci and Adam Schall worked at the Ming court, correcting calendars, forging cannons and fixing clocks imported from Europe.'}),
        T(["Three clocks, ticking again. The court will be pleased, and pleased courts let us stay.",
           "We hope to win the emperor first, and then all of China. Take this, for your help."],
          ['clocks_done', '!clocks_won'], True,
          {'set': ['clocks_won'], 'shards': 1, 'note': 'The Jesuits followed a top-down plan: convert the emperor and his advisors, and the rest of China would follow. They astonished scholars by predicting eclipses, but won few converts.'}),
        T(["Three clocks, from the eunuch by the gate to my workshop."], ['ricci_met', '!clocks_done']),
        T(["Some officials hate us. Our corrections to the calendar embarrassed them."]),
    ]),
    'eunuch': NPC("Palace Eunuch", 'c16_eunuch', [
        T(["Clocks for the foreigner? Take one. Quickly, before someone sees."], ['ricci_met', '!clocks_done', '!carrying'], True, {'mod': 'carry:clock'}),
        T(["You already have one. Go on."], ['ricci_met', '!clocks_done', 'carrying']),
        T(["Thousands of us eunuchs live inside the Forbidden City. The emperor sees almost no one but us.",
           "Gifts open every door here. That is just how things work now."],
          ['!eunuch_met'], True, {'set': ['eunuch_met'], 'note': 'In the late Ming, thousands of eunuchs came to dominate life inside the Forbidden City and cut weak emperors off from the world, while corruption spread.'}),
        T(["The palace women wait their whole lives for the emperor to notice them. Most never get a glance."]),
    ]),
    'examiner': NPC("Chief Examiner", 'c16_examiner', [
        T(["Silence! This is the exam compound. Thousands of candidates, each in his own cell, for several days.",
           "Some years 4,000 men sit the provincial exam for 150 degrees. Show me what you know of the Ming."],
          ['clocks_won', '!exam_played'], True, {'mod': 'game:exam'}),
        T(["You passed. Few do. This seal says you know your history."],
          ['exam_played', '!exam_won'], True,
          {'set': ['exam_won'], 'shards': 1, 'note': 'County exams were held two years out of three, provincial exams every three years, and imperial exams in the capital every three years. Those who passed the last held the highest posts.'}),
        T(["Talking during the exam means you are out. Come back when the Jesuit has finished with you."], ['!clocks_won']),
        T(["Those who pass the imperial exams are the most respected men in China, after the royal family."]),
    ]),
    'candidate': NPC("Exam Candidate", 'c16_candidate', [
        T(["I have been in this cell for days. I eat here, I sleep here, I write here.",
           "If they catch me talking, I am thrown out. Shh!"],
          ['!candidate_met'], True, {'set': ['candidate_met'], 'note': 'Exam candidates were shut in small cubicles for days, brought their own food, slept there, and were disqualified if caught talking to others.'}),
        T(["My brushwork has to be perfect. Good calligraphy can decide everything."]),
    ]),
    'farmer': NPC("Hill Farmer", 'c16_farmer', [
        T(["Maize, sweet potatoes, peanuts. New crops from across the ocean, brought by Spanish and Portuguese merchants.",
           "They grow on poor hillsides with no irrigation, and they do not fail in a drought."],
          ['!farmer_met'], True, {'set': ['farmer_met'], 'note': 'New American crops, maize, sweet potatoes and peanuts, grew on poor soils without irrigation. By 1600 China had as many as 150 million people.'}),
        T(["More food, more children. There are so many of us now."]),
    ]),
    'silver': NPC("Silver Merchant", 'c16_silvermerchant', [
        T(["Everyone wants our silk, our tea, our porcelain. So the foreigners pay in silver from the Americas.",
           "China gets more of that silver than anyone. Europeans may trade only at Macao and Canton."],
          ['!silver_met'], True, {'set': ['silver_met'], 'note': 'China received more American silver than any other society, because its silk, tea, ceramics and lacquer ware were wanted everywhere. Europeans could trade only at Macao and Canton.'}),
        T(["Ask me about the empire. If you know it, I will pay you."], ['silver_met', '!silver_quiz'], True,
          quiz=Q('region', ["You know your map. Here, I took this in trade and cannot sell it."], {'set': ['silver_quiz'], 'shards': 1}, "Wrong. Come back when you know where things are.")),
        T(["I bought land with my profits. Land, not trade, is what makes a family respected."]),
    ]),
    'story': NPC("Storyteller", 'c16_story', [
        T(["Gather round! The tale of Zheng He, the admiral of the Yongle emperor.",
           "From 1405 to 1433 he led seven great voyages, as far as Persia, Arabia and the coast of Africa."],
          ['!story_met'], True, {'set': ['story_met'], 'note': 'Between 1405 and 1433 the admiral Zheng He led seven expeditions for the Yongle emperor. The last three reached Persia, southern Arabia and East Africa.'}),
        T(["And then? The emperors stopped the voyages. They spent the money on the Great Wall instead.",
           "Now no ship may have too many masts. Strange, is it not?"],
          ['story_met', '!story_more'], True, {'set': ['story_more'], 'note': 'After 1433 Ming rulers gave up overseas voyages, rebuilt the Great Wall, and limited the size and number of masts of seagoing ships.'}),
        T(["I also tell The Water Margin, and Monkey. The great novels of our age."]),
    ]),
    'official': NPC("Scholar-Gentry Official", 'c16_official', [
        T(["I passed the exams, so my family pays no land tax. I may ride in a sedan chair and carry a fan and umbrella.",
           "The peasants call us greedy. We call them lazy."],
          ['!official_met'], True, {'set': ['official_met'], 'note': 'Scholar-gentry families with members in government paid no land taxes and could ride in sedan chairs. Many grew rich buying or foreclosing on peasant land.'}),
        T(["Hongwu, our first Ming emperor, drove out the Mongols. A peasant leader, can you believe it?"]),
    ]),
}

# ==========================================================================
# 4. Nagasaki, the 1640s: Japan closes its doors
# ==========================================================================

def nagasaki():
    m = Map(44, 30, '.')
    m.rect(0, 0, 44, 1, 'T'); m.rect(0, 0, 1, 19, 'T'); m.rect(43, 0, 1, 19, 'T')
    m.put(0, 13, 'x'); m.put(0, 14, 'x')
    m.rect(0, 15, 1, 4, '.')
    # the town, stepped up the hillside
    m.rect(0, 0, 44, 3, 'X')
    m.rect(1, 8, 18, 1, 'H'); m.rect(25, 8, 18, 1, 'H')
    m.rect(8, 8, 3, 1, 'd'); m.rect(33, 8, 3, 1, 'd')
    m.deco('c16_hall', 22, 7, half=5, up=3)
    m.deco('c16_jhouse', 8, 6, half=3, up=2)
    m.deco('c16_jhouse', 36, 6, half=3, up=2)
    m.deco('c16_forge', 6, 11, half=2, up=1)
    m.rect(1, 13, 42, 2, ','); m.rect(20, 8, 4, 5, ',')
    for x, y in ((14, 3), (30, 3), (3, 16), (41, 10)): m.put(x, y, 'T')
    for x, y in ((16, 9), (28, 9)): m.put(x, y, 'L')
    m.put(13, 16, 'n')
    m.deco('c16_pagoda', 14, 6, half=1, up=1)
    m.deco('c16_machiya', 30, 6, half=2, up=2)
    m.deco('c16_machiya', 37, 17, half=2, up=2)
    m.deco('c16_machiya', 5, 17, half=2, up=1)
    # the bay and Deshima island
    m.rect(0, 19, 44, 11, '~'); m.rect(0, 18, 44, 1, 'E')
    m.rect(29, 18, 2, 4, 'v')
    m.rect(25, 22, 16, 6, ',')
    m.deco('c16_dutchhouse', 33, 24, half=3, up=2)
    m.deco('c16_dutchship', 10, 27, half=3, up=2)
    m.deco('c16_junk', 19, 24, half=3, up=2)
    m.who('magistrate', 22, 11); m.who('retainer', 17, 12); m.who('gunsmith', 9, 11); m.who('veteran', 12, 15)
    m.who('dutch2', 28, 23); m.who('doctor', 37, 26); m.who('chinese2', 21, 17); m.who('potter', 36, 11)
    m.put(39, 23, 'G')
    m.put(2, 3, '*'); m.put(41, 3, '*'); m.put(26, 27, '*')
    return m


NAGASAKI_PEOPLE = {
    'magistrate': NPC("Shogun's Magistrate", 'c16_magistrate', [
        T(["I serve the Tokugawa shogun. Japan is closing its doors, and Nagasaki is the last one left open.",
           "Only Dutch and Chinese ships may come, and only here. The Dutch must stay on Deshima, the little island in the bay.",
           "Go and look at them, then tell me. And speak with the old samurai by the road."],
          ['!mag_met'], True, {'set': ['mag_met'], 'note': 'By the 1640s only a few Dutch and Chinese ships could trade in Japan, and only at Nagasaki. The Dutch were confined to Deshima, a small island in Nagasaki Bay.'}),
        T(["You know how Japan was united, and why we shut out the foreigners. Good.",
           "Take this. And then go, before someone asks where you came from."],
          ['unify_played', '!unify_won'], True,
          {'set': ['unify_won'], 'shards': 1, 'note': 'Ieyasu banned Christianity in 1614. In 1616 foreign traders were confined to a few cities, and in the 1630s Japanese ships were forbidden to sail overseas.'}),
        T(["First, work the harbor gate for me. Send each ship where our law says it must go."],
          ['mag_met', '!harbor_played'], True, {'mod': 'game:harbor'}),
        T(["Visit Deshima, and the old samurai. Then come back."], ['mag_met', '!unify_played']),
        T(["Western books are banned here. Christian ideas must not come back in."]),
    ]),
    'dutch2': NPC("Dutch Merchant", 'c16_dutch2', [
        T(["Welcome to Deshima, our little cage in the bay. We may not leave it.",
           "Our orders say to go armed in modesty and humility. Always being the lesser. That is how we keep our trade here."],
          ['mag_met', '!deshima_seen'], True, {'set': ['deshima_seen'], 'note': "A Dutch envoy told his men that at the Japanese court they must go armed in modesty, humility, courtesy and friendship, always being the lesser."}),
        T(["The Portuguese and the Spanish are gone. The English gave up. Only we remain, and the Chinese."]),
    ]),
    'veteran': NPC("Old Samurai", 'c16_veteran', [
        T(["I am old. I saw three great men bring Japan together. Nobunaga, Hideyoshi and Ieyasu.",
           "Put their deeds in order for me, and the closing of our ports too. Then I will know you listened."],
          ['deshima_seen', '!unify_played'], True, {'mod': 'game:unify'}),
        T(["Go to Deshima first and see the Dutch. Then come back to me."], ['mag_met', '!deshima_seen']),
        T(["Well done. Tell the magistrate."], ['unify_played', '!unify_won']),
        T(["Nobunaga deposed the last Ashikaga shogun in 1573. Hideyoshi sent nearly 150,000 men to Korea, twice. Ieyasu outlived them all."]),
    ]),
    'gunsmith': NPC("Gunsmith", 'c16_gunsmith', [
        T(["In 1543 a Portuguese ship was wrecked on Kyushu. They had guns. Within a few years we made our own.",
           "Lord Nobunaga used them more than anyone. Guns changed the way we fight."],
          ['!gunsmith_met'], True, {'set': ['gunsmith_met'], 'note': 'In 1543 shipwrecked Portuguese sailors washed up on Kyushu. The Japanese soon made their own firearms, which helped the three unifiers win.'}),
        T(["Ask me how things came to be. Answer well and I will give you something hot from my forge."], ['gunsmith_met', '!gun_quiz'], True,
          quiz=Q('timeline', ["You have a good memory. Here, careful, it glows."], {'set': ['gun_quiz'], 'shards': 1}, "No. Come back and try again.")),
        T(["Clang, clang. A good barrel takes patience."]),
    ]),
    'retainer': NPC("Daimyo's Retainer", 'c16_retainer', [
        T(["My lord must live half of every year in Edo, the shogun's city. We march there and back with his whole household.",
           "It costs a fortune. That is the point. A lord with no money cannot raise an army."],
          ['!retainer_met'], True, {'set': ['retainer_met'], 'note': "The Tokugawa made daimyo spend half of each year at Edo. It let the shogun watch them, and the cost of moving drained money they might have used against him."}),
        T(["Peace at last, after so many years of war. I do not miss the battles."]),
    ]),
    'doctor': NPC("Japanese Doctor", 'c16_doctor', [
        T(["I come to Deshima to learn Western medicine from the Dutch. Their books on the body are amazing.",
           "In China the scholars ignore the hairy barbarians. Here, some of us want to know everything."],
          ['!doctor_met'], True, {'set': ['doctor_met'], 'note': 'Through the Dutch at Deshima, members of the Japanese elite kept up with Western science and medicine, while Chinese scholars ignored the hairy barbarians.'}),
        T(["Others want only Japan's own old ways. They call it National Learning."]),
    ]),
    'chinese2': NPC("Chinese Ship Captain", 'c16_chinese2', [
        T(["Mine is one of the few Chinese ships allowed in. At home the Ming have fallen. Rebels took Beijing in 1644.",
           "Now the Manchus rule as the Qing. A Ming general opened the way for them."],
          ['!chinese2_met'], True, {'set': ['chinese2_met'], 'note': 'In 1644 rebels from within toppled the Ming. A Ming general then joined the Manchus, who founded the Qing dynasty and kept Chinese officials and standards.'}),
        T(["Japanese pirates raided our coast for years. Now Japanese ships may not even leave port."]),
    ]),
    'potter': NPC("Lacquer Seller", 'c16_potter', [
        T(["The foreigners bring silk from China. We pay in silver and copper, pottery and lacquerware.",
           "The shogun now limits how much silver and copper may leave."],
          ['!potter_met'], True, {'set': ['potter_met'], 'note': 'Europeans brought Japan goods made mainly in India, China and Southeast Asia, and took silver, copper, pottery and lacquerware. Later, silver and copper exports were greatly restricted.'}),
        T(["Pottery and lacquerware for the foreign ships. In return, silk from China."]),
    ]),
}

# ==========================================================================
# Areas
# ==========================================================================

def area(m, people, **a):
    c16 = dict(a.pop('c16', {}))
    c16['decor'] = m.decor
    c16['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c16['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c16'] = c16
    return a


AREAS = {
    'calicut': area(calicut(), CALICUT_PEOPLE,
        name='Calicut, 1498', sub="A great market on India's Malabar Coast", birds={'sprite': 'gull', 'n': 3},
        scrolls=[
            "The Asian sea trade ran from the Middle East and Africa along every coast of Asia. Its goods and routes had been set for centuries.",
            "There was no central control of the trade, and armies rarely took part in it. Every people had something to sell, so trade was mostly peaceful.",
            "By sailing round Africa, da Gama beat Spain to the Indies. The Portuguese said this proved Columbus had failed to reach them."],
        exits={
            'p': {'to': 'malacca', 'at': 'x', 'if': ['zones_won'], 'locked': 'Da Gama wants to hear about the market first.',
                  'travel': "East, hugging the coast as the pilots do...\n\nThe rift carries you to the Straits of Malacca, after 1511."}},
        c16={}),
    'malacca': area(malacca(), MALACCA_PEOPLE,
        name='Malacca, after 1511', sub='A Portuguese fort on the Straits', ambient='petals', birds={'sprite': 'gull', 'n': 3},
        scrolls=[
            "In 1502 da Gama came back with more ships. He forced ports on the African and Indian coasts to pay tribute to Portugal and attacked towns that refused.",
            "In 1509 an Egyptian and Indian fleet came to fight the Portuguese. It was beaten off Diu, on the west coast of India.",
            "The Dutch moved from Batavia into the hills of western Java, where coffee grew well. By the 1700s they were the strongest power on Java."],
        exits={
            'x': {'to': 'calicut', 'at': 'p', 'travel': 'West along the coast...\n\nCalicut, 1498.'},
            'p': {'to': 'beijing', 'at': 'x', 'if': ['dutch_won'], 'locked': 'The Dutch captain wants a word before you go.',
                  'travel': "North on a Chinese junk, to Macao and then overland...\n\nBeijing, the capital of Ming China. Around 1600."}},
        c16={'stations': [{'at': [8, 16], 'name': 'the factory', 'id': 'factory'}]}),
    'beijing': area(beijing(), BEIJING_PEOPLE,
        name='Beijing, around 1600', sub='The capital of Ming China', ambient='petals', birds={'sprite': 'pigeon', 'n': 3},
        scrolls=[
            "Hongwu, an ethnic Chinese peasant leader, drove out the Mongols and became the first Ming emperor. Confucian scholars rose with him.",
            "Ming novels such as The Water Margin, Monkey and The Golden Lotus are still classics. Painters like Xu Wei kept the old ink brush style.",
            "The pope sided with the Jesuits' rivals and banned ancestral rites for converts. Angered, the emperor rejected Christianity for himself and his people."],
        exits={
            'x': {'to': 'malacca', 'at': 'p', 'travel': 'South to the sea...\n\nMalacca.'},
            'q': {'to': 'nagasaki', 'at': 'x', 'if': ['exam_won'], 'locked': 'The examiner has not finished with you.',
                  'travel': "East across the sea to Japan...\n\nNagasaki, the 1640s."}},
        c16={'stations': [{'at': [34, 22], 'name': "Ricci's workshop", 'id': 'workshop'}]}),
    'nagasaki': area(nagasaki(), NAGASAKI_PEOPLE,
        name='Nagasaki, 1640s', sub='The last open port of Japan', ambient='petals', birds={'sprite': 'gull', 'n': 2},
        scrolls=[
            "Nobunaga was killed in 1582 when a vassal general trapped him in a Kyoto temple and burned it down. His general Hideyoshi took over.",
            "Hideyoshi, a peasant's son, was master of Japan by 1590. He dreamed of ruling China and even India. He died in 1598.",
            "Ieyasu became shogun in 1603 and ruled from Edo, later called Tokyo. Tokugawa rule kept Japan isolated for nearly two and a half centuries."],
        exits={
            'x': {'to': 'beijing', 'at': 'q', 'travel': 'West across the sea...\n\nBeijing.'}},
        c16={}),
}

QUESTS = [
    {'id': 'market', 'title': 'The Market at Calicut', 'steps': [
        {'text': 'Meet Vasco da Gama', 'done': 'dagama_met'},
        {'text': 'Meet 3 makers of fine goods', 'done': 'zones>=3'},
        {'text': "Ship the market master's goods", 'done': 'zones_played'},
        {'text': 'Report to da Gama', 'done': 'zones_won'}]},
    {'id': 'fort', 'title': 'Spices for the Factory', 'start': 'zones_won', 'steps': [
        {'text': 'Go east and meet the captain', 'done': 'cap_met'},
        {'text': 'Carry 3 crates to the factory', 'done': 'crates_done'},
        {'text': 'Tell the captain', 'done': 'crates_won'},
        {'text': 'Guard the Dutch spice price', 'done': 'sail_played'},
        {'text': 'Hear the Dutch plan', 'done': 'dutch_won'}]},
    {'id': 'court', 'title': 'Clocks for the Ming Court', 'start': 'dutch_won', 'steps': [
        {'text': 'Go north and meet Matteo Ricci', 'done': 'ricci_met'},
        {'text': 'Carry 3 clocks to his workshop', 'done': 'clocks_done'},
        {'text': 'Talk to Ricci', 'done': 'clocks_won'},
        {'text': 'Pass the exam', 'done': 'exam_played'},
        {'text': 'Get the examiner\'s seal', 'done': 'exam_won'}]},
    {'id': 'japan', 'title': 'The Closing of Japan', 'start': 'exam_won', 'steps': [
        {'text': 'Go east and meet the magistrate', 'done': 'mag_met'},
        {'text': 'Mind the harbor gate', 'done': 'harbor_played'},
        {'text': 'Visit the Dutch on Deshima', 'done': 'deshima_seen'},
        {'text': 'Tell the old samurai his story', 'done': 'unify_played'},
        {'text': 'Report to the magistrate', 'done': 'unify_won'}]},
    {'id': 'rift', 'title': 'Follow the Ships', 'start': 'dagama_met', 'steps': [
        {'text': 'Collect 15 time shards', 'done': 'shards>=15'},
        {'text': 'Enter the rift on Deshima', 'done': 'never'}]},
]

# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

VOCAB = [
    ('Vasco da Gama', 'Portuguese captain who reached India by sea in 1498'),
    ('Calicut', "Great market port on India's Malabar Coast"),
    ('Mercantilists', "Thinkers who said a kingdom's power came from its gold and silver"),
    ('Monsoon winds', 'Seasonal winds that shaped the old sea routes of Asia'),
    ('Coasting', 'Sailing along the shore and steering by towns and landmarks'),
    ('Factories', 'Warehouses where spices were stored until they were shipped'),
    ('Ormuz', 'Portuguese fort town at the south end of the Persian Gulf'),
    ('Goa', "Portuguese fort town on India's west coast, taken in 1510"),
    ('Malacca', 'Port at the tip of the Malay peninsula, stormed in 1511'),
    ('Batavia', 'Dutch port on the island of Java, built in 1620'),
    ('Tribute regime', 'Rule where conquered leaders paid set amounts of crops'),
    ('Luzon', 'Northern Philippine island conquered by Spain in the 1560s'),
    ('Mindanao', 'Southern Philippine island whose Muslim rulers resisted Spain'),
    ('Francis Xavier', 'Jesuit who converted low-caste fishers in India from the 1540s'),
    ('Robert di Nobili', 'Jesuit who tried to convert high-caste Hindus first'),
    ('Hongwu', 'Peasant leader who drove out the Mongols and founded the Ming'),
    ('Yongle', 'Third Ming emperor, who sent out the Zheng He voyages'),
    ('Zheng He', 'Admiral who led seven great Ming voyages from 1405 to 1433'),
    ('Scholar-gentry', 'Confucian elite who ran China and owned much of its land'),
    ('Macao and Canton', 'The only two ports where Europeans could trade in Ming China'),
    ('Matteo Ricci', 'Jesuit at the Ming court who fixed clocks and calendars'),
    ('Oda Nobunaga', 'First of the unifiers of Japan, who made wide use of guns'),
    ('Toyotomi Hideyoshi', "Peasant's son who became master of Japan and invaded Korea"),
    ('Tokugawa Ieyasu', 'Became shogun in 1603 and ruled Japan from Edo'),
    ('Edo', 'Tokugawa capital city, later called Tokyo'),
    ('Deshima', 'Island in Nagasaki Bay where the Dutch traders were kept'),
    ('National Learning', "Ideas that praised Japan's own past over Chinese imports"),
]

TIMELINE = [
    ("Zheng He's first voyage", 1405),
    ("Zheng He's last voyage", 1433),
    ('Da Gama reaches Calicut', 1498),
    ('Portuguese take Goa', 1510),
    ('Portuguese storm Malacca', 1511),
    ('Portuguese wrecked on Kyushu', 1543),
    ('Nobunaga deposes last Ashikaga', 1573),
    ('Nobunaga is killed', 1582),
    ('Hideyoshi invades Korea', 1592),
    ('Ieyasu becomes shogun', 1603),
    ('Japan bans Christianity', 1614),
    ('The Dutch build Batavia', 1620),
    ('The Ming dynasty falls', 1644),
]

REGIONS = [
    ('Calicut', 'India'), ('Goa', 'India'), ("Xavier's fisher converts", 'India'), ("Di Nobili's mission", 'India'),
    ('Malacca', 'Southeast Asia'), ('Batavia', 'Southeast Asia'), ('Luzon', 'Southeast Asia'), ('Mindanao', 'Southeast Asia'),
    ('Forbidden City', 'China'), ('Macao', 'China'), ('Exam cubicles', 'China'), ('Great Wall rebuilt', 'China'),
    ('Deshima', 'Japan'), ('Edo', 'Japan'), ('Kyushu shipwreck of 1543', 'Japan'),
]

CAUSE = [
    ("Calicut's merchants sneered at Portuguese goods", 'Da Gama had to pay with the silver he brought for emergencies'),
    ('Mercantilists said a kingdom must keep its gold', 'The Portuguese decided to take by force what they could not buy'),
    ('Portuguese ships had better guns and sails', 'Sea warfare broke into a peaceful trading system'),
    ('Patrols and raids could not control the spice trade', 'From 1507 the Portuguese took ports and built forts'),
    ('Corruption and overloaded ships weakened Portugal', 'Dutch and English fleets broke the Portuguese trading empire'),
    ('The Dutch uprooted spice plants they did not control', 'They held a monopoly on cloves, nutmeg and mace'),
    ('Spice demand fell and pepper grew in many places', 'The Dutch turned to fees for carrying goods inside Asia'),
    ('High-caste converts would not worship with low castes', "Di Nobili's rivals won, and the pope stopped him preaching"),
    ('Maize, sweet potatoes and peanuts grew on poor soil', "China's population rose to as many as 150 million by 1600"),
    ("Everyone wanted China's silk, tea and porcelain", 'China got more American silver than any other society'),
    ('The pope banned ancestral rites for Chinese converts', 'The emperor said he and his people would not become Christian'),
    ('Eunuchs cut weak Ming emperors off from the world', 'Corruption spread and the Ming empire decayed'),
    ('Portuguese guns reached Japan in the 1540s', 'Japan made its own, and guns helped the unifiers win'),
    ("Japanese converts refused their overlords' orders", 'Hideyoshi ordered the Christian missionaries to leave Japan'),
    ('Daimyo had to live half of each year at Edo', 'The shogun could watch them, and the cost drained their wealth'),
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
        {'bg': 'sea', 'time': 'dawn', 'title': '1450 - 1750', 'sub': 'Asian transitions in an age of global change',
         'cam': {'from': [140, 100, 1.2], 'to': [320, 100, 1.2], 'dur': 10000},
         'actors': [A('c16_dagama', 220, id='gama'), A('c16_pilot', 270, id='pilot', flip=True)],
         'lines': [
             {'text': 'Nearly five months at sea. Four small ships round the Cape of Good Hope and sail into the Indian Ocean.'},
             {'text': 'A pilot from Malindi guides them across the Arabian Sea. Ahead lies India, and the riches of Asia.'}]},
        {'bg': 'city', 'time': 'day', 'title': 'Calicut', 'sub': "India's Malabar Coast, 1498", 'cut': 'wipe',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.1], 'dur': 8000},
         'actors': [A('c16_dagama', 220, id='gama'), A('c16_headman', 280, id='head', flip=True)],
         'lines': [
             {'text': "The great market is full of spices, cloth and silk. But nobody wants what the Portuguese brought."},
             {'text': 'And as the sails come down, a rift tears open over the harbor. The heroes land on the beach.',
              'do': [B(0, 'flash', color=0xc9b8ff)]}]},
    ],
    'outro': [
        {'bg': 'sea', 'time': 'dusk', 'title': 'The world shrinks', 'sub': 'Ships, silver and closed doors',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 9000},
         'actors': [A('c16_magistrate', 240, id='mag')],
         'lines': [
             {'text': 'The Europeans won the seas, but on land the great Asian states kept them in their place.'},
             {'text': 'China turned inward, and Japan shut its doors. Only a little Dutch island in Nagasaki Bay stayed open.'}]},
        {'bg': 'sea', 'time': 'night', 'weather': 'stars',
         'cam': {'from': [240, 100, 1.1], 'to': [240, 90, 1.25], 'dur': 4000},
         'props': [PR('rift', 240, id='rift', y=82, open=True)],
         'actors': [dict(h, hidden=False) for h in HEROES],
         'beats': [B(900, 'hop', who='hero*'), B(1300, 'rift', prop='rift', close=True), B(2400, 'flash', color=0xc9b8ff)],
         'lines': [{'text': 'The rift closes over Nagasaki Bay. The ships sail on without you.'}]}],
}

CHAPTER = {
    'id': 'ch16-asian-transitions',
    'title': 'Chapter 16: Asian Transitions in an Age of Global Change',
    'boss': {'name': 'The Iron Carrack', 'hp': 2300, 'sprite': 'c16_ironcarrack',
             'bullets': {'rain': 'c16_ball', 'side': 'c16_nutmeg', 'aimed': 'c16_shot', 'fan': 'c16_nutmeg'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'Asian Transitions', 'start': 'calicut', 'shardsNeeded': 15, 'zoom': 1.5, 'music': 'caravan',
        'gateAt': 'Deshima island', 'module': 'chapters/ch16/mod.js',
        'intro': 'Find 15 time shards to open the rift. Start with Vasco da Gama, just below you. Follow the gold arrow. Press J for your journal.',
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
                if k in ('map', 'decor'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


MOD_FLAGS = {'harbor_played', 'never', 'carrying', 'crates_done', 'clocks_done', 'zones_played', 'sail_played', 'exam_played', 'unify_played',
             'crates', 'clocks'}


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
        for n in a['c16']['people']:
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
        d.get('shards', 0) for a in AREAS.values() for n in a['c16']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < CHAPTER['world']['shardsNeeded'] + 1: errs.append(f'only {available} shards for {CHAPTER["world"]["shardsNeeded"]} needed')
    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c16']['people']} for aid, a in AREAS.items()}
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
        for n in a['c16']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c = a['c16']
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
    with open('data/chapters/index.json', encoding='utf-8') as f:
        idx = json.load(f)
    entry = {'id': CHAPTER['id'], 'title': CHAPTER['title'], 'subtitle': "Spice forts, Ming China and Japan's closed door",
             'number': 16, 'years': '1450-1750', 'color': '#c9783a', 'file': OUT}
    idx['chapters'] = [c for c in idx['chapters'] if c['id'] != CHAPTER['id']] + [entry]
    with open('data/chapters/index.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(idx, f, ensure_ascii=False, indent=2)
        f.write('\n')
    scrolls = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote {OUT} ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {scrolls} map shards)')


if __name__ == '__main__':
    main()
