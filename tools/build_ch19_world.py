"""Builds data/chapters/ch19-consolidation-of-latin-america.json.

Every place, person, event and fact follows Chapter 19, "The Consolidation of
Latin America, 1810-1920" (Stearns, World Civilizations: The Global Experience,
8th ed.): the Atlantic revolutions and Hidalgo's revolt, Bolivar and San Martin,
Brazil's own road, caudillos, liberals and conservatives, Juarez and Maximilian,
Argentina's port and pampas, Brazil's coffee and abolition, the great export
boom and the United States in the Caribbean and Panama. The wording is our own.

    python tools/build_ch19_world.py        (add -v to print the maps)

The chapter brings its own art and gameplay in src/chapters/ch19/ (world.module).
The "c19" block of each area is read only by that code:
  decor     [sprite, x, y, opt?]  big pictures (their footprint is marked X here)
  people    NPC defs placed by the mod (same fields as "npcs", plus "at")
  stations  places you carry a load to (gold ring and a label)

This script writes only the chapter file. It does not touch index.json.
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
OUT = 'ch19-consolidation-of-latin-america.json'
NEED = 18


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

    def border(self, ch, bottom=True):
        self.rect(0, 0, self.w, 1, ch)
        self.rect(0, 0, 1, self.h, ch)
        self.rect(self.w - 1, 0, 1, self.h, ch)
        if bottom: self.rect(0, self.h - 1, self.w, 1, ch)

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


def voice(name, sprite, key, gate, counter, first, again, note):
    """One of three people to hear out. Counts once toward `counter`."""
    return NPC(name, sprite, [
        T(first, [gate, '!la_seen_' + key], True, {'set': ['la_seen_' + key], 'add': {counter: 1}, 'note': note}),
        T(again),
    ])


# ==========================================================================
# 1. Mexico, 1810: Father Hidalgo calls for revolt
# ==========================================================================

def hidalgo():
    m = Map(44, 30, '.')
    m.border('C')
    m.rect(0, 0, 44, 6, 'M')                       # sky and far hills
    m.put(43, 13, 'p'); m.put(43, 14, 'p')
    # a paved plaza closed in by the church and painted houses
    m.rect(6, 12, 33, 7, '_')
    m.rect(39, 13, 4, 2, ','); m.rect(1, 13, 5, 2, ',')
    m.rect(21, 19, 3, 10, ',')
    m.deco('c19_church', 22, 12, half=4, up=4)
    for spr, x in (('c19_h0', 8), ('c19_h1', 14), ('c19_h2', 30), ('c19_h3', 36)): m.deco(spr, x, 12, half=2, up=3)
    m.put(15, 15, 'F')
    m.put(12, 17, 'N'); m.put(31, 17, 'N')
    for spr, x, y in (('c19_h2', 9, 24), ('c19_h0', 35, 23), ('c19_h1', 29, 27)): m.deco(spr, x, y, half=2, up=2)
    m.rect(1, 20, 17, 1, '~'); m.rect(4, 20, 2, 1, 'v'); m.rect(15, 20, 2, 1, 'v')
    for x, y in ((3, 25), (15, 25), (17, 23), (4, 28), (14, 28)): m.deco('c19_corn', x, y, half=1)
    for x, y in ((2, 11), (41, 11), (2, 17), (40, 19), (27, 22), (17, 27), (40, 27)): m.deco('c19_maguey', x, y)
    for x, y in ((41, 17), (26, 25)): m.put(x, y, 'K')
    for x, y in ((18, 21), (26, 20), (38, 16)): m.deco('c19_tuft', x, y, solid=False)
    m.who('hidalgo', 24, 13); m.who('creole', 18, 14); m.who('sailor', 9, 15); m.who('student', 28, 14)
    m.who('official', 33, 15); m.who('villager', 17, 19); m.who('woman', 27, 18)
    m.put(2, 7, '*'); m.put(41, 27, '*'); m.put(2, 28, '*')
    m.put(22, 14, '@')
    return m


HIDALGO_PEOPLE = {
    'hidalgo': NPC("Father Hidalgo", 'c19_hidalgo', [
        T(["I am Father Miguel de Hidalgo, a priest. Some leading Creoles and I have plotted against Spain.",
           "Now I am calling on the American Indians and mestizos of my region to help us.",
           "But why is all this happening now? Three people in this plaza carry news from far away. Hear them out, then come back."],
          ['!la_hid_met'], True, {'set': ['la_hid_met'], 'note': 'In 1810 the priest Father Miguel de Hidalgo, one of a group of Creole plotters in Mexico, called on the American Indians and mestizos of his region to rise against Spain.'}),
        T(["So you have heard the news of the Atlantic world. The Creole by the fountain likes to test people on it. Go and see him."],
          ['la_news>=3', '!la_sparks_played'], True),
        T(["Revolutions in North America, France and Haiti, and a Spain with no clear king. That is why now.",
           "Take this. It fell out of the sky over my church, and I think it was meant for you."],
          ['la_sparks_played', '!la_sparks_won'], True,
          {'set': ['la_sparks_won'], 'shards': 1, 'note': 'Four outside events shaped Latin American independence: the American Revolution, the French Revolution, the slave rebellion that made Haiti, and the French invasion of Spain and Portugal.'}),
        T(["Three people with news: the sailor, the student and the royal official."], ['la_hid_met', 'la_news<3']),
        T(["The road east leads on through time. Others are fighting for independence far to the south."]),
    ]),
    'creole': NPC("Creole Plotter", 'c19_creole', [
        T(["We Creoles are whites born here in America. We have begun to question how Spain runs things.",
           "You have heard the news from abroad? So has all of New Spain. Ring the Father's bell and see who answers."],
          ['la_news>=3', '!la_sparks_played'], True, {'mod': 'game:sparks'}),
        T(["Hear the three with news first. Then we ring the bell."], ['la_hid_met', 'la_news<3']),
        T(["The square is full. Go and speak with Father Hidalgo."], ['la_sparks_played', '!la_sparks_won']),
        T(["Between us, many Creoles fear a rising of the poor more than they want independence. I hope the Father knows what he is doing."]),
    ]),
    'sailor': voice("Sailor from the Caribbean", 'c19_sailor', 'sailor', 'la_hid_met', 'la_news',
        ["News from St. Domingue, France's great sugar colony. In 1791 the slaves rose up, led by Toussaint L'Ouverture.",
         "France, England and Spain all failed to take the island back. In 1804 it became the free republic of Haiti."],
        ["Planters call Haiti a nightmare. Slaves and free people of color call it hope. Same island."],
        "In 1791 the slaves of St. Domingue rebelled under Toussaint L'Ouverture. In 1804 the independent republic of Haiti was proclaimed. Elites feared it, and slaves saw it as a symbol of hope."),
    'student': voice("Student", 'c19_student', 'student', 'la_hid_met', 'la_news',
        ["From 1775 to 1783 the colonies in North America broke away from their mother country. So it can be done!",
         "Then came France in 1789. Liberty, equality, fraternity. The Creoles liked that, until the French killed their king."],
        ["The Creole elites turned against the French Revolution when it grew radical. Killing a king was too much for them."],
        'The American Revolution of 1775 to 1783 was a model of how colonies could break away. The French Revolution of 1789 stirred interest, but Creole elites rejected it as it grew more radical.'),
    'official': voice("Royal Official", 'c19_official', 'official', 'la_hid_met', 'la_news',
        ["Terrible news. In 1808 the French marched into Spain. Napoleon made his own brother king!",
         "A central junta rules in the name of the real king, Ferdinand. Now juntas are popping up here too. Who is the rightful ruler? Nobody knows."],
        ["In Caracas, Bogota and Mexico, local elites say they rule for King Ferdinand. Really they rule for themselves."],
        "France invaded Spain in 1808 and Napoleon made his brother king. Juntas ruled in the deposed King Ferdinand's name, and by 1810 the colonies faced a crisis over who the legitimate ruler was."),
    'villager': NPC("Mestizo Farmer", 'c19_farmer', [
        T(["New taxes, new rules, every year. The government's hand gets heavier and heavier.",
           "Rich or poor, everybody here resents it. But the rich are scared to ask people like me for help."],
          ['!la_farmer_met'], True, {'set': ['la_farmer_met'], 'note': 'New taxes and reforms in the 1700s made most people resent the government. But early independence movements failed because the upper classes feared arming the Indian, mestizo and mulatto masses.'}),
        T(["You have been listening. Tell me what a word means, and I will give you something I dug up in my field."], ['la_farmer_met', '!la_farmer_quiz'], True,
          quiz=Q('vocab', ["That is it. Here, it was under my maize."], {'set': ['la_farmer_quiz'], 'shards': 1}, "Not quite. Ask around and try me again.")),
        T(["Father Hidalgo asked us to join him. So here I am, with my hoe."]),
    ]),
    'woman': NPC("Townswoman", 'c19_townswoman', [
        T(["Do not think this is only men's work. Women are joining the fight for independence too.",
           "Some take up arms. Some help the rebels in secret."],
          ['!la_woman_met'], True, {'set': ['la_woman_met'], 'note': 'Many women took an active part in the independence movements. Some took up arms or aided the insurgent forces.'}),
        T(["When this is over, I wonder if they will let us vote. I would not bet my shawl on it."]),
    ]),
}

# ==========================================================================
# 2. The Andes, 1817: San Martin crosses to Chile
# ==========================================================================

def andes():
    m = Map(44, 30, '.')
    m.border('M')
    m.rect(0, 0, 44, 7, 'M')                       # sky and the high range
    m.rect(1, 7, 42, 2, 'H')                       # the cliff over the road
    m.rect(1, 9, 42, 2, ',')                       # a narrow ledge
    m.rect(1, 12, 42, 4, '~')                      # the gorge
    for x in (8, 30): m.rect(x, 12, 2, 4, 'v')     # two rope bridges
    for y in (9, 10): m.put(0, y, 'x'); m.put(43, y, 'p')
    for x, y in ((6, 19), (13, 19), (39, 19)): m.deco('c19_tent', x, y, half=1, up=1)
    m.deco('c19_fire', 10, 21)
    m.deco('c19_cannon', 25, 18, half=1)
    m.deco('c19_banner', 22, 19)
    m.deco('c19_packs', 9, 26, half=1)
    m.deco('c19_mules', 33, 24, half=2, up=1)
    for x, y in ((3, 28), (23, 27), (41, 28)): m.deco('c19_crag', x, y, half=2, up=2)
    m.deco('c19_crag', 16, 24, half=2, up=2)
    for x, y in ((3, 11), (19, 11), (26, 11), (40, 11), (5, 17), (28, 22), (37, 27), (12, 28)): m.put(x, y, 'K')
    for x, y in ((2, 22), (36, 17), (21, 25)): m.put(x, y, 'T')
    for x, y in ((11, 17), (30, 19), (19, 25), (36, 22), (7, 23)): m.deco('c19_snow', x, y, solid=False)
    m.who('sanmartin', 19, 19); m.who('quarter', 12, 26); m.who('scout', 27, 19); m.who('porteno', 3, 20)
    m.who('messenger', 36, 20); m.who('chilean', 39, 23); m.who('brazilian', 19, 27)
    m.put(2, 17, '*'); m.put(41, 25, '*'); m.put(6, 28, '*')
    return m


ANDES_PEOPLE = {
    'sanmartin': NPC("Jose de San Martin", 'c19_sanmartin', [
        T(["I am Jose de San Martin. I was born in Argentina and once served in the army of Spain. Now I fight for independence.",
           "My army is crossing the Andes to help the revolutionaries in Chile.",
           "We march soon. Carry three packs from the quartermaster to the mule train, would you?"],
          ['!la_sm_met'], True, {'set': ['la_sm_met'], 'note': 'Jose de San Martin, born in Argentina, had served in the Spanish army before joining the fight for independence. From Argentina his armies crossed the Andes to help free Chile in 1817 and 1818.'}),
        T(["The mules are loaded. Over these mountains lies Chile, and after Chile we look north to Peru.",
           "This was caught on my tent this morning. Take it. Then ride with my scout, he has news of the other leaders."],
          ['la_packs_done', '!la_packs_won'], True,
          {'set': ['la_packs_won'], 'shards': 1, 'note': 'After winning in Chile, the patriot forces looked north. Peru was still under Spanish control, and its upper class was deeply conservative.'}),
        T(["Three packs, from the quartermaster to the mule train."], ['la_sm_met', '!la_packs_done']),
        T(["I speak and act for independence. What kind of governments come after, others will have to settle."]),
    ]),
    'quarter': NPC("Quartermaster", 'c19_quarter', [
        T(["For the mules? Here is a pack. It is a long way up, so breathe slowly."], ['la_sm_met', '!la_packs_done', '!la_carrying'], True, {'mod': 'carry:pack'}),
        T(["One pack at a time. The mules are over to the east."], ['la_sm_met', '!la_packs_done', 'la_carrying']),
        T(["Rebel forces all over South America are slowly turning into real armies. It takes a lot of packing."]),
    ]),
    'scout': NPC("Army Scout", 'c19_scout', [
        T(["I carry word between the armies. Bolivar in the north, San Martin here, and in Brazil a prince named Pedro.",
           "The general needs someone to lead a column over the pass. Watch the food, the men and their spirit."],
          ['la_packs_won', '!la_riders_played'], True, {'mod': 'game:riders'}),
        T(["You brought them down into Chile. By 1825 all of Spanish South America will be free, mark my words.",
           "Here. I found it glowing in the snow."],
          ['la_riders_played', '!la_riders_won'], True,
          {'set': ['la_riders_won'], 'shards': 1, 'note': "San Martin's forces entered Peru, and royalist forces were beaten in battles such as Ayacucho in 1824. By 1825 all of Spanish South America had won its political independence."}),
        T(["Help the general with his packs first."], ['!la_packs_won']),
        T(["The pass east leads down out of the mountains, and on through the years."]),
    ]),
    'porteno': NPC("Porteno Merchant", 'c19_porteno', [
        T(["I am a porteno, a man of Buenos Aires. Our port is booming, and Spain's trade rules choke it.",
           "We chose to rule ourselves in 1810. In 1816 the United Provinces of the Rio de la Plata declared independence."],
          ['!la_porteno_met'], True, {'set': ['la_porteno_met'], 'note': 'The people of Buenos Aires, called portenos, resented Spanish trade restrictions. They opted for autonomy in 1810, and in 1816 the United Provinces of the Rio de la Plata declared independence.'}),
        T(["United Provinces, we call it. Paraguay declared its own independence in 1813. Not so united."]),
    ]),
    'messenger': NPC("Messenger from the North", 'c19_messenger', [
        T(["I ride for Simon Bolivar, a wealthy Creole officer who leads the revolt in the north. It began in Caracas in 1810.",
           "In 1815 he was in exile in Jamaica. He wrote a famous letter there. He wants republics, not kings."],
          ['!la_mess_met'], True, {'set': ['la_mess_met'], 'note': "Simon Bolivar, a wealthy Creole officer, led the revolt in northern South America. In his Jamaica Letter of 1815 he called for republican government and rejected monarchy."}),
        T(["You know why things turned out as they did? Answer me, and I will hand over what I found on the trail."], ['la_mess_met', '!la_mess_quiz'], True,
          quiz=Q('cause', ["Good head on you. Here, it is yours."], {'set': ['la_mess_quiz'], 'shards': 1}, "No. Think about it and ask me again.")),
        T(["Men keep trying to crown Bolivar king. He keeps saying no."]),
    ]),
    'chilean': NPC("Chilean Patriot", 'c19_chilean', [
        T(["We Chileans have been waiting for this army. With San Martin's men beside ours, the royalists cannot hold.",
           "Odd, is it not? The rich old centers like Peru cling to Spain. The backwaters break away first."],
          ['!la_chil_met'], True, {'set': ['la_chil_met'], 'note': 'Independence ran in the reverse order of the conquest. Former secondary areas such as Argentina and Venezuela broke away first. The old colonial centers in Peru and Bolivia were among the last.'}),
        T(["Cuba and Puerto Rico stay loyal. They fear slave rebellion, and big Spanish garrisons sit on them."]),
    ]),
    'brazilian': NPC("Traveler from Rio", 'c19_brazilian', [
        T(["In Brazil we got a king instead of a war. When the French invaded Portugal in 1807, the whole royal court sailed to Rio de Janeiro.",
           "British ships protected them. Now Rio is the capital of the Portuguese empire. We even have printing presses and a public library."],
          ['!la_braz_met'], True, {'set': ['la_braz_met'], 'note': 'When French troops invaded Portugal in 1807, the royal family and court fled to Rio de Janeiro under British protection. Brazil was raised to equal status with Portugal and its ports were opened.'}),
        T(["Our ports are open to world trade at last. English ships everywhere. The planters are delighted."]),
    ]),
}

# ==========================================================================
# 3. Mexico, 1867: Juarez and Maximilian
# ==========================================================================

def mexico():
    m = Map(44, 30, '.')
    m.border('C')
    m.rect(0, 0, 44, 4, 'M')                       # sky and volcanoes
    for y in (13, 14): m.put(0, y, 'x'); m.put(43, y, 'p')
    m.rect(1, 13, 42, 2, ',')
    m.rect(1, 15, 42, 1, '_')
    # the president's office and its patio
    m.rect(3, 9, 18, 4, '_')
    m.deco('c19_palace', 10, 9, half=5, up=4)
    m.deco('c19_desk', 17, 11, half=1)
    for x in (3, 20): m.put(x, 10, 'J')
    # the Hill of Bells: a high terrace with one stair
    m.rect(26, 4, 17, 7, 'd')
    m.rect(26, 11, 17, 2, 'H'); m.rect(30, 11, 3, 2, 's')
    m.deco('c19_hillwall', 36, 7, half=4, up=1)
    m.deco('c19_bell', 29, 7, up=1)
    # a painted street to the south
    m.rect(21, 16, 3, 13, ',')
    for spr, x in (('c19_h1', 6), ('c19_h2', 13), ('c19_h0', 30), ('c19_h3', 39)): m.deco(spr, x, 18, half=2, up=2)
    m.deco('c19_h3', 15, 26, half=2, up=2)
    m.deco('c19_chapel', 34, 24, half=2, up=3)
    for x, y in ((28, 22), (28, 27), (40, 26)): m.deco('c19_corn', x, y, half=1)
    for x, y in ((2, 17), (25, 6), (27, 10), (41, 10), (4, 24), (25, 27), (2, 27)): m.deco('c19_maguey', x, y)
    for x, y in ((23, 6), (11, 28), (38, 27)): m.put(x, y, 'K')
    for x, y in ((18, 21), (31, 27), (6, 26)): m.deco('c19_tuft', x, y, solid=False)
    m.who('juarez', 13, 11); m.who('envoy', 24, 12); m.who('lawyer', 18, 17); m.who('priest', 34, 25)
    m.who('veteran', 25, 20); m.who('peasant', 9, 23); m.who('maximilian', 34, 9); m.who('guard', 39, 9)
    m.put(2, 5, '*'); m.put(41, 28, '*'); m.put(24, 5, '*')
    return m


MEXICO_PEOPLE = {
    'juarez': NPC("Benito Juarez", 'c19_juarez', [
        T(["I am Benito Juarez. I was born a poor Zapotec Indian. I studied law, became governor of my state, and now I am president.",
           "France put a foreign prince on a throne here. Now he is my prisoner, and all Europe begs me to spare him.",
           "The envoy on the road has their letters. Bring three to my desk. I will read every one."],
          ['!la_jua_met'], True, {'set': ['la_jua_met'], 'note': "Benito Juarez, a Zapotec Indian of humble origins, got a legal education, became governor of his state and then Mexico's leading liberal politician."}),
        T(["I have read them. I cannot bring myself to meet the man, or I might change my mind.",
           "For the good of my country, he will not be spared. Other nations must learn to keep their hands off Mexico.",
           "Take this. Then hear the lawyer and the priest in the village. They have fought over Mexico's future for years."],
          ['la_letters_done', '!la_letters_won'], True,
          {'set': ['la_letters_won'], 'shards': 1, 'note': "Many calls for clemency reached Juarez's desk, but he refused to spare Maximilian. The execution in 1867 was a warning to other nations that Mexico would remain independent."}),
        T(["Three letters, from the envoy on the road to my desk."], ['la_jua_met', '!la_letters_done']),
        T(["I believe in the rule of law, with no special privileges for the church or the army."]),
    ]),
    'envoy': NPC("Envoy from Europe", 'c19_envoy', [
        T(["A plea for mercy, with a royal seal. Take it to the president's desk. Gently, please."], ['la_jua_met', '!la_letters_done', '!la_carrying'], True, {'mod': 'carry:letter'}),
        T(["You already hold one. The desk is beside his office."], ['la_jua_met', '!la_letters_done', 'la_carrying']),
        T(["Empress Carlota is traveling all over Europe to plead for her husband. He has blood ties to every royal house there."]),
    ]),
    'lawyer': NPC("Liberal Lawyer", 'c19_lawyer', [
        T(["Our revolt, La Reforma, began in 1854. Our constitution of 1857 cut back the privileges of the army and the church.",
           "The priest over there wanted none of it. Can you tell a liberal idea from a conservative one? Sort them out."],
          ['la_letters_won', '!la_sides_played'], True, {'mod': 'game:sides'}),
        T(["You know both sides now. That is more than most of our presidents managed.",
           "Here. I kept it as a paperweight, but you need it more."],
          ['la_sides_played', '!la_sides_won'], True,
          {'set': ['la_sides_won'], 'shards': 1, 'note': 'La Reforma, the liberal revolt, began in 1854. The constitution of 1857 limited military and clerical privileges and put church property up for sale.'}),
        T(["See the president first. He has a job for you."], ['!la_letters_won']),
        T(["We liberals dream of a secular society. We look to the United States and France as models."]),
    ]),
    'priest': NPC("Conservative Priest", 'c19_priest', [
        T(["Society is like a body. The church, the guilds, the villages are its parts, and each must do its work.",
           "The liberals attacked the church, so there was civil war. When we were losing, we asked Napoleon III of France to step in."],
          ['!la_priest_met'], True, {'set': ['la_priest_met'], 'note': 'Conservatives saw society as organic, like a body whose parts each had a role, and defended the church. Losing the civil war, they persuaded Napoleon III of France to intervene.'}),
        T(["And then the emperor they sent kept the liberal laws! We conservatives could hardly believe it."]),
    ]),
    'veteran': NPC("Old Soldier", 'c19_veteran', [
        T(["I marched for General Santa Anna, the caudillo who ran our politics for years. Texas broke away from us in 1836.",
           "Then came war with the United States, 1846 to 1848. The treaty of Guadalupe-Hidalgo took about half our land."],
          ['!la_vet_met'], True, {'set': ['la_vet_met'], 'note': 'Santa Anna was a typical caudillo. Texas declared independence in 1836. After the Mexican-American War of 1846 to 1848, the Treaty of Guadalupe-Hidalgo gave the United States about half of Mexico.'}),
        T(["An old soldier remembers his dates. Do you? Get it right and I will give you my lucky charm."], ['la_vet_met', '!la_vet_quiz'], True,
          quiz=Q('timeline', ["Ha! Sharper than my sergeant. Here."], {'set': ['la_vet_quiz'], 'shards': 1}, "Wrong. Come back and try again.")),
        T(["Half the land gone, but less than 5 percent of our people lived there. Still, it hurt."]),
    ]),
    'peasant': NPC("Landless Peasant", 'c19_peasant', [
        T(["The reform laws made our village sell its shared lands. They hoped we would each buy a little farm.",
           "Speculators and big landowners bought it all instead. Good intentions, and now I own nothing."],
          ['!la_peas_met'], True, {'set': ['la_peas_met'], 'note': 'La Reforma forced the sale of Indian communal lands, hoping to create small farmers. Speculators and big landowners bought them instead. By 1910 about half of rural Mexicans were landless.'}),
        T(["They wanted a nation of small farmers. They got bigger big farms."]),
    ]),
    'maximilian': NPC("Maximilian", 'c19_maximilian', [
        T(["I am Maximilian von Habsburg, an Austrian archduke. Napoleon III told me the Mexican people were waiting for me.",
           "They were not. I tried to bring reforms. I even asked Juarez to join my government. He refused."],
          ['!la_max_met'], True, {'set': ['la_max_met'], 'note': 'French troops landed in 1862, and Maximilian von Habsburg, an Austrian archduke, was persuaded to take the throne of Mexico. He meant well but had been misled about how Mexicans felt.'}),
        T(["When the French troops went home, everything crumbled. Whatever comes, long live Mexico."]),
    ]),
    'guard': NPC("Republican Soldier", 'c19_guard', [
        T(["The French landed in 1862 and took the capital. The United States was too busy with its own civil war to object.",
           "Now the French are gone, and their emperor is ours. Most of us saw him as an insult from the start."],
          ['!la_guard_met'], True, {'set': ['la_guard_met'], 'note': "French troops and the United States' distraction with its own civil war let Maximilian rule. When the French withdrew, his regime crumbled, and he was captured with his loyal generals."}),
        T(["Hundreds of thousands died in these civil wars. I just want to go home."]),
    ]),
}

# ==========================================================================
# 4. Buenos Aires, 1890: the port and the pampas
# ==========================================================================

def buenosaires():
    m = Map(44, 30, '_')
    m.border('H', bottom=False)
    m.put(0, 13, 'x'); m.put(0, 14, 'x'); m.put(43, 13, 'p'); m.put(43, 14, 'p')
    m.deco('c19_customs', 22, 6, half=5, up=4)
    m.deco('c19_townhouse', 8, 6, half=3, up=3)
    m.deco('c19_cafe', 36, 6, half=3, up=3)
    m.put(22, 10, 'F')
    for spr, x in (('c19_b0', 5), ('c19_b1', 11), ('c19_b2', 33), ('c19_b0', 39)): m.deco(spr, x, 11, half=2, up=2)
    for x, y in ((15, 3), (29, 3), (2, 9), (41, 9)): m.put(x, y, 'J')
    for x, y in ((14, 9), (30, 9), (5, 15), (38, 15)): m.deco('c19_lamp', x, y)
    # the quay
    m.rect(1, 17, 42, 2, ','); m.rect(1, 19, 42, 3, 'v')
    m.rect(0, 22, 44, 8, '~'); m.rect(1, 22, 19, 1, 'E'); m.rect(23, 22, 20, 1, 'E')
    m.rect(20, 22, 3, 5, 'v')
    m.deco('c19_steamer', 31, 27, half=5, up=3)
    m.deco('c19_sailship', 8, 28, half=4, up=3)
    m.deco('c19_beefcrates', 6, 19, half=1)
    m.deco('c19_cattle', 37, 19, half=2, up=1)
    m.deco('c19_woolbales', 27, 20, half=1)
    m.who('portmaster', 20, 17); m.who('rancher', 9, 20); m.who('british', 25, 18); m.who('gaucho', 33, 17)
    m.who('teacher', 14, 11); m.who('immigrant', 14, 20); m.who('oldman', 29, 11); m.who('musician', 36, 8)
    m.put(2, 2, '*'); m.put(41, 2, '*'); m.put(2, 20, '*')
    return m


BA_PEOPLE = {
    'portmaster': NPC("Port Master", 'c19_portmaster', [
        T(["Welcome to Buenos Aires, the great port of the Rio de la Plata. Beef, hides and wool go out. Immigrants and foreign goods come in.",
           "See that steamer? Refrigerated. Fresh beef goes straight to Europe now.",
           "The rancher on the quay has three crates of beef for her. Carry them to the end of the pier."],
          ['!la_port_met'], True, {'set': ['la_port_met'], 'note': 'Exports of beef, hides and wool were the base of Argentine prosperity. Refrigerated ships let fresh beef be sent directly to Europe.'}),
        T(["Loaded! Our foreign trade in 1890 is five times what it was in 1860.",
           "Take this for your trouble. Now, the British merchant wants to know if you understand who sells what."],
          ['la_beef_done', '!la_beef_won'], True,
          {'set': ['la_beef_won'], 'shards': 1, 'note': "Argentina's foreign trade in 1890 was five times as great as in 1860. The population tripled to more than 3 million as European immigrants arrived."}),
        T(["Three crates of beef, from the rancher to the end of the pier."], ['la_port_met', '!la_beef_done']),
        T(["The money collected at this port was the whole quarrel, once. The other provinces wanted a share."]),
    ]),
    'rancher': NPC("Rancher", 'c19_rancher', [
        T(["Best beef on the pampas. Take a crate to the steamer, and do not drop it."], ['la_port_met', '!la_beef_done', '!la_carrying'], True, {'mod': 'carry:beef'}),
        T(["One at a time. The pier is in the middle of the quay."], ['la_port_met', '!la_beef_done', 'la_carrying']),
        T(["The pampas are rolling plains. Public land sales built the cattle ranches, and made us ranchers powerful."]),
    ]),
    'british': NPC("British Merchant", 'c19_british', [
        T(["Britain backed your independence, and in return we trade freely. We sell manufactured goods. You sell us raw materials.",
           "Every nation here has its specialty. Load my ship, and watch the prices. They are set far from here."],
          ['la_beef_won', '!la_exports_played'], True, {'mod': 'game:exports'}),
        T(["Splendid. A fine cargo, and fine prices today.",
           "A little bonus, as we say. Mind you, prices are set far away. A bad year abroad can ruin a nation here."],
          ['la_exports_played', '!la_exports_won'], True,
          {'set': ['la_exports_won'], 'shards': 1, 'note': 'Export-led growth was risky. World prices for Latin American goods were set by conditions outside the region, so these economies were vulnerable and in some ways dependent.'}),
        T(["Help the port master first. Crates before profits."], ['!la_beef_won']),
        T(["More than half the foreign investment in Latin America is British. Railroads, mines, banks."]),
    ]),
    'gaucho': NPC("Gaucho", 'c19_gaucho', [
        T(["I am a gaucho, a rider of the pampas. We once followed Rosas and the other caudillos.",
           "Now immigrants pour in and our way of life is ending. In 1872 Jose Hernandez wrote a poem about it, Martin Fierro."],
          ['!la_gau_met'], True, {'set': ['la_gau_met'], 'note': "Gauchos were the mounted rural workers of the pampas. Jose Hernandez's epic poem Martin Fierro of 1872 told of the end of the gaucho way of life."}),
        T(["The liberals in the city call us barbarism. I call us free."]),
    ]),
    'teacher': NPC("Schoolteacher", 'c19_teacher', [
        T(["I teach because of Domingo Sarmiento, our president from 1868 to 1874. He believed in schools above all.",
           "In exile he wrote Facundo, a book against the caudillos. Civilization against barbarism, he called it."],
          ['!la_teach_met'], True, {'set': ['la_teach_met'], 'note': 'Domingo F. Sarmiento, president of the Argentine Republic from 1868 to 1874, wrote Facundo, a critique of caudillo politics. He pushed education, immigration and better transport.'}),
        T(["Do you know where things happened? Answer, and you may have the prize from my desk drawer."], ['la_teach_met', '!la_teach_quiz'], True,
          quiz=Q('region', ["Top of the class! Here you are."], {'set': ['la_teach_quiz'], 'shards': 1}, "Not that one. Study the map and come back.")),
        T(["Most teachers are women. The training schools give us a real education, and some of us now speak up for women's rights."]),
    ]),
    'immigrant': NPC("Italian Harvester", 'c19_immigrant', [
        T(["They call us golondrinas, swallows. I work the harvest in Italy, then sail here for a second one.",
           "The seasons are opposite, you see. Many of us stay for good, to make America, as we say."],
          ['!la_imm_met'], True, {'set': ['la_imm_met'], 'note': 'Golondrinas, or swallows, worked one harvest in Italy and a second in Argentina, because the seasons differ. Many immigrants stayed, hoping to make America.'}),
        T(["Italians, Germans, Russians, Jews. This city sounds like all of Europe at once."]),
    ]),
    'oldman': NPC("Old Unitarian", 'c19_oldman', [
        T(["I remember Juan Manuel de Rosas. He took power in 1831 with the gauchos behind him, and crushed anyone who disagreed.",
           "He made us display a slogan wishing death on us unitarians. A coalition drove him out in 1852."],
          ['!la_old_met'], True, {'set': ['la_old_met'], 'note': 'Juan Manuel de Rosas, a federalist strongman backed by the gauchos, ruled from Buenos Aires until a coalition of liberal exiles and rival caudillos drove him out in 1852.'}),
        T(["Why did it all happen? Tell an old man, and he will give you something shiny."], ['la_old_met', '!la_old_quiz'], True,
          quiz=Q('cause', ["Exactly so. Take it."], {'set': ['la_old_quiz'], 'shards': 1}, "No, no. Come back when you have thought about it.")),
        T(["In 1862 we finally got a compromise, and a new name: the Argentine Republic."]),
    ]),
    'musician': NPC("Tango Player", 'c19_musician', [
        T(["Listen. Spanish music, African music and more, all mixed in the cafes of Buenos Aires.",
           "We call it the tango. It is the music of the city's working people."],
          ['!la_mus_met'], True, {'set': ['la_mus_met'], 'note': 'The mixing of cultures in Buenos Aires produced the tango, which blended Spanish, African and other music and became the music of the Argentine urban working class.'}),
        T(["Rich people say this city is the Paris of South America. I say Paris has no tango."]),
    ]),
}

# ==========================================================================
# 5. Rio de Janeiro, 1888: coffee, the emperor and abolition
# ==========================================================================

def rio():
    m = Map(44, 30, '.')
    m.border('Q', bottom=False)
    m.rect(0, 0, 44, 9, '~')                       # the bay under the hills
    m.rect(29, 6, 3, 3, 'v')                       # the coffee wharf runs out into it
    m.rect(1, 9, 42, 1, '_'); m.rect(29, 9, 3, 1, 'v')
    m.rect(1, 10, 42, 2, ',')
    m.rect(1, 12, 42, 1, '_')
    for y in (10, 11): m.put(0, y, 'x'); m.put(43, y, 'p')
    m.deco('c19_sailship', 7, 8, half=4, up=3)
    m.deco('c19_isle', 18, 8, half=3, up=2)
    m.deco('c19_steamer', 37, 8, half=5, up=3)
    for spr, x in (('c19_a0', 5), ('c19_a1', 11), ('c19_a2', 17), ('c19_a0', 23), ('c19_a1', 35), ('c19_a2', 40)):
        m.deco(spr, x, 15, half=2, up=2)
    m.rect(1, 16, 42, 2, '_')
    m.deco('c19_ipalace', 10, 23, half=5, up=4)
    for x in (3, 18): m.put(x, 23, 'J')
    # coffee on terraces up the hillside
    m.rect(20, 20, 23, 1, 'H'); m.rect(24, 20, 2, 1, 's'); m.rect(36, 20, 2, 1, 's')
    m.rect(20, 24, 13, 1, 'H'); m.rect(24, 24, 2, 1, 's'); m.rect(30, 24, 2, 1, 's')
    for x, y in ((21, 19), (28, 19), (32, 19), (41, 19), (21, 23), (28, 23), (34, 23), (21, 27), (25, 27), (29, 27)):
        m.deco('c19_coffee', x, y, half=1)
    m.deco('c19_fazenda', 38, 28, half=4, up=3)
    m.deco('c19_sacks', 31, 28, half=1)
    for x, y in ((23, 22), (38, 18)): m.deco('c19_beans', x, y, solid=False)
    for x, y in ((2, 20), (17, 27), (2, 17), (19, 18)): m.put(x, y, 'Q')
    for x, y in ((6, 26), (13, 28), (8, 17), (33, 17)): m.deco('c19_tuft', x, y, solid=False)
    m.who('pedro2', 10, 25); m.who('courtier', 15, 25); m.who('planter', 30, 22); m.who('worker', 39, 22)
    m.who('abolitionist', 28, 16); m.who('officer', 21, 17); m.who('writer', 5, 27)
    m.put(2, 13, '*'); m.put(42, 17, '*'); m.put(2, 28, '*')
    return m


RIO_PEOPLE = {
    'pedro2': NPC("Dom Pedro II", 'c19_pedro2', [
        T(["I am Dom Pedro II, emperor of Brazil. I have ruled in my own name since 1840.",
           "Coffee built this empire. By 1880 it was 60 percent of everything we export.",
           "The planter up at the estate has three sacks for the wharf. Carry them, and you will see how Brazil earns its living."],
          ['!la_ped_met'], True, {'set': ['la_ped_met'], 'note': 'Dom Pedro II began to rule in his own name in 1840. Coffee made up more than 40 percent of Brazilian exports by 1840 and 60 percent by 1880.'}),
        T(["Three sacks on the wharf. Thank you. I wish for a calm and progressive nation, and this year slavery ends at last.",
           "Take this. The army officer by the shore says change is coming faster than I think. Ask him what he means."],
          ['la_coffee_done', '!la_coffee_won'], True,
          {'set': ['la_coffee_won'], 'shards': 1, 'note': 'Dom Pedro II was an enlightened man of middle-class habits who wanted a tranquil, progressive nation, though that calm rested on slave labor until 1888.'}),
        T(["Three sacks of coffee, from the planter to the wharf."], ['la_ped_met', '!la_coffee_done']),
        T(["They say Brazil, for all its crown, is the only working republic in South America. I take it as praise."]),
    ]),
    'planter': NPC("Coffee Planter", 'c19_planter', [
        T(["Coffee for the wharf? Take a sack. The path runs down past the drying yard."], ['la_ped_met', '!la_coffee_done', '!la_carrying'], True, {'mod': 'carry:sack'}),
        T(["Carry that one first. The wharf is straight down the path."], ['la_ped_met', '!la_coffee_done', 'la_carrying']),
        T(["Our coffee estates are called fazendas. They spread inland from Rio de Janeiro and then Sao Paulo as new land opened.",
           "More coffee meant more slaves. Now I hire immigrants instead."],
          ['!la_plant_met'], True, {'set': ['la_plant_met'], 'note': 'Fazendas, the coffee estates, spread into the interior of Rio de Janeiro and Sao Paulo provinces. The growth of coffee brought an intensification of slavery.'}),
        T(["Some of us are modernizing. Others just grumble about the emperor."]),
    ]),
    'worker': NPC("Immigrant Worker", 'c19_worker', [
        T(["I came from Italy. Between 1850 and 1875 more than 300,000 of us arrived, mostly from Italy and Portugal.",
           "More than two-thirds went to the coffee estates in the south. The more of us there are, the less the planters need slaves."],
          ['!la_work_met'], True, {'set': ['la_work_met'], 'note': 'Between 1850 and 1875 more than 300,000 immigrants reached Brazil, mostly from Italy and Portugal. Over two-thirds worked on the coffee estates, which lessened dependence on slavery.'}),
        T(["The government has schemes to bring us over. Coffee needs hands."]),
    ]),
    'abolitionist': NPC("Abolitionist", 'c19_abolitionist', [
        T(["The slave trade from Africa ran until 1850. More than 1.4 million Africans were brought here in its last 50 years.",
           "We abolitionists, black and white, kept pushing. The slaves pushed hardest. They resisted and ran away in great numbers.",
           "This year, 1888, it ends. Brazil is the last nation in the Western Hemisphere to abolish slavery."],
          ['!la_abol_met'], True, {'set': ['la_abol_met'], 'note': 'Laws freeing children and the aged, agitation by black and white abolitionists and resistance by the slaves themselves ended slavery in Brazil in 1888, the last nation in the Western Hemisphere to do so.'}),
        T(["Do you know where each thing took place? Show me, and I will share what I carry."], ['la_abol_met', '!la_abol_quiz'], True,
          quiz=Q('region', ["Yes. Take this, and remember us."], {'set': ['la_abol_quiz'], 'shards': 1}, "No. Look again and come back.")),
        T(["Free by law is one thing. A fair living is another, and that will come slowly."]),
    ]),
    'officer': NPC("Army Officer", 'c19_officer', [
        T(["I follow positivism, the ideas of the French thinker Auguste Comte. Observe, be scientific, and society can progress.",
           "Since the long war with Paraguay, we in the army take an interest in politics. Put Brazil's story in order, and you will see where it leads."],
          ['la_coffee_won', '!la_story_played'], True, {'mod': 'game:story'}),
        T(["You see it too. The crown has always defended the planters, and it cannot outlive slavery.",
           "A republic is coming. Here, take this before things get busy."],
          ['la_story_played', '!la_story_won'], True,
          {'set': ['la_story_won'], 'shards': 1, 'note': 'The Brazilian monarchy could not survive the abolition of slavery. In 1889 a nearly bloodless military coup deposed the emperor and set up a republic shaped by positivists and Republicans.'}),
        T(["Help His Majesty with his coffee first. We are still polite here."], ['!la_coffee_won']),
        T(["A Republican Party formed in 1871. It gathers support in the cities."]),
    ]),
    'courtier': NPC("Old Courtier", 'c19_courtier', [
        T(["I served King Joao VI, who ruled his empire from Rio until 1820. When he sailed home he left his son Pedro as regent.",
           "He told the boy to lead independence himself if it had to come. In September 1822 Pedro did just that."],
          ['!la_court_met'], True, {'set': ['la_court_met'], 'note': 'Joao VI ruled from Brazil until 1820 and left his son Pedro as regent. In September 1822 Pedro declared independence and became Dom Pedro I, constitutional emperor of Brazil.'}),
        T(["Pedro I ruled like an autocrat and had to give up the throne in 1831. His son was a child, so regents ruled for nine stormy years."]),
    ]),
    'writer': NPC("Novelist", 'c19_writer', [
        T(["The poets before me were romantics. Goncalves Dias made the American Indian a symbol of Brazil.",
           "We write in a new way now. Realism. Machado de Assis writes about greed and prejudice as they really are."],
          ['!la_writer_met'], True, {'set': ['la_writer_met'], 'note': 'After independence writers turned to romanticism, as the poet Goncalves Dias did. By the 1870s a new realism appeared, and J. Machado de Assis wrote critically about Brazilian society.'}),
        T(["Brazil had 10 million people in 1873. Only about a million men could read, and half as many women. I need more readers!"]),
    ]),
}

# ==========================================================================
# 6. Panama, 1914: Uncle Sam goes south
# ==========================================================================

def panama():
    m = Map(44, 30, '.')
    m.border('Q')
    m.rect(0, 0, 44, 3, 'M')
    m.put(0, 13, 'x'); m.put(0, 14, 'x')
    m.rect(1, 12, 42, 3, ',')
    # the cut: a deep channel of water with a ship in it
    m.rect(1, 16, 42, 1, 'E'); m.rect(1, 17, 42, 6, '~'); m.rect(1, 23, 42, 1, 'E')
    m.rect(1, 24, 42, 5, '.')
    # lock gates you can walk across, and the far bank with its raw spoil
    m.rect(31, 16, 2, 8, 'v')
    for x, y in ((8, 26), (38, 26)): m.deco('c19_spoil', x, y, half=1)
    m.deco('c19_shovel', 19, 27, half=2, up=2)
    for x, y in ((3, 25), (14, 27), (27, 25), (41, 27)): m.put(x, y, 'Q')
    # the cut steps down in benches
    m.rect(22, 10, 19, 1, 'H'); m.rect(26, 10, 2, 1, 's'); m.rect(37, 10, 2, 1, 's')
    m.deco('c19_steamer', 14, 22, half=5, up=3)
    m.deco('c19_office', 9, 7, half=3, up=3)
    m.deco('c19_shovel', 30, 8, half=2, up=2)
    m.deco('c19_spoil', 25, 9, half=1)
    m.deco('c19_spoil', 35, 5, half=1)
    m.deco('c19_track', 22, 11, solid=False)
    m.deco('c19_track', 30, 11, solid=False)
    for x, y in ((3, 4), (16, 4), (20, 6), (41, 5), (40, 10), (2, 10), (5, 15), (37, 15)): m.put(x, y, 'Q')
    for x, y in ((14, 10), (18, 15), (28, 15), (33, 4)): m.deco('c19_tuft', x, y, solid=False)
    m.who('engineer', 13, 9); m.who('cuban', 20, 9); m.who('reader', 26, 13); m.who('colombian', 6, 11)
    m.who('reporter', 17, 13); m.who('mexican', 34, 11)
    m.put(39, 8, 'G')
    m.put(2, 4, '*'); m.put(41, 15, '*')
    return m


PANAMA_PEOPLE = {
    'engineer': NPC("Canal Engineer", 'c19_engineer', [
        T(["Welcome to the Panama Canal. It opens to ships this year, 1914. A short road between the Atlantic and the Pacific at last.",
           "President Theodore Roosevelt was a major force behind it. We in the United States are very proud.",
           "Not everyone here cheers, though. Three people nearby will tell you why. Listen to them."],
          ['!la_eng_met'], True, {'set': ['la_eng_met'], 'note': 'The Panama Canal, opened to traffic in 1914, shortened the route between the Atlantic and the Pacific. President Theodore Roosevelt was a major force behind it.'}),
        T(["You heard them out? Fair enough. The reporter on the road writes about all this. See if you can keep up with him."],
          ['la_voices>=3', '!la_uncle_played'], True),
        T(["So now you know both the feat and the cost. That is the honest way to look at it.",
           "This turned up in the last bucket of the steam shovel. It is yours."],
          ['la_uncle_played', '!la_uncle_won'], True,
          {'set': ['la_uncle_won'], 'shards': 1, 'note': 'The canal was a great engineering feat and a symbol of the industrial strength of the United States. Latin Americans were wary of American power and intentions in the area.'}),
        T(["Three people with something to say: the Cuban, the Colombian and the reader."], ['la_eng_met', 'la_voices<3']),
        T(["This canal was built between 1881 and 1914. The great cut behind me was the biggest dig of all."]),
    ]),
    'cuban': voice("Cuban Exile", 'c19_cuban', 'cuban', 'la_eng_met', 'la_voices',
        ["We Cubans fought Spain for ten years from 1868. The poet Jose Marti kept up the struggle from exile. Fighting began again in 1895.",
         "In 1898 the United States joined in and beat Spain. Then it occupied Cuba. When it left in 1902, the conditions it set made us almost its dependency."],
        ["Puerto Rico got no independence at all. It was annexed."],
        'The Spanish-American War of 1898 centered on Cuba and Puerto Rico. The United States occupied both. Conditions imposed in 1902 made Cuba almost an American dependency.'),
    'colombian': voice("Colombian Clerk", 'c19_colombian', 'colombian', 'la_eng_met', 'la_voices',
        ["Panama was part of Colombia. We were slow to accept the American plan for a canal.",
         "So the United States backed a Panamanian independence movement, and then signed a treaty with the new nation for the canal. Clever. Not kind."],
        ["A new country, made to order for a canal. I still cannot believe it."],
        'When Colombia was reluctant to accept American proposals, the United States backed a Panamanian independence movement, then signed a treaty granting it extensive rights over the canal.'),
    'reader': voice("Reader from Uruguay", 'c19_reader', 'reader', 'la_eng_met', 'la_voices',
        ["Have you read Ariel? Jose Enrique Rodo of Uruguay wrote it in 1900.",
         "He sets the spirit of our Hispanic culture against the materialism of the United States. Many thinkers here warn of the same thing."],
        ["Machines are fine. But a people needs more than machines, Rodo says."],
        "In his essay Ariel of 1900, the Uruguayan Jose Enrique Rodo contrasted the spirituality of Hispanic culture with the materialism of the United States."),
    'reporter': NPC("Reporter", 'c19_reporter', [
        T(["I write about Uncle Sam heading south. Wars, doctrines, canals, dictators. It is a lot to keep straight.",
           "Match each name to what it was, and I will know you have been paying attention."],
          ['la_voices>=3', '!la_uncle_played'], True, {'mod': 'game:uncle'}),
        T(["Hear out the three first. A reporter needs sources."], ['la_eng_met', 'la_voices<3']),
        T(["Good work. Tell the engineer, he likes a tidy ending."], ['la_uncle_played', '!la_uncle_won']),
        T(["Back in 1823 the Monroe Doctrine told Europe to stay out of the Americas. It did not say the United States would."]),
    ]),
    'mexican': NPC("Mexican Rail Worker", 'c19_railworker', [
        T(["I laid track in Mexico under Porfirio Diaz. He ran the country for 35 years. Railroads, mines, foreign money everywhere.",
           "His advisors, the cientificos, loved science and order. His rural police, the Rurales, kept us quiet. In 1910 it all blew up into revolution."],
          ['!la_rail_met'], True, {'set': ['la_rail_met'], 'note': "Porfirio Diaz dominated Mexico for 35 years. His positivist advisors were called cientificos, and a rural police force, the Rurales, kept order. In 1910 the Mexican Revolution began."}),
        T(["Know your words? Tell me one, and this shiny thing from the rail bed is yours."], ['la_rail_met', '!la_rail_quiz'], True,
          quiz=Q('vocab', ["That is the one. Catch!"], {'set': ['la_rail_quiz'], 'shards': 1}, "Nope. Ask me again later.")),
        T(["Mexico's exports doubled between 1877 and 1900. My wages did not."]),
    ]),
}

# ==========================================================================
# Areas
# ==========================================================================

def area(m, people, **a):
    c = dict(a.pop('c19', {}))
    c['decor'] = m.decor
    c['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c19'] = c
    return a


AREAS = {
    'hidalgo': area(hidalgo(), HIDALGO_PEOPLE,
        name='Mexico, 1810', sub='A priest calls for revolt', ambient='dust', birds={'sprite': 'pigeon', 'n': 2},
        scrolls=[
            "Hidalgo won early victories, but the Creoles feared social rebellion more than they wanted independence. He lost their support, and was captured and executed.",
            "In 1821 Agustin de Iturbide, a Creole officer sent to crush the insurgents, made an agreement with them instead. Their combined forces occupied Mexico City.",
            "Iturbide was proclaimed emperor of Mexico. His empire collapsed in 1824 and Mexico became a republic. Central America split away, and by 1838 it had broken into separate nations."],
        exits={
            'p': {'to': 'andes', 'at': 'x', 'if': ['la_sparks_won'], 'locked': 'Father Hidalgo is waiting to hear what you learned.',
                  'travel': "South, far south, and seven years on...\n\nThe rift sets you down high in the Andes, 1817."}},
        c19={'theme': 'hidalgo'}),
    'andes': area(andes(), ANDES_PEOPLE,
        name='The Andes, 1817', sub="San Martin's army crosses to Chile", ambient='dust', birds={'sprite': 'pigeon', 'n': 1},
        scrolls=[
            "Between 1817 and 1822 Bolivar won a series of victories in Venezuela, Colombia and Ecuador. Until 1830 these lands were joined in one nation, Gran Colombia.",
            "Gran Colombia broke up in 1830, the year Bolivar died. America is ungovernable, he said. Those who served the revolution had plowed the sea.",
            "Brazil's independence did not upset a society built on slavery. Every former Spanish colony but Mexico began as a republic, while Brazil became a monarchy."],
        exits={
            'x': {'to': 'hidalgo', 'at': 'p', 'travel': 'Back north...\n\nMexico, 1810.'},
            'p': {'to': 'mexico', 'at': 'x', 'if': ['la_riders_won'], 'locked': 'The scout has news for you before you go.',
                  'travel': "The wars are won. The arguments begin.\n\nThe rift carries you fifty years on, to Mexico in 1867."}},
        c19={'theme': 'andes', 'stations': [{'at': [33, 25], 'name': 'Mule train', 'id': 'mules'}]}),
    'mexico': area(mexico(), MEXICO_PEOPLE,
        name='Mexico, 1867', sub='The Hill of Bells, outside Queretaro', ambient='dust', birds={'sprite': 'pigeon', 'n': 2},
        scrolls=[
            "Maximilian's last words were: Long live Mexico, long live independence. His wife Carlota spent the next 60 years in seclusion.",
            "Napoleon III justified stepping into Mexico by claiming a shared Latin culture with it. That was the origin of the term Latin America.",
            "Centralists wanted a strong national government. Federalists wanted regions to set tax and trade policy. Mexican politics became a long struggle between the two."],
        exits={
            'x': {'to': 'andes', 'at': 'p', 'travel': 'Back to the mountains...\n\nThe Andes, 1817.'},
            'p': {'to': 'buenosaires', 'at': 'x', 'if': ['la_sides_won'], 'locked': 'The lawyer in the village wants a word first.',
                  'travel': "South again, to the far end of the hemisphere...\n\nBuenos Aires, 1890."}},
        c19={'theme': 'mexico', 'stations': [{'at': [17, 12], 'name': "The president's desk", 'id': 'desk'}]}),
    'buenosaires': area(buenosaires(), BA_PEOPLE,
        name='Buenos Aires, 1890', sub='The great port of the pampas', birds={'sprite': 'gull', 'n': 3},
        scrolls=[
            "The Monroe Doctrine of 1823 said the United States would treat any European attempt to colonize in the Americas as unfriendly. Britain's navy gave it real force.",
            "Peru sold guano, bird droppings used as fertilizer, from islands off its coast. From 1850 to 1880 it earned over 10 million pounds, enough to end Indian tribute and abolish slavery.",
            "Chile fought Peru and Bolivia over nitrates in the War of the Pacific, 1879 to 1883. Chile grew by a third. Bolivia lost its coast and became landlocked."],
        exits={
            'x': {'to': 'mexico', 'at': 'p', 'travel': 'North again...\n\nMexico, 1867.'},
            'p': {'to': 'rio', 'at': 'x', 'if': ['la_exports_won'], 'locked': 'The British merchant has not finished with you.',
                  'travel': "Up the coast by steamship...\n\nRio de Janeiro, capital of the Brazilian Empire, 1888."}},
        c19={'theme': 'buenosaires', 'stations': [{'at': [21, 25], 'name': 'Refrigerated ship', 'id': 'ship'}]}),
    'rio': area(rio(), RIO_PEOPLE,
        name='Rio de Janeiro, 1888', sub='Coffee, the emperor and abolition', ambient='leaves', birds={'sprite': 'gull', 'n': 3},
        scrolls=[
            "In the 1890s the mystic Antonio Conselheiro gathered thousands of poor followers at Canudos, in the harsh backlands of the northeast. The government sent four military expeditions against them.",
            "The journalist Euclides da Cunha wrote Rebellion in the Backlands about the destruction of Canudos. Civilization, he argued, could not be spread in the flash of a cannon.",
            "From 1865 to 1870 Argentina, Brazil and Uruguay fought Paraguay in the War of the Triple Alliance. In Brazil the long war grew unpopular and drew the army into politics."],
        exits={
            'x': {'to': 'buenosaires', 'at': 'p', 'travel': 'Back down the coast...\n\nBuenos Aires, 1890.'},
            'p': {'to': 'panama', 'at': 'x', 'if': ['la_story_won'], 'locked': 'The army officer has something to show you first.',
                  'travel': "North to the narrow waist of the Americas...\n\nPanama, 1914."}},
        c19={'theme': 'rio', 'stations': [{'at': [30, 6], 'name': 'Coffee wharf', 'id': 'wharf'}]}),
    'panama': area(panama(), PANAMA_PEOPLE,
        name='Panama, 1914', sub='The canal opens', ambient='leaves', birds={'sprite': 'gull', 'n': 2},
        scrolls=[
            "From 1880 to 1920 Latin America's economies boomed on exports of raw materials and food to industrial Europe and the United States. Not every group shared the gains.",
            "Latin America was the first non-Western region to face the problems of decolonization. Its struggles to build nations previewed what other lands would meet in the 1900s."],
        exits={
            'x': {'to': 'rio', 'at': 'p', 'travel': 'Back south...\n\nRio de Janeiro, 1888.'}},
        c19={'theme': 'panama'}),
}

QUESTS = [
    {'id': 'sparks', 'title': 'Why Now?', 'steps': [
        {'text': 'Meet Father Hidalgo', 'done': 'la_hid_met'},
        {'text': 'Hear 3 people with news', 'done': 'la_news>=3'},
        {'text': 'Ring the bell for Hidalgo', 'done': 'la_sparks_played'},
        {'text': 'Report to Father Hidalgo', 'done': 'la_sparks_won'}]},
    {'id': 'andes', 'title': 'Over the Andes', 'start': 'la_sparks_won', 'steps': [
        {'text': 'Go east and meet San Martin', 'done': 'la_sm_met'},
        {'text': 'Carry 3 packs to the mule train', 'done': 'la_packs_done'},
        {'text': 'Tell San Martin', 'done': 'la_packs_won'},
        {'text': 'Lead the march over the Andes', 'done': 'la_riders_played'},
        {'text': "Hear the scout's news", 'done': 'la_riders_won'}]},
    {'id': 'mexico', 'title': 'Hands Off Mexico', 'start': 'la_riders_won', 'steps': [
        {'text': 'Go east and meet Benito Juarez', 'done': 'la_jua_met'},
        {'text': "Carry 3 letters to Juarez's desk", 'done': 'la_letters_done'},
        {'text': 'Hear what Juarez decides', 'done': 'la_letters_won'},
        {'text': "Sort both sides for the lawyer", 'done': 'la_sides_played'},
        {'text': 'Talk to the lawyer again', 'done': 'la_sides_won'}]},
    {'id': 'port', 'title': 'Beef for Europe', 'start': 'la_sides_won', 'steps': [
        {'text': 'Go east and meet the port master', 'done': 'la_port_met'},
        {'text': 'Carry 3 beef crates to the ship', 'done': 'la_beef_done'},
        {'text': 'Tell the port master', 'done': 'la_beef_won'},
        {'text': "Load the British merchant's ship", 'done': 'la_exports_played'},
        {'text': 'Collect from the merchant', 'done': 'la_exports_won'}]},
    {'id': 'coffee', 'title': 'The Coffee Empire', 'start': 'la_exports_won', 'steps': [
        {'text': 'Go east and meet Dom Pedro II', 'done': 'la_ped_met'},
        {'text': 'Carry 3 coffee sacks to the wharf', 'done': 'la_coffee_done'},
        {'text': 'Tell the emperor', 'done': 'la_coffee_won'},
        {'text': "Put Brazil's story in order", 'done': 'la_story_played'},
        {'text': 'Talk to the army officer', 'done': 'la_story_won'}]},
    {'id': 'canal', 'title': 'Uncle Sam Goes South', 'start': 'la_story_won', 'steps': [
        {'text': 'Go east and meet the engineer', 'done': 'la_eng_met'},
        {'text': 'Hear 3 views of the United States', 'done': 'la_voices>=3'},
        {'text': "Match names for the reporter", 'done': 'la_uncle_played'},
        {'text': 'Report to the engineer', 'done': 'la_uncle_won'}]},
    {'id': 'rift', 'title': 'From Colonies to Nations', 'start': 'la_hid_met', 'steps': [
        {'text': f'Collect {NEED} time shards', 'done': f'shards>={NEED}'},
        {'text': 'Enter the rift by the canal', 'done': 'never'}]},
]

# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

VOCAB = [
    ('Creoles', 'Whites born in the American colonies'),
    ("Toussaint L'Ouverture", 'Led the slave rebellion on St. Domingue that created Haiti'),
    ('Father Miguel de Hidalgo', 'Mexican priest who began a revolt of Indians and mestizos in 1810'),
    ('Agustin de Iturbide', 'Creole officer who joined the rebels, then became emperor of Mexico'),
    ('Simon Bolivar', 'Creole officer who won independence in northern South America'),
    ('Gran Colombia', "State made by Bolivar's victories, which broke apart in 1830"),
    ('Jose de San Martin', 'Leader in the south who crossed the Andes to help free Chile'),
    ('Joao VI', 'Portuguese king who ruled his empire from Rio de Janeiro until 1820'),
    ('Pedro I', 'Declared Brazil independent in 1822 and became its emperor'),
    ('Andres Santa Cruz', 'Mestizo general who joined Peru and Bolivia from 1829 to 1839'),
    ('Caudillos', 'Independent leaders who ruled local areas by force'),
    ('Centralists', 'Politicians who wanted strong national governments'),
    ('Federalists', 'Politicians who wanted regions to set tax and trade policy'),
    ('Juan Manuel de Rosas', 'Strongman of Buenos Aires who had the loyalty of the gauchos'),
    ('Santa Anna', 'Mexican caudillo beaten by the Texans and by the United States'),
    ('Monroe Doctrine', '1823 U.S. statement against new European colonies in the Americas'),
    ('Guano', 'Bird droppings sold as fertilizer, a major export of Peru'),
    ('Positivism', 'Philosophy of observation and a scientific approach to society'),
    ('Auguste Comte', 'French philosopher who founded positivism'),
    ('Manifest destiny', 'U.S. belief that it was meant to rule from coast to coast'),
    ('Guadalupe-Hidalgo', 'Treaty that ended the Mexican-American War in 1848'),
    ('Mexican-American War', 'War of 1846 to 1848 that cost Mexico about half its territory'),
    ('Benito Juarez', "Zapotec Indian lawyer who led Mexico's liberals and became president"),
    ('La Reforma', 'The liberal revolt in Mexico that began in 1854'),
    ('Maximilian', 'Austrian archduke made emperor of Mexico by France, shot in 1867'),
    ('Porfirio Diaz', 'General who ruled Mexico most years from 1876 to 1911'),
    ('Argentine Republic', 'Nation formed in 1862 by a compromise of centralists and federalists'),
    ('Domingo F. Sarmiento', 'Argentine president and reformer who wrote Facundo'),
    ('Fazendas', 'Coffee estates that spread into the interior of Brazil'),
    ('Cientificos', "Porfirio Diaz's advisors, who were shaped by positivist ideas"),
    ('Spanish-American War', '1898 war over Cuba and Puerto Rico, won by the United States'),
    ('Panama Canal', 'Waterway joining the Atlantic and Pacific, opened in 1914'),
    ('Gauchos', 'Mounted rural workers of the Argentine pampas'),
    ('Golondrinas', 'Workers who did one harvest in Italy and a second in Argentina'),
]

TIMELINE = [
    ('Haiti declares independence', 1804),
    ('French armies invade Spain', 1808),
    ("Father Hidalgo's revolt begins", 1810),
    ('Iturbide enters Mexico City', 1821),
    ('Brazil declares independence', 1822),
    ('The Monroe Doctrine', 1823),
    ('Bolivar dies', 1830),
    ('Texas declares independence', 1836),
    ('Mexican-American War begins', 1846),
    ('La Reforma begins', 1854),
    ('French troops land in Mexico', 1862),
    ('Maximilian is executed', 1867),
    ('Brazil ends slavery', 1888),
    ('Brazil becomes a republic', 1889),
    ('Spanish-American War', 1898),
    ('The Panama Canal opens', 1914),
]

REGIONS = [
    ("Father Hidalgo's revolt", 'Mexico'), ('La Reforma', 'Mexico'), ("Maximilian's empire", 'Mexico'), ('The cientificos', 'Mexico'),
    ('Coffee fazendas', 'Brazil'), ("The court of Joao VI", 'Brazil'), ('Canudos', 'Brazil'), ('Dom Pedro II', 'Brazil'),
    ('Gauchos of the pampas', 'Argentina'), ('Rule of Rosas', 'Argentina'), ('The tango', 'Argentina'), ('Golondrinas', 'Argentina'),
    ("Toussaint's rebellion", 'Caribbean'), ('Ten-year war against Spain', 'Caribbean'), ('Sugar and tobacco of Cuba', 'Caribbean'),
    ('Guano islands', 'Peru and Bolivia'), ('Battle of Ayacucho', 'Peru and Bolivia'), ('Union under Santa Cruz', 'Peru and Bolivia'),
]

CAUSE = [
    ('France invaded Spain and unseated its king in 1808', 'Colonies faced a crisis over who the rightful ruler was'),
    ('Creoles feared a social rebellion of the poor', "Hidalgo lost their support and his revolt was crushed"),
    ('Elites in Cuba and Puerto Rico feared a second Haiti', "They were among the last of Spain's colonies to break away"),
    ('The Portuguese court fled to Rio de Janeiro', 'Brazil became the seat of the empire, then free without long wars'),
    ('Regional rivalries and great distances divided the land', 'Gran Colombia and other unions broke into separate nations'),
    ('Wars built armies loyal to their own commanders', 'Caudillos rose and sometimes seized national governments'),
    ("Britain's navy ruled the seas and it wanted trade", 'It backed independence and became the main economic power there'),
    ('Cheap, well-made foreign goods poured into open ports', 'Local industries were hurt and many workers lost their living'),
    ('Peru earned millions from guano after 1850', 'It could end Indian tribute and pay owners to abolish slavery'),
    ('The United States annexed Texas in 1845', 'War followed, and Mexico lost about half its territory'),
    ('La Reforma forced the sale of village lands', 'Speculators bought them and peasants ended up landless'),
    ('Losing the civil war, conservatives turned to Europe', 'Napoleon III sent troops and put Maximilian on a throne'),
    ('Immigrants came to work the coffee estates', "Brazil's planters depended less on slavery"),
    ('The monarchy had always defended the planter class', 'It could not survive abolition and fell in 1889'),
    ('Refrigerated ships could carry fresh beef to Europe', "Argentina's exports and prosperity grew fast"),
    ('Colombia was slow to accept a U.S. canal plan', 'The United States backed independence for Panama'),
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
        {'bg': 'plain', 'time': 'dawn', 'weather': 'rain', 'title': '1867', 'sub': 'The Hill of Bells, Mexico',
         'cam': {'from': [150, 104, 1.25], 'to': [300, 100, 1.15], 'dur': 10000},
         'actors': [A('c19_guard', 190, id='g1'), A('c19_maximilian', 250, id='max'), A('c19_guard', 310, id='g2', flip=True)],
         'lines': [
             {'text': 'A rainy morning in 1867. On a hill outside Queretaro, an Austrian archduke who was made emperor of Mexico stands under guard.'},
             {'text': 'President Benito Juarez will not spare him. How did Mexico come to this? The story starts many years before.'}]},
        {'bg': 'ocean', 'time': 'dusk', 'title': 'Winds of change', 'sub': 'The Atlantic world', 'cut': 'wipe',
         'cam': {'from': [300, 100, 1.2], 'to': [180, 100, 1.2], 'dur': 9000},
         'actors': [A('c19_sailor', 220, id='sailor'), A('c19_student', 270, id='student', flip=True)],
         'lines': [
             {'text': 'Colonies in North America break free. France has its revolution. On St. Domingue the slaves rise up, and in 1804 Haiti is born.'},
             {'text': 'Then in 1808 French armies march into Spain. Across Spanish America, people ask who really rules them now.'}]},
        {'bg': 'plain', 'time': 'day', 'title': 'Mexico', 'sub': '1810', 'cut': 'wipe',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.1], 'dur': 8000},
         'actors': [A('c19_farmer', 170, id='f1'), A('c19_hidalgo', 235, id='hid'), A('c19_creole', 300, id='cre', flip=True)],
         'lines': [
             {'text': 'In Mexico a priest, Father Miguel de Hidalgo, calls on the American Indians and mestizos to rise against Spain.'},
             {'text': 'And over his church a rift tears open. The heroes tumble out into the plaza.',
              'do': [B(0, 'flash', color=0xc9b8ff)]}]},
    ],
    'outro': [
        {'bg': 'harbor', 'time': 'dusk', 'title': 'Nations, not colonies', 'sub': 'Latin America by 1920',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 9000},
         'actors': [A('c19_engineer', 200, id='eng'), A('c19_reader', 280, id='reader', flip=True)],
         'lines': [
             {'text': 'In one century the colonies of Spain and Portugal became independent nations, while empires grew everywhere else.'},
             {'text': 'But they still sold food and raw materials and bought manufactured goods. Free in politics, and still tied to the world market.'}]},
        {'bg': 'ocean', 'time': 'night', 'weather': 'stars',
         'cam': {'from': [240, 100, 1.1], 'to': [240, 90, 1.25], 'dur': 4000},
         'props': [PR('rift', 240, id='rift', y=82, open=True)],
         'actors': [dict(h, hidden=False) for h in HEROES],
         'beats': [B(900, 'hop', who='hero*'), B(1300, 'rift', prop='rift', close=True), B(2400, 'flash', color=0xc9b8ff)],
         'lines': [{'text': 'The rift closes over the canal. The ships pass through without you.'}]}],
}

CHAPTER = {
    'id': 'ch19-consolidation-of-latin-america',
    'title': 'Chapter 19: The Consolidation of Latin America, 1810-1920',
    'boss': {'name': 'The Iron Caudillo', 'hp': 2300, 'sprite': 'c19_caudillo',
             'bullets': {'rain': 'c19_ball', 'side': 'c19_bean', 'aimed': 'c19_peso', 'fan': 'c19_bean'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'The Consolidation of Latin America', 'start': 'hidalgo', 'shardsNeeded': NEED, 'zoom': 1.5, 'music': 'americas',
        'gateAt': 'the Panama Canal', 'module': 'chapters/ch19/mod.js',
        'intro': f'Find {NEED} time shards to open the rift. Start with Father Hidalgo, in front of the church. Follow the gold arrow. Press J for your journal.',
        'quests': QUESTS, 'areas': AREAS},
}

# ==========================================================================
# Checks
# ==========================================================================

BANNED = re.compile('[;—–]')
ASCII_ONLY = re.compile(r'[^\x20-\x7e\n]')

# sprites painted by src/chapters/ch19/art.js (the check reads the file itself)
def art_keys():
    src = ''
    for name in ('art.js', 'scenery.js'):
        with open('src/chapters/ch19/' + name, encoding='utf-8') as f: src += f.read()
    return set(re.findall(r"\b(c19_[a-z0-9_]+)", src))


def player_text():
    out = []
    def walk(o, key=''):
        if isinstance(o, str):
            if key not in ('sprite', 'to', 'at', 'as', 'if', 'mod', 'id', 'module', 'start', 'kind', 'done', 'bg', 'time', 'weather', 'cut', 'do', 'side', 'mark', 'prop', 'map', 'who'):
                out.append(o)
        elif isinstance(o, dict):
            for k, v in o.items():
                if k in ('map', 'decor'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


# flags the module sets itself (carry jobs and minigames)
GAMES = {'sparks': 'hidalgo', 'riders': 'andes', 'sides': 'mexico', 'exports': 'buenosaires', 'story': 'rio', 'uncle': 'panama'}
JOBS = {'pack': ('la_packs', 'andes'), 'letter': ('la_letters', 'mexico'), 'beef': ('la_beef', 'buenosaires'), 'sack': ('la_coffee', 'rio')}
MOD_FLAGS = {'never', 'la_carrying'} | {f'la_{g}_played' for g in GAMES} | {j[0] + '_done' for j in JOBS.values()} | {j[0] for j in JOBS.values()}
BACKDROPS = {'plain', 'ocean', 'harbor', 'city', 'sea', 'andes'}


def check():
    errs = []
    flags_set, flags_used = set(MOD_FLAGS), set()
    acts = {}
    def note_do(aid, do):
        for f in (do or {}).get('set', []): flags_set.add(f)
        for f in (do or {}).get('add', {}): flags_set.add(f)
        if (do or {}).get('mod'): acts.setdefault((do or {})['mod'], set()).add(aid)
    def note_if(conds):
        for c in ([conds] if isinstance(conds, str) else conds or []):
            if '<' in c and '>=' not in c: continue    # "x<N" lines sit after their "x>=N" twin
            flags_used.add(re.split('>=|<', c.lstrip('!'))[0])
    def line_ok(where, line, limit=170):
        if len(line) > limit: errs.append(f'{where}: line too long ({len(line)}): {line[:40]}')
    keys = art_keys()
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
            else:
                back = AREAS[e['to']].get('exits', {}).get(e['at'])
                if not back or back['to'] != aid: errs.append(f'{aid}: exit to {e["to"]} has no way back')
        for d in a['c19']['decor']:
            if d[0] not in keys: errs.append(f'{aid}: decor sprite {d[0]} is not painted in art.js')
            if not (0 <= d[1] < w and 0 <= d[2] < len(rows)): errs.append(f'{aid}: decor {d[0]} is off the map')
        for n in a['c19']['people']:
            if n['sprite'] not in keys: errs.append(f'{aid}: sprite {n["sprite"]} is not painted in art.js')
            x, y = n['at']
            if rows[y][x] in SOLID or rows[y][x] in defs or rows[y][x] in '*G@': errs.append(f'{aid}: {n["name"]} stands in a wall at {x},{y}')
            for i, t in enumerate(n['talk']):
                note_if(t.get('if')); note_do(aid, t.get('do'))
                # a "x<N" line must come after the line that tests "x>=N"
                for c in t.get('if') or []:
                    if '<' in c and '>=' not in c:
                        ge = c.replace('<', '>=')
                        if not any(ge in (u.get('if') or []) for u in n['talk'][:i]): errs.append(f'{aid}: {n["name"]} tests {c} before {ge}')
                for line in t['lines']: line_ok(aid, line)
                for part in ('win', 'lose'):
                    r = (t.get('quiz') or {}).get(part) or {}
                    note_do(aid, r.get('do'))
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
    # every minigame and carry job is started by somebody, in the right place
    for g, aid in GAMES.items():
        if acts.get('game:' + g) != {aid}: errs.append(f'minigame {g} is not started in {aid}')
    for j, (_, aid) in JOBS.items():
        if acts.get('carry:' + j) != {aid}: errs.append(f'carry job {j} is not started in {aid}')
        if not AREAS[aid]['c19'].get('stations'): errs.append(f'{aid}: carry job {j} has no drop spot')
    for act in acts:
        kind, arg = act.split(':')
        if (kind == 'game' and arg not in GAMES) or (kind == 'carry' and arg not in JOBS) or kind not in ('game', 'carry'):
            errs.append(f'unknown mod act {act}')
    for t, d in VOCAB:
        if len(t) > 24 or len(d) > 75: errs.append(f'vocab too long: {t} ({len(t)}, {len(d)})')
    for e, y in TIMELINE:
        if len(e) > 34: errs.append(f'timeline event too long: {e}')
    for t, r in REGIONS:
        if len(t) > 26 or len(r) > 16: errs.append(f'region too long: {t}')
    for c, e in CAUSE:
        if len(c) > 62 or len(e) > 75: errs.append(f'cause/effect too long: {c} -> {e}')
    if len({y for _, y in TIMELINE}) < 5: errs.append('timeline needs 5 distinct years')
    for s in player_text():
        if BANNED.search(s): errs.append(f'em dash or semicolon in: {s[:60]}')
        if ASCII_ONLY.search(s): errs.append(f'non-ASCII letter in: {s[:60]}')
    # cutscenes: backdrops and actors exist
    for name, shots in CUTSCENES.items():
        for sh in shots:
            if sh['bg'] not in BACKDROPS: errs.append(f'cutscene {name}: unknown backdrop {sh["bg"]}')
            for a in sh.get('actors', []):
                if a['sprite'].startswith('c19_') and a['sprite'] not in keys: errs.append(f'cutscene {name}: sprite {a["sprite"]} is not painted')
    b = CHAPTER['boss']
    for k in [b['sprite']] + list(b['bullets'].values()):
        if k not in keys: errs.append(f'boss sprite {k} is not painted in art.js')
    available = sum(r.count('*') for a in AREAS.values() for r in a['map']) + sum(
        d.get('shards', 0) for a in AREAS.values() for n in a['c19']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < NEED + 1: errs.append(f'only {available} shards for {NEED} needed')
    if sum(r.count('G') for a in AREAS.values() for r in a['map']) != 1: errs.append('there must be exactly one rift gate')
    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c19']['people']} for aid, a in AREAS.items()}
    def solid(aid, x, y):
        rows = AREAS[aid]['map']
        if not (0 <= y < len(rows) and 0 <= x < len(rows[0])): return True
        return rows[y][x] in SOLID or (x, y) in PEOPLE_AT[aid]
    start = CHAPTER['world']['start']
    seen, todo = set(), deque()
    for y, r in enumerate(AREAS[start]['map']):
        if '@' in r: todo.append((start, r.index('@'), y))
    if not todo: errs.append('no start point')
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
        if not any(s[0] == aid for s in seen): errs.append(f'{aid}: the area cannot be reached from the start')
        for y, r in enumerate(a['map']):
            for x, ch in enumerate(r):
                if (ch in '*wG' or ch in a.get('items', {}) or ch in a.get('exits', {})) and (aid, x, y) not in seen:
                    errs.append(f'{aid}: cannot reach "{ch}" at {x},{y}')
        for n in a['c19']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        for st in a['c19'].get('stations', []):
            x, y = st['at']
            if (aid, x, y) not in seen: errs.append(f'{aid}: station {st["name"]} not walkable')
    return errs, available


def main():
    errs, available = check()
    if '-v' in sys.argv:
        for aid, a in AREAS.items():
            print(aid)
            for r in a['map']: print('  ' + r)
    if errs:
        print('\n'.join('ERROR ' + e for e in errs))
        sys.exit(1)
    with open('data/chapters/' + OUT, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(CHAPTER, f, ensure_ascii=False, indent=1)
    people = sum(len(a['c19']['people']) for a in AREAS.values())
    print(f'OK: wrote {OUT} ({len(AREAS)} areas, {people} people, {len(VOCAB)} terms, {len(TIMELINE)} dates, '
          f'{len(CAUSE)} causes, {available} shards for {NEED} needed)')


if __name__ == '__main__':
    main()
