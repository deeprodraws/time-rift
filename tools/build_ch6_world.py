"""Builds data/chapters/ch6-europe-mongol-era.json.

Every place, person, event, item and quiz fact follows Chapter 6, "Europe in the
Mongol Era" (Stearns, World Civilizations): the Godric story, 6.1 Eastern Europe,
6.2 Eastern Europe under Mongol Attack, 6.3 Western Europe, 6.4 Economy and
Society, and Global Connections. The wording is our own.

    python tools/build_ch6_world.py

This chapter brings its own art and gameplay in src/chapters/ch6/ (world.module).
The "c6" block of each area is read only by that code:
  decor    [sprite, x, y, {if, sprite, dx}?]  big pictures (their footprint is marked X here)
  people   NPC defs placed by the mod (same fields as "npcs", plus "at", "showIf", "hideIf")
  ...      and one block per mechanic, documented in src/chapters/ch6/mod.js.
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
OUT = 'ch6-europe-mongol-era.json'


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


def NPC(name, sprite, talk, **more):
    return dict({'name': name, 'sprite': sprite, 'talk': talk}, **more)



# ==========================================================================
# 1. LONDON, 1340s (and after the ripple, 1348 to 1381)
# ==========================================================================

SHOPS = (5, 13, 31, 40)


def london():
    m = Map(46, 32, '.')
    m.rect(0, 0, 46, 1, 'H'); m.rect(0, 0, 1, 26, 'H'); m.rect(45, 0, 1, 26, 'H')
    m.rect(0, 27, 46, 5, '~')
    m.rect(0, 26, 46, 1, 'E'); m.rect(14, 26, 16, 1, 'v')
    # streets: one past Parliament, one across the market, one down to the river
    m.rect(1, 10, 44, 13, ','); m.rect(1, 22, 44, 4, '_')
    m.rect(1, 9, 44, 1, ','); m.rect(22, 1, 2, 25, ',')
    # Cheapside market, paved
    m.rect(2, 11, 18, 7, '_')
    for x in (3, 5, 7, 9, 11):
        m.put(x, 11, 'N'); m.put(x, 16, 'N')
    m.rect(1, 13, 21, 2, ',')

    # the hall where Parliament meets, and a church with a clock
    m.deco('c6_parliament', 11, 6, half=5, up=3)
    m.deco('c6_church', 34, 6, half=4, up=4)
    for x, y in ((2, 1), (4, 1), (19, 1), (26, 1), (28, 2), (41, 1), (43, 5), (1, 7)): m.put(x, y, 'P' if x % 3 else 'T')
    m.deco('c6_lamp', 18, 7, solid=True); m.deco('c6_lamp', 26, 7, solid=True)
    m.who('officer', 11, 8); m.who('lord', 8, 8); m.who('commoner', 14, 8)
    m.who('clockmaker', 31, 8); m.who('wycliffe', 28, 8); m.who('chaucer', 25, 6)
    m.put(19, 4, 'G')
    m.put(43, 2, '*'); m.put(12, 10, 'w')

    # the market and the guildhall
    m.deco('c6_guildhall', 31, 14, half=3, up=2)
    m.deco('c6_house', 38, 12, half=1, up=1); m.deco('c6_house', 17, 20, half=1, up=1); m.deco('c6_house', 26, 20, half=1, up=1)
    m.deco('c6_cross', 15, 15)
    m.who('glasses', 4, 12); m.who('brewer', 8, 15); m.who('apprentice', 13, 12); m.who('serf', 2, 12)
    m.who('investor', 29, 16); m.who('banker', 33, 16)
    m.put(41, 11, 'u')                        # a tear in time, back to the 1100s
    m.put(40, 16, 'e')                        # the ripple: the Black Death arrives
    m.put(0, 13, 'q'); m.put(0, 14, 'q')      # the west road: to France
    m.deco('c6_none', 36, 18, solid=False, alt=('plague', 'c6_pit'))

    # the clothiers' shops along the river street
    for x in SHOPS: m.deco('c6_shop', x, 20, half=1, up=1)
    for i, x in enumerate(SHOPS, 1): m.who(f'clothier{i}', x + 2, 21)

    # the wharf on the Thames
    m.put(18, 27, 'XVX')                      # the wool ship
    m.put(28, 27, 'XyX')                      # a Venetian galley
    m.put(28, 26, 'pp')                       # step aboard: to Constantinople
    m.put(16, 25, 'hh')
    m.deco('c6_crane', 32, 25, half=0, up=0)
    m.who('shipper', 19, 25); m.who('warden', 24, 24); m.who('sailor', 26, 23)
    m.put(22, 23, '@')
    m.put(2, 24, '*'); m.put(44, 19, '*'); m.put(38, 24, 'w')

    # plague years (these people only appear after the ripple)
    m.who('digger', 38, 18); m.who('mother', 4, 18); m.who('worker', 25, 11); m.who('rioter', 17, 14)
    m.who('landlord', 10, 18); m.who('peasant', 12, 18); m.who('couple', 20, 24)
    return m


PLAGUE = ['plague']
PRE = ['plague']   # used as hideIf for people who leave once the plague comes

LONDON_PEOPLE = {
    'warden': NPC("Warden of the Clothiers' Guild", 'c6_warden', [
        T(['Welcome to London. I keep the rules of the clothiers\' guild, and a ship full of wool just came in.',
           'Guild rule: every member shares in the purchase. No one clothier may monopolize the profits.',
           'Carry one bale to each of our four shops on the river street. And watch out for the greedy clothier. He wants them all.'],
          ['!warden_met'], True, {'set': ['warden_met']}),
        T(['Still some shops without wool. The ship\'s mate on the quay hands out the bales.'], ['warden_met', 'wool<4']),
        T(['Four bales, four shops. Fair shares for all. That is what a guild is for.',
           'Here, this fell into a bale from the sky. Glowing wool. Very odd.'], ['wool>=4', '!guild_done'], True,
          {'set': ['guild_done'], 'shards': 1, 'note': 'Guilds grouped people in the same trade in one city. They stressed security and mutual control. When a wool ship came in, every clothier shared in the purchase so no one could monopolize the profits.'}),
        T(['We are not here to get rich alone. Security and a rough equality. That is the guild way.']),
    ]),
    'shipper': NPC("Ship's Mate", 'c6_sailor', [
        T(['The bales for the shops. Take them all. Mind the greedy one, he grabs.'], ['warden_met', 'wool<4', '!carrying'], True, {'mod': 'carry:wool'}),
        T(['Wool from the country, cloth for the city. That is how London eats.']),
    ]),
    'clothier1': NPC('Clothier', 'c6_clothier', [T(['Artisan guilds limit how many members we take, so that every member has work.', 'Fewer of us, but all of us busy.'])]),
    'clothier2': NPC('Clothier', 'c6_clothier2', [T(['The guild checks our cloth. Good quality, so buyers need not fear some cheat selling them rags.'])]),
    'clothier3': NPC('Clothier', 'c6_clothier3', [T(['New methods? The guild frowns on them. Security first, not the biggest profit.', 'The greedy one hates that rule.'])]),
    'clothier4': NPC('Clothier', 'c6_clothier4', [T(['Our guild statutes are upheld by city law, and often by the king too.', 'Being a guild member gives you a voice in city government.'])]),
    'apprentice': NPC('Apprentice', 'c6_apprentice', [
        T(['I am an apprentice. The guild says my master may only take a few of us, so no master gets too rich.',
           'It also makes sure I am properly trained. Seven more years of hemming. Hooray.']),
    ]),
    'officer': NPC("King's Officer", 'c6_officer', [
        T(['The king needs money for his war against France. A new tax!',
           'But since the Magna Carta the king cannot just raise taxes. Parliament must give its permission.',
           'Persuade both houses. The Lords, for the nobles and churchmen, and the Commons, for the wealthy townspeople.'], ['!tax_start'], True, {'set': ['tax_start']}),
        T(['Both houses must agree. The Lord stands on my left, the Commons man on my right.'], ['tax_start', '!lords_yes']),
        T(['Both houses must agree. The Commons man still has doubts.'], ['tax_start', 'lords_yes', '!commons_yes']),
        T(['Lords and Commons agree! The tax is granted, by Parliament\'s permission.',
           'This will pay for archers. The French war will last a very long time, I fear.'], ['lords_yes', 'commons_yes', '!tax_done'], True,
          {'set': ['tax_done'], 'shards': 1, 'note': 'The first English Parliament met in 1265, with a House of Lords for nobles and church leaders and a House of Commons of wealthy townspeople. Kings needed its permission for new taxes.'}),
        T(['Parliament only meets when the king calls it. Still, it has the purse. That is real power.']),
    ]),
    'lord': NPC('Lord in Parliament', 'c6_lord', [
        T(['In 1215 our grandfathers made King John sign the Magna Carta. No new taxes without the nobles\' permission!',
           'Show me you know your history and I will vote yes.'], ['tax_start', '!lords_yes'], True, None,
          Q('timeline', ['Well answered. The Lords say yes.'], {'set': ['lords_yes'], 'note': 'The Magna Carta of 1215 limited royal power. Kings needed the nobles\' permission to raise taxes and the church\'s agreement in naming church officials.'}, 'Wrong. Study your charters and come back.', 2)),
        T(['The Magna Carta even called for a council of nobles to check the king. We remember.']),
    ]),
    'commoner': NPC('Member of the Commons', 'c6_commoner', [
        T(['I sit in the Commons for the townspeople of London. Merchants, mostly.',
           'We pay a lot of the taxes. So we ask hard questions first.'], ['tax_start', '!commons_yes'], True, None,
          Q('cause', ['Sensible answers. The Commons say yes.'], {'set': ['commons_yes']}, 'Hmm. The Commons say no. Try again.', 2)),
        T(['Parliament is not for everyone, mind you. Only a small upper slice of the people.', 'Nobody asks the peasants.']),
    ]),
    'clockmaker': NPC('Clockmaker', 'c6_clockmaker', [
        T(['A mechanical clock for the church! In clockmaking, we European artisans lead the world.',
           'The bells must ring right on the hour, for the church services. Help me set it.', 'First, tell me which parts of it Europe borrowed and which it built.'],
          ['!clock_won'], True, {'mod': 'game:clock'}),
        T(['It keeps perfect time! The priests will never be late for a service again. Take this.'], ['clock_won', '!clock_done'], True,
          {'set': ['clock_done'], 'shards': 1, 'note': 'In clockmaking European artisans led the world. It took sophisticated technology and a concern for precise time, first linked to the schedule of church services.'}),
        T(['Tick, tock. I could listen to it all day. My wife says I do.']),
    ]),
    'glasses': NPC('Eyeglass Seller', 'c6_glasses', [
        T(['Eyeglasses! Read your prayer book again, old friend.',
           'Clergymen around Oxford, like Roger Bacon, studied optics, building on the work of Muslim scholars. Out came these.', 'Answer me a question and a pair is yours. Well, something better.'],
          ['!glasses_done'], True, None,
          Q('region', ['Sharp eyes! Take this.'], {'set': ['glasses_done'], 'shards': 1, 'note': 'Around Oxford University, clergymen such as Roger Bacon worked on optics, expanding findings by Muslim scholars. One important result was the invention of eyeglasses.'}, 'Blurry. Try again.', 2)),
        T(['Two lenses, a little frame. The world gets sharper. Science is wonderful.']),
    ]),
    'investor': NPC('London Merchant', 'c6_merchant', [
        T(['We merchants band together. Each of us buys shares in a trading voyage. If it profits, we all profit.',
           'The risks by land and sea are big. But profits of a hundred percent or more are possible!'], ['!shares_met'], True,
          {'set': ['shares_met'], 'note': 'In cities like London, groups of merchants each bought shares in international trading ventures. Risks were big, but profits of 100 percent or more were possible. This was the origin of capitalism.'}),
        T(['Invest, wait, pray the ship comes home. That is capitalism. Mostly the praying part.']),
    ]),
    'banker': NPC('Banker', 'c6_banker', [
        T(['Keep your money here, take a loan, or pay a merchant in a far city. Banking grows every year.',
           'The Church used to frown on bankers. It is softening. Slowly.']),
    ]),
    'brewer': NPC('Ale Wife', 'c6_brewer', [
        T(['Women run plenty of the trade in this market. Some of us even run craft guilds.',
           'But the men\'s guilds hem us in more every year. And unlike in Muslim lands, a woman here is not sure of her property rights.']),
    ]),
    'serf': NPC('Runaway Serf', 'c6_serf', [
        T(['Shh. I ran from my lord\'s manor. If I live in the city for a year and a day, I become a free man.',
           'Two hundred days to go. I am very quiet. Very good at hiding.']),
    ]),
    'sailor': NPC('Sailor', 'c6_sailor2', [
        T(['See this needle? A compass. We learned of it, and of better ship designs, from Islamic merchants.',
           'With it the Italians cross the whole Mediterranean. That galley there is from Venice.']),
    ]),
    'chaucer': NPC('Geoffrey Chaucer', 'c6_chaucer', [
        T(['I write stories in English, not in Church Latin. Pilgrims on the road to Canterbury, telling tales.',
           'Some are pious, some are rude, and some poke fun at churchmen who preach one thing and do another.',
           'A tale for a tale? Answer me this.'], ['plague', '!chaucer_done'], True, None,
          Q('vocab', ['A fine tale. Take this for your trouble.'], {'set': ['chaucer_done'], 'shards': 1, 'note': 'Geoffrey Chaucer (d. 1400), the father of English literature, wrote the Canterbury Tales in English. They poked fun at hypocritical Christians and mixed piety with earthy humor.'}, 'Not quite. Every good storyteller tries again.', 2)),
        T(['Write in the language people actually speak. Revolutionary, I know.'], ['plague']),
    ], showIf=PLAGUE),
    'wycliffe': NPC('John Wycliffe', 'c6_wycliffe', [
        T(['The clergy have too many privileges. They should care for ordinary believers, not politics and riches.',
           'I am translating parts of the Bible into English, so people can read the New Testament themselves.']),
    ], showIf=PLAGUE),
    'digger': NPC('Gravedigger', 'c6_digger', [
        T(['The plague came along the trade routes, from the Middle East. Since 1347 it has killed up to a third of the people.',
           'We dig pits now. There are too many dead for graves.'], ['plague', '!heard_dig'], True,
          {'set': ['heard_dig'], 'add': {'heard': 1}, 'note': 'The Black Death began in 1347 and killed up to a third of Europe\'s people. Cities and villages dug pits to hold the masses of bodies.'}),
        T(['Some blame rats. Some blame lice. I just dig.'], ['plague']),
    ], showIf=PLAGUE),
    'mother': NPC('Fleeing Mother', 'c6_mother', [
        T(['We are leaving London. The sickness is worst in the cities. My cousin has a farm.',
           'Some say pray harder. Some blame the Jews or other strangers for it. That is cruel and stupid.'], ['plague', '!heard_flee'], True,
          {'set': ['heard_flee'], 'add': {'heard': 1}, 'note': 'Many people fled the cities, where the plague spread most. Some turned to new religious fervor. Others blamed Jews, gypsies and other minorities for a disaster they could not explain.'}),
        T(['Come with us, if you are wise.'], ['plague']),
    ], showIf=PLAGUE),
    'worker': NPC('Weaver', 'c6_worker', [
        T(['Half the weavers on this street are dead. Workers are scarce now.',
           'So I want better wages. Why not? The masters need me more than I need them!'], ['plague', '!heard_wage'], True,
          {'set': ['heard_wage'], 'add': {'heard': 1}, 'note': 'With so many dead, workers were scarce. Many tried to win better wages and conditions, while some landlords and employers tried to impose new burdens.'}),
        T(['Pay me fairly, or weave it yourself.'], ['plague']),
    ], showIf=PLAGUE),
    'rioter': NPC('Rebel of 1381', 'c6_rioter', [
        T(['It is 1381 and we march! When humanity began, with Adam and Eve, there was no noble class.',
           'So why should there be one now? Down with serfdom!'], ['plague', '!heard_riot'], True,
          {'set': ['heard_riot'], 'add': {'heard': 1}, 'note': 'Massive rural revolts broke out in France in 1358 and England in 1381. English rioters said that in the days of Adam and Eve there was no noble class. Most were put down brutally.'}),
        T(['They will crush us, probably. But they will remember.'], ['plague']),
    ], showIf=PLAGUE),
    'landlord': NPC('Landlord', 'c6_landlord', [
        T(['My peasants owe me yearly payments and days of work on my fields. Now half of them are dead and the rest are angry.'], ['plague', 'heard<3']),
        T(['You have heard what people are saying. Help me settle with my peasants before they burn my barns.',
           'Answer well and I will take a plain money rent instead of all the old dues.'], ['plague', 'heard>=3', '!rent_done'], True, None,
          Q('cause', ['Done. A money rent. Easier for them, and my barns stay standing.'], {'set': ['rent_done'], 'shards': 1, 'note': 'After the plague many peasants turned their yearly payments and work service into a money rent. Serfdom loosened for some, and people could move around more to find work.'}, 'They will never accept that. Think again.', 2)),
        T(['Money rent. Simpler. I hate that it works.'], ['plague']),
    ], showIf=PLAGUE),
    'peasant': NPC('Peasant', 'c6_peasant', [
        T(['A money rent instead of work service. I still grumble about it. But I can farm my own strips better now.'], ['rent_done']),
        T(['Work for the lord three days a week, and he wants more now that so many are dead? Never.'], ['plague']),
    ], showIf=PLAGUE),
    'couple': NPC('Engaged Couple', 'c6_couple', [
        T(['We are marrying late, near thirty, like most people now. Fewer children to split the land between.',
           'Our parents will be old by the time our children come. So it will be just us and the little ones. A nuclear family.']),
    ], showIf=PLAGUE),
}

# ==========================================================================
# 2. ENGLAND, 1100s: Godric the peddler saint
# ==========================================================================

ENG_SHRINES = [(15, 3), (34, 5), (5, 17)]


def england():
    m = Map(40, 28, '.')
    for x in range(40): m.put(x, 0, 'T' if x % 3 else 'P')
    m.rect(0, 1, 1, 22, 'T'); m.rect(39, 1, 1, 22, 'T')
    m.rect(0, 23, 40, 5, '~'); m.rect(0, 22, 40, 1, 'E'); m.rect(8, 22, 22, 1, 'v')
    # a lane from the farm, past the town, into the woods
    m.rect(1, 8, 32, 1, ','); m.rect(20, 1, 1, 8, ',')
    # the farm of Godric's father
    m.rect(2, 2, 8, 4, 'd'); m.rect(1, 6, 10, 1, 'W'); m.put(5, 6, '.')
    m.deco('c6_cottage', 5, 5, half=1, up=1)
    m.put(8, 3, 'h'); m.put(9, 3, 'h')
    m.who('father', 7, 7)
    m.put(2, 10, 'u')                         # a tear in time, back to London
    # the market town
    m.rect(11, 9, 20, 13, '_'); m.rect(20, 9, 1, 13, ',')
    m.deco('c6_feasthall', 20, 11, half=3, up=2)
    m.deco('c6_house', 13, 10, half=1, up=1); m.deco('c6_house', 27, 10, half=1, up=1)
    m.put(12, 15, 'NN'); m.put(16, 15, 'N')
    m.deco('c6_chapel', 28, 17, half=2, up=2)
    m.who('godric', 13, 16); m.who('feaster', 18, 13); m.who('thief', 22, 13)
    for i, x in enumerate((24, 27, 30), 1): m.who(f'poor{i}', x, 19)
    m.who('sailor', 17, 21)
    m.put(12, 23, 'XVX'); m.put(20, 23, 'XVX')
    # saints' shrines along the roads
    for x, y in ENG_SHRINES: m.deco('c6_shrine', x, y)
    m.who('reginald', 17, 5)
    # the woods, where a hermit lives
    for x, y in ((31, 2), (33, 3), (36, 2), (37, 5), (32, 7), (35, 9), (38, 10), (31, 11), (37, 14), (32, 16), (36, 18),
                 (38, 20), (33, 20), (31, 4), (34, 11), (2, 13), (4, 20), (8, 18), (3, 15), (9, 12), (6, 11)):
        m.put(x, y, 'T' if (x + y) % 3 else 'P')
    m.deco('c6_hut', 35, 13, half=1, up=1); m.deco('c6_fire', 33, 15)
    m.who('hermit', 35, 15)
    m.put(37, 2, '*'); m.put(2, 20, '*'); m.put(28, 6, 'w')
    return m


GODRIC_NOTE = 'Godric was a twelfth-century Englishman, son of an ordinary farmer. He began as a peddler who knew how to turn a profit on cheap items, then traded by sea and acquired ships.'
ENGLAND_PEOPLE = {
    'godric': NPC('Godric the Peddler', 'c6_godric', [
        T(['Hello, stranger. I am Godric. My father is an ordinary farmer, but I want more than a plow.',
           'I buy cheap things, carry them far, and sell them for a profit. Trade in the towns is growing fast!',
           'Help me load my ships on the quay. Three loads of goods from my stall.'], ['!godric_met'], True,
          {'set': ['godric_met'], 'note': GODRIC_NOTE}),
        T(['Take the whole load to either ship on the quay.'], ['godric_met', 'trade<3', '!carrying'], True, {'mod': 'carry:goods'}),
        T(['Go on, the ships are waiting on the quay.'], ['godric_met', 'trade<3']),
        T(['Three loads! My ships sail to other ports of Britain and to the continent. I am rich.',
           'And yet. The sea is dangerous. In a storm, only God helps a sailor.',
           'My merchant friends are feasting in the hall. Some of them steal outright. Will you talk to them with me?'], ['trade>=3', '!feast_start'], True,
          {'set': ['feast_start']}),
        T(['Talk to the two merchants by the feast hall. Tell them to live better.'], ['feast_start', '!feast_a']),
        T(['Talk to the two merchants by the feast hall. Tell them to live better.'], ['feast_start', '!feast_b']),
        T(['They laughed at me. And I am ashamed of my own greed too.',
           'I want to visit the saints\' shrines. Visit three of them for me and light a candle at each.'], ['feast_a', 'feast_b', '!shrine_start'], True,
          {'set': ['shrine_start']}),
        T(['Three shrines, three candles. One by the clergyman north of town, one in the woods, one in the west meadow.'], ['shrine_start', 'shrines<3']),
        T(['Thank you. I went on pilgrimage to Rome, and I came back changed.',
           'I want to give myself to God. But first I need my parents\' blessing. Ask my father, at the farm to the northwest.'], ['shrines>=3', '!rome'], True,
          {'set': ['rome']}),
        T(['Did my father give his blessing?'], ['rome', '!blessing']),
        T(['He said yes! Then I will sell everything I own. The ships, the stall, all of it.',
           'Take the money to the poor by the chapel. All of it.'], ['blessing', '!alms_start'], True, {'set': ['alms_start'], 'mod': 'carry:alms'}),
        T(['More coins for the poor by the chapel.'], ['alms_start', 'alms<3', '!carrying'], True, {'mod': 'carry:alms'}),
        T(['Take it to the poor by the chapel.']),
    ], hideIf=['alms>=3']),
    'father': NPC("Godric's Father", 'c6_father', [
        T(['My son Godric is off trading somewhere. I am a plain farmer. He always wanted more.'], ['!rome']),
        T(['Godric wants to give up his riches and live for God? My boy.',
           'Tell him he has our blessing. His mother agrees.'], ['rome', '!blessing'], True, {'set': ['blessing']}),
        T(['A peddler, a sea captain, and now a holy man. What a son.']),
    ]),
    'feaster': NPC('Feasting Merchant', 'c6_feaster', [
        T(['Godric wants us to stop feasting? Ha! More wine! We earned it.'], ['feast_start', '!feast_a'], True, {'set': ['feast_a']}),
        T(['Leave us to our feast, holy boy.']),
    ]),
    'thief': NPC('Crooked Merchant', 'c6_thief', [
        T(['Stealing? I call it a good bargain. Mind your own business.'], ['feast_start', '!feast_b'], True, {'set': ['feast_b']}),
        T(['Go away. I have bargains to make.']),
    ]),
    'reginald': NPC('Reginald of Durham', 'c6_reginald', [
        T(['I am a clergyman. One day I will write the life of Godric.',
           'He is a merchant, yes, but I see a true Christian in him, content with a simple life.',
           'Answer me, and I will give you something I found by the shrine.'], ['!reginald_done'], True, None,
          Q('timeline', ['Well done. Take it.'], {'set': ['reginald_done'], 'shards': 1, 'note': 'Godric\'s biographer was a clergyman named Reginald of Durham. He stressed Godric\'s faith and said risky sea voyages taught him the importance of divine aid.'}, 'Not quite. Pray on it and try again.', 2)),
        T(['Can a man who makes money keep his devotion to God? That is the question of our age.']),
    ]),
    'sailor': NPC('Sailor', 'c6_sailor2', [
        T(['We sail to other ports in Britain and over to the continent. Risky work.', 'In a storm, everyone on board prays. Even the merchants.']),
    ]),
    'poor1': NPC('Poor Widow', 'c6_poor', [T(['Bless you, whoever you are.'])]),
    'poor2': NPC('Beggar', 'c6_poor2', [T(['Alms for the poor? Bless you.'])]),
    'poor3': NPC('Old Laborer', 'c6_poor3', [T(['A merchant giving away his money? I have never seen such a thing.'])]),
    'hermit': NPC('Godric the Hermit', 'c6_hermit', [
        T(['My goods are sold and the money is with the poor. I will spend the rest of my life wandering as a hermit.',
           'Many in the growing cities feel what I felt. Can one love money and God at once?',
           'Take this. You helped me find my road.'], ['!godric_done'], True,
          {'set': ['godric_done'], 'shards': 1, 'note': 'Godric visited saints\' shrines, went on pilgrimage to Rome and, with his parents\' blessing, sold his goods, gave the money to the poor and lived as a wandering hermit.'}),
        T(['Peace be with you, friend.']),
    ], showIf=['alms>=3']),
}


# ==========================================================================
# 3. CONSTANTINOPLE, 1204
# ==========================================================================

TILE_SPOTS = [(4, 12), (17, 17), (25, 15), (36, 18), (10, 20)]
LOOT_PATHS = [[[3, 11], [18, 11], [18, 19], [3, 19]], [[24, 11], [37, 11], [37, 20], [24, 20]]]


def constantinople():
    m = Map(40, 28, ',')
    m.rect(0, 0, 40, 1, 'H'); m.rect(0, 0, 1, 23, 'H'); m.rect(39, 0, 1, 23, 'H')
    m.rect(0, 24, 40, 4, '~'); m.rect(0, 23, 40, 1, 'E'); m.rect(2, 23, 10, 1, 'v'); m.rect(30, 23, 9, 1, 'v')
    m.rect(1, 1, 38, 9, 'm'); m.rect(2, 10, 36, 12, '_')
    m.deco('c6_bigchurch', 12, 8, half=6, up=5)
    m.deco('c6_mosaic', 30, 6, half=3, up=2, alt=('mosaic_done', 'c6_mosaic_whole'))
    m.deco('c6_column', 21, 14)
    for x, y in ((5, 15), (34, 15), (28, 18)): m.deco('c6_byzhouse', x, y, half=1, up=1)
    for x, y in ((20, 2), (23, 2), (36, 3), (24, 7), (2, 9), (13, 21), (21, 21)): m.put(x, y, 'C')
    m.put(21, 18, 'F')
    m.who('priest', 30, 8); m.who('official', 12, 10); m.who('crusader', 22, 11); m.who('catholic', 15, 18)
    m.who('venetian', 33, 21); m.who('scholar', 8, 13)
    m.put(3, 24, 'XyX'); m.put(3, 23, 'xx')     # the Venetian galley home
    m.put(34, 24, 'XVX'); m.put(34, 23, 'pp')   # a ship north across the Black Sea
    m.put(37, 2, '*'); m.put(2, 2, '*'); m.put(20, 16, 'w')
    return m


CONS_PEOPLE = {
    'priest': NPC('Orthodox Priest', 'c6_priest', [
        T(['It is 1204. Crusaders from the west, Christians like us, are looting our city!',
           'They tore tiles from the holy mosaic of Christ the Redeemer. Five pieces lie scattered in the streets.',
           'Gather them and bring them back. Keep away from the looters. They do not like questions.'], ['!byz_start'], True, {'set': ['byz_start']}),
        T(['Find all five tiles. Watch for the looters.'], ['byz_start', 'tiles<5']),
        T(['All five! I can set them back. Our mosaics are among the greatest art of our empire.',
           'This raid will poison the east and the west for centuries, I fear.'], ['tiles>=5', '!mosaic_done'], True,
          {'set': ['mosaic_done'], 'shards': 1, 'note': 'In 1204 the Fourth Crusade attacked and looted Constantinople, a Christian center. It badly worsened relations between eastern and western Christians.'}),
        T(['Christ the Redeemer, whole again. For now.']),
    ]),
    'official': NPC('Byzantine Official', 'c6_byzofficial', [
        T(['Our empire was the center of Orthodox Christianity and a great trade hub. Now the economy and the government are decaying.',
           'Answer my questions, and I will tell you what the future holds.'], ['!official_done'], True, None,
          Q('region', ['Clever. Here is the future: the empire will be restored a few decades from now, but it never recovers. In 1453 the Turks take the city.'],
            {'set': ['official_done'], 'shards': 1, 'note': 'The Byzantine Empire was restored a few decades after 1204 but never really recovered. In 1453 the Ottoman Turks conquered Constantinople.'}, 'Wrong. Even our government can do better than that.', 2)),
        T(['East of us, Turkish peoples are gaining ground. They will become the Ottomans.']),
    ]),
    'crusader': NPC('Crusader', 'c6_crusader', [
        T(['We were supposed to sail on to Jerusalem, to help the Christian lands there.',
           'Then the Byzantines attacked Catholic Christians living in this city. And here we are, looting instead.',
           'Religious fervor? Less than before. Now it is all business and rivalry.']),
    ]),
    'catholic': NPC('Catholic Merchant', 'c6_catholic', [
        T(['I am a Catholic merchant from the west. The Byzantines attacked people like me in this city before the crusaders came.',
           'Now the crusaders take revenge. It is brutal, on all sides.']),
    ]),
    'venetian': NPC('Venetian Merchant', 'c6_venetian', [
        T(['My galley sails for Venice, then west. Italian merchants like me trade all over the Mediterranean.',
           'Up the Black Sea we buy Russian furs. Want to see Russia? That ship by the east quay goes north.']),
    ]),
    'scholar': NPC('Byzantine Scholar', 'c6_byzscholar', [
        T(['Even as the empire weakens, we keep making art and writing philosophy.', 'Books burn faster than armies march, though.']),
    ]),
}


# ==========================================================================
# 4. RUSSIA UNDER THE TATARS, 1240s to 1380s
# ==========================================================================

def rus():
    m = Map(40, 28, '.')
    for x in range(40): m.put(x, 0, 'T')
    m.rect(0, 1, 1, 22, 'T'); m.rect(39, 1, 1, 22, 'T')
    m.rect(0, 24, 40, 4, '~'); m.rect(0, 23, 40, 1, ':')
    m.rect(1, 12, 38, 2, ','); m.rect(21, 11, 11, 3, ',')
    m.deco('c6_moscow', 26, 10, half=4, up=3, alt=('moscow_built', 'c6_moscow_new'))
    m.deco('c6_rchurch', 10, 8, half=2, up=3)
    for x, y in ((5, 16), (15, 17), (30, 18)): m.deco('c6_izba', x, y, half=1, up=1)
    m.deco('c6_tatartent', 35, 9, half=2, up=1)
    m.put(33, 11, 'Z'); m.put(37, 11, 'Z')
    for x, y in ((2, 3), (4, 5), (3, 8), (34, 2), (37, 3), (32, 4), (17, 2), (24, 3), (27, 5), (8, 20), (25, 20), (35, 21),
                 (14, 21), (37, 16), (19, 6), (2, 20)):
        m.put(x, y, 'T')
    m.who('collector', 24, 11); m.who('prince', 28, 11); m.who('icon', 13, 9); m.who('chronicler', 17, 10)
    m.who('tatar', 35, 11); m.who('noble', 31, 14); m.who('peasant', 7, 17); m.who('trader', 21, 15); m.who('pole', 11, 19)
    for i, (x, y) in enumerate(((36, 6), (3, 18), (20, 21)), 1): m.who(f'trapper{i}', x, y)
    m.put(4, 24, 'XVX'); m.put(4, 23, 'xx')
    m.put(2, 2, '*'); m.put(37, 21, '*'); m.put(18, 4, 'w')
    return m


RUS_PEOPLE = {
    'collector': NPC('Tribute Collector', 'c6_collector', [
        T(['The Tatars want their tribute. Furs, the best kind.',
           'Moscow collects it for them. And Moscow keeps a little for itself. Bring three furs from the trappers in the woods.'], ['!fur_start'], True,
          {'set': ['fur_start']}),
        T(['Three furs. The trappers are in the woods around town.'], ['fur_start', 'furs<3']),
        T(['That is the tribute. Look at Moscow now: new walls, new churches. Collecting for the Tatars made us rich.']),
    ]),
    'prince': NPC('Prince of Moscow', 'c6_prince', [
        T(['I am a Russian prince. The Mongols let me keep my throne, but I must visit their court and pay tribute.',
           'Help the tribute collector beside me.'], ['furs<3']),
        T(['The tribute is paid, and Moscow grows strong from collecting it. The city is rebuilt.',
           'One day, my heirs will lead Russia against the Tatars and push them back toward Central Asia.'], ['furs>=3', '!rus_done'], True,
          {'set': ['rus_done'], 'shards': 1, 'note': 'Moscow benefited from collecting tribute for the Mongols and was rebuilt. From the 1380s its princes led the fight to free Russia, and by the mid-1400s it was independent.'}),
        T(['Moscow will lead. Mark my words.']),
    ]),
    'icon': NPC('Icon Painter', 'c6_iconpainter', [
        T(['Icons, portraits of the saints, in the Byzantine style. We Russians are making them our specialty.',
           'Help me lay the gold leaf. Sort each fact into the part of Europe it fits.'], ['!icon_won'], True, {'mod': 'game:icon'}),
        T(['A perfect halo. Take this, for your steady hand.'], ['icon_won', '!icon_done'], True,
          {'set': ['icon_done'], 'shards': 1, 'note': 'The Mongols were religiously tolerant, so Christianity and Byzantine-style icon painting persisted in Russia. Icons became a Russian specialty.'}),
        T(['The Tatars leave our churches alone. They are tolerant about religion, at least.']),
    ]),
    'chronicler': NPC('Monk Chronicler', 'c6_chronicler', [
        T(['Between 1237 and 1242 the Mongols came twice and took our great cities easily.',
           'In my chronicle I call them "the accursed raw-eating Tatars." It makes me feel a little better.']),
    ]),
    'tatar': NPC('Tatar Official', 'c6_tatar', [
        T(['You Russians keep your princes and your churches. We only ask tribute. And visits to our court.',
           'My khan will soon be called back east, to deal with trouble in our homeland.']),
    ]),
    'noble': NPC('Russian Noble', 'c6_noble', [
        T(['Like my coat? Mongol style. Very fashionable at court.', 'Some of us pick up Mongol ideas about strong, harsh rule too. Not just coats.']),
    ]),
    'peasant': NPC('Peasant', 'c6_rpeasant', [
        T(['When the raids came, I could flee or ask a powerful landowner for protection.',
           'I asked. Now I am his serf. Safe, but not free. My children will be serfs too.']),
    ]),
    'trader': NPC('Central Asian Trader', 'c6_trader', [
        T(['Under the Mongols, roads to Central Asia are open. Some Russian towns are getting rich from it.',
           'Trade in western Russia has fallen off, though. Win some, lose some.']),
    ]),
    'pole': NPC('Polish Traveller', 'c6_pole', [
        T(['West of here is Poland. The Mongols wrecked it too, but they never set up a state there.',
           'Now Poland is the most tolerant state in Europe. Jews are moving there by the thousands. Lithuania is growing strong too.']),
    ]),
    'trapper1': NPC('Trapper', 'c6_trapper', [
        T(['A fine fur. Take it to the tribute collector in town.'], ['fur_start', 'furs<3', '!got_fur1'], True, {'set': ['got_fur1'], 'mod': 'carry:fur'}),
        T(['Furs from these woods go all the way to Constantinople.']),
    ]),
    'trapper2': NPC('Trapper', 'c6_trapper2', [
        T(['Another fur. Mind the river.'], ['fur_start', 'furs<3', '!got_fur2'], True, {'set': ['got_fur2'], 'mod': 'carry:fur'}),
        T(['The Tatars want only the best furs.']),
    ]),
    'trapper3': NPC('Trapper', 'c6_trapper3', [
        T(['Here, a fur. For the Tatars. Bah.'], ['fur_start', 'furs<3', '!got_fur3'], True, {'set': ['got_fur3'], 'mod': 'carry:fur'}),
        T(['Tribute. Always tribute.']),
    ]),
}


# ==========================================================================
# 5. FRANCE, 1220 to 1402: Amiens and the schools of Paris
# ==========================================================================

def france():
    m = Map(36, 26, '.')
    for x in range(36): m.put(x, 0, 'P' if x % 4 else 'T'); m.put(x, 25, 'T' if x % 3 else 'P')
    m.rect(0, 1, 1, 24, 'T'); m.rect(35, 1, 1, 24, 'T')
    m.put(35, 12, 'x'); m.put(35, 13, 'x')
    m.rect(1, 12, 34, 2, ','); m.rect(11, 2, 15, 9, 'm'); m.rect(17, 10, 3, 2, 'm')
    m.deco('c6_cathedral', 18, 9, half=6, up=6, alt=('buttress_done', 'c6_cathedral_done'))
    m.deco('c6_school', 6, 8, half=2, up=2)
    for x, y in ((28, 10), (32, 10), (26, 18), (31, 18), (8, 18)): m.deco('c6_house', x, y, half=1, up=1)
    for x, y in ((3, 3), (8, 2), (28, 3), (32, 5), (2, 21), (14, 22), (22, 23), (30, 22)): m.put(x, y, 'C' if x % 2 else 'T')
    m.who('mason', 15, 11); m.who('aquinas', 6, 10); m.who('debater', 3, 10); m.who('student', 9, 10)
    m.who('christine', 23, 15); m.who('official', 30, 11); m.who('mercenary', 33, 14); m.who('painter', 20, 18)
    m.who('pilgrim', 12, 15)
    m.put(2, 2, '*'); m.put(33, 23, '*'); m.put(10, 18, 'w')
    return m


FRANCE_PEOPLE = {
    'mason': NPC('Master Mason', 'c6_mason', [
        T(['Notre-Dame of Amiens. We started in 1220. When it is done it will be the tallest building in Europe!',
           'Gothic style. Tall walls, great windows. The walls need flying buttresses to hold them up.',
           'Help me set the stones. Match each person to their work.'], ['!buttress_won'], True, {'mod': 'game:buttress'}),
        T(['The buttress holds! Only a few more lifetimes of work. It will be finished in 1402.'], ['buttress_won', '!buttress_done'], True,
          {'set': ['buttress_done'], 'shards': 1, 'note': 'In France 80 new cathedrals were built between 1180 and 1270, many in the Gothic style. Notre-Dame of Amiens, built 1220 to 1402, was the tallest building in Europe.'}),
        T(['Eighty cathedrals in France in under a century. Masons never go hungry.']),
    ]),
    'aquinas': NPC('Thomas Aquinas', 'c6_aquinas', [
        T(['I am Thomas, an Italian monk teaching in Paris. I am writing Summas, books that gather all important knowledge.',
           'Faith must always come first. But human reason can understand a great deal of the natural order, and of right and wrong.',
           'Let us test your reason.'], ['!aquinas_done'], True, None,
          Q('cause', ['Reason and faith, together. Well done.'], {'set': ['aquinas_done'], 'shards': 1, 'note': 'Thomas Aquinas, an Italian monk in Paris, wrote Summas of all knowledge. Faith came first, but he gave human reason a wide scope, even in ethics and economic life.'}, 'Reason has failed you. Pray, then think again.', 2)),
        T(['Some critics say I give too much room to reason. I say God gave it to us to use.']),
    ]),
    'debater': NPC('Scholastic Debater', 'c6_debater', [
        T(['Scholasticism! The debates of the schools. Today\'s question: how many angels can dance on the head of a pin?',
           'Out-argue me. Find the one claim that does not belong.'], ['!debate_won'], True, {'mod': 'game:debate'}),
        T(['You won. I still say it is seven angels. Take this.'], ['debate_won', '!debate_done'], True,
          {'set': ['debate_done'], 'shards': 1, 'note': 'In the 1300s and 1400s formal philosophy grew narrow. Scholasticism, based in the universities, featured sterile debates such as how many angels could dance on a pin.'}),
        T(['Next question: can angels fit through a keyhole? I need a week.']),
    ]),
    'student': NPC('Student', 'c6_student', [
        T(['My teacher makes us memorize the great Greek works on science and math. All of them. Word for word.', 'I am on page four hundred. Help.']),
    ]),
    'christine': NPC('Christine de Pisan', 'c6_christine', [
        T(['I am an Italian woman working in France. I write ballads for great ladies and for the royal family.',
           'Courtly love, mostly. And old Greek stories, retold to praise the French king. A writer must eat.']),
    ]),
    'official': NPC('Royal Official', 'c6_royal', [
        T(['King Philip Augustus pays officials like me, from the middle class. He thinks we are more loyal and more talented than the nobles.',
           'He also hires mercenaries with his taxes. The nobles grumble, but the king grows stronger.']),
    ]),
    'mercenary': NPC('Mercenary', 'c6_mercenary', [
        T(['I fight for whoever pays. Right now that is the king of France.',
           'They say a long war with England is coming. Over English claims to lands in France. Good for business.']),
    ]),
    'painter': NPC('Italian Painter', 'c6_painter', [
        T(['In Italy, Giotto paints with depth. Perspective, they call it. Dante writes poems in Italian.',
           'Petrarch reads Cicero and the old Roman writers. Something new is being born. Some call it the Renaissance.']),
    ]),
    'pilgrim': NPC('Pilgrim', 'c6_oldpilgrim', [
        T(['I come to pray to Our Lady, the Virgin Mary. Notre-Dame means "Our Lady."',
           'Pilgrimages to holy places are more popular than ever.']),
    ]),
}

# ==========================================================================
# Areas
# ==========================================================================

def area(m, people, **a):
    c6 = dict(a.pop('c6', {}))
    c6['decor'] = m.decor
    c6['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c6['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c6'] = c6
    return a


LOCKED = 'The guild warden on the quay wants a word with you first.'
AREAS = {
    'london': area(london(), LONDON_PEOPLE,
        name='London, 1340s', sub='A city of guilds, merchants and Parliament', ambient='leaves', birds={'sprite': 'pigeon', 'n': 4},
        scrolls=[
            'London merchants banded together to invest in trade with distant lands. Each bought shares in a voyage and shared its profits or its losses.',
            'Cities gained people after 1200, but they were still smaller than the great cities of Asia. Most Europeans still farmed their own local fields.',
            'In the 1300s Europeans learned of explosive powder. By the late 1300s they were using cannons, and by the end of the century handheld guns.'],
        items={'e': {'sprite': 'c6_ripple', 'if': ['guild_done', '!plague'], 'name': 'A ripple in time',
                     'text': 'Time lurches forward. Ships from the east bring a terrible sickness... It is 1348.', 'do': {'set': ['plague'], 'fx': True, 'mod': 'plague'}}},
        exits={
            'q': {'to': 'france', 'at': 'x', 'if': ['warden_met'], 'locked': LOCKED,
                  'travel': 'You cross the Channel and ride south. The rift slips you back in time...\n\nAmiens, France. The 1220s.'},
            'p': {'to': 'constantinople', 'at': 'x', 'if': ['warden_met'], 'locked': LOCKED,
                  'travel': 'The Venetian galley sails for the east. The rift spins you back more than a century...\n\nConstantinople, 1204.'},
            'u': {'to': 'england', 'at': 'u', 'if': ['warden_met'], 'locked': 'A crack in the air. It hums. Talk to the guild warden on the quay first.',
                  'travel': 'The tear in time pulls you two hundred years back...\n\nA market town in England, the 1100s.'}},
        c6={'stations': {'count': 'wool', 'max': 4, 'list': [{'item': 'wool', 'at': [x, 21], 'name': 'shop'} for x in SHOPS]},
            'chaser': {'sprite': 'c6_greedy', 'name': 'Greedy Clothier', 'home': [22, 18], 'item': 'wool', 'if': 'warden_met', 'hideIf': 'guild_done',
                       'line': 'Mine! All the wool is mine! Who needs a guild? Back to the ship with you.'},
            'era': {'flag': 'plague', 'name': 'London, 1348 to 1381', 'sub': 'The Black Death', 'tint': [0x2a2238, 0.18]}}),
    'england': area(england(), ENGLAND_PEOPLE,
        name='England, 1100s', sub='Godric, the peddler who became a saint', ambient='leaves', birds={'sprite': 'gull', 'n': 3},
        scrolls=['Urban commerce began to grow fast in the 1100s. Godric traded by sea with other ports of Britain and with the continent.',
                 'Many Europeans in the growing cities felt a tension between making money and religious devotion.'],
        enter={'set': ['eng_met']},
        exits={'u': {'to': 'london', 'at': 'u', 'travel': 'The tear pulls you forward again...\n\nLondon, the 1340s.'}},
        c6={'stations': {'groups': [
                {'count': 'trade', 'max': 3, 'list': [{'item': 'goods', 'at': [13, 22], 'name': 'ship'}, {'item': 'goods', 'at': [21, 22], 'name': 'ship'}]},
                {'count': 'alms', 'max': 3, 'list': [{'item': 'alms', 'at': [24, 20], 'name': 'widow'}, {'item': 'alms', 'at': [27, 20], 'name': 'beggar'},
                                                     {'item': 'alms', 'at': [30, 20], 'name': 'laborer'}], 'once': True}]},
            'pickups': {'sprite': 'c6_candle', 'lit': 'c6_candle_lit', 'flag': 'shrines', 'if': 'shrine_start', 'text': 'You light a candle at the shrine',
                        'spots': [[x, y + 1] for x, y in ENG_SHRINES]}}),
    'constantinople': area(constantinople(), CONS_PEOPLE,
        name='Constantinople, 1204', sub='The Fourth Crusade', ambient='dust', tint=[0x4a2010, 0.12], birds={'sprite': 'gull', 'n': 3},
        scrolls=['Byzantine decline began well before 1204. For centuries the empire had been the center of Orthodox Christianity and a major hub of trade.',
                 'After 1204, religious fervor like that of the early crusades faded in the west. Trade and political rivalry mattered more.'],
        enter={'set': ['cons_met']},
        exits={'x': {'to': 'london', 'at': 'p', 'travel': 'The galley carries you west, and the rift carries you forward...\n\nLondon, the 1340s.'},
               'p': {'to': 'rus', 'at': 'x', 'travel': 'North across the Black Sea and up the river. The rift slides you forward in time...\n\nRussia, under the Tatars.'}},
        c6={'pickups': {'sprite': 'c6_tile', 'flag': 'tiles', 'if': 'byz_start', 'text': 'A mosaic tile', 'spots': [list(p) for p in TILE_SPOTS]},
            'patrols': {'sprite': 'c6_looter', 'name': 'Crusader Looter', 'paths': LOOT_PATHS, 'reset': [30, 10],
                        'line': 'Hey! What are you hiding there? Answer me this, or get out of my street.'}}),
    'rus': area(rus(), RUS_PEOPLE,
        name='Russia under the Tatars', sub='The 1240s to the 1380s', ambient='leaves', tint=[0x203040, 0.10], birds={'sprite': 'pigeon', 'n': 3},
        scrolls=['Russia had depended on trade with Constantinople. As Byzantium declined, the Russian king quarreled with rival princes and grew weaker.',
                 'Mongol rule kept Russia apart from the rest of Europe for a long time, while its links to Central Asia grew stronger.'],
        enter={'set': ['rus_met']},
        exits={'x': {'to': 'constantinople', 'at': 'p', 'travel': 'Down the river and across the Black Sea...\n\nConstantinople, 1204.'}},
        c6={'stations': {'count': 'furs', 'max': 3, 'done': 'moscow_built', 'list': [{'item': 'fur', 'at': [26, 11], 'name': 'tribute house'}]}}),
    'france': area(france(), FRANCE_PEOPLE,
        name='France, 1220 to 1402', sub='Amiens cathedral and the schools of Paris', ambient='petals', birds={'sprite': 'pigeon', 'n': 4},
        scrolls=['Monarchies grew in France and Britain, but kings still leaned on great nobles who kept their own armies. Ruling was a balancing act.',
                 'France and England fought the Hundred Years\' War from 1337 to 1453, over English claims to lands in France. The French won.'],
        enter={'set': ['amiens_met']},
        exits={'x': {'to': 'london', 'at': 'q', 'travel': 'North to the coast and back across the Channel...\n\nLondon, the 1340s.'}},
        c6={}),
}

QUESTS = [
    {'id': 'guild', 'title': 'Fair Shares', 'steps': [
        {'text': 'Meet the guild warden on the quay', 'done': 'warden_met'},
        {'text': 'Carry wool to 4 clothiers\' shops', 'done': 'wool>=4'},
        {'text': 'Return to the guild warden', 'done': 'guild_done'}]},
    {'id': 'tax', 'title': 'No Tax Without Parliament', 'start': 'warden_met', 'steps': [
        {'text': 'See the king\'s officer by Parliament', 'done': 'tax_start'},
        {'text': 'Win the vote of the Lords', 'done': 'lords_yes'},
        {'text': 'Win the vote of the Commons', 'done': 'commons_yes'},
        {'text': 'Report to the king\'s officer', 'done': 'tax_done'}]},
    {'id': 'godric', 'title': 'The Peddler Saint', 'start': 'warden_met', 'steps': [
        {'text': 'Take the tear by the guildhall', 'done': 'godric_met'},
        {'text': 'Load 3 cargoes onto Godric\'s ships', 'done': 'trade>=3'},
        {'text': 'Talk to the feasting merchants', 'done': ['feast_a', 'feast_b']},
        {'text': 'Light candles at 3 saints\' shrines', 'done': 'shrines>=3'},
        {'text': 'Ask Godric\'s father for his blessing', 'done': 'blessing'},
        {'text': 'Give Godric\'s money to 3 poor people', 'done': 'alms>=3'},
        {'text': 'Find the hermit in the woods', 'done': 'godric_done'}]},
    {'id': 'byz', 'title': 'The Fourth Crusade', 'start': 'warden_met', 'steps': [
        {'text': 'Board the Venetian galley at the wharf', 'done': 'cons_met'},
        {'text': 'Talk to the priest by the mosaic', 'done': 'byz_start'},
        {'text': 'Gather 5 mosaic tiles', 'done': 'tiles>=5'},
        {'text': 'Bring them to the priest', 'done': 'mosaic_done'}]},
    {'id': 'rus', 'title': 'Tribute for the Tatars', 'start': 'cons_met', 'steps': [
        {'text': 'Sail north from Constantinople', 'done': 'rus_met'},
        {'text': 'Carry 3 furs to the tribute house', 'done': 'furs>=3'},
        {'text': 'Talk to the prince of Moscow', 'done': 'rus_done'}]},
    {'id': 'france', 'title': 'Higher Than Any Church', 'start': 'warden_met', 'steps': [
        {'text': 'Take the west road to France', 'done': 'amiens_met'},
        {'text': 'Help the mason raise a buttress', 'done': 'buttress_done'},
        {'text': 'Win a debate at the schools', 'done': 'debate_done'},
        {'text': 'Pass the test of Thomas Aquinas', 'done': 'aquinas_done'}]},
    {'id': 'plague', 'title': 'The Black Death', 'start': 'guild_done', 'steps': [
        {'text': 'Touch the ripple by the guildhall', 'done': 'plague'},
        {'text': 'Hear 3 Londoners after the plague', 'done': 'heard>=3'},
        {'text': 'Help the landlord and his peasants', 'done': 'rent_done'}]},
    {'id': 'rift', 'title': 'The War That Would Not End', 'start': 'warden_met', 'steps': [
        {'text': 'Collect 22 time shards', 'done': 'shards>=22'},
        {'text': 'Enter the rift by Parliament', 'done': 'never'}]},
]


# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

VOCAB = [
    ('Godric', 'English peddler and sea trader who gave his wealth away and became a saint'),
    ('Fourth Crusade', 'Western crusaders\' attack on Constantinople in 1204'),
    ('Byzantine Empire', 'Center of Orthodox Christianity, in decline before 1453'),
    ('Ottomans', 'Turkish Muslims from Central Asia who took Constantinople in 1453'),
    ('Tatars', 'Russian name for the Mongols who conquered Russia from 1237 to 1242'),
    ('Tribute', 'Payment Russian princes made to their Mongol rulers'),
    ('Icons', 'Byzantine-style saints\' portraits, a Russian specialty'),
    ('Serfs', 'Peasants bound to work for a landowner who protected them'),
    ('Moscow', 'Russian city that grew rich collecting tribute for the Mongols'),
    ('Magna Carta', 'Charter of 1215 that made English kings ask nobles before new taxes'),
    ('Parliament', 'Body of Lords and Commons whose permission kings needed for taxes'),
    ('Hundred Years\' War', 'War between England and France from 1337 to 1453'),
    ('Gothic style', 'Church building style of tall cathedrals like Amiens'),
    ('Thomas Aquinas', 'Italian monk in Paris whose Summas joined faith and reason'),
    ('Scholasticism', 'Philosophy of the universities, known for its narrow debates'),
    ('Roger Bacon', 'Oxford clergyman whose work on optics led to eyeglasses'),
    ('Geoffrey Chaucer', 'Author of the Canterbury Tales, father of English literature'),
    ('Vernacular', 'A people\'s own language, used instead of Church Latin'),
    ('Renaissance', 'New movement in Italian art and writing, reviving classical styles'),
    ('Guild', 'Sworn group of people in one trade in one city, for security'),
    ('Capitalism', 'Investing money in ventures in the hope of profit'),
    ('Black Death', 'Bubonic plague that killed up to a third of Europe after 1347'),
    ('Money rent', 'Cash payment that replaced some peasants\' work for the lord'),
    ('Nuclear family', 'Parents and their children, living without the wider clan'),
    ('Marco Polo', 'Venetian merchant who set out for China in 1273'),
]

TIMELINE = [
    ('Amiens cathedral begun', 1220),
    ('Crusaders loot Constantinople', 1204),
    ('Christian victory in Spain', 1212),
    ('Magna Carta signed', 1215),
    ('Mongols begin invading Russia', 1237),
    ('First English Parliament', 1265),
    ('Marco Polo sets out for China', 1273),
    ('Hundred Years\' War begins', 1337),
    ('Black Death reaches Europe', 1347),
    ('Peasant revolt in France', 1358),
    ('Castile and Aragon unite', 1375),
    ('Peasant revolt in England', 1381),
    ('Ottomans enter the Balkans', 1382),
    ('Amiens cathedral finished', 1402),
    ('Ottomans take Constantinople', 1453),
]

REGIONS = [
    ('Godric the peddler', 'England'), ('Magna Carta', 'England'), ('House of Commons', 'England'), ('Roger Bacon', 'England'),
    ('Geoffrey Chaucer', 'England'), ('John Wycliffe', 'England'),
    ('Notre-Dame of Amiens', 'France'), ('Philip Augustus', 'France'), ('Thomas Aquinas in Paris', 'France'), ('Christine de Pisan', 'France'),
    ('Moscow collects tribute', 'Russia'), ('Icon painting', 'Russia'), ('Raw-eating Tatars', 'Russia'), ('Rise of serfdom', 'Russia'),
    ('Orthodox Christianity', 'Byzantine Empire'), ('Mosaic of Christ', 'Byzantine Empire'), ('Looted in 1204', 'Byzantine Empire'),
    ('Giotto', 'Italy'), ('Dante', 'Italy'), ('Petrarch', 'Italy'), ('Venice and Genoa', 'Italy'),
    ('Most tolerant state', 'Poland'),
]

CAUSE = [
    ('Byzantines attacked Catholics living in Constantinople', 'Crusaders attacked and looted the city in 1204'),
    ('The Fourth Crusade looted Constantinople', 'Relations between eastern and western Christians badly worsened'),
    ('Byzantium declined', 'Russia lost trade and its kings faced rival princes'),
    ('Mongols invaded Russia between 1237 and 1242', 'Russian princes had to pay tribute to the Tatars'),
    ('Moscow collected tribute for the Mongols', 'Moscow was rebuilt and grew powerful'),
    ('Peasants sought protection from Mongol raids', 'Many became serfs of powerful landowners'),
    ('The Mongols were religiously tolerant', 'Russian Christianity and icon painting carried on'),
    ('Nobles resented an unpopular king\'s taxes', 'King John was forced to sign the Magna Carta in 1215'),
    ('Parliament had the power over new taxes', 'Kings needed its permission and it could advise them'),
    ('Philip Augustus found middle-class officials loyal', 'He paid them to run his government'),
    ('Islamic merchants shared the compass and ship designs', 'Italian ships crisscrossed the Mediterranean'),
    ('Guilds wanted security and rough equality', 'They limited members and apprentices'),
    ('A wool ship came in to a guild city', 'Every clothier shared in buying it'),
    ('Church services needed precise times', 'European artisans led the world in clockmaking'),
    ('Clergy at Oxford studied optics', 'Eyeglasses were invented'),
    ('Universities grew narrow and dull', 'Writers turned to their own languages'),
    ('Plague spread along trade routes', 'Up to a third of Europe\'s people died'),
    ('The plague killed so many workers', 'Survivors demanded better wages'),
    ('Peasants wanted fewer burdens of serfdom', 'Revolts broke out in France and England'),
    ('Peasants turned work service into money rent', 'Serfdom loosened and people moved for work'),
    ('People wanted to protect their property', 'Europeans married late and nuclear families grew'),
    ('Europeans learned of explosive powder', 'Cannons were used in the Hundred Years\' War'),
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
            'anim': 'ch6/sack',
            'bg': 'walls',
            'time': 'dusk',
            'weather': 'sand',
            'title': '1204',
            'sub': 'Constantinople',
            'cut': 'fade',
            'cam': {'from': [140, 100, 1.3], 'to': [340, 100, 1.2], 'dur': 10000},
            'actors': [
                {
                    'sprite': 'c6_crusader',
                    'x': 60,
                    'id': 'army',
                    'row': 5,
                    'gap': 30,
                    'back': True,
                    'dark': True,
                    'from': 'left',
                },
            ],
            'lines': [
                {
                    'text': 'Crusaders from the west, meant for Jerusalem, turn on Constantinople instead. A Christian city, looted by Christians.',
                },
                {
                    'text': 'East and west will not trust each other for centuries.',
                    'do': [{'at': 0, 'do': 'exit', 'who': 'army*', 'side': 'right', 'dur': 2600, 'fast': False}],
                },
            ],
        },
        {
            'anim': 'ch6/tribute',
            'bg': 'steppe',
            'weather': 'stars',
            'time': 'night',
            'title': '1237 to 1242',
            'sub': 'Russia',
            'cut': 'wipe',
            'cam': {'from': [240, 100, 1.0], 'to': [240, 96, 1.2], 'dur': 8000},
            'actors': [
                {'sprite': 'c6_tatar', 'x': 200, 'id': 't1'},
                {'sprite': 'c6_prince', 'x': 280, 'id': 'p1', 'flip': True},
            ],
            'lines': [
                {
                    'text': 'The Mongols, the Tatars, sweep over Russia. Its princes keep their thrones but must pay tribute.',
                },
                {
                    'text': 'The west is spared. Its merchants even use the Mongol roads to reach China.',
                    'do': [{'at': 0, 'do': 'emote', 'who': 'p1', 'mark': '!'}],
                },
            ],
        },
        {
            'anim': 'ch6/parliament',
            'bg': 'castle',
            'title': 'England and France',
            'sub': 'Kings, nobles and Parliament',
            'cut': 'fade',
            'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.1], 'dur': 8000},
            'actors': [
                {'sprite': 'c6_lord', 'x': 190, 'id': 'lord'},
                {'sprite': 'c6_officer', 'x': 240, 'id': 'off'},
                {'sprite': 'c6_commoner', 'x': 290, 'id': 'com', 'flip': True},
            ],
            'lines': [
                {
                    'text': 'In the west, kings grow stronger. But nobles and Parliament insist: no new taxes without permission.',
                },
                {
                    'text': 'And now England and France are spoiling for a war that will not end. Time itself is tearing around it.',
                    'do': [
                        {'at': 0, 'do': 'emote', 'who': 'off', 'mark': '?'},
                        {'at': 600, 'do': 'flash', 'color': 13220095},
                    ],
                },
            ],
        },
    ],
    'outro': [
        {
            'anim': 'ch6/war',
            'bg': 'castle',
            'time': 'dusk',
            'weather': 'rain',
            'title': '1337 to 1453',
            'sub': "The Hundred Years' War",
            'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 9000},
            'actors': [
                {'sprite': 'c6_mercenary', 'x': 200, 'id': 'm1'},
                {'sprite': 'c6_crusader', 'x': 280, 'id': 'm2', 'flip': True},
            ],
            'lines': [
                {
                    'text': 'The war drags on for more than a century. Cannons batter castles, and by 1400 soldiers carry guns.',
                    'do': [{'at': 0, 'do': 'shake', 'amt': 0.01, 'dur': 1400}],
                },
                {
                    'text': 'In the end the French win. And in 1453, the same year, the Ottoman Turks take Constantinople.',
                },
            ],
        },
        {
            'anim': 'ch6/plague',
            'bg': 'castle',
            'weather': 'rain',
            'time': 'smoke',
            'title': '1347',
            'sub': 'The Black Death',
            'cut': 'wipe',
            'cam': {'from': [320, 108, 1.2], 'to': [240, 104, 1.0], 'dur': 6000},
            'lines': [
                {
                    'text': 'Plague kills up to a third of Europe. Survivors demand better wages, marry later, and live in smaller families.',
                },
                {
                    'text': 'By 1450 Europe has printing, cannons and Arabic numerals, and a big question: how to reach Asia now that the Mongols are gone.',
                },
            ],
        },
        {
            'anim': 'ch6/closed6',
            'bg': 'castle',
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
            'lines': [{'text': 'The rift closes. Even the longest war has to end sometime.'}],
        },
    ],
}

CHAPTER = {
    'id': 'ch6-europe-mongol-era',
    'title': 'Chapter 6: Europe in the Mongol Era',
    'boss': {'name': "The Hundred Years' War", 'hp': 2300, 'sprite': 'c6_war',
             'bullets': {'rain': 'c6_shot', 'side': 'c6_ball', 'aimed': 'c6_ball', 'fan': 'c6_shot'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'Europe in the Mongol Era', 'start': 'london', 'shardsNeeded': 22, 'zoom': 1.5, 'music': 'europe',
        'gateAt': 'the Parliament hall in London', 'module': 'chapters/ch6/mod.js',
        'intro': 'Find 22 time shards to open the rift. Start with the guild warden beside you on the quay. Press J for your journal.',
        'quests': QUESTS, 'areas': AREAS},
}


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
                if k in ('map', 'decor', 'path', 'paths', 'spots', 'list', 'home', 'reset'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


def check():
    errs = []
    flags_set, flags_used = {'never', 'carrying', 'clock_won', 'icon_won', 'buttress_won', 'debate_won'}, set()
    for a in AREAS.values():
        st = a['c6'].get('stations') or {}
        for g in st.get('groups', [st] if st else []):
            flags_set.add(g['count'])
            if g.get('done'): flags_set.add(g['done'])
        if a['c6'].get('pickups'): flags_set.add(a['c6']['pickups']['flag'])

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
        for n in a['c6']['people']:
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
        for n in a['c6']['people']:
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

    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c6']['people']} for aid, a in AREAS.items()}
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
        for n in a['c6']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c6 = a['c6']
        note_if(c6.get('chaser', {}).get('if')); note_if(c6.get('chaser', {}).get('hideIf'))
        note_if(c6.get('pickups', {}).get('if'))
        st = c6.get('stations') or {}
        for g in st.get('groups', [st] if st else []):
            for s_ in g['list']:
                x, y = s_['at']
                if (aid, x, y) not in seen: errs.append(f'{aid}: station {s_["name"]} not walkable')
        for x, y in (c6.get('pickups') or {}).get('spots', []):
            if (aid, x, y) not in seen: errs.append(f'{aid}: pickup at {x},{y} not walkable')
        for p in (c6.get('patrols') or {}).get('paths', []):
            for (ax, ay), (bx, by) in zip(p, p[1:] + p[:1]):
                for x in range(min(ax, bx), max(ax, bx) + 1):
                    for y in range(min(ay, by), max(ay, by) + 1):
                        if a['map'][y][x] in SOLID: errs.append(f'{aid}: patrol path blocked at {x},{y}')
        for key in ('home', 'reset'):
            for blk in (c6.get('chaser'), c6.get('patrols')):
                if blk and key in blk and (aid, *blk[key]) not in seen: errs.append(f'{aid}: {key} not walkable')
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
    entry = {'id': CHAPTER['id'], 'title': CHAPTER['title'], 'subtitle': 'Guilds, Parliament, crusade, Tatars, plague', 'file': OUT,
             'number': 6, 'years': '1200 - 1450', 'color': '#8ab4ff'}
    old = next((c for c in idx['chapters'] if c['id'] == CHAPTER['id']), None)
    if old: old.update(entry)    # keep its place in the list
    else: idx['chapters'].append(entry)
    with open('data/chapters/index.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(idx, f, ensure_ascii=False, indent=2)
        f.write('\n')
    quest_shards = sum(1 for a in AREAS.values() for n in a['c6']['people'] for t in n['talk']
                       for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}] if d.get('shards'))
    scrolls = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote {OUT} ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {scrolls} map shards + {quest_shards} earned)')


if __name__ == '__main__':
    main()
