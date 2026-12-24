"""Builds data/chapters/ch8-americas.json.

Every place, person, event, item and quiz fact follows Chapter 8, "The Americas
on the Eve of Invasion" (Stearns, World Civilizations): 8.1 Postclassic
Mesoamerica (Toltecs, the Aztec rise), 8.2 Aztec religion and economy, 8.3 Aztec
society, 8.4 the Inca, 8.5 the other Americans. The wording is our own. Line
numbers in comments point into the OCR of the chapter
(/mnt/project-files/time-rift/ch8/chapter8-text.txt).

    python tools/build_ch8_world.py

This chapter brings its own art and gameplay in src/chapters/ch8/ (world.module).
The "c8" block of each area is read only by that code:
  decor    [sprite, x, y, {if, sprite, dx}?]  big pictures (their footprint is marked X here)
  people   NPC defs placed by the mod (same fields as "npcs", plus "at", "showIf", "hideIf")
  ...      and one block per mechanic, documented in src/chapters/ch8/mod.js.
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
OUT = 'ch8-americas.json'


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
# 1. TENOCHTITLAN, about 1510 (L54-L88)
# ==========================================================================
# Two islands in a lake, canals, causeways with bridges at intervals, the Great
# Temple, the palace, two-storied noble homes, the zoo and aviary, rooftop
# gardens, and the great market of Tlatelolco on the northern island.

LANDINGS = [  # where tribute canoes load cotton mantles: water tile, the pile on the bank, who sent it
    {'at': [6, 18], 'pile': [8, 18], 'from': 'a town that surrendered. It pays less.'},
    {'at': [12, 11], 'pile': [12, 9], 'from': 'a town that fought the Aztecs. It pays more.'},
    {'at': [50, 31], 'pile': [47, 31], 'from': 'a subject city whose own ruler collects for the Aztecs.'},
]
STORE = [45, 28]       # the palace storehouse landing, in the south canal
DOCK = {'boat': [33, 35], 'land': [33, 33]}


def tenoch():
    m = Map(56, 40, '~')
    # Tlatelolco, the northern island, all market
    m.rect(5, 2, 22, 8, '_')
    for x in (8, 13, 18, 23):
        m.deco('c8_stall', x, 4, half=1)
        m.deco('c8_stall2', x, 8, half=1)
    m.deco('c8_dais', 26, 3, solid=True)
    m.who('cacao', 8, 6); m.who('feathers', 13, 6); m.who('cloth', 18, 6); m.who('pochteca', 23, 6)
    m.who('inspector', 5, 6); m.who('judge', 25, 4); m.who('chocolate', 11, 2)
    m.put(21, 2, '*'); m.put(6, 9, 'w')

    # the short causeway between the islands, with a bridge for canoes
    m.rect(16, 10, 2, 3, '_'); m.put(16, 11, 'vv')

    # the main island
    m.rect(8, 13, 40, 21, '.')
    m.rect(8, 23, 40, 1, '_')                    # the main street
    m.rect(25, 13, 14, 10, 'm')                  # the sacred precinct
    m.rect(39, 13, 9, 10, '_')                   # the palace terrace
    m.rect(21, 13, 2, 15, '~'); m.put(21, 16, 'vv'); m.put(21, 23, 'vv')   # west canal and its bridges
    m.rect(8, 28, 40, 2, '~')                    # south canal
    for x in (13, 30, 41):
        m.put(x, 28, 'vv'); m.put(x, 29, 'vv')
    m.rect(8, 30, 40, 4, '_')                    # the south quay

    # the calpulli ward: temple, school, houses with rooftop gardens
    m.deco('c8_shrine', 11, 16, half=1, up=1)
    m.deco('c8_school', 17, 16, half=1, up=1)
    for x in (10, 14, 18): m.deco('c8_house', x, 21, half=1, up=1)
    for x in (10, 18): m.deco('c8_house', x, 26, half=1, up=1)
    m.deco('c8_metate', 13, 25, solid=False)
    m.deco('c8_loom', 15, 25, solid=False)
    m.who('council', 14, 17); m.who('teacher', 17, 18); m.who('healer', 9, 18); m.who('scribe', 12, 18)
    m.who('mother', 13, 26); m.who('weaver', 16, 26); m.who('girl', 15, 27); m.who('laborer', 20, 19)
    m.put(9, 14, '*')

    # the Great Temple and the sacred precinct
    m.deco('c8_templo', 31, 19, half=4, up=5)
    m.deco('c8_brazier', 26, 20); m.deco('c8_brazier', 36, 20)
    m.put(31, 20, 'G')
    m.who('tlaloc', 28, 21); m.who('huitz', 34, 21); m.who('poet', 26, 15)
    m.put(37, 14, 'u')                           # a tear in time beside the temple

    # the palace of the Great Speaker
    m.deco('c8_palace', 43, 18, half=3, up=3)
    m.who('speaker', 43, 20); m.who('courtier', 40, 21); m.who('minister', 46, 20)

    # south of the street: the knights' hall, noble homes, the storehouse
    m.deco('c8_knighthall', 27, 26, half=2, up=1)
    m.who('jaguar', 24, 25); m.who('eagle', 30, 25)
    m.deco('c8_noblehouse', 35, 26, half=2, up=1)
    m.who('noble', 38, 26); m.who('servant', 32, 27)
    m.deco('c8_storehouse', 45, 26, half=1, up=1)
    m.who('storekeeper', 43, 27)
    m.put(40, 25, '*')

    # the south quay: the dock, the zoo and aviary, the way to the gardens
    m.rect(32, 34, 2, 1, 'v')                    # the canoe dock
    m.deco('c8_canoe_moored', 30, 34, solid=False)
    m.who('steward', 31, 31)
    m.deco('c8_aviary', 40, 32, half=2, up=1)
    m.who('zookeeper', 37, 32)
    m.put(9, 31, '*'); m.put(19, 32, 'w')
    m.rect(27, 34, 2, 6, '_'); m.put(27, 37, 'vv')   # south causeway, bridged for canoes
    m.put(27, 39, 'xx')
    m.put(27, 31, '@')
    m.rect(48, 20, 8, 2, '_'); m.put(51, 20, 'v'); m.put(51, 21, 'v')   # east causeway
    m.put(55, 20, 'p'); m.put(55, 21, 'p')

    for i, l in enumerate(LANDINGS, 1):
        m.deco('c8_mantles', l['pile'][0], l['pile'][1], solid=False, alt=[f'land{i}', 'c8_none'])
    return m


TRIBUTE_NOTE = 'More than 120,000 cotton mantles were sent to Tenochtitlan as tribute each year. Peoples who surrendered paid less than those who fought. The Aztec state redistributed the goods.'
SPEAKER_NOTE = 'The Great Speaker ruled Tenochtitlan as an emperor and was treated as a living god. Those who approached him threw dirt on their heads and could not look him in the eye.'

TENOCH_PEOPLE = {
    'steward': NPC('Tribute Steward', 'c8_steward', [
        T(['Welcome to Tenochtitlan, the foundation of Heaven. You arrived on a causeway, like everyone else. Next time, take a canoe.',
           'I keep the tribute. Each year more than 120,000 cotton mantles reach this city from the subject peoples.',
           'Three loads are waiting at landings around the island. Take my canoe, collect all three, and bring them to the palace storehouse.'],
          ['!steward_met'], True, {'set': ['steward_met', 'tribute_start']}),
        T(['Your canoe is at the dock. The landings are west of the ward, below Tlatelolco, and out on the east lake. Then the palace storehouse.'],
          ['tribute_start', '!tribute_done'], True, {'mod': 'canoe'}),
        T(['All three loads, safe in the palace storehouse! The state will hand them out again. Nobles first, of course. Commoners get far less.',
           'Here. This fell into my canoe from the sky last week. It glows. I do not like it.'], ['tribute_done', '!steward_paid'], True,
          {'set': ['steward_paid'], 'shards': 1, 'note': TRIBUTE_NOTE}),
        T(['Towns that surrendered pay less. Towns that fought pay more. Everyone pays something.']),
    ]),
    'storekeeper': NPC('Storekeeper', 'c8_steward2', [
        T(['The palace storehouse. Mantles, cacao, feathers, all of it from the far ends of the empire. Bring tribute by canoe to the landing in the canal.'], ['!tribute_done']),
        T(['Your mantles are counted and stacked. Somebody will wear those. Probably not you.']),
    ]),
    'zookeeper': NPC('Zookeeper', 'c8_keeper', [
        T(['The Great Speaker keeps a zoo and an aviary. Visitors stare at the birds for hours.',
           'Parrot feathers, plumes of tropical birds... the merchants trade them in the market up at Tlatelolco. Mine stay on the birds.']),
    ]),
    'council': NPC('Calpulli Elder', 'c8_elder', [
        T(['This ward belongs to our calpulli, our clan. When the Mexica wandered, they were divided into seven calpulli.',
           'The calpulli hands out land to the heads of households, organizes labor gangs, and sends warriors when there is war.',
           'We keep our own temple and school. A council of family heads governs us. Not every family is equal, mind you.'], ['!calpulli_met'], True,
          {'set': ['calpulli_met'], 'note': 'The calpulli were clans that became residential wards. They gave land to households, organized labor gangs and military units, and kept a temple and a school.'}),
        T(['The great families of the best calpulli became the nobility. Now they have private lands, and they hardly visit.']),
    ]),
    'teacher': NPC('Calpulli Schoolmaster', 'c8_teacher', [
        T(['Every calpulli keeps a school. Today\'s lesson: the gods of rain, fire, water, corn, the sky and the sun.',
           'There are at least 128 major gods. Each has a male and female form, and at least five aspects. Homework is long here.']),
    ]),
    'healer': NPC('Healer', 'c8_healer', [
        T(['Scribes, artisans and healers like me are in the middle. Below the nobles, above the laborers. Busy, in a city this big.']),
    ]),
    'scribe': NPC('Scribe', 'c8_scribe', [
        T(['I paint the records. Tribute lists, histories, calendars.',
           'The rulers had the histories rewritten. Now they say the Mexica were a chosen people from the start. I just paint what I am told.']),
    ]),
    'laborer': NPC('Laborer', 'c8_laborer', [
        T(['I belong to no land-holding calpulli. I work the nobles\' private estates, at their will.',
           'Low, yes. But still above the slaves. Some of them sold themselves to escape hunger.']),
    ]),
    'mother': NPC('Mother at the Metate', 'c8_mother', [
        T(['No wheel, no mill, no animals to turn a stone. So every morning we grind the corn by hand, on a metate.',
           'Six hours a day. Grind with me, and tell me what you know. Is each thing Aztec or Inca?'], ['!metate_won'], True, {'mod': 'game:metate'}),
        T(['Smooth as river sand! You have strong arms. Take this, it was hiding in the corn.'], ['metate_won', '!metate_paid'], True,
          {'set': ['metate_paid'], 'shards': 1, 'note': 'Mesoamerican women spent about six hours a day grinding corn on stone metates. Without the wheel or animals to power mills, food took 30 to 40 hours of work a week.'}),
        T(['Thirty or forty hours a week, just to prepare the corn. A miller in Rome could do the work of hundreds of us.']),
    ]),
    'weaver': NPC('Weaving Teacher', 'c8_weaver', [
        T(['Weaving is the most honored skill a woman has. We older women train the girls, as we were trained.',
           'And what I weave and own, I can leave to my children. Aztec women inherit property and pass it to their heirs.'], ['!weave_met'], True,
          {'set': ['weave_met'], 'note': 'Weaving was highly regarded, and older women trained young girls. Aztec women could inherit property and pass it on, though their role in political life stayed subordinate.'}),
        T(['Watch her hands. Tighter. Good. You are learning faster than this one.']),
    ]),
    'girl': NPC('Young Weaver', 'c8_girl', [
        T(['My grandmother says my weaving is lumpy. My grandmother says a lot of things.']),
    ]),
    'tlaloc': NPC('Priest of Tlaloc', 'c8_priest', [
        T(['This is the Great Temple. Two shrines on top. One for Tlaloc, god of rain. One for Huitzilopochtli, the Aztec sun warrior.',
           'The farmers\' god and the Mexica\'s own god, side by side. The Maya call Tlaloc Chac.',
           'Something has torn a hole in time beside the temple. There, by the corner. Step through, if you dare, and see where we came from.'],
          ['!priest_met'], True,
          {'set': ['priest_met'], 'note': 'The Great Temple of Tenochtitlan was dedicated to both Huitzilopochtli, the Aztec tribal god, and Tlaloc, the old rain god of Mesoamerica.'}),
        T(['Rain for the fields, sun for the sky. The tear in time is by the corner of the precinct.']),
    ]),
    'huitz': NPC('Priest of Huitzilopochtli', 'c8_priest2', [
        T(['Huitzilopochtli is the sun, a warrior in the daytime sky, fighting the night to give the world warmth.',
           'We believe the world has been destroyed four times before. It will be destroyed again.',
           'And now the great stone calendar shakes on its base. Twelve feet across, twenty-four tons. I fear it is waking.'], ['!huitz_met'], True,
          {'set': ['huitz_met'], 'note': 'The Aztecs believed the world had been destroyed four times before and would be destroyed again. Their stone calendar is about 12 feet across and weighs about 24 tons.'}),
        T(['Gather the shards of time. When you have enough, the rift on the temple steps will let you face the stone.']),
    ]),
    'poet': NPC('Poet from Texcoco', 'c8_poet', [
        T(['I sing the hymns of Nezhualcoyotl, king of Texcoco. He sang to the Giver of Life, an unseen force behind all the gods.',
           '"Do flowers go to the land of the dead? In the Beyond, are we dead or do we still live?"',
           'Flowers, birds and song. Now you sing one back. Answer me two questions.'], ['!poet_done'], True, None,
          Q('mixed', ['A true singer! Take this flower of light.'], {'set': ['poet_done'], 'shards': 1,
            'note': 'Nezhualcoyotl, king of Texcoco, wrote hymns to an invisible creative force that supported all the gods. His poems wonder about life after death and whether the gods are real.'},
            'The song falls flat. Come and sing again.', 2)),
        T(['"Are you real, are you fixed? Only You dominate all things, the Giver of Life. Is this true?"']),
    ]),
    'jaguar': NPC('Jaguar Knight', 'c8_jaguar', [
        T(['The Jaguar and Eagle Knights. Our uniforms show our rank. We earn rank by taking captives in battle.',
           'A warrior who cannot answer quickly is no warrior. Two questions. Now.'], ['!knights_done'], True, None,
          Q('vocab', ['Fast and sharp. You may wear a feather. A small one.'], {'set': ['knights_done'], 'shards': 1,
            'note': 'Aztec warriors were organized into regiments marked by uniforms, like the Jaguar and Eagle Knights. They gained rank and respect by capturing enemies.'},
            'Too slow! Back to the end of the line.', 2)),
        T(['The Great Speaker will hear that you passed. Go to the palace.']),
    ]),
    'eagle': NPC('Eagle Knight', 'c8_eagleknight', [
        T(['A few lands are left unconquered on purpose. We fight "flower wars" with them, so both sides can take captives.',
           'Captives go to the temple. It feeds the gods, the priests say. It also frightens everyone else into paying tribute.']),
    ]),
    'noble': NPC('Noble', 'c8_noble', [
        T(['Our house has two stories, garlands on the walls and a garden on the roof. Smell the cedar beams.',
           'We pipiltin hold high offices and private lands now. My grandfather was just a calpulli headman.'], ['!noble_met'], True,
          {'set': ['noble_met'], 'note': 'As the empire grew, a nobility, the pipiltin, rose from leading calpulli families. They held high offices and private lands.'}),
        T(['My servant knows where everything is. I know where my servant is. That is nobility.']),
    ]),
    'servant': NPC('House Servant', 'c8_laborer2', [
        T(['The master wants the roof garden watered, the garlands changed and the cacao counted. Before noon.']),
    ]),
    'courtier': NPC('Palace Courtier', 'c8_courtier', [
        T(['You wish to approach the Great Speaker? He sees only those who serve him well.',
           'Bring the tribute in, and pass the knights\' test. Then come back.'], ['!humble', '!tribute_done'], True),
        T(['The knights have not tested you yet. They stand by their hall, south of the main street.'], ['!humble', '!knights_done'], True),
        T(['Very well. Take a pinch of dirt. Throw it on your head. Do not look him in the eye. He is a living god.'], ['!humble'], True,
          {'set': ['humble']}),
        T(['Eyes down. Dirt on head. Good. Go on.']),
    ]),
    'speaker': NPC('Moctezuma II', 'c8_speaker', [
        T(['(Moctezuma does not look at you. Guards stand between you and the Great Speaker. The courtier is watching.)'], ['!humble']),
        T(['I am Moctezuma, Great Speaker of Tenochtitlan. My family chose me from among the brothers of the royal line.',
           'Tribute flows to my city from the edge of the world. Yet the Tarascans to the west and Tlaxcala nearby still defy us.',
           'And now time itself shakes my temple. Take this. If the stone is waking, find enough of these and stop it.'], ['humble', '!speaker_met'], True,
          {'set': ['speaker_met'], 'shards': 1, 'note': SPEAKER_NOTE}),
        T(['The Tarascans of Michoacan stay free. Tlaxcala fights us from inside our own lands. An empire is never finished.']),
    ]),
    'minister': NPC('Prime Minister', 'c8_minister', [
        T(['I am the prime minister, and a close relative of the Great Speaker. There is a council, and the allied cities have a say.',
           'In theory. In practice, the Great Speaker and I decide. Do not tell the council.']),
    ]),
    'cacao': NPC('Cacao Trader', 'c8_trader', [
        T(['Cacao beans! Sometimes we use them as money, and gold dust too. But most trade here is barter. A pot for a basket, a basket for beans.']),
    ]),
    'feathers': NPC('Feather Seller', 'c8_featherman', [
        T(['Plumes of tropical birds, brought from far away by the pochteca. A cloak of these is worth more than a house.']),
    ]),
    'cloth': NPC('Cloth Seller', 'c8_clothseller', [
        T(['Mantles, fine textiles, everything woven. The best weavers are the old women of the calpulli. Do not tell them I said so.']),
    ]),
    'chocolate': NPC('Chocolate Seller', 'c8_chocolate', [
        T(['Chocolate! Frothy, bitter, made from cacao. The visitors say they can hear the market three miles away. That is me, shouting.']),
    ]),
    'pochteca': NPC('Pochteca Merchant', 'c8_pochteca', [
        T(['We pochteca are the long-distance merchants. Luxury goods only: tropical plumes, cacao, precious stones.',
           'We have our own patron gods and our own rules, almost like a calpulli. And sometimes... we report what we see abroad to the army.'], ['!poch_met'], True,
          {'set': ['poch_met'], 'note': 'The pochteca were a special merchant class trading luxury goods over long distances. They had their own gods and privileges, and sometimes served as spies for the Aztec military.'}),
        T(['A merchant sees everything. A merchant who talks sees nothing for very long.']),
    ]),
    'inspector': NPC('Market Inspector', 'c8_inspector', [
        T(['The Tlatelolco market opens every day. Inspectors like me check the goods, and special judges settle quarrels on the spot.',
           'The judge by the dais is bored today. Go and give him something to do.']),
    ]),
    'judge': NPC('Market Judge', 'c8_judge', [
        T(['A market judge must know causes and effects. You, stranger. Explain this.'], ['!judge_done'], True, None,
          Q('cause', ['A fair ruling! You may judge my next case. Take this as payment.'], {'set': ['judge_done'], 'shards': 1,
            'note': 'The great market at Tlatelolco ran every day. It was controlled by the pochteca and kept in order by inspectors and special judges.'},
            'Overruled. Think it over and come back.')),
        T(['Next case! A basket of beans, a missing turkey feather... no, wait. That was yesterday.']),
    ]),
}


# ==========================================================================
# 2. THE FLOATING GARDENS, the south end of the lake (L774-L806)
# ==========================================================================

PLOT = [25, 20]          # where you stand to build the new chinampa
STAGES = ['cane', 'weeds', 'mud', 'willow']


def gardens():
    m = Map(36, 24, '~')
    m.rect(17, 0, 2, 4, '_'); m.put(17, 0, 'xx')
    for y in (4, 7, 10, 13, 16, 19):
        m.rect(3, y, 30, 2, '.')
    m.rect(17, 4, 2, 17, ',')
    for y in (6, 9, 12, 15, 18): m.put(17, y, 'vv')
    # willows planted at intervals along the edges
    for y in (4, 7, 10, 13, 16, 19):
        for x in (4, 10, 24, 31):
            if (x, y) not in ((24, 19), (31, 4)): m.deco('c8_willow', x, y)
    m.deco('c8_plot', 26, 22, solid=False)
    m.deco('c8_reeds', 6, 2, solid=False); m.deco('c8_reeds', 9, 2, solid=False)
    m.deco('c8_canoe_moored', 30, 22, solid=False)
    m.who('farmer', 23, 20); m.who('caner', 6, 5); m.who('weeder', 31, 8); m.who('mudder', 6, 14)
    m.who('nursery', 29, 17); m.who('official', 13, 11); m.who('seller', 21, 5); m.who('boy', 12, 17)
    m.put(3, 20, '*'); m.put(29, 11, 'w')
    return m


GARDEN_PEOPLE = {
    'farmer': NPC('Chinampa Farmer', 'c8_farmer', [
        T(['These are the chinampas, the floating gardens. Each one is a narrow island we built ourselves, rooted to the lake floor.',
           'The calpulli gave me this stretch of water for a new one. Help me build it, layer by layer.',
           'First a frame of cane. Then aquatic weeds. Then mud and earth. Then willows at the corners. Gather all four and bring them to the edge here.'],
          ['!garden_met'], True, {'set': ['garden_met']}),
        T(['Cane frame first. The cane cutter is by the reeds in the north.'], ['garden_met', '!plot1']),
        T(['Now the weeds. Pulled fresh from the lake on the east side.'], ['plot1', '!plot2']),
        T(['Mud and earth next. The digger in the west canal has plenty.'], ['plot2', '!plot3']),
        T(['Last, willow saplings for the corners. The nursery is on the east side.'], ['plot3', '!plot4']),
        T(['A new chinampa! The water reaches every root because it is so narrow. Now we plant corn.',
           'Four harvests a year. While the corn grows, tap each step of the story in order.'], ['plot4', '!harvest_won'], True, {'mod': 'game:harvest'}),
        T(['Four crops in one year! The city will eat well. Take this, it grew between the rows.'], ['harvest_won', '!garden_paid'], True,
          {'set': ['garden_paid'], 'shards': 1, 'note': 'Chinampas were beds of aquatic weeds, mud and earth in cane frames rooted to the lake floor. Willows held the roots, and four corn crops a year were possible.'}),
        T(['More than 20,000 acres of chinampas at this end of the lake. Every one built by hand.']),
    ]),
    'caner': NPC('Cane Cutter', 'c8_farmer2', [
        T(['Cane for a frame? Here, a bundle. Tie it tight.'], ['garden_met', '!plot1', '!hold_cane'], True, {'mod': 'carry:cane'}),
        T(['The frame is the bones of the chinampa. Everything else sits inside it.']),
    ]),
    'weeder': NPC('Weed Puller', 'c8_farmer3', [
        T(['Aquatic weeds, wet and heavy. They rot down and feed the soil.'], ['garden_met', '!plot2', '!hold_weeds'], True, {'mod': 'carry:weeds'}),
        T(['I pull weeds out of the lake all day. Then someone puts them back in the lake, in a frame. Strange job.']),
    ]),
    'mudder': NPC('Mud Digger', 'c8_farmer4', [
        T(['Mud and earth from the canal bottom. It keeps the canal deep for the canoes, too.'], ['garden_met', '!plot3', '!hold_mud'], True, {'mod': 'carry:mud'}),
        T(['Dig the canal, build the garden. Two jobs, one shovel.']),
    ]),
    'nursery': NPC('Willow Grower', 'c8_farmer5', [
        T(['Willow saplings. Plant them at intervals. They give shade and their roots hold the garden in place.'], ['garden_met', '!plot4', '!hold_willow'], True, {'mod': 'carry:willow'}),
        T(['In fifty years these willows will be huge. The garden will be older than you.']),
    ]),
    'official': NPC('Calpulli Land Officer', 'c8_mexica2', [
        T(['Each community\'s calpulli divides up the land. Some fields feed the families. Some support the temples and the state.',
           'Nobles have private estates too, worked by servants or slaves. Not these. These are ours.']),
    ]),
    'seller': NPC('Market Woman', 'c8_mother2', [
        T(['Our village market meets on the calendar\'s cycles. Every 5 days, and every 13 days. I never miss one.']),
    ]),
    'boy': NPC('Farm Boy', 'c8_boy', [
        T(['Control of water is the key to everything. My father says it every day. Every. Day.']),
    ]),
}


# ==========================================================================
# 3. LAKE TEXCOCO, about 1325 (L422-L540)
# ==========================================================================

PERCHES = [[9, 4], [18, 7], [14, 15], [23, 20], [27, 11], [33, 12]]   # the eagle's stops, ending on the cactus


def marsh():
    m = Map(40, 28, '.')
    m.rect(24, 0, 16, 28, '~')
    for y in range(28):                          # a ragged shoreline
        m.put(22 + (y * 7 % 4) // 2, y, ',,')
    m.rect(30, 9, 7, 6, ',')                     # the marshy island
    m.rect(24, 11, 6, 2, ':')                    # a shallow ford to it
    m.rect(5, 23, 4, 3, ',')
    for x, y in ((3, 2), (13, 2), (19, 3), (2, 11), (20, 14), (11, 25), (19, 25), (36, 2), (37, 24)):
        m.put(x, y, 'K' if (x + y) % 3 else 'o')
    for x, y in ((24, 3), (25, 17), (26, 24), (29, 6), (33, 18), (31, 15), (36, 9)):
        m.deco('c8_reeds', x, y, solid=False)
    m.deco('c8_reedhut', 7, 9, half=1, up=1); m.deco('c8_reedhut', 12, 8, half=1, up=1); m.deco('c8_reedhut', 9, 13, half=1, up=1)
    m.deco('c8_fire', 10, 11, solid=False)
    m.deco('c8_cactus', 33, 12, alt=['eagle_done', 'c8_cactus_eagle'])
    m.who('mexica', 10, 10); m.who('chichimec', 5, 16); m.who('warrior', 15, 11); m.who('teller', 13, 10)
    m.who('neighbor', 18, 20); m.who('child', 8, 15)
    m.put(4, 24, 'u')
    m.put(2, 4, '2')
    m.put(33, 10, '*'); m.put(4, 20, '*'); m.put(19, 17, 'w')
    return m


MARSH_PEOPLE = {
    'mexica': NPC('Mexica Elder', 'c8_mexica', [
        T(['You come from the future? Then you know where we end up. We do not. About ten thousand of us, and no home.',
           'For a hundred years we have wandered around this lake. Allowed to settle, then driven off by stronger neighbors.',
           'Our legend says the wandering ends when we see an eagle on a cactus with a serpent in its beak. There! An eagle! Follow it!'],
          ['!eagle_start'], True, {'set': ['eagle_start', 'marsh_met']}),
        T(['Follow the eagle! Stay close, it will wait for you. Watch where it lands.'], ['eagle_start', '!eagle_done']),
        T(['On the marshy island! An eagle on a cactus with a serpent. The gods have spoken. Here we build our city.',
           'We will call it Tenochtitlan. Take this. It fell where the eagle landed.'], ['eagle_done', '!marsh_paid'], True,
          {'set': ['marsh_paid'], 'shards': 1, 'note': 'Around 1325 about 10,000 Aztecs reached Lake Texcoco. Legend said their wandering would end at an eagle on a cactus with a serpent. They founded Tenochtitlan on a marshy island.'}),
        T(['Two small islands in a swamp. Give us time.']),
    ]),
    'teller': NPC('Storyteller', 'c8_mexica2', [
        T(['Long ago, they say, our people lived in exile in the north, in a place called Aztlan. That is where the name Aztec comes from.',
           'Some say we are heirs of a great old people. Others say we were just one more nomad tribe. Ha! Never let the truth spoil a good story.'],
          ['!aztlan_met'], True, {'set': ['aztlan_met'], 'note': 'Aztec legends said their people had lived in exile in the north at Aztlan, the source of the name Aztec. Other sources say they were simply one of many nomadic tribes.'}),
        T(['When we are powerful, we will write the histories again. Better ones. With more of us in them.']),
    ]),
    'warrior': NPC('Mexica Warrior', 'c8_mexwarrior', [
        T(['The lake cities hate us. But they hire us when they need soldiers. We are good at fighting, and we let everyone know it.']),
    ]),
    'chichimec': NPC('Chichimec Migrant', 'c8_chichimec', [
        T(['My people came from the northwest too, after the Toltecs fell. The valley is a mix now. Migrants like us, and old farming towns.']),
    ]),
    'neighbor': NPC('Lakeside Farmer', 'c8_lakefarmer', [
        T(['The city-states here marry, ally and fight each other like great houses. And they all claim to be heirs of the Toltecs.',
           'We speak Nahuatl, the old Toltec language. So do these newcomers. That is the only good thing I can say about them.']),
    ]),
    'child': NPC('Mexica Child', 'c8_kid', [
        T(['Are we there yet?']),
    ]),
}


# ==========================================================================
# 4. TULA, the Toltec capital (L290-L358, Figure 8.2)
# ==========================================================================

SOCKETS = [[14, 6], [17, 6], [20, 6], [23, 6]]
COLUMNS = [[11, 14], [16, 15], [21, 13], [26, 16]]


def tula():
    m = Map(36, 26, 'd')
    for x in range(36): m.put(x, 0, 'M'); m.put(x, 25, 'K' if x % 3 else 'o')
    m.rect(0, 1, 1, 24, 'M'); m.rect(35, 1, 1, 24, 'M')
    m.rect(12, 3, 14, 7, 's')                    # the temple platform
    m.rect(5, 10, 26, 11, '_')                   # the plaza
    m.deco('c8_toltemple', 18, 3, half=6, up=1, alt=['columns_done', 'c8_toltemple_roof'])
    for x, y in SOCKETS: m.deco('c8_socket', x, y, solid=False)
    m.deco('c8_colonnade', 8, 12, half=1, up=1); m.deco('c8_colonnade', 29, 12, half=1, up=1)
    m.deco('c8_obsidian_pile', 31, 18, half=1)
    m.who('priest', 9, 9); m.who('trader', 31, 20); m.who('warrior', 6, 17); m.who('sculptor', 14, 19)
    m.who('lookout', 31, 5)
    for x, y in ((3, 4), (5, 3), (33, 9), (2, 21), (34, 22)): m.put(x, y, 'K')
    m.put(28, 3, '*'); m.put(3, 13, '*'); m.put(22, 22, 'w')
    m.put(2, 23, 'u')
    return m


TULA_PEOPLE = {
    'priest': NPC('Toltec Priest', 'c8_oldtolpriest', [
        T(['Welcome to Tula, capital of the Toltecs. Our people came from the north as nomads and built this city about 968.',
           'Our temple roof stands on colossal stone warriors. But your rift knocked all four of them off the platform!',
           'Push them back into their sockets on the platform. Walk into a column to push it. If you get stuck, ask me to reset them.'],
          ['!columns_start'], True, {'set': ['columns_start', 'tula_met']}),
        T(['All four warriors stand again, and the roof is back! Our influence reaches as far as Chichen Itza. Take this.'], ['columns_done', '!columns_paid'], True,
          {'set': ['columns_paid'], 'shards': 1, 'note': 'The Toltecs built their capital at Tula about 968. Colossal statues of warriors held up the roof of a great temple, and Toltec influence spread as far as Chichen Itza.'}),
        T(['Stuck? I will have the columns dragged back where they fell. (Talk to me again to reset.)'], ['columns_start', '!columns_done', 'reset_ok'], True,
          {'mod': 'cols:reset'}),
        T(['Push each warrior into a socket on the platform. You cannot pull, only push. Talk to me again if you need a reset.'], ['columns_start', '!columns_done'], True,
          {'set': ['reset_ok']}),
        T(['War and sacrifice, warriors in stone. The Aztecs will call us the givers of civilization. Mostly they will remember the warriors.']),
    ]),
    'trader': NPC('Obsidian Trader', 'c8_toltrader', [
        T(['Obsidian, mined in the north of Mexico. Sharp as anything. I take it farther north still and trade it for turquoise.',
           'Up there, towns trade with towns all the way to the dry lands of the southwest.'], ['!obsidian_met'], True,
          {'set': ['obsidian_met'], 'note': 'Obsidian mined in northern Mexico was probably traded for turquoise from the American Southwest, one sign of how far Toltec influence reached.'}),
        T(['Turquoise for obsidian. Blue for black. Everybody wins.']),
    ]),
    'warrior': NPC('Toltec Warrior', 'c8_tolwarrior', [
        T(['Our gods want war and sacrifice. Look at the art on our walls: jaguars and eagles. Warriors everywhere.']),
    ]),
    'sculptor': NPC('Sculptor', 'c8_sculptor', [
        T(['I carved those warrior columns. Each one is as tall as four men. You pushed them? With your hands? I need to sit down.']),
    ]),
    'lookout': NPC('Lookout', 'c8_tolwarrior2', [
        T(['I watch the north. We came from there as nomads, long ago. Now new nomads are coming, and they are hungry.'], ['!columns_done']),
        T(['The columns stand, but I see dust on the northern road. Nomadic invaders. They will sack Tula, and the Toltec Empire will fall.',
           'Go back through your tear in time. Tell the people by the lake what happened to us.'], ['columns_done', '!tula_done'], True,
          {'set': ['tula_done'], 'note': 'The Toltec Empire lasted until about 1150, when nomadic invaders from the north apparently destroyed it and sacked Tula.'}),
        T(['About 1150, the stories will say. The end of Tula. Go, before the dust gets here.']),
    ]),
}


# ==========================================================================
# 5. CUZCO, about 1500 (L1490-L1580, L1650-L1700, L1800-L1810, L1985-L2175)
# ==========================================================================

def cuzco():
    m = Map(44, 30, '.')
    for x in range(44):
        m.put(x, 0, 'M'); m.put(x, 1, 'M' if x % 5 else 'T'); m.put(x, 29, 'M')
    m.rect(0, 2, 1, 27, 'M'); m.rect(43, 2, 1, 27, 'M')
    m.put(0, 15, 'p'); m.put(0, 16, 'p')
    m.put(43, 15, 'x'); m.put(43, 16, 'x')
    m.rect(1, 15, 42, 2, ',')                    # the road through the city
    m.rect(13, 11, 18, 10, '_')                  # the great plaza
    m.deco('c8_suntemple', 22, 9, half=4, up=4)
    m.deco('c8_weavehouse', 8, 9, half=2, up=1)
    m.deco('c8_incahouse', 35, 9, half=2, up=1)
    m.deco('c8_quipuhouse', 8, 22, half=1, up=1)
    m.deco('c8_incahouse', 34, 23, half=2, up=1)
    m.deco('c8_huaca', 38, 19, solid=True)
    for x, y in ((3, 4), (39, 4), (3, 26), (40, 27)): m.deco('c8_terrace', x, y, half=1, solid=True)
    m.deco('c8_mummy', 18, 11, solid=True); m.deco('c8_mummy', 26, 11, solid=True)
    m.who('sunpriest', 20, 11); m.who('attendant', 24, 11); m.who('viracocha', 29, 13); m.who('acllas', 10, 10)
    m.who('orejon', 32, 11); m.who('yana', 37, 11); m.who('queen', 15, 13); m.who('inca', 22, 13)
    m.who('quipu', 10, 23); m.who('curaca', 17, 22); m.who('son', 19, 22); m.who('colonist', 28, 21)
    m.who('ayllu', 25, 24); m.who('huaca', 36, 20)
    m.put(4, 8, '*'); m.put(40, 25, '*'); m.put(14, 26, 'w')
    return m


CUZCO_PEOPLE = {
    'inca': NPC('Huayna Capac', 'c8_inca', [
        T(['(The Inca sits in state before the Temple of the Sun. A noble with huge ear spools steps in front of you. "Not yet, stranger.")'],
          ['!quipu_done']),
        T(['(The Inca waits for news from the road. A noble whispers: "The runners are slow today. The tambo keeper east of the city needs help.")'],
          ['quipu_done', '!relay_done']),
        T(['I am Huayna Capac, the Inca, son of Topac Yupanqui, grandson of Pachacuti. The sun\'s own representative on earth.',
           'My empire runs from the mountains of the north to the rivers of the south. Your census was correct, and your message was fast.',
           'Take this. Something in the sky dropped it on my Temple of the Sun. The Sun did not seem pleased.'], ['relay_done', '!inca_met'], True,
          {'set': ['inca_met'], 'shards': 1, 'note': 'Huayna Capac ruled the Inca Empire from 1493 to 1527. He held the conquests of his father Topac Yupanqui and grandfather Pachacuti and put down revolts on the frontiers.'}),
        T(['Between nine and thirteen million people live under my rule. Do not ask me to count them. I have people for that.']),
    ]),
    'sunpriest': NPC('Priest of the Sun', 'c8_sunpriest', [
        T(['This is the Temple of the Sun, center of our state religion. The sun is the highest god, and the Inca is its representative.',
           'We do not forbid the gods of the peoples we conquer. Their gods may stay. Their rulers bow to the sun.']),
    ]),
    'attendant': NPC('Mummy Attendant', 'c8_oldattendant', [
        T(['Here sit the mummies of the past Incas. We feed them, bring them gifts and carry them in the festivals. Oracles ask their advice.',
           'When an Inca dies, his title goes to the next Inca. But his palaces and lands stay with his family, to serve his mummy forever.',
           'So every new Inca needs new lands of his own. And how does he get them? Conquest.'], ['!mummy_met'], True,
          {'set': ['mummy_met'], 'note': 'Under royal split inheritance, a dead Inca kept his wealth and lands to support his mummy. Each new Inca had to win new lands, which drove Inca expansion.'}),
        T(['The cult of the dead weighs heavily on the living. Do not repeat that. The mummies are listening.']),
    ]),
    'viracocha': NPC('Priest of Viracocha', 'c8_priest3', [
        T(['Viracocha made the world. Pachacuti loved him above all. Answer me two questions about the deeds of the Inca.'], ['!vira_done'], True, None,
          Q('timeline', ['Viracocha smiles on you. Take this.'], {'set': ['vira_done'], 'shards': 1,
            'note': 'Viracocha, a creator god, was a favorite of the Inca Pachacuti and remained important in the state religion beside the sun.'},
            'Viracocha frowns. Think back and try again.', 2)),
        T(['The creator god and the sun. Even gods need good help.']),
    ]),
    'acllas': NPC('Virgin of the Sun', 'c8_aclla', [
        T(['We are chosen women. We serve at the temple and weave the finest cloth for the court and the gods.',
           'The state gives the wool. Every household in the empire must weave too. Cloth here is not just cloth. It is gift, payment and prayer.'],
          ['!aclla_met'], True,
          {'set': ['aclla_met'], 'note': 'The Inca required women to weave high-quality cloth for the court and religion. The Incas provided the wool. Some women served the temples as Virgins of the Sun.'}),
        T(['This design takes a month. That one, three. The Inca changes clothes often.']),
    ]),
    'orejon': NPC('Inca Noble', 'c8_orejon', [
        T(['Admire my ear spools. Only nobles may wear them. Someday strangers will call us "big ears" for it.',
           'All of us come from the ten royal ayllus, the clans of the Inca. Even ordinary folk of Cuzco are given noble rank to serve as officials.'],
          ['!orejon_met'], True, {'set': ['orejon_met'], 'note': 'Inca nobles came from the 10 royal ayllus. Only they could wear the large ear spools that led the Spanish to call them orejones, or big ears.'}),
        T(['Merchants? We have no merchant class here. The state makes, stores and hands out what people need.']),
    ]),
    'yana': NPC('Yana', 'c8_yana', [
        T(['I was taken from my ayllu to serve the nobles for life. Yanas like me are servants, artisans and workers. We do not go home.']),
    ]),
    'queen': NPC('The Coya', 'c8_queen', [
        T(['I am the Inca\'s senior wife. The sun is his. The moon is mine. I speak for imperial authority to all the women of the empire.',
           'Women and men work side by side here. In theory, equal. In practice... the army decides a great deal.']),
    ]),
    'quipu': NPC('Quipu Keeper', 'c8_quipukeeper', [
        T(['No writing, no problem. We record numbers on a quipu, knotted strings. It works like an abacus.',
           'Each cord is a place: thousands, hundreds, tens, ones. Help me knot today\'s census. Get three right.'], ['!quipu_won'], True, {'mod': 'game:quipu'}),
        T(['Every knot in its place! The Inca will hear of this. Take this.'], ['quipu_won', '!quipu_done'], True,
          {'set': ['quipu_done'], 'shards': 1, 'note': 'The Incas had no writing. They recorded numbers on quipu, knotted strings that worked like an abacus, to take censuses and keep financial records in decimal units.'}),
        T(['Now take a census to the road. The tambo keeper east of the city needs a runner.'], ['quipu_done', '!relay_done']),
        T(['We count households in tens, hundreds, thousands. We love numbers. Numbers do not argue.']),
    ]),
    'curaca': NPC('Curaca', 'c8_curaca', [
        T(['I am a curaca, a local lord. My people were conquered, but the Inca let me keep my place.',
           'I pay no tribute myself. In return I am loyal. And my son studies here in Cuzco, so I stay loyal.'], ['!curaca_met'], True,
          {'set': ['curaca_met'], 'note': 'Inca rulers kept local lords, called curacas, in place if they stayed loyal. The sons of conquered chiefs were taken to Cuzco to be educated, which helped ensure loyalty.'}),
        T(['My son speaks better Quechua than I do now. A father should be proud. I am mostly suspicious.']),
    ]),
    'son': NPC("Curaca's Son", 'c8_boy2', [
        T(['I am learning Quechua. The Incas spread it everywhere so the whole empire can understand each other.',
           'And I am learning to be loyal. That is the real lesson.']),
    ]),
    'colonist': NPC('Colonist', 'c8_colonist', [
        T(['I am a Quechua speaker from Cuzco. Tomorrow the state sends my family to a newly won land, to set an example and guard it.',
           'Sometimes it goes the other way. A conquered people gets moved to a brand new home far from theirs.']),
    ]),
    'ayllu': NPC('Ayllu Woman', 'c8_ayllu', [
        T(['My ayllu controls our land. I work the fields, weave cloth and run the house.',
           'And what is mine goes to my daughters, as my husband\'s goes to his sons. Property passes down both lines here.']),
    ]),
    'huaca': NPC('Huaca Keeper', 'c8_huacakeeper', [
        T(['This stone is a huaca, a holy shrine. So are mountains, rivers, caves, tombs and temples. People pray and leave offerings here.']),
    ]),
}


# ==========================================================================
# 6. THE INCA ROAD (L1693-L1730, L2205-L2212)
# ==========================================================================

ROAD = [(0, 10), (8, 10), (8, 4), (17, 4), (17, 15), (24, 15), (24, 10), (34, 10), (34, 16), (45, 16), (45, 6), (52, 6), (52, 12), (57, 12)]
TAMBOS = [[4, 10], [13, 4], [40, 16], [55, 12]]          # where a runner stands on the road
TAMBO_DECO = [(4, 8), (13, 2), (41, 14), (55, 10)]      # the inn itself, just off the road
TERRACES = [(12, 8), (21, 7), (37, 19), (42, 19), (49, 15), (12, 18), (20, 19)]


def road():
    m = Map(60, 22, '.')
    for x in range(60):
        m.put(x, 0, 'M'); m.put(x, 1, 'M' if x % 4 else 'T'); m.put(x, 21, 'M'); m.put(x, 20, 'M' if x % 3 else 'K')
    m.rect(59, 2, 1, 18, 'M'); m.rect(0, 2, 1, 18, 'M')
    for (ax, ay), (bx, by) in zip(ROAD, ROAD[1:]):
        m.rect(min(ax, bx), min(ay, by), abs(ax - bx) + 2, abs(ay - by) + 2, ',')
    m.rect(27, 2, 3, 18, '~')                    # the gorge and its river
    m.put(27, 10, 'vvv'); m.put(27, 11, 'vvv')
    m.deco('c8_ropebridge', 28, 11, solid=False)
    for x, y in TERRACES: m.deco('c8_terrace', x, y, half=1, solid=True)
    for x, y in TAMBO_DECO: m.deco('c8_tambo', x, y, half=1, up=1)
    m.deco('c8_wallwork', 42, 4, half=2)
    for x, y in ((3, 4), (4, 17), (13, 13), (31, 4), (32, 17), (46, 18), (56, 4), (57, 18), (22, 4), (40, 3)):
        m.put(x, y, 'M' if (x + y) % 2 else 'K')
    m.who('keeper1', 6, 9); m.who('runner1', 2, 9); m.who('keeper2', 15, 6); m.who('runner2', 11, 6)
    m.who('keeper3', 38, 15); m.who('runner3', 43, 15); m.who('keeper4', 57, 11)
    m.who('mason', 40, 7); m.who('mita', 44, 8); m.who('veteran', 31, 12); m.who('bridgekeeper', 26, 13)
    m.who('terracer', 14, 9)
    m.put(0, 10, 'x'); m.put(0, 11, 'x')
    m.put(48, 3, '*'); m.put(6, 18, '*'); m.put(33, 6, 'w')
    global RELAY_LEGS
    RELAY_LEGS = [round(walk_dist(m, a, b) * 16 / 78 * 1.6 + 3) for a, b in zip(TAMBOS, TAMBOS[1:])]
    return m


def walk_dist(m, a, b):
    """Tiles walked from a to b, round solid tiles and decor."""
    from collections import deque
    rows = m.rows(); seen = {tuple(a): 0}; q = deque([tuple(a)])
    while q:
        x, y = q.popleft()
        if [x, y] == list(b): return seen[(x, y)]
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < m.w and 0 <= ny < m.h and (nx, ny) not in seen and rows[ny][nx] not in SOLID:
                seen[(nx, ny)] = seen[(x, y)] + 1; q.append((nx, ny))
    raise SystemExit(f'road: no way from tambo {a} to {b}')


RELAY_NOTE = 'Tambos stood about a day\'s walk apart on the Inca roads. They were inns and storehouses for the army, and relay points for runners who carried messages. There were probably more than 10,000.'
ROAD_PEOPLE = {
    'keeper1': NPC('Tambo Keeper', 'c8_tambokeeper', [
        T(['A tambo: inn, storehouse and supply post for the army. There is one about every day\'s walk along the road.',
           'Our runners carry messages in relays, tambo to tambo. Today one is sick. Carry this quipu to the next tambo, fast.'], ['!quipu_done']),
        T(['A census from the quipu keeper? It must reach the far end of the road. Run it to the next tambo before the sand runs out.',
           'Each tambo passes it on to the next. Hurry! You will see the time at the top of the screen.'], ['quipu_done', '!relay_done', '!relay_on'], True,
          {'mod': 'relay'}),
        T(['Run! The next tambo is up the mountain to the north.'], ['relay_on']),
        T(['From here the road runs almost 2,500 miles. With bridges and causeways wherever they are needed.']),
    ]),
    'runner1': NPC('Relay Runner', 'c8_runner', [
        T(['I run my stretch, hand the message over, and rest. Then I run it back the other way. Tambo to tambo, all day.']),
    ]),
    'keeper2': NPC('Tambo Keeper', 'c8_tambokeeper2', [
        T(['Storehouses full of grain and cloth, for an army on the march. The whole empire is linked by these.']),
    ]),
    'runner2': NPC('Relay Runner', 'c8_runner2', [
        T(['Fastest runner on this mountain. Second fastest, if you count you.']),
    ]),
    'keeper3': NPC('Tambo Keeper', 'c8_tambokeeper', [
        T(['This tambo also feeds the workers on the wall up the hill. They are taking their turn, their mita.']),
    ]),
    'runner3': NPC('Relay Runner', 'c8_runner', [
        T(['The rope bridge sways, but it holds. They rebuild it every year, the old people say.']),
    ]),
    'keeper4': NPC('Tambo Keeper', 'c8_tambokeeper2', [
        T(['The last tambo on this stretch. The message reaches the Inca\'s officers from here.'], ['!relay_done']),
        T(['The census arrived in time! Go back to Cuzco and tell the Inca himself. Here, for your legs.'], ['relay_done', '!relay_paid'], True,
          {'set': ['relay_paid'], 'shards': 1, 'note': RELAY_NOTE}),
        T(['Runners, roads and tambos. Without the wheel or writing, this is how the empire talks.']),
    ]),
    'mason': NPC('Stonemason', 'c8_mason', [
        T(['No mortar. Not a speck. We cut each stone to fit the next so well you cannot slip a blade between them.',
           'Test my eye. Answer a question, and I will show you how a stone fits.'], ['!mason_done'], True, None,
          Q('region', ['Perfect fit. Like my stones. Take this, it was in the quarry.'], {'set': ['mason_done'], 'shards': 1,
            'note': 'Inca stonecutting was remarkably accurate. The best buildings used large fitted stones without mortar, and some were immense.'},
            'A gap! Back to the quarry with you.')),
        T(['Big stones, tight joints, no mortar. And no wheel to move them. Just many, many people.']),
    ]),
    'mita': NPC('Mita Worker', 'c8_mita', [
        T(['This is my community\'s turn of labor, our mita. We work the state\'s fields, the sun\'s fields, or a building like this wall.',
           'The Incas do not take tribute in goods so much. They take our work. In return the state builds roads and irrigation.'], ['!mita_met'], True,
          {'set': ['mita_met'], 'note': 'Instead of tribute in goods, the Incas took labor. Communities took turns, the mita, working state and church lands and on building projects or in mining.'}),
        T(['Lands for the people, lands for the state, lands for the sun. We work all three.']),
    ]),
    'veteran': NPC('Old Soldier', 'c8_veteran', [
        T(['I marched with Topac Yupanqui, son of Pachacuti. We took the coast kingdom of Chimor by seizing its irrigation system. No water, no fight.',
           'Their capital, Chan-Chan, was huge. Ten walled palaces, one for each king. Then south we went, all the way to the Maule River.',
           'The Araucanians fought us hard there. Very hard. I still do not like rivers.']),
    ]),
    'bridgekeeper': NPC('Bridge Keeper', 'c8_bridgekeeper', [
        T(['A rope suspension bridge, over the gorge and the river. Walk in the middle. Do not look down. Everyone looks down.']),
    ]),
    'terracer': NPC('Terrace Farmer', 'c8_terracer', [
        T(['The mountains are steep, so we build terraces up the slopes and bring water to each step through channels.',
           'Maize grows best on irrigated land. It is our ritual crop. The state helped build these channels.']),
    ]),
}


# ==========================================================================
# Areas
# ==========================================================================

def area(m, people, **a):
    c8 = dict(a.pop('c8', {}))
    c8['decor'] = m.decor
    c8['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c8['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c8'] = c8
    return a


TO_TENOCH = 'The tear in time pulls you forward, nearly two centuries...\n\nTenochtitlan, about 1510.'
AREAS = {
    'tenoch': area(tenoch(), TENOCH_PEOPLE,
        name='Tenochtitlan, about 1510', sub='"The foundation of Heaven"', birds={'sprite': 'parrot', 'n': 3},
        scrolls=[
            'Tlatelolco held the great market. Visitors said the hum of its crowd could be heard three miles away, and that it sold everything from chocolate to textiles, feathers and precious stones.',
            'Each city ward was run by a kin group that cared for its own temples, shrines and palaces. Most of the land of Tenochtitlan itself began as chinampas.',
            'By 1520 Tenochtitlan had over 150,000 people and covered about 5 square miles. That made it as large as Seville or Paris at the time.',
            'Some historians estimate that over 20 million people lived in Central Mexico under Aztec control. The Aztec state controlled them through tribute and fear.'],
        exits={
            'x': {'to': 'gardens', 'at': 'x', 'if': ['steward_met'], 'locked': 'The tribute steward on the quay wants a word before you leave the city.',
                  'travel': 'South along the causeway, over bridge after bridge...\n\nThe floating gardens.'},
            'p': {'to': 'cuzco', 'at': 'p', 'if': ['steward_met'], 'locked': 'The tribute steward on the quay wants a word before you leave the city.',
                  'travel': 'At the end of the east causeway the air splits open. A rift pulls you thousands of miles south, into the mountains...\n\nCuzco, about 1500.'},
            'u': {'to': 'marsh', 'at': 'u', 'if': ['priest_met'], 'locked': 'A crack in the air. It hums. The priest of Tlaloc by the temple steps wants a word first.',
                  'travel': 'The tear in time pulls you back almost two centuries...\n\nLake Texcoco, about 1325.'}},
        c8={'canoe': {'board': DOCK['boat'], 'land': DOCK['land'], 'landings': LANDINGS, 'store': STORE}}),
    'gardens': area(gardens(), GARDEN_PEOPLE,
        name='The floating gardens', sub='Chinampas at the south end of the lake', ambient='leaves', birds={'sprite': 'parrot', 'n': 2},
        scrolls=['After 1200, falling lake levels let people build chinampas again. The Aztecs did it on a grand scale. All the peoples of central Mexico knew that control of water was the key to survival.'],
        exits={'x': {'to': 'tenoch', 'at': 'x', 'travel': 'North along the causeway, back into the city.'}},
        c8={'plot': {'at': PLOT, 'stages': STAGES},
            'crops': [[3, 4, 13, 2], [20, 4, 13, 2], [3, 7, 13, 2], [20, 7, 13, 2], [3, 10, 13, 2], [20, 10, 13, 2],
                      [3, 13, 13, 2], [20, 13, 13, 2], [3, 16, 13, 2], [20, 16, 13, 2], [3, 19, 13, 2]]}),
    'marsh': area(marsh(), MARSH_PEOPLE,
        name='Lake Texcoco, about 1325', sub='A people looking for a sign', ambient='fireflies', tint=[0x3a2a50, 0.12], birds={'sprite': 'c8_bird', 'n': 2},
        scrolls=['After the Toltecs fell, the central valley was a mix of peoples: Chichimec migrants from the northwest and settled farmers in city-states that claimed Toltec ties.',
                 'The Aztecs served the lake cities as mercenaries, then as allies. By 1428 they were an independent power, and in 1434 they allied with two other city-states and dominated them.'],
        exits={'u': {'to': 'tenoch', 'at': 'u', 'travel': TO_TENOCH},
               '2': {'to': 'tula', 'at': 'u', 'if': ['eagle_done'], 'locked': 'Another, deeper tear. It will not open yet. Help the Mexica find their sign first.',
                     'travel': 'The deeper tear drags you back further still...\n\nTula, the Toltec capital.'}},
        c8={'eagle': {'perches': PERCHES, 'if': 'eagle_start', 'done': 'eagle_done'}}),
    'tula': area(tula(), TULA_PEOPLE,
        name='Tula, the Toltec capital', sub='Givers of civilization?', ambient='dust', tint=[0x6a4a20, 0.10],
        scrolls=['Far to the north, Mississippian towns along the rivers built stepped temples of earth. Cahokia, near present-day St. Louis, may have had more than 30,000 people.',
                 'At Cahokia the largest earthen pyramid, now called Monk\'s Mound, covers 15 acres. It is comparable to the largest pyramids of classic Mexico.'],
        exits={'u': {'to': 'marsh', 'at': '2', 'travel': 'The tear spits you forward again...\n\nLake Texcoco, about 1325.'}},
        c8={'columns': {'start': COLUMNS, 'sockets': SOCKETS, 'if': 'columns_start', 'done': 'columns_done'}}),
    'cuzco': area(cuzco(), CUZCO_PEOPLE,
        name='Cuzco, about 1500', sub='Heart of Twantinsuyu, the Inca Empire', ambient='dust', birds={'sprite': 'c8_bird', 'n': 2},
        scrolls=['Inca legends said 10 related clans came out of caves and were led to Cuzco. By about 1350 they lived around Cuzco, and by 1438 they had beaten their hostile neighbors.',
                 'The empire was split into four great provinces, each under a governor. Some chroniclers wrote of units of 10,000, 1,000 and 100 households for taxes and labor.'],
        exits={'p': {'to': 'tenoch', 'at': 'p', 'travel': 'The rift pulls you north again, over mountains and sea...\n\nTenochtitlan, about 1510.'},
               'x': {'to': 'road', 'at': 'x', 'travel': 'East out of Cuzco, onto the great road.'}},
        c8={'quipu': True}),
    'road': area(road(), ROAD_PEOPLE,
        name='The Inca road', sub='Tambos, terraces and a rope bridge', birds={'sprite': 'c8_bird', 'n': 2},
        scrolls=['Inca terraces climbed the steep slopes of the Andes, watered by a complex system of irrigation. The roads ran almost 2,500 miles, with rope bridges over gorges and rivers.',
                 'The Incas made no practical use of the wheel and had no writing. Yet they ruled an area of almost 3,000 miles. In the 1520s a civil war broke out between rival heirs.'],
        exits={'x': {'to': 'cuzco', 'at': 'x', 'travel': 'West along the road, back into Cuzco.'}},
        c8={'relay': {'tambos': TAMBOS, 'legs': RELAY_LEGS, 'path': [list(p) for p in ROAD], 'if': 'relay_on', 'done': 'relay_done'}}),
}


QUESTS = [
    {'id': 'tribute', 'title': 'Tribute by Canoe', 'steps': [
        {'text': 'Meet the tribute steward on the south quay', 'done': 'steward_met'},
        {'text': 'Load 3 bundles of mantles by canoe', 'done': 'mantles>=3'},
        {'text': 'Paddle to the palace storehouse', 'done': 'tribute_done'},
        {'text': 'Report to the tribute steward', 'done': 'steward_paid'}]},
    {'id': 'speaker', 'title': 'The Great Speaker', 'start': 'steward_met', 'steps': [
        {'text': 'Grind corn with the mother in the ward', 'done': 'metate_paid'},
        {'text': 'Pass the Jaguar Knight\'s test', 'done': 'knights_done'},
        {'text': 'Ask the courtier for an audience', 'done': 'humble'},
        {'text': 'Approach Moctezuma II', 'done': 'speaker_met'}]},
    {'id': 'gardens', 'title': 'The Floating Gardens', 'start': 'steward_met', 'steps': [
        {'text': 'Meet the farmer in the floating gardens', 'done': 'garden_met'},
        {'text': 'Build a chinampa, layer by layer', 'done': 'plot4'},
        {'text': 'Bring in four corn harvests', 'done': 'garden_paid'}]},
    {'id': 'origins', 'title': 'The Eagle and the Cactus', 'start': 'steward_met', 'steps': [
        {'text': 'Meet the priest of Tlaloc at the temple', 'done': 'priest_met'},
        {'text': 'Step through the tear by the temple', 'done': 'marsh_met'},
        {'text': 'Follow the eagle across the marsh', 'done': 'eagle_done'},
        {'text': 'Tell the Mexica elder', 'done': 'marsh_paid'}]},
    {'id': 'tula', 'title': 'Givers of Civilization', 'start': 'marsh_paid', 'steps': [
        {'text': 'Take the deeper tear to Tula', 'done': 'tula_met'},
        {'text': 'Push the 4 warrior columns home', 'done': 'columns_done'},
        {'text': 'Ask the lookout what he sees', 'done': 'tula_done'}]},
    {'id': 'inca', 'title': 'The Inca Road', 'start': 'steward_met', 'steps': [
        {'text': 'Take the east causeway rift to Cuzco', 'done': 'cuzco_met'},
        {'text': 'Knot the census with the quipu keeper', 'done': 'quipu_done'},
        {'text': 'Run the quipu tambo to tambo', 'done': 'relay_done'},
        {'text': 'Meet Huayna Capac in Cuzco', 'done': 'inca_met'}]},
    {'id': 'rift', 'title': 'The Stone Calendar', 'start': 'speaker_met', 'steps': [
        {'text': 'Collect 18 time shards', 'done': 'shards>=18'},
        {'text': 'Enter the rift on the temple steps', 'done': 'never'}]},
]
AREAS['cuzco']['enter'] = {'set': ['cuzco_met']}


# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

VOCAB = [
    ('Tenochtitlan', 'Aztec capital on two islands in Lake Texcoco, founded about 1325'),
    ('Mexica', 'Name the people of Tenochtitlan used for themselves, the Aztecs'),
    ('Toltecs', 'Militaristic people who ruled central Mexico from Tula until about 1150'),
    ('Tula', 'Toltec capital, founded about 968, with warrior statues as columns'),
    ('Aztlan', 'Place in the north where Aztec legend says their people once lived'),
    ('Nahuatl', 'Language of the Toltecs, also spoken by the Aztecs'),
    ('Chinampas', 'Floating gardens of weeds, mud and earth in cane frames on the lake'),
    ('Calpulli', 'Aztec clans that gave out land and raised labor and warriors'),
    ('Pipiltin', 'Aztec nobility that rose from leading calpulli families'),
    ('Pochteca', 'Aztec merchant class trading luxury goods over long distances'),
    ('Tlatelolco', 'Site of the great Aztec market, open every day'),
    ('Tlaloc', 'Mesoamerican god of rain, called Chac by the Maya'),
    ('Huitzilopochtli', 'Aztec tribal god, a sun warrior fighting the night'),
    ('Quetzalcoatl', 'Ancient Mesoamerican god of civilization'),
    ('Nezhualcoyotl', 'King of Texcoco who wrote hymns and poems about the gods'),
    ('Great Speaker', 'Ruler of Tenochtitlan, treated as a living god'),
    ('Moctezuma II', 'Aztec ruler from 1502 to 1520'),
    ('Flower wars', 'Battles staged so both sides could take captives for sacrifice'),
    ('Metate', 'Stone board on which women ground corn by hand'),
    ('Twantinsuyu', 'The Incas\' own name for their empire'),
    ('Pachacuti', 'Inca ruler from 1438 to 1471 who began the great conquests'),
    ('Topac Yupanqui', 'Inca ruler who conquered Chimor by seizing its irrigation'),
    ('Huayna Capac', 'Inca ruler from 1493 to 1527 who held the empire together'),
    ('Chimor', 'North coast kingdom of Peru, capital Chan-Chan, taken in 1465'),
    ('Split inheritance', 'Inca custom: a dead ruler\'s wealth served his mummy forever'),
    ('Ayllus', 'Andean clans that controlled the land of each community'),
    ('Curacas', 'Local lords kept in power by the Incas in return for loyalty'),
    ('Tambos', 'Inca way stations used as inns, storehouses and relay points'),
    ('Mita', 'Inca labor turns on state and religious lands and buildings'),
    ('Quipu', 'Inca knotted strings used to record numbers, like an abacus'),
    ('Huacas', 'Holy places in the Andes, such as mountains, stones and caves'),
    ('Yanas', 'Inca servants taken from their ayllus to serve for life'),
    ('Orejones', '"Big ears," Inca nobles who wore large ear spools'),
    ('Viracocha', 'Inca creator god, a favorite of Pachacuti'),
    ('Virgins of the Sun', 'Chosen women who served the Inca temples'),
    ('Cahokia', 'Large Mississippian town near present-day St. Louis'),
]

TIMELINE = [
    ('Toltecs build their capital, Tula', 968),
    ('The Toltec Empire falls', 1150),
    ('Tenochtitlan is founded', 1325),
    ('Incas settle around Cuzco', 1350),
    ('Aztecs become independent', 1428),
    ('Aztec alliance of three cities', 1434),
    ("Pachacuti's reign begins", 1438),
    ('Incas conquer Chimor', 1465),
    ("Pachacuti's reign ends", 1471),
    ('Isolation of the Americas ends', 1492),
    ("Huayna Capac's reign begins", 1493),
    ("Moctezuma II's reign begins", 1502),
    ('Europeans first see Tenochtitlan', 1520),
    ("Huayna Capac's reign ends", 1527),
]

REGIONS = [
    ('Chinampas', 'Aztec Mexico'), ('Calpulli', 'Aztec Mexico'), ('Pochteca', 'Aztec Mexico'), ('Tlatelolco market', 'Aztec Mexico'),
    ('Jaguar and Eagle Knights', 'Aztec Mexico'), ('Great Speaker', 'Aztec Mexico'), ('Flower wars', 'Aztec Mexico'),
    ('Quipu', 'Inca Andes'), ('Tambos', 'Inca Andes'), ('Mita labor', 'Inca Andes'), ('Royal mummies', 'Inca Andes'),
    ('Curacas', 'Inca Andes'), ('Rope suspension bridges', 'Inca Andes'), ('Temple of the Sun', 'Inca Andes'),
    ('Cahokia', 'North America'), ("Monk's Mound", 'North America'), ('Adobe pueblos', 'North America'),
    ('Iroquois', 'North America'), ('Mississippian towns', 'North America'),
]

CAUSE = [
    ('The Toltec Empire fell about 1150', 'Nomadic peoples moved into the central valley of Mexico'),
    ('The Aztecs were known as tough fighters', 'Lake cities hired them as mercenaries and allies'),
    ('Legend promised an eagle on a cactus', 'The Mexica settled on a marshy island in Lake Texcoco'),
    ('Some peoples surrendered to the Aztecs', 'They paid less tribute than peoples who fought'),
    ('Women had no mills, wheels or draft animals', 'They spent about six hours a day grinding corn'),
    ('Chinampas were narrow strips in the water', 'Water reached every plant and four corn crops a year grew'),
    ('Lake levels dropped after 1200', 'Chinampa building began again on a grand scale'),
    ('The empire grew through war', 'Warriors and priests gained power and status'),
    ('Nobles broke free of their calpulli', 'A class of laborers almost like serfs appeared'),
    ('A dead Inca kept his lands for his mummy', 'Each new Inca needed conquests to win new lands'),
    ('Topac Yupanqui seized Chimor\'s irrigation', 'The kingdom of Chimor fell to the Incas'),
    ('The Incas spread the Quechua language', 'Their huge empire was easier to hold together'),
    ('Sons of conquered chiefs studied in Cuzco', 'Local rulers stayed loyal to the Inca'),
    ('Tambos stood a day\'s walk apart', 'Relay runners carried messages across the empire'),
    ('The Incas had no writing system', 'They kept records on knotted quipu strings'),
    ('Royal multiple marriages made rival heirs', 'Civil war broke out in the 1520s'),
    ('Prairie grass was hard to farm without plows', 'The Great Plains were only sparsely settled'),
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
            'anim': 'ch8/lake',
            'bg': 'lake',
            'time': 'dawn',
            'title': 'About 1325',
            'sub': 'Lake Texcoco',
            'cam': {'from': [160, 100, 1.3], 'to': [320, 100, 1.2], 'dur': 10000},
            'actors': [
                {
                    'sprite': 'c8_mexica',
                    'x': 60,
                    'id': 'walk',
                    'row': 6,
                    'gap': 28,
                    'back': True,
                    'from': 'left',
                },
                {'sprite': 'c8_cactus_eagle', 'x': 380, 'id': 'sign', 'scale': 2},
            ],
            'lines': [
                {
                    'text': 'About ten thousand wanderers reach a great lake in central Mexico. Their neighbors distrust them. Their legend gives them hope.',
                },
                {
                    'text': 'An eagle on a cactus, with a serpent in its beak. Here, on a marshy island, they will build a city.',
                    'do': [
                        {'at': 0, 'do': 'move', 'who': 'walk*', 'x': 200, 'dur': 2600},
                        {'at': 800, 'do': 'emote', 'who': 'walk0', 'mark': '!'},
                    ],
                },
            ],
        },
        {
            'anim': 'ch8/city',
            'bg': 'aztec',
            'time': 'dusk',
            'title': 'About 1510',
            'sub': 'Tenochtitlan',
            'cut': 'wipe',
            'cam': {'from': [240, 104, 1.0], 'to': [240, 96, 1.2], 'dur': 9000},
            'actors': [
                {'sprite': 'c8_templo', 'x': 240, 'id': 'temple', 'scale': 1.6, 'back': True},
                {'sprite': 'c8_speaker', 'x': 170, 'id': 'speaker'},
                {'sprite': 'c8_jaguar', 'x': 300, 'id': 'j', 'flip': True},
                {'sprite': 'c8_eagleknight', 'x': 340, 'id': 'e', 'flip': True},
            ],
            'lines': [
                {
                    'text': 'Two centuries later the swamp is a city of 150,000, as large as Paris. Canals, causeways, palaces, and the Great Temple above it all.',
                },
                {
                    'text': 'Tribute pours in from the whole of central Mexico. Moctezuma II rules as a living god.',
                },
                {
                    'text': 'Then the great stone calendar begins to shake. The priests whisper that the world has ended four times before.',
                    'do': [
                        {'at': 0, 'do': 'shake', 'amt': 0.01, 'dur': 1400},
                        {'at': 400, 'do': 'flash', 'color': 13220095},
                        {'at': 500, 'do': 'emote', 'who': 'speaker', 'mark': '?'},
                    ],
                },
            ],
        },
        {
            'anim': 'ch8/quay',
            'bg': 'rift',
            'cut': 'fade',
            'cam': {'from': [240, 100, 1.1], 'to': [240, 92, 1.2], 'dur': 5000},
            'props': [{'kind': 'rift', 'x': 240, 'id': 'rift', 'y': 82, 'open': True}],
            'actors': [
                {'sprite': 'hero_knight', 'x': 150, 'hidden': False},
                {'sprite': 'hero_archer', 'x': 210, 'hidden': False},
                {'sprite': 'hero_mage', 'x': 270, 'hidden': False, 'flip': True},
                {'sprite': 'hero_healer', 'x': 330, 'hidden': False, 'flip': True},
            ],
            'beats': [{'at': 600, 'do': 'hop', 'who': 'hero*'}],
            'lines': [
                {
                    'text': 'The heroes tumble out of the rift onto a quay in Tenochtitlan. A tribute steward is already frowning at them.',
                },
            ],
        },
    ],
    'outro': [
        {
            'anim': 'ch8/still',
            'bg': 'aztec',
            'time': 'dusk',
            'title': 'The stone is still',
            'sub': 'Tenochtitlan',
            'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 9000},
            'actors': [
                {'sprite': 'c8_templo', 'x': 240, 'id': 'temple', 'scale': 1.6, 'back': True},
                {'sprite': 'c8_priest2', 'x': 200, 'id': 'p'},
                {'sprite': 'c8_speaker', 'x': 280, 'id': 's', 'flip': True},
            ],
            'lines': [
                {'text': 'The calendar stone settles back onto its base. The fifth world goes on, for now.'},
                {
                    'text': 'Far to the south, the Inca runners keep running. Two great empires, and neither knows the other exists.',
                    'do': [{'at': 0, 'do': 'grade', 'time': 'night', 'dur': 3000}],
                },
            ],
        },
        {
            'anim': 'ch8/isolation',
            'bg': 'ocean',
            'time': 'dusk',
            'title': '1492',
            'sub': 'The end of isolation',
            'cut': 'wipe',
            'cam': {'from': [320, 108, 1.2], 'to': [240, 104, 1.0], 'dur': 6000},
            'lines': [
                {
                    'text': 'For thousands of years the Americas developed on their own. In 1492 that isolation ends, with disastrous results.',
                    'do': [{'at': 0, 'do': 'shake', 'amt': 0.006, 'dur': 900}],
                },
                {
                    'text': 'In 1520 the first Europeans walk the causeways into Tenochtitlan. They cannot believe what they see.',
                },
            ],
        },
        {
            'anim': 'ch8/closed8',
            'bg': 'rift',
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
            'lines': [{'text': 'The rift closes behind the heroes. Somewhere, a quipu keeper ties one more knot.'}],
        },
    ],
}

CHAPTER = {
    'id': 'ch8-americas',
    'title': 'Chapter 8: The Americas',
    'boss': {'name': 'The Stone Calendar, Waking', 'hp': 2200, 'sprite': 'c8_stone',
             'bullets': {'rain': 'c8_petal', 'side': 'c8_blade', 'aimed': 'c8_plume', 'fan': 'c8_cacao'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'The Americas', 'start': 'tenoch', 'shardsNeeded': 18, 'zoom': 1.5, 'music': 'americas',
        'gateAt': 'the steps of the Great Temple', 'module': 'chapters/ch8/mod.js',
        'intro': 'Find 18 time shards to open the rift. Start with the tribute steward beside you on the quay. Press J for your journal.',
        'quests': QUESTS, 'areas': AREAS},
}
INDEX = {'id': CHAPTER['id'], 'title': CHAPTER['title'], 'subtitle': 'Aztecs, Incas, a world apart', 'file': OUT,
         'number': 8, 'years': '968 - 1527', 'color': '#3fc2a8'}


# ==========================================================================
# Checks
# ==========================================================================

BANNED = re.compile('[;—–]')
CODE_KEYS = ('sprite', 'to', 'at', 'as', 'if', 'mod', 'id', 'showIf', 'hideIf', 'module', 'start', 'kind', 'done', 'item', 'bg',
             'time', 'weather', 'cut', 'do', 'side', 'mark', 'prop', 'map', 'who')


def player_text():
    """Every string a player can read."""
    out = []

    def walk(o, key=''):
        if isinstance(o, str):
            if key not in CODE_KEYS: out.append(o)
        elif isinstance(o, dict):
            for k, v in o.items():
                if k in ('map', 'decor', 'path', 'perches', 'start', 'sockets', 'tambos', 'stages'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


def check():
    errs = []
    flags_set = {'never', 'carrying', 'hold_cane', 'hold_weeds', 'hold_mud', 'hold_willow', 'metate_won', 'harvest_won', 'quipu_won', 'eagle_done', 'columns_done', 'relay_done', 'relay_on',
                 'tribute_done', 'mantles', 'plot1', 'plot2', 'plot3', 'plot4', 'land1', 'land2', 'land3'}
    flags_used = set()

    def note_do(do):
        for f in (do or {}).get('set', []): flags_set.add(f)
        for f in (do or {}).get('add', {}): flags_set.add(f)

    def note_if(conds):
        for c in ([conds] if isinstance(conds, str) else conds or []):
            flags_used.add(re.split('>=|<', c.lstrip('!'))[0])

    def line_ok(where, line, limit=165):
        if len(line) > limit: errs.append(f'{where}: line too long ({len(line)}): {line[:50]}')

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
        for d in a['c8']['decor']:
            if len(d) > 3 and 'if' in d[3]: note_if(d[3]['if'])
        for n in a['c8']['people']:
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
    for t, r in REGIONS:
        if len(t) > 26 or len(r) > 16: errs.append(f'region too long: {t}')
    for c, e in CAUSE:
        if len(c) > 62 or len(e) > 75: errs.append(f'cause/effect too long: {c} -> {e}')
    if len({y for _, y in TIMELINE}) < 5: errs.append('timeline needs 5 distinct years')
    for s in player_text():
        if BANNED.search(s): errs.append(f'em dash or semicolon in: {s[:60]}')

    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c8']['people']} for aid, a in AREAS.items()}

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
        for n in a['c8']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c8 = a['c8']

        def walk_ok(what, x, y):
            if (aid, x, y) not in seen: errs.append(f'{aid}: {what} not walkable at {x},{y}')
        if 'canoe' in c8:
            cn = c8['canoe']
            rows = a['map']
            for x, y in [cn['board'], cn['store']] + [l['at'] for l in cn['landings']]:
                if rows[y][x] != '~': errs.append(f'{aid}: canoe spot {x},{y} is not water')
            walk_ok('dock', *cn['land'])
            # every landing and the store must be joined by water to the dock
            wet, q = set(), deque([tuple(cn['board'])])
            while q:
                x, y = q.popleft()
                if (x, y) in wet or not (0 <= y < len(rows) and 0 <= x < len(rows[0])) or rows[y][x] not in '~v': continue
                wet.add((x, y))
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): q.append((x + dx, y + dy))
            for x, y in [cn['store']] + [l['at'] for l in cn['landings']]:
                if (x, y) not in wet: errs.append(f'{aid}: canoe cannot reach {x},{y}')
        if 'plot' in c8: walk_ok('plot edge', *c8['plot']['at'])
        if 'eagle' in c8:
            for x, y in c8['eagle']['perches']: walk_ok('eagle perch', x, y + 1)
        if 'columns' in c8:
            for x, y in c8['columns']['start'] + c8['columns']['sockets']: walk_ok('column spot', x, y)
        if 'relay' in c8:
            for x, y in c8['relay']['tambos']: walk_ok('tambo', x, y)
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
    old = next((c for c in idx['chapters'] if c['id'] == CHAPTER['id']), None)
    if old: old.update(INDEX)    # keep its place in the list
    else: idx['chapters'].append(INDEX)
    with open('data/chapters/index.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(idx, f, ensure_ascii=False, indent=2)
        f.write('\n')
    earned = sum(1 for a in AREAS.values() for n in a['c8']['people'] for t in n['talk']
                 for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}] if d.get('shards'))
    scrolls = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote {OUT} ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {scrolls} map shards + {earned} earned)')


if __name__ == '__main__':
    main()
