"""Builds the "world" block of data/chapters/feudal-japan.json.

The four maps are laid out with put() and rect() calls instead of typed rows,
because a row that is one character short silently shifts everything. Run from
the project folder:

    python tools/build_japan_world.py

It checks that every map is the right size, uses only known characters, and
that every person, item, shard, exit and the rift gate can be reached on foot.
"""
import json
import random
import sys
from collections import deque

from rooms import Room, area, IN_TILES, IN_SOLID

W, H = 40, 24
GROUND = set('.,:_vr=~z')
SOLID = set('~zTSPBMKoLbhWE#ID^AYUVX[]')
THINGS = set('TSPBMKoLbhWE#ID^AnYUV')
TILES = GROUND | SOLID | THINGS


class Map:
    def __init__(self):
        self.g = [['.'] * W for _ in range(H)]

    def put(self, x, y, s):
        for i, ch in enumerate(s):
            self.g[y][x + i] = ch

    def rect(self, x, y, w, h, ch):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.g[yy][xx] = ch

    def col(self, x, y0, y1, ch):
        for yy in range(y0, y1 + 1):
            self.g[yy][x] = ch

    def row(self, y, x0, x1, ch):
        for xx in range(x0, x1 + 1):
            self.g[y][xx] = ch

    def border(self, mix='TTTTTB'):
        rng = random.Random(7)
        for x in range(W):
            self.g[0][x] = rng.choice(mix)
            self.g[H - 1][x] = rng.choice(mix)
        for y in range(H):
            self.g[y][0] = rng.choice(mix)
            self.g[y][W - 1] = rng.choice(mix)

    def scatter(self, chars, n, seed, box=(1, 1, W - 2, H - 2)):
        """Drops decoration on open grass, never touching anything that matters."""
        rng = random.Random(seed)
        x0, y0, x1, y1 = box
        placed = tries = 0
        while placed < n and tries < 4000:
            tries += 1
            x, y = rng.randint(x0, x1), rng.randint(y0, y1)
            if self.g[y][x] != '.':
                continue
            around = [self.g[yy][xx] for yy in range(y - 1, y + 2) for xx in range(x - 1, x + 2) if 0 <= xx < W and 0 <= yy < H]
            if any(c not in '.TSPBMK' for c in around):
                continue
            if sum(c != '.' for c in around) > 1:
                continue
            self.g[y][x] = rng.choice(chars)
            placed += 1

    def rows(self):
        return [''.join(r) for r in self.g]


# ---------------------------------------------------------------- Heian-kyo

def kyoto():
    m = Map()
    m.border('TTSTTB')
    # Imperial palace
    m.rect(9, 2, 17, 3, '^')
    m.put(9, 5, '#II#II#DDD#II#II#')
    m.row(6, 9, 25, 'v')
    m.rect(8, 7, 19, 5, '_')
    m.put(9, 7, 'L'); m.put(25, 7, 'L'); m.put(9, 11, 'L'); m.put(25, 11, 'L')
    m.put(12, 9, 'S'); m.put(22, 9, 'S')
    for y in (7, 9, 11):
        m.put(6, y, 'S'); m.put(28, y, 'S')
    m.put(17, 5, '{')            # the way into the throne hall
    m.put(20, 9, '2')            # Fujiwara regent
    m.put(14, 8, '3')            # Lady Murasaki
    # Roads
    m.rect(17, 12, 2, 2, ',')
    m.row(14, 1, 38, ',')
    m.put(39, 14, '>')
    m.col(17, 15, 20, ','); m.col(18, 15, 20, ',')
    m.put(17, 13, '@')
    # Koi pond with an island and a red bridge
    m.rect(2, 16, 9, 5, '~')
    for x, y in ((2, 16), (10, 16), (2, 20), (10, 20)):
        m.put(x, y, '.')
    m.put(5, 18, '.*.')
    m.put(8, 18, '===')
    m.put(4, 17, 'k'); m.put(5, 20, 'k'); m.put(8, 16, 'k')
    m.put(11, 16, 'S'); m.put(12, 20, 'S'); m.put(1, 15, 'S'); m.put(11, 19, 'L')
    m.put(13, 17, '4')           # poet by the pond
    m.put(14, 19, 'c')
    # Pagoda
    m.put(31, 9, 'XYX')
    m.put(29, 10, 'P'); m.put(35, 10, 'P'); m.put(30, 7, 'S'); m.put(35, 6, 'B')
    # Shrine: torii, path, shrine house
    m.col(31, 15, 16, ',')
    m.put(30, 17, '[n]')
    m.col(31, 18, 20, ',')
    m.row(20, 31, 36, ',')
    m.put(30, 19, 'L'); m.put(32, 19, 'L')
    m.rect(34, 16, 4, 2, '^')
    m.put(34, 18, '#DD#')
    m.col(35, 19, 19, ','); m.col(36, 19, 19, ',')
    m.put(33, 20, '5')           # shrine maiden
    m.put(37, 13, '6')           # signpost
    # Bamboo corner with a hidden shard
    m.rect(33, 1, 6, 1, 'B'); m.put(37, 2, 'BB'); m.put(33, 2, 'B'); m.put(38, 3, 'B'); m.put(33, 3, 'B')
    m.put(36, 3, '*')
    # Scattered Genji pages, a wisp
    m.put(3, 13, 'p'); m.put(27, 5, 'p'); m.put(37, 21, 'p')
    m.put(24, 18, 'w')
    m.scatter('SSSTP', 16, 11)
    return m


# ---------------------------------------------------------------- Shoen

def estate():
    m = Map()
    m.border('TTTTTP')
    m.row(1, 1, 38, 'M'); m.row(2, 1, 6, 'M'); m.row(2, 33, 38, 'M')
    # Road, river and bridge
    m.row(12, 1, 38, ',')
    m.put(0, 12, '<'); m.put(39, 12, '>')
    m.rect(29, 3, 2, 20, '~')
    m.rect(28, 3, 4, 3, '~'); m.put(28, 3, '.'); m.put(31, 3, '.')
    m.put(29, 12, '==')
    # Manor inside a fence
    m.rect(17, 3, 10, 3, '^')
    m.put(17, 6, '#II#DD#II#')
    m.row(7, 17, 26, 'v')
    m.row(2, 15, 27, 'W'); m.col(15, 3, 9, 'W'); m.col(27, 3, 9, 'W')
    m.row(9, 15, 27, 'W'); m.put(21, 9, ',,')
    m.col(21, 10, 11, ','); m.col(22, 10, 11, ',')
    m.put(21, 6, '{')            # the manor door
    m.put(24, 10, '3')           # samurai at the gate
    m.put(16, 8, 'h'); m.put(25, 8, 'h'); m.put(18, 8, 'S')
    # Farmhouses
    m.rect(3, 5, 4, 2, 'A'); m.put(3, 7, '#D##')
    m.rect(9, 4, 4, 2, 'A'); m.put(9, 6, '##D#')
    m.col(4, 8, 11, ','); m.col(11, 7, 11, ',')
    m.put(7, 9, 'h'); m.put(13, 8, 'K')
    m.put(6, 10, '4')            # peasant
    m.put(2, 4, '*')
    # Rice paddies either side of a dike path
    m.rect(3, 15, 6, 7, 'r'); m.rect(10, 15, 6, 7, 'r')
    m.col(9, 13, 21, ',')
    m.put(9, 14, '1')            # farmer
    m.put(5, 17, 'c'); m.put(13, 20, 'c')
    m.put(6, 20, 'w'); m.put(12, 16, 'w')
    # Storehouse
    m.rect(19, 15, 4, 2, '^'); m.put(19, 17, '#DD#')
    m.put(23, 17, 'h'); m.put(18, 18, 'h'); m.put(24, 18, 'h')
    # Bamboo grove across the river, with a shard deep inside
    m.rect(33, 14, 6, 8, 'B')
    m.col(35, 13, 19, '.'); m.row(19, 35, 37, '.'); m.put(37, 19, '*')
    m.put(37, 11, '5')           # signpost
    m.scatter('TTPPS', 14, 23)
    return m


# ---------------------------------------------------------------- Kamakura

def kamakura():
    m = Map()
    m.border('TTTTTP')
    m.rect(1, 1, 38, 2, 'M'); m.col(1, 3, 6, 'M'); m.col(38, 3, 8, 'M'); m.col(37, 3, 4, 'M'); m.col(2, 3, 4, 'M')
    # Bakufu headquarters
    m.rect(14, 4, 12, 3, '^')
    m.put(14, 7, '#II#IDDI#II#')
    m.row(8, 14, 25, 'v')
    m.rect(13, 9, 14, 3, '_')
    m.put(12, 9, 'b'); m.put(27, 9, 'b'); m.put(12, 11, 'b'); m.put(27, 11, 'b')
    m.put(19, 7, '{')            # the door of the shogunate's hall
    m.put(23, 10, '4')           # Mongol envoy
    # Roads: west road and the great avenue south
    m.row(12, 1, 20, ',')
    m.put(0, 12, '<')
    m.col(19, 12, 22, ','); m.col(20, 12, 22, ',')
    m.put(18, 18, '[n]')
    m.put(19, 23, '++')
    m.put(17, 16, 'L'); m.put(22, 16, 'L'); m.put(17, 20, 'L'); m.put(22, 20, 'L')
    m.put(22, 22, '5')           # signpost
    # Great Buddha
    m.rect(4, 9, 7, 2, '_')
    m.put(6, 8, 'XUX')
    m.put(4, 9, 'L'); m.put(10, 9, 'L')
    m.put(9, 10, '6')            # plaque
    m.put(3, 7, 'P'); m.put(11, 7, 'P')
    # Zen garden
    m.rect(4, 15, 8, 4, 'z')
    m.put(6, 16, 'o'); m.put(9, 17, 'o'); m.put(5, 18, 'o')
    m.put(13, 16, '2')           # Zen monk
    m.put(3, 14, 'P'); m.put(12, 14, 'B'); m.put(3, 19, 'B'); m.put(12, 19, 'P')
    # Warrior houses
    m.rect(28, 13, 6, 2, '^'); m.put(28, 15, '#ID#I#')
    m.rect(30, 5, 5, 2, '^'); m.put(30, 7, '#DI##')
    m.row(17, 26, 35, 'W'); m.put(30, 17, '.')
    m.put(31, 19, '3')           # gokenin
    m.put(35, 4, '*'); m.put(2, 21, '*')
    m.put(33, 21, 'w'); m.put(8, 21, 'w')
    m.scatter('TPPTS', 14, 31)
    return m


# ---------------------------------------------------------------- Hakata Bay

def hakata():
    m = Map()
    m.border('TTTTTT')
    # Sea and beach
    m.rect(0, 18, W, 6, '~')
    m.rect(0, 13, W, 5, ':')
    m.put(0, 13, 'K'); m.put(0, 14, 'K'); m.put(39, 13, 'K'); m.put(39, 15, 'K'); m.put(0, 16, 'K'); m.put(39, 17, 'K'); m.put(0, 15, 'K'); m.put(39, 14, 'K'); m.put(0, 17, 'K'); m.put(39, 16, 'K')
    m.put(8, 20, 'V'); m.put(22, 21, 'V'); m.put(33, 19, 'V'); m.put(15, 22, 'V')
    # The stone wall, with a gate and four gaps
    m.row(12, 0, 39, 'E')
    m.put(19, 12, ',,')
    for x in (7, 13, 26, 33):
        m.put(x, 12, 'e')
    # Camp
    m.col(19, 1, 11, ','); m.col(20, 1, 11, ',')
    m.put(19, 0, '++')
    m.row(10, 3, 36, ',')
    m.rect(4, 4, 4, 2, 'A'); m.put(4, 6, '#D##')
    m.rect(28, 3, 5, 2, 'A'); m.put(28, 5, '##D##')
    m.put(10, 9, 'b'); m.put(16, 9, 'b'); m.put(23, 9, 'b'); m.put(30, 9, 'b')
    m.put(9, 7, 'h'); m.put(10, 7, 'h'); m.put(25, 7, 'h'); m.put(34, 7, 'h')
    m.put(17, 10, '1')           # mason
    m.put(23, 11, '2')           # samurai captain
    m.put(5, 9, 'q'); m.put(13, 3, 'q'); m.put(26, 2, 'q'); m.put(36, 8, 'q')
    m.put(37, 2, '*')
    # Beach
    m.put(12, 15, '3')           # fisherman
    m.put(35, 16, '4')           # Mongol scout
    m.put(30, 15, 'G')
    m.put(2, 16, '*')
    m.put(26, 16, 'w'); m.put(8, 14, 'w')
    m.put(4, 14, 'K'); m.put(16, 16, 'K'); m.put(37, 14, 'K')
    m.scatter('TTTK', 12, 41, box=(1, 1, W - 2, 8))
    return m


# ---------------------------------------------------------------- Text

AREAS = {
    'kyoto': {
        'name': 'Heian-kyo',
        'sub': 'The imperial capital',
        'ambient': 'petals',
        'map': kyoto(),
        'scrolls': [
            "The Heian period (794-1185) was a golden age of court culture: poetry, calligraphy, incense, and elaborate ceremony.",
            "The Fujiwara clan dominated the Heian court by marrying their daughters to emperors and ruling as regents for the children."
        ],
        'exits': {'>': {'to': 'estate', 'at': '<', 'travel': "You leave the capital and follow the road east into the provinces, where the court's orders grow faint."}},
        'items': {'p': {'sprite': 'page', 'if': ['genji_start'], 'name': 'A page of Genji', 'text': 'A page of flowing kana script, a little damp. You tuck it away.', 'do': {'add': {'pages': 1}}}},
        'npcs': {
            '1': {'name': 'The Emperor', 'sprite': 'emperor', 'talk': [
                {'if': ['!tax_start'], 'mark': True, 'lines': [
                    "I am the Son of Heaven, descended from Amaterasu, the sun goddess.",
                    "Yet my treasury is empty. The great estates send me no rice.",
                    "Carry this tax order east to the estate lord. Remind him who rules Japan."], 'do': {'set': ['tax_start']}},
                {'if': ['tax_refused', '!tax_done'], 'mark': True, 'lines': [
                    "He refused? And showed you a charter of immunity...",
                    "So it is true. I reign, but I do not rule.",
                    "Take this shard. I have little else left to give."],
                 'do': {'set': ['tax_done'], 'shards': 1, 'note': "Shoen estates held charters that made them immune from imperial taxes and officials. The emperor reigned, but real power moved to those who held land."}},
                {'if': ['tax_start', '!tax_refused'], 'lines': ["The estate lies east along the road. Go."]},
                {'lines': ["Poetry, incense, moon-viewing. That is what remains for an emperor."]}]},
            '2': {'name': 'Fujiwara Regent', 'sprite': 'regentNoble', 'talk': [
                {'if': ['!fuji_done'], 'mark': True, 'lines': [
                    "I am a Fujiwara. We do not take the throne. We marry our daughters to it.",
                    "Every emperor is our grandson. Why seize power when you can inherit it?",
                    "Let us see whether you know where things belong in this world."],
                 'quiz': {'kind': 'region', 'count': 2,
                          'win': {'lines': ["Sharp. The court could use you."], 'do': {'set': ['fuji_done'], 'shards': 1}},
                          'lose': {'lines': ["Hm. Study the realm more closely, then return."]}}},
                {'lines': ["The emperor performs the rituals. We Fujiwara handle everything else."]}]},
            '3': {'name': 'Lady Murasaki', 'sprite': 'lady', 'talk': [
                {'if': ['!genji_start'], 'mark': True, 'lines': [
                    "I am called Murasaki Shikibu. I am writing a tale of a shining prince named Genji.",
                    "The wind scattered three pages of it across the capital. Would you find them for me?"], 'do': {'set': ['genji_start']}},
                {'if': ['genji_start', 'pages>=3', '!genji_done'], 'mark': True, 'lines': [
                    "All three pages! You have rescued my tale.",
                    "We court ladies write in kana, our own Japanese script. The men still labor away in Chinese."],
                 'do': {'set': ['genji_done'], 'shards': 1, 'note': "Around 1010 the court lady Murasaki Shikibu wrote The Tale of Genji, often called the world's first novel, in the Japanese kana script."}},
                {'if': ['genji_start', '!genji_done'], 'lines': ["Three pages are missing. Try the pond, the palace wall, and the shrine."]},
                {'lines': ["Read it someday. It has fifty-four chapters."]}]},
            '4': {'name': 'Court Poet', 'sprite': 'poet', 'lines': [
                "The blossoms fall so soon. That is why they are beautiful.",
                "We call it mono no aware: the gentle sadness of things that pass."]},
            '5': {'name': 'Shrine Maiden', 'sprite': 'miko', 'lines': [
                "Pass under the torii and you step out of the everyday world, into the world of the kami.",
                "Shinto is the way of the kami: spirits of mountains, rivers and ancestors. The emperor's line descends from the greatest of them."]},
            '6': {'name': 'Signpost', 'sprite': 'sign', 'lines': ["East: the provinces and the great estates. Beyond them, far Kamakura."]},
        },
    },
    'estate': {
        'name': 'A Shoen Estate',
        'sub': 'Tax-free land, far from the court',
        'ambient': 'leaves',
        'tint': [0xffb060, 0.05],
        'map': estate(),
        'scrolls': [
            "Shoen were private estates. Nobles and temples won charters freeing them from imperial taxes, and peasants farmed the land for the estate's lord.",
            "As shoen spread, less and less of Japan's rice reached the emperor. The court grew poor while provincial landholders grew strong."
        ],
        'exits': {
            '<': {'to': 'kyoto', 'at': '>', 'travel': "You follow the road west, back to the capital."},
            '>': {'to': 'kamakura', 'at': '<', 'if': ['letter'], 'name': 'Barrier guard',
                  'locked': "No one travels the road to Kamakura without a warrior's letter. Ask the samurai at the manor gate.",
                  'travel': "You walk the eastern sea road for twelve days. The court's world of poetry fades behind you. Ahead lies a city of warriors."}},
        'npcs': {
            '1': {'name': 'Farmer', 'sprite': 'farmer', 'talk': [
                {'if': ['!paddy_start'], 'mark': True, 'lines': [
                    "Rift wisps are spoiling the paddies! We cannot plant.",
                    "Drive off the two wisps in the fields and I will give you what I found in the mud."], 'do': {'set': ['paddy_start']}},
                {'if': ['paddy_start', 'wisps_estate>=2', '!paddy_done'], 'mark': True, 'lines': [
                    "The fields are quiet again. Thank you!",
                    "Here. It glows. Half our rice goes to the lord, but this is yours."], 'do': {'set': ['paddy_done'], 'shards': 1}},
                {'if': ['paddy_start', '!paddy_done'], 'lines': ["Two wisps haunt the paddies. Touch one and answer its riddle."]},
                {'lines': ["We plant, we weed, we harvest. The lord takes his share. That is the shoen."]}]},
            '2': {'name': 'Estate Lord', 'sprite': 'lord', 'talk': [
                {'if': ['tax_start', '!tax_refused'], 'mark': True, 'lines': [
                    "A tax order? From the emperor? Ha!",
                    "See this charter. My shoen is immune: no tax, and no imperial official may even set foot here.",
                    "Take your paper back to Heian-kyo. The rice stays with me."], 'do': {'set': ['tax_refused']}},
                {'lines': [
                    "Welcome to my shoen. Nobles and temples hold estates like this all over Japan.",
                    "The more land we shelter from taxes, the poorer the throne becomes. Such a pity."]}]},
            '3': {'name': 'Samurai', 'sprite': 'samurai', 'talk': [
                {'if': ['!letter'], 'mark': True, 'lines': [
                    "I am bushi, a warrior. My lord grants me land; I give him my sword.",
                    "The court cannot keep order out here, so lords arm men like me.",
                    "You want the road to Kamakura? First show me you know the warrior's world."],
                 'quiz': {'kind': 'vocab', 'count': 2,
                          'win': {'lines': ["Good. Take this letter of introduction to the shogun's capital."],
                                  'do': {'set': ['letter'], 'shards': 1, 'note': "The court could not police the provinces, so landowners armed their own warriors: the bushi, or samurai, who served a lord in exchange for land."}},
                          'lose': {'lines': ["Not yet. Learn more, then ask me again."]}}},
                {'lines': ["Loyalty, courage, honor. Kamakura lies east. Show your letter at the barrier."]}]},
            '4': {'name': 'Villager', 'sprite': 'fisher', 'lines': [
                "Tax collectors from the capital used to come. Not anymore. The lord's charter keeps them out.",
                "So we answer to him now, not to the emperor."]},
            '5': {'name': 'Signpost', 'sprite': 'sign', 'lines': ["East: Kamakura, twelve days on foot. West: Heian-kyo."]},
        },
    },
    'kamakura': {
        'name': 'Kamakura',
        'sub': "Seat of the shogun's bakufu",
        'ambient': 'leaves',
        'tint': [0xff8040, 0.06],
        'enter': {'set': ['seen_kamakura']},
        'map': kamakura(),
        'scrolls': [
            "In 1185 Minamoto no Yoritomo won the Genpei War. He set up the bakufu, a 'tent government' of warriors, at Kamakura, and took the title shogun in 1192.",
            "The emperor stayed in Kyoto with his court, but the shogun's government now made the real decisions. Japan had two centers: one of ceremony, one of power."
        ],
        'exits': {
            '<': {'to': 'estate', 'at': '>', 'travel': "You walk the long road west, back to the estates."},
            '+': {'to': 'hakata', 'at': '+', 'if': ['refused'], 'name': 'Gate guard',
                  'locked': "The southern road is closed by order of the regent. Speak with Hojo Tokimune first.",
                  'travel': "You travel many days south-west, by road and by ship, to the island of Kyushu. On the horizon: sails. Hundreds of them."}},
        'npcs': {
            '1': {'name': 'Hojo Tokimune', 'sprite': 'regent', 'talk': [
                {'if': ['demand', '!refused'], 'mark': True, 'lines': [
                    "I am Hojo Tokimune, shikken: regent to the shogun.",
                    "The shogun is a figurehead. The emperor writes poems. I decide.",
                    "The Khan wants Japan to kneel? He will get no reply. Go to Hakata Bay and help raise the wall."],
                 'do': {'set': ['refused'], 'shards': 1, 'note': "The Hojo family ruled the Kamakura bakufu as shikken, regents for the shogun. Hojo Tokimune rejected Kublai Khan's demands for tribute."}},
                {'if': ['wall_done', '!reward'], 'mark': True, 'lines': [
                    "The wall stands? Good.",
                    "And still I have no new land to give the men who built it and will bleed on it.",
                    "Remember that. Victory without reward makes angry warriors."],
                 'do': {'set': ['reward'], 'shards': 1, 'note': "Defending Japan won no new land, so the bakufu could not reward its warriors. Samurai loyalty weakened, and the Kamakura shogunate fell in 1333."}},
                {'if': ['!demand'], 'lines': ["I am busy. If the foreign envoy in my courtyard has a message, bring it to me."]},
                {'lines': ["Hakata Bay, on Kyushu. The southern road is open to you."]}]},
            '2': {'name': 'Zen Monk', 'sprite': 'monk', 'talk': [
                {'if': ['!zen_done'], 'mark': True, 'lines': [
                    "Sit. Breathe. A warrior who has faced his own mind does not fear the sword.",
                    "Zen came to us from China. Now answer me from stillness, not from haste."],
                 'quiz': {'kind': 'cause', 'count': 2,
                          'win': {'lines': ["Mm. Your mind is clear."],
                                  'do': {'set': ['zen_done'], 'shards': 1, 'note': "Zen Buddhism stressed meditation and self-discipline. It appealed strongly to the samurai of the Kamakura period."}},
                          'lose': {'lines': ["Too much noise in your head. Sit longer, then try again."]}}},
                {'lines': ["Rake the gravel. Watch the stones. That is all."]}]},
            '3': {'name': 'Gokenin', 'sprite': 'vassal', 'lines': [
                "I am gokenin, a houseman of the shogun. My family fought for Yoritomo.",
                "We serve for land. If a war brings no land... do not ask me what happens then."]},
            '4': {'name': 'Mongol Envoy', 'sprite': 'mongol', 'talk': [
                {'if': ['!demand'], 'mark': True, 'lines': [
                    "I carry the words of Kublai Khan, ruler of the Mongols, master of China and Korea.",
                    "Japan will send tribute and call him lord. Or Japan will see his fleet.",
                    "Take this letter to your regent. I await his answer."], 'do': {'set': ['demand']}},
                {'lines': ["The Khan's realm runs from Korea to Persia. Your islands are very small."]}]},
            '5': {'name': 'Signpost', 'sprite': 'sign', 'lines': ["South: the road to Kyushu and Hakata Bay."]},
            '6': {'name': 'Great Buddha', 'sprite': 'sign', 'lines': ["The Great Buddha of Kamakura: Amida, cast in bronze beginning in 1252. Pure Land Buddhism promised salvation to anyone who called his name."]},
        },
    },
    'hakata': {
        'name': 'Hakata Bay',
        'sub': "Kyushu. The Khan's fleet is here.",
        'ambient': 'rain',
        'tint': [0x0c1a38, 0.34],
        'enter': {'set': ['seen_hakata']},
        'map': hakata(),
        'scrolls': [
            "Kublai Khan's forces attacked Japan in 1274 and again in 1281. Both times, storms wrecked much of the invasion fleet.",
            "The Japanese called the storms kamikaze, 'divine wind', and came to believe their islands were protected by the kami."
        ],
        'exits': {'+': {'to': 'kamakura', 'at': '+', 'travel': "You make the long journey back north-east to Kamakura."}},
        'items': {'q': {'sprite': 'stone', 'if': ['wall_start'], 'name': 'A wall stone', 'text': 'A heavy, squared stone. Just what the mason needs.', 'do': {'add': {'stones': 1}}}},
        'props': {'e': {'sprite': 'rubble', 'solid': True, 'alt': {'if': ['wall_done'], 'sprite': 'wallblock'}}},
        'npcs': {
            '1': {'name': 'Wall Mason', 'sprite': 'mason', 'talk': [
                {'if': ['!wall_start'], 'mark': True, 'lines': [
                    "The regent wants a stone wall along the whole bay before the Mongols land.",
                    "We are four stones short. Find them around the camp and I will close the gaps."], 'do': {'set': ['wall_start']}},
                {'if': ['wall_start', 'stones>=4', '!wall_done'], 'mark': True, 'lines': [
                    "Four good stones! There. The wall is whole.",
                    "Let their horses try to climb that."],
                 'do': {'set': ['wall_done'], 'shards': 1, 'note': "After the first invasion, the bakufu ordered a stone wall built along Hakata Bay. In 1281 it kept the Mongol army from landing easily."}},
                {'if': ['wall_start', '!wall_done'], 'lines': ["Still short. Look around the camp, north of the wall."]},
                {'lines': ["Twenty kilometers of stone. Every vassal on Kyushu hauled his share."]}]},
            '2': {'name': 'Samurai Captain', 'sprite': 'samurai', 'lines': [
                "Last time we rode out one by one, calling out our names and ancestors.",
                "They answered with gongs, volleys of arrows, and iron balls that burst like thunder.",
                "This time we hold the wall, and strike their ships by night."]},
            '3': {'name': 'Fisherman', 'sprite': 'fisher', 'lines': [
                "The old ones say a great wind guards these islands. Kamikaze: the divine wind.",
                "Look at that sky. I would not want to be at anchor in the bay tonight."]},
            '4': {'name': 'Mongol Scout', 'sprite': 'mongol', 'lines': [
                "So many ships. Built in a hurry, by conquered shipwrights.",
                "I do not trust them in a storm."]},
        },
    },
}

QUESTS = [
    {'id': 'audience', 'title': 'An Audience', 'steps': [
        {'text': 'Speak with the Emperor at the palace', 'done': 'tax_start'}]},
    {'id': 'tax', 'title': 'The Empty Treasury', 'start': 'tax_start', 'steps': [
        {'text': 'Carry the tax order east to the estate lord', 'done': 'tax_refused'}]},
    {'id': 'road', 'title': 'The Road to Kamakura', 'start': 'tax_refused', 'steps': [
        {'text': "Earn a letter from the estate's samurai", 'done': 'letter'},
        {'text': 'Take the east road from the estate', 'done': 'seen_kamakura'}]},
    {'id': 'khan', 'title': "The Khan's Demand", 'start': 'seen_kamakura', 'steps': [
        {'text': 'Speak to the Mongol envoy in Kamakura', 'done': 'demand'},
        {'text': "Bring the Khan's letter to Hojo Tokimune", 'done': 'refused'},
        {'text': 'Take the south road to Hakata Bay', 'done': 'seen_hakata'}]},
    {'id': 'wall', 'title': 'Raise the Wall', 'start': 'seen_hakata', 'steps': [
        {'text': 'Talk to the wall mason', 'done': 'wall_start'},
        {'text': 'Find 4 stones around the camp', 'done': 'stones>=4'},
        {'text': 'Bring the stones to the mason', 'done': 'wall_done'}]},
    {'id': 'rift', 'title': 'Into the Rift', 'start': 'wall_done', 'steps': [
        {'text': 'Collect 8 time shards', 'done': 'shards>=8'},
        {'text': 'Step into the rift on the beach', 'done': 'rift_entered'}]},
    {'id': 'report', 'title': "The Emperor's Answer", 'start': 'tax_refused', 'steps': [
        {'text': 'Report back to the Emperor in Heian-kyo', 'done': 'tax_done'}]},
    {'id': 'genji', 'title': 'The Scattered Tale', 'start': 'genji_start', 'steps': [
        {'text': 'Find 3 pages of Genji in the capital', 'done': 'pages>=3'},
        {'text': 'Return the pages to Lady Murasaki', 'done': 'genji_done'}]},
    {'id': 'paddy', 'title': 'Wisps in the Paddies', 'start': 'paddy_start', 'steps': [
        {'text': 'Defeat 2 wisps at the estate', 'done': 'wisps_estate>=2'},
        {'text': 'Tell the farmer', 'done': 'paddy_done'}]},
    {'id': 'zen', 'title': 'A Quiet Mind', 'start': 'seen_kamakura', 'steps': [
        {'text': "Pass the Zen monk's test in Kamakura", 'done': 'zen_done'}]},
    {'id': 'lesson', 'title': "The Regent's Lesson", 'start': 'wall_done', 'steps': [
        {'text': 'Tell Tokimune the wall is finished', 'done': 'reward'}]},
]


# ---------------------------------------------------------------- Rooms

def add_rooms():
    """Buildings you can enter. Their owners move indoors."""
    def door(to, locked=None, cond=None):
        d = {'to': to, 'at': 'x', 'as': 'D'}
        if cond: d.update({'if': cond, 'locked': locked, 'name': 'The door'})
        return d

    hall = Room(15, 9, 'VWHWVWAWVWHWV')
    hall.put(7, 2, 'O').put(7, 3, '1').each('L', (2, 2), (12, 2)).each('P', (4, 2), (10, 2))
    hall.each('T', (3, 5), (11, 5)).each('C', (3, 6), (11, 6), (6, 5), (8, 5))
    AREAS['kyoto'].setdefault('exits', {})['{'] = door('palace')
    AREAS['palace'] = area('The Throne Hall', 'Inside the imperial palace', 'japan', hall, 'kyoto', '{',
                           npcs={'1': AREAS['kyoto']['npcs'].pop('1')},
                           walkers=[{'sprite': 'regentNoble', 'path': [[2, 7], [5, 7]], 'speed': 14, 'pause': 2600},
                                    {'sprite': 'lady', 'path': [[12, 7], [9, 7]], 'speed': 13, 'pause': 3200}])

    manor = Room(13, 8, 'SWVWHWHWVWS')
    manor.put(6, 3, '2').each('K', (1, 2), (11, 2)).put(9, 2, 'L').each('J', (10, 5), (11, 5))
    manor.put(3, 4, 'T').each('C', (2, 4), (4, 4), (3, 5)).put(1, 6, 'B')
    AREAS['estate'].setdefault('exits', {})['{'] = door('manor')
    AREAS['manor'] = area("The Lord's Manor", 'Rice, records and armour', 'japan', manor, 'estate', '{',
                          npcs={'2': AREAS['estate']['npcs'].pop('2')})

    bakufu = Room(15, 9, 'HWVWHWAWHWVWH')
    bakufu.put(7, 3, '1').each('R', (1, 2), (13, 2)).each('L', (4, 2), (10, 2))
    bakufu.each('T', (3, 5), (11, 5)).each('C', (3, 6), (11, 6), (5, 3), (9, 3))
    AREAS['kamakura'].setdefault('exits', {})['{'] = door('bakufu')
    AREAS['bakufu'] = area('The Bakufu', "The shogunate's headquarters", 'japan', bakufu, 'kamakura', '{',
                           npcs={'1': AREAS['kamakura']['npcs'].pop('1')},
                           walkers=[{'sprite': 'vassal', 'path': [[5, 7], [9, 7]], 'speed': 16, 'pause': 2200}])


add_rooms()


# ---------------------------------------------------------------- Checks

def check():
    errors = []
    grids = {}
    for aid, a in AREAS.items():
        rows = a['map'].rows()
        grids[aid] = rows
        indoor = a.get('indoor')
        if not indoor and (len(rows) != H or any(len(r) != W for r in rows)):
            errors.append(f'{aid}: wrong size')
        tiles = IN_TILES if indoor else TILES
        known = tiles | set('@*wGck') | set(a.get('npcs', {})) | set(a.get('items', {})) | set(a.get('props', {})) | set(a.get('exits', {}))
        for y, r in enumerate(rows):
            for x, ch in enumerate(r):
                if ch not in known:
                    errors.append(f'{aid}: unknown character {ch!r} at {x},{y}')
        for group in ('npcs', 'items', 'props', 'exits'):
            for ch in a.get(group, {}):
                if ch in tiles:
                    errors.append(f'{aid}: {group} key {ch!r} is a tile character')
                if not any(ch in r for r in rows):
                    errors.append(f'{aid}: {group} key {ch!r} is not on the map')
        n_shards = sum(r.count('*') for r in rows)
        if n_shards != len(a.get('scrolls', [])):
            errors.append(f'{aid}: {n_shards} shards but {len(a.get("scrolls", []))} scrolls')

    def walkable(aid, x, y):
        if not (0 <= y < len(grids[aid]) and 0 <= x < len(grids[aid][0])):
            return False
        ch = grids[aid][y][x]
        if ch in (IN_SOLID if AREAS[aid].get('indoor') else SOLID):
            return False
        if AREAS[aid].get('props', {}).get(ch, {}).get('solid'):
            return False
        return ch not in AREAS[aid].get('npcs', {})

    # Flood fill from the start, following exits (locks ignored).
    start = next((x, y) for y, r in enumerate(grids['kyoto']) for x, ch in enumerate(r) if ch == '@')
    seen = {('kyoto',) + start}
    todo = deque(seen)
    while todo:
        aid, x, y = todo.popleft()
        ch = grids[aid][y][x]
        ex = AREAS[aid].get('exits', {}).get(ch)
        if ex:
            for yy, r in enumerate(grids[ex['to']]):
                for xx, c2 in enumerate(r):
                    if c2 == ex['at'] and (ex['to'], xx, yy) not in seen:
                        seen.add((ex['to'], xx, yy)); todo.append((ex['to'], xx, yy))
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (aid, x + dx, y + dy)
            if n not in seen and walkable(aid, x + dx, y + dy):
                seen.add(n); todo.append(n)
    for aid, rows in grids.items():
        a = AREAS[aid]
        for y, r in enumerate(rows):
            for x, ch in enumerate(r):
                if ch in a.get('npcs', {}):
                    if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                        errors.append(f'{aid}: nobody can reach {a["npcs"][ch]["name"]} at {x},{y}')
                elif ch in '*wG' or ch in a.get('items', {}) or ch in a.get('exits', {}):
                    if (aid, x, y) not in seen:
                        errors.append(f'{aid}: cannot reach {ch!r} at {x},{y}')
    for aid, a in AREAS.items():
        for n in a.get('npcs', {}).values():
            texts = list(n.get('lines', []))
            for t in n.get('talk', []):
                texts += t.get('lines', [])
                for k in ('win', 'lose'):
                    texts += t.get('quiz', {}).get(k, {}).get('lines', [])
            for s in texts:
                if len(s) > 165:
                    errors.append(f'{aid}: line too long ({len(s)}): {s[:40]}...')
    for q in QUESTS:
        for st in q['steps']:
            if len(st['text']) > 46:
                errors.append(f'quest step too long ({len(st["text"])}): {st["text"]}')
    return errors, grids


def main():
    errors, grids = check()
    for aid, rows in grids.items():
        print(aid)
        print('\n'.join(rows))
    if errors:
        print('\nERRORS:\n' + '\n'.join(errors))
        sys.exit(1)
    areas = {}
    for aid, a in AREAS.items():
        areas[aid] = {**a, 'map': grids[aid]}
    world = {
        'name': 'Japan, age of the samurai',
        'start': 'kyoto',
        'shardsNeeded': 8,
        'intro': "Find 8 time shards to open the rift. Start by speaking with the Emperor at the palace. Press J at any time for your journal.",
        'quests': QUESTS,
        'areas': areas,
    }
    path = 'data/chapters/feudal-japan.json'
    with open(path, encoding='utf-8') as f:
        chapter = json.load(f)
    chapter['world'] = world
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(chapter, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print('\nOK: wrote', path)


if __name__ == '__main__':
    main()
