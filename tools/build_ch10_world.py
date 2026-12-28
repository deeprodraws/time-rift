"""Builds data/chapters/ch10-world-economy.json.

Every place, person, event and fact follows Chapter 10, "The World Economy"
(Stearns, World Civilizations): the opening on Potosi silver, 10.1 The West's
First Outreach: Maritime Power, 10.2 The Columbian Exchange, 10.3 The world
economy, 10.4 Colonial expansion, and the Columbus letter of 1492. The wording
is our own.

    python tools/build_ch10_world.py

The chapter brings its own art and gameplay in src/chapters/ch10/ (world.module).
The "c10" block of each area is read only by that code:
  decor    [sprite, x, y, opt?]  big pictures (their footprint is marked X here)
  people   NPC defs placed by the mod (same fields as "npcs", plus "at", "showIf", "hideIf")
  ...      and one block per mechanic, documented in src/chapters/ch10/mod.js.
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
OUT = 'ch10-world-economy.json'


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
# 1. A Portuguese harbor on the Atlantic, the 1430s
# ==========================================================================

def harbor():
    m = Map(44, 30, '_')
    m.rect(0, 0, 44, 5, '.')
    m.rect(0, 0, 44, 1, 'T'); m.rect(0, 0, 1, 20, 'T'); m.rect(43, 0, 1, 20, 'T')
    for x in (6, 13, 24, 33, 40): m.put(x, 1, 'T')
    m.put(1, 1, '.')
    # buildings along the top of the quay
    m.deco('c10_henryhouse', 7, 6, half=4, up=3)
    m.deco('c10_charthouse', 18, 6, half=3, up=2)
    m.deco('c10_forge', 29, 6, half=3, up=2)
    m.deco('c10_loft', 38, 6, half=3, up=2)
    # the sea, the sea wall and the piers
    m.rect(0, 20, 44, 10, '~')
    m.rect(1, 20, 42, 1, 'E')
    m.rect(3, 20, 3, 8, 'v'); m.put(4, 27, 'xx')         # west pier: across the Atlantic
    m.rect(38, 20, 3, 8, 'v'); m.put(39, 27, 'pp')       # east pier: round Africa to Asia
    m.rect(20, 20, 5, 1, 'v')                             # the jetty to the caravel
    m.deco('c10_caravel', 22, 25, half=4, up=4, dx=0)
    # cargo on the quay
    m.deco('c10_crates', 12, 10, half=1); m.deco('c10_barrels', 33, 12)
    m.deco('c10_timber', 15, 16, half=1); m.deco('c10_barrels', 9, 15)
    m.deco('c10_crates', 30, 17, half=1); m.deco('c10_anchor', 26, 11)
    m.deco('c10_bollard', 2, 19, solid=True); m.deco('c10_bollard', 41, 19, solid=True)
    m.who('henry', 8, 8); m.who('chartmaker', 18, 8); m.who('gunsmith', 29, 8); m.who('sailmaker', 38, 8)
    m.who('shipwright', 13, 17); m.who('quartermaster', 20, 19); m.who('boatswain', 25, 18)
    m.who('b1', 5, 12); m.who('m1', 14, 13); m.who('b2', 31, 15); m.who('m2', 40, 12); m.who('b3', 2, 17)
    m.who('galley', 36, 18); m.who('veteran', 10, 19); m.who('weary', 21, 11); m.who('gama', 24, 16)
    m.put(1, 2, '*'); m.put(41, 9, '*'); m.put(34, 15, '*')
    m.put(10, 11, '@')
    return m


SPICE_ROUTE = 'Before 1450, spices from Southeast Asia and India reached the Middle East in Arab ships, went overland, and were loaded onto vessels mainly from Genoa and Venice for the Mediterranean trade.'

HARBOR_PEOPLE = {
    'henry': NPC('Prince Henry the Navigator', 'c10_henry', [
        T(['I am Henry, a prince of Portugal. Every year I pay for an expedition down the western coast of Africa.',
           'We want a sea route to the Indies, and trade with Africa. And we hope to find Prester John, the Christian king of the old stories.',
           'Our next caravel is bare. She needs a hull, sails, a compass and guns, and a crew. Will you help outfit her?'],
          ['!henry_met'], True, {'set': ['henry_met'], 'note': 'Prince Henry the Navigator of Portugal paid for expeditions down the western coast of Africa, seeking a sea route to the Indies, trade with Africa, and the kingdom of Prester John.'}),
        T(['She is ready, and so is her crew. Each expedition goes a little farther down the coast than the one before.',
           'Sail south. And keep going, for as many years as it takes.'],
          ['outfit_done', 'crew_done', '!voyage_played'], True, {'mod': 'game:voyage'}),
        T(['You saw 1498? Then my captains did it. Around the Cape of Good Hope, all the way to India.',
           'I will not live to see it myself. But Portugal will. Take this. It fell into the harbor the day you sailed.'],
          ['voyage_played', '!voyage_won'], True,
          {'set': ['voyage_won'], 'shards': 1, 'note': 'Portuguese sailors rounded the Cape of Good Hope in 1488, but weary sailors forced them back. In 1498 Vasco da Gama reached India with the help of a Hindu pilot picked up in East Africa.'}),
        T(['The caravel still needs work. Fittings from the four workshops along the quay, and a crew from the boatswain.'], ['!voyage_won']),
        T(['West across the Atlantic lie new lands, the sailors say. East, the road to Asia lies open now.',
           'Take whichever pier you like. Both lead into the new world economy.']),
    ]),
    'shipwright': NPC('Shipwright', 'c10_shipwright', [
        T(['Those Mediterranean galleys row with oars. Small oar ships like that cannot go far into the ocean.',
           'For the Atlantic we build deep-draft, round-hulled sailing ships. Strong enough to carry heavy armaments.',
           'Here, the hull timbers. Carry them to the quartermaster on the jetty.'],
          ['henry_met', '!got_hull', '!hold_hull'], True,
          {'mod': 'carry:hull', 'note': 'Europeans developed deep-draft, round-hulled sailing ships for the Atlantic, able to carry heavy armaments. Small oar-propelled Mediterranean ships could not travel far into the oceans.'}),
        T(['You have the timbers already. Set them down at the jetty.'], ['henry_met', '!got_hull', 'hold_hull']),
        T(['Round hull, deep keel. She will not tip over in an ocean swell.'], ['got_hull']),
        T(['A new caravel for the prince? Talk to him first. He pays the bills.']),
    ]),
    'sailmaker': NPC('Sailmaker', 'c10_sailmakerman', [
        T(['A caravel carries new combinations of sails. Square ones to run before the wind, and others to work with the wind from the side.',
           'With these she can use winds from different directions. Take them to the jetty.'],
          ['henry_met', '!got_sails', '!hold_sails'], True,
          {'mod': 'carry:sails', 'note': 'New combinations of sails, used on ships like the Portuguese caravel, let European ships take advantage of different wind directions.'}),
        T(['You have the sails already. The jetty is waiting.'], ['henry_met', '!got_sails', 'hold_sails']),
        T(['Watch the wind. The sails do the rest.'], ['got_sails']),
        T(['Sails for a caravel? Only if the prince orders them.']),
    ]),
    'chartmaker': NPC('Chartmaker', 'c10_chartmaker', [
        T(['A compass, and the newest maps. Sailors used to hug the coast. With these, a ship can cross the open ocean.',
           'Carry them carefully to the jetty.'],
          ['henry_met', '!got_compass', '!hold_compass'], True,
          {'mod': 'carry:compass', 'note': 'Europeans used and improved the compass, and maps and other navigation devices got better too. Ships could navigate in mid-ocean, no longer dependent on coastal waters.'}),
        T(['You have the compass and maps already. Off to the jetty.'], ['henry_met', '!got_compass', 'hold_compass']),
        T(['Every voyage brings back a better map.'], ['got_compass']),
        T(['Some sailors still fear they will fall off the edge of the world. My maps say otherwise.']),
    ]),
    'gunsmith': NPC('Gunsmith', 'c10_gunsmith', [
        T(['Explosives were another invention borrowed from the Chinese. We turned them into gunnery.',
           'Our guns are not very accurate. But they are awesome to see and hear. Take these two to the jetty.'],
          ['henry_met', '!got_guns', '!hold_guns'], True,
          {'mod': 'carry:guns', 'note': 'European knowledge of explosives, borrowed from the Chinese, was adapted into gunnery. The first guns were not very accurate but were awesome by the standards of the time.'}),
        T(['You have the guns already. To the jetty, friend.'], ['henry_met', '!got_guns', 'hold_guns']),
        T(['With guns on her decks, no ship in these waters can match her.'], ['got_guns']),
        T(['Better metalwork means better guns. The prince knows it.']),
    ]),
    'quartermaster': NPC('Quartermaster', 'c10_quartermaster', [
        T(['Bring the fittings here to the jetty and I will stow them. Hull, sails, compass and guns.'], ['henry_met', '!outfit_done'], True),
        T(['Everything is aboard. Now she needs a crew.'], ['outfit_done', '!crew_done']),
        T(['A fine ship. Fine as any that ever left this harbor.']),
    ]),
    'boatswain': NPC('Boatswain', 'c10_boatswain', [
        T(['You need three hands for the crew? Ask around the quay.',
           'But mind this. Some expeditions take only bachelors. Married men miss their families too much.'],
          ['henry_met', '!crew_start'], True, {'set': ['crew_start'], 'note': 'Voyages lasted many months or years, and diseases such as scurvy were rampant. One expedition accepted only bachelors for its crew, because married men would miss their families too much.'}),
        T(['Three bachelors signed on. Good. Tell the prince we are ready.'], ['crew>=3', '!crew_done'], True, {'set': ['crew_done']}),
        T(['Still short. Try the sailors around the quay.'], ['crew_start', 'crew<3']),
        T(['Crew is ready. Now we wait for the prince.'], ['crew_done']),
        T(['Talk to the prince first.']),
    ]),
    'b1': NPC('Young Sailor', 'c10_sailor1', [
        T(['A berth on the prince\'s caravel? No wife, no children. Sign me up!'], ['crew_start', '!hired_b1'], True, {'set': ['hired_b1'], 'add': {'crew': 1}}),
        T(['See you aboard.'], ['hired_b1']),
        T(['I want to see what lies past the last cape anyone has seen.']),
    ]),
    'b2': NPC('Deckhand', 'c10_sailor2', [
        T(['Months at sea, maybe years? Fine by me. Nobody waits for me at home.'], ['crew_start', '!hired_b2'], True, {'set': ['hired_b2'], 'add': {'crew': 1}}),
        T(['I will be the first one up the mast.'], ['hired_b2']),
        T(['Work is work. Ships pay better than fields.']),
    ]),
    'm1': NPC('Married Sailor', 'c10_sailor3', [
        T(['Sail for a year or more? I have a wife and three little ones.',
           'No. I would miss them too much. That is exactly why the captains want bachelors.'], ['crew_start', '!asked_m1'], True, {'set': ['asked_m1']}),
        T(['My family needs me here.']),
    ]),
    'm2': NPC('Fisherman', 'c10_sailor4', [
        T(['I just married last spring. I would think of nothing but home the whole voyage.',
           'Better you ask someone with no one waiting.'], ['crew_start', '!asked_m2'], True, {'set': ['asked_m2']}),
        T(['Good luck out there.']),
    ]),
    'b3': NPC('Nervous Bachelor', 'c10_sailor5', [
        T(['Me? Sail out where you cannot see land? We will fall right off the edge of the world!',
           'Unless... you seem to know about these new ships. Answer me this, and I might believe you.'],
          ['crew_start', '!hired_b3'], True,
          quiz=Q('vocab', ['You really do know your business. All right. I am in.'], {'set': ['hired_b3'], 'add': {'crew': 1}}, 'Hmm. I will stay on dry land for now. Ask me again.')),
        T(['No edge of the world. You promised.'], ['hired_b3']),
        T(['Some say the ocean ends in a waterfall at the world\'s edge.']),
    ]),
    'galley': NPC('Venetian Galley Captain', 'c10_venetian', [
        T(['My galley rows from Venice. The spices come to the Middle East in Arab ships, then overland, then onto our vessels.',
           'Genoa and Venice have the Mediterranean trade. Why sail around all of Africa?'],
          ['!galley_met'], True, {'set': ['galley_met'], 'note': SPICE_ROUTE}),
        T(['If your caravels reach the Indies by sea, every middleman on my route is ruined. Including me.']),
    ]),
    'veteran': NPC('Old Sailor', 'c10_veteran', [
        T(['Since 1434 we push farther down the coast every year. Each crew goes past the last one\'s marker.',
           'We came back with slaves, and spices like pepper. And with stories of gold hoards we never could find.'],
          ['!veteran_met'], True, {'set': ['veteran_met'], 'note': 'Beginning in 1434 the Portuguese pressed down the African coast, each expedition going a little farther. They brought back slaves, spices such as pepper, and stories of gold hoards they had not found.'}),
        T(['Henry also sent ships out to islands, like the Azores.']),
    ]),
    'weary': NPC('Tired Sailor', 'c10_sailor6', [
        T(['Scurvy on the last voyage. Half of us could hardly stand.',
           'One man said he was tired of being always tired. That he would rather die once than many times.'],
          ['!weary_met'], True, {'set': ['weary_met'], 'note': 'Life at sea was hard. A sailor on one voyage complained that he was "tired of being always tired" and would rather die once than many times.'}),
        T(['Bring lemons if you have them. No? Never mind.']),
    ]),
    'gama': NPC('Vasco da Gama', 'c10_gama', [
        T(['Vasco da Gama. After Columbus sailed for Spain in 1492, Portugal pushed harder than ever. My four ships reached India in 1498.',
           'We thought the Hindu temples were churches. The Muslim merchants who ran that trade were hostile. Our iron pots did not sell.',
           'Some gold saved us. We came home with a small load of spices.'],
          ['!gama_met'], True, {'set': ['gama_met'], 'note': 'Da Gama\'s fleet brought crude goods like iron pots and faced hostile Muslim merchants. Later trips used ships\' guns to intimidate and killed or tortured many Indian merchants.'}),
        T(['Every year now a Portuguese fleet sails for the Indian Ocean. One was blown off course and reached Brazil.']),
    ], showIf=['voyage_won']),
}


# ==========================================================================
# 2. Hispaniola, the 1490s to 1500s
# ==========================================================================

def hispaniola():
    m = Map(40, 30, '.')
    m.rect(0, 0, 40, 2, 'M'); m.rect(0, 0, 1, 23, 'Q'); m.rect(39, 0, 1, 23, 'Q')
    m.rect(0, 21, 40, 3, ':')
    m.rect(0, 24, 40, 6, '~')
    m.rect(18, 22, 4, 7, 'v'); m.put(19, 28, 'xx')      # the dock: back across the ocean
    m.put(0, 21, ':'); m.put(39, 21, ':')
    # paths
    m.rect(19, 3, 2, 19, ','); m.rect(3, 13, 36, 2, ',')
    m.put(38, 13, 'qq'); m.put(38, 14, 'qq')             # placeholder, fixed below
    m.rect(38, 13, 2, 2, ','); m.put(39, 13, 'q'); m.put(39, 14, 'q')
    # the Spanish town
    m.deco('c10_casa', 10, 10, half=2, up=2); m.deco('c10_casa', 27, 10, half=2, up=2)
    m.deco('c10_casa2', 15, 6, half=2, up=2); m.deco('c10_storehouse', 25, 5, half=3, up=2)
    m.deco('c10_standard', 22, 19, solid=True)
    # island village to the west
    m.deco('c10_hut', 4, 18, half=1, up=1); m.deco('c10_hut', 9, 19, half=1, up=1); m.deco('c10_hut', 5, 9, half=1, up=1)
    # pasture to the east, grazed bare
    m.rect(29, 16, 9, 1, 'W'); m.rect(29, 16, 1, 5, 'W'); m.rect(37, 16, 1, 5, 'W'); m.rect(29, 20, 9, 1, 'W')
    m.rect(30, 17, 7, 3, 'd'); m.put(33, 20, '.')
    for x, y in ((31, 3), (35, 5), (2, 4), (13, 3), (36, 9), (2, 15)): m.put(x, y, 'Q')
    m.deco('c10_crates', 16, 21, half=1); m.deco('c10_crates', 23, 22, half=1)
    m.who('columbus', 21, 18); m.who('dockmaster', 17, 22); m.who('islander', 7, 17)
    m.who('shepherd', 33, 15); m.who('cook', 13, 11); m.who('pizarro', 36, 12); m.who('fisher', 11, 21)
    m.who('priest', 24, 9)
    m.put(2, 2, '*'); m.put(37, 2, '*')
    return m


HISP_PEOPLE = {
    'columbus': NPC('Christopher Columbus', 'c10_columbus', [
        T(['Christopher Columbus, a captain from Genoa, sailing for the King and Queen of Spain. In 1492 I sailed west to reach India.',
           'The earth is round, so west must lead to the Indies. Thirty-three days, and here I am. The first island I named San Salvador. Its people call it Guanahani.',
           'And Espanola is a wonder! Mountains, plains, rivers that carry gold. I took possession of it all for their Highnesses, with the royal standard unfurled.'],
          ['!col_met'], True, {'set': ['col_met'], 'note': 'In 1492 Columbus, sailing for Spain, looked for a westward route to India. He reached the Americas instead and named their people "Indians." He believed until his death that he had reached India.'}),
        T(['You doubt me? Test me on the dates of this new age, then.'], ['col_met', '!col_quiz'], True,
          quiz=Q('timeline', ['Well answered. Take this glowing stone. I found it on the beach.'], {'set': ['col_quiz'], 'shards': 1}, 'Not quite. Come back when you have your dates in order.')),
        T(['I call the people here Indians, because this is the Indies. Whatever the mapmakers say later.']),
    ]),
    'dockmaster': NPC('Dockmaster', 'c10_dockmaster', [
        T(['Two ships at my dock and cargo everywhere. One sails home to Spain, one stays to work these islands.',
           'Plants and animals are crossing the ocean both ways now. Help me send each crate the right way.'],
          ['col_met', '!exchange_played'], True, {'mod': 'game:exchange'}),
        T(['Every crate on the right ship. And look what washed up in the corn sacks. Keep it.'],
          ['exchange_played', '!exchange_won'], True,
          {'set': ['exchange_won'], 'shards': 1, 'note': 'The Columbian Exchange: American corn and sweet potatoes spread to China, the Mediterranean and Africa. Horses, cattle, sheep, Old World grains, African yams and apple trees came to the Americas.'}),
        T(['Busy, busy. The admiral wants a word with newcomers first. He is by the royal standard.'], ['!col_met']),
        T(['Corn goes out, horses come in. That is the Columbian Exchange, if you like a fancy name.']),
    ]),
    'islander': NPC('Islander', 'c10_islandman', [
        T(['Since the ships came, a sickness moves from village to village. Smallpox. Measles.',
           'Our people never met these diseases before. Our bodies have no defense against them.',
           'More than half of the people may die. Some say far more. Whole islands are left empty.'],
          ['!sick_met'], True, {'set': ['sick_met'], 'note': 'Native Americans had no natural immunity to Afro-Eurasian diseases like smallpox and measles. More than half the native population died, by some estimates 80 percent. Whole island populations in the West Indies were wiped out.'}),
        T(['The newcomers did not mean to bring the sickness. It came all the same.']),
    ]),
    'shepherd': NPC('Spanish Shepherd', 'c10_shepherd', [
        T(['My sheep crop the grass right down to the roots. Nothing grows back.',
           'Rain washes the bare soil away. Back home nobody warned us this land was different.'],
          ['!sheep_met'], True, {'set': ['sheep_met'], 'note': 'Europeans brought their own animals and ignored local experience. Sheep, through close grazing, devastated vegetation in many parts of the Americas, and soil erosion increased.'}),
        T(['More sheep every year. Less grass.']),
    ]),
    'cook': NPC('Settler Cook', 'c10_cook', [
        T(['The local corn is strange to me, but it grows well. I cook it the way I cooked bread at home.',
           'Settlers learn to mix the American foods with the dishes they know.'],
          ['!cook_met'], True, {'set': ['cook_met'], 'note': 'European settlers learned to combine American foods like corn with their more familiar diets. About 30 percent of the foods eaten in the world today come from plants of American origin.'}),
        T(['Corn porridge. Try it. Better than ship\'s biscuit.']),
    ]),
    'fisher': NPC('Ship\'s Boy', 'c10_shipboy', [
        T(['The sailors say Spain won the pope\'s approval to rule most of these new lands.',
           'Portugal got Brazil later, by a treaty. Everyone wants a piece.'],
          ['!boy_met'], True, {'set': ['boy_met'], 'note': 'Spain won papal approval for Spanish dominion over most of what is now Latin America. A later treaty gave Brazil to Portugal.'}),
        T(['One day I will sail my own ship.']),
    ]),
    'priest': NPC('Missionary', 'c10_priest', [
        T(['I came to turn the island people to our faith. The admiral writes the same, along with his promises of gold.',
           'The missionary spirit followed the explorers everywhere they went.'],
          ['!priest_met'], True, {'set': ['priest_met'], 'note': 'A missionary spirit quickly followed the early explorers, leading to more voyages and settlements in Asia and the Americas. Catholic powers led the way.'}),
        T(['The admiral\'s letter promised their Highnesses gold, spices and cotton.']),
    ]),
    'pizarro': NPC('Francisco Pizarro', 'c10_pizarro', [
        T(['Francisco Pizarro. I came over in 1502 and settled here on Hispaniola. Not much gold left for latecomers.',
           'Balboa started the first colony on the mainland, in Panama. I may join him. They say there is wealth in Peru.',
           'Go and see for yourself. The road south leads down to the Andes.'],
          ['!piz_met'], True, {'set': ['piz_met'], 'note': 'Francisco Pizarro came to the Americas in 1502 and settled on Hispaniola. He later joined Balboa\'s colony in Panama, then led the conquest of the Inca Empire in Peru.'}),
        T(['What drove men like me across the ocean? Answer that and I will give you something for your trouble.'], ['piz_met', '!piz_quiz'], True,
          quiz=Q('cause', ['Sharp. Here, take this. It is no use to me.'], {'set': ['piz_quiz'], 'shards': 1}, 'Think it over and ask me again.')),
        T(['Gold. That is why we came. Gold and glory.']),
    ]),
}


# ==========================================================================
# 3. Potosi, Bolivia, about 1600
# ==========================================================================

def potosi():
    m = Map(40, 28, 'd')
    m.rect(0, 0, 40, 7, 'M')
    m.rect(19, 6, 3, 1, ','); m.put(20, 5, 'e')
    m.rect(19, 7, 3, 14, ','); m.rect(0, 20, 40, 2, ',')
    m.put(0, 20, 'x'); m.put(0, 21, 'x'); m.put(39, 20, 'p'); m.put(39, 21, 'p')
    m.rect(0, 7, 1, 13, 'K'); m.rect(39, 7, 1, 13, 'K'); m.rect(0, 22, 1, 6, 'K'); m.rect(39, 22, 1, 6, 'K'); m.rect(0, 27, 40, 1, 'K')
    m.deco('c10_minegate', 20, 5, solid=False)
    m.deco('c10_adobe', 6, 12, half=2, up=1); m.deco('c10_adobe', 13, 13, half=2, up=1)
    m.deco('c10_adobe', 29, 12, half=2, up=1); m.deco('c10_adobe2', 35, 12, half=2, up=1)
    m.deco('c10_assay', 27, 18, half=3, up=2)
    m.deco('c10_adobe2', 8, 25, half=2, up=1); m.deco('c10_adobe', 31, 25, half=2, up=1)
    m.deco('c10_orepile', 16, 9, half=1); m.deco('c10_cart', 24, 9)
    for x, y in ((3, 9), (36, 9), (17, 24), (23, 25)): m.put(x, y, 'K')
    m.who('overseer', 22, 8); m.who('draftee', 17, 11); m.who('draftee2', 23, 12); m.who('assayer', 25, 19)
    m.who('worried', 9, 15); m.who('soldier', 32, 16); m.who('muleteer', 36, 19); m.who('curaca', 14, 17)
    m.put(2, 8, '*'); m.put(37, 25, '*')
    return m


POTOSI_PEOPLE = {
    'overseer': NPC('Mine Overseer', 'c10_overseer', [
        T(['This is the silver mountain of Potosi. Inside runs an enormous vein of ore.',
           'We need every pair of hands. Take a torch and bring me 5 loads of ore. Mind your light. Relight it at the wall torches.'],
          ['!mine_start'], True, {'set': ['mine_start'], 'note': 'In the mid-sixteenth century the Spanish found an enormous vein of silver ore at Potosi, in Bolivia. Native American miners worked inside the mountain by torchlight.'}),
        T(['5 loads, I said. The mine is up the path, into the mountain.'], ['mine_start', 'ore<5']),
        T(['Good loads. Take them to the assay house. The crown wants its share.'], ['ore>=5', '!fifth_paid']),
        T(['The mountain never stops giving. For now.']),
    ]),
    'draftee': NPC('Mita Worker', 'c10_miner1', [
        T(['My village had to send men. This is the mita, the old Inca way of drafting workers for short stints.',
           'The Spanish brought it back for the mines. So here I am, far from home.'],
          ['!mita_met'], True, {'set': ['mita_met'], 'note': 'Desperate for labor, the Spanish revived the mita, the Inca system of drafting workers for short stints. By 1600 there were 150,000 miners at Potosi, more than a third of them drafted through the mita.'}),
        T(['When my stint ends I go home. If I am still strong enough to walk.']),
    ]),
    'draftee2': NPC('Miner', 'c10_miner2', [
        T(['A hundred and fifty thousand of us work this mountain. More than a third came through the mita, like me.',
           'Dark, deep and dangerous. Keep your torch burning down there.'],
          ['!miner2_met'], True, {'set': ['miner2_met']}),
        T(['The ore is in the dead ends, mostly. Where nobody likes to go.']),
    ]),
    'curaca': NPC('Village Elder', 'c10_curaca', [
        T(['The Inca once called on our villages for labor too. Now the Spanish use the same old system for their silver.'],
          ['!curaca_met'], True, {'set': ['curaca_met']}),
        T(['Every year the mountain asks for more of our young men.']),
    ]),
    'assayer': NPC('Royal Assayer', 'c10_assayer', [
        T(['The assay house. Bring ore and I will refine and weigh it.'], ['ore<5']),
        T(['Five loads. I melt them down into bars, and the crown keeps a fifth. One bar for the King of Spain, four for you.',
           'That fifth is the crown\'s chief gain from all its American colonies.',
           'Here is your share. Oh, and this was mixed in with the ore. Strange stuff.'],
          ['ore>=5', '!fifth_paid'], True,
          {'set': ['fifth_paid'], 'add': {'silver': 4}, 'shards': 1, 'note': 'The Spanish crown kept a fifth of the silver its colonies produced. This was its chief gain from the American colonies, and it paid for massive armies and grand new public buildings.'}),
        T(['Silver is the world\'s money now. Most of it passes through Spain to merchants elsewhere, to buy Asian goods.']),
    ]),
    'worried': NPC('Worried Mother', 'c10_mother', [
        T(['My son went into the mountain a month ago. The work is so hard. The air down there makes men sick.',
           'People back in Spain wear our silver and never think of the mines.'],
          ['!worried_met'], True, {'set': ['worried_met'], 'note': 'A very few Europeans, but surely many ordinary Latin Americans, worried about the harsh working conditions in the silver mines.'}),
        T(['Bring my son back up into the light, if you see him.']),
    ]),
    'soldier': NPC('Spanish Soldier', 'c10_soldier', [
        T(['This silver pays for the King\'s armies. Massive armies. And grand new buildings back in Spain.'],
          ['!soldier_met'], True, {'set': ['soldier_met']}),
        T(['They say Spain will not keep the lead forever. No good banks, they say.']),
    ]),
    'muleteer': NPC('Silver Carrier', 'c10_muleteer', [
        T(['My mules carry the bars down to the coast. Most go to Spain, and from there to merchants all over Europe.',
           'But plenty goes across the Pacific to the Philippines, to buy Chinese goods. Silk, porcelain.',
           'Once you have your bars, the east road takes you all the way to China.'],
          ['!mule_met'], True, {'set': ['mule_met'], 'note': 'The Spanish sent considerable silver to the Philippines, where it was traded for Chinese products sent to elites in the Americas and Europe. China and India were the largest recipients of New World silver.'}),
        T(['Silver greases every wheel of trade now.']),
    ]),
}


# ==========================================================================
# 4. Inside the silver mountain
# ==========================================================================

def mine():
    m = Map(36, 26, 'M')
    def dig(x, y, w, h): m.rect(x, y, w, h, ',')
    dig(17, 3, 3, 23)            # main shaft
    dig(3, 4, 30, 2)             # upper gallery
    dig(3, 12, 30, 2)            # middle gallery
    dig(6, 19, 25, 2)            # lower gallery
    dig(3, 4, 2, 10); dig(31, 4, 2, 10)
    dig(10, 12, 2, 9); dig(25, 12, 2, 9)
    dig(7, 7, 2, 5); dig(27, 6, 2, 6); dig(13, 14, 2, 4); dig(21, 14, 3, 4)
    m.put(17, 25, 'x'); m.put(18, 25, 'x'); m.put(19, 25, 'x')
    m.put(16, 25, ','); m.put(20, 25, ',')
    # props: timbering, ladders, carts
    m.deco('c10_beam', 18, 10, solid=False); m.deco('c10_beam', 18, 17, solid=False); m.deco('c10_beam', 18, 23, solid=False)
    m.deco('c10_cart', 22, 5); m.deco('c10_cart', 7, 20)
    # ore
    for x, y in ((3, 5), (32, 4), (7, 8), (27, 7), (13, 16)): m.put(x, y, '+')
    m.put(23, 16, '*')
    m.who('miner3', 29, 13); m.who('miner4', 6, 5)
    return m


MINE_PEOPLE = {
    'miner3': NPC('Miner', 'c10_miner3', [
        T(['Keep that torch burning. If it goes out down here, you will be crawling back to the entrance in the dark.'], ['!miner3_met'], True, {'set': ['miner3_met']}),
        T(['There is a torch on the wall at every bend. Use them.']),
    ]),
    'miner4': NPC('Old Miner', 'c10_miner4', [
        T(['Twenty years in this mountain. The vein goes on and on.'], ['!miner4_met'], True, {'set': ['miner4_met']}),
        T(['Up top they count the silver. Down here we count the days.']),
    ]),
}


# ==========================================================================
# 5. Macao, 1600s
# ==========================================================================

def macao():
    m = Map(42, 30, '_')
    m.rect(0, 0, 42, 4, '.')
    m.rect(0, 0, 42, 1, 'T'); m.rect(0, 0, 1, 21, 'T'); m.rect(41, 0, 1, 21, 'T')
    for x in (8, 15, 27, 36): m.put(x, 1, 'C')
    m.deco('c10_leasehouse', 7, 6, half=4, up=3)
    m.deco('c10_customs', 21, 6, half=4, up=3)
    m.deco('c10_shop', 33, 6, half=3, up=2)
    m.rect(0, 21, 42, 9, '~'); m.rect(1, 21, 40, 1, 'E')
    m.rect(5, 21, 3, 7, 'v'); m.put(6, 27, 'xx')          # back to Portugal
    m.rect(34, 21, 3, 7, 'v'); m.put(35, 27, 'qq')        # the silver route from the Americas
    m.deco('c10_junk', 15, 26, half=3, up=2); m.deco('c10_dutchship', 26, 27, half=4, up=3)
    for x, y in ((12, 10), (30, 12)): m.put(x, y, 'N')
    m.deco('c10_porcelain', 38, 10); m.deco('c10_crates', 4, 16, half=1); m.deco('c10_lantern', 17, 13); m.deco('c10_lantern', 25, 13)
    m.who('lease', 7, 8); m.who('official', 21, 9); m.who('peasant', 13, 15); m.who('merchant', 33, 8)
    m.who('jesuit', 27, 15); m.who('dutch', 31, 19); m.who('spaniard', 36, 18); m.who('navy', 9, 19)
    m.put(21, 13, 'G')
    m.put(2, 2, '*'); m.put(39, 16, '*')
    return m


MACAO_PEOPLE = {
    'lease': NPC('Portuguese Captain', 'c10_captain', [
        T(['Welcome to Macao. Portugal holds this port on a lease from the Chinese.',
           'The Ming government is too strong to let any European seize a harbor outright. So we rent one.'],
          ['!lease_met'], True, {'set': ['lease_met'], 'note': 'Even in China, where strong governments limited Europeans, the Portuguese won effective control over the island port of Macao, held on a lease.'}),
        T(['Most of the little trade the Chinese allow comes through here.']),
    ]),
    'official': NPC('Ming Official', 'c10_official', [
        T(['The Emperor has no need to trade on anyone else\'s terms. We regulate the foreigners closely, and our coastal navy keeps them in check.',
           'Our taxes are paid in silver now, a few times a year. Fewer collections, each one worth more. We call it "one whip of the lash."'],
          ['!official_met'], True, {'set': ['official_met'], 'note': 'The Ming dynasty required periodic tax payments in silver, which cut the number of collections. The reform was called "one whip of the lash." Most limited European trade was channeled through Macao.'}),
        T(['We copied a few of their firearms. That is enough.']),
    ]),
    'peasant': NPC('Farmer', 'c10_peasant', [
        T(['Tax day comes, and they want silver. Not rice, not cloth. Silver.',
           'The rich get richer with all this silver around. People like me struggle to find enough to pay.'],
          ['!peasant_met'], True, {'set': ['peasant_met'], 'note': 'Many Chinese observers thought silver was widening the gap between rich and poor. The poor had to struggle to find the silver they needed for their taxes.'}),
        T(['Merchants want silver even for a bowl of food now.']),
    ]),
    'merchant': NPC('Porcelain Merchant', 'c10_merchant', [
        T(['Fine porcelain! The Europeans love it so much they call it "china." But we do not need their goods. Only their silver.'], ['!fifth_paid']),
        T(['Silver bars from Potosi! That is the only thing Europeans have that we want.',
           'Now, orders. My contacts in Indonesia send me the designs the buyers want, and the kilns back home make them to order.',
           'Help me load the right cargo. Catch only what fits the order at the top.'],
          ['fifth_paid', '!silver_sold'], True, {'set': ['silver_sold'], 'mod': 'game:porcelain', 'note': 'By the seventeenth century Chinese businessmen took orders for porcelain designs through contacts in Indonesia and used them to guide production at home. Europeans called fine porcelain "china."'}),
        T(['Another try? The orders will not fill themselves.'], ['silver_sold', '!porcelain_played'], True, {'mod': 'game:porcelain'}),
        T(['Every order right! The buyers will be pleased. Take this for your trouble. It glows like a kiln.'],
          ['porcelain_played', '!porcelain_won'], True, {'set': ['porcelain_won'], 'shards': 1}),
        T(['China earns big profits from the Europeans. Their silver flows in, our porcelain and silk flow out.']),
    ]),
    'jesuit': NPC('Jesuit Priest', 'c10_jesuit', [
        T(['I write letters home about China. The Chinese care little for armies. As I wrote, "the military ... are considered mean among them."',
           'My friends in Europe laugh at that. But this empire grows rich while they laugh.'],
          ['!jesuit_met'], True, {'set': ['jesuit_met'], 'note': 'European visitors scorned China\'s disdain for military advances and its respect for tradition. They missed how dynamic the Chinese economy remained.'}),
        T(['The Chinese learned from us only what they wanted. A little gunmaking. No more.']),
    ]),
    'dutch': NPC('Dutch Company Agent', 'c10_dutch', [
        T(['The Dutch East India Company. A joint-stock company, with a government monopoly on trade in our region.',
           'We can raise armies and coin our own money. For a time the company ran the island of Taiwan.',
           'In Japan, only we Dutch and the Chinese may trade, at the port of Nagasaki.'],
          ['!dutch_met'], True, {'set': ['dutch_met'], 'note': 'Joint-stock companies like the Dutch East India Company had trade monopolies and could raise armies and coin money. A Dutch company ran Taiwan for a time, and Dutch traders had special access to Nagasaki.'}),
        T(['Shareholders want profits. Prove you understand the trade and I will share a little of mine.'], ['dutch_met', '!dutch_quiz'], True,
          quiz=Q('region', ['Ha! You could work for the Company. Here.'], {'set': ['dutch_quiz'], 'shards': 1}, 'No, no. Study the map and come back.')),
        T(['Portugal had these waters first. We pushed them out of the Indonesian islands.']),
    ]),
    'spaniard': NPC('Spanish Sailor', 'c10_spaniard', [
        T(['Silver from Potosi, shipped to the Philippines, and traded for Chinese silk and porcelain. That is my whole life.',
           'We claimed the Philippines after Magellan\'s voyage around the world.'],
          ['!spaniard_met'], True, {'set': ['spaniard_met'], 'note': 'Magellan\'s Spanish expedition set out westward in 1519 and reached the Indonesian islands in 1521, the first voyage around the world. On that basis Spain claimed the Philippines.'}),
        T(['The silver comes in, the silk goes out. Round and round.']),
    ]),
    'navy': NPC('Coastal Navy Captain', 'c10_navy', [
        T(['My war junks patrol this coast. The foreigners trade where we allow and nowhere else.'], ['!navy_met'], True, {'set': ['navy_met']}),
        T(['China gave up its great sea expeditions long ago. We guard our own coast.']),
    ]),
}


# ==========================================================================
# Areas
# ==========================================================================

def area(m, people, **a):
    c10 = dict(a.pop('c10', {}))
    c10['decor'] = m.decor
    c10['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c10['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c10'] = c10
    return a


ORE = {'sprite': 'c10_ore', 'if': ['mine_start'], 'name': 'Silver ore', 'text': 'A heavy load of silver ore.', 'do': {'add': {'ore': 1}}}

AREAS = {
    'harbor': area(harbor(), HARBOR_PEOPLE,
        name='A Portuguese harbor, 1430s', sub='The Atlantic coast of Portugal', birds={'sprite': 'gull', 'n': 3},
        scrolls=[
            'Viking adventurers crossed the Atlantic in the tenth century and reached North America, which they called Vinland. They soon lost interest.',
            'The Crusades showed Europeans the Islamic world\'s richer economy. The Mongol Empire sped up exchanges across Asia and spurred European interest too.',
            'Before 1450 Europeans feared the rising Ottoman Empire, and they lacked the gold to pay for Asian imports.'],
        exits={
            'x': {'to': 'hispaniola', 'at': 'x', 'step': [0, -1], 'if': ['voyage_won'], 'locked': 'Prince Henry needs your help before you sail anywhere.',
                  'travel': 'West across the open Atlantic...\n\nThe rift carries you sixty years ahead. Hispaniola, the 1490s.'},
            'p': {'to': 'macao', 'at': 'x', 'step': [0, -1], 'if': ['voyage_won'], 'locked': 'Prince Henry needs your help before you sail anywhere.',
                  'travel': 'Around Africa and across the Indian Ocean...\n\nThe rift drops you on the coast of China. Macao, the 1600s.'}},
        c10={'stations': [{'at': [22, 20], 'name': 'the jetty'}],
             'gulls': True}),
    'hispaniola': area(hispaniola(), HISP_PEOPLE,
        name='Hispaniola, 1490s', sub='Spain\'s first colony in the West Indies', ambient='leaves', birds={'sprite': 'gull', 'n': 2},
        scrolls=[
            'The Spanish settled several West Indian islands soon after Columbus\'s first voyage, starting with Hispaniola, then Cuba, Jamaica and Puerto Rico.',
            'Only in 1509 did the Spanish begin settling the mainland, in search of gold. Vasco de Balboa set up the first colony, in what is now Panama.'],
        exits={
            'x': {'to': 'harbor', 'at': 'x', 'step': [0, -1], 'travel': 'Back across the Atlantic...\n\nPortugal, the 1430s.'},
            'q': {'to': 'potosi', 'at': 'x', 'if': ['piz_met'], 'locked': 'The road south is long. Someone on this island knows where it leads.',
                  'travel': 'South past Balboa\'s Panama and down the Andes...\n\nPotosi, Bolivia. About 1600.'}},
        c10={'sheep': {'n': 4, 'roam': [30, 17, 36, 19]},
             'corn': [[3, 3, 5, 3], [12, 3, 5, 2], [31, 6, 6, 3]]}),
    'potosi': area(potosi(), POTOSI_PEOPLE,
        name='Potosi, about 1600', sub='The silver mountain of Bolivia', ambient='dust', tint=[0x3a2a40, 0.08],
        scrolls=[
            'Silver became the global currency of the Early Modern period. Japanese mines raised their output too, trading with Europe and China.',
            'Silver let Europeans buy Asian goods they could not otherwise have afforded, such as Indian spices and Chinese porcelain and silk.'],
        exits={
            'x': {'to': 'hispaniola', 'at': 'q', 'travel': 'North through Panama...\n\nHispaniola.'},
            'e': {'to': 'mine', 'at': 'x', 'step': [0, 1], 'if': ['mine_start'], 'locked': 'The overseer will not let anyone into the mine without a torch.'},
            'p': {'to': 'macao', 'at': 'q', 'if': ['fifth_paid'], 'locked': 'The silver road leads to China. You have no silver to carry yet.',
                  'travel': 'Down to the coast, and across the Pacific with the silver...\n\nThrough the Philippines to Macao, on the coast of China.'}},
        c10={}),
    'mine': area(mine(), MINE_PEOPLE,
        name='Inside the Silver Mountain', sub='Working by torchlight', clouds=False, tint=[0x100818, 0.1],
        scrolls=['An engraving from 1590 shows the Potosi mine as a cut-away mountain, with Native American miners working inside by torchlight.'],
        items={'+': ORE},
        exits={'x': {'to': 'potosi', 'at': 'e'}},
        c10={'dark': True, 'start': [18, 23],
             'sconces': [[18, 21], [18, 14], [18, 6], [4, 9], [32, 9], [10, 16], [25, 16], [8, 5], [27, 13], [12, 20]]}),
    'macao': area(macao(), MACAO_PEOPLE,
        name='Macao, 1600s', sub='A Portuguese lease on the coast of China', birds={'sprite': 'gull', 'n': 2},
        scrolls=[
            'China had given up large-scale sea trade of its own early in the fifteenth century. It avoided trade on someone else\'s terms.',
            'Because Chinese manufacturing was so strong, Europeans sent much of their American silver to China. The Chinese economy stayed very dynamic.'],
        exits={
            'x': {'to': 'harbor', 'at': 'p', 'step': [0, -1], 'travel': 'Back around Africa...\n\nPortugal, the 1430s.'},
            'q': {'to': 'potosi', 'at': 'p', 'step': [0, -1], 'travel': 'Back across the Pacific, up the silver road...\n\nPotosi.'}},
        c10={}),
}


QUESTS = [
    {'id': 'coast', 'title': 'Down the African Coast', 'steps': [
        {'text': 'Meet Prince Henry the Navigator', 'done': 'henry_met'},
        {'text': 'Carry 4 fittings to the caravel', 'done': 'outfit_done'},
        {'text': 'Hire 3 bachelors for the crew', 'done': 'crew_done'},
        {'text': 'Sail down the coast for Henry', 'done': 'voyage_played'},
        {'text': 'Tell Henry how far you got', 'done': 'voyage_won'}]},
    {'id': 'west', 'title': 'Espanola Is a Wonder', 'start': 'voyage_won', 'steps': [
        {'text': 'Take the west pier and meet Columbus', 'done': 'col_met'},
        {'text': 'Sort the cargo at the dock', 'done': 'exchange_won'},
        {'text': 'Ask the islanders about the sickness', 'done': 'sick_met'},
        {'text': 'Find Francisco Pizarro', 'done': 'piz_met'}]},
    {'id': 'silver', 'title': 'The Silver Mountain', 'start': 'piz_met', 'steps': [
        {'text': 'Take the road south to Potosi', 'done': 'mine_start'},
        {'text': 'Dig 5 loads of ore in the mine', 'done': 'ore>=5'},
        {'text': 'Take the ore to the assay house', 'done': 'fifth_paid'}]},
    {'id': 'east', 'title': 'Silver Goes East', 'start': 'fifth_paid', 'steps': [
        {'text': 'Carry the silver to Macao', 'done': 'silver_sold'},
        {'text': 'Fill 3 porcelain orders', 'done': 'porcelain_won'}]},
    {'id': 'rift', 'title': 'Follow the Silver', 'start': 'voyage_won', 'steps': [
        {'text': 'Collect 15 time shards', 'done': 'shards>=15'},
        {'text': 'Enter the rift in Macao', 'done': 'never'}]},
]


# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

VOCAB = [
    ('World economy', 'Global trade network after 1450, led by Western Europe'),
    ('Prince Henry', 'Portuguese prince who paid for voyages down the African coast'),
    ('Caravel', 'Portuguese ship whose sails used winds from different directions'),
    ('Cape of Good Hope', 'Southern tip of Africa, first rounded by the Portuguese in 1488'),
    ('Vasco da Gama', 'Portuguese captain whose fleet reached India in 1498'),
    ('Christopher Columbus', 'Genoese captain who sailed for Spain and reached the Americas'),
    ('Ferdinand Magellan', 'Captain whose voyage began the first trip around the world'),
    ('Columbian Exchange', 'Exchange of foods, animals and diseases across the Atlantic'),
    ('Smallpox', 'Afro-Eurasian disease that killed millions of Native Americans'),
    ('Potosi', 'Bolivian city with an enormous vein of silver ore'),
    ('Mita', 'Inca system of drafting workers, revived by the Spanish for mines'),
    ('Royal fifth', 'Share of colonial silver that the Spanish crown kept'),
    ('One whip of the lash', 'Ming reform that made taxes payable in silver, fewer times a year'),
    ('Macao', 'Chinese port that Portugal held on a lease'),
    ('Joint-stock company', 'Trading company with a monopoly that could raise armies'),
    ('Dutch East India Co.', 'Dutch trading company that ran Taiwan for a time'),
    ('Mercantilism', 'Idea that a nation should export more than it imports'),
    ('Core nations', 'Nations that gained most from the world economy, like Britain'),
    ('Lepanto', 'Naval battle in 1571 where a Spanish-led fleet beat the Ottomans'),
    ('Hispaniola', 'First West Indian island the Spanish colonized'),
    ('Vasco de Balboa', 'Founded the first Spanish colony on the mainland, in Panama'),
    ('Francisco Pizarro', 'Settler of Hispaniola who later conquered the Inca Empire'),
    ('Seven Years\' War', 'War of 1756 to 1763 between Britain and France'),
    ('Boers', 'Dutch farmers who settled inland from the Cape Colony'),
]

TIMELINE = [
    ('Portuguese push down Africa', 1434),
    ('Portuguese round the Cape', 1488),
    ('Columbus reaches the Americas', 1492),
    ('Da Gama reaches India', 1498),
    ('Pizarro settles Hispaniola', 1502),
    ('Spanish settle the mainland', 1509),
    ('Magellan sets sail westward', 1519),
    ('Battle of Lepanto', 1571),
    ('British defeat the Spanish Armada', 1588),
    ('Dutch found the Cape Colony', 1652),
    ('Seven Years\' War begins', 1756),
    ('Treaty of Paris', 1763),
]

REGIONS = [
    ('Prince Henry the Navigator', 'Europe'), ('Caravel', 'Europe'), ('Battle of Lepanto', 'Europe'),
    ('Spanish Armada defeated', 'Europe'),
    ('Potosi silver mine', 'The Americas'), ('Mita labor draft', 'The Americas'), ('Hispaniola', 'The Americas'),
    ('Quebec', 'The Americas'), ('San Salvador', 'The Americas'),
    ('One whip of the lash', 'Asia'), ('Macao', 'Asia'), ('Nagasaki', 'Asia'), ('Taiwan', 'Asia'), ('Calcutta', 'Asia'),
    ('Cape of Good Hope', 'Africa'), ('Cape Colony', 'Africa'), ('Boers', 'Africa'),
]

CAUSE = [
    ('Small oar ships could not cross oceans', 'Europeans built deep-draft, round-hulled sailing ships'),
    ('Caravels mixed new combinations of sails', 'Ships could use winds from different directions'),
    ('Weary sailors refused to go on in 1488', 'The first expedition round the Cape turned back'),
    ('Columbus reached America for Spain in 1492', 'Portugal redoubled its efforts to reach India'),
    ('Native Americans had no immunity to smallpox', 'More than half the native population died'),
    ('Sheep grazed close to the ground', 'Soil erosion increased in the Americas'),
    ('Disease left too few local workers', 'Europeans turned to the African slave trade'),
    ('The Spanish needed labor for Potosi', 'They revived the Inca mita labor draft'),
    ('The crown kept a fifth of colonial silver', 'Spain could pay for massive armies'),
    ('The Ming required taxes in silver', 'Fewer tax collections, called one whip of the lash'),
    ('American corn spread to China', 'China\'s population began to grow'),
    ('The Chinese government kept strong control', 'Most European trade went through Macao'),
    ('Magellan\'s voyage crossed the Pacific', 'Spain claimed the Philippines'),
    ('Spain lacked a good banking system', 'Spain could not keep up a full commercial surge'),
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
            'anim': 'ch10/quay',
            'bg': 'harbor',
            'time': 'dawn',
            'title': '1450 - 1750',
            'sub': 'The world economy',
            'props': [{'kind': 'ship', 'x': 120, 'id': 'ship', 'y': 165}],
            'lines': [
                {
                    'text': 'For centuries, Europe bought Asian spices through Arab ships and Italian middlemen. Then small Portugal looked at the Atlantic.',
                },
                {
                    'text': 'New ships, new sails, a compass and guns. Each year they sail a little farther down the coast of Africa.',
                },
            ],
        },
        {
            'anim': 'ch10/potosi',
            'bg': 'andes',
            'time': 'dusk',
            'title': 'About 1600',
            'sub': 'Potosi, Bolivia',
            'cut': 'wipe',
            'actors': [
                {'sprite': 'c10_miner1', 'x': 200, 'id': 'm1'},
                {'sprite': 'c10_miner2', 'x': 240, 'id': 'm2'},
                {'sprite': 'c10_overseer', 'x': 300, 'id': 'ov', 'flip': True},
            ],
            'lines': [
                {
                    'text': 'A century later, a mountain of silver in the Andes pays for it all. Silver becomes the money of the whole world.',
                },
                {
                    'text': 'And the silver is tearing at time. The heroes arrive at the start of the story, on a Portuguese quay.',
                    'do': [{'at': 0, 'do': 'flash', 'color': 13220095}],
                },
            ],
        },
    ],
    'outro': [
        {
            'anim': 'ch10/galleons',
            'bg': 'ocean',
            'time': 'dusk',
            'title': 'The world shrinks',
            'sub': 'Silver goes round the globe',
            'props': [{'kind': 'ship', 'x': 240, 'id': 'ship'}],
            'lines': [
                {
                    'text': 'Silver from the Americas flows to Europe, then on to China and India. Porcelain, silk and spices flow back.',
                },
                {
                    'text': 'Western Europe now dominates the sea routes. But China, still strong, trades on its own terms.',
                },
            ],
        },
        {
            'anim': 'ch10/home',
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
            'lines': [{'text': 'The rift closes. The silver keeps moving, and the world keeps getting smaller.'}],
        },
    ],
}

CHAPTER = {
    'id': 'ch10-world-economy',
    'title': 'Chapter 10: The World Economy',
    'boss': {'name': 'The Silver Vein', 'hp': 2300, 'sprite': 'c10_vein',
             'bullets': {'rain': 'c10_coin', 'side': 'c10_bar', 'aimed': 'c10_coin', 'fan': 'c10_bar'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'The World Economy', 'start': 'harbor', 'shardsNeeded': 15, 'zoom': 1.5, 'music': 'ocean',
        'gateAt': 'the plaza in Macao', 'module': 'chapters/ch10/mod.js',
        'intro': 'Find 15 time shards to open the rift. Start with Prince Henry, just above you. Follow the gold arrow. Press J for your journal.',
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


MOD_FLAGS = {'never', 'carrying', 'outfit_done', 'voyage_played', 'exchange_played', 'porcelain_played',
             'got_hull', 'got_sails', 'got_compass', 'got_guns', 'parts'}


def check():
    errs = []
    flags_set, flags_used = set(MOD_FLAGS) | {'hold_hull', 'hold_sails', 'hold_compass', 'hold_guns'}, set()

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
        for n in a['c10']['people']:
            note_if(n.get('showIf')); note_if(n.get('hideIf'))
            x, y = n['at']
            if rows[y][x] in SOLID or rows[y][x] in defs: errs.append(f'{aid}: {n["name"]} stands in a wall at {x},{y}')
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
        1 for a in AREAS.values() for n in a['c10']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}] if d.get('shards'))
    if available < CHAPTER['world']['shardsNeeded'] + 1: errs.append(f'only {available} shards for {CHAPTER["world"]["shardsNeeded"]} needed')

    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c10']['people']} for aid, a in AREAS.items()}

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
        for n in a['c10']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c = a['c10']
        for st in c.get('stations', []):
            x, y = st['at']
            if (aid, x, y) not in seen: errs.append(f'{aid}: station {st["name"]} not walkable')
        for x, y in c.get('sconces', []):
            if (aid, x, y) not in seen: errs.append(f'{aid}: sconce not walkable at {x},{y}')
        if c.get('start') and (aid, *c['start']) not in seen: errs.append(f'{aid}: start not walkable')
        for x0, y0, x1, y1 in [c['sheep']['roam']] if c.get('sheep') else []:
            for x in range(x0, x1 + 1):
                for y in range(y0, y1 + 1):
                    if (aid, x, y) not in seen: errs.append(f'{aid}: sheep field blocked at {x},{y}')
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
    entry = {'id': CHAPTER['id'], 'title': CHAPTER['title'], 'subtitle': 'Caravels, silver and the Columbian Exchange',
             'number': 10, 'years': '1450-1750', 'color': '#c9d4de', 'file': OUT}
    old = next((c for c in idx['chapters'] if c['id'] == CHAPTER['id']), None)
    if old: old.update(entry)    # keep its place in the list
    else: idx['chapters'].append(entry)
    with open('data/chapters/index.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(idx, f, ensure_ascii=False, indent=2)
        f.write('\n')
    scrolls = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote {OUT} ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {scrolls} map shards)')


if __name__ == '__main__':
    main()
