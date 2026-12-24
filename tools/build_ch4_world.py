"""Builds data/chapters/ch4-east-asia-warlords.json.

Every fact and key term follows Chapter 4, "East Asia in the Era of Warlords"
(Stearns, World Civilizations): 4.1 The Mongol Era in Chinese History,
4.2 The Fall of the House of Yuan, 4.3 The Rise of the Samurai in Japan,
4.4 Vietnam: Resistance and Expansionism. The wording is our own.

    python tools/build_ch4_world.py

This chapter brings its own art and gameplay in src/chapters/ch4/ (world.module).
The "c4" block of each area is read only by that code:
  decor    [sprite, x, y, {if, sprite}?]  big pictures (their footprint is marked X here)
  people   NPC defs placed by the mod (same fields as "npcs", plus "at", "showIf", "hideIf")
  ...      and one block per mechanic, documented in src/chapters/ch4/mod.js.
People and decor live there because a map only has about 30 free characters.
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
OUT = 'ch4-east-asia-warlords.json'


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
# 1. DADU, Kubilai Khan's capital (present-day Beijing)
# ==========================================================================

def dadu():
    m = Map(48, 34, '_')
    m.rect(0, 0, 48, 1, 'H'); m.rect(0, 33, 48, 1, 'H'); m.rect(0, 0, 1, 34, 'H'); m.rect(47, 0, 1, 34, 'H')

    # Palace precinct (rows 1-9): the Chinese-style palace, the Mongol tent camp, the ancestor temple.
    m.rect(1, 1, 46, 9, '.')
    m.rect(15, 2, 19, 7, 'm'); m.rect(23, 7, 3, 3, 'm')
    m.deco('c4_palace', 24, 6, half=4, up=3)
    for x, y in ((5, 4), (10, 4), (7, 8)): m.deco('c4_ger', x, y, half=1, up=1)
    m.deco('c4_temple', 39, 5, half=3, up=2)
    m.deco('c4_lantern', 18, 7); m.deco('c4_lantern', 30, 7)
    m.deco('c4_horse', 13, 5, solid=True)
    for x, y in ((1, 1), (14, 1), (34, 1), (46, 1), (13, 8), (34, 8), (45, 8), (1, 9)): m.put(x, y, 'T')
    m.put(24, 8, 'G')
    m.who('elder', 3, 6); m.who('huntress', 9, 6); m.who('kinswoman', 12, 7); m.who('prince', 36, 7)
    m.who('tutor', 38, 7); m.who('musician', 19, 8); m.who('khan', 21, 8)
    m.put(44, 2, '*'); m.put(30, 9, 'w')

    # Palace wall and its gatehouse.
    m.rect(1, 10, 46, 1, 'H'); m.put(22, 10, 'X_X')
    m.deco('c4_gatehouse', 23, 10, solid=False)
    m.who('guard1', 21, 11)

    # Inner city (rows 11-21): observatory, hospital, censors bureau, the shut exam hall.
    m.deco('c4_observatory', 8, 15, half=2, up=2)
    m.deco('c4_hospital', 17, 13, half=2, up=1)
    m.deco('c4_office', 31, 13, half=2, up=1)
    m.deco('c4_examhall', 41, 13, half=3, up=1)
    for x in (4, 36, 44): m.deco('c4_house', x, 20, half=1, up=1)
    for x, y in ((2, 11), (12, 11), (26, 11), (46, 12), (21, 18), (26, 18)): m.put(x, y, 'T')
    m.deco('c4_lantern', 22, 12); m.deco('c4_lantern', 24, 12)
    m.who('astronomer', 5, 16); m.who('doctor', 11, 16); m.who('architect', 17, 15); m.who('clerk', 13, 19)
    m.who('censor', 31, 15); m.who('scholar', 41, 15)
    m.put(2, 12, '*'); m.put(19, 20, 'w')
    m.put(0, 16, 'x'); m.put(0, 17, 'x')      # west gate: out to the fields

    # Inner wall and gatehouse.
    m.rect(1, 22, 46, 1, 'H'); m.put(22, 22, 'X_X')
    m.deco('c4_gatehouse', 23, 22, solid=False)
    m.who('guard2', 21, 23)

    # Outer city (rows 23-32): the market, the theater, travellers from everywhere.
    for x in range(3, 13):
        if x != 7: m.put(x, 25, 'N'); m.put(x, 29, 'N')
    m.deco('c4_stage', 36, 26, half=3, up=1)
    m.deco('c4_house', 18, 26, half=1, up=1); m.deco('c4_house', 28, 30, half=1, up=1)
    m.deco('c4_lantern', 32, 27); m.deco('c4_lantern', 40, 27)
    for x, y in ((15, 31), (31, 24), (46, 24), (1, 32)): m.put(x, y, 'T')
    m.who('registrar', 26, 31); m.who('changer', 8, 27); m.who('manager', 31, 28); m.who('polo', 37, 29)
    m.who('nestorian', 41, 31); m.who('daoist', 17, 29); m.who('monk', 22, 28); m.who('peddler', 13, 31)
    for i, (x, y) in enumerate(((2, 30), (20, 24), (44, 28)), 1): m.who(f'lost{i}', x, y)
    for i, x in enumerate((34, 36, 38), 1): m.who(f'stage{i}', x, 27)
    m.put(45, 31, '*'); m.put(13, 27, 'w'); m.put(30, 25, 'w')
    m.put(24, 31, '@')
    m.put(23, 33, 'q'); m.put(24, 33, 'q')     # south gate: the road to Vietnam
    m.put(47, 27, 'p'); m.put(47, 28, 'p')     # east gate: the fleet to Japan
    m.put(3, 31, 'u')                          # a tear in time, into the 1350s
    return m


RANK_NOTE = 'Yuan society was ranked: Mongols on top, their Central Asian nomadic and Muslim allies next, then ethnic Chinese, then the minority peoples of the south.'

DADU_PEOPLE = {
    'registrar': NPC('Registrar of Persons', 'c4_clerk', [
        T(['Name? Never mind. Where are you from? Nowhere? Nowhere must be in the south.',
           'Here in the Great Khan\'s China everyone has a rank. Mongols first. Then their Central Asian and Muslim allies. Then the Chinese of the north.',
           'Last come the minority peoples of the south. That is you. Rank 4. Mind the guards at the inner gate.'],
          ['!reg_met'], True, {'set': ['reg_met'], 'note': RANK_NOTE}),
        T(['Rank is about who you are, not what you do. Officially. Unofficially, a good word from someone important goes a long way.']),
    ]),
    'guard1': NPC('Palace Guard', 'c4_guard', [
        T(['Only Mongols and the Khan\'s guests pass this gate. Rank 1, stranger.', 'Lady Chabi is out in the fields west of the inner city. If she vouches for you, I will look the other way.'], ['!rank1'], True),
        T(['The Lady\'s guest. Go on through. The Khan holds court on the palace terrace.']),
    ]),
    'guard2': NPC('Inner Gate Guard', 'c4_guard', [
        T(['Southerners stay in the outer city. Rank 3 or better for the inner city.', 'Someone in the outer city with friends at court could get you re-registered. The theater people know everybody.'], ['!rank3'], True),
        T(['Papers say rank 3. Fine. Watch out for the censors in there. They watch everyone.']),
    ]),
    'manager': NPC('Theater Manager', 'c4_manager', [
        T(['Disaster! Tonight we play the Romance of the West Chamber for the court, and three of my actors have wandered off.',
           'Under the Song, scholars called actors "mean people." Now the Mongol lords adore us. My stars get mobbed in the market.',
           'Find all three and send them back to the stage. I have friends at court. I can fix your papers.'], ['!actors_start'], True, {'set': ['actors_start']}),
        T(['Still missing some. One likes the market crowds, one hides near the inner wall, one went east past the stage.'], ['actors_start', 'actors<3']),
        T(['The whole cast! Here, new papers. Rank 3, "northern Chinese, well connected." Do not ask how.',
           'And take this. It fell out of the sky during rehearsal. Glows a bit.'], ['actors>=3', '!rank3'], True,
          {'set': ['rank3'], 'shards': 1, 'note': 'Popular musical dramas flourished under the Yuan, above all the Romance of the West Chamber. Actors, long scorned as "mean people," became celebrities, which rankled the scholar-gentry.'}),
        T(['Poetry and essays wilt under the Mongols, the scholars say. Fine. The plays have never been better.']),
    ]),
    'polo': NPC('Marco Polo', 'c4_polo', [
        T(['Marco Polo, of Venice! I have served the Great Khan as an administrator for seventeen years.',
           'Palaces roofed in gold, cities bigger than any in Europe, money made of paper. Nobody at home will believe a word.',
           'I am writing it all down anyway. A Book of Marvels. Some of it I may have heard from other travellers.'], ['!polo_met'], True,
          {'set': ['polo_met'], 'note': 'Marco Polo served Kubilai as an administrator for 17 years. His account of the palaces, cities and wealth of the Yuan empire stirred European interest in Asia and later inspired navigators such as Columbus.'}),
        T(['Mark my words. One day some sailor will read my book and try to reach China by sea.']),
    ]),
    'changer': NPC('Money Changer', 'c4_merchant', [
        T(['Paper money! Lighter than coins, and the Khan keeps printing more of it.',
           'The Mongols love merchants. The old Confucian scholars called us parasites. Now we are rich, the roads are better, and the navy hunts down pirates.'], ['!money_met'], True,
          {'set': ['money_met'], 'note': 'Under the Yuan, merchants prospered and commerce boomed, helped by better transport and more paper money. Mongol war fleets also put down pirates who threatened river and sea trade.'}),
        T(['Coins are so heavy. Have you tried paper? Very modern.']),
    ]),
    'peddler': NPC('Potter', 'c4_artisan', [
        T(['When the Mongols take a city, they kill many. But skilled artisans they spare. Useful hands.',
           'So here I am, a humble potter, treated better by barbarians than the scholars ever treated me.']),
    ]),
    'nestorian': NPC('Nestorian Christian', 'c4_nestorian', [
        T(['I am a Nestorian Christian from the west. The Great Khan lets every faith worship as it likes.',
           'Buddhists, Daoists, Muslims, Latin Christians like the Venetian, and my own people. All welcome at court.']),
    ]),
    'daoist': NPC('Daoist Priest', 'c4_daoist', [
        T(['The Khan keeps Buddhist, Daoist and Confucian advisors. He listens to all of us.', 'Then he does what he likes. As khans do.']),
    ]),
    'monk': NPC('Buddhist Monk', 'c4_monk', [
        T(['Lady Chabi, the Khan\'s wife, is a friend to Buddhists. She speaks for us at the highest level of government.']),
    ]),
    'astronomer': NPC('Persian Astronomer', 'c4_astronomer', [
        T(['Ah, a visitor! I came from Persia with instruments the Chinese had never seen.',
           'With them we corrected the Chinese calendar and drew the most accurate maps China has known.',
           'Help me sort my notes tonight? Is each thing Mongol, Chinese or from Muslim lands?'], ['!stars_won'], True, {'mod': 'game:stars'}),
        T(['Perfect sightings! I will tell the court you are a scholar of the Muslim school. Rank 2, I think.', 'Here, a shard of fallen star. Probably.'], ['stars_won', '!rank2'], True,
          {'set': ['rank2'], 'shards': 1, 'note': 'Persian astronomers brought Middle Eastern instruments to the Yuan court, corrected the Chinese calendar and made some of the most accurate maps the Chinese had ever seen.'}),
        T(['The stars do not care who rules China. That is why I like them.']),
    ]),
    'doctor': NPC('Muslim Doctor', 'c4_doctor', [
        T(['Muslim doctors run the imperial hospitals here. We have translated 36 volumes of Muslim medicine for the imperial library.',
           'A good doctor asks good questions. Here is one for you.'], ['!doc_done'], True, None,
          Q('cause', ['A sound diagnosis! Take this.'], {'set': ['doc_done'], 'shards': 1, 'note': 'Muslim doctors ran the Yuan imperial hospitals and added translations of 36 volumes on Muslim medicine to the imperial library.'},
            'Wrong. Rest, drink tea, and try again.')),
        T(['Muslims sit just below the Mongols in this empire. Persians and Turks are among the Khan\'s closest advisors.']),
    ]),
    'architect': NPC('Muslim Architect', 'c4_architect', [
        T(['You like the imperial city? I designed parts of it. Chinese style, built under Muslim supervision.',
           'I also drew up a new tax plan. Tax collecting is architecture too. Just with angrier visitors.'], ['!arch_met'], True,
          {'set': ['arch_met'], 'note': 'Muslims designed and supervised the building of Kubilai\'s Chinese-style imperial city at Dadu and proposed new systems for more efficient tax collection.'}),
        T(['Every beam here is Chinese. Every plan was checked by a Muslim. Every guard is a Mongol. That is Dadu.']),
    ]),
    'clerk': NPC('Chinese Clerk', 'c4_scholar', [
        T(['I keep records for the Mongols. But the top documents are in Mongol script, and Chinese scholars are forbidden to learn it.',
           'Mongols may not marry Chinese. Even friendships are discouraged. The Khan wants his people kept apart from us.'], ['!sep_met'], True,
          {'set': ['sep_met'], 'note': 'Kubilai passed laws to keep Mongols and Chinese apart. Chinese scholars could not learn the Mongol script, Mongols could not marry ethnic Chinese, and Mongol armies stayed separate.'}),
        T(['We Chinese run the offices at the regional and local level. At the top we may only advise.']),
    ]),
    'censor': NPC('Chief Censor', 'c4_censor', [
        T(['The censors bureau. Bigger than ever, and busier. We watch every official, every hour.',
           'My censors patrol these streets. If one stops you, answer well. Fools go back to the gate.'], ['!censor_met'], True,
          {'set': ['censor_met'], 'note': 'Under the Yuan an enlarged and more intrusive censors bureau, staffed by Mongol officials, scrutinized the work of Chinese bureaucrats at every level.'}),
        T(['I am not watching you. I am observing you. It is completely different.']),
    ]),
    'scholar': NPC('Unemployed Scholar', 'c4_scholar', [
        T(['The examination hall. Locked. The Jin stopped the civil service exams, and the Khan refuses to bring them back.',
           'His Confucian advisors begged him. No. So scholars like me cannot climb to office. Exactly what he wants.',
           'I still study. Quiz me? No, I quiz you. Which came first?'], ['!sch_done'], True, None,
          Q('timeline', ['Correct. Someday these doors will open again. Take this.'], {'set': ['sch_done'], 'shards': 1, 'note': 'Kubilai refused to restore the civil service exams. This kept Confucian scholars from dominating politics, and most of the scholar-gentry saw the Mongols as uncouth barbarians.'},
            'Wrong! Even a barbarian would know that. Try again.', 2)),
        T(['Barbarians in the palace, actors in the papers, merchants in silk. The world is upside down.']),
    ]),
    'elder': NPC('Mongol Elder', 'c4_mongol', [
        T(['The Khan sleeps in a palace now. A PALACE. With walls. And a roof that does not fold up.',
           'He uses the Chinese calendar, plays Chinese music, offers sacrifices at an ancestor temple. At least they let us pitch our tents in the imperial city.']),
    ]),
    'huntress': NPC('Mongol Huntress', 'c4_huntress', [
        T(['Bind my feet like the Chinese ladies? Ha! How would I ride?',
           'We Mongol women keep our property, run our households and go where we please. I lead my own hunting party.'], ['!hunt_met'], True,
          {'set': ['hunt_met'], 'note': 'Mongol women in Yuan China refused foot-binding, kept their property rights and control of the household, moved freely, and rode to the hunt, sometimes leading their own hunting parties.'}),
        T(['Tomorrow we hunt deer. You can carry the bags.']),
    ]),
    'kinswoman': NPC("The Khan's Kinswoman", 'c4_wrestler', [
        T(['I am the daughter of the Great Khan\'s cousin. I have been to war.',
           'Suitors line up to marry me. I told them: throw me in a wrestling match first. None has.',
           'You are no suitor. But a practice bout? Catch only the women the sign names!'], ['!wrestle_won'], True, {'mod': 'game:wrestle'}),
        T(['You threw me! Do not get ideas, I am still not marrying anyone.', 'Take this for the bruise.'], ['wrestle_won', '!kin_done'], True,
          {'set': ['kin_done'], 'shards': 1, 'note': 'The daughter of one of Kubilai\'s cousins went to war and refused to marry until a suitor could throw her in a wrestling match.'}),
        T(['Again tomorrow. I will win.']),
    ]),
    'prince': NPC("The Khan's Son", 'c4_prince', [
        T(['My father wants me to be a proper Chinese emperor. So I have the best Confucian tutor in the empire.', 'Also I am not allowed to say "proper" with my mouth full.']),
    ]),
    'tutor': NPC('Confucian Tutor', 'c4_tutor', [
        T(['The Khan admires Chinese civilization, but he fears his Mongols will vanish into it.',
           'So he builds a Chinese palace and keeps a Mongol camp beside it. A man with one foot in each saddle.']),
    ]),
    'musician': NPC('Court Musician', 'c4_courtmusician', [
        T(['The Khan brought Chinese rituals and classical music into his court. We play for every ceremony.', 'The Mongol lords prefer songs about horses. We compromise. Songs about Chinese horses.']),
    ]),
    'khan': NPC('Kubilai Khan', 'c4_khan', [
        T(['(The Great Khan does not look up. A servant whispers: "His Majesty receives only Mongols and honored guests.")'], ['!rank1']),
        T(['I am Kubilai, grandson of Chinggis, Great Khan and emperor of China. My dynasty is the Yuan.',
           'I took the Song. I sent fleets against Japan and armies into Vietnam. Korea gave me its ships.',
           'Something is pulling at time around me. I feel it. Take this, and tell me if it frightens you.'], ['rank1', '!khan_met'], True,
          {'set': ['khan_met'], 'shards': 1, 'note': 'Kubilai Khan, grandson of Chinggis, completed the conquest of the Song in 1279 and ruled China as founder of the Yuan dynasty. He also launched invasions of Korea, Japan and Vietnam.'}),
        T(['Japan sank my fleets twice. Vietnam burned its own fields rather than feed my armies. An empire must learn when to stop.', 'I have not learned it yet.'])
    ]),
}
for i in (1, 2, 3):
    DADU_PEOPLE[f'lost{i}'] = NPC('Famous Actor', f'c4_actor{i}', [
        T([('Me? Lost? I was signing autographs.', 'The play! Already? Tell the manager I was rehearsing in public.', 'Is that the time? A star is never late. The play starts when I arrive.')[i - 1]],
          ['actors_start', f'!actor{i}'], True, {'set': [f'actor{i}'], 'add': {'actors': 1}}),
        T(['Darling, I would love to talk, but my fans.'])], hideIf=f'actor{i}')
    DADU_PEOPLE[f'stage{i}'] = NPC('Actor', f'c4_actor{i}', [
        T([('Tonight, the Romance of the West Chamber! A scholar, a young lady, a monastery, and a lot of sighing.',
            'The old scholars called us mean people. Now lords ask for our autographs.',
            'I play the maid. The maid always steals the show.')[i - 1]])], showIf=f'actor{i}')


# ==========================================================================
# 2. THE FIELDS OUTSIDE DADU
# ==========================================================================

def fields():
    m = Map(32, 20, '.')
    for x in range(32):
        m.put(x, 0, 'T' if x % 3 else 'P')
        m.put(x, 19, 'T' if (x + 1) % 4 else '.')
    m.rect(0, 1, 1, 18, 'T')
    m.rect(31, 1, 1, 18, 'H'); m.put(31, 9, 'x'); m.put(31, 10, 'x')
    m.rect(1, 9, 30, 2, ',')
    m.rect(25, 4, 4, 4, ',')
    m.rect(24, 3, 6, 1, 'W'); m.rect(24, 3, 1, 6, 'W'); m.rect(29, 3, 1, 6, 'W'); m.put(24, 8, 'WW'); m.put(28, 8, 'WW')
    m.deco('c4_granary', 26, 16, half=2, up=2)
    m.deco('c4_farmhouse', 4, 16, half=1, up=1)
    m.deco('c4_school', 14, 16, half=2, up=1)
    m.who('chabi', 21, 11); m.who('general', 23, 12); m.who('farmer', 6, 11); m.who('keeper', 22, 15)
    m.who('teacher', 11, 17); m.who('rider', 17, 8)
    m.put(2, 18, '*'); m.put(12, 7, 'w')
    return m


FIELDS_PEOPLE = {
    'chabi': NPC('Lady Chabi', 'c4_chabi', [
        T(['I am Chabi, wife of the Great Khan. He listens to me on matters of state. Usually.',
           'The general wants to turn these fields into pasture for the cavalry ponies. Look, the ponies are already in the crops!',
           'Herd them back into the pen to the north-east. Walk toward them and they run away from you.'], ['!ponies_start'], True, {'set': ['ponies_start']}),
        T(['They are still loose in the crops. Come at them from the far side and drive them toward the pen gate.'], ['ponies_start', '!ponies_herded']),
        T(['Well done. Farmers who eat are farmers who do not rebel. I will tell the Khan, and he will forbid this pasture plan.',
           'And you are my guest now. Show the palace guard. Rank 1.'], ['ponies_herded', '!rank1'], True,
          {'set': ['rank1'], 'shards': 1, 'note': 'Chabi, Kubilai\'s wife, was one of his key advisors. She promoted Buddhist interests, urged gentle treatment of the defeated Song family, and blocked a plan to turn farmland near the capital into pasture.'}),
        T(['Harsh treatment of the Song survivors would only anger the north. I told my husband so. Kindness is also politics.']),
    ]),
    'general': NPC('Mongol General', 'c4_general', [
        T(['Grass! Our ponies need grass. These Chinese grow rice and millet everywhere. Wasteful.'], ['!ponies_herded']),
        T(['The Lady has spoken. The Khan has forbidden cavalrymen to turn croplands into pasture. Fine. My ponies will eat... something.']),
    ]),
    'farmer': NPC('Farmer', 'c4_farmer', [
        T(['The Khan lowered our taxes and our forced labor. And now we pay the government directly, not the old local tax farmers.', 'Funny. The barbarians treat farmers better than some emperors did.']),
    ]),
    'keeper': NPC('Granary Keeper', 'c4_keeperold', [
        T(['This granary was falling apart in the late Song. The Khan restored the whole system.', 'In good years we store grain. In famine years we hand it out. Simple. Like most good ideas.'], ['!gran_met'], True,
          {'set': ['gran_met'], 'note': 'Kubilai restored the granary system for famine relief, which had been badly neglected in the late Song, and tried to reduce peasant taxes and forced labor.'}),
        T(['Rats are the true enemy of the granary. Not Mongols. Rats.']),
    ]),
    'teacher': NPC('Village Teacher', 'c4_teacher', [
        T(['The Khan\'s advisors plan schools in every village. Basic reading and counting, for farmers\' children!',
           'The scholars hate it. Learning was always for the elite. Prove you deserve a desk.'], ['!teach_done'], True, None,
          Q('vocab', ['Excellent! Top of the class. A shard for the top student.'], {'set': ['teach_done'], 'shards': 1, 'note': 'Kubilai and his advisors planned elementary education in the villages. Had it been carried out, it would have challenged the elite-centered Chinese education system.'},
            'Hmm. Stay after class and try again.', 2)),
        T(['Repeat after me. One plus one is two. A Mongol on a horse is still a Mongol.']),
    ]),
    'rider': NPC('Mongol Cavalryman', 'c4_rider', [
        T(['These are my ponies, you know. They just like millet. Who doesn\'t?']),
    ]),
}


# ==========================================================================
# 3. THE COUNTRYSIDE, 1340s to 1368: the fall of the Yuan and the rise of the Ming
# ==========================================================================

def country():
    m = Map(46, 30, '.')
    for x in range(46):
        m.put(x, 0, 'M' if x % 4 else 'T'); m.put(x, 29, 'K' if x % 5 == 0 else 'T')
    m.rect(0, 1, 1, 28, 'T')
    m.rect(42, 1, 4, 28, '~'); m.rect(41, 1, 1, 28, ':')
    m.put(42, 12, 'XVX')
    m.rect(1, 13, 40, 2, ','); m.rect(21, 1, 2, 28, ',')
    # the Buddhist monastery where young Zhu lives
    m.deco('c4_monastery', 8, 6, half=3, up=3); m.put(4, 8, 'T'); m.put(12, 8, 'T')
    m.who('abbot', 7, 9); m.who('zhu', 10, 9)
    # the village and its granary
    for x, y in ((4, 18), (10, 18), (4, 25), (15, 24)): m.deco('c4_farmhouse', x, y, half=1, up=1)
    m.deco('c4_storehut', 9, 24, half=1, up=1)
    m.rect(5, 20, 8, 2, ',')
    m.who('hungry', 7, 21); m.who('elder', 10, 25); m.who('mender', 2, 21)
    # a corrupt official's storehouse, fat with tax rice
    m.deco('c4_storehouse', 33, 7, half=2, up=2)
    m.who('official', 31, 9); m.who('storeclerk', 35, 9)
    # the White Lotus and the rebels
    m.deco('c4_lotus', 28, 17, half=0, up=0)
    m.who('lotus', 27, 18); m.who('rebel1', 32, 23); m.who('rebel2', 34, 23)
    m.who('boatman', 40, 15)
    # Ming: the exam hall, the emperor on the road, the old Mongol name boards, wild land
    m.deco('c4_examhall', 31, 27, half=3, up=1, alt=('ming', 'c4_examhall_open'))
    m.who('hongwu', 25, 11); m.who('empress', 27, 11); m.who('nervous', 24, 16); m.who('examiner', 28, 25)
    m.who('weaver', 17, 21); m.who('diker', 39, 18); m.who('exile', 13, 11)
    for i, (x, y) in enumerate(((15, 10), (18, 17), (36, 12), (6, 15)), 1): m.who(f'board{i}', x, y)
    for i, (x, y) in enumerate(((15, 27), (19, 26), (26, 21), (37, 20)), 1): m.who(f'wild{i}', x, y)
    for x, y in ((16, 4), (27, 3), (38, 4), (2, 27), (24, 27), (38, 26)): m.put(x, y, 'T')
    m.put(20, 4, 'e')                          # the ripple in time, once Zhu has gone
    m.put(40, 2, '*'); m.put(2, 11, '*'); m.put(14, 6, 'w'); m.put(30, 15, 'w')
    m.put(22, 28, 'u')                         # the tear back to Dadu
    return m


ZHU_NOTE = 'Zhu Yuanzhang lost both parents and two brothers to plague in 1344. He survived by begging and living in a Buddhist monastery, then left to join a rebel band in the late 1340s.'
COUNTRY_PEOPLE = {
    'abbot': NPC('Abbot', 'c4_abbot', [
        T(['These are the 1350s. Bandits and pirates everywhere, and the government too weak to stop them.',
           'Famine in the villages. Our monastery feeds who it can. Speak to young Zhu. He came to us with nothing.'], ['!ming']),
        T(['Our old novice is emperor now. He still sends us rice. And a very stern letter about our accounts.']),
    ], hideIf='ming'),
    'zhu': NPC('Zhu, a young monk', 'c4_zhu', [
        T(['In 1344 a plague took my mother, my father and two of my brothers. My last brother and I begged for land to bury them.',
           'Since then I beg, or I sweep floors here, so I do not starve.',
           'The village down the road is starving too. The official across the river road has rice. Can you help them?'], ['!zhu_met'], True,
          {'set': ['zhu_met'], 'note': ZHU_NOTE}),
        T(['Three sacks would keep that village alive. Talk to the clerk at the official\'s storehouse, east of the crossroads.'], ['zhu_met', '!rice_done']),
        T(['You fed them. And I hear the White Lotus is preaching, and rebel bands are fighting over who leads.',
           'I cannot sweep floors while the country burns. I am going to join a rebel band.', 'Do not tell the abbot. Well, tell him gently.'],
          ['rice_done', 'lotus_met', 'rebels_met', '!zhu_gone'], True, {'set': ['zhu_gone']}),
        T(['Have you met the White Lotus preacher by the shrine, and the rebel leaders to the south-east? I want to know what is happening out there.'], ['rice_done']),
    ], hideIf='zhu_gone'),
    'hungry': NPC('Hungry Villager', 'c4_peasant', [
        T(['Taxes up, forced labor up, and the harvest failed. The officials take a cut of everything.',
           'Our elder waits by the granary. It is empty.'], ['!rice_done']),
        T(['Rice! And now they say a man called Zhu leads a rebel army. Some say he was a beggar.'], ['!ming']),
        T(['The new emperor says land that nobody farms belongs, tax-free, to whoever clears it. My cousin is clearing three fields.']),
    ]),
    'elder': NPC('Village Elder', 'c4_elder', [
        T(['Rice! You carried it all this way? Into the granary it goes.'], ['carrying'], True, {'mod': 'deliver'}),
        T(['Three sacks! This village will see the spring.', 'Take this strange glowing thing. It fell into the granary. We cannot eat it.'], ['rice>=3', '!rice_done'], True,
          {'set': ['rice_done'], 'shards': 1, 'note': 'By the 1350s Yuan decline was plain: banditry, piracy, famine and local uprisings, while corrupt officials and rising taxes and forced labor squeezed the peasants.'}),
        T(['We need three sacks from the storehouse to the north-east. Set them down here, at the granary door. Watch the road. Bandits.'], ['zhu_met', '!rice_done']),
        T(['The granary is full again. Thank you, traveller.']),
    ]),
    'mender': NPC('Road Mender', 'c4_peasant2', [
        T(['Forced labor. I mend the official\'s road for no pay, while my own field grows weeds.', 'The tax farmers are back too. The old Khan sent them away. His heirs let them in again.'], ['!ming']),
        T(['The emperor lowered forced labor! I am mending my own fence today. For fun.']),
    ]),
    'official': NPC('Tax Official', 'c4_official', [
        T(['Graft? What a word. I collect taxes. A little extra stays with me. A tip, for my trouble.',
           'Since Lady Chabi died, and then her son, the court is in chaos. Nobody checks my books.'], ['!ming'], True,
          {'set': ['graft_met'], 'note': 'After Chabi died around 1281 and her son a few years later, Yuan rule decayed. Corrupt Muslim and Chinese officials took graft, and taxes and forced labor rose.'}),
    ], hideIf='ming'),
    'storeclerk': NPC('Storehouse Clerk', 'c4_clerk', [
        T(['That makes three sacks. Any more and the master will notice. Go and see the elder at the granary.'], ['rice>=3', '!rice_done']),
        T(['My master skims tax rice and stacks it here. Half of it was taken from that village.',
           'I cannot hand it out myself. But if three sacks walked off with you... all at once, mind. Bandits watch the road.'], ['zhu_met', '!rice_done', '!carrying'], True, {'mod': 'carry:rice'}),
        T(['You already have the sacks. Off you go, quickly!'], ['carrying']),
        T(['Rice for the village? Speak to the young monk at the monastery first.'], ['!zhu_met']),
        T(['The master never noticed. He never counts what he stole.']),
    ], hideIf='ming'),
    'lotus': NPC('White Lotus Preacher', 'c4_lotus_preacher', [
        T(['The White Lotus Society calls on all people to cast out the Mongol dynasty!',
           'Our masters have magic powers. They heal our followers. They confound our enemies.', 'Probably. Join us!'], ['!ming'], True,
          {'set': ['lotus_met'], 'note': 'Secret religious sects such as the White Lotus Society worked to overthrow the Yuan. Their leaders claimed magical powers to heal followers and confound enemies, which encouraged peasant revolt.'}),
    ], hideIf='ming'),
    'rebel1': NPC('Rebel Leader', 'c4_rebel', [
        T(['I will overthrow the Mongols and be the next emperor!'], ['!ming']),
    ], hideIf='ming'),
    'rebel2': NPC('Other Rebel Leader', 'c4_rebel2', [
        T(['No, I will! He cannot even hold a spear the right way round.', 'Rebels always quarrel. That is how the Mongols stay in power. And how other rebels win.'], ['!ming'], True, {'set': ['rebels_met']}),
    ], hideIf='ming'),
    'boatman': NPC('Boatman', 'c4_boatman', [
        T(['Pirates on the river, pirates on the coast. The navy that used to hunt them is gone to rot.']),
    ], hideIf='ming'),
    # ---------------- 1368: the Ming ----------------
    'hongwu': NPC('The Hongwu Emperor', 'c4_hongwu', [
        T(['It is 1368. I was Zhu Yuanzhang, a beggar monk. Now I am the Hongwu emperor, founder of the Ming dynasty.',
           'Every trace of the Mongols must go. Their dress, their names, their palaces. The nomads have fled beyond the Great Wall.',
           'Tear down the four Mongol name boards around here. And clear four plots of wild land, so farmers can own them.'], ['ming', '!hw_start'], True, {'set': ['hw_start']}),
        T(['Four boards and four plots. Keep at it.'], ['hw_start', '!hw_done', 'boards<4']),
        T(['Four boards and four plots. Keep at it.'], ['hw_start', '!hw_done', 'plots<4']),
        T(['Good. Land that nobody farms now belongs, tax-free, to whoever clears and plants it. I want a China of farmers who own their fields.'],
          ['boards>=4', 'plots>=4', '!hw_done'], True,
          {'set': ['hw_done'], 'shards': 1, 'note': 'The Hongwu emperor purged Mongol dress and names, made unoccupied land the tax-exempt property of whoever cleared it, built dikes and irrigation, and lowered forced labor.'}),
        T(['I abolished the chief minister. All that power now sits with me. Easier to watch.', 'I also had some Confucian passages I disliked removed from the exams. Forever.']),
    ], showIf='ming'),
    'empress': NPC('Empress Ma', 'c4_empress', [
        T(['My husband scolded me for asking how the common people are doing. Not my business, he said.',
           'I told him: you are the father of the people, so I am their mother. Of course I worry about my children.',
           'He also decreed that an emperor\'s wives must come from humble families. I am humble. I am just very good at arguing.']),
    ], showIf='ming'),
    'nervous': NPC('Nervous Official', 'c4_official2', [
        T(['Have you heard? Officials found corrupt or incompetent are beaten in public, before the whole court.',
           'Many do not survive. Those who do never recover from the shame. I triple-check everything now.'], ['ming'], True,
          {'set': ['beat_met'], 'note': 'Hongwu introduced public beatings for officials found guilty of corruption or incompetence. Many died, and the humiliation was shared by the whole scholar-gentry.'}),
    ], showIf='ming'),
    'examiner': NPC('Ming Examiner', 'c4_examiner', [
        T(['The examination hall is open again! Hongwu has restored the civil service exams and made them bigger than ever.',
           'Scholars run the government again. Sit down. Three questions.'], ['ming', '!exam_done'], True, None,
          Q('mixed', ['You pass! A scholar of the Ming. Take this.'], {'set': ['exam_done'], 'shards': 1, 'note': 'Under the Ming the civil service exams were reinstated and expanded, the academies were funded again, and Confucian scholars returned to the highest offices.'},
            'You fail. Study harder and sit the exam again.', 3)),
        T(['Under the Ming, exams will decide who governs more than under any earlier dynasty.']),
    ], showIf='ming'),
    'weaver': NPC('Silk Weaver', 'c4_weaver', [
        T(['Silk and cotton! The emperor encourages handicrafts in the villages. Spare hours, spare cloth, spare coins.']),
    ], showIf='ming'),
    'diker': NPC('Dike Builder', 'c4_peasant2', [
        T(['Dikes and irrigation ditches, all along the river. Better water, bigger harvests.', 'Hongwu grew up hungry. He remembers.']),
    ], showIf='ming'),
    'exile': NPC('Exiled Prince', 'c4_prince2', [
        T(['I am a relative of the emperor. So I have been sent to a nice estate far from the capital. Forever.',
           'No plots, no rivals, no fights over the throne. Also no fun.']),
    ], showIf='ming'),
}
for i in range(1, 5):
    COUNTRY_PEOPLE[f'board{i}'] = NPC('Mongol Name Board', 'c4_board', [
        T(['A board with a Mongol name, put up in Yuan times. Pull it down? Yes!'], ['hw_start', f'!board{i}'], True, {'set': [f'board{i}'], 'add': {'boards': 1}, 'mod': 'tear'}),
        T(['A Mongol name in fresh paint. The Ming emperor will not like it.'])], showIf='ming', hideIf=f'board{i}', still=True)
    COUNTRY_PEOPLE[f'wild{i}'] = NPC('Overgrown Land', 'c4_brush', [
        T(['Weeds and brambles. Nobody owns this land. Clear it, and a farmer can claim it tax-free.'], ['hw_start', f'!wild{i}'], True, {'set': [f'wild{i}'], 'add': {'plots': 1}, 'mod': 'clear'}),
        T(['Weeds and brambles.'])], showIf='ming', hideIf=f'wild{i}', still=True)


# ==========================================================================
# 4. A BUSHI FORTRESS, Japan, 1330s
# ==========================================================================

def fort():
    m = Map(44, 30, '.')
    for x in range(44):
        m.put(x, 0, 'T' if x % 3 else 'P'); m.put(x, 29, 'T' if x % 4 else 'S')
    m.rect(43, 1, 1, 28, 'T')
    m.rect(0, 1, 1, 28, 'T'); m.put(0, 14, 'x'); m.put(0, 15, 'x')
    # the moat-like ditch, crossed by one bridge
    m.rect(12, 5, 20, 1, '~'); m.rect(12, 22, 20, 1, '~'); m.rect(12, 5, 1, 18, '~'); m.rect(31, 5, 1, 18, '~')
    m.put(21, 22, '=='); m.rect(1, 14, 11, 2, ','); m.rect(21, 23, 2, 6, ','); m.rect(13, 23, 8, 1, ',')
    m.rect(1, 23, 12, 1, ','); m.rect(1, 16, 1, 7, ',')
    # wooden and earthen walls around the compound (inside: x14-29, y7-20)
    m.rect(13, 6, 18, 1, 'X'); m.rect(13, 21, 18, 1, 'X'); m.rect(13, 7, 1, 14, 'X'); m.rect(30, 7, 1, 14, 'X')
    m.put(21, 21, '__')
    for x in range(13, 31):
        m.deco('c4_palisade', x, 6, solid=False)
        if x not in (21, 22): m.deco('c4_palisade', x, 21, solid=False)
    for y in range(7, 21): m.deco('c4_palisade_s', 13, y, solid=False); m.deco('c4_palisade_s', 30, y, solid=False)
    m.deco('c4_gate_jp', 21, 21, solid=False, dx=8)
    m.rect(14, 7, 16, 14, '_')
    m.deco('c4_hall_jp', 22, 10, half=3, up=2)
    m.deco('c4_kura', 16, 10, half=1, up=1)
    m.deco('c4_forge', 27, 10, half=1, up=1)
    m.deco('c4_stable', 16, 18, half=1, up=1)
    m.deco('c4_armory', 27, 18, half=1, up=1)
    m.deco('c4_well', 22, 15)
    m.who('steward', 21, 12); m.who('lord', 24, 12); m.who('veteran', 19, 15); m.who('smith', 28, 12); m.who('young', 25, 16)
    # outside the walls
    m.rect(2, 24, 10, 4, 'r'); m.who('serf', 6, 23)
    m.each = None
    for x, y in ((34, 2), (37, 3), (40, 2), (41, 6), (35, 6), (39, 5)): m.put(x, y, 'T')
    m.who('burner', 37, 5)
    m.put(36, 25, 'h'); m.put(38, 25, 'h'); m.who('haycutter', 37, 26)
    m.who('fletcher', 3, 8); m.who('roper', 8, 4)
    m.put(37, 14, 'XUX'); m.who('pilgrim1', 36, 16); m.who('pilgrim2', 40, 16)
    m.who('messenger', 5, 12); m.who('courtier', 26, 26); m.who('zen', 18, 2); m.who('champion', 14, 25)
    for x, y in ((3, 3), (10, 9), (33, 20), (40, 21), (8, 18), (26, 3)): m.put(x, y, 'S')
    m.put(42, 28, '*'); m.put(2, 2, '*'); m.put(9, 21, 'w'); m.put(36, 10, 'w')
    return m


FORT_PEOPLE = {
    'steward': NPC('Fort Steward', 'c4_steward', [
        T(['Welcome to the house of our lord. This fort stands on its own. Granary, forge, stables, well, armory, all inside our walls and ditch.',
           'The emperor sits in Kyoto, the "Son of Heaven," and rules nothing. Out here, the bushi rule.',
           'Help me stock the fort. Five loads: rice, charcoal, hay, arrows and rope. Carry each one to its building.'], ['!stock_start'], True, {'set': ['stock_start']}),
        T(['Rice from the serf in the paddies, charcoal from the burner in the woods, hay from the meadow, arrows from the fletcher, rope from the rope-maker.'], ['stock_start', 'stocked<5']),
        T(['All five! Now we could hold out for months. Go and see the lord. Something is brewing at the bridge.'], ['stocked>=5', '!stock_done'], True,
          {'set': ['stock_done'], 'note': 'Bushi lords built self-contained forts with wooden or earthen walls and moat-like ditches, holding granaries, blacksmith forges, stables, wells and armories. They also made law and collected revenue.'}),
        T(['A fort that can feed, arm and water itself does not need the emperor. Or anyone.']),
    ]),
    'lord': NPC('Lord of the House', 'c4_daimyo', [
        T(['I am lord here. My samurai are loyal to me. Not to Kyoto. Not to Kamakura. To me.'], ['!stock_done']),
        T(['Our neighbor\'s champion waits at the bridge. Our men have agreed the time and the place of the fight.',
           'First, the custom. Each warrior shouts his lineage, while the other shouts his own back. Go and out-shout him!'], ['stock_done', '!shout_won'], True),
        T(['You out-shouted him! Our house is honored. Take this.'], ['shout_won', '!lord_done'], True,
          {'set': ['lord_done'], 'shards': 1, 'note': 'Samurai fought for local lords. The time and place of battles were often negotiated, and warriors proclaimed their lineage before fighting while foes shouted back their own. Seppuku saved honor in defeat.'}),
        T(['A samurai who is defeated or disgraced may take his own life by seppuku. Honor matters more than life to us.']),
    ]),
    'champion': NPC("Neighbor's Champion", 'c4_champion', [
        T(['I am... (he takes a very deep breath)', 'Prove you know Japan. Find the one fact that is not about samurai Japan!'], ['stock_done', '!shout_won'], True, {'mod': 'game:shout'}),
        T(['My ears are still ringing. Next time we negotiate a quieter fight.']),
    ]),
    'veteran': NPC('Old Warrior', 'c4_veteran', [
        T(['In my grandfather\'s day we fought with longbows and spears. Straight swords too.',
           'Now these youngsters only care about their curved steel swords. Pretty, I admit.']),
    ]),
    'young': NPC('Young Samurai', 'c4_samurai2', [
        T(['After the Mongols came in 1274 and 1281, the smiths were set to work refashioning our swords. Mine is the finest blade on Honshu.', 'I have not used it yet. Battles are rare and very polite.']),
    ]),
    'smith': NPC('Swordsmith', 'c4_smith', [
        T(['Mongol leather armor was so thick our old swords bounced off. Since then, we forge better.',
           'Bring charcoal for the forge, if the steward asks. A forge without charcoal is just a sad table.']),
    ]),
    'serf': NPC('Serf', 'c4_serf', [
        T(['Rice for the granary? Here, take a bale.'], ['stock_start', '!got_rice', '!hold_rice'], True, {'mod': 'carry:rice'}),
        T(['I am bound to this land. Serfs may not carry swords, and may not ride horses.', 'I may carry turnips. Watch out, turnips.']),
    ]),
    'burner': NPC('Charcoal Burner', 'c4_burner', [
        T(['Charcoal for the forge. Mind your sleeves.'], ['stock_start', '!got_charcoal', '!hold_charcoal'], True, {'mod': 'carry:charcoal'}),
        T(['Smoke in my eyes for thirty years. I see fine. Mostly.']),
    ]),
    'haycutter': NPC('Hay Cutter', 'c4_serf2', [
        T(['Hay for the stables. The horses are picky, but they will eat it.'], ['stock_start', '!got_hay', '!hold_hay'], True, {'mod': 'carry:hay'}),
        T(['The samurai ride, we cut hay. That is the order of things.']),
    ]),
    'fletcher': NPC('Fletcher', 'c4_fletcher', [
        T(['A bundle of arrows for the armory. Do not test them on the way.'], ['stock_start', '!got_arrows', '!hold_arrows'], True, {'mod': 'carry:arrows'}),
        T(['The longbow is still useful, whatever the young ones think.']),
    ]),
    'roper': NPC('Rope Maker', 'c4_roper', [
        T(['Rope for the well bucket. Strong enough to hold a samurai. Or a bucket.'], ['stock_start', '!got_rope', '!hold_rope'], True, {'mod': 'carry:rope'}),
        T(['Rope holds the whole world together. And the well bucket.']),
    ]),
    'pilgrim1': NPC('Pilgrim', 'c4_pilgrim', [
        T(['We follow the pure land sect. Peasants like us cannot read the sutras, but we can make pilgrimages and pray.',
           'Faith can carry you to paradise. Even if your feet hurt the whole way.'], ['!pure_met'], True,
          {'set': ['pure_met'], 'note': 'Peasants in Japan\'s warrior age were bound to the land as serfs. Many turned to the popular pure land sect of Buddhism and went on pilgrimages.'}),
        T(['Next year, a longer pilgrimage. With better sandals.']),
    ]),
    'pilgrim2': NPC('Pilgrim', 'c4_pilgrim2', [T(['My husband walks too fast. Faith does not need to hurry.'])]),
    'zen': NPC('Zen Monk', 'c4_zen', [
        T(['When the Mongols came, the regent Hojo Tokimune leaned on a Buddhist monk like me.',
           'Afterward he became a great patron of Zen and the warrior code. Sit. Clear your mind. Then answer.'], ['!zen_done'], True, None,
          Q('region', ['Your mind is clear. Take this.'], {'set': ['zen_done'], 'shards': 1, 'note': 'During the Mongol invasions, Hojo Tokimune relied on a Buddhist monk. He became a major patron of Zen Buddhism and the Bushido warrior code, which shaped Japan\'s warrior elite.'},
            'Your mind is cluttered. Breathe, and try again.', 2)),
        T(['A falling leaf does not ask which way is down.']),
    ]),
    'messenger': NPC('Confused Messenger', 'c4_messenger', [
        T(['I carry a message for the emperor! Well, for the shogun, who acts for the emperor.',
           'No, wait. The Hojo regents give the orders, in the shogun\'s name, who acts in the emperor\'s name. Three tiers!',
           'Who actually reads this?'], ['!tiers_met'], True,
          {'set': ['tiers_met'], 'note': 'After the Gempei Wars, Minamoto Yoritomo set up the bakufu at Kamakura. Later the Hojo family ruled as regents for the shogun, who ruled in the emperor\'s name: a three-tier system.'}),
        T(['Yoritomo was so suspicious, he turned on his own brother Yoshitsune. Messengers learn to run fast.']),
    ]),
    'courtier': NPC('Fleeing Courtier', 'c4_courtier', [
        T(['A warlord named Ashikaga has thrown down the Kamakura shoguns and set up his own shogunate.',
           'The emperor refused to bow, so Ashikaga drove him out of Kyoto. We are fleeing to Yoshino, in the mountains.', 'I packed only my best robes. And a poem about packing.']),
    ]),
}


# ==========================================================================
# 5. THE RED RIVER, Vietnam, 1285
# ==========================================================================

ROAD = [(50, 7), (40, 7), (40, 14), (30, 14), (30, 9), (18, 9), (18, 18), (28, 18), (28, 24), (12, 24), (12, 28), (6, 28)]
PADDIES = [(42, 9, 6, 3), (32, 10, 6, 3), (20, 11, 6, 5), (30, 19, 8, 4), (14, 20, 8, 3), (14, 25, 8, 2)]
AMBUSH = [(25, 7), (37, 16), (16, 14), (25, 22), (9, 26)]


def river():
    m = Map(52, 32, '.')
    m.rect(0, 0, 52, 3, '~'); m.rect(0, 3, 52, 1, ':')
    for x in range(52): m.put(x, 31, 'M' if x < 30 else 'K')
    m.rect(0, 4, 1, 27, 'M'); m.rect(1, 13, 2, 17, 'M'); m.rect(51, 4, 1, 27, 'T'); m.put(51, 7, 'x'); m.put(51, 8, 'x')
    for (ax, ay), (bx, by) in zip(ROAD, ROAD[1:]):
        m.rect(min(ax, bx), min(ay, by), abs(ax - bx) + 1, abs(ay - by) + 1, ',')
    for x, y, w, h in PADDIES: m.rect(x, y, w, h, 'r')
    # the abandoned Tran capital, built to look like a Chinese palace
    m.rect(3, 4, 12, 8, 'm'); m.deco('c4_tranpalace', 9, 8, half=4, up=3)
    m.deco('c4_lantern', 5, 10); m.deco('c4_lantern', 13, 10)
    # bamboo thickets where ambushes wait
    for ax, ay in AMBUSH:
        for dx, dy in ((-1, -1), (1, -1), (0, -2)): m.put(ax + dx, ay + dy, 'B')
    for x, y in ((34, 5), (46, 4), (5, 15), (6, 20), (29, 4), (47, 21), (19, 28), (41, 28), (8, 17), (24, 29)):
        m.deco('c4_palm', x, y)
    for x in (44, 36): m.deco('c4_stilt', x, 5, half=1, up=1)
    m.deco('c4_viettemple', 23, 30, half=2, up=2)
    # Champa, to the south-east
    m.rect(40, 22, 11, 8, 'd')
    m.deco('c4_chamtower', 44, 25, half=1, up=2); m.deco('c4_chamtower', 48, 24, half=1, up=2)
    m.who('general', 47, 10); m.who('king', 11, 11); m.who('official', 6, 11); m.who('visitor', 14, 7)
    m.who('market', 38, 7); m.who('poet', 33, 7); m.who('notable', 44, 7); m.who('monk', 20, 29)
    m.who('hilltrader', 4, 19); m.who('cham', 46, 27); m.who('soldier', 41, 24); m.who('examiner', 27, 16)
    m.put(49, 29, '*'); m.put(3, 7, '*'); m.put(10, 19, 'w'); m.put(44, 15, 'w')
    return m


RIVER_PEOPLE = {
    'general': NPC('Tran General', 'c4_trangeneral', [
        T(['It is 1285. A Mongol army marches up the river road. We cannot beat it in open battle. Not yet.',
           'So we abandon the capital, burn the ripe crops, and strike from the bamboo. Hunger, heat and rain will do the rest.',
           'Take this torch. Burn every ripe field before they reach it. Hide in the bamboo as they pass. Stay away from their spears.'], ['!war_start'], True,
          {'set': ['war_start', 'torch'], 'mod': 'march'}),
        T(['You lost your torch? Here, a fresh one. Quickly.'], ['war_start', '!torch', '!mongols_tired'], True, {'set': ['torch'], 'mod': 'field'}),
        T(['They are still strong. Burn their food, ambush them from the bamboo, and let the rain work.'], ['war_start', '!mongols_tired'], False, {'mod': 'field'}),
        T(['Look at them. Starving, soaked, exhausted from the chase. Now our regular army attacks!',
           'They break and run! Kubilai\'s army is routed. Take this.'], ['mongols_tired', '!rout'], True,
          {'set': ['rout'], 'shards': 1, 'mod': 'rout', 'note': 'The Tran fought a guerrilla war. They left the capital, burned ripening crops and struck in hit-and-run raids. Hunger, heat, rain and exhaustion wore the Mongols down until regular armies routed them.'}),
        T(['We won, but our towns are ash. The king will send tribute to Beijing for a while, to keep the peace. A few years. Then we will just stop.']),
    ]),
    'king': NPC('Tran King', 'c4_tranking', [
        T(['My Tran dynasty has ruled since 1225. My people won their independence from China back in 939.',
           'We left our palace so the Mongols would find it empty. Kubilai wants us to stop helping the Song loyalists. We will not be told.'], ['!rout']),
        T(['To end the war, I will call myself the Khan\'s vassal and send tribute, and a royal relative to Beijing as a token.',
           'For a few years. Then the tribute will... quietly stop.'], ['rout', '!vassal_met'], True,
          {'set': ['vassal_met'], 'note': 'After defeating the Mongols, the Tran ruler made peace by becoming a vassal, sending tribute for a few years and a token royal relative to Beijing. Then the tribute stopped.'}),
        T(['We call ourselves sons of heaven too, you know. Just like the Chinese emperor.']),
    ]),
    'official': NPC('Confucian Official', 'c4_vofficial', [
        T(['Our court copies China. Civil service exams, Confucian rules for the family, a palace like the one in the Chinese capital.',
           'But in the villages the Buddhist monks matter more than any official. The court has no officials down there at all.'], ['!sin_met'], True,
          {'set': ['sin_met'], 'note': 'Vietnam\'s rulers borrowed much from China: the title son of heaven, Chinese-style palaces, civil service exams and Confucian norms. But there was no village-level bureaucracy and Buddhist clergy stayed powerful.'}),
        T(['The Chinese way is the scholar\'s way. The villagers have their own way. I am trying to learn both.']),
    ]),
    'visitor': NPC('Chinese Visitor', 'c4_cvisitor', [
        T(['So this is their palace. They built it to look like ours. Hmm.', 'The roof is the wrong shape. The courtyard is too small. Adorable, really.']),
    ]),
    'market': NPC('Market Woman', 'c4_vwoman', [
        T(['Who runs the market? Women, of course. Here in Vietnam we buy, sell, haggle and count the money.',
           'Our language is nothing like Chinese. Our families are small, just parents and children. No big clans telling us what to do.'], ['!viet_met'], True,
          {'set': ['viet_met'], 'note': 'Vietnamese society differed from China: spoken Vietnamese was unrelated to Chinese, there were no clan networks, nuclear families were the norm, and women dominated marketing.'}),
        T(['The Mongols will not find a single grain in my stall. I sold it all yesterday. At a very good price.']),
    ]),
    'poet': NPC('Ho Xuan Huong', 'c4_poetess', [
        T(['I am a poet. I wrote a poem called "Sharing a Husband." Guess whether I like it when men take extra wives.',
           'The Confucian officials did not like my poem. That is how I knew it was good.']),
    ]),
    'notable': NPC('Village Notable', 'c4_notable', [
        T(['Burn the fields? Our own rice? The general is serious?', 'Better ash than Mongol dinners, I suppose. The village will rebuild.']),
    ]),
    'monk': NPC('Buddhist Monk', 'c4_vmonk', [
        T(['The peasants love the monks more than the officials. The court gives money to our monasteries too.', 'Confucius rules the palace. Buddha rules the village.']),
    ]),
    'hilltrader': NPC('Hill Trader', 'c4_hilltrader', [
        T(['Lowlanders do not climb into the highlands. Malaria up there. They trade with us at the edge of the forest instead.', 'Feathers, wood, honey, all from the forest. Rice and salt from the river.']),
    ]),
    'cham': NPC('Cham Envoy', 'c4_cham', [
        T(['I come from Champa, to the south. We are a Hindu-Buddhist people. We also drove off the Mongols!',
           'But the Vietnamese have firearms, and we do not. Year by year they push south and we are driven into the highlands.'], ['!cham_met'], True,
          {'set': ['cham_met'], 'note': 'The Vietnamese expanded south against the Indianized, Hindu-Buddhist Chams, who also repelled the Mongols but lacked firearms. The Chams were pushed into the highlands, and the Khmers in the Mekong delta were next.'}),
        T(['After us, they will push on toward the Khmers in the Mekong delta. Vietnam never stops moving south.']),
    ]),
    'soldier': NPC('Tran Soldier', 'c4_vsoldier', [
        T(['Today Mongols, tomorrow Chams. The army never rests.', 'If my mother asks, I am at the market.']),
    ]),
    'examiner': NPC('Tran Examiner', 'c4_vexaminer', [
        T(['Even in wartime we hold civil service exams, Chinese style. The war does not grade papers.', 'Two questions. Brush ready?'], ['!vexam_done'], True, None,
          Q('cause', ['A worthy candidate. Take this.'], {'set': ['vexam_done'], 'shards': 1}, 'Not this year. Try again.', 2)),
        T(['The exams make our officials. The villages make the rest.']),
    ]),
}


# ==========================================================================
# Areas
# ==========================================================================

def area(m, people, **a):
    c4 = dict(a.pop('c4', {}))
    c4['decor'] = m.decor
    c4['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c4['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c4'] = c4
    return a


TO_DADU = 'The rift tears open and drops you back in Dadu, in the 1280s.'
AREAS = {
    'dadu': area(dadu(), DADU_PEOPLE,
        name='Dadu, 1280s', sub="Kubilai Khan's capital in China", birds={'sprite': 'pigeon', 'n': 4},
        scrolls=[
            'Dadu, present-day Beijing, was built on the site of earlier capitals. Kubilai brought Chinese rituals and music to court but kept a Mongol tent camp in the imperial city.',
            'Kubilai had long been fascinated by Chinese civilization. Even before he conquered the Song, he surrounded himself with Buddhist, Daoist and Confucian advisors.',
            'Under the Yuan, cities flourished. Mongol lords, rich merchants and the court all paid for plays, and dozens of playwrights wrote for them.'],
        exits={
            'x': {'to': 'fields', 'at': 'x', 'travel': 'Through the west gate, out to the farmland around the capital.'},
            'q': {'to': 'river', 'at': 'x', 'if': ['reg_met'], 'locked': 'The registrar wants a word before you leave the city. He is by the south gate.',
                  'travel': 'You march south with a Mongol army...\n\nThe Red River, Vietnam. 1285.'},
            'p': {'to': 'fort', 'at': 'x', 'if': ['reg_met'], 'locked': 'The registrar wants a word before you leave the city. He is by the south gate.',
                  'travel': 'Korea gave Kubilai ships and sailors for his fleets. The rift pulls you across the sea, and fifty years ahead...\n\nJapan, the 1330s.'},
            'u': {'to': 'country', 'at': 'u', 'if': ['reg_met'], 'locked': 'A crack in the air. It hums. Talk to the registrar by the south gate first.',
                  'travel': 'The tear in time pulls you seventy years ahead...\n\nThe Chinese countryside, the 1350s.'}},
        c4={'rank': True,
            'checks': [{'at': [23, 10], 'need': 1, 'back': [23, 12], 'who': 'Palace Guard', 'line': 'Rank 1 only. Mongols and the Khan\'s guests. Back you go.'},
                       {'at': [23, 22], 'need': 3, 'back': [23, 24], 'who': 'Inner Gate Guard', 'line': 'Rank 4? Southerners stay in the outer city. Back you go.'}],
            'censors': {'reset': [23, 20], 'paths': [[[3, 18], [20, 18], [20, 12], [3, 12]], [[27, 16], [45, 16], [45, 18], [27, 18]]]}}),
    'fields': area(fields(), FIELDS_PEOPLE,
        name='Fields outside Dadu', sub='Farmland or pasture?', ambient='leaves', birds={'sprite': 'gull', 'n': 2},
        scrolls=['Kubilai forbade Mongol cavalrymen to turn croplands into pasture. Early in his reign his policies toward peasants were ones the scholars would have approved.'],
        exits={'x': {'to': 'dadu', 'at': 'x', 'travel': 'Back through the west gate into Dadu.'}},
        c4={'ponies': {'n': 4, 'roam': [3, 2, 21, 17], 'pen': [25, 4, 28, 7], 'if': 'ponies_start', 'done': 'ponies_herded'},
            # millet and rice the ponies trample (drawn over plain ground only)
            'crops': [[2, 2, 20, 6, 'c4_crop'], [1, 11, 22, 3, 'c4_crop'], [18, 15, 5, 3, 'c4_crop']]}),
    'country': area(country(), COUNTRY_PEOPLE,
        name='The countryside, 1350s', sub='The fall of the house of Yuan', ambient='dust', tint=[0x4a3a20, 0.12],
        scrolls=['As the Yuan collapsed, Mongols who escaped the angry crowds fled into Central Asia. Peace came from an unexpected place: a man from a poor peasant family.',
                 'Hongwu tried to stop plots at court. He limited eunuchs inside the Forbidden City and exiled all possible rivals for the throne to estates in the provinces.'],
        items={'e': {'sprite': 'c4_ripple', 'if': ['zhu_gone', '!ming'], 'name': 'A ripple in time',
                     'text': 'Time lurches forward. Zhu\'s rebel band grows, beats rival warlords and the Mongols alike... It is 1368.', 'do': {'set': ['ming'], 'fx': True, 'mod': 'ming'}}},
        exits={'u': {'to': 'dadu', 'at': 'u', 'travel': TO_DADU}},
        c4={'carry': {'hud': 'Carrying a sack of rice'}, 'bandits': [[28, 13], [14, 17]],
            # one trip: the village granary takes all three sacks at once
            'stations': [{'item': 'rice', 'at': [9, 25], 'name': 'village granary', 'flag': False}], 'count': 'rice', 'countOf': 3,
            # famine: dry, failed fields, green again once the Ming farmers clear and irrigate them
            'crops': [[24, 8, 14, 4, 'c4_dry', 'ming', 'c4_crop'], [24, 16, 10, 9, 'c4_dry', 'ming', 'c4_crop'], [13, 19, 7, 4, 'c4_dry', 'ming', 'c4_crop']], 'ming': {'name': 'The countryside, 1368', 'sub': 'The Ming dynasty begins', 'tint': [0x203a50, 0.06]}}),
    'fort': area(fort(), FORT_PEOPLE,
        name='A bushi fort, 1330s', sub="Japan's warrior lords", ambient='petals', birds={'sprite': 'pigeon', 'n': 2},
        scrolls=['From 1200 to 1450 Japan was unstable. Its emperor, the "Son of Heaven," was confined to Kyoto, while bushi lords built house governments of their own.',
                 'Taira and Minamoto fought the Gempei Wars for five years. The victor, Minamoto Yoritomo, set up the bakufu, a "tent" government, at Kamakura on the Kanto plain.'],
        exits={'x': {'to': 'dadu', 'at': 'p', 'travel': 'The rift pulls you back across the sea and into the past...\n\nDadu, the 1280s.'}},
        c4={'stations': [{'item': 'rice', 'at': [16, 11], 'name': 'granary'}, {'item': 'charcoal', 'at': [27, 11], 'name': 'forge'},
                         {'item': 'hay', 'at': [16, 19], 'name': 'stables'}, {'item': 'arrows', 'at': [27, 19], 'name': 'armory'},
                         {'item': 'rope', 'at': [22, 16], 'name': 'well'}], 'count': 'stocked'}),
    'river': area(river(), RIVER_PEOPLE,
        name='The Red River, 1285', sub='Vietnam resists the Mongols', ambient='rain', tint=[0x203a30, 0.10], clouds=False,
        scrolls=['Kubilai attacked the Tran to stop them helping Song loyalists. Between 1258 and 1287 he sent three great campaigns against Vietnam, and all of them failed.',
                 'The victory cost Vietnam dearly. Many towns and villages were destroyed in the fighting.'],
        exits={'x': {'to': 'dadu', 'at': 'q', 'travel': 'North along the river road, all the way back to Dadu.'}},
        c4={'column': {'path': [list(p) for p in ROAD], 'n': 5, 'if': 'war_start', 'done': 'mongols_tired', 'stamina': 100},
            'paddies': [list(p) for p in PADDIES], 'ambush': [list(p) for p in AMBUSH]}),
}

# exits land on these tiles
for a in AREAS.values():
    pass


QUESTS = [
    {'id': 'ponies', 'title': 'Farmland or Pasture', 'start': 'ponies_start', 'steps': [
        {'text': 'Herd 4 ponies into the pen', 'done': 'ponies_herded'},
        {'text': 'Return to Lady Chabi', 'done': 'rank1'}]},
    {'id': 'papers', 'title': 'Ranked in Dadu', 'steps': [
        {'text': 'Meet the registrar by the south gate', 'done': 'reg_met'},
        {'text': 'Find the theater manager\'s three actors', 'done': 'rank3'},
        {'text': 'Help the Persian astronomer (inner city)', 'done': 'rank2'},
        {'text': 'Find Lady Chabi in the fields (west gate)', 'done': 'rank1'},
        {'text': 'Meet Kubilai Khan on the palace terrace', 'done': 'khan_met'}]},
    {'id': 'zhu', 'title': 'The Beggar Monk', 'start': 'reg_met', 'steps': [
        {'text': 'Step through the tear in the outer city', 'done': 'zhu_met'},
        {'text': 'Carry 3 sacks of rice to the village', 'done': 'rice_done'},
        {'text': 'Hear the White Lotus and the rebels', 'done': ['lotus_met', 'rebels_met']},
        {'text': 'Return to Zhu at the monastery', 'done': 'zhu_gone'},
        {'text': 'Follow the ripple in time', 'done': 'ming'},
        {'text': 'Help the Hongwu emperor', 'done': 'hw_done'}]},
    {'id': 'fort', 'title': 'House of the Bushi', 'start': 'reg_met', 'steps': [
        {'text': 'Take the east gate to Japan', 'done': 'stock_start'},
        {'text': 'Carry 5 supplies into the fort', 'done': 'stock_done'},
        {'text': 'Out-shout the neighbor\'s champion', 'done': 'lord_done'}]},
    {'id': 'river', 'title': 'Scorched Earth', 'start': 'reg_met', 'steps': [
        {'text': 'Take the south gate to Vietnam', 'done': 'war_start'},
        {'text': 'Wear down the Mongol column', 'done': 'mongols_tired'},
        {'text': 'Tell the Tran general', 'done': 'rout'}]},
    {'id': 'rift', 'title': 'The Khan Who Could Not Stop', 'start': 'khan_met', 'steps': [
        {'text': 'Collect 18 time shards', 'done': 'shards>=18'},
        {'text': 'Enter the rift on the palace terrace', 'done': 'never'}]},
]


# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

VOCAB = [
    ('Kubilai Khan', 'Grandson of Chinggis who conquered the Song and founded the Yuan dynasty'),
    ('Yuan dynasty', 'Mongol dynasty that ruled China from 1279 until 1368'),
    ('Dadu', 'Kubilai\'s capital in North China, on the site of present-day Beijing'),
    ('Chabi', 'Kubilai\'s wife, who promoted Buddhism and advised him on politics'),
    ('Censors bureau', 'Office of Mongol officials that closely watched Chinese bureaucrats'),
    ('Scholar-gentry', 'Confucian-educated elite who resented Mongol rule and favored merchants'),
    ('Civil service exams', 'Tests for government office that Kubilai refused to restore'),
    ('Marco Polo', 'Venetian who served Kubilai for 17 years and wrote of his empire'),
    ('West Chamber', 'Famous Chinese musical drama written during the Yuan era'),
    ('White Lotus Society', 'Secret religious sect that worked to overthrow the Yuan dynasty'),
    ('Zhu Yuanzhang', 'Peasant-born rebel and former beggar monk who founded the Ming'),
    ('Hongwu', 'Title of the first Ming emperor, who drove out Mongol influence'),
    ('Ming dynasty', 'Chinese dynasty that replaced the Yuan in 1368'),
    ('Foot-binding', 'Painful practice of binding girls\' feet that Mongol women refused'),
    ('Bushi', 'Japanese warrior lords who built forts and their own house governments'),
    ('Samurai', 'Mounted Japanese warriors who served local lords'),
    ('Seppuku', 'Ritual suicide by a samurai to save honor after defeat or disgrace'),
    ('Bakufu', 'Military "tent" government set up by the Minamoto at Kamakura'),
    ('Gempei Wars', 'Five-year war between the Taira and Minamoto houses in Japan'),
    ('Hojo', 'Japanese family that ruled as regents for the Kamakura shoguns'),
    ('Ashikaga shogunate', 'Japanese military government that drove the emperor to Yoshino'),
    ('Pure land sect', 'Popular form of Buddhism among Japanese peasants'),
    ('Tran dynasty', 'Vietnamese dynasty that beat back three Mongol invasions'),
    ('Kamikaze', 'Typhoons, or "divine winds," that wrecked the Mongol fleets off Japan'),
    ('Chams', 'Indianized, Hindu-Buddhist people the Vietnamese pushed south'),
    ('Khmers', 'People of the Mekong delta, next target of Vietnamese expansion'),
]

TIMELINE = [
    ('Vietnam wins independence', 939),
    ('Gempei Wars end', 1185),
    ('First Mongol attacks in China', 1215),
    ('Tran dynasty takes power', 1225),
    ('First Mongol campaign in Vietnam', 1258),
    ("Kubilai's reign begins", 1260),
    ('Marco Polo begins his visit', 1271),
    ('First Mongol invasion of Japan', 1274),
    ('Yuan dynasty replaces the Song', 1279),
    ('Second Mongol invasion of Japan', 1281),
    ('Ashikaga shogunate begins', 1336),
    ("Plague kills Zhu's family", 1344),
    ('Hongwu founds the Ming', 1368),
    ('Ho dynasty in Vietnam', 1400),
]

REGIONS = [
    ('Censors bureau', 'Yuan China'), ('Chabi', 'Yuan China'), ('Marco Polo', 'Yuan China'), ('West Chamber drama', 'Yuan China'),
    ('Persian astronomers', 'Yuan China'), ('Mongol tent camp', 'Yuan China'),
    ('Hongwu emperor', 'Ming China'), ('Public beatings', 'Ming China'), ('Empress Ma', 'Ming China'), ('Exams restored', 'Ming China'),
    ('Tax-free cleared land', 'Ming China'),
    ('Bakufu at Kamakura', 'Japan'), ('Seppuku', 'Japan'), ('Pure land sect', 'Japan'), ('Hojo regents', 'Japan'),
    ('Gempei Wars', 'Japan'), ('Court fled to Yoshino', 'Japan'),
    ('Tran dynasty', 'Vietnam'), ('Ho Xuan Huong', 'Vietnam'), ('Chams', 'Vietnam'), ('Burned ripe crops', 'Vietnam'),
    ('Women ran the markets', 'Vietnam'),
]

CAUSE = [
    ('Kubilai refused to restore the civil service exams', 'Confucian scholars could not dominate politics'),
    ('Kubilai wanted Mongols kept apart from Chinese', 'Mongols were forbidden to marry ethnic Chinese'),
    ('Persian astronomers brought new instruments', 'The Chinese calendar was corrected'),
    ('Chabi opposed turning farms into pasture', 'Croplands near the capital were saved'),
    ("Marco Polo wrote of Kubilai's wealthy empire", 'European navigators like Columbus sought a sea route to Asia'),
    ('Mongol lords loved city entertainments', 'Musical dramas flourished and actors became celebrities'),
    ('Corrupt officials took graft', 'Taxes and forced labor rose for the peasants'),
    ('Famine spread in the 1350s', 'Local uprisings broke out across the empire'),
    ('Plague killed his parents and brothers', 'Zhu begged and lived in a Buddhist monastery'),
    ('Rebel leaders quarreled and fought each other', 'Chaos reigned as the Yuan regime dissolved'),
    ('Hongwu wanted honest officials', 'Corrupt or incompetent officials were beaten in public'),
    ("Hongwu feared plots by consorts' families", "Emperors' wives came only from humble families"),
    ('Hongwu made cleared land tax-free', 'Peasants brought new land under cultivation'),
    ('Mongol leather armor was very thick', 'Japanese smiths refashioned their swords'),
    ('Yoritomo became deeply suspicious', 'His brother Yoshitsune was murdered or driven into exile'),
    ('The emperor refused to accept Ashikaga rule', 'The imperial court was driven to Yoshino'),
    ('The Tran burned their ripening crops', 'The Mongol armies were weakened by hunger'),
    ('Heat, rain and the chase exhausted the Mongols', 'Vietnamese regular armies routed them'),
    ('The Tran wanted peace after defeating the Mongols', 'The Tran ruler became a vassal and sent tribute'),
    ('The Chams lacked firearms', 'The Vietnamese drove them into the highlands'),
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
            'anim': 'ch4/yuan',
            'bg': 'steppe',
            'time': 'dusk',
            'weather': 'sand',
            'title': '1260 - 1368',
            'sub': 'East Asia in the era of warlords',
            'cam': {'from': [140, 100, 1.3], 'to': [340, 100, 1.3], 'dur': 11000},
            'actors': [
                {
                    'sprite': 'c4_rider',
                    'x': 60,
                    'id': 'horde',
                    'row': 6,
                    'gap': 30,
                    'back': True,
                    'dark': True,
                    'from': 'left',
                },
            ],
            'lines': [
                {
                    'text': 'Kubilai Khan, grandson of Chinggis, conquers the Song. By 1279 all of China is his, ruled by a Mongol dynasty: the Yuan.',
                },
                {
                    'text': 'Kubilai has one problem. He does not know when to stop.',
                    'do': [{'at': 0, 'do': 'exit', 'who': 'horde*', 'side': 'right', 'dur': 2600, 'fast': False}],
                },
            ],
        },
        {
            'anim': 'ch4/kamikaze',
            'bg': 'storm',
            'weather': 'rain',
            'title': '1274 and 1281',
            'sub': 'Japan',
            'cut': 'wipe',
            'cam': {'from': [240, 100, 1.0], 'to': [240, 96, 1.2], 'dur': 8000},
            'lines': [
                {
                    'text': 'Korea gives in, and gives him ships and sailors. Twice his fleets sail for Japan. Twice the samurai hold the beaches.',
                },
                {
                    'text': 'Twice a typhoon wrecks the fleet. The Japanese call the storms kamikaze, divine winds.',
                    'do': [
                        {'at': 0, 'do': 'shake', 'amt': 0.01, 'dur': 1400},
                        {'at': 400, 'do': 'flash', 'color': 16777215},
                    ],
                },
            ],
        },
        {
            'anim': 'ch4/dadu',
            'bg': 'china',
            'title': 'Dadu',
            'sub': 'Present-day Beijing',
            'cut': 'fade',
            'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.1], 'dur': 8000},
            'actors': [
                {'sprite': 'c4_khan', 'x': 240, 'id': 'khan'},
                {'sprite': 'c4_chabi', 'x': 280, 'id': 'chabi', 'flip': True},
                {'sprite': 'c4_guard', 'x': 170, 'id': 'g1'},
                {'sprite': 'c4_guard', 'x': 330, 'id': 'g2', 'flip': True},
            ],
            'lines': [
                {
                    'text': 'In his new capital, everyone has a rank. Mongols on top. Their Central Asian and Muslim allies next. Then the Chinese. Southerners last.',
                },
                {
                    'text': 'And now something is tearing at time around the Khan. The heroes arrive, and the registrar has questions.',
                    'do': [
                        {'at': 0, 'do': 'emote', 'who': 'khan', 'mark': '?'},
                        {'at': 600, 'do': 'flash', 'color': 13220095},
                    ],
                },
            ],
        },
    ],
    'outro': [
        {
            'anim': 'ch4/grief',
            'bg': 'china',
            'time': 'dusk',
            'weather': 'petals',
            'title': 'About 1281',
            'sub': 'The death of Chabi',
            'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 9000},
            'actors': [{'sprite': 'c4_khan', 'x': 240, 'id': 'khan'}],
            'lines': [
                {
                    'text': 'Chabi dies, and a few years later her son. Kubilai loses heart. His heirs are weak, and corruption spreads.',
                },
                {
                    'text': 'Taxes rise. Famine, bandits and the White Lotus follow.',
                    'do': [{'at': 0, 'do': 'grade', 'time': 'night', 'dur': 3000}],
                },
            ],
        },
        {
            'anim': 'ch4/ming',
            'bg': 'china',
            'title': '1368',
            'sub': 'The Ming',
            'cut': 'wipe',
            'cam': {'from': [320, 108, 1.2], 'to': [240, 104, 1.0], 'dur': 6000},
            'actors': [
                {'sprite': 'c4_hongwu', 'x': 240, 'id': 'hw'},
                {'sprite': 'c4_empress', 'x': 280, 'id': 'ma', 'flip': True},
                {'sprite': 'c4_rider', 'x': 120, 'id': 'm1', 'row': 3, 'gap': 26},
            ],
            'lines': [
                {
                    'text': 'A beggar monk named Zhu Yuanzhang becomes the Hongwu emperor and founds the Ming. The Mongols are driven beyond the Great Wall.',
                    'do': [{'at': 0, 'do': 'exit', 'who': 'm1*', 'side': 'left', 'dur': 2400}],
                },
                {'text': 'Japan and Vietnam stay free of the Khan. China becomes Chinese-ruled once more.'},
            ],
        },
        {
            'anim': 'ch4/farewell',
            'bg': 'china',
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
            'lines': [{'text': 'The rift closes. Even a Great Khan has to stop somewhere.'}],
        },
    ],
}

CHAPTER = {
    'id': 'ch4-east-asia-warlords',
    'title': 'Chapter 4: East Asia in the Era of Warlords',
    'boss': {'name': 'Kubilai, the Endless Khan', 'hp': 2200, 'sprite': 'c4_kubilai',
             'bullets': {'rain': 'c4_note', 'side': 'c4_arrow', 'aimed': 'c4_arrow', 'fan': 'c4_note'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'East Asia in the Era of Warlords', 'start': 'dadu', 'shardsNeeded': 18, 'zoom': 1.5, 'music': 'eastasia',
        'gateAt': 'the palace terrace in Dadu', 'module': 'chapters/ch4/mod.js',
        'intro': 'Find 18 time shards to open the rift. Start with the registrar beside you, by the south gate. Press J for your journal.',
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
            if key not in ('sprite', 'to', 'at', 'as', 'if', 'mod', 'id', 'showIf', 'hideIf', 'module', 'start', 'kind', 'done', 'item', 'who_', 'bg', 'time', 'weather', 'cut', 'do', 'side', 'mark', 'prop', 'map'):
                out.append(o)
        elif isinstance(o, dict):
            for k, v in o.items():
                if k in ('map', 'decor', 'path', 'paths', 'paddies', 'ambush'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


def check():
    errs = []
    flags_set, flags_used = {'never', 'carrying', 'torch', 'stars_won', 'wrestle_won', 'shout_won', 'ponies_herded', 'mongols_tired'}, set()
    flags_set |= {f'{p}_{k}' for p in ('got', 'hold') for k in ('rice', 'charcoal', 'hay', 'arrows', 'rope')} | {'stocked', 'rice'}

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
        note_do(a.get('enter'))
        for e in a.get('exits', {}).values():
            note_if(e.get('if'))
            if e['to'] not in AREAS or not any(e['at'] in r for r in AREAS[e['to']]['map']): errs.append(f'{aid}: exit leads nowhere')
        for it in a.get('items', {}).values(): note_do(it.get('do')); note_if(it.get('if'))
        for n in a['c4']['people']:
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
        for s in a.get('scrolls', []): line_ok(aid + ' scroll', s, 215)
    for q in QUESTS:
        note_if(q.get('start'))
        for st in q['steps']:
            note_if(st['done'])
            if len(st['text']) > 48: errs.append(f'quest step too long: {st["text"]}')
    for f in sorted(flags_used - flags_set - {'shards'}): errs.append(f'flag "{f}" is tested but never set')
    for f in sorted(flags_set - flags_used - {'never'}):
        if not f.startswith(('actor', 'board', 'wild', 'got_')) and f not in ('actors', 'boards', 'plots', 'rice', 'stocked', 'gran_met'):
            pass
    for a in AREAS.values():
        for n in a['c4']['people']:
            for t in n['talk']:
                note = (t.get('do') or {}).get('note') or ((t.get('quiz') or {}).get('win', {}).get('do') or {}).get('note')
                if note and len(note) > 215: errs.append(f'note too long ({len(note)}): {note[:40]}')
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

    # Can you walk to everything? (Locked exits count as open.)
    def solid(aid, x, y):
        rows = AREAS[aid]['map']
        if not (0 <= y < len(rows) and 0 <= x < len(rows[0])): return True
        return rows[y][x] in SOLID or (x, y) in PEOPLE_AT[aid]

    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c4']['people']} for aid, a in AREAS.items()}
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
        for n in a['c4']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c4 = a['c4']
        for st in c4.get('stations', []):
            x, y = st['at']
            if (aid, x, y) not in seen: errs.append(f'{aid}: station {st["name"]} not walkable')
        for p in (c4.get('censors') or {}).get('paths', []):
            for x, y in p:
                if (aid, x, y) not in seen: errs.append(f'{aid}: censor path blocked at {x},{y}')
        for x, y in (c4.get('column') or {}).get('path', []):
            if a['map'][y][x] in SOLID: errs.append(f'{aid}: column path blocked at {x},{y}')
        for x, y in c4.get('ambush', []):
            if (aid, x, y) not in seen: errs.append(f'{aid}: ambush spot not walkable at {x},{y}')
        for ch in c4.get('checks', []):
            x, y = ch['at']
            if (aid, x, y) not in seen: errs.append(f'{aid}: checkpoint not walkable')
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
    entry = {'id': CHAPTER['id'], 'title': CHAPTER['title'], 'subtitle': 'Yuan, Ming, samurai, Vietnam', 'file': OUT}
    old = next((c for c in idx['chapters'] if c['id'] == CHAPTER['id']), None)
    if old: old.update(entry)    # keep its place in the list
    else: idx['chapters'].append(entry)
    with open('data/chapters/index.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(idx, f, ensure_ascii=False, indent=2)
        f.write('\n')
    quest_shards = sum(1 for a in AREAS.values() for n in a['c4']['people'] for t in n['talk']
                       for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}] if d.get('shards'))
    scrolls = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote {OUT} ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {scrolls} map shards + {quest_shards} earned)')


if __name__ == '__main__':
    main()
