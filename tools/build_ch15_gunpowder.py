"""Builds data/chapters/ch15-gunpowder-empires.json.

Every place, person, event and fact follows Chapter 15, "The Muslim Empires"
(Stearns, World Civilizations): the opening on Babur at Panipat, 15.1 the
Ottomans and Constantinople, 15.2 the Safavids and Isfahan, 15.3 the Mughals,
and the feature "The Gunpowder Empires". The wording is our own.

    python tools/build_ch15_gunpowder.py

The chapter brings its own art and gameplay in src/chapters/ch15/ (world.module).
The "c15" block of each area is read only by that code:
  decor     [sprite, x, y, opt?]  big pictures (their footprint is marked X here)
  people    NPC defs placed by the mod (same fields as "npcs", plus "at", "showIf", "hideIf")
  stations  places you carry a load to
  ...       and one block per mechanic, documented in src/chapters/ch15/mod.js.

(An older Chapter 15 level, tools/build_ch15_world.py, is left as it was.)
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
OUT = 'ch15-gunpowder-empires.json'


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
# 1. Babur's camp north of Delhi, April 21, 1526 (the Battle of Panipat)
# ==========================================================================

CANNON = [11, 16, 23, 28]


def panipat():
    m = Map(40, 30, 'd')
    m.rect(0, 0, 40, 1, 'K'); m.rect(0, 29, 40, 1, 'K')
    m.rect(0, 0, 1, 30, 'K'); m.rect(39, 0, 1, 30, 'K')
    m.put(0, 14, 'x'); m.put(0, 15, 'x')                    # the road west, through the rift
    m.rect(1, 14, 18, 2, ','); m.rect(19, 3, 2, 17, ',')     # camp roads
    # Babur's camp: his own pavilion, tents, standards
    m.deco('c15_pavilion', 19, 6, half=3, up=2)
    for x, y in ((4, 3), (8, 3), (12, 4), (27, 4), (31, 3), (35, 3), (4, 8), (35, 8), (30, 9)): m.put(x, y, 't')
    m.put(16, 9, 'Z'); m.put(23, 9, 'Z')
    m.deco('c15_carts', 7, 12, half=2, up=0)                 # the leather store and baggage
    m.deco('c15_powder', 32, 13, half=1, up=0)
    # the line of matchlock cannon at the center of the army
    for x in CANNON: m.deco('c15_cannon', x, 18, half=1, up=0)
    # the Lodi army across the plain: war elephants in front
    for x, y in ((6, 25), (13, 26), (20, 25), (27, 26), (34, 25)): m.deco('c15_elephant', x, y, half=1, up=1)
    for x in (4, 10, 17, 24, 31, 37): m.put(x, 27, '"')
    for x, y in ((3, 21), (36, 20), (14, 22), (26, 22)): m.put(x, y, 'K')
    m.who('babur', 19, 9); m.who('humayan', 22, 11); m.who('gunner', 14, 16); m.who('leather', 7, 14)
    m.who('scout', 33, 16); m.who('scribe', 25, 9); m.who('veteran', 10, 9); m.who('musketeer', 30, 19)
    m.put(2, 2, '*'); m.put(37, 23, '*'); m.put(2, 26, '*')
    m.put(19, 13, '@')
    return m


PANIPAT_PEOPLE = {
    'babur': NPC('Babur, the Tiger', 'c15_babur', [
        T(['I am Babur. My troops call me the Tiger. My mother\'s side goes back to Chinggis Khan, my father\'s to Timur.',
           'I am 44 years old, far from my base in Kabul, and the Lodi army outnumbers mine 10 to 1.',
           'Our hope is the cannon. Lash them together with leather strips, at the center of the line. The leatherworker has the strips.'],
          ['!babur_met'], True, {'set': ['babur_met'], 'note': 'In April 1526 Babur, 44, led his army into India against the Lodi sultans, whose force outnumbered his 10 to 1. He claimed descent from Chinggis Khan and Timur.'}),
        T(['Four cannon, lashed tight. It is mid-morning. Here they come.'],
          ['lash_done', '!panipat_played'], True, {'mod': 'game:panipat'}),
        T(['The roar and fire of the cannon panicked the elephants. They fled and trampled the Lodi soldiers behind them.',
           'Delhi is ours. Take this, a strange glowing stone. It fell from the sky when the first gun fired.'],
          ['panipat_played', '!panipat_won'], True,
          {'set': ['panipat_won'], 'shards': 1, 'note': 'On April 21, 1526, the roar and fire of Babur\'s cannon panicked the Lodi war elephants, which trampled their own soldiers. Babur routed the Lodi army and captured Delhi.'}),
        T(['The cannon are not ready. Four of them, each lashed to the next with leather strips.'], ['babur_met', '!lash_done']),
        T(['I write, I play music, I plan gardens. But first I had to win this kingdom.',
           'The rift you came through leads west. Follow the guns, and you will see what they do to the world.']),
    ]),
    'leather': NPC('Leatherworker', 'c15_leather', [
        T(['Strips of leather for the guns? Here. Tie each cannon to the one beside it, so the line holds when they charge.'],
          ['babur_met', '!lash_done', '!carrying'], True, {'mod': 'carry:strips'}),
        T(['You have enough strips already. Go and tie the guns together.'], ['babur_met', '!lash_done', 'carrying']),
        T(['Leather and iron. Not pretty, but it will hold.'], ['lash_done']),
        T(['The Tiger will want something from me soon. He always does.']),
    ]),
    'gunner': NPC('Gunner from Kabul', 'c15_gunner', [
        T(['We hauled these guns all the way from Kabul. Hard work, I can tell you.',
           'The Lodis have few cannon or muskets. We have the firepower. They have the numbers.'],
          ['!gunner_met'], True, {'set': ['gunner_met'], 'note': 'Babur\'s army used batteries of cannon it had hauled from Kabul. The Lodi army apparently had few cannons or muskets.'}),
        T(['Strips go between the wheels, cannon to cannon. Four guns, four lashings.'], ['babur_met', '!lash_done']),
        T(['Did you hear them? Elephants hate the noise. I would too.']),
    ]),
    'scout': NPC('Scout', 'c15_scout', [
        T(['I rode close to their camp. Sultan Ibrahim leads them.',
           'More than a thousand war elephants at the front. They mean to crush us under their feet.'],
          ['!scout_met'], True, {'set': ['scout_met'], 'note': 'Arrayed against Babur, under the Lodi sultan Ibrahim, were more than a thousand war elephants that were to lead the charge.'}),
        T(['You know the words of this war? Prove it, and I will share what I found in the grass.'], ['scout_met', '!scout_quiz'], True,
          quiz=Q('vocab', ['Sharp. Here, it was glowing out by the elephant lines.'], {'set': ['scout_quiz'], 'shards': 1}, 'Not quite. Ask me again later.')),
        T(['For nearly a century the Lodis ruled across North India. Today that ends.']),
    ]),
    'humayan': NPC('Humayan', 'c15_humayan', [
        T(['I am Humayan, Babur\'s son. One day this kingdom will be mine.',
           'Father is a fine general. I hope I can hold what he wins.'],
          ['!humayan_met'], True, {'set': ['humayan_met']}),
        T(['They say I am a good soldier. We will see what fate brings me.'], ['humayan_met', '!panipat_won']),
        T(['Delhi! Father says the treasure there will keep the army happy for a long time.']),
    ]),
    'scribe': NPC('Babur\'s Scribe', 'c15_scribe', [
        T(['The Tiger is a warrior, but also a cultured man. He writes a history of his own life and wars.',
           'He loves music and gardens too. He is already planning gardens for Delhi.'],
          ['!scribe_met'], True, {'set': ['scribe_met'], 'note': 'Babur was a fine military strategist and fierce fighter, but he also wrote one of the great histories of India, was a fine musician, and designed wonderful gardens for his new capital at Delhi.'}),
        T(['I will write down every word of today. If we live, that is.']),
    ]),
    'veteran': NPC('Old Companion', 'c15_veteran', [
        T(['I have followed Babur since Ferghana, the kingdom he inherited and lost.',
           'We were driven out of Samarkand too. Then we built a small kingdom around Kabul. Now, India.'],
          ['!veteran_met'], True, {'set': ['veteran_met'], 'note': 'Babur had been defeated trying to win back Ferghana, the kingdom he inherited and lost, and had been driven from his ancestral home in Samarkand. He then built a small kingdom around Kabul.'}),
        T(['He wanted Persia too. But the Safavids rose up in the west and blocked him.']),
    ]),
    'musketeer': NPC('Musketeer', 'c15_musketeer', [
        T(['Cannon in the middle, muskets beside them. In the west the Ottoman Turks win with musketeers and heavy guns too.',
           'Gunpowder was first made in China. The Mongols used siege cannon against walled cities, and the idea spread everywhere.'],
          ['!musket_met'], True, {'set': ['musket_met'], 'note': 'The Chinese invented gunpowder. Mongol siege cannon spread its use across Eurasia, and by the late 1400s muskets and field cannon were transforming warfare from Europe to China.'}),
        T(['Load, aim, fire. The powder does the rest.']),
    ]),
}


# ==========================================================================
# 2. Constantinople, the 1600s
# ==========================================================================

MERCHANTS = ['spice', 'ivory', 'fur', 'carpet']


def istanbul():
    m = Map(44, 30, '_')
    m.rect(0, 0, 44, 1, 'H'); m.rect(0, 0, 1, 22, 'H'); m.rect(43, 0, 1, 22, 'H')
    m.put(0, 14, 'x'); m.put(0, 15, 'x'); m.put(43, 14, 'p'); m.put(43, 15, 'p')
    # the Suleymaniye and its courtyard
    m.rect(14, 7, 17, 3, 'm')
    m.land('&', 22, 6, half=3, up=4)
    for x in (13, 31): m.put(x, 2, 'C'); m.put(x, 5, 'C')
    m.put(17, 8, 'F'); m.put(27, 8, 'F')
    m.deco('c15_aqueduct', 6, 5, half=5, up=2)
    m.deco('c15_coffeehouse', 37, 6, half=4, up=3)
    # the great bazaar
    m.rect(1, 14, 42, 2, ',')
    for x in (4, 9, 15, 28, 34, 39): m.put(x, 11, 'N')
    m.deco('c15_booth', 22, 13, half=2, up=1)
    # the Golden Horn
    m.rect(0, 22, 44, 8, '~'); m.rect(1, 22, 42, 1, 'E')
    m.rect(20, 22, 3, 5, 'v')
    m.put(9, 25, 'XyX'); m.put(32, 26, 'XyX')
    m.deco('c15_crates', 13, 20, half=1); m.deco('c15_crates', 29, 20, half=1)
    m.who('inspector', 22, 16); m.who('spice', 4, 12); m.who('ivory', 9, 12); m.who('fur', 34, 12); m.who('carpet', 39, 12)
    m.who('dhimmi', 15, 12); m.who('janissary', 28, 12); m.who('poet', 37, 9); m.who('guild', 26, 18)
    m.who('chronicler', 22, 9); m.who('captain', 21, 21); m.who('guard', 3, 17); m.who('vizier', 11, 8)
    m.put(2, 2, '*'); m.put(41, 2, '*'); m.put(41, 20, '*')
    return m


ISTANBUL_PEOPLE = {
    'inspector': NPC('Market Inspector', 'c15_inspector', [
        T(['You there, from the east? Good timing. I am a government inspector for the bazaar.',
           'I make sure every shop uses standard weights and measures, and I license new shops.',
           'Walk my rounds with me. Ask the spice, ivory, fur and carpet sellers to show you their weights.'],
          ['!insp_met'], True, {'set': ['insp_met'], 'note': 'The Ottoman regime closely regulated trade. Government inspectors made sure standard weights and measures were used, and licensed the opening of new shops.'}),
        T(['Four sellers have shown their weights. Now, the scales. Weigh each name against what they did.'],
          ['rounds>=4', '!scales_played'], True, {'mod': 'game:scales'}),
        T(['Every false weight caught. The bazaar is honest again, for today at least.',
           'Here is your pay. Odd thing, it glows. A merchant from the far east paid me with it.'],
          ['scales_played', '!scales_won'], True, {'set': ['scales_won'], 'shards': 1}),
        T(['Still on your rounds? Four sellers: spices, ivory, furs and carpets.'], ['insp_met', 'rounds<4']),
        T(['The road east leads to Persia, past the Safavid lands. Caravans leave from the far gate.']),
    ]),
    'spice': NPC('Spice Seller', 'c15_spice', [
        T(['Pepper and cloves from the East Indies! Weights? Here, inspector\'s friend, look all you like.'],
          ['insp_met', '!seen_spice'], True, {'set': ['seen_spice'], 'add': {'rounds': 1}}),
        T(['Spices from the East Indies, the best in the bazaar.']),
    ]),
    'ivory': NPC('Ivory Seller', 'c15_ivory', [
        T(['Ivory from Africa. Fine and white. My weights are stamped, see? Mostly.'],
          ['insp_met', '!seen_ivory'], True, {'set': ['seen_ivory'], 'add': {'rounds': 1}}),
        T(['All the way from Africa, this ivory came.']),
    ]),
    'fur': NPC('Russian Trader', 'c15_fur', [
        T(['Forest products from Russia. You want my weights? Fine, fine.'],
          ['insp_met', '!seen_fur'], True, {'set': ['seen_fur'], 'add': {'rounds': 1}}),
        T(['Forest products from Russia, for the great market of Constantinople.']),
    ]),
    'carpet': NPC('Carpet Seller', 'c15_carpet', [
        T(['Fine carpets from Persia. I sell by the piece, but I keep weights for the thread. Here.'],
          ['insp_met', '!seen_carpet'], True, {'set': ['seen_carpet'], 'add': {'rounds': 1}}),
        T(['The Persians make the finest carpets in the world. Even the sultan says so.']),
    ]),
    'dhimmi': NPC('Jewish Merchant', 'c15_dhimmi', [
        T(['Much of the trade here is in the hands of Christian and Jewish merchants like me.',
           'We are dhimmis, people of the book, under the sultan\'s protection. Our contacts reach far overseas.'],
          ['!dhimmi_met'], True, {'set': ['dhimmi_met'], 'note': 'Besides Muslim traders, Ottoman commerce was in the hands of Christian and Jewish merchants, who as dhimmis, or people of the book, were under the protection of the Ottoman rulers.'}),
        T(['My cousins trade with ships from England. Business is good.']),
    ]),
    'janissary': NPC('Janissary', 'c15_janissary', [
        T(['I was taken as a boy from a village in the Balkans. My family was Christian.',
           'The sultan\'s recruiters gave me schooling and I became a Muslim. Legally I am a slave, but I carry a musket.',
           'We Janissaries control the guns. That makes us the strongest part of the army. We can even pick sultans.'],
          ['!jan_met'], True, {'set': ['jan_met'], 'note': 'Janissaries were infantry recruited as boys in conquered areas such as the Balkans. They were schooled and converted to Islam. Because they controlled the firearms, they became powerful enough to depose sultans.'}),
        T(['Think you know our world? Answer me, and I will give you something I found.'], ['jan_met', '!jan_quiz'], True,
          quiz=Q('vocab', ['Well answered. Take it. It hums like a fuse.'], {'set': ['jan_quiz'], 'shards': 1}, 'Wrong. Study harder, then come back.')),
        T(['Change the army? Not while we Janissaries have a say.']),
    ]),
    'poet': NPC('Coffeehouse Poet', 'c15_poet', [
        T(['Come into the coffeehouse. Men drink coffee here, gossip, do business and play chess.',
           'And smoke tobacco. English merchants brought it from America this century.',
           'Poets like me read our newest poems aloud and argue about politics. It is the life of the city.'],
          ['!poet_met'], True, {'set': ['poet_met'], 'note': 'Coffeehouses were found all over Constantinople. Men drank, smoked tobacco brought from America by English merchants, gossiped, did business and played chess, and poets read their works aloud.'}),
        T(['We write in Turkish now. The early Ottomans wrote in Persian, but Turkish is the language of the court today.']),
    ]),
    'guild': NPC('Guild Officer', 'c15_guild', [
        T(['The craftsmen of the city are organized into guilds, just like in the towns of Europe.',
           'I set the standards for our craft, settle quarrels between members, and help the ones in need.',
           'We even put on shows for the religious festivals.'],
          ['!guild_met'], True, {'set': ['guild_met'], 'note': 'Ottoman artisans were organized into guilds. Guild officers set craft standards, settled disputes between members, gave money to needy members and arranged popular entertainments.'}),
        T(['The inspectors also decide which apprentices may enter a trade. Quality matters.']),
    ]),
    'chronicler': NPC('Chronicler', 'c15_chronicler', [
        T(['The Suleymaniye. Built for Suleyman the Magnificent in the 1550s by the architect Sinan.',
           'I once saw ten Frankish visitors, skilled in geometry, walk in. When they saw the dome they threw up their hats and cried, Maria! Maria!',
           'They said nothing in all of Christian Europe could compare. I agree, of course.'],
          ['!chron_met'], True, {'set': ['chron_met'], 'note': 'The Suleymaniye mosque was built in the reign of Suleyman the Magnificent (r. 1520 to 1566) in the 1550s, designed by the architect Sinan. Its pencil-thin minarets are typical of Ottoman building.'}),
        T(['A chronicler must know his dates. Do you? Put these in order.'], ['chron_met', '!chron_quiz'], True,
          quiz=Q('timeline', ['Perfect order. You may keep this. It was lying under the dome.'], {'set': ['chron_quiz'], 'shards': 1}, 'Out of order. A chronicler would never.')),
        T(['Saint Sophia was a cathedral once. Mehmed made it one of the great mosques of Islam.']),
    ]),
    'captain': NPC('Galley Captain', 'c15_captain', [
        T(['My galleys row on the Golden Horn. Our fleets took Rhodes, Crete and Cyprus.',
           'But in 1571 a Spanish and Venetian fleet beat us at Lepanto. We rebuilt the whole fleet within a year.',
           'Still, the eastern Mediterranean was never ours again.'],
          ['!captain_met'], True, {'set': ['captain_met'], 'note': 'A combined Spanish and Venetian fleet defeated the Ottomans at Lepanto in 1571. The Ottomans rebuilt their fleet within a year, but they had lost control of the Eastern Mediterranean.'}),
        T(['Ramming wins sea fights here, more than cannon. Out in the ocean, they say it is the other way round.']),
    ]),
    'guard': NPC('Old Wall Guard', 'c15_guard', [
        T(['My grandfather\'s grandfather was here in 1453. Sultan Mehmed the Conqueror led more than 100,000 men.',
           'The city had a triple ring of land walls. For seven weeks they held.',
           'Then Mehmed\'s gunners hammered the walls with a massive siege cannon. The army poured through the gaps.'],
          ['!guard_met'], True, {'set': ['guard_met'], 'note': 'In 1453 Mehmed II, the Conqueror, besieged Constantinople for seven weeks. His gunners battered its triple land walls with a massive siege cannon, and his army broke through.'}),
        T(['A gun so big it took a whole team to fire. Some say its roar is still stuck in time somewhere.']),
    ]),
    'vizier': NPC('Grand Vizier\'s Clerk', 'c15_vizier', [
        T(['I work for the grand vizier. He runs the whole bureaucracy, and some days he has more real power than the sultan.',
           'The sultan lives far from his subjects now, in marble palaces and pleasure gardens.'],
          ['!vizier_met'], True, {'set': ['vizier_met'], 'note': 'Day-to-day Ottoman government was run by a large bureaucracy headed by a grand vizier, who often held more real power than the sultan.'}),
        T(['Princes are kept in the palace now, away from real work. I wonder what kind of sultans that will make.']),
    ]),
}


# ==========================================================================
# 3. Isfahan, the capital of Shah Abbas the Great, early 1600s
# ==========================================================================

def isfahan():
    m = Map(42, 30, 'd')
    m.rect(0, 0, 42, 1, 'i'); m.rect(0, 0, 1, 30, 'i'); m.rect(41, 0, 1, 30, 'i'); m.rect(0, 29, 42, 1, 'i')
    m.put(0, 15, 'x'); m.put(0, 16, 'x'); m.put(41, 15, 'q'); m.put(41, 16, 'q')
    # the great square
    m.rect(5, 9, 32, 13, 'f')
    m.rect(1, 15, 4, 2, ','); m.rect(37, 15, 4, 2, ',')
    m.deco('c15_shops', 12, 8, half=5, up=3)
    m.deco('c15_shops', 30, 8, half=5, up=3)
    m.land('%', 21, 7, half=3, up=5)
    m.rect(17, 12, 9, 3, 'l'); m.put(21, 13, 'F')
    for x in (8, 34): m.put(x, 12, 'C')
    # workshops on the south side of the square
    m.deco('c15_silkhouse', 9, 25, half=4, up=2)
    m.deco('c15_loomhouse', 32, 25, half=4, up=2)
    m.deco('c15_painters', 21, 26, half=3, up=2)
    # gardens and pools
    m.rect(1, 1, 5, 7, 'g'); m.rect(2, 3, 2, 3, 'l'); m.rect(36, 1, 5, 7, 'g'); m.rect(38, 3, 2, 3, 'l')
    for y in (1, 7): m.put(1, y, 'C'); m.put(5, y, 'C'); m.put(36, y, 'C'); m.put(40, y, 'C')
    for x, y in ((2, 20), (39, 20), (2, 11), (39, 11)): m.put(x, y, 'J')
    m.who('abbas', 21, 16); m.who('weaver', 9, 22); m.who('master', 32, 22); m.who('officer', 6, 18); m.who('sherley', 15, 19)
    m.who('painter', 21, 23); m.who('mullah', 25, 9); m.who('english', 35, 18); m.who('trader', 28, 19); m.who('gardener', 3, 9)
    m.who('innkeeper', 38, 13)
    m.put(39, 2, '*'); m.put(2, 27, '*'); m.put(40, 27, '*')
    return m


ISFAHAN_PEOPLE = {
    'abbas': NPC('Shah Abbas the Great', 'c15_abbas', [
        T(['I am Abbas, Shah of Persia. I built roads and rest houses so merchants and travelers are safe in my lands.',
           'My workshops make silk cloth and Persian carpets. People want them as far away as Europe and Southeast Asia.',
           'Help my carpet master finish a carpet for the trade. The silk weavers are on the south side of the square.'],
          ['!abbas_met'], True, {'set': ['abbas_met'], 'note': 'Shah Abbas I (r. 1587 to 1629) built roads and rest houses, kept merchants safe, and set up workshops for silk textiles and Persian carpets, sold as far away as Europe and Southeast Asia.'}),
        T(['A carpet worthy of my workshops. Persia trades with the world now.',
           'Take this, a gift from the shah. My jewelers could not say what it is.'],
          ['loom_won', '!abbas_gift'], True, {'set': ['abbas_gift'], 'shards': 1}),
        T(['The carpet master waits. Silk first, then the loom.'], ['abbas_met', '!loom_won']),
        T(['Isfahan is laid out around this square, just as I planned it. Shops, mosques, offices and gardens.',
           'East from here lies India, where the Mughals rule.']),
    ]),
    'weaver': NPC('Silk Weaver', 'c15_weaver', [
        T(['Silk for the carpet master? Take these bales across the square to his workshop.'],
          ['abbas_met', '!silk_done', '!carrying'], True, {'mod': 'carry:silk'}),
        T(['You have the bales already. My hands are busy enough.'], ['abbas_met', '!silk_done', 'carrying']),
        T(['That is all the silk he needs. Go see the carpet master.'], ['silk_done']),
        T(['The shah\'s workshops weave silk all day. Some of it sails as far as Europe.']),
    ]),
    'master': NPC('Carpet Master', 'c15_master', [
        T(['Bring me three bales of silk from the weavers. Then we tie the knots.'], ['abbas_met', '!silk_done'], True),
        T(['Silk is here. Each row of knots tells part of a story. Tie the rows in order.'], ['silk_done', '!loom_played'], True, {'mod': 'game:loom'}),
        T(['Beautiful. Floral patterns, geometric borders, colors deep as the tiles of the Shah Mosque.',
           'Go and show the shah.'], ['loom_played', '!loom_won'], True, {'set': ['loom_won']}),
        T(['Every carpet from this workshop leaves Isfahan on a caravan or a ship.']),
    ]),
    'officer': NPC('Slave Regiment Officer', 'c15_officer', [
        T(['I was captured as a youth in southern Russia. I was educated here and became a Muslim.',
           'Now I lead one of the shah\'s slave regiments. We control the firearms, and we answer only to Abbas.',
           'Some of us even become governors of provinces.'],
          ['!officer_met'], True, {'set': ['officer_met'], 'note': 'Abbas the Great used youths captured in Russia, educated and converted to Islam, as the backbone of his army. These slave regiments controlled the firearms and some became governors.'}),
        T(['Like the Janissaries of the Ottomans, we are slaves, and powerful ones.']),
    ]),
    'sherley': NPC('Sherley Brother', 'c15_sherley', [
        T(['My brother and I came from England. The shah hired us to teach his men how to cast cannons.',
           'We also trained his slave infantry, and a new regiment of musketeers from the Iranian peasantry.',
           'He has nearly 40,000 men in his standing army now.'],
          ['!sherley_met'], True, {'set': ['sherley_met'], 'note': 'The Sherley brothers from England taught the casting of cannons and trained Abbas\'s slave infantry and a musket regiment from the Iranian peasantry. Abbas built a standing army of nearly 40,000.'}),
        T(['Test yourself, friend. Why did things happen the way they did?'], ['sherley_met', '!sherley_quiz'], True,
          quiz=Q('cause', ['Good thinking. Here, I found this by the casting pit.'], {'set': ['sherley_quiz'], 'shards': 1}, 'Not quite right. Think it over.')),
        T(['Persians had guns long before the Portuguese came by sea. We just made them better at it.']),
    ]),
    'painter': NPC('Miniature Painter', 'c15_painter', [
        T(['In this workshop master painters and their apprentices make miniatures. Tiny pictures, bright colors, every detail.',
           'The shah pays for all of it.'],
          ['!painter_met'], True, {'set': ['painter_met'], 'note': 'Abbas I supported workshops where master painters and their apprentices made detailed, brightly colored miniatures.'}),
        T(['Hold your breath. One slip and a whole face is ruined.']),
    ]),
    'mullah': NPC('Mullah', 'c15_mullah', [
        T(['I am a mullah, a prayer leader at the mosque. The state pays and supervises me.',
           'Every Friday I mention the shah in my sermon. Iran is becoming a Shi\'a land.',
           'Soon comes the festival for the martyr Husayn, son of Ali. Many go on pilgrimage to his shrine at Karbala.'],
          ['!mullah_met'], True, {'set': ['mullah_met'], 'note': 'Safavid mullahs, local mosque officials and prayer leaders, were supervised by the state. Festivals for the martyr Husayn and pilgrimages to Karbala became central to popular religion in Iran.'}),
        T(['Look at the tiles of the Shah Mosque. Deep blue, with flowers and verses from the Qur\'an.']),
    ]),
    'english': NPC('English Merchant', 'c15_english', [
        T(['The shah wants trade with everyone. Portuguese, then Dutch, and now us English.',
           'Our war and merchant ships are a common sight in the Persian Gulf these days.'],
          ['!english_met'], True, {'set': ['english_met'], 'note': 'Abbas I encouraged Iranian merchants to trade with India and China, and with the Portuguese and later the Dutch and English, whose ships became familiar in the Persian Gulf.'}),
        T(['Silk and carpets sell very well back home.']),
    ]),
    'trader': NPC('Woman Trader', 'c15_trader', [
        T(['Travelers stare at our bright robes, and that many of us do not cover our faces in public.',
           'I trade in the bazaar, and I lend money too. The courts protect my right to inherit.'],
          ['!trader_met'], True, {'set': ['trader_met'], 'note': 'Travelers to Persia under Abbas I noted women\'s brightly colored robes, and that many did not cover their faces. Many women were active in trade and some in money lending.'}),
        T(['Most women here have hard lives. But not all of us stay quiet about it.']),
    ]),
    'gardener': NPC('Gardener', 'c15_gardener', [
        T(['Persia is dry and dusty, gray and brown most of the year. So we make gardens with pools beside the mosques.',
           'Cool, green places to rest, in the middle of a gray and brown land.'],
          ['!gardener_met'], True, {'set': ['gardener_met'], 'note': 'Persian builders placed gardens and reflecting pools near mosques and rest houses, creating cool refuges in a dry, dusty land.'}),
        T(['Mind the roses.']),
    ]),
    'innkeeper': NPC('Rest House Keeper', 'c15_innkeeper', [
        T(['The shah built a whole network of roads and rest houses. Travelers sleep safely all the way across Persia.',
           'More travelers, more trade. More trade, more taxes. The shah is no fool.'],
          ['!inn_met'], True, {'set': ['inn_met']}),
        T(['The eastern road goes on to India. A long ride, but safe.']),
    ]),
}


# ==========================================================================
# 4. The court of Shah Jahan in Mughal India, the 1650s
# ==========================================================================

def mughal():
    m = Map(44, 30, '.')
    m.rect(0, 0, 44, 3, '~')                                  # the Jumna River
    m.rect(0, 3, 44, 1, 'R'); m.rect(0, 3, 1, 27, 'R'); m.rect(43, 3, 1, 27, 'R'); m.rect(0, 29, 44, 1, 'R')
    m.put(0, 20, 'x'); m.put(0, 21, 'x')
    # the Taj Mahal and its reflecting pool
    m.rect(14, 4, 16, 9, 'm')
    m.land('$', 22, 9, half=3, up=4)
    m.rect(21, 11, 3, 7, 'l'); m.rect(14, 10, 2, 9, 'g'); m.rect(28, 10, 2, 9, 'g')
    for y in (11, 14, 17): m.put(13, y, 'C'); m.put(30, y, 'C')
    m.rect(16, 18, 12, 2, 'm')
    # the emperor's pavilion and the court
    m.deco('c15_mpavilion', 36, 11, half=4, up=3)
    m.rect(33, 12, 8, 3, 's')
    m.rect(1, 20, 20, 2, ',')
    # the ice road from the north, and the cart that waits
    m.rect(4, 4, 2, 16, ',')
    m.deco('c15_icecart', 7, 6, half=1, up=0)
    # the life-sized pachisi board in the courtyard (flat, you walk over it)
    m.rect(5, 23, 13, 5, 's')
    m.deco('c15_pachisi', 11, 27, solid=False)
    m.put(32, 22, 'N'); m.put(35, 22, 'N'); m.put(38, 22, 'N')
    for x, y in ((9, 13), (10, 16), (38, 26), (41, 18), (2, 26)): m.put(x, y, 'J')
    m.who('shahjahan', 36, 13); m.who('steward', 33, 15); m.who('iceman', 7, 8); m.who('host', 11, 22)
    m.who('dancer1', 8, 24); m.who('dancer2', 14, 26); m.who('cotton', 35, 23); m.who('polo', 25, 24)
    m.who('bernier', 40, 24); m.who('courtier', 19, 21); m.who('rajput', 28, 21); m.who('mason', 26, 14)
    m.who('portuguese', 40, 15); m.who('painter2', 17, 16)
    m.put(22, 19, 'G')
    m.put(2, 5, '*'); m.put(41, 27, '*'); m.put(27, 7, '*')
    return m


MUGHAL_PEOPLE = {
    'shahjahan': NPC('Shah Jahan', 'c15_shahjahan', [
        T(['Welcome to my court. The plains are sweltering today. I would give anything for an ice.',
           'My servants rush ices down from the cool mountains in the north. Speak to my steward.'],
          ['!sj_met'], True, {'set': ['sj_met']}),
        T(['Cold, sweet and scented. Wonderful. You have earned a game of pachis with my court.',
           'And take this. It was among the jewels of my wardrobe, but it is not a jewel at all.'],
          ['ice_done', '!sj_gift'], True, {'set': ['sj_gift'], 'shards': 1}),
        T(['I built the Taj Mahal for my wife, Mumtaz Mahal. She is buried there.',
           'I planned a tomb for myself too, in black marble, across the Jumna. We shall see.']),
    ]),
    'steward': NPC('Steward', 'c15_steward', [
        T(['The emperor wants ices. The cart from the mountains waits at the top of the north road.',
           'Carry them here before they melt. Three, please. Quickly!'],
          ['sj_met', '!ice_start'], True, {'set': ['ice_start']}),
        T(['Three ices delivered, and none of them a puddle. The emperor is pleased.'], ['ice>=3', '!ice_done'], True, {'set': ['ice_done']}),
        T(['Hurry to the ice cart, by the north road. Bring them here to the pavilion.'], ['ice_start', 'ice<3']),
        T(['The emperor loves his ices, his dancers, his gardens and his polo.']),
    ]),
    'iceman': NPC('Ice Runner', 'c15_iceman', [
        T(['Scented, sweetened ices, all the way from the mountains. Take the pots and run, they melt fast in this heat!'],
          ['ice_start', '!ice_done', '!carrying'], True, {'mod': 'carry:ice'}),
        T(['You still have the ices. Run them to the pavilion, quick!'], ['ice_start', '!ice_done', 'carrying']),
        T(['Mountains to the plains, every day. My legs know the way by heart.']),
    ]),
    'host': NPC('Court Lady', 'c15_host', [
        T(['A game of pachis? We play on a life-sized board. The palace dancers are the pieces.',
           'Each move is a choice an emperor made. Advise them well and keep the empire strong.'],
          ['ice_done', '!pachisi_played'], True, {'mod': 'game:pachisi'}),
        T(['You beat me! The emperor will hear of it. Here, a prize.'], ['pachisi_played', '!pachisi_won'], True,
          {'set': ['pachisi_won'], 'shards': 1, 'note': 'Jahangir and Shah Jahan loved pachisi, which they played on life-sized boards with palace dancers as the pieces.'}),
        T(['Fetch the emperor his ices first. Then we play.'], ['!ice_done']),
        T(['Another game later? The dancers never tire.']),
    ]),
    'dancer1': NPC('Palace Dancer', 'c15_dancer1', [T(['Today I am a pachis piece. Move me wisely, please!'])]),
    'dancer2': NPC('Palace Dancer', 'c15_dancer2', [T(['The emperor loves the dancers. And we love the pay.'])]),
    'cotton': NPC('Cotton Seller', 'c15_cotton', [
        T(['Indian cotton! Cheap, and easy to wash. The Europeans cannot get enough of it.',
           'They even use our names. Calico, after the port of Calicut. Chintz, muslin, pajamas.',
           'One princess wore three layers of fine cotton and her father still said it showed too much!'],
          ['!cotton_met'], True, {'set': ['cotton_met'], 'note': 'Indian cotton textiles drew European traders. English names for cloth such as calico (after Calicut), chintz and muslin, and pajamas, come from this trade.'}),
        T(['Europe sends us little of its own. They pay for our cloth with goods from all over the world.']),
    ]),
    'polo': NPC('Polo Player', 'c15_polo', [
        T(['Polo was invented by the princes of India. The emperor adores a good match.',
           'Elephant fights too, and tiger fights. But polo is the best.'],
          ['!polo_met'], True, {'set': ['polo_met']}),
        T(['Next match is at sundown. Bring a fast horse.']),
    ]),
    'bernier': NPC('Francois Bernier', 'c15_bernier', [
        T(['I am Francois Bernier, a traveler from France. Delhi, Agra, Lahore. Such huge, rich cities!',
           'But I see how poor the common people are, in town and country. And most soldiers here lack discipline and training.',
           'In invention and the sciences, I think India has fallen behind Western Europe.'],
          ['!bernier_met'], True, {'set': ['bernier_met'], 'note': 'European visitors marveled at Delhi, Agra and Lahore. Francois Bernier also noted the poverty of ordinary people and the poor training of most Mughal soldiers.'}),
        T(['I write everything down for readers in Europe.']),
    ]),
    'courtier': NPC('Old Courtier', 'c15_courtier', [
        T(['As a boy I served Akbar, the emperor\'s grandfather. He took the throne at 13, and slept only three hours a night.',
           'He could not read, but others read to him and he remembered everything.',
           'He ended the jizya, the head tax on Hindus. He allowed new temples, and told Muslims to respect cows.'],
          ['!courtier_met'], True, {'set': ['courtier_met'], 'note': 'Akbar abolished the jizya on Hindus, ended the ban on new Hindu temples, encouraged widow remarriage, banned sati, and invented a new faith, the Din-i-Ilahi, which both Hindus and Muslims rejected.'}),
        T(['Do you know where things happened? Answer this old man, and take a gift.'], ['courtier_met', '!courtier_quiz'], True,
          quiz=Q('region', ['Ah, a sharp mind. Here. Akbar himself gave it to me, I think.'], {'set': ['courtier_quiz'], 'shards': 1}, 'No, no. Ask me again.')),
        T(['He even made a new faith, the Din-i-Ilahi, to bring Hindus and Muslims together. Neither side took it up.',
           'And he banned sati, the burning of widows. He once rescued a young widow himself.']),
    ]),
    'rajput': NPC('Rajput Prince', 'c15_rajput', [
        T(['My family is Rajput, Hindu warriors. Akbar married into the Rajput families, and we have served the Mughals ever since.',
           'We hold villages, and in return we keep our horsemen ready for the emperor.'],
          ['!rajput_met'], True, {'set': ['rajput_met'], 'note': 'Akbar encouraged marriage between the Mughal aristocracy and Hindu Rajput rulers. Warrior aristocrats were granted villages and had to keep cavalry ready for the emperor.'}),
        T(['Elephants, artillery, cavalry. Our armies are bigger than any king\'s in Europe.']),
    ]),
    'mason': NPC('Marble Inlayer', 'c15_mason', [
        T(['Persian builders use colored tiles. We use gleaming white marble instead.',
           'We set it with semiprecious stones, cut into flowers and patterns. Look at the pool. The water makes the stone flowers move.',
           'Mumtaz Mahal lies in the middle of the tomb. Her tomb is bigger than the one kept for her husband.'],
          ['!mason_met'], True, {'set': ['mason_met'], 'note': 'Mughal builders used white marble inlaid with semiprecious stones in floral and geometric patterns, and marble reflecting pools. The Taj Mahal was built as a tomb for Mumtaz Mahal.'}),
        T(['Domes, arches and minarets from Islam. Love of ornament from the Hindus. Both, together.']),
    ]),
    'portuguese': NPC('Portuguese Envoy', 'c15_portuguese', [
        T(['The Mughal army took our trading post at Hoogly, in Bengal. Now we kneel before Shah Jahan.',
           'Our ships rule parts of the sea. But on land, the Mughal army is far too strong for us.'],
          ['!port_met'], True, {'set': ['port_met']}),
        T(['We bring tribute and keep our heads down.']),
    ]),
    'painter2': NPC('Court Painter', 'c15_painter2', [
        T(['The emperor\'s painting workshops make thousands of miniatures. I am painting his court right now.',
           'See the Europeans in the corner? Small, and bowing. That tells you who has the power here.'],
          ['!painter2_met'], True, {'set': ['painter2_met']}),
        T(['Jahangir and Shah Jahan, the greatest patrons of art anywhere.']),
    ]),
}


# ==========================================================================
# Areas
# ==========================================================================

def area(m, people, **a):
    c15 = dict(a.pop('c15', {}))
    c15['decor'] = m.decor
    c15['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c15['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c15'] = c15
    return a


AREAS = {
    'panipat': area(panipat(), PANIPAT_PEOPLE,
        name='Panipat, April 1526', sub='Babur\'s camp, just north of Delhi', ambient='dust', birds={'sprite': 'pigeon', 'n': 2},
        scrolls=[
            'Three great Muslim empires grew strong in this era, the Ottoman, the Safavid and the Mughal. Their founders all came from Turkic-speaking groups.',
            'By the end of 1530 Babur was master of North India. His Mughal dynasty would rule parts of the subcontinent for nearly 300 years.',
            'Babur was a brilliant general but a poor administrator. He died in 1530, at 48, before he could set up a working government.'],
        exits={
            'x': {'to': 'istanbul', 'at': 'x', 'step': [1, 0], 'if': ['panipat_won'], 'locked': 'Babur needs you here until the battle is won.',
                  'travel': 'West, along the road the guns came...\n\nThe rift carries you across Persia to the Bosporus. Constantinople, the 1600s.'}},
        c15={'stations': [{'at': [x, 17], 'name': 'the cannon', 'id': f'gun{i}'} for i, x in enumerate(CANNON)]}),
    'istanbul': area(istanbul(), ISTANBUL_PEOPLE,
        name='Constantinople, 1600s', sub='Capital of the Ottoman Empire', birds={'sprite': 'gull', 'n': 3},
        scrolls=[
            'Mehmed II made Constantinople his capital. Saint Sophia became a mosque, aqueducts brought water from the hills, and the markets opened again.',
            'Ottoman armies took Syria, Egypt and North Africa, and pushed through the Balkans into Hungary. As late as 1683 they laid siege to Vienna.',
            'In time Ottoman princes were kept like hostages inside the palace. Many grew into weak rulers, and corruption spread among officials.'],
        exits={
            'x': {'to': 'panipat', 'at': 'x', 'travel': 'Back east, through the rift...\n\nPanipat, 1526.'},
            'p': {'to': 'isfahan', 'at': 'x', 'if': ['scales_won'], 'locked': 'The inspector needs your help in the bazaar first.',
                  'travel': 'East with a caravan, past the old Safavid capital of Tabriz...\n\nIsfahan, Persia. Early 1600s.'}},
        c15={}),
    'isfahan': area(isfahan(), ISFAHAN_PEOPLE,
        name='Isfahan, early 1600s', sub='The capital of Shah Abbas the Great', ambient='petals', birds={'sprite': 'pigeon', 'n': 3},
        scrolls=[
            'The Safavids began as a family of Sufi preachers. In 1501 the Sufi commander Isma\'il took the city of Tabriz and was proclaimed shah.',
            'At Chaldiran in 1514 Isma\'il threw his cavalry against Ottoman cannon and muskets, and lost. But the Ottomans could not hold Tabriz through the winter.',
            'In March 1722 Afghan tribes besieged Isfahan. By October over 80,000 people had died of hunger and disease. The city fell, and Safavid power ended.'],
        exits={
            'x': {'to': 'istanbul', 'at': 'p', 'travel': 'West along the caravan road...\n\nConstantinople.'},
            'q': {'to': 'mughal', 'at': 'x', 'if': ['loom_won'], 'locked': 'The shah\'s carpet is not finished yet.',
                  'travel': 'East over the mountains, past Kabul...\n\nMughal India, the 1650s.'}},
        c15={'stations': [{'at': [34, 22], 'name': 'the carpet workshop', 'id': 'loom'}]}),
    'mughal': area(mughal(), MUGHAL_PEOPLE,
        name='Mughal India, 1650s', sub='The court of Shah Jahan, beside the Jumna River', ambient='fireflies', birds={'sprite': 'pigeon', 'n': 2},
        scrolls=[
            'Humayan lost North India and fled to Persia in 1540. He won it back by 1556, then died soon after, falling down his library steps.',
            'Jahangir and Shah Jahan added little land to Akbar\'s empire. But under them Mughal India reached the peak of its splendor.',
            'Sati, the burning of high-caste widows, kept spreading among upper-caste Hindus despite the efforts of Akbar and Shah Jahan to stop it.'],
        exits={
            'x': {'to': 'isfahan', 'at': 'q', 'travel': 'West over the mountains...\n\nIsfahan.'}},
        c15={'stations': [{'at': [37, 15], 'name': 'the emperor\'s pavilion', 'id': 'pavilion'}],
             'icecart': [7, 7], 'iceTime': 26}),
}

QUESTS = [
    {'id': 'tiger', 'title': 'The Tiger at Panipat', 'steps': [
        {'text': 'Meet Babur, the Tiger', 'done': 'babur_met'},
        {'text': 'Lash 4 cannon with leather strips', 'done': 'lash_done'},
        {'text': 'Fire the guns at the elephants', 'done': 'panipat_played'},
        {'text': 'Report to Babur', 'done': 'panipat_won'}]},
    {'id': 'city', 'title': 'The Inspector\'s Rounds', 'start': 'panipat_won', 'steps': [
        {'text': 'Go west and meet the inspector', 'done': 'insp_met'},
        {'text': 'Visit 4 bazaar sellers', 'done': 'rounds>=4'},
        {'text': 'Check the weights on the scales', 'done': 'scales_played'},
        {'text': 'Collect your pay', 'done': 'scales_won'}]},
    {'id': 'silk', 'title': 'Silk for the Shah', 'start': 'scales_won', 'steps': [
        {'text': 'Go east and meet Shah Abbas', 'done': 'abbas_met'},
        {'text': 'Carry 3 bales of silk to the loom', 'done': 'silk_done'},
        {'text': 'Tie the carpet knots', 'done': 'loom_won'},
        {'text': 'Show the carpet to the shah', 'done': 'abbas_gift'}]},
    {'id': 'ice', 'title': 'Ices for the Emperor', 'start': 'loom_won', 'steps': [
        {'text': 'Go east and meet Shah Jahan', 'done': 'sj_met'},
        {'text': 'Run 3 ices to the pavilion', 'done': 'ice_done'},
        {'text': 'Win a game of pachis', 'done': 'pachisi_won'}]},
    {'id': 'rift', 'title': 'Follow the Guns', 'start': 'babur_met', 'steps': [
        {'text': 'Collect 15 time shards', 'done': 'shards>=15'},
        {'text': 'Enter the rift by the Taj Mahal', 'done': 'never'}]},
]

# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

# Each term has a kind (person, group, place, battle, idea). Wrong answers in the
# fight come from the same kind first, so a person is never up against a place.
# No exact years: the timeline game is where dates are asked, and only as order.
VOCAB = [
    ('Gunpowder empires', 'Ottoman, Safavid and Mughal states built on cannon and muskets', 'idea'),
    ('Babur', 'Founder of the Mughal dynasty, known as the Tiger', 'person'),
    ('Battle of Panipat', 'Battle where Babur\'s cannon routed the Lodi army north of Delhi', 'battle'),
    ('Lodi sultans', 'Rulers of North India whom Babur defeated with cannon', 'group'),
    ('Mehmed II', 'Ottoman sultan whose siege cannon took Constantinople', 'person'),
    ('Janissaries', 'Ottoman infantry recruited as boys, who controlled the firearms', 'group'),
    ('Grand vizier', 'Head of the Ottoman bureaucracy, often more powerful than the sultan', 'person'),
    ('Dhimmis', 'Christians and Jews, people of the book, protected by Muslim rulers', 'group'),
    ('Suleymaniye', 'Great mosque of Constantinople, built by the architect Sinan', 'place'),
    ('Suleyman', 'Ottoman sultan known as the Magnificent', 'person'),
    ('Battle of Lepanto', 'Sea battle where Spain and Venice beat the Ottoman galley fleet', 'battle'),
    ('Safavids', 'Shi\'a dynasty of Persia that began as a family of Sufi preachers', 'group'),
    ('Red Heads', 'Nickname for Safavid followers, from the caps they wore', 'group'),
    ('Isma\'il', 'Sufi commander who took Tabriz and was proclaimed shah', 'person'),
    ('Battle of Chaldiran', 'Battle where Ottoman guns crushed the Safavid cavalry', 'battle'),
    ('Abbas the Great', 'Safavid shah who rebuilt the army and built up trade', 'person'),
    ('Isfahan', 'Safavid capital that Abbas I built around a great square', 'place'),
    ('Mullahs', 'Local mosque officials and prayer leaders in Safavid Iran', 'group'),
    ('Akbar', 'Mughal emperor who worked for peace between Hindus and Muslims', 'person'),
    ('Jizya', 'Head tax on Hindus that Akbar abolished', 'idea'),
    ('Din-i-Ilahi', 'Akbar\'s new faith, meant to unite Hindus and Muslims', 'idea'),
    ('Sati', 'Burning of high-caste widows, which Akbar prohibited', 'idea'),
    ('Rajputs', 'Hindu rulers whose families married into the Mughal aristocracy', 'group'),
    ('Taj Mahal', 'White marble tomb Shah Jahan built for his wife', 'place'),
    ('Nur Jahan', 'Empress who packed the Mughal court with her male relatives', 'person'),
    ('Calico', 'Indian cotton cloth that sold well to Europe\'s working classes', 'idea'),
    ('Battle of Khanua', 'Battle where Babur massed muskets and cannon to beat a Hindu army', 'battle'),
    ('Siege of Vienna', 'Ottoman attack on the capital of the Austrian Habsburgs', 'battle'),
    ('Hoogly', 'Portuguese trading post in Bengal that Mughal armies captured', 'place'),
    ('Shah Mosque', 'Blue-tiled house of prayer on the great square of Isfahan', 'place'),
    ('Saint Sophia', 'Cathedral that Mehmed II turned into a great mosque', 'place'),
    ('Aurangzeb', 'Mughal emperor who brought back the head tax on unbelievers', 'person'),
    ('Humayan', 'Son of the Mughal founder, driven out of India into exile in Persia', 'person'),
    ('Purdah', 'Seclusion of Indian women in their homes', 'idea'),
    ('Sikhs', 'Sect in northwest India that Mughal persecution turned anti-Muslim', 'group'),
    ('Marattas', 'Western India peoples who rebelled against Mughal control', 'group'),
]

TIMELINE = [
    ('Mehmed II takes Constantinople', 1453),
    ('Isma\'il takes Tabriz', 1501),
    ('Battle of Chaldiran', 1514),
    ('Suleyman begins his reign', 1520),
    ('Battle of Panipat', 1526),
    ('First Ottoman siege of Vienna', 1529),
    ('Humayan driven from India', 1540),
    ('Battle of Lepanto', 1571),
    ('Abbas the Great begins his reign', 1587),
    ('Shah Jahan begins his reign', 1627),
    ('Last Ottoman siege of Vienna', 1683),
    ('Fall of the Safavid dynasty', 1722),
    ('Nadir Shah invades India', 1739),
]

REGIONS = [
    ('Janissaries', 'Ottoman Empire'), ('Suleymaniye mosque', 'Ottoman Empire'), ('Battle of Lepanto', 'Ottoman Empire'),
    ('Constantinople', 'Ottoman Empire'), ('Grand vizier', 'Ottoman Empire'),
    ('Isfahan', 'Safavid Persia'), ('Shah Mosque', 'Safavid Persia'), ('Red Heads', 'Safavid Persia'),
    ('Tabriz', 'Safavid Persia'), ('Sherley brothers', 'Safavid Persia'),
    ('Battle of Panipat', 'Mughal India'), ('Taj Mahal', 'Mughal India'), ('Din-i-Ilahi', 'Mughal India'),
    ('Rajput princes', 'Mughal India'), ('Delhi, Agra and Lahore', 'Mughal India'),
]

# Each cause brings its own three wrong effects: true facts from the same empire
# and time, written like the right one, that this cause did not lead to.
CAUSE = [
    ('Babur\'s cannon roared and fired at Panipat', 'The Lodi war elephants panicked and trampled their own soldiers', [
        'Babur beat a much larger Hindu army at the Battle of Khanua',
        'Mughal armies captured the Portuguese trading post at Hoogly',
        'Humayan\'s armies were shattered and he fled to Persia']),
    ('Mehmed II\'s siege cannon battered the walls', 'The Ottomans captured Constantinople', [
        'Ottoman armies laid siege to Vienna',
        'Ottoman galleys captured Rhodes, Crete and Cyprus',
        'The Ottomans conquered Syria and Egypt']),
    ('The Janissaries controlled the firearms', 'The Janissaries grew strong enough to depose sultans', [
        'Janissaries were taken as boys from conquered lands like the Balkans',
        'Christian and Jewish merchants handled much of the Ottoman trade',
        'Ottoman galleys captured Rhodes, Crete and Cyprus']),
    ('Isma\'il threw his cavalry against Ottoman guns', 'The Safavids were crushed at the Battle of Chaldiran', [
        'Isma\'il\'s armies captured the city of Tabriz',
        'Afghan tribes besieged the Safavid capital at Isfahan',
        'Abbas built a standing army of nearly 40,000']),
    ('Tabriz was too far from Ottoman supplies', 'The Ottomans had to pull back before winter', [
        'The Safavids were crushed at the Battle of Chaldiran',
        'Persian replaced Turkish as the language of the court',
        'Isma\'il retreated to his palace and turned to drink']),
    ('The Sherley brothers taught cannon casting', 'Abbas built a standing army of nearly 40,000', [
        'Abbas built roads and rest houses for merchants',
        'Abbas laid out Isfahan around a great square',
        'Abbas set up royal silk and carpet workshops']),
    ('Abbas built roads and rest houses', 'Merchants and travelers could cross Persia safely', [
        'Persian carpets were in demand in many lands',
        'Abbas founded colleges and public baths',
        'Isfahan was laid out around a great square']),
    ('Persian silk and carpets sold well abroad', 'Abbas set up royal workshops to make more of them', [
        'Abbas had roads and rest houses built for travelers',
        'Abbas founded several colleges in his capital',
        'Abbas had great tiled mosques built at Isfahan']),
    ('Ottoman princes were kept inside the palace', 'Later sultans were weak and poorly prepared to rule', [
        'Corruption spread among Ottoman officials',
        'Silver from the Americas set off a long inflation',
        'Warrior aristocrats retreated to their rural estates']),
    ('Akbar wanted cooperation with Hindus', 'Akbar ended the jizya and allowed new temples', [
        'Akbar encouraged widows to remarry',
        'Akbar worked to improve the calendar',
        'Akbar personally rescued a widow from sati']),
    ('Indian cotton was cheap and easy to wash', 'Indian cloth sold well to Europe\'s working classes', [
        'Aurangzeb scolded his daughter for her see-through cotton',
        'Mughal armies captured the Portuguese post at Hoogly',
        'Jahangir and Shah Jahan expanded the painting workshops']),
    ('Shah Jahan\'s wife Mumtaz Mahal died', 'Shah Jahan built a white marble tomb for her', [
        'Shah Jahan planned a black marble tomb across the river',
        'Shah Jahan expanded the painting workshops',
        'Shah Jahan enjoyed polo matches and elephant fights']),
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
        {'bg': 'plain', 'time': 'dawn', 'weather': 'sand', 'title': '1450 - 1750', 'sub': 'The gunpowder empires',
         'cam': {'from': [140, 100, 1.2], 'to': [320, 100, 1.2], 'dur': 10000},
         'actors': [A('c15_babur', 200, id='babur'), A('c15_gunner', 250, id='gun'), A('c15_elephant', 380, id='el', flip=True)],
         'lines': [
             {'text': 'Three Muslim empires rise across Asia. The Ottomans, the Safavids and the Mughals. All three win with guns.'},
             {'text': 'April 1526. Babur the Tiger faces the Lodi sultan near Delhi. His army is outnumbered 10 to 1.'}]},
        {'bg': 'plain', 'time': 'day', 'title': 'Panipat', 'sub': 'Just north of Delhi', 'cut': 'wipe',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.1], 'dur': 8000},
         'actors': [A('c15_babur', 220, id='babur'), A('c15_humayan', 270, id='hum', flip=True)],
         'lines': [
             {'text': 'More than a thousand war elephants wait across the plain. Babur is counting on a line of cannon.'},
             {'text': 'And the first blast of the guns tears a hole in time. The heroes land in the middle of the camp.',
              'do': [B(0, 'flash', color=0xc9b8ff)]}]},
    ],
    'outro': [
        {'bg': 'garden', 'time': 'dusk', 'title': 'The age of guns', 'sub': 'Three empires, one weapon',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 9000},
         'actors': [A('c15_shahjahan', 240, id='sj')],
         'lines': [
             {'text': 'Cannon won the Ottomans Constantinople, kept Shah Abbas strong, and gave Babur India.'},
             {'text': 'But the Europeans are coming by sea, with guns of their own. The age of the Muslim empires will not last forever.'}]},
        {'bg': 'garden', 'time': 'night', 'weather': 'stars',
         'cam': {'from': [240, 100, 1.1], 'to': [240, 90, 1.25], 'dur': 4000},
         'props': [PR('rift', 240, id='rift', y=82, open=True)],
         'actors': [dict(h, hidden=False) for h in HEROES],
         'beats': [B(900, 'hop', who='hero*'), B(1300, 'rift', prop='rift', close=True), B(2400, 'flash', color=0xc9b8ff)],
         'lines': [{'text': 'The rift closes over the Jumna. The guns fall quiet, for now.'}]}],
}

CHAPTER = {
    'id': 'ch15-gunpowder-empires',
    'title': 'Chapter 15: The Gunpowder Empires',
    'boss': {'name': 'The Great Bombard', 'hp': 2300, 'sprite': 'c15_bombard',
             'bullets': {'rain': 'c15_ball', 'side': 'c15_stone', 'aimed': 'c15_shot', 'fan': 'c15_stone'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d, 'kind': k} for t, d, k in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e, 'wrong': w} for c, e, w in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'The Gunpowder Empires', 'start': 'panipat', 'shardsNeeded': 15, 'zoom': 1.5, 'music': 'caravan',
        'gateAt': 'the Taj Mahal garden', 'module': 'chapters/ch15/mod.js',
        'intro': 'Find 15 time shards to open the rift. Start with Babur, just above you. Follow the gold arrow. Press J for your journal.',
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


MOD_FLAGS = {'never', 'carrying', 'lash_done', 'panipat_played', 'scales_played', 'silk_done', 'loom_played',
             'ice', 'pachisi_played'}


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
        for n in a['c15']['people']:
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
    for t, d, k in VOCAB:
        if len(t) > 24 or len(d) > 75: errs.append(f'vocab too long: {t} ({len(d)})')
        if k not in ('person', 'group', 'place', 'battle', 'idea'): errs.append(f'vocab kind unknown: {t} {k}')
        if t.split()[-1].lower()[:4] in d.lower(): errs.append(f'definition gives away its term: {t}')
    for e, y in TIMELINE:
        if len(e) > 34: errs.append(f'timeline event too long: {e}')
    for t, r in REGIONS:
        if len(t) > 26 or len(r) > 16: errs.append(f'region too long: {t}')
    for c, e, w in CAUSE:
        if len(c) > 62 or len(e) > 75: errs.append(f'cause/effect too long: {c} -> {e}')
        if len(w) != 3 or e in w or any(len(x) > 75 for x in w): errs.append(f'cause needs 3 short wrong effects: {c}')
    if len({y for _, y in TIMELINE}) < 5: errs.append('timeline needs 5 distinct years')
    for s in player_text():
        if BANNED.search(s): errs.append(f'em dash or semicolon in: {s[:60]}')
    available = sum(r.count('*') for a in AREAS.values() for r in a['map']) + sum(
        d.get('shards', 0) for a in AREAS.values() for n in a['c15']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < CHAPTER['world']['shardsNeeded'] + 1: errs.append(f'only {available} shards for {CHAPTER["world"]["shardsNeeded"]} needed')
    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c15']['people']} for aid, a in AREAS.items()}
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
        for n in a['c15']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c = a['c15']
        for st in c.get('stations', []):
            x, y = st['at']
            if (aid, x, y) not in seen: errs.append(f'{aid}: station {st["name"]} not walkable')
    # The flat pachisi board must not block anyone.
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
    entry = {'id': CHAPTER['id'], 'title': CHAPTER['title'], 'subtitle': 'Cannon, carpets and the Taj Mahal',
             'number': 15, 'years': '1450-1750', 'color': '#3fb5a8', 'file': OUT}
    idx['chapters'] = [c for c in idx['chapters'] if c['id'] != CHAPTER['id']] + [entry]
    with open('data/chapters/index.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(idx, f, ensure_ascii=False, indent=2)
        f.write('\n')
    scrolls = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote {OUT} ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {scrolls} map shards)')


if __name__ == '__main__':
    main()
