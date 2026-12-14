"""Builds data/chapters/ch12-early-latin-america.json.

Every place, person, event and fact follows Chapter 12, "Early Latin America"
(Stearns, World Civilizations): the opening on Mancio Serra de Leguizamon's
will (Cuzco, 1589), 12.1 Spaniards and Portuguese, the Guaman Poma document,
12.2 The Destruction and Transformation of American Indian Societies,
12.3 Colonial Economies and Governments, 12.4 Brazil, 12.5 Multiracial
Societies, and 12.6 The Eighteenth-Century Reforms. The wording is our own.

    python tools/build_ch12_world.py

The chapter brings its own art and gameplay in src/chapters/ch12/ (world.module).
The "c12" block of each area is read only by that code:
  decor    [sprite, x, y, opt?]  big pictures (their footprint is marked X here)
  people   NPC defs placed by the mod (same fields as "npcs", plus "at", "showIf", "hideIf")
  ...      and one block per mechanic, documented in src/chapters/ch12/mod.js.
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
OUT = 'ch12-early-latin-america.json'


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


MEMORIES = ['grid_won', 'convoy_won', 'debate_won', 'plot_heard']


# ==========================================================================
# 1. Cuzco, September 1589
# ==========================================================================

def cuzco():
    m = Map(40, 28, '_')
    m.rect(0, 0, 40, 4, 'M')
    m.rect(0, 4, 40, 2, '.')
    for x in (2, 9, 27, 36): m.put(x, 4, 'C')
    m.rect(0, 4, 1, 24, 'K'); m.rect(39, 4, 1, 24, 'K'); m.rect(0, 27, 40, 1, 'K')
    # the plaza, paved in the middle of town
    m.rect(14, 11, 13, 7, 'v')
    # roads out
    m.rect(0, 15, 14, 2, ','); m.put(0, 15, '1'); m.put(0, 16, '1')
    m.rect(27, 15, 13, 2, ','); m.put(39, 15, '5'); m.put(39, 16, '5')
    m.rect(19, 18, 3, 9, ',')
    # the cathedral on the plaza, where the temple of the sun stood
    m.deco('c12_cathedral', 20, 9, half=5, up=4)
    # Mancio Serra's house, built on an Inca stonework foundation
    m.deco('c12_serrahouse', 7, 11, half=5, up=4)
    m.rect(2, 12, 11, 3, '.')
    m.put(2, 12, 'J'); m.put(12, 12, 'J')
    # other houses on Inca walls
    m.deco('c12_incacasa', 32, 10, half=4, up=3)
    m.deco('c12_incawall', 31, 21, half=4, up=1)
    m.deco('c12_casa', 8, 22, half=3, up=2)
    m.deco('c12_incawall', 11, 25, half=4, up=0)
    m.deco('c12_well', 23, 14)
    m.deco('c12_llama', 35, 25, solid=True)
    for x, y in ((26, 23), (15, 21), (37, 13)): m.put(x, y, 'K')
    m.put(20, 13, 'G')
    m.who('serra', 6, 13); m.who('priest', 9, 14); m.who('notary', 11, 14)
    m.who('poma', 17, 12); m.who('cacique', 28, 13); m.who('draftee', 25, 20)
    m.who('tupac', 33, 19); m.who('creole', 14, 19); m.who('weaver', 6, 25)
    m.put(1, 7, '*'); m.put(37, 7, '*'); m.put(30, 25, '*')
    m.put(20, 21, '@')
    return m


def will_done(cond=None):
    return MEMORIES + (cond or [])


CUZCO_PEOPLE = {
    'serra': NPC('Mancio Serra de Leguizamon', 'c12_serra_bed', [
        T(['September 1589. I am dying, friends. I have called a priest and a notary to write my will.',
           'Born in Castile. Sailed for the New World at sixteen. In 1532 I joined the 168 men of Francisco Pizarro.',
           'I was the first Spaniard into Cuzco. The story goes that I took the golden disk of the sun from the temple, and that same night lost it, drinking and gambling.',
           'That disk has come back to haunt me. Look at the sky over the plaza. Talk to my notary.'],
          ['!serra_met'], True,
          {'set': ['serra_met'], 'note': 'Mancio Serra de Leguizamon joined the 168 men of Francisco Pizarro in 1532. He claimed to be first into Cuzco in 1533. Legend says he took a golden sun disk from the temple of the sun and lost it gambling that night.'}),
        T(['I married an Inca noblewoman, and later a Spanish woman. I was mayor of Cuzco for a while. A man of substance.',
           'And now guilt keeps me awake. Bring my notary the memories he needs. I must tell the king the truth.'],
          ['serra_met', '!will_won']),
        T(['It is written. The last of the conquerors has told the truth.',
           'Everything my Indian workers produced, my estate too, belongs to them. Since it was once their own.'],
          ['will_won']),
    ]),
    'priest': NPC('Priest', 'c12_priest', [
        T(['He is not the only one who took. But he may be the only one who wants to confess it to the king.',
           'In Spain the church and the state are tied together. It came here too. First came priests like me, then the missionaries.'],
          ['!priest_met'], True, {'set': ['priest_met'], 'note': 'Iberian ways came with the conquerors: close ties between church and state, a bureaucracy of men trained as lawyers and judges, and the church, first with priests and then with missionaries.'}),
        T(['Pray for him. And help the notary.']),
    ]),
    'notary': NPC('The Notary', 'c12_notary', [
        T(['Notaries go with every Spanish expedition. We write down claims, contracts and wills. That is the law of Castile.',
           'But this will is different. He wants to tell the king what the conquest really did. He needs witnesses, and he is too weak to remember it all.',
           'The rift is open. Go back through it. Bring me four memories: Mexico, the treasure fleet, the debate in Spain, and the gold of Brazil.'],
          ['serra_met', '!notary_met'], True,
          {'set': ['notary_met'], 'note': 'Notaries went with the Spanish expeditions, and a body of laws based on those of Castile came with them. Spanish legalism was part of the conquest.'}),
        T(['Talk to Captain Mancio Serra first. He is in his courtyard, just to the west.'], ['!serra_met']),
        T(['Four memories: Mexico, the fleet, Spain and Brazil. The road west goes down to the coast and on to New Spain.'],
          ['notary_met', '!grid_won']),
        T(['All four memories! Now help me write it down. I will read each line, and you tell me which words are truly his.'],
          will_done(['!will_played']), True, {'mod': 'game:will'}),
        T(['It is signed and sealed. The king will read every word. And look, the rift is pulling at the plaza.'],
          will_done(['will_played', '!will_won']), True,
          {'set': ['will_won'], 'shards': 1, 'note': 'In his will Mancio Serra called himself the last of the conquerors and said that "we have destroyed by our evil behavior such a government as was enjoyed by these natives."'}),
        T(['Keep going. I still need the memories you have not brought.'], ['notary_met', '!will_won']),
        T(['Perhaps his conscience made him remember the Inca too kindly. But he wrote it down. That matters.']),
    ]),
    'poma': NPC('Guaman Poma de Ayala', 'c12_poma', [
        T(['The rift pulls my voice here from a little later. I am Guaman Poma. I speak Quechua and Spanish, and I am writing a long report. I hope it reaches King Philip III.',
           'I draw pictures in it too. They show not the laws, but how the empire really works, seen by an Indian.',
           'At the quicksilver mines of Huancavelica my people are punished and die. Nobles are whipped because a few men are missing from the mita.'],
          ['!poma_met'], True,
          {'set': ['poma_met'], 'note': 'Guaman Poma de Ayala, a bilingual Andean, wrote an illustrated report he hoped would reach King Philip III. He described abuses at the quicksilver mines of Huancavelica and the mita, the forced labor draft.'}),
        T(['Can you name the words of this new world? Prove it, and I will add you to my book.'], ['poma_met', '!poma_quiz'], True,
          quiz=Q('vocab', ['Good. You listen better than the officials do. Take this.'], {'set': ['poma_quiz'], 'shards': 1}, 'No. Read more carefully, and come back.')),
        T(['And they are not even paid for the walk to the mines and back. There is no remedy.']),
    ]),
    'cacique': NPC('Andean Cacique', 'c12_cacique', [
        T(['I am a cacique, a noble of my people. At the mines they hang one noble by his feet and whip another on a llama.',
           'Many of our people leave their villages to escape the labor and the taxes. They work for Spanish landowners or go to the cities.'],
          ['!cacique_met'], True, {'set': ['cacique_met']}),
        T(['Our people learned the Spanish courts. We sue. Lawsuits are almost a way of life now.'],
          ['cacique_met'], False, {'note': 'Indian communities used the Spanish courts to defend their lands and rights, and litigation became almost a way of life.'}),
    ]),
    'draftee': NPC('Mita Worker', 'c12_mitayo', [
        T(['The mita is calling my village again. By 1572 it sends about 13,000 workers a year to Potosi.',
           'Some go to the mercury mountain at Huancavelica. Mercury and silver together. They call it the great marriage of Peru.'],
          ['!mita_met'], True,
          {'set': ['mita_met'], 'note': 'By 1572 the mining mita in Peru sent about 13,000 workers a year to Potosi. Mercury from Huancavelica, used to refine the silver, made the "great marriage of Peru."'}),
        T(['Coca leaves keep us going up there. The Spanish sell them to us.']),
    ]),
    'tupac': NPC('Tupac Amaru II', 'c12_tupac', [
        T(['The rift brings me from 1780. I am Jose Gabriel Condorcanqui, a mestizo. I claim descent from the Incas, so they call me Tupac Amaru.',
           'More than 70,000 Indians, mestizos and even a few Creoles rise with me against the worst abuses of the colonial regime.'],
          ['!tupac_met'], True,
          {'set': ['tupac_met'], 'note': 'Tupac Amaru II, a mestizo who claimed Inca descent, led a great revolt in Peru from 1780. More than 70,000 joined. He was captured and executed, and the revolt smoldered until 1783.'}),
        T(['They will capture me and execute me. But the revolt will burn on until 1783.',
           'It fails because the Creoles fear a real social upheaval more than they hate the government.']),
    ], showIf=['convoy_won']),
    'creole': NPC('Creole Gentleman', 'c12_creole', [
        T(['I was born here in Peru, so they call me a Creole. The best posts still go to peninsulares, men born in Spain.',
           'My grandfather was a conqueror. Now the bureaucrats and merchants run things.'],
          ['!creole_met'], True,
          {'set': ['creole_met'], 'note': 'Peninsulares were people born in Spain. Creoles were whites born in the New World. By about 1570 bureaucrats, merchants and colonists replaced the generation of conquerors.'}),
        T(['We Creoles run the local economy, from our haciendas and mines. Still, the Europeans look down on anyone born here.']),
    ]),
    'weaver': NPC('Weaver', 'c12_weaver', [
        T(['So many sheep in the valleys now. Their wool comes to little workshops like mine, where women weave common cloth.',
           'We make what we need here. Only the luxuries come from Europe.'],
          ['!weaver_met'], True,
          {'set': ['weaver_met'], 'note': 'Sheep raising led to small textile sweatshops, where common cloth was made, usually by women. Spanish America became self-sufficient in basic foods and goods.'}),
        T(['Thread, cloth, and more thread.']),
    ]),
}


# ==========================================================================
# 2. Mexico City, 1521 to 1535
# ==========================================================================

def mexico():
    m = Map(42, 28, '.')
    m.rect(0, 0, 42, 5, '~'); m.rect(0, 0, 6, 28, '~'); m.rect(0, 25, 42, 3, '~')
    m.rect(6, 5, 36, 1, ':'); m.rect(6, 24, 36, 1, ':'); m.rect(6, 5, 1, 20, ':')
    m.rect(41, 5, 1, 20, ':')
    # the causeway across the lake to the west
    m.rect(0, 14, 7, 2, '='); m.put(0, 14, '1'); m.put(0, 15, '1')
    # the road east toward the coast
    m.rect(36, 19, 6, 2, ','); m.put(41, 19, '2'); m.put(41, 20, '2')
    # the new Spanish town in the middle: streets in a grid
    m.rect(7, 14, 34, 2, ','); m.rect(19, 6, 2, 19, ',')
    m.rect(14, 10, 12, 4, 'v')
    m.deco('c12_church_new', 16, 9, half=3, up=3)
    m.deco('c12_scaffold', 24, 9, half=2, up=2)
    m.deco('c12_casa', 11, 20, half=3, up=2); m.deco('c12_casa', 28, 22, half=3, up=2)
    # what is left of Tenochtitlan
    m.deco('c12_pyramid', 33, 10, half=5, up=4)
    m.deco('c12_rubble', 27, 7, half=1); m.deco('c12_rubble', 38, 13, half=1)
    # a market and canoes at the shore
    for x in (9, 12): m.put(x, 18, 'N')
    m.deco('c12_canoe', 3, 9, solid=False); m.deco('c12_canoe', 25, 26, solid=False)
    m.deco('c12_crates', 35, 17, half=1)
    for x, y in ((8, 7), (39, 7), (8, 23), (39, 23)): m.put(x, y, 'Q')
    m.who('poet', 31, 13); m.who('ally', 36, 15); m.who('planner', 17, 13)
    m.who('captain', 9, 12); m.who('sahagun', 23, 17); m.who('mother', 14, 22)
    m.who('manila', 34, 18); m.who('sorjuana', 26, 12); m.who('castas', 33, 21)
    m.put(7, 6, '*'); m.put(40, 6, '*'); m.put(7, 23, '*')
    return m


MEXICO_PEOPLE = {
    'poet': NPC('Aztec Poet', 'c12_poet', [
        T(['This was Tenochtitlan, the great island city. In 1519 Cortes came with 600 men. Moctezuma II was captured and killed.',
           'Disease, starvation and battle brought the city down in 1521. Now they build Mexico City on top of it. Hear our song.',
           'We are crushed to the ground, we lie in ruins. There is nothing but grief and suffering, where once we saw beauty and valor.'],
          ['!poet_met'], True,
          {'set': ['poet_met'], 'note': 'In 1519 Hernan Cortes led 600 men to Mexico. With Indian allies he reached Tenochtitlan. Moctezuma II was captured and killed, and the city fell in 1521 to disease, starvation and battle.'}),
        T(['Where once we saw beauty and valor.']),
    ]),
    'ally': NPC('Indian Ally', 'c12_ally', [
        T(['The Aztecs ruled over my town. When the Spanish beat us in battle, we joined them against our old overlords.',
           'Without us, a few hundred strangers could never have besieged this city.'],
          ['!ally_met'], True,
          {'set': ['ally_met'], 'note': 'Internal divisions helped the Spanish. Cortes won the support of peoples defeated in battle and of the Aztecs\' traditional enemies, and with these Indian allies he besieged Tenochtitlan.'}),
        T(['Were we wise? Ask me again in twenty years.']),
    ]),
    'planner': NPC('Town Planner', 'c12_planner', [
        T(['Spanish towns here are not like the tangled old cities of Europe. We lay them out in a grid, like a checkerboard.',
           'In the middle goes the central plaza. Around it, the town hall, the major church and the governor\'s palace.',
           'The plan for Mexico City is still blank. Lay it out for me?'],
          ['poet_met', '!grid_played'], True, {'mod': 'game:grid'}),
        T(['Talk to the people of this city first. The poet by the old temple knows what was here before.'], ['!poet_met']),
        T(['A proper Spanish city, built on Roman models. Conquest means settlement now. Take this memory to your notary.'],
          ['grid_played', '!grid_won'], True,
          {'set': ['grid_won'], 'shards': 1, 'note': 'Spanish American cities were usually laid out in a grid, with the town hall, the major church and the governor\'s palace on the central plaza.'}),
        T(['Every new town gets the same plan. By 1570 there are 192 Spanish cities and towns in the Americas.']),
    ]),
    'captain': NPC('Old Captain of Cortes', 'c12_conquistador', [
        T(['"God in heaven, the king in Spain, and me here." That was my motto. Out here, a captain rules by force of will.',
           'We signed on for shares of the loot. The crown took one-fifth of all treasure. If you brought a horse, double shares.'],
          ['!captain_met'], True,
          {'set': ['captain_met'], 'note': 'Conquerors signed up on a shares basis. The crown received one-fifth of all treasure, and men who brought horses or special skills got double shares.'}),
        T(['Horses, guns and steel against stone weapons. And disease was our silent ally.'], ['captain_met'], False,
          {'note': 'Spanish success came from horses, firearms and steel weapons, ruthless leadership, epidemic disease (a silent ally), and divisions inside the Indian empires.'}),
    ]),
    'sahagun': NPC('Fray Bernardino de Sahagun', 'c12_friar', [
        T(['I am a Franciscan. I learned Nahuatl, the Aztec language, and I am writing an encyclopedia of Aztec culture in two languages.',
           'Other priests write histories and grammars of the native languages too. Mostly, it helps us convert people.'],
          ['!sahagun_met'], True,
          {'set': ['sahagun_met'], 'note': 'Franciscan friar Bernardino de Sahagun (1499-1590) became an expert in Nahuatl and wrote a bilingual encyclopedia of Aztec culture.'}),
        T(['Answer me a question about cause and effect, as my elders do for me.'], ['sahagun_met', '!sahagun_quiz'], True,
          quiz=Q('cause', ['A careful mind. Here, this was tucked into my notebook.'], {'set': ['sahagun_quiz'], 'shards': 1}, 'Not quite. Think about it, and come back.')),
        T(['Not every churchman agrees with me. In Yucatan, Bishop Diego de Landa burned the ancient Maya books.']),
    ]),
    'mother': NPC('Nahua Mother', 'c12_mother', [
        T(['Smallpox, influenza, measles. We never knew these sicknesses, and our bodies had no defense.',
           'Central Mexico had perhaps 25 million people in 1519. By 1580 there will be fewer than 2 million.',
           'Now their cattle, sheep and horses graze where our villages stood.'],
          ['!mother_met'], True,
          {'set': ['mother_met'], 'note': 'War, destruction and above all disease cut Central Mexico\'s population from about 25 million in 1519 to under 2 million in 1580. European livestock spread over the emptied land.'}),
        T(['In Peru it is the same. Ten million people there will fall to a million and a half between 1530 and 1590.']),
    ]),
    'manila': NPC('Manila Galleon Merchant', 'c12_manila', [
        T(['Two great galleons a year cross from Manila in the Philippines to Mexico. Chinese silks, porcelain, lacquer!',
           'From here they go on with the silver, in the convoy to Spain. Will you carry this bale of silk to the fleet at Havana?'],
          ['grid_won', '!silk_got'], True,
          {'set': ['silk_got'], 'note': 'Two great galleons a year sailed from Manila in the Philippines to Mexico with Chinese silks, porcelain and lacquer. These goods then went on the convoy to Spain with the American silver.'}),
        T(['Silk from China, silver from Mexico. All the world meets in this market.'], ['!grid_won']),
        T(['Take it to the admiral of the fleet in Havana. The road east leads to the coast.'], ['silk_got', '!goods_loaded']),
        T(['Safe aboard? Good. My partners in the merchant guild will be pleased.']),
    ]),
    'sorjuana': NPC('Sor Juana Ines de la Cruz', 'c12_sorjuana', [
        T(['The rift has pulled me from the 1600s. I am a nun, a poet, a musician. They welcome me at the court of the viceroy.',
           'Here, a woman who writes is rare. Some day my superiors will make me give up my library.'],
          ['!juana_met'], True,
          {'set': ['juana_met'], 'note': 'Sor Juana Ines de la Cruz (1651-1695) was a Mexican nun, poet and musician welcomed at the viceroy\'s court. She later gave up her library at her superiors\' urging.'}),
        T(['Schools in Mexico City and Lima opened in the 1550s. More than 70 universities will follow.']),
    ]),
    'castas': NPC('Mestiza Shopkeeper', 'c12_mestiza', [
        T(['My father was Spanish and my mother Indian, so I am a mestiza. Many of us are mixed now.',
           'People are ranked by birth and color. They call it the sociedad de castas.'],
          ['!castas_met'], True,
          {'set': ['castas_met'], 'note': 'Mestizos were people of mixed European and Indian ancestry. Society was ranked by birth and color in a system called the sociedad de castas.'}),
        T(['The castas grow every year. One day there may be as many of us as anyone.']),
    ]),
}


# ==========================================================================
# 3. Havana, the treasure fleet
# ==========================================================================

def havana():
    m = Map(40, 28, '_')
    m.rect(0, 0, 40, 3, '.')
    m.rect(0, 0, 40, 1, 'Q'); m.rect(0, 0, 1, 16, 'Q'); m.rect(39, 0, 1, 16, 'Q')
    m.put(1, 1, '.')
    m.rect(0, 16, 40, 12, '~')
    m.rect(1, 16, 38, 1, 'E')
    # the town along the top of the quay
    m.deco('c12_casa', 7, 6, half=3, up=2); m.deco('c12_counting', 18, 6, half=4, up=3)
    m.deco('c12_casa', 28, 6, half=3, up=2)
    # the fortress on the point
    m.deco('c12_fort', 34, 14, half=4, up=4)
    # piers: west to New Spain, the main jetty, east home to Spain
    m.rect(3, 16, 3, 9, 'v'); m.put(4, 24, '22')
    m.rect(17, 16, 5, 1, 'v')
    m.rect(26, 16, 3, 9, 'v'); m.put(27, 24, '33')
    m.deco('c12_galleon', 13, 24, half=4, up=5)
    m.deco('c12_galleon2', 22, 25, half=4, up=5)
    m.deco('c12_crates', 10, 12, half=1); m.deco('c12_crates', 24, 11, half=1)
    m.deco('c12_barrels', 14, 14); m.deco('c12_cannon', 30, 14)
    for x in (12, 25, 35): m.put(x, 1, 'Q')
    m.who('admiral', 19, 15); m.who('harbor', 8, 14); m.who('smuggler', 37, 3)
    m.who('oldsailor', 29, 11); m.who('reformer', 2, 9); m.who('cartagena', 16, 9)
    m.who('guard', 33, 4); m.who('merchant', 23, 9)
    m.put(38, 1, '*'); m.put(1, 14, '*')
    m.put(19, 12, '@')
    return m


HAVANA_PEOPLE = {
    'admiral': NPC('Admiral of the Fleet', 'c12_admiral', [
        T(['Two fleets sail from Spain each year. They trade for silver, then meet here at Havana and sail home together. A convoy.',
           'You carry silk from the Manila galleons? Good. Bring it aboard, and we sail.'],
          ['silk_got', '!goods_loaded'], True,
          {'set': ['goods_loaded'], 'note': 'To beat foreign rivals and pirates, Spain used a convoy system. Two fleets sailed each year from Spain, traded for precious metals, and met at Havana before sailing home.'}),
        T(['Two fleets meet here every year. Come back when you have cargo for us.'], ['!silk_got']),
        T(['Silk is stowed, silver is stowed. Take the helm and keep the convoy together all the way to Spain.'],
          ['goods_loaded', '!convoy_played'], True, {'mod': 'game:convoy'}),
        T(['Home safe, every galleon! Spain will have its silver. Take this memory back with you.'],
          ['convoy_played', '!convoy_won'], True,
          {'set': ['convoy_won'], 'shards': 1, 'note': 'The convoys were cumbersome but worked. Pirates sometimes took single ships and storms sank others, but only one whole fleet was ever lost, to the Dutch in 1627.'}),
        T(['Test me on the dates, sailor. A good officer knows his history.'], ['convoy_won', '!admiral_quiz'], True,
          quiz=Q('timeline', ['You would make a fine navigator. Take this.'], {'set': ['admiral_quiz'], 'shards': 1}, 'Wrong. Study your dates and come back.')),
        T(['The galleons are big and heavily armed. They carry the silver that belongs to the crown.']),
    ]),
    'harbor': NPC('Harbor Master', 'c12_harbormaster', [
        T(['Havana and Cartagena are heavily fortified ports. They shelter the treasure ships.',
           'Coast guard fleets clear the waters of raiders before the convoy sails.'],
          ['!harbor_met'], True,
          {'set': ['harbor_met'], 'note': 'Heavily fortified Caribbean ports such as Havana and Cartagena sheltered the treasure ships, while coast guard fleets cleared the waters of raiders.'}),
        T(['The west pier goes back to New Spain. The east pier is the way home to Spain, once the convoy sails.']),
    ]),
    'smuggler': NPC('Smuggler', 'c12_smuggler', [
        T(['Shh. Only Spaniards may trade with the colonies, and only through Seville. The prices stay high.',
           'So the colonists buy from foreigners on the quiet. Contraband. Everyone does it.'],
          ['!smuggler_met'], True,
          {'set': ['smuggler_met'], 'note': 'Spain allowed only Spaniards to trade with America, through Seville. Colonists wanted more freedom to trade, and contraband with foreigners flourished.'}),
        T(['You saw nothing.']),
    ]),
    'oldsailor': NPC('Old Sailor', 'c12_sailor', [
        T(['Pirates pick off a ship now and then, and storms take others. But a whole fleet? Only once.',
           'It was 1627. The Dutch took the whole treasure fleet. I was lucky to be on the beach that year.'],
          ['!oldsailor_met'], True, {'set': ['oldsailor_met']}),
        T(['Stay close to the convoy. Alone, you are a prize.']),
    ]),
    'reformer': NPC('Bourbon Official', 'c12_bourbon', [
        T(['The rift carries me from 1778. Under King Charles III we are reforming the empire.',
           'The old convoys ended in the 1730s. This year, new ports in Spain and America open for trade.'],
          ['!reformer_met'], True,
          {'set': ['reformer_met'], 'note': 'The Bourbon reforms of Charles III (r. 1759-1788) changed colonial trade. The convoy system was abandoned, and in 1778 new ports in Spain and America were opened.'}),
        T(['When the English held Havana in 1762, Cuban trade boomed. Madrid noticed.']),
    ], showIf=['convoy_won']),
    'cartagena': NPC('Sailor from Cartagena', 'c12_sailor2', [
        T(['I came up from Cartagena with the silver from the south. Cartagena is a fortress port too, like Havana.'],
          ['!cartagena_met'], True, {'set': ['cartagena_met']}),
        T(['Silver from Peru, silver from Mexico. All of it meets here.']),
    ]),
    'guard': NPC('Fort Soldier', 'c12_soldier', [
        T(['Other Europeans look at the Indies trade with envy. Pirates too. That is why these walls are so thick.'],
          ['!guard_met'], True, {'set': ['guard_met']}),
        T(['All quiet on the wall today.']),
    ]),
    'merchant': NPC('Guild Merchant', 'c12_guildman', [
        T(['I belong to the consulado, the merchant guild of Seville. We have branches in Mexico City and Lima.',
           'We control the goods sent to America and handle much of the silver that comes back. And we keep prices high.'],
          ['!guild_met'], True,
          {'set': ['guild_met'], 'note': 'The consulado, a merchant guild in Seville with branches in Mexico City and Lima, controlled goods shipped to America and kept prices high in the colonies.'}),
        T(['Business is business.']),
    ]),
}


# ==========================================================================
# 4. Spain: Seville and Valladolid
# ==========================================================================

def spain():
    m = Map(42, 28, '_')
    m.rect(0, 0, 42, 4, '.')
    m.rect(0, 0, 42, 1, 'C'); m.rect(0, 0, 1, 20, 'C'); m.rect(41, 0, 1, 28, 'C')
    # the river at Seville, with a quay
    m.rect(0, 20, 26, 8, '~'); m.rect(1, 20, 24, 1, 'E')
    m.rect(8, 20, 3, 7, 'v'); m.put(9, 26, '3')
    m.deco('c12_galleon', 16, 26, half=4, up=5)
    # Seville: the Board of Trade and houses
    m.deco('c12_tradehouse', 8, 8, half=5, up=3)
    m.deco('c12_casa', 20, 8, half=3, up=2)
    m.deco('c12_crates', 4, 17, half=1); m.deco('c12_barrels', 21, 18)
    # Valladolid: the hall of the debate, with a garden in front
    m.rect(26, 4, 15, 16, '.')
    m.deco('c12_hall', 33, 9, half=6, up=4)
    m.rect(28, 11, 11, 6, 'v')
    m.put(28, 18, 'J'); m.put(38, 18, 'J'); m.put(27, 11, 'C'); m.put(39, 11, 'C')
    # the road west to Lisbon and Brazil
    m.rect(26, 20, 15, 2, ','); m.rect(29, 22, 2, 6, ',')
    m.put(29, 27, '44')
    m.who('board', 8, 10); m.who('lascasas', 30, 13); m.who('sepulveda', 36, 13)
    m.who('judge', 33, 12); m.who('granada', 15, 13); m.who('moncada', 22, 12)
    m.who('exile', 4, 13); m.who('woman', 35, 23); m.who('clerk', 12, 18)
    m.put(1, 2, '*'); m.put(40, 26, '*')
    return m


SPAIN_PEOPLE = {
    'board': NPC('Board of Trade Official', 'c12_board', [
        T(['The Board of Trade in Seville controls all commerce with America. We register every ship and passenger, keep the charts and collect the taxes.',
           'The fleet is in from Havana? Then the silver must be registered. Let me count... done.',
           'Most of this will not stay in Spain. It goes out again for the king\'s wars, his debts, and goods to send back to the Indies.'],
          ['convoy_won', '!registered'], True,
          {'set': ['registered'], 'note': 'A Board of Trade in Seville controlled all commerce with America. It registered ships and passengers, kept charts and collected taxes. Probably less than half the silver stayed in Spain.'}),
        T(['Almost all trade with America passes through Seville. Come back when a fleet arrives.'], ['!convoy_won']),
        T(['After 1710 the trade moves to the nearby port of Cadiz. But for now, everything comes through my office.']),
    ]),
    'clerk': NPC('Dock Clerk', 'c12_clerk', [
        T(['So much silver, and yet prices keep rising. First here in Spain, and then all over Western Europe.'],
          ['!clerk_met'], True,
          {'set': ['clerk_met'], 'note': 'American treasure contributed to a sharp rise in prices, a general inflation, first in Spain and then across Western Europe in the sixteenth century.'}),
        T(['Count, register, count again.']),
    ]),
    'lascasas': NPC('Bartolome de Las Casas', 'c12_lascasas', [
        T(['I was a conqueror once, and an encomendero with Indians granted to me. Then I became a Dominican friar.',
           'For years I have fought to protect the Indians from abuse. In 1550 the king stopped all new conquests and called this commission at Valladolid to judge.',
           'Sepulveda says the conquest is just. Help me answer him.'],
          ['registered', '!debate_played'], True,
          {'set': ['lascasas_met'], 'mod': 'game:debate', 'note': 'Bartolome de Las Casas, a former conqueror and encomendero, became a Dominican friar and bishop of Chiapas. He defended the Indians and criticized Spanish brutality.'}),
        T(['The commission meets after the fleet business is done. Go to the Board of Trade in Seville first.'], ['!registered']),
        T(['"The Indians are our brothers, and Christ has given his life for them." Thank you, friend. Take this memory.'],
          ['debate_played', '!debate_won'], True,
          {'set': ['debate_won'], 'shards': 1, 'note': 'At Valladolid in 1550 Las Casas argued that the Indians were rational people who had never harmed Christians, so conquest was unjust, and conversion must be peaceful.'}),
        T(['The results are mixed. His book is censored, but the conquests go on. Still, someone had to speak out.']),
    ]),
    'sepulveda': NPC('Juan Gines de Sepulveda', 'c12_sepulveda', [
        T(['I am a scholar. My book of 1548 rests on Aristotle. The conquest is fully justified.',
           'Some peoples were born to serve. That is all I will say to you.'],
          ['!sep_met'], True,
          {'set': ['sep_met'], 'note': 'In 1548 Juan Gines de Sepulveda, basing his arguments on Aristotle, wrote that the conquest was fully justified and that some peoples "were born to serve."'}),
        T(['My book censored? Hmph. The conquests will continue anyway.'], ['debate_won']),
        T(['Aristotle is clear on this.']),
    ]),
    'judge': NPC('Royal Judge', 'c12_judge', [
        T(['The king wants to know if his conquests are legal and moral. Who are the Indians? May they be converted by force?',
           'We hear both sides. Then we decide.'],
          ['!judge_met'], True, {'set': ['judge_met']}),
        T(['Spain cares about the law of its actions. Even if the conquerors often do not.']),
    ]),
    'granada': NPC('Veteran of Granada', 'c12_veteran', [
        T(['1492! I was there when Granada fell, the last Muslim kingdom in Spain. Ferdinand and Isabella rode in.',
           'That same year Their Majesties backed a Genoese sailor named Columbus.'],
          ['!granada_met'], True,
          {'set': ['granada_met'], 'note': 'In 1492 Ferdinand and Isabella conquered Granada, the last Muslim kingdom in Iberia. The same year they backed the Genoese mariner Christopher Columbus.'}),
        T(['Spain was a frontier for centuries, Christians against Muslims. That made us who we are.']),
    ]),
    'exile': NPC('Departing Family', 'c12_exile', [
        T(['In 1492 the crown ordered the Jews of Spain to convert or leave. We are leaving.',
           'As many as 200,000 people may go. It will badly disrupt the economy.'],
          ['!exile_met'], True,
          {'set': ['exile_met'], 'note': 'In 1492 Spain ordered Jews to convert or leave the country. As many as 200,000 people may have left, disrupting the economy.'}),
        T(['We will start again somewhere else.']),
    ]),
    'moncada': NPC('Sancho de Moncada', 'c12_moncada', [
        T(['The rift brings me from 1619. Look at Spain! All that silver, and we are poor.',
           'I have written it plainly. The poverty of Spain resulted from the discovery of the Indies.'],
          ['!moncada_met'], True,
          {'set': ['moncada_met'], 'note': 'In 1619 Sancho de Moncada wrote that "the poverty of Spain resulted from the discovery of the Indies." Silver flowed out of Spain to pay for wars, debts and manufactured goods.'}),
        T(['Where in the world is everything? Tell me, and I will believe you understand this empire.'], ['moncada_met', '!moncada_quiz'], True,
          quiz=Q('region', ['You know the map better than our ministers. Take this.'], {'set': ['moncada_quiz'], 'shards': 1}, 'No. Look at the map again.')),
        T(['Silver came in, and silver went out.']),
    ]),
    'woman': NPC('Spanish Settler', 'c12_settler', [
        T(['I sail for the Indies next year. By now many Spanish women go too. Ines Suarez went with the conquerors of Chile!'],
          ['!woman_met'], True,
          {'set': ['woman_met'], 'note': 'By the 1510s larger numbers of Spanish women emigrated. A few, like Ines Suarez, the heroine of the conquest of Chile, joined the expeditions.'}),
        T(['The road west goes to Lisbon. From there, ships sail to Brazil.']),
    ]),
}


# ==========================================================================
# 5. Brazil: the sugar coast and the gold hills
# ==========================================================================

def brazil():
    m = Map(42, 32, '.')
    # the hills of Minas Gerais to the north, the coast to the south
    m.rect(0, 0, 42, 3, 'M')
    m.rect(0, 0, 1, 26, 'M'); m.rect(41, 0, 1, 26, 'T')
    m.rect(0, 26, 42, 6, '~'); m.rect(0, 25, 42, 1, ':')
    # the stream of the gold washings
    m.rect(1, 9, 30, 2, '~')
    m.rect(14, 9, 3, 2, '=')
    m.put(31, 9, 'K'); m.put(31, 10, 'K')
    m.rect(1, 11, 30, 1, ':'); m.rect(1, 8, 30, 1, ':')
    # Ouro Preto up in the hills
    m.deco('c12_church_gold', 28, 6, half=4, up=3)
    m.deco('c12_casa', 37, 6, half=3, up=2)
    m.rect(34, 3, 7, 1, 'M')
    m.rect(1, 3, 8, 5, 'd')
    m.put(1, 4, '5'); m.put(1, 5, '5')
    m.rect(2, 4, 13, 2, ',')
    # the road down to the coast
    m.rect(15, 3, 2, 22, ','); m.rect(15, 18, 24, 2, ',')
    # the sugar coast: cane, the mill, Salvador's church
    m.deco('c12_mill', 9, 19, half=5, up=3)
    m.deco('c12_church_coast', 29, 15, half=4, up=3)
    m.deco('c12_dyewood', 39, 22, half=1); m.deco('c12_dyewood', 36, 13, half=1)
    m.deco('c12_sugarloaf', 22, 22, solid=True)
    m.rect(36, 25, 3, 6, 'v'); m.put(37, 31, '4')
    for x, y in ((24, 13), (5, 13), (40, 16)): m.put(x, y, 'T')
    # gold in the washings
    for x, y in ((4, 11), (9, 8), (21, 11), (26, 8), (29, 11), (12, 11)): m.put(x, y, '+')
    m.who('paulista', 17, 6); m.who('collector', 35, 7); m.who('tiradentes', 23, 5)
    m.who('artist', 26, 7); m.who('miner', 7, 12); m.who('jesuit', 29, 17)
    m.who('millworker', 13, 21); m.who('planter', 5, 21); m.who('cutter', 38, 23)
    m.who('sailor', 35, 24)
    m.put(33, 3, '*'); m.put(1, 24, '*'); m.put(19, 24, '*')
    return m


BRAZIL_PEOPLE = {
    'paulista': NPC('Paulista', 'c12_paulista', [
        T(['We Paulistas are backwoodsmen from Sao Paulo. All through this century we have explored the interior, capturing Indians and hunting for metal.',
           'In 1695, gold! Here in the mountains. They call it Minas Gerais, the General Mines.',
           'Go down to the stream. Wash out five flakes of gold. Then the government will want its tax.'],
          ['!paulista_met'], True,
          {'set': ['paulista_met'], 'note': 'Paulistas, backwoodsmen from Sao Paulo, explored the interior, captured Indians and searched for metals. In 1695 they struck gold in Minas Gerais, the "General Mines."'}),
        T(['Five flakes. The stream runs right below us.'], ['paulista_met', 'gold<5']),
        T(['Gold! Now take it to the tax house in Ouro Preto, by the new church.'], ['gold>=5', '!gold_taxed']),
        T(['People leave the coast and the sugar fields to come here. About 5,000 more come from Portugal every year.']),
    ]),
    'collector': NPC('Royal Tax Collector', 'c12_collector', [
        T(['This is Ouro Preto, the center of government for the mines. Bring your gold here and pay the crown.'], ['gold<5']),
        T(['Five flakes. The crown keeps a heavy hand on these wild camps. Here is the tax. And here is what is left for you.',
           'Do not complain. The government means to control every grain of this gold.',
           'Strange, this was in the scale pan. It glows.'],
          ['gold>=5', '!gold_taxed'], True,
          {'set': ['gold_taxed'], 'shards': 1, 'note': 'The government, anxious to control the new wealth, used a heavy hand to collect taxes in Minas Gerais. From 1735 to 1760 Brazil was the greatest source of gold in the Western world.'}),
        T(['Much of this gold goes to Portugal, and from Portugal to England to pay for manufactured goods.']),
    ]),
    'tiradentes': NPC('Tiradentes', 'c12_tiradentes', [
        T(['The rift brings me from 1788. Now the government wants all the back taxes from the mines, at once.',
           'A few officials, thinkers and miners are planning an uprising for independence. I am one of them. A militia officer.',
           'They call me Tiradentes. If we are discovered, they will hang me.'],
          ['gold_taxed', '!plot_heard'], True,
          {'set': ['plot_heard'], 'shards': 1, 'note': 'In 1788 a government attempt to collect back taxes in Minas Gerais led to a plot for independence. It was discovered, and the militia officer nicknamed Tiradentes was hanged.'}),
        T(['Shh. Later. Pay your taxes like a loyal subject, for now.'], ['!gold_taxed']),
        T(['Take this memory of it. Someone should remember what we tried.']),
    ]),
    'artist': NPC('Church Builder', 'c12_artist', [
        T(['Gold pays for churches here. And churches need architects, artists and composers. There is work for all of us.'],
          ['!artist_met'], True,
          {'set': ['artist_met'], 'note': 'In Minas Gerais local gold wealth paid for churches, which in turn supported architects, artists and composers.'}),
        T(['See the gold on that altar? It came out of that stream.']),
    ]),
    'miner': NPC('Enslaved Miner', 'c12_miner', [
        T(['I wash gold all day for my owner. In the mines, as in the cane fields, slaves do the work.',
           'By 1775 more than half the people of these mountains will be slaves.'],
          ['!miner_met'], True,
          {'set': ['miner_met'], 'note': 'Slaves provided the labor in the gold mines, as on the plantations. By 1775 Minas Gerais had over 150,000 slaves out of a total population of 300,000.'}),
        T(['The water is cold. The work is long.']),
    ]),
    'jesuit': NPC('Jesuit Father', 'c12_jesuit', [
        T(['In 1549 the king sent a governor general to make Salvador the royal capital. We Jesuits came with him.',
           'Portugal claimed this land in 1500, when Pedro Alvares Cabral, sailing to India, landed here.'],
          ['!jesuit_met'], True,
          {'set': ['jesuit_met'], 'note': 'In 1500 Pedro Alvares Cabral, on his way to India, made a landing in Brazil. In 1549 the Portuguese king sent a governor general to make Salvador the royal capital, and the first Jesuits arrived.'}),
        T(['Here is a puzzle for you, about cause and effect in this colony.'], ['jesuit_met', '!jesuit_quiz'], True,
          quiz=Q('cause', ['Well reasoned. Take this, with my blessing.'], {'set': ['jesuit_quiz'], 'shards': 1}, 'Think again, and come back to me.')),
        T(['Pombal will drive us out of the Portuguese empire in 1759. Spain will do the same in 1767. But not yet.']),
    ]),
    'millworker': NPC('Enslaved Mill Worker', 'c12_millworker', [
        T(['Sugar cane must be processed right here in the field. We cut it, press it in the big mill, then boil the juice until it crystallizes.',
           'About 7,000 Africans are brought to Brazil every year to do this work. By the end of this century, about half of Brazil will be enslaved.'],
          ['!mill_met'], True,
          {'set': ['mill_met'], 'note': 'Brazilian sugar was cut, pressed in large mills and heated to crystallize. About 7,000 slaves a year came from Africa in the 1600s, and by 1700 about half of Brazil\'s people were slaves.'}),
        T(['The mill never stops in the harvest season. Neither do we.']),
    ]),
    'planter': NPC('Sugar Planter', 'c12_planter', [
        T(['About 150 sugar plantations line this coast, and the number will double by 1630. Brazil is the world\'s leading sugar producer.',
           'Mills cost a fortune, and the work needs many hands.'],
          ['!planter_met'], True,
          {'set': ['planter_met'], 'note': 'Around 1600 the Brazilian coast had roughly 150 sugar plantations, a number that doubled by 1630. Brazil was the world\'s leading sugar producer.'}),
        T(['The Dutch hold the northeast from 1630 to 1654. After that, they plant sugar in the Caribbean, and we lose our lead.']),
    ]),
    'cutter': NPC('Dyewood Trader', 'c12_dyewood_man', [
        T(['At first Portugal cared about only one thing here: these dyewood trees. The crown gave merchants licenses to cut them.',
           'Then in 1532 the king split the coast into captaincies, granted to nobles to settle.'],
          ['!cutter_met'], True,
          {'set': ['cutter_met'], 'note': 'At first Portugal was interested in Brazil\'s dyewood trees. In 1532 the crown divided the coast into captaincies, granted to Portuguese nobles to colonize.'}),
        T(['The red dye sells well in Europe.']),
    ]),
    'sailor': NPC('Portuguese Sailor', 'c12_sailor3', [
        T(['The pier leads back across the ocean to Spain. The hill road west runs over the mountains, back toward Peru.'],
          ['!bsailor_met'], True, {'set': ['bsailor_met']}),
        T(['No universities here, no printing press. Brazil is a land for sugar and gold.']),
    ]),
}


# ==========================================================================
# Assembling the areas
# ==========================================================================

def area(m, people, **a):
    c12 = dict(a.pop('c12', {}))
    c12['decor'] = m.decor
    c12['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c12['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c12'] = c12
    return a


GOLD = {'sprite': 'c12_gold', 'if': ['paulista_met'], 'name': 'Gold', 'text': 'A flake of gold from the washings.', 'do': {'add': {'gold': 1}}}

AREAS = {
    'cuzco': area(cuzco(), CUZCO_PEOPLE,
        name='Cuzco, 1589', sub='The old Inca capital in the Andes', ambient='dust', birds={'sprite': 'pigeon', 'n': 2},
        walkers=[{'sprite': 'c12_porter', 'path': [[2, 17], [12, 17]], 'speed': 12, 'pause': 3000}],
        scrolls=[
            'Mancio Serra got Indian laborers and a site in Cuzco, where he built a fine home on an Inca stonework foundation.',
            'In 1532 Francisco Pizarro attacked the Inca Empire, already weakened by civil war. Cuzco fell in 1533, but the Spanish built their capital, Lima, near the coast.',
            'Earlier, Mancio Serra had declared that everything produced by his Indian workers, even his estate, should belong to them, "since it was once their own."'],
        exits={
            '1': {'to': 'mexico', 'at': '1', 'if': ['notary_met'], 'locked': 'Talk to Mancio Serra and his notary before you leave Cuzco.',
                  'travel': 'Down from the Andes to Lima, and north by sea...\n\nThe rift pulls you back to 1521. Mexico.'},
            '5': {'to': 'brazil', 'at': '5', 'if': ['debate_won'], 'locked': 'The mountain road east is long and wild. Not yet.',
                  'travel': 'East over the mountains and through the forests...\n\nBrazil.'}},
        c12={'start': [20, 21]}),
    'mexico': area(mexico(), MEXICO_PEOPLE,
        name='Mexico City, 1521', sub='Built on the ruins of Tenochtitlan', ambient='leaves', birds={'sprite': 'gull', 'n': 2},
        walkers=[{'sprite': 'c12_townsman', 'path': [[8, 16], [17, 16]], 'speed': 13, 'pause': 2600}],
        scrolls=[
            'In 1493 Columbus\'s second expedition set up a colony on Hispaniola. The Caribbean was a testing ground for 40 years before the conquest of Mexico.',
            'By 1535 most of Central Mexico was under Spanish control. It became the core of the viceroyalty of New Spain.',
            'From 1540 to 1542 Francisco Vazquez de Coronado searched for mythical cities of gold, as far as what is now Kansas.'],
        exits={
            '1': {'to': 'cuzco', 'at': '1', 'step': [1, 0], 'travel': 'South by sea and up into the Andes...\n\nCuzco, 1589.'},
            '2': {'to': 'havana', 'at': '2', 'if': ['silk_got'], 'locked': 'The road to the coast leads to the fleet. You have nothing to bring the fleet yet.',
                  'travel': 'Down to the coast, and across the Gulf...\n\nHavana, Cuba. The fleets are gathering.'}},
        c12={'grid': {'at': [17, 12]}}),
    'havana': area(havana(), HAVANA_PEOPLE,
        name='Havana, Cuba', sub='Where the treasure fleets meet', birds={'sprite': 'gull', 'n': 3},
        walkers=[{'sprite': 'c12_docker', 'path': [[3, 8], [13, 8]], 'speed': 15, 'pause': 2200}],
        scrolls=[
            'Almost all trade from Spain to America passed through Seville, and after 1710 through the nearby port of Cadiz.',
            'At no time did American treasure make up more than one-fourth of the Spanish crown\'s income.'],
        exits={
            '2': {'to': 'mexico', 'at': '2', 'step': [0, -1], 'travel': 'West across the Gulf...\n\nMexico.'},
            '3': {'to': 'spain', 'at': '3', 'step': [0, -1], 'if': ['convoy_won'], 'locked': 'Ships only cross to Spain with the convoy. Talk to the admiral.',
                  'travel': 'Across the Atlantic with the convoy...\n\nSeville, Spain.'}},
        c12={'galleons': True}),
    'spain': area(spain(), SPAIN_PEOPLE,
        name='Seville and Valladolid', sub='Spain, the heart of the empire', birds={'sprite': 'gull', 'n': 1},
        scrolls=[
            'By the Treaty of Tordesillas in 1494, Castile and Portugal divided the world. Portugal\'s side came to include Brazil.',
            'The king ruled through the Council of the Indies in Spain. Viceroys in Mexico City and Lima ruled in his name, with royal courts called audiencias.'],
        exits={
            '3': {'to': 'havana', 'at': '3', 'step': [0, -1], 'travel': 'West across the Atlantic with the next fleet...\n\nHavana.'},
            '4': {'to': 'brazil', 'at': '4', 'step': [0, -1], 'if': ['debate_won'], 'locked': 'The debate at Valladolid is about to start. Stay for it.',
                  'travel': 'West to Lisbon, and across the Atlantic...\n\nThe rift drops you in Brazil, about 1700.'}},
        c12={}),
    'brazil': area(brazil(), BRAZIL_PEOPLE,
        name='Brazil, about 1700', sub='Sugar on the coast, gold in Minas Gerais', ambient='leaves', birds={'sprite': 'gull', 'n': 2},
        walkers=[{'sprite': 'c12_carrier', 'path': [[18, 20], [30, 20]], 'speed': 11, 'pause': 2800}],
        scrolls=[
            'From 1580 to 1640 the Habsburg kings of Spain also ruled Portugal and its empire.',
            'Rio de Janeiro, the port closest to the mines, grew in size and became the capital of Brazil in 1763.',
            'By 1600 Brazil had about 100,000 people: 30,000 Europeans, black slaves, and the rest Native Americans and people of mixed origin.'],
        items={'+': GOLD},
        exits={
            '4': {'to': 'spain', 'at': '4', 'step': [0, -1], 'travel': 'Back across the Atlantic...\n\nSpain.'},
            '5': {'to': 'cuzco', 'at': '5', 'step': [1, 0], 'travel': 'West over the mountains...\n\nThe rift pulls you back to Cuzco, 1589.'}},
        c12={'cane': [[2, 14, 4, 4], [19, 13, 4, 3], [2, 22, 4, 2], [20, 20, 9, 1]]}),
}


QUESTS = [
    {'id': 'will', 'title': 'The Last of the Conquerors', 'steps': [
        {'text': 'Meet the dying Mancio Serra', 'done': 'serra_met'},
        {'text': 'Talk to his notary', 'done': 'notary_met'}]},
    {'id': 'mexico', 'title': 'Crushed to the Ground', 'start': 'notary_met', 'steps': [
        {'text': 'Go west to Mexico. Meet the poet', 'done': 'poet_met'},
        {'text': 'Lay out the new city for the planner', 'done': 'grid_won'},
        {'text': 'Take silk from the Manila galleons', 'done': 'silk_got'}]},
    {'id': 'fleet', 'title': 'Two Fleets a Year', 'start': 'silk_got', 'steps': [
        {'text': 'Bring the silk to the admiral', 'done': 'goods_loaded'},
        {'text': 'Sail the convoy home to Spain', 'done': 'convoy_won'}]},
    {'id': 'spain', 'title': 'Our Brothers', 'start': 'convoy_won', 'steps': [
        {'text': 'Register the silver in Seville', 'done': 'registered'},
        {'text': 'Help Las Casas at Valladolid', 'done': 'debate_won'}]},
    {'id': 'gold', 'title': 'Gold in the Hills', 'start': 'debate_won', 'steps': [
        {'text': 'Go west to Brazil. Find the Paulista', 'done': 'paulista_met'},
        {'text': 'Wash 5 flakes of gold', 'done': 'gold>=5'},
        {'text': 'Pay the tax in Ouro Preto', 'done': 'gold_taxed'},
        {'text': 'Listen to Tiradentes', 'done': 'plot_heard'}]},
    {'id': 'testament', 'title': 'The Will', 'start': 'plot_heard', 'steps': [
        {'text': 'Write the will with the notary', 'done': 'will_won'}]},
    {'id': 'rift', 'title': 'The Stolen Sun', 'start': 'notary_met', 'steps': [
        {'text': 'Collect 15 time shards', 'done': 'shards>=15'},
        {'text': 'Enter the rift in the plaza', 'done': 'never'}]},
]


# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

VOCAB = [
    ('Encomienda', 'Grant of Indian laborers and their tribute to a Spanish settler'),
    ('Mita', 'Forced labor draft, used in Peru to send workers to the mines'),
    ('Conquistadors', 'Spanish conquerors of the Americas'),
    ('Hernan Cortes', 'Led 600 men to Mexico in 1519 and took Tenochtitlan'),
    ('Francisco Pizarro', 'Led fewer than 200 men against the Inca Empire in 1532'),
    ('Tenochtitlan', 'Aztec island capital, replaced by Mexico City'),
    ('New Spain', 'Viceroyalty with Mexico at its core, ruled from Mexico City'),
    ('Las Casas', 'Dominican friar who defended the Indians'),
    ('Sepulveda', 'Scholar who said the conquest was just and some were born to serve'),
    ('Potosi', 'Silver mining town in upper Peru, now Bolivia'),
    ('Huancavelica', 'Mercury mountain in Peru, used to refine silver'),
    ('Haciendas', 'Large rural estates that fed the colonies'),
    ('Board of Trade', 'Seville office that controlled all commerce with America'),
    ('Consulado', 'Merchant guild of Seville that kept colonial prices high'),
    ('Galleons', 'Big, heavily armed ships that carried the crown\'s silver'),
    ('Treaty of Tordesillas', '1494 treaty that divided the world between Castile and Portugal'),
    ('Council of the Indies', 'Council in Spain through which the king ruled the colonies'),
    ('Viceroy', 'The king\'s ruler in Mexico City or Lima'),
    ('Audiencias', 'Superior royal courts that ran judicial divisions'),
    ('Captaincies', 'Strips of Brazil\'s coast granted to Portuguese nobles in 1532'),
    ('Paulistas', 'Backwoodsmen from Sao Paulo who explored Brazil\'s interior'),
    ('Minas Gerais', 'Mining region of Brazil where gold was found in 1695'),
    ('Mestizos', 'People of mixed European and Indian ancestry'),
    ('Mulattos', 'People of mixed European and African ancestry'),
    ('Peninsulares', 'People in the colonies who were born in Spain'),
    ('Creoles', 'Whites born in the New World'),
    ('Sociedad de castas', 'Social ranking by birth and color in Spanish America'),
    ('Bourbon reforms', 'Charles III\'s changes to trade and rule in the colonies'),
    ('Tupac Amaru II', 'Mestizo leader of a great Indian revolt in Peru in 1780'),
    ('Sor Juana', 'Mexican nun and poet at the viceroy\'s court'),
]

TIMELINE = [
    ('Fall of Granada', 1492),
    ('Colony founded on Hispaniola', 1493),
    ('Treaty of Tordesillas', 1494),
    ('Cabral lands in Brazil', 1500),
    ('Cortes lands in Mexico', 1519),
    ('Tenochtitlan falls', 1521),
    ('Pizarro attacks the Incas', 1532),
    ('Cuzco falls to the Spanish', 1533),
    ('Salvador made royal capital', 1549),
    ('Debate at Valladolid', 1550),
    ('Mita sends 13,000 to Potosi', 1572),
    ('Mancio Serra writes his will', 1589),
    ('Dutch capture a treasure fleet', 1627),
    ('Gold found in Minas Gerais', 1695),
    ('Rio de Janeiro becomes capital', 1763),
    ('Jesuits expelled from Spain', 1767),
    ('Comunero Revolt', 1781),
    ('Tiradentes plot discovered', 1788),
]

REGIONS = [
    ('Mexico City', 'New Spain'), ('Tenochtitlan', 'New Spain'), ('Zacatecas silver', 'New Spain'),
    ('Sor Juana', 'New Spain'), ('Sahagun\'s encyclopedia', 'New Spain'),
    ('Cuzco', 'Peru'), ('Lima', 'Peru'), ('Huancavelica mercury', 'Peru'), ('Tupac Amaru II revolt', 'Peru'),
    ('Salvador', 'Brazil'), ('Minas Gerais', 'Brazil'), ('Ouro Preto', 'Brazil'), ('Paulistas', 'Brazil'),
    ('Board of Trade', 'Spain'), ('Valladolid debate', 'Spain'), ('Granada', 'Spain'), ('Cadiz', 'Spain'),
]

CAUSE = [
    ('Indians had no immunity to smallpox', 'Central Mexico fell from 25 million to under 2 million'),
    ('The Aztecs\' subjects resented their rule', 'Cortes gained Indian allies'),
    ('The Inca Empire was weakened by civil war', 'Fewer than 200 Spaniards brought it down'),
    ('Spain needed workers for Potosi', 'The mita sent about 13,000 men a year'),
    ('Spain feared pirates and foreign rivals', 'Two fleets a year sailed in convoy via Havana'),
    ('Only Spaniards could trade through Seville', 'Contraband with foreigners flourished'),
    ('American treasure flowed into Spain', 'Prices rose sharply across Europe'),
    ('Sepulveda said some were born to serve', 'The king called a debate at Valladolid in 1550'),
    ('Sugar mills cost a lot and needed labor', 'About 7,000 Africans a year were brought to Brazil'),
    ('Gold was found in Minas Gerais in 1695', 'A great gold rush pulled people inland'),
    ('Minas Gerais was taxed heavily', 'The 1788 Tiradentes plot for independence'),
    ('Creoles feared a social upheaval', 'Tupac Amaru\'s revolt failed'),
    ('The Treaty of Tordesillas divided the world', 'Brazil went to Portugal'),
    ('Livestock spread on emptied land', 'Cattle and sheep replaced Indian villages'),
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
        {'bg': 'walls', 'time': 'dusk', 'title': '1533', 'sub': 'Cuzco, capital of the Incas',
         'cam': {'from': [160, 104, 1.25], 'to': [300, 100, 1.15], 'dur': 9000},
         'actors': [A('c12_conquistador', 170, id='c1'), A('c12_serra', 230, id='serra'), A('c12_soldier', 290, id='c2', flip=True)],
         'lines': [
             {'text': 'Francisco Pizarro and fewer than 200 Spaniards have brought down the Inca Empire. Now Cuzco falls.'},
             {'text': 'A young soldier, Mancio Serra, tears the great golden disk of the sun from the temple wall. That same night he loses it gambling.',
              'do': [B(0, 'sparkle', x=230, y=120)]}]},
        {'bg': 'hall', 'time': 'night', 'title': 'September 1589', 'sub': 'The last of the conquerors', 'cut': 'wipe',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.1], 'dur': 8000},
         'actors': [A('c12_priest', 190, id='pr'), A('c12_serra', 240, id='old'), A('c12_notary', 290, id='no', flip=True)],
         'lines': [
             {'text': 'Fifty-six years later the old man lies dying. He calls a priest and a notary to write his will.'},
             {'text': 'The lost sun disk has come back as something else. It is tearing at time. The heroes land in Cuzco, at his door.',
              'do': [B(0, 'flash', color=0xc9b8ff)]}]},
    ],
    'outro': [
        {'bg': 'walls', 'time': 'dawn', 'title': 'A new empire', 'sub': 'Latin America, 1492 to 1800',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 9000},
         'actors': [A('c12_poet', 180, id='p'), A('c12_mestiza', 240, id='m'), A('c12_planter', 300, id='pl', flip=True)],
         'lines': [
             {'text': 'Conquest, disease and silver built a new world of Indians, Africans, Europeans and people of mixed birth.'},
             {'text': 'By 1800 there are about 13 million people in Spanish America and 2 million in Brazil. Revolts like Tupac Amaru\'s show trouble ahead.'}]},
        {'bg': 'city', 'time': 'night', 'weather': 'stars',
         'cam': {'from': [240, 100, 1.1], 'to': [240, 90, 1.25], 'dur': 4000},
         'props': [PR('rift', 240, id='rift', y=82, open=True)],
         'actors': [dict(h, hidden=False) for h in HEROES],
         'beats': [B(900, 'hop', who='hero*'), B(1300, 'rift', prop='rift', close=True), B(2400, 'flash', color=0xc9b8ff)],
         'lines': [{'text': 'The rift closes over the plaza of Cuzco. The old conqueror\'s will is signed. He told the king the truth.'}]}],
}

CHAPTER = {
    'id': 'ch12-early-latin-america',
    'title': 'Chapter 12: Early Latin America',
    'boss': {'name': 'The Stolen Sun Disk', 'hp': 2300, 'sprite': 'c12_sundisk',
             'bullets': {'rain': 'c12_ray', 'side': 'c12_die', 'aimed': 'c12_goldcoin', 'fan': 'c12_ray'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'Early Latin America', 'start': 'cuzco', 'shardsNeeded': 15, 'zoom': 1.5, 'music': 'caravan',
        'gateAt': 'the plaza of Cuzco', 'module': 'chapters/ch12/mod.js',
        'intro': 'Find 15 time shards to open the rift. Start with the dying Mancio Serra, in his courtyard to the west. Follow the gold arrow. Press J for your journal.',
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


# flags the mod sets itself (minigames)
MOD_FLAGS = {'never', 'grid_played', 'convoy_played', 'debate_played', 'will_played', 'memories'}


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
        for n in a['c12']['people']:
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
        1 for a in AREAS.values() for n in a['c12']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}] if d.get('shards'))
    if available < CHAPTER['world']['shardsNeeded'] + 1: errs.append(f'only {available} shards for {CHAPTER["world"]["shardsNeeded"]} needed')

    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c12']['people']} for aid, a in AREAS.items()}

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
        for n in a['c12']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]}')
    return errs, available


def main():
    errs, available = check()
    if errs:
        print('\n'.join(errs))
        sys.exit(1)
    path = f'data/chapters/{OUT}'
    with open(path, 'w') as f:
        json.dump(CHAPTER, f, indent=1, ensure_ascii=False)
        f.write('\n')
    people = sum(len(a['c12']['people']) for a in AREAS.values())
    print(f'wrote {path}: {len(AREAS)} areas, {people} people, {available} shards for {CHAPTER["world"]["shardsNeeded"]}')


if __name__ == '__main__':
    main()
