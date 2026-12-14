"""Builds data/chapters/ch13-atlantic-africa.json.

Every place, person, event and fact follows Chapter 13, "Africa and the
Africans in the Age of the Atlantic Slave Trade" (Stearns, World
Civilizations): the opening on Mahommah Gardo Baquaqua, 13.1 the Atlantic
system, 13.2 the Atlantic slave trade (El Mina, Kongo and Nzinga Mvemba,
Benin, the organization of the trade), 13.3 African societies (Asante, Benin,
Dahomey, the gun and slave cycle, the arts and the kente box), 13.4 southern
Africa, 13.5 the African diaspora (Equiano, Palmares, religion, abolition).
The wording is our own.

    python tools/build_ch13_world.py

A rule for this chapter: the player never buys, sells, captures or carries a
person. The heroes are witnesses. They help Kongo, Benin, Asante and Palmares
and they keep the record that Baquaqua and Equiano left.

The chapter brings its own art and gameplay in src/chapters/ch13/ (world.module).
The "c13" block of each area is read only by that code:
  decor    [sprite, x, y, opt?]  big pictures (their footprint is marked X here)
  people   NPC defs placed by the mod (same fields as "npcs", plus "at", "showIf", "hideIf")
  ...      and one block per mechanic, documented in src/chapters/ch13/mod.js.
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
OUT = 'ch13-atlantic-africa.json'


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
        if dx: d.append({'dx': dx})
        self.decor.append(d)

    def who(self, key, x, y):
        self.at[key] = (x, y)

    def rows(self):
        return [''.join(r) for r in self.g]

    def woods(self, tree, top=True, left=True, right=True, bottom=False, skip=()):
        """A border of painted trees, two tiles deep, that blocks walking."""
        if top: self.rect(0, 0, self.w, 2, 'X')
        if bottom: self.rect(0, self.h - 2, self.w, 2, 'X')
        if left: self.rect(0, 0, 2, self.h, 'X')
        if right: self.rect(self.w - 2, 0, 2, self.h, 'X')
        for y in skip:
            if left: self.put(0, y, '..')
            if right: self.put(self.w - 2, y, '..')
        if top:
            for x in range(2, self.w - 1, 4): self.deco(tree, x, 1, solid=False)
        if bottom:
            for x in range(3, self.w - 1, 4): self.deco(tree, x, self.h - 1, solid=False)
        for y in range(5, self.h - (2 if bottom else 0), 4):
            if any(abs(y - s) <= 1 for s in skip): continue
            if left: self.deco(tree, 1, y, solid=False)
            if right: self.deco(tree, self.w - 2, y, solid=False)


def unreachable(talk):
    # An entry can never be picked if an earlier one passes whenever it does
    # (the earlier conditions are a subset of its own).
    for i, t in enumerate(talk):
        mine = set(t.get('if') or [])
        if any(set(e.get('if') or []) <= mine for e in talk[:i]): return True
    return False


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
# 1. The royal court of Kongo, the 1520s
# ==========================================================================

def kongo():
    m = Map(44, 30, '.')
    m.woods('c13_tree', skip=(12, 13))
    m.put(42, 12, ',,'); m.put(42, 13, ',,'); m.put(43, 12, 'q'); m.put(43, 13, 'q')
    # the river (the book: Kongo lay south of the Zaire River) and its sandy bank
    m.rect(2, 22, 40, 2, ':')
    m.rect(0, 24, 44, 6, '~')
    m.rect(9, 22, 3, 3, 'v')                              # the landing stage
    # paths
    m.rect(2, 12, 41, 2, ',')
    m.rect(21, 9, 3, 13, ',')
    # the royal enclosure, the church, houses
    m.deco('c13_palace', 22, 8, half=6, up=4)
    m.deco('c13_church', 8, 8, half=3, up=3)
    m.deco('c13_hut', 34, 8, half=2, up=1)
    m.deco('c13_hut', 38, 9, half=2, up=1)
    m.deco('c13_hut', 5, 17, half=2, up=1)
    m.deco('c13_hut', 37, 17, half=2, up=1)
    m.deco('c13_granary', 30, 9)
    # cover on the river bank: bushes and stacks that block a guard's view
    for x, y in ((7, 19), (13, 18), (17, 20), (26, 19), (30, 21), (34, 19), (40, 20), (20, 16)):
        m.deco('c13_bush', x, y)
    m.deco('c13_crates', 28, 23, half=1)
    m.deco('c13_canoe', 10, 26, solid=False)
    m.deco('c13_ship', 33, 28, solid=False)
    m.who('king', 22, 10); m.who('advisor', 27, 10); m.who('missionary', 9, 10); m.who('ambassador', 17, 10)
    m.who('mother', 40, 14); m.who('boatman', 10, 22); m.who('captain', 33, 22); m.who('drummer', 14, 10)
    m.who('child', 31, 15); m.who('farmer', 5, 13); m.who('guard_k', 25, 14)
    m.put(40, 3, '*'); m.put(3, 21, '*'); m.put(24, 17, '*')
    m.put(22, 11, '@')
    m.rect(0, 12, 2, 2, 'X'); m.deco('c13_tree', 1, 13, solid=False)
    return m


KONGO_PEOPLE = {
    'king': NPC('King Nzinga Mvemba', 'c13_king', [
        T(['Welcome to Kongo, travelers. I am Nzinga Mvemba. Since 1507 I have ruled this kingdom, south of the Zaire River.',
           'I was baptized and took the name Alfonso I. With Portuguese advisors and missionaries I brought my whole kingdom to Christianity.',
           'Portugal and Kongo exchange ambassadors, and for now we deal with each other with a certain equality. But something is wrong. Speak with my court.'],
          ['!king_met'], True, {'set': ['king_met'], 'note': 'Nzinga Mvemba ruled Kongo from 1507 to 1543. He became a Christian, took the title Alfonso I, and with Portuguese advisors and missionaries brought his whole kingdom to Christianity.'}),
        T(['So you have heard it too. My own subjects are being taken and enslaved.',
           'I will try to end the slave trade and limit what the Portuguese may do in Kongo. Carry this message to my boatman at the river.',
           'Stay out of sight of the Portuguese guards on the bank. Their king does not want my words to travel without him.'],
          ['heard>=3', '!msg_carry', '!msg_sent'], True, {'set': ['msg_carry'], 'note': 'The enslavement of his subjects led Nzinga Mvemba to try to end the slave trade and limit Portuguese activities in Kongo.'}),
        T(['The boatman waits at the landing stage on the river. Keep to the bushes, away from the guards.'], ['msg_carry']),
        T(['It reached the river? Good. But the Portuguese control our trade, and every ship that carries our words to the outside world.',
           'So I will only partly succeed. Remember Kongo, travelers. Remember that we tried. And take these. They fell from the sky the day you came.'],
          ['msg_sent', '!kongo_done'], True,
          {'set': ['kongo_done'], 'shards': 2, 'fx': True, 'note': 'Nzinga Mvemba was only partially successful, because Portugal controlled Kongo\'s ability to communicate with the outside world and dominated its trade.'}),
        T(['Listen to my advisor, the missionary, my ambassador and the mothers of my towns. Then come back.'], ['king_met', '!kongo_done']),
        T(['The rift is pulling at time all along this coast. Follow it east, to Benin. Its ruler has made a choice of his own.']),
    ]),
    'advisor': NPC('Portuguese advisor', 'c13_advisor', [
        T(['I advise the king for Portugal. We built forts and trading posts along the coast. We call them factories.',
           'Our ships also need workers for the sugar plantations on the islands of Madeira and Sao Tome. So the slave trade grows, even here.'],
          ['king_met', '!heard_advisor'], True,
          {'set': ['heard_advisor'], 'add': {'heard': 1}, 'note': 'The Portuguese built factories along the African coast: forts and trading posts with resident merchants. Sugar plantations on Madeira, the Canaries and Sao Tome demanded many workers.'}),
        T(['The king wants Kongo to look like a European kingdom. Churches, titles, letters to Lisbon. It is a strange thing to watch.']),
    ]),
    'missionary': NPC('Missionary', 'c13_missionary', [
        T(['We came to convert the rulers of Benin, of Kongo and of other African kingdoms. In Kongo, members of the royal family were converted first.',
           'But some of the same ships that bring priests take Kongo\'s people away. The king sees it, and so do I.'],
          ['king_met', '!heard_missionary'], True,
          {'set': ['heard_missionary'], 'add': {'heard': 1}, 'note': 'Missionaries tried to convert the rulers of Benin, Kongo and other African kingdoms. Their major success was in Kongo, where members of the royal family were converted.'}),
        T(['The church is the newest building in the royal town. The king wants one in every town.']),
    ]),
    'ambassador': NPC('Kongo ambassador', 'c13_ambassador', [
        T(['I have been to Lisbon as the king\'s ambassador. They sent their own to us. For now we meet each other almost as equals.',
           'But to sail anywhere, I need a Portuguese ship. Our words reach the world only if Portugal carries them.'],
          ['king_met', '!heard_ambassador'], True,
          {'set': ['heard_ambassador'], 'add': {'heard': 1}, 'note': 'Portugal and Kongo exchanged ambassadors and at first dealt with each other with a certain equality.'}),
        T(['You were with the king. Let me see how much you understood about this coast.'], ['heard_ambassador', '!amb_quiz'], True,
          quiz=Q('vocab', ['Well done. Take this glowing stone. It washed up at the landing stage.'], {'set': ['amb_quiz'], 'shards': 1}, 'Not quite. Ask me again when you have thought it over.')),
        T(['South of us the Portuguese have a trading post at Luanda. In time it will become their colony of Angola.']),
    ]),
    'mother': NPC('Mother from the river towns', 'c13_mother', [
        T(['My son went to trade at the river and did not come home. He was taken and sold to a ship.',
           'The king\'s own subjects are being enslaved. Please, tell him so.'],
          ['king_met', '!heard_mother'], True,
          {'set': ['heard_mother'], 'add': {'heard': 1}, 'note': 'In Kongo the enslavement of the king\'s own subjects turned Nzinga Mvemba against the slave trade.'}),
        T(['The king listened. That is something. Thank you for carrying his word.'], ['msg_sent']),
        T(['I wait by the road every day.']),
    ]),
    'boatman': NPC('Kongo boatman', 'c13_boatman', [
        T(['The king\'s message? You got past the guards. I will take it downriver myself, as far as my canoe can go.',
           'Past that, only Portuguese ships sail. We will see whose hands it ends up in.'],
          ['msg_carry'], True, {'set': ['msg_sent'], 'clear': ['msg_carry']}),
        T(['It is on its way. Go and tell the king.'], ['msg_sent', '!kongo_done']),
        T(['The river is wide here. The big ship belongs to the Portuguese captain.']),
    ]),
    'captain': NPC('Portuguese captain', 'c13_captain', [
        T(['Every message from this king to the world goes on my ship, or on another ship of Portugal. That is how we like it.'], ['msg_carry']),
        T(['We trade for ivory, pepper, animal skins and gold. And more and more, for people.',
           'The plantations of Brazil will want many more. You will see.']),
    ]),
    'drummer': NPC('Court drummer', 'c13_drummer', [
        T(['The king holds court here every day. Merchants, priests, ambassadors. Kongo is a great kingdom.']),
    ]),
    'child': NPC('Child', 'c13_child', [
        T(['The guards walk up and down the river bank all day. They cannot see through the bushes, though!']),
    ]),
    'farmer': NPC('Farmer', 'c13_farmer', [
        T(['The Portuguese came along the coast and then up our river. At first they came only to trade.']),
    ]),
    'guard_k': NPC('Royal guard', 'c13_guardk', [
        T(['I guard the king\'s house. The men on the river bank are not ours. They are Portugal\'s.']),
    ]),
}


# ==========================================================================
# 2. Benin City, 1516
# ==========================================================================

def benin():
    m = Map(44, 30, ',')
    m.woods('c13_tree', bottom=True, skip=(15, 16))
    m.put(0, 15, 'x'); m.put(0, 16, 'x'); m.put(43, 15, 'q'); m.put(43, 16, 'q')
    m.put(1, 15, ','); m.put(1, 16, ','); m.put(42, 15, ','); m.put(42, 16, ',')
    for x, y, w, h in ((3, 20, 9, 6), (30, 21, 10, 5), (15, 23, 8, 3)):
        m.rect(x, y, w, h, '.')
    m.rect(19, 9, 7, 7, '_')                               # the palace forecourt
    m.deco('c13_beninpalace', 22, 8, half=7, up=5)
    m.deco('c13_foundry', 8, 10, half=4, up=3)
    m.deco('c13_stall_pepper', 31, 12, half=1)
    m.deco('c13_stall_cloth', 35, 12, half=1)
    m.deco('c13_stall_ivory', 39, 12, half=1)
    m.deco('c13_bronzes', 16, 10, half=1)
    m.deco('c13_pots', 4, 12)
    for x, y in ((6, 22), (34, 23), (18, 24), (26, 20)):
        m.deco('c13_tree', x, y)
    m.who('ruler', 22, 10); m.who('caster', 8, 12); m.who('caster2', 12, 12); m.who('trader', 27, 11)
    m.who('soldier', 18, 13); m.who('pepper', 31, 14); m.who('cloth', 35, 14); m.who('ivory', 39, 14)
    m.who('elder', 13, 18); m.who('missionary_b', 27, 17); m.who('courtier', 25, 9); m.who('servant', 4, 18)
    m.put(40, 3, '*'); m.put(3, 25, '*'); m.put(22, 25, '*')
    m.put(3, 16, '@')
    return m


BENIN_PEOPLE = {
    'ruler': NPC('Ruler of Benin', 'c13_ruler', [
        T(['You come from Kongo? Then you know what the slave trade does to a kingdom.',
           'Benin is at the height of its power. The Portuguese were impressed by my court, and they want to trade.',
           'So this year, 1516, I limit the slave trade from Benin. Trade with Europeans goes through me, and it is in pepper, textiles and ivory.',
           'Go to my bronze casters. Make me plaques for the palace that show what has come to our shores.'],
          ['!benin_met'], True, {'set': ['benin_met'], 'note': 'As early as 1516 the ruler of Benin limited the slave trade. For a long time most trade with Europeans was controlled directly by the king and was in pepper, textiles and ivory rather than slaves.'}),
        T(['The casters work at the foundry, on the west side of the city.'], ['benin_met', '!cast_played']),
        T(['A Portuguese soldier, in bronze, on the walls of my palace. And a trader, and your own ruler beside them.',
           'These newcomers are in our art now. Take these, and carry on east, to the Gold Coast, where a new power is rising.'],
          ['cast_played', '!benin_done'], True,
          {'set': ['benin_done'], 'shards': 2, 'fx': True, 'note': 'Images of Portuguese soldiers and traders began to appear in the bronzes of Benin and the carved ivory sculptures of other African peoples.'}),
        T(['Later rulers may give in to European pressure and the wishes of the nobles. But Benin will never make the slave trade its main source of wealth.']),
    ]),
    'caster': NPC('Master bronze caster', 'c13_caster', [
        T(['The ruler wants plaques? Then you will pour the bronze yourself. Our guild trains for years, but you can try.',
           'Pour until the mould is full to the line, and no further. Three plaques.'],
          ['benin_met', '!cast_played'], True, {'mod': 'game:cast'}),
        T(['Fine work. Take the plaques to the ruler.'], ['cast_played', '!benin_done']),
        T(['Our guild of casters works for the royal court. The best artisans always do.']),
    ]),
    'caster2': NPC('Bronze caster', 'c13_caster2', [
        T(['Benin is famous for casting bronze. The ruler honors his family with our work, and it shows his authority.']),
    ]),
    'trader': NPC('Portuguese trader', 'c13_trader', [
        T(['The king here is powerful, and his court is magnificent. We cannot force anything on him.',
           'So we trade on his terms. Pepper, cloth and ivory.'], ['!benin_met']),
        T(['A traveler with an interest in history? Let us see if you have your dates straight.'], ['benin_met', '!trader_quiz'], True,
          quiz=Q('timeline', ['Very good. Here, I found this strange stone on the road.'], {'set': ['trader_quiz'], 'shards': 1}, 'Ha. No. Come back and try again.')),
        T(['Our ships reached the Cape of Good Hope in 1487. Since then, the whole coast has opened up.']),
    ]),
    'soldier': NPC('Portuguese soldier', 'c13_soldier', [
        T(['The casters keep staring at me and my helmet. They say I will end up in bronze.']),
    ]),
    'pepper': NPC('Pepper seller', 'c13_seller1', [
        T(['Pepper for the Portuguese. They pay well, and the king takes his share.']),
    ]),
    'cloth': NPC('Cloth seller', 'c13_seller2', [
        T(['Textiles from our looms. The Europeans buy cloth here, not only gold and ivory.']),
    ]),
    'ivory': NPC('Ivory carver', 'c13_carver', [
        T(['I carve ivory. Lately the Portuguese order saltcellars, little containers with Portuguese soldiers carved round the base.',
           'Things like this show two cultures meeting. The ruler gets my best pieces, of course.'],
          None, False, {'note': 'West African craftsmen carved ivory saltcellars with Portuguese soldiers on them, objects that show the contact of European and African cultures.'}),
    ]),
    'elder': NPC('Elder of the city', 'c13_elder', [
        T(['Benin traces its beginnings to the city of Ife, and to the Yoruba peoples who are our neighbors.',
           'But Benin became a kingdom of its own, with its own way of ruling and its own art.'],
          None, False, {'note': 'Benin traced its origins to the city of Ife and to the Yoruba peoples, but became a separate kingdom with its own political and artistic traditions, especially bronze casting.'}),
    ]),
    'missionary_b': NPC('Missionary', 'c13_missionary', [
        T(['I came to convert the ruler of Benin, as my brothers did in Kongo. He listens politely. That is all.']),
    ]),
    'courtier': NPC('Courtier', 'c13_courtier', [
        T(['The ruler surrounds himself with ritual and splendor. It reminds everyone who holds power here.']),
    ]),
    'servant': NPC('Foundry worker', 'c13_worker', [
        T(['We melt the metal in that furnace. Hot work, all day long.']),
    ]),
}


# ==========================================================================
# 3. Kumasi, about 1700
# ==========================================================================

def kumasi():
    m = Map(44, 30, '.')
    m.woods('c13_tree', bottom=True, skip=(15, 16))
    m.put(0, 15, 'x'); m.put(0, 16, 'x'); m.put(43, 15, 'q'); m.put(43, 16, 'q')
    m.rect(1, 15, 42, 2, ',')
    m.rect(16, 9, 13, 10, ',')                              # the council ground
    m.rect(21, 2, 3, 7, ',')
    m.deco('c13_stool', 22, 11, half=1)
    for x, y in ((8, 7), (15, 6), (30, 6), (37, 7), (7, 22), (37, 22)):
        m.deco('c13_asantehouse', x, y, half=3, up=2)
    m.deco('c13_loom', 13, 22, half=1)
    m.deco('c13_yams', 27, 19, half=1); m.deco('c13_yams', 31, 19, half=1)
    m.deco('c13_drums', 17, 19, half=1)
    m.deco('c13_kola', 32, 13)
    for x, y in ((22, 23), (29, 26), (4, 10)):
        m.deco('c13_tree', x, y)
    m.who('osei', 24, 12); m.who('elder_k', 19, 12); m.who('weaver', 15, 22)
    m.who('chief1', 4, 13); m.who('chief2', 40, 11); m.who('chief3', 11, 26); m.who('chief4', 34, 26)
    m.who('kola', 33, 14); m.who('dutch', 38, 18); m.who('festival', 29, 21); m.who('goldsmith', 10, 10)
    m.put(3, 3, '*'); m.put(41, 27, '*'); m.put(20, 27, '*')
    m.put(3, 16, '@')
    return m


def CHIEF(name, sprite, key, seat, lines):
    return NPC(name, sprite, [
        T(lines + ['I will walk with you to the golden stool. Lead the way.'], ['osei_met', '!follow_' + key], True,
          {'set': ['follow_' + key]}),
        T(['I am right behind you. Take me to the stool.'], ['follow_' + key, '!seated_' + key]),
        T(['My clan keeps its own ways, and the asantehene is above us all. That is the union.'], ['seated_' + key]),
        T(['The Oyoko have grown strong. Everyone talks about their leader.']),
    ], seat=seat, follow=key)


KUMASI_PEOPLE = {
    'osei': NPC('Osei Tutu', 'c13_osei', [
        T(['I am Osei Tutu, of the Oyoko clan of the Akan people. Kumasi lies between the coast and the trading towns of the north, in a land of gold and kola nuts.',
           'There are at least twenty small Akan states here, each built on its clans. Divided, we are weak.',
           'I will be asantehene, the supreme civil and religious leader of a union of all the clans. The golden stool is its symbol.',
           'Bring four clan chiefs to the stool. Their towns keep their own affairs, but they will sit together in an all-Asante council.'],
          ['!osei_met'], True, {'set': ['osei_met'], 'note': 'Osei Tutu of the Oyoko clan created the title asantehene, the supreme civil and religious leader of the Asante. His golden stool became the symbol of a union of the Akan clans.'}),
        T(['Find the chiefs. One lives west of the town, one east, and two to the south.'], ['osei_met', '!council_done', 'clans<4']),
        T(['Four clans sit at the stool. The council will advise me, and unity will overcome the old clan divisions.',
           'Now a union needs a cloth worthy of it. Go to the weaver by the loom.'],
          ['clans>=4', '!council_done'], True,
          {'set': ['council_done'], 'note': 'An all-Asante council advised the ruler, and an ideology of unity was used to overcome the traditional clan divisions.'}),
        T(['The weaver is waiting by the loom.'], ['council_done', '!kente_played']),
        T(['That is kente fit for the asantehene. By 1700 the Dutch on the coast will see that a new power has risen here, and they will deal with us directly.',
           'But be warned. Our muskets come from the coast, and they are paid for in captives. Go and see the coast for yourselves.'],
          ['kente_played', '!kumasi_done'], True,
          {'set': ['kumasi_done'], 'shards': 2, 'fx': True, 'note': 'Asante controlled the gold fields and the trade routes. With firearms and a constant supply of prisoners to be sold as slaves, it was the dominant state of the Gold Coast until the 1820s.'}),
        T(['El Mina fort is on the coast, past the eastern road. Go carefully.']),
    ]),
    'elder_k': NPC('Council elder', 'c13_elderk', [
        T(['A union of clans needs people who know the wider world. Let me test you.'], ['council_done', '!elder_quiz'], True,
          quiz=Q('region', ['You know your map. Take this, it glows like the stool itself.'], {'set': ['elder_quiz'], 'shards': 1}, 'Not quite. Come and try again.')),
        T(['Clans are traced through the mother here, as among all the Akan peoples.']),
    ]),
    'weaver': NPC('Kente weaver', 'c13_weaver', [
        T(['Cloth for the asantehene? Then the colors must mean the right things.',
           'Blue is peacefulness. Silver is purity. Red is sacrifice. Some patterns are only for the king. Weave the strips I ask for.'],
          ['council_done', '!kente_played'], True, {'mod': 'game:kente'}),
        T(['Most of my thread is local cotton. The silk comes by trade, from the Europeans or across the Sahara, and so do some new dyes.'],
          None, False, {'note': 'Kente cloth was usually woven from local cotton. Silk came by trade with Europeans or across the Sahara. Blue meant peacefulness, silver purity, red sacrifice, and some patterns were for the king alone.'}),
    ]),
    'chief1': CHIEF('Chief of the western towns', 'c13_chief1', 'c1', [21, 13],
                    ['The Oyoko want us all under one stool? Our clans have always been separate.']),
    'chief2': CHIEF('Chief of the eastern towns', 'c13_chief2', 'c2', [23, 14],
                    ['Since 1650 the Oyoko have had firearms. With them, they could take our towns. Better to join.']),
    'chief3': CHIEF('Chief of the southern towns', 'c13_chief3', 'c3', [20, 14],
                    ['If my clan keeps its own affairs, I can accept one ruler over all of us.']),
    'chief4': CHIEF('Chief of the gold towns', 'c13_chief4', 'c4', [24, 14],
                    ['Our gold fields are the richest around Kumasi. A union could control the trade routes.']),
    'kola': NPC('Kola trader', 'c13_kola', [
        T(['Kola nuts and gold. That is Kumasi. The traders of the north come for both.']),
    ]),
    'dutch': NPC('Dutch trader', 'c13_dutch', [
        T(['The Dutch hold El Mina fort now. We want gold, and more and more, captives.',
           'Gold is still sent to the coast. But by the end of this century, slaves make up almost two-thirds of Asante\'s trade.'],
          None, False, {'note': 'Gold remained a major export of Asante, but by the end of the seventeenth century slaves made up almost two-thirds of its trade.'}),
    ]),
    'festival': NPC('Yam festival dancer', 'c13_dancer', [
        T(['The annual yam harvest festival! It is when the ruler shows all his power and authority.']),
    ]),
    'goldsmith': NPC('Goldsmith', 'c13_goldsmith', [
        T(['Gold is the wealth of this land. The coast is even called the Gold Coast by the Europeans.']),
    ]),
}


# ==========================================================================
# 4. El Mina, on the Gold Coast, the 1700s
# ==========================================================================

def elmina():
    m = Map(44, 30, '.')
    m.woods('c13_palm', skip=(12, 13))
    m.put(0, 12, 'x'); m.put(0, 13, 'x'); m.put(1, 12, ','); m.put(1, 13, ',')
    m.put(43, 12, 'X'); m.put(43, 13, 'X'); m.put(42, 12, 'X'); m.put(42, 13, 'X')
    m.rect(2, 17, 40, 7, ':')
    m.rect(0, 24, 44, 6, '~')
    m.rect(2, 12, 18, 2, ',')
    m.rect(20, 10, 4, 9, ',')
    m.rect(20, 22, 4, 3, 'v'); m.put(21, 24, 'qq')        # the jetty, out to sea
    m.deco('c13_fort', 22, 9, half=9, up=7)
    m.deco('c13_canoe', 9, 22); m.deco('c13_canoe', 33, 22); m.deco('c13_canoe', 37, 21)
    m.deco('c13_nets', 13, 20)
    m.deco('c13_crates', 29, 15, half=1)
    for x, y in ((5, 16), (39, 15), (16, 22), (28, 22)):
        m.deco('c13_palm', x, y)
    m.who('baquaqua', 22, 15); m.who('equiano', 26, 19); m.who('factor', 17, 11); m.who('agent', 30, 12)
    m.who('merchant', 10, 15); m.who('clerk', 36, 10); m.who('fisher', 6, 20)
    m.put(3, 21, '*'); m.put(40, 4, '*'); m.put(40, 22, '*')
    m.put(3, 13, '@')
    return m


BAQ = ('O the loathsomeness and filth of that horrible place will never be effaced from my memory.')

ELMINA_PEOPLE = {
    'baquaqua': NPC('A voice in the rift: Baquaqua', 'c13_baquaqua', [
        T(['Travelers. You can hear me? The rift carries voices. I am Mahommah Gardo Baquaqua. I was born in Djougou, far inland, and I am a Muslim.',
           'Around 1845 I was sold into the Atlantic slave trade, carried to Brazil, and later to New York. With the help of abolitionists I escaped to Boston.',
           'In 1854 I wrote my life down, so that people would understand. Help me show them the whole system. Mark the map.'],
          ['!baq_met'], True, {'set': ['baq_met'], 'note': 'Mahommah Gardo Baquaqua, a Muslim from Djougou, was sold into the Atlantic slave trade around 1845, taken to Brazil and then New York, escaped to Boston with abolitionists, and published his autobiography in 1854.'}),
        T(['Show how the trade went round the ocean. Every leg of it.'], ['baq_met', '!map_played'], True, {'mod': 'game:map'}),
        T(['Now they can see it. Here is what I wrote about the ship:',
           '"' + BAQ + '"',
           'Let anyone who favors slavery take the slave\'s place in that hold for one voyage. If they do not come out abolitionists, I have nothing more to say.',
           'There is another voice here. Listen for it near the water.'],
          ['map_played', '!baq_told'], True, {'set': ['baq_told'], 'note': 'Baquaqua wrote that anyone who favored slavery should take the slave\'s position in the hold of a slave ship for one voyage. If they did not come out abolitionists, he had nothing more to say.'}),
        T(['We do not know if I ever saw Africa again. But my story stands for millions.']),
    ]),
    'equiano': NPC('A voice in the rift: Equiano', 'c13_equiano', [
        T(['I am Olaudah Equiano. I wrote that I am an Ibo, from what you call eastern Nigeria. In 1756 my sister and I were kidnapped and sold to British traders.',
           'When I was carried on board, I thought I had entered a world of bad spirits. I was put below the decks, and I wished for death.',
           'I was taken to the West Indies, then Virginia. A Quaker merchant in Philadelphia let me buy my freedom. In England I joined the fight to end the slave trade.',
           'My book came out in 1789. Some now ask whether I was really born in Africa. But many people read it, and it changed minds. Go to Palmares, across the sea.'],
          ['baq_told', '!equiano_heard'], True,
          {'set': ['equiano_heard'], 'shards': 1, 'note': 'Olaudah Equiano said he was an Ibo, kidnapped in 1756. He bought his freedom, joined the movement to end slavery in England, and published his story in 1789. Some historians question where he was born.'}),
        T(['The jetty leads out to sea. Across it lies Brazil, and a kingdom that refused to be enslaved.']),
    ], showIf='baq_told'),
    'factor': NPC('Dutch company agent', 'c13_factor', [
        T(['The Portuguese built El Mina in 1482, in the heart of the gold region, with the consent of the local rulers. We Dutch seized it in 1637.'],
          ['!factor_met'], False, {'set': ['factor_met'], 'note': 'The Portuguese built El Mina in 1482 in the gold-producing region. The Dutch seized it in 1637.'}),
        T(['You ask good questions. Do you understand why all this happened?'], ['baq_met', '!factor_quiz'], True,
          quiz=Q('cause', ['Sharp. Take this, it has been glowing in my desk for days.'], {'set': ['factor_quiz'], 'shards': 1}, 'No. Think it through and ask me again.')),
        T(['We pay the local rulers in iron bars, brass rings and cowrie shells. Without their consent we could not stay a week.']),
    ]),
    'agent': NPC('English company agent', 'c13_agent', [
        T(['I serve the Royal African Company, chartered in the 1660s so that England could have its own source of slaves for Barbados, Jamaica and Virginia.',
           'In negotiations, the Africans here keep telling us that "the country belongs to them." My employers complain of it.'],
          None, False, {'note': 'The English Royal African Company was chartered in the 1660s. In 1784 English merchants on the Gold Coast complained that Africans insisted "the country belongs to them."'}),
    ]),
    'merchant': NPC('Gold Coast merchant', 'c13_merchant', [
        T(['Both Europeans and Africans are in this trade. Rulers inland send captives to the coast. They buy guns with them.',
           'Then the guns win wars that bring more captives. Some call it the gun and slave cycle.'],
          None, False, {'note': 'In the gun and slave cycle, firearms let states expand over their neighbors, producing captives that were traded for more guns.'}),
    ]),
    'clerk': NPC('Sick company clerk', 'c13_clerk', [
        T(['Fever again. For us Europeans this coast is a graveyard. Fewer than one in ten of the company\'s men ever go home.',
           'But at least we chose to come here. The captives in the fort had no choice at all.'],
          None, False, {'note': 'Fewer than 10 percent of Royal African Company employees who went to Africa returned to England. Some Europeans had a choice. The enslaved Africans had none.'}),
    ]),
    'fisher': NPC('Fisher', 'c13_fisher', [
        T(['Between 1450 and 1850, they say, about twelve million people were shipped from this coast and others like it. One in ten or more died on the ships.']),
    ]),
}


# ==========================================================================
# 5. Palmares, in Brazil, the 1690s
# ==========================================================================

def palmares():
    m = Map(44, 30, '.')
    m.rect(0, 0, 44, 3, 'M')
    m.woods('c13_tree', top=False, bottom=True, skip=(20, 21))
    m.put(0, 20, 'x'); m.put(0, 21, 'x'); m.rect(1, 20, 4, 2, ',')
    m.rect(5, 19, 34, 4, ',')
    m.rect(20, 8, 4, 12, ',')
    # the palisade of the main village, with gaps for the gates
    for x, y in ((8, 7), (11, 7), (14, 7), (30, 7), (33, 7), (36, 7), (8, 15), (36, 15)):
        m.deco('c13_palisade', x, y, half=1)
    for x, y in ((11, 11), (17, 12), (28, 12), (34, 11), (13, 25), (31, 25)):
        m.deco('c13_hut', x, y, half=2, up=1)
    m.deco('c13_watch', 39, 5, half=1, up=1)
    m.deco('c13_fields', 27, 17, solid=False)
    m.deco('c13_drums', 25, 9, half=1)
    for x, y in ((5, 5), (41, 18), (6, 26), (21, 26)):
        m.deco('c13_tree', x, y)
    m.who('zumbi', 22, 10); m.who('elder_p', 16, 9); m.who('lookout', 39, 7); m.who('newcomer', 4, 22)
    m.who('mother_p', 9, 17); m.who('brother', 34, 17); m.who('kid_p', 26, 22)
    m.put(3, 5, '*'); m.put(41, 26, '*'); m.put(28, 26, '*')
    m.put(22, 24, 'G')
    m.put(4, 21, '@')
    m.rect(42, 20, 2, 2, 'X'); m.deco('c13_tree', 42, 21, solid=False)
    return m


PALMARES_PEOPLE = {
    'zumbi': NPC('Zumbi, king of Palmares', 'c13_zumbi', [
        T(['You crossed the ocean to find us? Welcome to Palmares. We are people who ran from slavery, and we built a kingdom of our own.',
           'Five main villages, eight or ten thousand people. For almost a century the Portuguese and the Dutch have sent armies to destroy us.',
           'Another expedition is coming now. Help us hold all five villages.'],
          ['!zumbi_met'], True, {'set': ['zumbi_met'], 'note': 'Palmares was an enormous kingdom of runaway slaves in seventeenth-century Brazil, with five main villages and perhaps 8,000 to 10,000 people. Its leadership was Angolan.'}),
        T(['Watch every road. Send the defenders where the soldiers come.'], ['zumbi_met', '!defend_played'], True, {'mod': 'game:defend'}),
        T(['The villages hold! Not one fell today.',
           'I know they will come again. One day I will fall, and Palmares with me. But we were free, and people will remember.',
           'Take these. And look at the rift, south of the village. It is wide open now.'],
          ['defend_played', '!palmares_done'], True,
          {'set': ['palmares_done'], 'shards': 2, 'fx': True, 'note': 'Palmares resisted Portuguese and Dutch attempts to destroy it for a century, until its last king, Zumbi, was killed in 1694.'}),
        T(['Go well, travelers. Tell the world about Palmares.']),
    ]),
    'elder_p': NPC('Elder from Angola', 'c13_elderp', [
        T(['Many of us here came from Angola, and our leaders are Angolan. On the ships, people from many lands were mixed together.',
           'We could not bring our priests or temples. But we brought our ideas, our languages and our memories.'],
          ['!elderp_met'], False, {'set': ['elderp_met'], 'note': 'The Middle Passage did not strip Africans of their culture. They arrived in the Americas keeping their languages, beliefs, artistic traditions and memories.'}),
        T(['Will you answer an old man\'s questions?'], ['zumbi_met', '!elderp_quiz'], True,
          quiz=Q('vocab', ['Good. You listened. Take this.'], {'set': ['elderp_quiz'], 'shards': 1}, 'Not yet. Come back to me.')),
        T(['On the ships, people from many lands were mixed together. Here we made one people again.']),
    ]),
    'lookout': NPC('Lookout', 'c13_lookout', [
        T(['From the tower I can see the roads to all five villages. When soldiers come, the drums tell everyone.']),
    ]),
    'newcomer': NPC('Runaway, just arrived', 'c13_newcomer', [
        T(['I ran from a sugar plantation. Three nights in the forest. They said if I could reach Palmares, I would be free.',
           'People were running away even in the first years. As early as 1508, runaways disrupted the roads on Hispaniola.'],
          None, False, {'note': 'Resistance was present wherever slaves were held. As early as 1508, African runaways disrupted communications on Hispaniola.'}),
    ]),
    'mother_p': NPC('Mother of Palmares', 'c13_motherp', [
        T(['My children were born here, free. On the plantations, families could be split up by a sale or a master\'s whim.']),
    ]),
    'brother': NPC('Man from Bahia', 'c13_brother', [
        T(['In the towns, many Africans became Catholics and joined Black brotherhoods, some organized by where in Africa they came from.',
           'Others keep the old gods. Yoruba ways live on in Brazil, and in other places people mix the new faith with the old.'],
          None, False, {'note': 'Africans in the Americas formed Black Catholic brotherhoods. Candomble (Yoruba) in Brazil, vodun (Aja) in Haiti and obeah in the Caribbean kept African religious ideas alive.'}),
    ]),
    'kid_p': NPC('Child of Palmares', 'c13_kidp', [
        T(['Zumbi is the bravest person in the whole world. Even the soldiers are scared of him.']),
    ]),
}


# ==========================================================================
# Areas
# ==========================================================================

def area(m, people, **a):
    c13 = dict(a.pop('c13', {}))
    c13['decor'] = m.decor
    c13['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c13['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c13'] = c13
    return a


AREAS = {
    'kongo': area(kongo(), KONGO_PEOPLE,
        name='The court of Kongo, 1520s', sub='South of the Zaire River', birds={'sprite': 'gull', 'n': 2}, ambient='leaves',
        scrolls=[
            'Beginning in the sixteenth century the Atlantic Ocean became an "inland sea" linking Africa, Europe and the Americas. Before 1800, at least twice as many Africans as Europeans crossed it.',
            'Portuguese ships pushed down the west African coast and reached the Cape of Good Hope in 1487.',
            'The Portuguese set up a trading post at Luanda, south of Kongo. A settlement founded there in the 1570s became the base of their colony of Angola.'],
        exits={
            'q': {'to': 'benin', 'at': 'x', 'name': 'Road to Benin', 'if': ['kongo_done'], 'locked': 'The king of Kongo still needs your help.',
                  'travel': 'North along the coast...\n\nThe rift slips back a few years. Benin City, 1516.'}},
        c13={'guards': [
                {'path': [[4, 19], [24, 19]], 'speed': 20},
                {'path': [[22, 21], [40, 21]], 'speed': 24},
                {'path': [[32, 15], [32, 21]], 'speed': 18}],
             'safe': [22, 13]}),
    'benin': area(benin(), BENIN_PEOPLE,
        name='Benin City, 1516', sub='A kingdom at the height of its power', ambient='dust',
        scrolls=[
            'The Portuguese were not powerful enough to force their will on the larger West African states. Most of their forts were built with the consent of local rulers.',
            'The slave trade grew after 1550 as Brazil\'s plantations developed. By 1600 it was the main trade on the African coast.',
            'In the 1720s King Agaja of Dahomey, a kingdom of the Fon people centered at Abomey, seized the port of Whydah. His armies included a regiment of women.'],
        exits={
            'x': {'to': 'kongo', 'at': 'q', 'name': 'Road to Kongo', 'travel': 'South along the coast...\n\nKongo, the 1520s.'},
            'q': {'to': 'kumasi', 'at': 'x', 'name': 'Road to Kumasi', 'if': ['benin_done'], 'locked': 'The ruler of Benin has asked something of you first.',
                  'travel': 'West, into the forests of the Gold Coast...\n\nThe rift carries you forward almost two hundred years. Kumasi, about 1700.'}},
        c13={'cast': True}),
    'kumasi': area(kumasi(), KUMASI_PEOPLE,
        name='Kumasi, about 1700', sub='Land of gold and kola nuts', birds={'sprite': 'gull', 'n': 1}, ambient='leaves',
        scrolls=[
            'Some historians speak of a gun and slave cycle: firearms let states expand over their neighbors, producing captives who were traded for more guns.',
            'Despite the protests of legal scholars like Ahmad Baba of Timbuktu (1556-1627) against enslaving Muslims, many Sudanic states enslaved both pagan and Muslim captives.',
            'In the Yoruba state of Oyo, a governing council shared power with the ruler. Oyo\'s cavalry and archers made it strong.'],
        exits={
            'x': {'to': 'benin', 'at': 'q', 'name': 'Road to Benin', 'travel': 'Back east...\n\nBenin City, 1516.'},
            'q': {'to': 'elmina', 'at': 'x', 'name': 'Road to the coast', 'if': ['kumasi_done'], 'locked': 'Osei Tutu has not finished with you yet.',
                  'travel': 'South to the sea...\n\nEl Mina fort, on the Gold Coast. The 1700s.'}},
        c13={'stool': [22, 13]}),
    'elmina': area(elmina(), ELMINA_PEOPLE,
        name='El Mina, the 1700s', sub='A fort on the Gold Coast', birds={'sprite': 'gull', 'n': 3}, tint=[0x30284a, 0.1],
        scrolls=[
            'The eighteenth century was the great age of the Atlantic slave trade. More than 7 million people, over 80 percent of all those shipped, were taken between 1700 and 1800.',
            'Brazil received perhaps 42 percent of all the Africans who reached the Americas. Jamaica and St. Domingue (Haiti) each took more than a million.',
            'In a triangular trade, slaves were carried to the Americas, sugar and tobacco to Europe, and European goods back to Africa.'],
        exits={
            'x': {'to': 'kumasi', 'at': 'q', 'name': 'Road to Kumasi', 'travel': 'Inland, back to the forest...\n\nKumasi.'},
            'q': {'to': 'palmares', 'at': 'x', 'name': 'Across the ocean', 'step': [0, -1], 'if': ['equiano_heard'], 'locked': 'The voices on this beach still have something to tell you.',
                  'travel': 'West across the Atlantic, the way millions were taken against their will...\n\nThe rift drops you in Brazil, in the 1690s. A free kingdom.'}},
        c13={'ghosts': ['baquaqua', 'equiano']}),
    'palmares': area(palmares(), PALMARES_PEOPLE,
        name='Palmares, 1690s', sub='A kingdom of runaways in Brazil', ambient='fireflies', birds={'sprite': 'gull', 'n': 1},
        scrolls=[
            'In 1835 in Bahia, Muslim Yoruba and Hausa slaves organized the largest slave rebellion in Brazil.',
            'The slave revolt in the French Caribbean ended with the independence of Haiti in 1804. The Amistad revolt of 1839 went to the United States Supreme Court.',
            'Rousseau and Adam Smith wrote against slavery. Led by John Wesley and William Wilberforce, Britain abolished its slave trade in 1807. Brazil ended slavery in 1888.'],
        exits={'x': {'to': 'elmina', 'at': 'q', 'name': 'Back across the ocean', 'travel': 'East across the Atlantic...\n\nEl Mina, the Gold Coast.'}},
        c13={'defend': True}),
}


QUESTS = [
    {'id': 'kongo', 'title': 'The King of Kongo', 'steps': [
        {'text': 'Meet King Nzinga Mvemba', 'done': 'king_met', 'go': {'area': 'kongo', 'npc': 'king'}},
        {'text': 'Hear 3 voices of the court', 'done': 'heard>=3', 'go': {'area': 'kongo', 'npc': ['advisor', 'missionary', 'ambassador', 'mother']}},
        {'text': 'Get past the guards to the boatman', 'done': 'msg_sent', 'go': {'area': 'kongo', 'npc': 'boatman'}},
        {'text': 'Tell the king what happened', 'done': 'kongo_done', 'go': {'area': 'kongo', 'npc': 'king'}}]},
    {'id': 'benin', 'title': 'The Bronzes of Benin', 'start': 'kongo_done', 'steps': [
        {'text': 'Meet the ruler of Benin', 'done': 'benin_met', 'go': {'area': 'benin', 'npc': 'ruler'}},
        {'text': 'Cast 3 plaques at the foundry', 'done': 'cast_played', 'go': {'area': 'benin', 'npc': 'caster'}},
        {'text': 'Show the plaques to the ruler', 'done': 'benin_done', 'go': {'area': 'benin', 'npc': 'ruler'}}]},
    {'id': 'asante', 'title': 'The Golden Stool', 'start': 'benin_done', 'steps': [
        {'text': 'Meet Osei Tutu in Kumasi', 'done': 'osei_met', 'go': {'area': 'kumasi', 'npc': 'osei'}},
        {'text': 'Lead 4 clan chiefs to the stool', 'done': 'clans>=4', 'go': {'area': 'kumasi', 'npc': ['chief1', 'chief2', 'chief3', 'chief4']}},
        {'text': 'Tell Osei Tutu the council sits', 'done': 'council_done', 'go': {'area': 'kumasi', 'npc': 'osei'}},
        {'text': 'Weave kente for the asantehene', 'done': 'kente_played', 'go': {'area': 'kumasi', 'npc': 'weaver'}},
        {'text': 'Show the kente to Osei Tutu', 'done': 'kumasi_done', 'go': {'area': 'kumasi', 'npc': 'osei'}}]},
    {'id': 'coast', 'title': 'Voices on the Coast', 'start': 'kumasi_done', 'steps': [
        {'text': 'Find the voice at El Mina fort', 'done': 'baq_met', 'go': {'area': 'elmina', 'npc': 'baquaqua'}},
        {'text': 'Mark the map of the Atlantic trade', 'done': 'baq_told', 'go': {'area': 'elmina', 'npc': 'baquaqua'}},
        {'text': 'Listen to the second voice', 'done': 'equiano_heard', 'go': {'area': 'elmina', 'npc': 'equiano'}}]},
    {'id': 'palmares', 'title': 'Palmares', 'start': 'equiano_heard', 'steps': [
        {'text': 'Cross the ocean and meet Zumbi', 'done': 'zumbi_met', 'go': {'area': 'palmares', 'npc': 'zumbi'}},
        {'text': 'Defend the five villages', 'done': 'defend_played', 'go': {'area': 'palmares', 'npc': 'zumbi'}},
        {'text': 'Talk to Zumbi', 'done': 'palmares_done', 'go': {'area': 'palmares', 'npc': 'zumbi'}}]},
    {'id': 'rift', 'title': 'Close the Rift', 'start': 'kongo_done', 'steps': [
        {'text': 'Collect 15 time shards', 'done': 'shards>=15', 'go': {'shards': True}},
        {'text': 'Enter the rift at Palmares', 'done': 'never', 'go': {'area': 'palmares', 'npc': 'gate'}}]},
]


# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

VOCAB = [
    ('Atlantic system', 'Network of trade linking Africa, Europe and the Americas'),
    ('Factories', 'Portuguese forts and trading posts with resident merchants'),
    ('El Mina', 'Portuguese fort of 1482 in the gold region, seized by the Dutch'),
    ('Nzinga Mvemba', 'Christian king of Kongo, also called Alfonso I'),
    ('Luanda', 'Portuguese post south of Kongo, base of the colony of Angola'),
    ('Middle Passage', 'The slave voyage from Africa to the Americas'),
    ('Indies piece', 'Spanish unit of value: one healthy man, others as fractions'),
    ('Royal African Company', 'English company chartered in the 1660s for the slave trade'),
    ('Triangular trade', 'Slaves to America, sugar and tobacco to Europe, goods to Africa'),
    ('Gun and slave cycle', 'Guns won captives, and captives were traded for more guns'),
    ('Asante', 'Akan empire around Kumasi, the strongest state of the Gold Coast'),
    ('Osei Tutu', 'Oyoko leader who united the Asante clans'),
    ('Asantehene', 'Asante ruler: supreme civil and religious leader'),
    ('Golden stool', 'Symbol of the union of the Asante clans'),
    ('Kente cloth', 'Asante cloth whose colors and patterns carry meanings'),
    ('Benin', 'Kingdom famous for bronze casting, with roots in Ife'),
    ('Dahomey', 'Fon kingdom at Abomey that seized the port of Whydah in 1727'),
    ('Usman Dan Fodio', 'Fulani scholar whose 1804 jihad created the Sokoto state'),
    ('Cape Colony', 'Dutch East India Company colony at the Cape, founded 1652'),
    ('Great Trek', 'Boer move north after Britain abolished slavery in 1834'),
    ('Shaka', 'Zulu leader who reorganized his forces into regiments'),
    ('Mfecane', 'Wars of crushing and wandering as Zulu power spread'),
    ('Saltwater slaves', 'Enslaved people born in Africa'),
    ('Creole slaves', 'Enslaved people born in the Americas'),
    ('Manumission', 'The voluntary freeing of slaves'),
    ('Palmares', 'Kingdom of runaway slaves in Brazil, with five main villages'),
    ('Maroons', 'Runaway slaves who formed free communities, as in Suriname'),
    ('Candomble', 'African religious practices in Brazil, mainly Yoruba'),
    ('Vodun', 'African religious practices of slaves\' descendants in Haiti'),
    ('Obeah', 'African religious practices in the English and French Caribbean'),
    ('William Wilberforce', 'British leader of the movement that ended the slave trade'),
    ('Econocide', 'Calling the end of the slave trade economic suicide'),
]

TIMELINE = [
    ('First slaves taken to Portugal', 1441),
    ('Portuguese build El Mina', 1482),
    ('Portuguese reach the Cape', 1487),
    ('Nzinga Mvemba becomes king', 1507),
    ('Benin limits the slave trade', 1516),
    ('Dutch seize El Mina', 1637),
    ('Cape Colony founded', 1652),
    ('Zumbi of Palmares killed', 1694),
    ('Osei Tutu dies', 1717),
    ('Dahomey seizes Whydah', 1727),
    ('Equiano is kidnapped', 1756),
    ('Equiano publishes his book', 1789),
    ('Haiti becomes independent', 1804),
    ('Britain ends its slave trade', 1807),
    ('Shaka is assassinated', 1828),
    ('Largest revolt in Bahia', 1835),
    ('Amistad revolt', 1839),
    ('Baquaqua publishes his life', 1854),
    ('Brazil abolishes slavery', 1888),
]

REGIONS = [
    ('El Mina fort', 'West Africa'), ('Benin bronzes', 'West Africa'), ('Asante golden stool', 'West Africa'),
    ('Dahomey', 'West Africa'), ('Sokoto caliphate', 'West Africa'), ('Kumasi', 'West Africa'),
    ('Kingdom of Kongo', 'Central Africa'), ('Nzinga Mvemba', 'Central Africa'), ('Luanda', 'Central Africa'),
    ('Zanzibar cloves', 'East Africa'), ('Buganda', 'East Africa'), ('Swahili coast', 'East Africa'),
    ('Cape Colony', 'Southern Africa'), ('Great Trek', 'Southern Africa'), ('Shaka and the Zulu', 'Southern Africa'),
    ('Palmares', 'The Americas'), ('Candomble', 'The Americas'), ('Suriname Maroons', 'The Americas'), ('Vodun', 'The Americas'),
    ('Royal African Company', 'Europe'), ('Liverpool slave ships', 'Europe'), ('William Wilberforce', 'Europe'),
]

CAUSE = [
    ('Sugar plantations spread to Madeira and Sao Tome', 'Demand grew for enslaved African workers'),
    ('Brazil\'s plantations developed after 1550', 'The slave trade grew in volume and complexity'),
    ('Portugal was not strong enough to force West Africa', 'Forts were built with the consent of local rulers'),
    ('Nzinga Mvemba\'s subjects were being enslaved', 'He tried to end the slave trade and limit Portugal'),
    ('Portugal controlled Kongo\'s trade and contacts', 'Nzinga Mvemba was only partly successful'),
    ('The Dutch seized El Mina in 1637', 'The Dutch became major competitors of Portugal'),
    ('England wanted slaves for Barbados and Jamaica', 'The Royal African Company was chartered'),
    ('Firearms let states conquer their neighbors', 'More captives were sold to buy more guns'),
    ('Osei Tutu linked the clans under the golden stool', 'The Asante became one powerful state'),
    ('The ruler of Benin limited the slave trade', 'Benin traded mostly pepper, textiles and ivory'),
    ('Britain abolished slavery in 1834', 'Boers left on the Great Trek'),
    ('Shaka built regiments with short stabbing spears', 'The Zulu set off the Mfecane'),
    ('Ex-slaves like Equiano published their stories', 'Public opinion turned against slavery'),
    ('Britain abolished its slave trade in 1807', 'The British navy pressed others to stop the trade'),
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
        {'bg': 'sea', 'time': 'dawn', 'title': '1450 - 1850', 'sub': 'Africa and the Atlantic',
         'cam': {'from': [140, 100, 1.2], 'to': [320, 100, 1.2], 'dur': 10000},
         'props': [PR('ship', 300, id='ship', flip=True)],
         'lines': [
             {'text': 'Portuguese ships work their way down the coast of Africa. They build forts, trade for gold, ivory and pepper.'},
             {'text': 'Soon the Atlantic becomes an inland sea, and the ships begin to carry people. About twelve million, in four hundred years.'}]},
        {'bg': 'court', 'time': 'gold', 'title': 'The 1520s', 'sub': 'The kingdom of Kongo', 'cut': 'wipe',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.1], 'dur': 8000},
         'actors': [A('c13_king', 240, id='king'), A('c13_advisor', 290, id='adv', flip=True), A('c13_guardk', 190, id='g')],
         'lines': [
             {'text': 'In Kongo, a Christian king watches his own people being taken away. He decides to fight it.'},
             {'text': 'And the trade is tearing at time itself. The heroes fall out of the rift beside his throne.',
              'do': [B(0, 'flash', color=0xc9b8ff)]}]},
    ],
    'outro': [
        {'bg': 'sea', 'time': 'dusk', 'title': '1807 - 1888', 'sub': 'The end of the trade',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 9000},
         'props': [PR('ship', 240, id='ship')],
         'lines': [
             {'text': 'Writers like Baquaqua and Equiano, and people who resisted, like those of Palmares, turn opinion against the trade.'},
             {'text': 'Britain ends its slave trade in 1807. The last slavery in the Americas ends in Brazil in 1888. The memory remains.'}]},
        {'bg': 'plain', 'time': 'night', 'weather': 'stars',
         'cam': {'from': [240, 100, 1.1], 'to': [240, 90, 1.25], 'dur': 4000},
         'props': [PR('rift', 240, id='rift', y=82, open=True)],
         'actors': [dict(h, hidden=False) for h in HEROES],
         'beats': [B(900, 'hop', who='hero*'), B(1300, 'rift', prop='rift', close=True), B(2400, 'flash', color=0xc9b8ff)],
         'lines': [{'text': 'The rift closes. The voices stay with the heroes: Kongo, Benin, Asante, Palmares, and the millions who crossed.'}]}],
}

CHAPTER = {
    'id': 'ch13-atlantic-africa',
    'title': 'Chapter 13: Africa and the Atlantic Slave Trade',
    'boss': {'name': 'The Gun and Slave Cycle', 'hp': 2400, 'sprite': 'c13_cycle',
             'bullets': {'rain': 'c13_cowrie', 'side': 'c13_bar', 'aimed': 'c13_ball', 'fan': 'c13_ring'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'Africa and the Atlantic', 'start': 'kongo', 'shardsNeeded': 15, 'zoom': 1.5, 'music': 'caravan',
        'gateAt': 'the clearing south of Palmares', 'module': 'chapters/ch13/mod.js',
        'intro': 'Find 15 time shards to open the rift. Start with the king of Kongo, just above you. Follow the gold arrow. Press J for your journal.',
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
            if key not in ('sprite', 'to', 'at', 'as', 'if', 'mod', 'id', 'showIf', 'hideIf', 'module', 'start', 'kind', 'done', 'bg', 'time', 'weather', 'cut', 'do', 'side', 'mark', 'prop', 'map', 'follow', 'area', 'npc'):
                out.append(o)
        elif isinstance(o, dict):
            for k, v in o.items():
                if k in ('map', 'decor'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


# flags the mod sets (minigames, the message, the clan chiefs)
MOD_FLAGS = {'never', 'cast_played', 'kente_played', 'map_played', 'defend_played', 'clans'} | {f'seated_c{i}' for i in range(1, 5)}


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
        for n in a['c13']['people']:
            note_if(n.get('showIf')); note_if(n.get('hideIf'))
            if unreachable(n['talk']): errs.append(f'{aid}: {n["name"]} has talk that can never be reached')
            x, y = n['at']
            if rows[y][x] in SOLID or rows[y][x] in defs: errs.append(f'{aid}: {n["name"]} stands in a wall at {x},{y}')
            if n.get('seat'):
                sx, sy = n['seat']
                if rows[sy][sx] in SOLID: errs.append(f'{aid}: {n["name"]} has a seat in a wall')
            for t in n['talk']:
                note_if(t.get('if')); note_do(t.get('do'))
                for line in t['lines']: line_ok(aid, line)
                for part in ('win', 'lose'):
                    r = (t.get('quiz') or {}).get(part) or {}
                    note_do(r.get('do'))
                    for line in r.get('lines', []): line_ok(aid, line)
                note = (t.get('do') or {}).get('note')
                if note and len(note) > 230: errs.append(f'note too long ({len(note)}): {note[:40]}')
        for s in a.get('scrolls', []): line_ok(aid + ' scroll', s, 215)
    for q in QUESTS:
        note_if(q.get('start'))
        for st in q['steps']:
            note_if(st['done'])
            if len(st['text']) > 40: errs.append(f'quest step too long: {st["text"]}')
            go = st.get('go') or {}
            if go.get('area'):
                ids = {n['id'] for n in AREAS[go['area']]['c13']['people']}
                for k in [go['npc']] if isinstance(go.get('npc'), str) else go.get('npc') or []:
                    if k != 'gate' and k not in ids: errs.append(f'quest step points at unknown {k}')
    for f in sorted(flags_used - flags_set - {'shards'}): errs.append(f'flag "{f}" is tested but never set')
    for t, d in VOCAB:
        if len(t) > 24 or len(d) > 75: errs.append(f'vocab too long: {t} ({len(d)})')
    for e, y in TIMELINE:
        if len(e) > 34: errs.append(f'timeline event too long: {e}')
    if len({y for _, y in TIMELINE}) != len(TIMELINE): errs.append('timeline years repeat')
    for t, r in REGIONS:
        if len(t) > 26 or len(r) > 16: errs.append(f'region too long: {t}')
    if not 4 <= len({r for _, r in REGIONS}) <= 6: errs.append('regions need 4 to 6 places')
    for c, e in CAUSE:
        if len(c) > 62 or len(e) > 75: errs.append(f'cause/effect too long: {c} -> {e}')
    for s in player_text():
        if BANNED.search(s): errs.append(f'em dash or semicolon in: {s[:60]}')
    available = sum(r.count('*') for a in AREAS.values() for r in a['map']) + sum(
        (d.get('shards') or 0) for a in AREAS.values() for n in a['c13']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < CHAPTER['world']['shardsNeeded'] + 2: errs.append(f'only {available} shards for {CHAPTER["world"]["shardsNeeded"]} needed')

    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c13']['people']} for aid, a in AREAS.items()}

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
        for n in a['c13']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c = a['c13']
        for g in c.get('guards', []):
            (x0, y0), (x1, y1) = g['path']
            for t in range(0, 11):
                x, y = round(x0 + (x1 - x0) * t / 10), round(y0 + (y1 - y0) * t / 10)
                if a['map'][y][x] in SOLID: errs.append(f'{aid}: guard path blocked at {x},{y}')
        for key in ('safe', 'stool'):
            if c.get(key) and (aid, *c[key]) not in seen: errs.append(f'{aid}: {key} spot not walkable')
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
    entry = {'id': CHAPTER['id'], 'title': CHAPTER['title'], 'subtitle': 'Kongo, Benin, Asante, the Middle Passage, Palmares',
             'number': 13, 'years': '1450-1850', 'color': '#d9a75a', 'file': OUT}
    idx['chapters'] = [c for c in idx['chapters'] if c['id'] != CHAPTER['id']] + [entry]
    with open('data/chapters/index.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(idx, f, ensure_ascii=False, indent=2)
        f.write('\n')
    scrolls = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote {OUT} ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {scrolls} map shards)')


if __name__ == '__main__':
    main()
