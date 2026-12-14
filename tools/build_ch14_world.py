"""Builds data/chapters/ch14-rise-of-russia.json.

Every place, person, event and fact follows Chapter 14, "The Rise of Russia"
(Stearns, World Civilizations): 14.1 Russia's Expansionist Politics Under the
Tsars, 14.2 Russia's First Westernization, 1690-1790, 14.3 Themes in Early
Modern Russian History, the Visualizing the Past painting of tax collection, and
the document on Peter the Great and Catherine's Instruction of 1767. The
wording is our own.

    python tools/build_ch14_world.py

The chapter brings its own art and gameplay in src/chapters/ch14/ (world.module).
The "c14" block of each area is read only by that code:
  decor    [sprite, x, y, opt?]  big pictures (their footprint is marked X here)
           opt.swap / opt.when: show the "swap" picture once the flag "when" is set
  people   NPC defs placed by the mod (same fields as "npcs", plus "at", and
           "camp" for runaways who follow you to the Cossack camp)
  ...      and one block per mechanic, documented in src/chapters/ch14/mod.js.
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
OUT = 'ch14-rise-of-russia.json'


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

    def deco(self, sprite, ax, ay, half=0, up=0, solid=True, **opt):
        """A painted picture anchored bottom-centre on tile (ax, ay). Its footprint blocks walking."""
        if solid: self.rect(ax - half, ay - up, half * 2 + 1, up + 1, 'X')
        d = [sprite, ax, ay]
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


def heard(flag, lines, note, after):
    """Someone in Moscow with something to tell you. The first talk counts toward 3."""
    return [T(lines, ['ivan_met', '!' + flag], True, {'set': [flag], 'add': {'heard': 1}, 'note': note}),
            T(lines, ['!ivan_met']),
            T(after)]


# ==========================================================================
# 1. Moscow, 1480s to 1550s: the Kremlin of the first tsars
# ==========================================================================

def moscow():
    m = Map(46, 30, '_')
    m.rect(0, 0, 46, 1, 'T'); m.rect(0, 29, 46, 1, 'T'); m.rect(0, 0, 1, 30, 'T'); m.rect(45, 0, 1, 30, 'T')
    # inside the Kremlin: the cathedral and the royal palace
    m.deco('c14_cathedral_bare', 12, 9, half=4, up=3, swap='c14_cathedral', when='domes_played')
    m.deco('c14_palace', 33, 8, half=5, up=3)
    m.deco('c14_iconstand', 21, 9)
    for x, y in ((3, 4), (42, 11), (4, 12), (24, 3), (18, 13)): m.deco('c14_birch', x, y)
    # the red brick Kremlin wall, with two towers over the gate
    for x in (2, 7, 12, 17): m.deco('c14_kwall', x, 16, half=2, up=1)
    m.deco('c14_ktower', 20, 16, half=1, up=2)
    m.deco('c14_ktower', 25, 16, half=1, up=2)
    for x in (29, 34, 39, 43): m.deco('c14_kwall', x, 16, half=2, up=1)
    m.rect(22, 14, 2, 3, ',')
    # the town outside the wall
    m.rect(1, 17, 44, 12, '.')
    m.rect(1, 19, 44, 2, ',')
    m.rect(22, 17, 2, 12, ',')
    m.put(45, 19, 'x'); m.put(45, 20, 'x')
    m.deco('c14_boyarhouse', 9, 26, half=4, up=3)
    m.deco('c14_furstall', 34, 23, half=2, up=1)
    m.deco('c14_izba', 40, 27, half=2, up=2)
    m.deco('c14_izba2', 28, 27, half=2, up=2)
    for x, y in ((16, 27), (3, 27), (44, 23)): m.deco('c14_fir', x, y)
    m.who('ivan3', 33, 10); m.who('architect', 12, 11); m.who('iconpainter', 21, 10)
    m.who('priest', 6, 11); m.who('guard', 25, 13)
    m.who('boyar', 9, 27); m.who('muscovite', 17, 23); m.who('english', 34, 24); m.who('townwoman', 37, 26)
    m.put(2, 2, '*'); m.put(43, 2, '*'); m.put(2, 18, '*')
    m.put(22, 12, '@')
    return m


MOSCOW_PEOPLE = {
    'ivan3': NPC('Ivan III, the Great', 'c14_ivan3', [
        T(['I am Ivan, Grand Prince of Moscow. Since 1462 I have been gathering the Russian lands under one ruler.',
           'In 1480 the Moscow region was freed from the Tatars. Now I call myself tsar, which means caesar. Autocrat of all the Russias.',
           'I married the niece of the last Byzantine emperor. After Rome and Byzantium, Moscow is the third Rome, and its cathedral must look the part.',
           'My Italian architect is at the cathedral. Help him. And listen to my people while you are here.'],
          ['!ivan_met'], True, {'set': ['ivan_met'], 'note': 'Ivan III, the Great (r. 1462-1505), freed much of Russia from the Tatars. He married the niece of the last Byzantine emperor, called himself tsar (caesar), and spoke of Russia as the third Rome.'}),
        T(['Gold domes over the Kremlin, and you have heard what the Mongol years did to us.',
           'Under the Mongols we fell behind the West in trade and culture. Now we catch up, and we grow. Take this, and ride for the southern frontier.'],
          ['domes_won', 'heard>=3', '!moscow_done'], True,
          {'set': ['moscow_done'], 'shards': 1, 'note': 'The tsars knew that rule by the Mongols had left Russia at a commercial and cultural disadvantage. They carefully managed contacts with Western Europe while they expanded their territory.'}),
        T(['The cathedral still waits for its domes. My architect is standing in front of it.'], ['!domes_won']),
        T(['Walk among my people first. Hear what the Mongol years left behind.'], ['heard<3', '!moscow_done']),
        T(['The road east leads out of Moscow. Russia will grow in every direction.']),
    ]),
    'architect': NPC('Italian Architect', 'c14_architect', [
        T(['The tsars brought us from Italy to design their churches, and the royal palace you see here in the Kremlin.',
           'We take Renaissance styles and bend them to Russian building traditions. The result is a dome shaped like an onion.',
           'The drums are built. Drop each dome onto its drum as it swings. Gently!'],
          ['ivan_met', '!domes_played'], True,
          {'mod': 'game:domes', 'note': 'The tsars imported Italian artists and architects to design churches and the royal palace in the Kremlin. They adapted Renaissance styles to Russian traditions, producing the ornate onion-shaped domes.'}),
        T(['Five domes, gold and bright. A Russian church, built with Italian skill. Take this, with my thanks.'],
          ['domes_played', '!domes_won'], True, {'set': ['domes_won'], 'shards': 1}),
        T(['I work for the tsar. Speak with him first. He is near the palace.'], ['!ivan_met']),
        T(['Looking to the West for art and for status. The upper class here is starting to make a habit of it.']),
    ]),
    'boyar': NPC('Boyar', 'c14_boyar', heard('boyar_met',
        ['We are the boyars, the great nobles of Russia.',
         'You stare at my robe? Many of us took up Mongol styles of dress during the long years of Tatar rule. Old habits.'],
        'Russia\'s nobles were called boyars. During Mongol rule, many Russian landlords adopted Mongol styles of dress.',
        ['The tsar gives land to the nobles who fight for him. The peasants on that land feel it.'])),
    'muscovite': NPC('Old Muscovite', 'c14_prince', heard('old_met',
        ['When I was young, the Mongols took tribute from us. They wanted tribute, not to govern us.',
         'The princes of Moscow collected the taxes for them. That is how Moscow learned to rule, and grew strong enough to break free.'],
        'The Mongols wanted tribute, not full government. The princes of Moscow gained experience as tax collectors for the Mongols, then moved toward regional independence.',
        ['Free of the Tatars at last. I lived to see it.'])),
    'priest': NPC('Orthodox Priest', 'c14_priest', heard('priest_met',
        ['In the Mongol times, fewer of us priests learned to read. The Church is still recovering.',
         'The tsar has married into the family of the Byzantine emperors. He means to protect the Orthodox faith everywhere.'],
        'The Mongol period reduced the vigor of Russian cultural life. Levels of literacy fell, even among the priesthood.',
        ['God keep the tsar, protector of the faith.'])),
    'iconpainter': NPC('Icon Painter', 'c14_iconpainter', heard('icon_met',
        ['This is an icon of Mary and the Christ Child. We paint in the style handed down from Byzantine art.',
         'Flat gold, long faces, solemn eyes. That is how an icon should look. For now, anyway.'],
        'The Russian icon tradition used styles taken from Byzantine art. By the seventeenth century, under Western influence, icons had become more naturalistic.',
        ['Gold leaf first, then the faces. Slowly.'])),
    'townwoman': NPC('Moscow Townswoman', 'c14_townwoman', heard('town_met',
        ['Trade is down, and few things are made in Moscow. Nearly everyone lives by farming.',
         'The peasants work the land, and the land feeds us all.'],
        'With trade down and manufacturing limited after the Mongol period, Russia had become a more purely agricultural economy, dependent on peasant labor.',
        ['Bread, cabbage and more bread. That is Moscow.'])),
    'english': NPC('English Merchant', 'c14_english', heard('english_met',
        ['Good day! We came from England to trade.',
         'We bring manufactured goods. Russia pays us in furs and other raw materials.'],
        'During the reign of Ivan IV, British merchants traded with Russia, selling manufactured products for furs and raw materials. Western merchants soon set up outposts in Moscow.',
        ['Sable, fox and squirrel. London will pay well for these.'])),
    'guard': NPC('Kremlin Guard', 'c14_guard', [
        T(['The tsar sends envoys to the leading states of the West. Strange visitors come and go through this gate.']),
    ]),
}


# ==========================================================================
# 2. The southern frontier, under Ivan IV
# ==========================================================================

def steppe():
    m = Map(64, 26, 'd')
    m.rect(0, 0, 64, 1, 'M'); m.rect(0, 25, 64, 1, 'M'); m.rect(0, 0, 1, 26, 'M'); m.rect(60, 0, 4, 19, 'M')
    m.rect(1, 12, 52, 2, ',')                       # the frontier road
    m.rect(37, 18, 27, 1, ':'); m.rect(38, 19, 26, 6, '~')    # the shore of the Caspian Sea
    m.rect(8, 14, 2, 11, ',')                       # the road south, out of the frontier
    m.put(0, 12, 'x'); m.put(0, 13, 'x')
    m.put(8, 25, 'q'); m.put(9, 25, 'q')
    # the Ural Mountains in the east
    m.deco('c14_urals', 57, 9, half=3, up=3)
    m.deco('c14_urals', 50, 4, half=3, up=3)
    for x, y in ((16, 5), (30, 21), (44, 4)): m.deco('c14_kurgan', x, y, half=2)
    m.deco('c14_post', 3, 10); m.deco('c14_post', 52, 11)
    # the Cossack camp
    m.deco('c14_tent', 35, 8, half=2, up=1)
    m.deco('c14_tent', 42, 8, half=2, up=1)
    m.deco('c14_wagon', 35, 16, half=2)
    m.deco('c14_fire0', 39, 11)
    m.deco('c14_horse', 46, 9, half=1)
    # feather grass on the plain
    for i in range(40):
        x, y = 2 + (i * 37) % 56, 1 + (i * 11) % 23
        if m.g[y][x] == 'd': m.deco('c14_grass', x, y, solid=False)
    m.who('ivan4', 5, 10)
    m.who('r1', 12, 18); m.who('r2', 20, 4); m.who('r3', 27, 16)
    m.who('ataman', 38, 10); m.who('cossack', 44, 11)
    m.who('scout', 54, 11); m.who('khan', 52, 16)
    m.put(3, 3, '*'); m.put(30, 2, '*'); m.put(58, 14, '*')
    return m


def runaway(rid, sprite, lines, note):
    return NPC('Runaway Peasant', sprite, [
        T(lines + ['The Cossacks take anyone who can farm and fight. Will you lead us to their camp?'],
          ['ivan4_met', '!follow_' + rid], True, {'mod': 'follow:' + rid, 'note': note}),
        T(['Lead on. We are right behind you. The campfire is in the middle of the camp.'], ['follow_' + rid, '!freed_' + rid]),
        T(['Free land, and a horse of my own one day. This is a life.'], ['freed_' + rid]),
        T(['Shh. Are you from the landlord? Leave us be.']),
    ])


STEPPE_PEOPLE = {
    'ivan4': NPC('Ivan IV, the Terrible', 'c14_ivan4', [
        T(['I am Ivan, tsar since 1533. They call me the Terrible, and I have earned it.',
           'I suspected the boyars of plotting against me, so I killed or exiled many of them. Once, in a rage, I killed my own son and heir.',
           'But my conquests go well. Peasants flee south to escape their landlords. Lead three of them to the Cossack camp, and the frontier grows.'],
          ['!ivan4_met'], True, {'set': ['ivan4_met'], 'note': 'Ivan IV (r. 1533-1584), justly called the Terrible, killed or exiled many boyars he suspected of conspiracy. His conquests were largely successful, and he brought printing to Russia.'}),
        T(['Peasants turned pioneers, and a Muslim leader sworn to me on the Qur\'an. The frontier is ours.',
           'And remember, I brought the printing press to Russia too. Take this. The road south leads you on.'],
          ['freed>=3', 'oath', '!steppe_done'], True,
          {'set': ['steppe_done'], 'shards': 1, 'note': 'Ivan III and Ivan IV recruited peasants to settle newly seized lands, especially in the south. Peasants fleeing serfdom added to the flow.'}),
        T(['Three runaways for the Cossacks. Then ride east and take the oath of the Muslim leaders.'], ['!steppe_done']),
        T(['The Cossacks will push on across the Urals. Siberia is next.']),
    ]),
    'r1': runaway('r1', 'c14_runaway',
        ['We fled our landlord. The tsar gives estates to his soldiers, and the peasants on them are pressed harder every year.'],
        'The tsars gave lands to military nobles, and the landlords pressed their peasants harder. Many peasants fled to the border regions.'),
    'r2': runaway('r2', 'c14_runaway2',
        ['My family farmed for a landlord. When we could not pay, we ran.'],
        'Peasants who fled serfdom helped settle the new southern lands. Cossack colonies were formed from independent peasant fighting men.'),
    'r3': runaway('r3', 'c14_runaway3',
        ['They say there is free land in the south, for anyone who can hold it.'],
        'Russia was a country of vast plains with few natural barriers. The early tsars pushed south toward the Caspian Sea and east into the Urals.'),
    'ataman': NPC('Cossack Chief', 'c14_ataman', [
        T(['We Cossacks are peasants who came south to be free. We farm, and we fight on horseback.',
           'Bring us more hands and we will push the frontier on. Down to the Caspian Sea, and over the Urals into Siberia.'],
          ['!ataman_met'], True, {'set': ['ataman_met'], 'note': 'The Cossacks were peasant-adventurers, Russian pioneers who combined agriculture with daring military feats on horseback. They conquered the Caspian Sea area and crossed the Urals into Western Siberia.'}),
        T(['Three new Cossacks! You have earned a horse. On the open steppe, nothing is faster.',
           'Ride east, past the camp. The Muslim leader by the sea will swear loyalty to the tsar.'],
          ['freed>=3', '!horse'], True, {'set': ['horse'], 'note': 'Many frontier pioneers chafed under detailed tsarist control and were eager to move on to new settlements. The Cossack spirit provided volunteers for further expansion.'}),
        T(['Bring the runaways to the campfire. They will find a place here.'], ['freed<3', '!horse']),
        T(['Ride well. Out here, the tsar\'s officials are a long way off.']),
    ]),
    'cossack': NPC('Cossack Rider', 'c14_cossack', [
        T(['We took the Caspian Sea area. Next we ride over the Urals.', 'The land beyond is huge, and hardly anyone lives there but nomads.']),
    ]),
    'scout': NPC('Cossack Scout', 'c14_cossack2', [
        T(['Those are the Ural Mountains. Beyond them lies Western Siberia.',
           'Want to ride with the pioneers? Show me you know which way the empire grows.'],
          ['!scout_quiz'], True,
          quiz=Q('region', ['You know your directions, pioneer. Take this.'], {'set': ['scout_quiz'], 'shards': 1}, 'Wrong way, pioneer. Ask again when you are ready.')),
        T(['West, south and east. Russia grows wherever its riders go.']),
    ]),
    'khan': NPC('Muslim Leader', 'c14_khan', [
        T(['You came on foot across all this steppe? Come back when you ride like a Cossack.'], ['!horse']),
        T(['A rider from the tsar. Very well. We keep our faith and our customs, and he does not press us to change them.',
           'On the Qur\'an, I swear loyalty to the tsar. To us he will be the Khan of the North.'],
          ['horse', '!oath'], True, {'set': ['oath'], 'note': 'To impress Central Asian peoples, the tsar called himself Khan of the North and took oaths of loyalty from Muslim leaders on the Qur\'an. The large Muslim minority was not pressed to integrate.'}),
        T(['Russia now rules many peoples. It is becoming an empire of many nations.']),
    ]),
}


# ==========================================================================
# 3. A serf village, 1670
# ==========================================================================

def village():
    m = Map(46, 30, '.')
    m.rect(0, 0, 46, 1, 'T'); m.rect(0, 29, 46, 1, 'T'); m.rect(0, 0, 1, 30, 'T'); m.rect(45, 0, 1, 30, 'T')
    m.rect(22, 1, 2, 28, ','); m.rect(1, 14, 44, 2, ',')
    m.put(22, 0, 'xx'); m.put(45, 14, 'q'); m.put(45, 15, 'q')
    # the landlord's field
    m.rect(2, 18, 17, 10, ':')
    for x in range(3, 19, 3): m.deco('c14_fence', x, 17, solid=False)
    for x, y in ((4, 19), (9, 20), (14, 19), (6, 23), (12, 24), (17, 22), (3, 26)): m.put(x, y, '+')
    m.deco('c14_stook', 10, 27); m.deco('c14_stook', 17, 26)
    # houses along the street, the wooden church and the manor
    m.deco('c14_woodchurch', 5, 9, half=2, up=2)
    m.deco('c14_izba', 11, 10, half=2, up=2)
    m.deco('c14_izba2', 17, 10, half=2, up=2)
    m.deco('c14_izba', 28, 10, half=2, up=2)
    m.deco('c14_manor', 37, 9, half=4, up=3)
    m.deco('c14_well', 26, 17)
    m.deco('c14_barn', 31, 21, half=2, up=2)
    m.deco('c14_haystack', 36, 20, half=1); m.deco('c14_haystack', 39, 23, half=1)
    m.deco('c14_izba2', 40, 27, half=2, up=2)
    m.deco('c14_izba', 30, 27, half=2, up=2)
    for x, y in ((2, 3), (43, 4), (20, 4), (25, 4), (43, 18)): m.deco('c14_birch', x, y)
    m.who('elder', 26, 18); m.who('steward', 37, 11); m.who('oldbeliever', 5, 11); m.who('taxman', 14, 12)
    m.who('peasant', 11, 21); m.who('peasantw', 15, 25); m.who('peasantw2', 6, 21); m.who('boy', 19, 12)
    m.who('rebel', 41, 17)
    m.put(2, 6, '*'); m.put(43, 2, '*'); m.put(43, 27, '*')
    return m


SHEAF = {'sprite': 'c14_sheaf', 'if': ['quota_start'], 'do': {'add': {'sheaves': 1}}}

VILLAGE_PEOPLE = {
    'elder': NPC('Village Elder', 'c14_elder', [
        T(['Our grandfathers\' grandfathers were free farmers, long before the Mongols. Then came debts, and the landlords.',
           'In 1649 a new law made serfdom hereditary. Our children are born serfs, and so will theirs be.',
           'The landlord\'s steward is waiting by the manor. Go, before he comes looking for you.'],
          ['!elder_met'], True, {'set': ['elder_met'], 'note': 'Before the Mongols, Russian peasants were largely free farmers. Many fell into debt and had to accept servile status. In 1649 serfdom became hereditary.'}),
        T(['You did the work, and the landlord took it all. More grain does us no good. The landlord or the state takes it.',
           'And news from the south. Stepan Razin has risen against the landlords and declared freedom from their control. They crushed him.'],
          ['quota_done', '!village_done'], True,
          {'set': ['village_done'], 'shards': 1, 'note': 'In 1670 a great serf revolt under Stepan Razin declared freedom from landlord control, but it was put down. Extra production usually went to the state or the landlord, not to the serfs.'}),
        T(['The steward will not wait. Do what he asks.'], ['!quota_done']),
        T(['We run the village ourselves, through our village government. But the landlord has the last word.']),
    ]),
    'steward': NPC('Landlord\'s Steward', 'c14_steward', [
        T(['You there. The landlord wants four sheaves brought in from the field. Today.', 'Serfs owe him their labor. That is the law.'],
          ['elder_met', '!quota_start'], True, {'set': ['quota_start'], 'note': 'Serfs owed labor to their landlords. Landlords could tax them, police them and even sell them.'}),
        T(['Four. Good. And the master says the quota is raised. Three more.'], ['sheaves>=4', '!quota2'], True,
          {'set': ['quota2'], 'note': 'The labor obligation of Russian serfs tended to increase steadily.'}),
        T(['Seven sheaves. The master will be pleased. Off with you.'], ['quota2', 'sheaves>=7', '!quota_done'], True, {'set': ['quota_done']}),
        T(['Four sheaves, from the field by the fence. Get moving.'], ['quota_start', '!quota2']),
        T(['Three more. The field is not going anywhere.'], ['quota2', '!quota_done']),
        T(['Get back to work.']),
    ]),
    'oldbeliever': NPC('Old Believer', 'c14_oldbeliever', [
        T(['Tsar Alexis changes our prayers and our church books. He says he is cleaning out errors from the Mongol times.',
           'We will not accept it. So they are sending us away, to Siberia. We will keep the old faith there.'],
          ['!ob_met'], True, {'set': ['ob_met'], 'note': 'Tsar Alexis Romanov gained new powers over the church. Religious conservatives who refused his reforms, the Old Believers, were exiled to Siberia or Southern Russia.'}),
        T(['In Siberia we will build new villages. Even exiles push Russia outward.']),
    ]),
    'taxman': NPC('Tax Collector', 'c14_taxman', [
        T(['Taxes for the tsar. Every household pays, and pays more every year.',
           'Do not look at me like that. If the serfs did not pay, who would?']),
    ]),
    'peasant': NPC('Serf', 'c14_peasant', [
        T(['Can I read? No. Nobody here can. And there is not much to buy, with no money.']),
    ]),
    'peasantw': NPC('Serf Woman', 'c14_peasantw', [
        T(['Serfs can be bought and sold, like cattle. Whole villages have been sold.']),
    ]),
    'peasantw2': NPC('Serf Woman', 'c14_peasantw2', [
        T(['Harvest for the landlord first. Then, if there is daylight left, our own little plots.']),
    ]),
    'boy': NPC('Serf Boy', 'c14_boy', [
        T(['Mother says runaways who get caught are punished hard. So we stay.']),
    ]),
    'rebel': NPC('Angry Serf', 'c14_rebel', [
        T(['The tsar is good. It is the landlords who rob us, and take land that is rightfully ours.',
           'One day we will burn their record books and see how they like it.']),
    ]),
}


# ==========================================================================
# 4. St. Petersburg, 1710s
# ==========================================================================

def petersburg():
    m = Map(50, 30, '_')
    m.rect(0, 0, 50, 1, 'T'); m.rect(0, 0, 1, 22, 'T'); m.rect(49, 0, 1, 22, 'T')
    m.rect(0, 22, 50, 8, '~'); m.rect(0, 22, 50, 1, 'E')
    m.put(0, 10, 'x'); m.put(0, 11, 'x'); m.put(49, 10, 'q'); m.put(49, 11, 'q')
    # the new stone city
    m.deco('c14_house_y', 6, 6, half=3, up=3)
    m.deco('c14_house_r', 14, 6, half=3, up=3)
    m.deco('c14_spire', 22, 6, half=1, up=3)
    m.deco('c14_school', 30, 6, half=2, up=2)
    m.deco('c14_house_b', 38, 6, half=3, up=3)
    m.deco('c14_house_y', 45, 6, half=3, up=3)
    m.deco('c14_statue', 25, 12, up=1)
    # the shipyard on the Baltic
    m.deco('c14_shipyard', 10, 19, half=5, up=3)
    m.deco('c14_timber', 21, 17, half=1); m.deco('c14_timber', 25, 19, half=1); m.deco('c14_anchor', 28, 18)
    m.who('peter', 17, 18); m.who('shipwright', 8, 20); m.who('sailor', 31, 20)
    m.who('teacher', 30, 8); m.who('police', 20, 9); m.who('noblewoman', 36, 10); m.who('newnoble', 40, 14)
    m.who('merchant', 44, 19); m.who('grumbler', 6, 9)
    m.put(1, 2, '*'); m.put(48, 20, '*'); m.put(14, 14, '*')
    return m


PETER_PEOPLE = {
    'peter': NPC('Peter the Great', 'c14_peter', [
        T(['I am Peter, tsar of Russia. Yes, I am tall. Six feet eight inches.',
           'I went to the West myself, in disguise, looking for allies against the Turks. In Holland I worked as a ship\'s carpenter.',
           'I brought scores of Western artisans home with me. Now Russia has its first navy, and a new capital by the sea.'],
          ['!peter_met'], True, {'set': ['peter_met'], 'note': 'Peter the Great (r. 1689-1725), six feet eight inches tall, traveled to the West in disguise, worked as a ship\'s carpenter in Holland, and brought scores of Western artisans back to Russia.'}),
        T(['My nobles still look like Mongols. Long beards, long sleeves. Here they come now.',
           'Trim the beards and the sleeves of the nobles. Leave the peasants alone. These changes are for the upper class only.'],
          ['peter_met', '!beards_played'], True, {'mod': 'game:beards'}),
        T(['Clean chins and short sleeves. Western clothes for the nobles. Take this.',
           'The peasants keep their beards and their old ways. I care about the elite, and about power.'],
          ['beards_played', '!beards_won'], True,
          {'set': ['beards_won'], 'shards': 1, 'note': 'Peter required male nobles to shave their beards and wear Western clothes, and cut off long Mongol-type sleeves. Only the upper class was involved. The peasants kept their old ways.'}),
        T(['Now see the mathematics teacher by the school. Every noble child must learn numbers.'], ['!math_won']),
        T(['The teacher says you know your lessons. Russia needs officials who can count.',
           'We fought Sweden and won land on the Baltic. This city is my window on the West. Go on, the road east leads on through time.'],
          ['!petersburg_done'], True,
          {'set': ['petersburg_done'], 'shards': 1, 'note': 'Peter\'s wars with Sweden won Russia land on the Baltic Sea, with a largely ice-free port. He moved the capital to St. Petersburg, his window on the West.'}),
        T(['Russia must learn from the West, and fast.']),
    ]),
    'teacher': NPC('Mathematics Teacher', 'c14_teacher', [
        T(['By the tsar\'s decree of 1714, children of nobles, clerks and officials, aged ten to fifteen, must learn mathematics.',
           'No certificate, no marriage. A noble who has not passed may not marry. I am paid three altyns and two dengas a day to teach you.',
           'So. Are you ready for your test?'],
          ['peter_met', '!math_won'], True,
          quiz=Q('vocab', ['Passed! Here is your certificate. You may marry.'],
                 {'set': ['math_won'], 'shards': 1, 'note': 'Peter\'s decree of 1714 required children of the nobility, clerks and officials, aged 10 to 15, to learn mathematics. Without a certificate they could not get a marriage certificate.'},
                 'Not yet. Study, and try again.')),
        T(['I teach the tsar\'s children of nobles. Speak to the tsar first, at the shipyard.'], ['!peter_met']),
        T(['Remember your sums. The tsar does.']),
    ]),
    'shipwright': NPC('Western Shipwright', 'c14_shipwright', [
        T(['The tsar worked in a Dutch shipyard with his own hands. Now he has brought scores of us here to teach.',
           'The state builds ships and makes guns, and serfs are put to work in the new factories.']),
    ]),
    'sailor': NPC('Russian Sailor', 'c14_sailor', [
        T(['Russia\'s first navy! Western advisers taught us everything.', 'And the port here is free of ice for most of the year.']),
    ]),
    'police': NPC('Secret Police Officer', 'c14_police', [
        T(['The Chancery of Secret Police. We stop dissent, and we keep an eye on the officials too.', 'Move along. Nothing to see.']),
    ]),
    'noblewoman': NPC('Noblewoman', 'c14_noblewoman', [
        T(['At weddings, a bride\'s father used to hand the groom a small whip. Tsar Peter abolished that custom.',
           'Now women like me wear Western clothes and go to public events. The peasant women? Nothing has changed for them.']),
    ]),
    'newnoble': NPC('Noble in a Wig', 'c14_newnoble', [
        T(['Ballet from the French royal court, Christmas trees from Germany. The tsar takes what he likes from the West.',
           'And scientific academies, of course. Very modern.']),
    ]),
    'merchant': NPC('Western Merchant', 'c14_merchant', [
        T(['I buy Russian grain and sell the landlords Western luxury goods.',
           'Russia sells what it grows, and buys what others make. Most of the trade is in Western hands.']),
    ]),
    'grumbler': NPC('Grumbling Priest', 'c14_grumbler', [
        T(['A priest once wrote to Tsar Alexis: You feed the foreigners too well, instead of bidding your folk to cling to the old customs.',
           'Beards cut, sleeves cut. What will they cut next?']),
    ]),
}


# ==========================================================================
# 5. Catherine's court, 1760s to 1790s
# ==========================================================================

def court():
    m = Map(46, 30, '.')
    m.rect(0, 0, 46, 1, 'T'); m.rect(0, 29, 46, 1, 'T'); m.rect(0, 0, 1, 30, 'T'); m.rect(45, 0, 1, 30, 'T')
    m.rect(21, 9, 4, 20, '_'); m.rect(1, 14, 44, 2, '_')
    m.put(0, 14, 'x'); m.put(0, 15, 'x')
    for x, y, w, h in ((3, 3, 9, 4), (34, 3, 9, 4), (3, 19, 9, 5), (34, 19, 9, 5)): m.rect(x, y, w, h, 'g')
    m.deco('c14_bigpalace', 23, 8, half=7, up=3)
    m.deco('c14_fountain', 23, 18, half=1)
    m.deco('c14_statue', 10, 12, up=1); m.deco('c14_statue', 36, 12, up=1)
    for x, y in ((2, 9), (43, 9), (14, 26), (31, 26), (2, 27), (43, 27)): m.deco('c14_fir', x, y)
    m.deco('c14_cage', 40, 25, solid=False)
    m.who('catherine', 23, 10); m.who('philosopher', 19, 12); m.who('radishchev', 7, 25)
    m.who('pugachev', 40, 25); m.who('general', 30, 12); m.who('envoy', 14, 17); m.who('explorer', 33, 17)
    m.who('courtier', 28, 21); m.who('lady', 17, 22)
    m.put(2, 2, '*'); m.put(43, 2, '*'); m.put(44, 20, '*')
    m.put(23, 25, 'G')
    return m


SORT_NOTE = 'Catherine flirted with Enlightenment ideas and set up commissions to discuss new law codes, but she gave nobles new powers over their serfs and made the punishments nobles could decree harsher.'

COURT_PEOPLE = {
    'catherine': NPC('Catherine the Great', 'c14_catherine', [
        T(['I am Catherine. I was born a Prussian princess. I became Orthodox, and in 1762 the palace guard made me empress.',
           'I read the French philosophers. I wrote an Instruction for my lawmakers. Russia is a European State, it says.',
           'My guest from France wants to know what kind of ruler I am. Do talk to him.'],
          ['!cat_met'], True, {'set': ['cat_met'], 'note': 'Catherine the Great (r. 1762-1796) was born a Prussian princess and converted to Orthodoxy. She came to power after her husband was killed, put on the throne by the palace guard.'}),
        T(['You have seen my Russia. Poland divided, the Crimea taken, Alaska claimed.',
           'And that rift in my garden sits there like a rebellion waiting to happen. Gather your shards and close it.'],
          ['sort_won', 'rad_met', 'pug_met', '!court_done'], True,
          {'set': ['court_done'], 'shards': 1, 'note': 'Under Catherine, Russia took the Crimea from the Ottomans, claimed Alaska, and with Prussia and Austria divided Poland in 1772, 1793 and 1795, taking the largest share.'}),
        T(['Speak with my French guest, and with anyone else you like. I have nothing to hide.'], ['!court_done']),
        T(['Russia is a European State. It says so in my Instruction.']),
    ]),
    'philosopher': NPC('French Philosopher', 'c14_philosopher', [
        T(['The empress invited me from France. She speaks of reason, and of gentler laws.',
           'But what does she do? Help me sort what she shows Europe from how she rules.'],
          ['cat_met', '!sort_played'], True, {'mod': 'game:sort', 'note': SORT_NOTE}),
        T(['An enlightened image, and an iron hand. I shall write that down. Quietly. Take this, my friend.'],
          ['sort_played', '!sort_won'], True, {'set': ['sort_won'], 'shards': 1}),
        T(['I am the empress\'s guest. Have you met her yet? She is by the palace door.'], ['!cat_met']),
        T(['She set up commissions to reform the law codes. Their ideas were never put into practice.']),
    ]),
    'radishchev': NPC('Radishchev', 'c14_radishchev', [
        T(['I am Radishchev, a noble. I want serfdom ended, and a freer government.',
           'I have seen peasants barely able to work their own plots. I wrote: Tremble, hard-hearted landlord! On the brow of each of your peasants I see your condemnation.',
           'The empress\'s police hound me for it.'],
          ['!rad_met'], True, {'set': ['rad_met'], 'note': 'Radishchev, a noble inspired by Western ideas, urged the abolition of serfdom and more liberal rule. Catherine\'s police harassed him.'}),
        T(['After the French Revolution of 1789, the empress shut Russia\'s doors to seditious writing. Mine among it.']),
    ]),
    'pugachev': NPC('Emelian Pugachev', 'c14_pugachev', [
        T(['I am Pugachev, a Cossack chief. I said I was the true tsar, and thousands believed me.',
           'I promised an end to serfdom, to taxes, and to being dragged into the army. We roamed all over Southern Russia.',
           'Now they are taking me to Moscow, to be executed in a public square. An example to others.'],
          ['!pug_met'], True, {'set': ['pug_met'], 'note': 'Pugachev, a Cossack chieftain who claimed to be the legitimate tsar, promised an end to serfdom, taxes and conscription in the 1770s. His revolt was crushed, and he was executed in Moscow.'}),
        T(['The peasants still love the tsar. It is the landlords they hate. Remember that.']),
    ]),
    'general': NPC('General', 'c14_general', [
        T(['We beat the Ottomans and took the Crimea, on the Black Sea.',
           'A soldier must know how one thing leads to another. Can you?'],
          ['!gen_quiz'], True,
          quiz=Q('cause', ['A fine head for strategy. Take this.'], {'set': ['gen_quiz'], 'shards': 1}, 'No, no. Think it through and come back.')),
        T(['The Black Sea! The empress is pleased with her army.']),
    ]),
    'envoy': NPC('Envoy to Poland', 'c14_envoy', [
        T(['In Poland any noble can block a law with his veto. A weak state.',
           'So Russia, Prussia and Austria divide it among themselves. In 1772, 1793 and 1795.',
           'Diplomats live by dates. Put these in order for me.'],
          ['!env_quiz'], True,
          quiz=Q('timeline', ['Exactly right. Take this for your trouble.'], {'set': ['env_quiz'], 'shards': 1}, 'Muddled. Try again later.')),
        T(['By 1795 there is no Poland left on the map.']),
    ]),
    'explorer': NPC('Explorer', 'c14_explorer', [
        T(['I am back from across the sea to the east. Russia claims Alaska now. The fur trade pulled us there.',
           'Some of our explorers sailed down to Northern California. Others went as far as Hawaii.']),
    ]),
    'courtier': NPC('Courtier', 'c14_courtier', [
        T(['The empress likes Western art and buildings. Nobles tour the West and send their children there to study.']),
    ]),
    'lady': NPC('Lady of the Court', 'c14_lady', [
        T(['Some landlords speak only French now. Russian is for the servants, they say.']),
    ]),
}


# ==========================================================================
# The world
# ==========================================================================

def area(m, people, **a):
    c14 = dict(a.pop('c14', {}))
    c14['decor'] = m.decor
    c14['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c14['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c14'] = c14
    return a


CAMP = {'r1': [36, 10], 'r2': [41, 10], 'r3': [37, 14]}
for k, at in CAMP.items(): STEPPE_PEOPLE[k]['camp'] = at

AREAS = {
    'moscow': area(moscow(), MOSCOW_PEOPLE,
        name='Moscow, 1480s to 1550s', sub='The Kremlin of the first tsars', birds={'sprite': 'pigeon', 'n': 3},
        scrolls=[
            'The tsars traced their right to rule back to the Rurik dynasty, the legendary founders of Russia. Ivan IV had huge genealogy books prepared.',
            'Russia is a country of vast plains with few natural barriers to invasion. The early tsars pushed south toward the Caspian Sea and east into the Urals.',
            'Ivan III was eager to send diplomatic missions to the leading states of Western Europe.'],
        exits={'x': {'to': 'steppe', 'at': 'x', 'step': [-1, 0], 'if': ['moscow_done'], 'locked': 'The tsar has not given you leave to go yet.',
                     'travel': 'East out of Moscow, then south...\n\nThe rift carries you on. The southern frontier, under Ivan the Terrible.'}},
        c14={}),
    'steppe': area(steppe(), STEPPE_PEOPLE,
        name='The southern frontier, 1550s', sub='Steppe, Cossacks and the road to the Urals', ambient='dust', birds={'sprite': 'pigeon', 'n': 2},
        scrolls=[
            'Mongol attacks were still a real danger. A Tatar group sacked Moscow as late as 1571.',
            'Russia\'s early expansion, with that of the Ottoman Empire to the south, ended independent Central Asia, the old source of nomadic invasions.',
            'Of all the new multinational empires of the Early Modern period, Russia\'s lasted longest, until 1991.'],
        exits={'x': {'to': 'moscow', 'at': 'x', 'step': [1, 0], 'travel': 'Back north to Moscow...'},
               'q': {'to': 'village', 'at': 'x', 'step': [0, -1], 'if': ['steppe_done'], 'locked': 'Ivan IV has work for you on the frontier first.',
                     'travel': 'Into the farmlands...\n\nThe rift pulls you a century ahead. A serf village, 1670.'}},
        c14={'stations': [{'at': [39, 12], 'name': 'the campfire'}]}),
    'village': area(village(), VILLAGE_PEOPLE,
        name='A serf village, 1670', sub='Bound to the land', ambient='smoke', birds={'sprite': 'pigeon', 'n': 2},
        scrolls=[
            'In the Time of Troubles (1604-1613), nobles fought each other for power while Sweden and Poland attacked. In 1613 an assembly of boyars chose a Romanov tsar.',
            'The first Romanov, Michael, restored order, drove out the invaders, and won part of Ukraine, including Kiev, in a war with Poland.',
            'Tsar Alexis abolished the assemblies of nobles. New laws bound peasants to the land and limited their chances to travel.'],
        items={'+': SHEAF},
        exits={'x': {'to': 'steppe', 'at': 'q', 'step': [0, 1], 'travel': 'Back to the southern frontier...'},
               'q': {'to': 'petersburg', 'at': 'x', 'step': [-1, 0], 'if': ['village_done'], 'locked': 'The elder wants a word before you go.',
                     'travel': 'North to the Baltic...\n\nThe rift drops you in a brand new city. St. Petersburg, the 1710s.'}},
        c14={'fields': [[2, 18, 17, 10]]}),
    'petersburg': area(petersburg(), PETER_PEOPLE,
        name='St. Petersburg, 1710s', sub='A window on the West', ambient='rain', birds={'sprite': 'gull', 'n': 3},
        scrolls=[
            'Peter fought the Ottoman Empire, and fought Sweden from 1700 to 1721.',
            'Peter did away with the councils of nobles, issued new law codes, and raised taxes on the peasants to pay for his plans.',
            'Peter\'s Chancery of Secret Police lasted, under other names, into the twentieth century.'],
        exits={'x': {'to': 'village', 'at': 'q', 'step': [1, 0], 'travel': 'Back to the village...'},
               'q': {'to': 'court', 'at': 'x', 'step': [-1, 0], 'if': ['petersburg_done'], 'locked': 'Tsar Peter is not finished with you yet.',
                     'travel': 'Fifty years go by in a blink...\n\nThe court of Catherine the Great.'}},
        c14={}),
    'court': area(court(), COURT_PEOPLE,
        name='Catherine\'s court, 1760s to 1790s', sub='The palace gardens', ambient='leaves', birds={'sprite': 'pigeon', 'n': 2},
        scrolls=[
            'From Catherine\'s Instruction of 1767: 6. Russia is a European State. 9. The Sovereign is absolute.',
            'Russia\'s population doubled in the eighteenth century, to 36 million. Most of the country has a harsh climate.',
            'A law of 1785 let landlords punish harshly any serfs found guilty of crimes or rebellion. By 1800, half of Russia\'s peasants were serfs of landlords.'],
        exits={'x': {'to': 'petersburg', 'at': 'q', 'step': [1, 0], 'travel': 'Back to Peter\'s St. Petersburg...'}},
        c14={}),
}


QUESTS = [
    {'id': 'rome', 'title': 'The Third Rome', 'steps': [
        {'text': 'Meet Ivan III by the palace', 'done': 'ivan_met'},
        {'text': 'Raise the domes with the architect', 'done': 'domes_won'},
        {'text': 'Hear 3 people of Moscow', 'done': 'heard>=3'},
        {'text': 'Report to Ivan III', 'done': 'moscow_done'}]},
    {'id': 'frontier', 'title': 'Peasant-Adventurers', 'start': 'moscow_done', 'steps': [
        {'text': 'Meet Ivan IV on the frontier', 'done': 'ivan4_met'},
        {'text': 'Lead 3 runaways to the Cossacks', 'done': 'freed>=3'},
        {'text': 'Earn a horse from the Cossack chief', 'done': 'horse'},
        {'text': 'Take the oath of the Muslim leader', 'done': 'oath'},
        {'text': 'Report to Ivan IV', 'done': 'steppe_done'}]},
    {'id': 'land', 'title': 'Bound to the Land', 'start': 'steppe_done', 'steps': [
        {'text': 'Meet the village elder', 'done': 'elder_met'},
        {'text': 'Report to the landlord\'s steward', 'done': 'quota_start'},
        {'text': 'Harvest 4 sheaves', 'done': 'sheaves>=4'},
        {'text': 'Hand them to the steward', 'done': 'quota2'},
        {'text': 'Harvest 3 more sheaves', 'done': 'sheaves>=7'},
        {'text': 'Hand those in too', 'done': 'quota_done'},
        {'text': 'Hear the elder\'s news', 'done': 'village_done'}]},
    {'id': 'window', 'title': 'A Window on the West', 'start': 'village_done', 'steps': [
        {'text': 'Meet Peter the Great at the shipyard', 'done': 'peter_met'},
        {'text': 'Trim the nobles\' beards', 'done': 'beards_won'},
        {'text': 'Pass the mathematics test', 'done': 'math_won'},
        {'text': 'Report to Peter', 'done': 'petersburg_done'}]},
    {'id': 'image', 'title': 'An Enlightened Image', 'start': 'petersburg_done', 'steps': [
        {'text': 'Meet Catherine the Great', 'done': 'cat_met'},
        {'text': 'Help her French guest sort it out', 'done': 'sort_won'},
        {'text': 'Hear Radishchev', 'done': 'rad_met'},
        {'text': 'Meet the prisoner Pugachev', 'done': 'pug_met'},
        {'text': 'Report to Catherine', 'done': 'court_done'}]},
    {'id': 'rift', 'title': 'Close the Rift', 'start': 'moscow_done', 'steps': [
        {'text': 'Collect 15 time shards', 'done': 'shards>=15'},
        {'text': 'Enter the rift in Catherine\'s garden', 'done': 'never'}]},
]


# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

VOCAB = [
    ('Tsar', 'Russian title meaning caesar, taken by Ivan III'),
    ('Third Rome', 'Idea of Russia as heir to Rome and Byzantium'),
    ('Ivan III', 'Ivan the Great, who freed much of Russia from the Tatars'),
    ('Ivan IV', 'Ivan the Terrible, who killed or exiled many boyars'),
    ('Boyars', 'The great nobles of Russia'),
    ('Cossacks', 'Peasant-adventurers who farmed and fought on horseback'),
    ('Khan of the North', 'Title the tsar used to impress Central Asian peoples'),
    ('Time of Troubles', 'Years of noble rivalry and Swedish and Polish attacks'),
    ('Romanov dynasty', 'Family chosen to rule in 1613, which ruled until 1917'),
    ('Old Believers', 'Church conservatives exiled for refusing the reforms of Alexis'),
    ('Stepan Razin', 'Leader of the great serf revolt of 1670'),
    ('Peter the Great', 'Tsar from 1689 to 1725 who brought in Western ways'),
    ('St. Petersburg', 'Peter\'s new capital on the Baltic, his window on the West'),
    ('Westernization', 'Copying Western ways, as Peter did for the upper class'),
    ('Catherine the Great', 'Empress from 1762 to 1796 who gave nobles more power over serfs'),
    ('Pugachev', 'Cossack chief who claimed to be tsar and led a revolt in the 1770s'),
    ('Serfs', 'Peasants bound to the land, taxed, policed and even sold'),
    ('Instruction of 1767', 'Catherine\'s document that called Russia a European State'),
    ('Radishchev', 'Noble who urged an end to serfdom and was harassed by police'),
    ('Partitions of Poland', 'Division of Poland by Russia, Prussia and Austria'),
    ('Secret police', 'Peter\'s force to stop dissent and watch the officials'),
    ('Onion domes', 'Ornate church domes from Italian and Russian styles mixed'),
]

TIMELINE = [
    ('Ivan the Great begins to rule', 1462),
    ('Moscow region freed from Tatars', 1480),
    ('Ivan IV becomes tsar', 1533),
    ('Tatars sack Moscow', 1571),
    ('Romanovs chosen to rule', 1613),
    ('Russian pioneers reach the Pacific', 1637),
    ('Serfdom made hereditary', 1649),
    ('Razin\'s serf revolt', 1670),
    ('Peter the Great begins to rule', 1689),
    ('St. Petersburg founded', 1703),
    ('Catherine the Great takes power', 1762),
    ('Catherine\'s Instruction', 1767),
    ('First partition of Poland', 1772),
    ('Pugachev revolt begins', 1773),
    ('Law lets landlords punish harshly', 1785),
]

REGIONS = [
    ('St. Petersburg', 'The west'), ('Baltic coast', 'The west'), ('Kiev and part of Ukraine', 'The west'),
    ('Partitions of Poland', 'The west'),
    ('Caspian Sea area', 'The south'), ('The Crimea', 'The south'), ('Central Asia', 'The south'),
    ('Western Siberia', 'The east'), ('Alaska', 'The east'), ('Amur River border', 'The east'),
    ('Pioneers at the Pacific', 'The east'), ('Northern California', 'The east'),
]

CAUSE = [
    ('Moscow\'s princes collected taxes for the Mongols', 'Moscow gained experience and moved toward independence'),
    ('Ivan III married into the Byzantine royal family', 'He claimed to rule all Orthodox churches, the third Rome'),
    ('Russia had vast plains and few natural barriers', 'The early tsars pushed south and east to expand'),
    ('Landlords pressed their peasants harder', 'Many peasants fled to the border regions'),
    ('Ivan IV suspected the boyars of plotting', 'He killed or exiled many of them'),
    ('Nobles fought for power and Sweden and Poland attacked', 'Russia went through the Time of Troubles'),
    ('Alexis reformed the Church', 'The Old Believers were exiled to Siberia'),
    ('Peter wanted to change Russia\'s elite', 'Nobles had to shave their beards and wear Western clothes'),
    ('Peter won land on the Baltic from Sweden', 'He moved the capital to St. Petersburg'),
    ('The French Revolution broke out in 1789', 'Catherine shut out seditious Western writing'),
    ('The growing fur trade', 'Russia pushed across the sea to claim Alaska'),
    ('Polish nobles could veto any law', 'A weak Poland was divided by its neighbors'),
    ('Catherine gave nobles new powers over serfs', 'Serfdom grew harsher in the eighteenth century'),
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
        {'bg': 'city', 'time': 'dawn', 'title': '1462 - 1796', 'sub': 'The rise of Russia',
         'cam': {'from': [140, 100, 1.2], 'to': [320, 100, 1.2], 'dur': 10000},
         'actors': [A('c14_ivan3', 220, id='ivan'), A('c14_boyar', 270, id='boyar', flip=True)],
         'lines': [
             {'text': 'For two centuries the Mongols ruled the Russian lands and took their tribute. Then the princes of Moscow broke free.'},
             {'text': 'A new ruler calls himself tsar, caesar, and calls Moscow the third Rome. Russia is about to grow, and grow, and grow.'}]},
        {'bg': 'plain', 'time': 'dusk', 'weather': 'sand', 'title': 'The frontier', 'sub': 'Toward the Urals', 'cut': 'wipe',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.1], 'dur': 8000},
         'actors': [A('c14_ataman', 200, id='a'), A('c14_cossack', 250, id='c'), A('c14_runaway', 310, id='r', flip=True)],
         'lines': [
             {'text': 'Peasants run from their landlords and become Cossacks. Tsars bring in Western builders, then Western beards come off.'},
             {'text': 'And all that power is tearing at time. The heroes arrive in the Kremlin, in the days of Ivan the Great.',
              'do': [B(0, 'flash', color=0xc9b8ff)]}]},
    ],
    'outro': [
        {'bg': 'hall', 'time': 'gold', 'title': 'A great power', 'sub': 'From Moscow to the Pacific',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 9000},
         'actors': [A('c14_catherine', 240, id='cat'), A('c14_courtier', 190, id='c'), A('c14_lady', 290, id='l', flip=True)],
         'lines': [
             {'text': 'Russia now stretches from Poland to the Pacific, and across the sea to Alaska. Its rulers wear Western clothes and speak French.'},
             {'text': 'But half its peasants are serfs, bought and sold with the land. The anger in the villages has not gone away.'}]},
        {'bg': 'garden', 'time': 'night', 'weather': 'stars',
         'cam': {'from': [240, 100, 1.1], 'to': [240, 90, 1.25], 'dur': 4000},
         'props': [PR('rift', 240, id='rift', y=82, open=True)],
         'actors': [dict(h, hidden=False) for h in HEROES],
         'beats': [B(900, 'hop', who='hero*'), B(1300, 'rift', prop='rift', close=True), B(2400, 'flash', color=0xc9b8ff)],
         'lines': [{'text': 'The rift closes. The tsars rule on, and the empire keeps growing.'}]}],
}

CHAPTER = {
    'id': 'ch14-rise-of-russia',
    'title': 'Chapter 14: The Rise of Russia',
    'boss': {'name': 'The Autocrat of All the Russias', 'hp': 2400, 'sprite': 'c14_autocrat',
             'bullets': {'rain': 'c14_bsheaf', 'side': 'c14_bdome', 'aimed': 'c14_bdome', 'fan': 'c14_bsheaf'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'The Rise of Russia', 'start': 'moscow', 'shardsNeeded': 15, 'zoom': 1.5, 'music': 'world',
        'gateAt': 'the garden of Catherine\'s palace', 'module': 'chapters/ch14/mod.js',
        'intro': 'Find 15 time shards to open the rift. Start with Ivan III, by the palace to your right. Follow the gold arrow. Press J for your journal.',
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
            if key not in ('sprite', 'to', 'at', 'as', 'if', 'mod', 'id', 'showIf', 'hideIf', 'module', 'start', 'kind', 'done', 'bg', 'time', 'weather', 'cut', 'do', 'side', 'mark', 'prop', 'map'):
                out.append(o)
        elif isinstance(o, dict):
            for k, v in o.items():
                if k in ('map', 'decor'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


MOD_FLAGS = {'never', 'domes_played', 'beards_played', 'sort_played', 'freed',
             'follow_r1', 'follow_r2', 'follow_r3', 'freed_r1', 'freed_r2', 'freed_r3'}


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
        for d in a['c14']['decor']:
            if len(d) > 3 and d[3].get('when'): note_if(d[3]['when'])
        for n in a['c14']['people']:
            note_if(n.get('showIf')); note_if(n.get('hideIf'))
            x, y = n['at']
            if rows[y][x] in SOLID or rows[y][x] in defs: errs.append(f'{aid}: {n["name"]} stands in a wall at {x},{y}')
            if n.get('camp'):
                cx, cy = n['camp']
                if rows[cy][cx] in SOLID: errs.append(f'{aid}: camp spot for {n["id"]} is in a wall')
            for t in n['talk']:
                note_if(t.get('if')); note_do(t.get('do'))
                for line in t['lines']: line_ok(aid, line)
                for part in ('win', 'lose'):
                    r = (t.get('quiz') or {}).get(part) or {}
                    note_do(r.get('do'))
                    for line in r.get('lines', []): line_ok(aid, line)
                for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}]:
                    note = d.get('note')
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
        1 for a in AREAS.values() for n in a['c14']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}] if d.get('shards'))
    if available < CHAPTER['world']['shardsNeeded'] + 1: errs.append(f'only {available} shards for {CHAPTER["world"]["shardsNeeded"]} needed')

    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c14']['people']} for aid, a in AREAS.items()}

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
        for n in a['c14']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
            if n.get('camp') and (aid, *n['camp']) not in seen: errs.append(f'{aid}: camp spot for {n["id"]} not walkable')
        for st in a['c14'].get('stations', []):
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
    entry = {'id': CHAPTER['id'], 'title': CHAPTER['title'], 'subtitle': 'Tsars, Cossacks and the first Westernization',
             'number': 14, 'years': '1462-1796', 'color': '#e0b0a8', 'file': OUT}
    idx['chapters'] = [c for c in idx['chapters'] if c['id'] != CHAPTER['id']] + [entry]
    with open('data/chapters/index.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(idx, f, ensure_ascii=False, indent=2)
        f.write('\n')
    scrolls = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote {OUT} ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {scrolls} map shards)')


if __name__ == '__main__':
    main()
