"""Builds data/chapters/ch17-industrial-west.json.

Every place, person, event and fact follows Chapter 17, "The Emergence of
Industrial Society in the West, 1750-1900" (Stearns, World Civilizations).
The wording is our own.

    python tools/build_ch17_world.py        (-v also prints the maps)

It then applies the harder questions in tools/questions/ch17.json by itself.

The chapter brings its own art and gameplay in src/chapters/ch17/ (world.module).
The "c17" block of each area is read only by that code:
  decor     [sprite, x, y, opt?]  big pictures (their footprint is marked X here)
  people    NPC defs placed by the mod (same fields as "npcs", plus "at")
  stations  places you carry a load to
"""
import json
import re
import subprocess
import sys
from collections import deque

GROUND = set('.,:_vsa')
SOLID = set('~EXHz')
BUILTIN = set('@*G')
OUT = 'ch17-industrial-west.json'
W, H = 44, 34
SKY = 6   # the top rows are the far city and the smog


class Map:
    def __init__(self, fill):
        self.g = [[fill] * W for _ in range(H)]
        self.decor, self.at, self.stations, self.over = [], {}, [], []
        self.rect(0, 0, W, SKY, 'X')
        self.rect(0, H - 1, W, 1, 'E')
        self.rect(0, SKY, 1, H - SKY, 'E'); self.rect(W - 1, SKY, 1, H - SKY, 'E')

    def put(self, x, y, s):
        for i, ch in enumerate(s):
            self.g[y][x + i] = ch

    def rect(self, x, y, w, h, ch):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.g[yy][xx] = ch

    def stairs(self, x, y, w, h=1):
        self.rect(x, y, w, h, 's')

    def bridge(self, x, y, w, h):
        self.rect(x, y, w, h, 'v')

    def west(self, y):
        self.put(0, y, 'x'); self.put(0, y + 1, 'x')

    def east(self, y):
        self.put(W - 1, y, 'p'); self.put(W - 1, y + 1, 'p')

    def deco(self, sprite, ax, ay, half=0, up=0, solid=True, dx=0):
        """A painted picture anchored bottom-centre on tile (ax, ay). Its footprint blocks walking."""
        if solid: self.rect(ax - half, ay - up, half * 2 + 1, up + 1, 'X')
        d = ['c17_' + sprite, ax, ay]
        if dx or not solid:
            o = {}
            if dx: o['dx'] = dx
            if not solid: o['flat'] = True
            d.append(o)
        self.decor.append(d)

    def each(self, sprite, *spots):
        for x, y in spots: self.deco(sprite, x, y)

    def gear(self, x, y):
        self.deco('bigwheel', x, y, half=2, up=1)

    def stack(self, x, y):
        self.deco('bigstack', x, y, half=1)

    def tower(self, x, y):
        self.deco('bigpipe', x, y, half=1)

    def door(self, x, y):
        self.deco('bigdoor', x, y, half=2, up=2)

    def who(self, key, x, y):
        self.at[key] = (x, y)

    def rows(self):
        return [''.join(r) for r in self.g]


def T(lines, cond=None, mark=False, do=None):
    t = {'lines': lines}
    if cond: t['if'] = [c if c.startswith(('shards', '!shards')) else
                        ('!c17_' + c[1:] if c[0] == '!' else 'c17_' + c) for c in cond]
    if mark: t['mark'] = True
    if do:
        d = dict(do)
        if 'set' in d: d['set'] = ['c17_' + f for f in d['set']]
        if 'add' in d: d['add'] = {'c17_' + f: n for f, n in d['add'].items()}
        t['do'] = d
    return t


def NPC(name, key, talk):
    return {'name': name, 'sprite': 'c17_' + key, 'talk': talk}


def chat(name, key, first, again, note):
    """Someone who teaches one thing, writes it in the journal, then makes small talk."""
    return NPC(name, key, [
        T(first, ['!met_' + key], True, {'set': ['met_' + key], 'note': note}),
        T(again)])


def witness(name, key, giver, counter, first, again, note):
    """One of the three voices a quest sends you to hear."""
    return NPC(name, key, [
        T(first, [giver, '!seen_' + key], True, {'set': ['seen_' + key], 'add': {counter: 1}, 'note': note}),
        T(again)])


def giver(name, key, item, start, done, first, busy, idle):
    """The person who hands you a load to carry."""
    return NPC(name, key, [
        T(first, [start, '!' + done, '!carrying'], True, {'mod': 'carry:' + item}),
        T([busy], [start, '!' + done, 'carrying']),
        T([idle])])


# ==========================================================================
# 1. Paris, 1789 to 1794
# ==========================================================================

def paris():
    # an upper terrace with stairs, a river with two bridges, crooked alleys
    m = Map(',')
    m.rect(1, 6, 42, 8, '_')
    m.rect(1, 14, 42, 2, 'H')
    m.stairs(13, 14, 4, 2); m.stairs(33, 14, 4, 2)
    m.rect(23, 16, 4, 17, '~')
    m.bridge(23, 20, 4, 2); m.bridge(23, 28, 4, 2)
    m.rect(1, 29, 12, 4, '.')
    m.deco('bastille', 9, 12, half=5, up=5)
    m.door(20, 10)
    m.deco('townhouse', 32, 11, half=3, up=3); m.deco('townhouse', 39, 11, half=3, up=3)
    m.deco('townhouse', 31, 19, half=3, up=2); m.deco('townhouse', 39, 19, half=3, up=2)
    m.deco('townhouse', 31, 27, half=3, up=2); m.deco('townhouse', 39, 27, half=3, up=2)
    m.deco('scaffold', 12, 23, half=1, up=1)
    m.deco('stall', 7, 30, half=1); m.deco('cart', 17, 31, half=1)
    m.gear(5, 19); m.stack(27, 12)
    m.each('lamp', (12, 16), (17, 16), (32, 16), (37, 16), (22, 23), (27, 23))
    m.each('tree', (2, 31), (5, 32), (3, 29), (2, 27))
    m.over = [(35, 22), (35, 30)]
    m.who('deputy', 18, 18); m.who('pamphlet', 6, 18 + 6); m.who('potato', 10, 30); m.who('weaver', 41, 22)
    m.who('robespierre', 16, 25); m.who('guard', 15, 12); m.who('peasant', 20, 31)
    m.who('artisan', 24, 9); m.who('american', 36, 13); m.who('soldier', 20, 17)
    m.put(2, 8, '*'); m.put(41, 31, '*')
    m.put(18, 22, '@')
    m.east(23)
    return m


PARIS_PEOPLE = {
    'deputy': NPC('Deputy of the Assembly', 'deputy', [
        T(['Welcome to Paris, 1789. The king called the old parliament to talk taxes, and we turned it into something new.',
           'But why now? Three forces shook Europe. Ask the pamphlet seller, the potato seller and the weaver.'],
          ['!dep_met'], True, {'set': ['dep_met'], 'note': 'Louis XVI called the traditional parliament about taxes. Middle-class members turned it into a modern assembly with voting by head.'}),
        T(['So: new ideas, growing trade and a population jump. Now see Robespierre by the guillotine. He wants a crowd.'],
          ['forces>=3', '!crowd_played'], True),
        T(['The crowd took the Bastille. Ideas and hunger together can change a whole country. Take this shard.',
           'The road east leads to Britain, where a quieter revolution is making a lot of noise.'],
          ['crowd_played', '!crowd_won'], True,
          {'set': ['crowd_won'], 'shards': 1, 'note': 'The French Revolution went from reform in 1789, to radical rule by 1792, to Napoleon in 1799. It spread ideas of equality under law.'}),
        T(['Three forces. The pamphlet seller, the potato seller and the weaver.'], ['dep_met', 'forces<3']),
        T(['Liberty, property, security and resistance to oppression. Our Declaration calls those natural rights.']),
    ]),
    'pamphlet': witness('Pamphlet Seller', 'pamphlet', 'dep_met', 'forces',
        ['Force one: ideas! Rousseau wants government by a general will. Voltaire attacks the church for crushing liberty.',
         'Enlightenment thinkers want free religion, a free press and limits on kings.'],
        ['Read all about it. Kings hate this part.'],
        'Enlightenment thinkers wanted freedom of religion and press and limits on kings and aristocrats. Their ideas helped trigger revolution.'),
    'potato': witness('Potato Seller', 'potato', 'dep_met', 'forces',
        ['Force two: people. Since about 1730 there are far more of us. These potatoes help. Better food, fewer dead children.',
         'But more children means many will never inherit a thing.'],
        ['France grew by half in fifty years. That is a lot of soup.'],
        'A population revolution began about 1730, helped by the potato. France grew 50 percent in half a century, Britain and Prussia 100 percent.'),
    'weaver': witness('Home Weaver', 'weaver', 'dep_met', 'forces',
        ['Force three: trade. I weave at home. A city merchant sends the thread, gives the orders and sells the cloth.',
         'Rich businessmen now ask why only aristocrats get the top jobs.'],
        ['Home work for wages. Some call it proto-industrialization. I call it Tuesday.'],
        'Proto-industrialization: home workers made cloth and metal goods for city merchants. Growing commerce stirred demands for change.'),
    'robespierre': NPC('Maximilien Robespierre', 'robespierre', [
        T(['I am a lawyer, and I know what the people want. The revolution has enemies inside and out.',
           'Show me you can lead a crowd to the Bastille. Do not let the guards scatter it.'],
          ['forces>=3', '!crowd_played'], True, {'mod': 'game:crowd'}),
        T(['Well led. Go and tell the deputy, while I write another list.'], ['crowd_played', '!crowd_won']),
        T(['Speak with the deputy first. Learn why all this began.'], ['forces<3']),
        T(['We gave France the metric system, ended slavery in the colonies and called every free man to serve. Some say I went too far.'],
          ['!robe_met'], True, {'set': ['robe_met'], 'note': 'Radicals under Robespierre ran the Reign of Terror. They also began the metric system, mass conscription and an end to colonial slavery.'}),
        T(['My own turn at the guillotine comes in 1794. Do not look so pleased.']),
    ]),
    'guard': chat('Guard at the Bastille', 'guard',
        ['July 14, 1789. The crowd stormed this prison. Funny thing: there was hardly anyone locked inside.',
         'Still, it became the great symbol of the revolution.'],
        ['Stone walls are no match for an angry summer.'],
        'A crowd stormed the Bastille, a political prison, on July 14, 1789. It held almost no prisoners but became the symbol of the revolution.'),
    'peasant': chat('French Peasant', 'peasant',
        ['We seized the manor records and the land. Then manorialism was abolished. The fields are ours now.',
         'Bad harvests in 1787 and 1788 made us very short of patience.'],
        ['No more landlord dues. I may even smile.'],
        'Bad harvests deepened the crisis. Peasants seized manorial records, and manorialism was abolished, with equality under the law.'),
    'artisan': chat('Paris Artisan', 'artisan',
        ['Have you heard the new song? A national anthem, the first in the world. Come, children of the nation!',
         'We feel this country is ours. That feeling is called nationalism.'],
        ['I hum it at work. My neighbors have views on that.'],
        'During the radical phase popular nationalism surged. France had the world\'s first national anthem, and loyalty shifted to the nation.'),
    'american': chat('Visitor from America', 'american',
        ['We went first. In 1776 we declared independence. No taxes without representation, we said.',
         'Our constitution of 1789 has checks and balances. Slavery, I am afraid, it left alone.'],
        ['France sent us real help. It did not hurt that they disliked Britain.'],
        'The American Revolution began in 1775. Independence was declared in 1776 and a constitution set up in 1789. Slavery was untouched.'),
    'soldier': chat('Young Soldier', 'soldier',
        ['A general named Napoleon will take charge in 1799. Law codes and new schools, but little free speech.',
         'He will march into Russia in 1812. Pack warm socks.'],
        ['His enemies meet at Vienna in 1815 to tidy up Europe.'],
        'Napoleon took power in 1799, made law codes giving men equality, failed in Russia in 1812 and was beaten by 1815.'),
}

# ==========================================================================
# 2. A British mill town, 1830s
# ==========================================================================

def mill():
    # a black canal cuts the town: machines to the north, alleys to the south
    m = Map(',')
    m.rect(1, 6, 42, 14, ':')
    m.rect(1, 14, 42, 4, ',')
    m.rect(1, 20, 42, 3, '~')
    m.bridge(9, 20, 3, 3); m.bridge(32, 20, 3, 3)
    m.deco('mill', 11, 13, half=6, up=4)
    m.stack(20, 12)
    m.deco('engine', 25, 13, half=2, up=3)
    m.gear(31, 12)
    m.deco('rowhouse', 37, 11, half=4, up=2)
    m.deco('rowhouse', 9, 26, half=4, up=2); m.deco('rowhouse', 20, 26, half=4, up=2)
    m.deco('rowhouse', 9, 31, half=4, up=2); m.deco('rowhouse', 20, 31, half=4, up=2)
    m.deco('coalheap', 39, 31, half=1, up=1)
    m.deco('loco', 31, 32, half=3, up=1)
    m.deco('cart', 40, 25, half=1)
    m.tower(3, 17); m.tower(41, 17); m.tower(3, 32)
    m.each('lamp', (8, 19), (12, 19), (31, 19), (35, 19), (3, 24), (26, 28), (33, 25))
    m.over = [(14, 25), (14, 30), (20, 17)]
    m.stations.append({'id': 'engine', 'at': [25, 15], 'name': 'the engine'})
    m.who('owner', 18, 16); m.who('coalman', 37, 29); m.who('engineer', 29, 15); m.who('child', 6, 16)
    m.who('foreman', 14, 16)
    m.who('handweaver', 37, 16); m.who('chartist', 28, 23); m.who('doctor', 15, 28); m.who('railman', 27, 29)
    m.put(2, 7, '*'); m.put(41, 28, '*')
    m.west(24); m.east(9)
    return m


MILL_PEOPLE = {
    'owner': NPC('Mill Owner', 'owner', [
        T(['Britain, the 1830s! Watt built a better steam engine in the 1770s, and now it drives my mill.',
           'She is hungry. Take coal from the coalman and carry three loads to the engine house.'],
          ['!own_met'], True, {'set': ['own_met'], 'note': 'The key step was James Watt\'s steam engine of the 1770s. It used fossil fuel and replaced human and animal power in manufacturing.'}),
        T(['Steam is up and the looms are roaring. Here is a shard I found in the cotton.',
           'Now see my engineer. He thinks you cannot tell one machine from another.'],
          ['coal_done', '!coal_won'], True,
          {'set': ['coal_won'], 'shards': 1, 'note': 'Steam power grouped many workers near the engine in factories, where they could be disciplined and given specialized jobs.'}),
        T(['Three loads of coal to the engine house. Chop chop.'], ['own_met', '!coal_done']),
        T(['We sell three quarters of our cloth abroad. Weavers far away are not thrilled.']),
    ]),
    'coalman': giver('Coalman', 'coalman', 'coal', 'own_met', 'coal_done',
        ['Coal for the engine, mind your back. Mines got so busy that the first steam engine just pumped water out of them.'],
        'You are loaded already. Engine house, follow the gold.',
        'Coal in, smoke out. That is the whole business.'),
    'engineer': NPC('Engineer', 'engineer', [
        T(['Four looms and one steam engine. Run my floor without jams or a strike and I will believe in you.'],
          ['coal_won', '!factory_played'], True, {'mod': 'game:factory'}),
        T(['You can run a floor. Britain went first, then Belgium, France, Germany and the United States copied.',
           'Take this. The road east goes to Germany, many years on.'],
          ['factory_played', '!factory_won'], True,
          {'set': ['factory_won'], 'shards': 1, 'note': 'Industry spread from Britain to Belgium, France, Germany and the United States, becoming a general Western process from the 1820s.'}),
        T(['Get the engine fed first. Talk to the owner.'], ['!coal_won']),
        T(['By the 1820s steam locomotives were carrying industry across the land.']),
    ]),
    'foreman': NPC('Line Foreman', 'foreman', [
        T(['One weaver at home makes one cloth at a time. A crew that splits the work does better. Care to try it, with your friends if you have any?'],
          ['own_met', '!line_played'], True, {'mod': 'game:line'}),
        T(['See the difference? More cloth, but the same small job all day, and the machine sets the pace. Here, a shard for the crew.'],
          ['line_played', '!line_won'], True,
          {'set': ['line_won'], 'shards': 2, 'note': 'In factories each worker did one specialized job at the pace of the machines. Output rose, and work became more repetitive and strictly disciplined.'}),
        T(['Another shift? The record is waiting to be beaten.'], ['line_won'], False, {'mod': 'game:line'}),
        T(['Talk to the owner first. No strangers on my line.']),
    ]),
    'child': chat('Mill Child', 'child',
        ['I work here. Machines cost a lot, so owners want cheap hands. Long hours, small pay.',
         'People are starting to say children belong in school. I vote yes. Well, I cannot vote.'],
        ['By the 1830s there is real worry about child labor.'],
        'Early factories used much child labor. By the 1830s legal limits and school rules began turning childhood toward education.'),
    'handweaver': chat('Old Craftsman', 'handweaver',
        ['My hand loom cannot keep up with that thing. Craftsmen like me fear for our future.',
         'Some break machines. They call it Luddism, after a Ned Ludd who may never have lived.'],
        ['The flying shuttle of 1733 seemed clever at the time.'],
        'Craftsmen feared the new machines. Luddism, British protests of 1810 to 1820 named for a mythical Ned Ludd, opposed industrialization.'),
    'chartist': chat('Chartist', 'chartist',
        ['The Reform Bill of 1832 gave the vote to the middle class. Not to us!',
         'So we write a charter of demands. A democratic government could rein in machines and pay for schools.'],
        ['Sign here. And here. It is a long charter.'],
        'Chartists were British artisans and workers who sought the vote in the 1830s and 1840s. Their movement did not succeed.'),
    'doctor': chat('Town Doctor', 'doctor',
        ['The smoke blots out the sun. Children here get rickets, a bending of the bones.',
         'And the river takes the sewage and the chemicals. Do not ask for a glass of it.'],
        ['By 1850 half of Britain will live in cities. A first in history.'],
        'Early industrial cities had smoke, filthy rivers, slums and rickets. By 1850 Britain was 50 percent urban, a first in human history.'),
    'railman': chat('Railwayman', 'railman',
        ['Food can ride the rails now, so a bad harvest need not mean hunger.',
         'Bad harvests in 1846 and 1847 helped set off the revolutions of 1848. Most of them failed.'],
        ['After 1848, many decided that slow and steady beats barricades.'],
        'Revolutions swept Europe in 1848 and 1849 and mostly failed. Afterward many turned to gradual methods, and class replaced birth.'),
}

# ==========================================================================
# 3. Berlin, the 1880s
# ==========================================================================

def berlin():
    # a palace on a moated island, clipped hedge gardens below
    m = Map('_')
    m.rect(1, 6, 10, 27, ','); m.rect(34, 6, 9, 27, ',')
    m.rect(11, 6, 2, 13, '~'); m.rect(32, 6, 2, 13, '~'); m.rect(11, 17, 23, 2, '~')
    m.bridge(21, 17, 3, 2)
    for y in (23, 29):
        m.rect(13, y, 7, 1, 'E'); m.rect(25, y, 7, 1, 'E')
    for x in (13, 31): m.rect(x, 24, 1, 5, 'E')
    m.rect(14, 24, 5, 5, '.'); m.rect(26, 24, 5, 5, '.')
    m.rect(1, 30, 42, 3, '.')
    m.deco('palace', 22, 12, half=6, up=5)
    m.deco('townhouse', 5, 12, half=3, up=3); m.deco('meethall', 5, 25, half=3, up=3)
    m.deco('townhouse', 38, 12, half=3, up=3); m.deco('townhouse', 38, 25, half=3, up=3)
    m.deco('statue', 22, 26)
    m.stack(9, 12); m.stack(34, 12); m.gear(5, 31); m.tower(41, 31)
    m.each('lamp', (20, 20), (24, 20), (16, 16), (28, 16), (10, 14), (34, 14))
    m.each('tree', (16, 26), (28, 26), (11, 31), (17, 32), (27, 32), (33, 31))
    m.over = [(5, 16), (38, 16)]
    m.who('bismarck', 22, 14); m.who('liberal', 8, 16); m.who('junker', 36, 16); m.who('socialist', 8, 28)
    m.who('veteran', 27, 21); m.who('italian', 35, 27); m.who('official', 17, 21); m.who('steel', 31, 31)
    m.put(2, 21, '*'); m.put(42, 7, '*')
    m.west(8); m.east(28)
    return m


BERLIN_PEOPLE = {
    'bismarck': NPC('Otto von Bismarck', 'bismarck', [
        T(['I am prime minister of Prussia and now the man behind a united Germany. I am a conservative. A clever one.',
           'Hear my liberal, my landowner and my socialist. Then tell me you could do my job.'],
          ['!bis_met'], True, {'set': ['bis_met'], 'note': 'Bismarck, a conservative, worked with a parliament and gave all men a vote, grouped by wealth, to save the monarchy and aristocracy.'}),
        T(['Three sides, three headaches. Now the harder job: keep my friends abroad and leave France with none.'],
          ['sides>=3', '!alliance_played'], True, {'mod': 'game:alliance'}),
        T(['Not bad. Wars made Germany one in 1871, and alliances kept it safe. Have a shard.',
           'East waits London, where some citizens still cannot vote at all.'],
          ['alliance_played', '!alliance_won'], True,
          {'set': ['alliance_won'], 'shards': 1, 'note': 'Wars against Denmark, Austria and France united Germany by 1871, with a lower house elected by all men and an upper house for the states.'}),
        T(['My liberal, my landowner, my socialist. All three.'], ['bis_met', 'sides<3']),
        T(['In the 1870s and 1880s my alliances left France with hardly a friend.']),
    ]),
    'liberal': witness('Liberal Deputy', 'liberal', 'bis_met', 'sides',
        ['We want a constitution, a parliament, a free press and votes for people with property.',
         'After 1848 failed, we decided revolution was too risky. So we bargain.'],
        ['A British conservative, Disraeli, gave working men the vote in 1867. Imagine.'],
        'Liberals wanted limited state interference, constitutions and votes for property owners. After 1848 they grew more willing to compromise.'),
    'junker': witness('Landowning Noble', 'junker', 'bis_met', 'sides',
        ['I want the king strong and my land safe. Change just enough that nothing important changes.',
         'And wave the flag! Nationalism is very handy for keeping people calm.'],
        ['Conservatives used to fear nationalism. Now we wrap ourselves in it.'],
        'Conservatives made reforms to save the power of monarchy and aristocracy, and learned to use nationalism to win support.'),
    'socialist': witness('Socialist Speaker', 'socialist', 'bis_met', 'sides',
        ['Karl Marx says history is class struggle. The workers, the proletariat, will overthrow the middle class.',
         'Then classes end and the state withers away. Vote for us while you wait.'],
        ['By 1900 our party will be the biggest single political force in Germany.'],
        'Marx taught that class struggle drives history and that a revolution would bring proletarian rule, then a classless society.'),
    'veteran': chat('Old Soldier', 'veteran',
        ['Denmark first, then Austria in 1866, then France. In 1871 we were one Germany.',
         'Bismarck planned it like a chess game. I was one of the pawns.'],
        ['My medals clink when I walk.'],
        'Bismarck used wars to expand Prussia: against Denmark, against Austria, which made Prussia supreme in 1866, and against France.'),
    'italian': chat('Italian Traveler', 'italian',
        ['Italy united too. Count Cavour built up Piedmont, allied with France and fought Austria.',
         'Now our deputies forget their promises once they reach Rome. We call it trasformismo.'],
        ['The pope lost much power in all this.'],
        'Cavour united most of Italy under the king of Piedmont. In trasformismo, deputies of all parties ended up supporting the status quo.'),
    'official': chat('Government Clerk', 'official',
        ['I passed a civil service exam. Jobs for talent, not just for your uncle.',
         'Now we inspect factories, run schools to age 12, and since the 1880s insure sick and old workers.'],
        ['China had exams over a thousand years before us. Do not tell the minister.'],
        'After 1870 governments grew: civil service exams, inspections, compulsory schooling and welfare such as German social insurance.'),
    'steel': chat('Steelworker', 'steel',
        ['A second Industrial Revolution! The Bessemer process pours out steel. Then electricity, engines and oil.',
         'Germany leads in chemicals, along with the Americans.'],
        ['Fewer of us per ton now. More clerks and secretaries in the offices.'],
        'After 1850 the second Industrial Revolution brought Bessemer steel, electric and internal combustion engines, chemicals and more clerks.'),
}

# ==========================================================================
# 4. London, 1908
# ==========================================================================

def london():
    # alleys above, then stairs down into a square with fountains
    m = Map('_')
    m.rect(1, 6, 42, 9, ',')
    m.rect(1, 15, 42, 1, 'H')
    m.stairs(2, 15, 4); m.stairs(19, 15, 7); m.stairs(38, 15, 4)
    m.rect(1, 29, 42, 3, ':')
    for x in (10, 30):
        m.rect(x - 1, 19, 5, 4, 'E'); m.rect(x, 20, 3, 2, '~')
    m.deco('musichall', 9, 12, half=4, up=4)
    m.deco('townhouse', 25, 11, half=3, up=3); m.deco('townhouse', 33, 11, half=3, up=3)
    m.deco('townhouse', 40, 11, half=2, up=3)
    m.deco('bigcolumn', 22, 20, half=1, up=1)
    m.deco('platform', 22, 26, half=2, up=1)
    m.deco('newsstand', 38, 20, half=1, up=1)
    m.deco('bikes', 5, 24, half=1)
    m.tower(2, 11); m.stack(17, 12); m.gear(41, 26)
    m.each('lamp', (18, 14), (26, 14), (16, 18), (28, 18), (16, 27), (28, 27), (8, 28), (36, 28))
    m.each('tree', (3, 32), (15, 32), (33, 32), (41, 32))
    m.over = [(3, 8), (37, 9)]
    m.stations.append({'id': 'platform', 'at': [22, 28], 'name': 'the platform'})
    m.who('pankhurst', 26, 26); m.who('organizer', 7, 30); m.who('teacher', 36, 17); m.who('newsie', 38, 22)
    m.who('cyclist', 7, 25); m.who('footballer', 11, 31); m.who('naturalist', 15, 13); m.who('painter', 19, 8)
    m.who('doctor2', 31, 30); m.who('clerk', 16, 24); m.who('student', 40, 30)
    m.put(2, 14, '*'); m.put(35, 23, '*')
    m.west(29); m.east(13)
    return m


LONDON_PEOPLE = {
    'pankhurst': NPC('Emmeline Pankhurst', 'pankhurst', [
        T(['Trafalgar Square, 1908. In 1903 I formed a group to win women the vote. We have asked nicely long enough.',
           'My organizer has petitions. Bring three to my platform.'],
          ['!pank_met'], True, {'set': ['pank_met'], 'note': 'Emmeline Pankhurst formed a suffrage organization in 1903. Her radical tactics included window-smashing, arson and hunger strikes.'}),
        T(['Every petition delivered. You would make a fine suffragette. Here, this was on the platform.',
           'Now the schoolteacher has a puzzle for you.'],
          ['pet_done', '!pet_won'], True,
          {'set': ['pet_won'], 'shards': 1, 'note': 'Feminist movements sought the vote and equal access to professions and higher education, with much support from middle-class women.'}),
        T(['Three petitions, from the organizer to this platform.'], ['pank_met', '!pet_done']),
        T(['Some American states and Scandinavian countries let women vote by 1914. Britain begins in 1918.']),
    ]),
    'organizer': giver('Suffrage Organizer', 'organizer', 'petition', 'pank_met', 'pet_done',
        ['Fresh petitions. Middle-class women say: if we are the moral heart of the home, we deserve a political voice.'],
        'You have the petitions. The platform is waiting.',
        'My arm is tired from collecting names. Worth it.'),
    'teacher': NPC('Schoolteacher', 'teacher', [
        T(['Four cards, one does not belong. My pupils are very good at this. No pressure.'],
          ['pet_won', '!spot_played'], True, {'mod': 'game:spot'}),
        T(['Full marks. Nine in ten adults here and in America can read by 1900. Take your prize.',
           'East, across a great many waves, is Sydney.'],
          ['spot_played', '!spot_won'], True,
          {'set': ['spot_won'], 'shards': 1, 'note': 'Compulsory schooling spread, and by 1900 90 to 95 percent of adults in Western Europe and the United States could read.'}),
        T(['Help Mrs. Pankhurst first. Then we shall have a lesson.'], ['!pet_won']),
        T(['Schools teach girls about home life, and teach everyone that their own nation is best.']),
    ]),
    'newsie': chat('Newspaper Seller', 'newsie',
        ['Extra! Big headlines! Crime, sports, comics and empire! Millions of readers.',
         'Or try a music hall. Or a trip to the seaside. That is mass leisure for you.'],
        ['Advertisers teach folks to need things they never heard of.'],
        'Mass leisure culture arose: popular newspapers, music halls, popular theater, early films, seaside trips and advertising.'),
    'cyclist': chat('Cyclist', 'cyclist',
        ['The bicycle craze of the 1880s! The first great consumer fad.',
         'Women wear lighter clothes to ride, and young couples can out-pedal their chaperones.'],
        ['I simply had to have one. So did everybody.'],
        'The bicycle fad of the 1880s was the first of many consumer fads. It changed women\'s dress and courtship.'),
    'footballer': chat('Footballer', 'footballer',
        ['Team sports have rules and umpires now. Teamwork and discipline, just like at the factory.',
         'The Olympic Games came back in 1896. The cheering gets very patriotic.'],
        ['Mass-made rubber balls. What a time to be alive.'],
        'Team sports taught coordination and discipline, became big business and stirred local and national passions.'),
    'naturalist': chat('Naturalist', 'naturalist',
        ['Mr. Darwin published On the Origin of Species in 1859. Living things evolved through a struggle for survival.',
         'Some twist it into Social Darwinism to excuse empire and racism. That is not science.'],
        ['After 1900 Einstein adds relativity. My head hurts pleasantly.'],
        'Darwin\'s theory of evolution (1859) challenged religious belief. Einstein issued his theory of relativity after 1900.'),
    'painter': chat('Romantic Painter', 'painter',
        ['Reason is for engineers. I paint storms, shipwrecks and feelings. That is Romanticism.',
         'Artists since keep breaking the rules. Poems need not rhyme. Cameras can do the literal bit.'],
        ['Art for art\'s sake. Also for rent\'s sake.'],
        'Romanticism held that emotion, not reason, was the key to experience. Later artists grew ever more abstract.'),
    'doctor2': chat('Children\'s Doctor', 'doctor2',
        ['Pasteur found that germs cause disease, so we scrub our hands. Fewer mothers and babies die.',
         'Families are having fewer children too. Low births and low deaths: the demographic transition.'],
        ['Parents now see children as people to care for, not workers.'],
        'The demographic transition paired low birth rates with low death rates. Germ discoveries by Pasteur improved hygiene.'),
    'clerk': chat('Office Clerk', 'clerk',
        ['I wear a white collar and type all day. Better pay and shorter hours than grandfather had.',
         'Miners and metalworkers got organized. Unions and big strikes by the 1890s.'],
        ['My company sells shares. There are corporations everywhere now.'],
        'A white-collar class grew, corporations multiplied, and trade unions with mass strikes took shape by the 1890s.'),
    'student': chat('Political Student', 'student',
        ['Some socialists now say Marx was wrong about revolution. Win by voting, step by step.',
         'That is revisionism. Stricter Marxists scold it, then campaign for votes anyway.'],
        ['Liberals, radicals, socialists, feminists. Dinner is loud at our house.'],
        'Revisionism held that socialism could be reached by peaceful, democratic means instead of Marx\'s revolution.'),
}

# ==========================================================================
# 5. Sydney, 1901
# ==========================================================================

def sydney():
    # a hill with stairs, a ragged shore, a cove and a long pier
    m = Map(',')
    m.rect(1, 6, 20, 9, '.')
    m.rect(1, 15, 20, 1, 'H')
    m.stairs(9, 15, 4)
    m.rect(1, 24, 16, 3, ':'); m.rect(1, 27, 18, 6, '~')
    m.rect(17, 25, 9, 2, ':'); m.rect(19, 27, 7, 6, '~')
    m.rect(26, 20, 17, 13, '~'); m.rect(26, 18, 17, 2, ':'); m.rect(24, 22, 2, 5, ':')
    m.bridge(20, 27, 4, 5)
    m.deco('govhouse', 9, 11, half=4, up=4)
    m.deco('woolstore', 31, 11, half=3, up=3)
    m.deco('bales', 37, 14, half=1, up=1)
    m.deco('bales', 5, 21, half=1)
    m.deco('steamer', 31, 30, half=5, up=3)
    m.stack(24, 12); m.gear(40, 9); m.tower(16, 21)
    m.each('gum', (2, 9), (17, 8), (19, 13), (3, 19), (41, 16), (2, 23))
    m.each('lamp', (8, 17), (13, 17), (19, 26), (24, 20))
    m.over = [(31, 15)]
    m.stations.append({'id': 'steamer', 'at': [22, 30], 'name': 'the steamer'})
    m.who('speaker', 11, 18); m.who('grower', 31, 14); m.who('digger', 22, 8); m.who('customs', 18, 25)
    m.who('nzsailor', 25, 24); m.who('canadian', 20, 18); m.who('shearer', 37, 10); m.who('farmer', 7, 25)
    m.who('salesman', 28, 17); m.who('chinese', 12, 24)
    m.put(5, 7, '*'); m.put(41, 18, '*')
    m.west(19); m.east(9)
    return m


SYDNEY_PEOPLE = {
    'speaker': NPC('Federation Speaker', 'speaker', [
        T(['1901! On the first day of the century, Australia becomes one federal nation.',
           'Before the speeches, help the wool grower. Three bales must reach the steamer.'],
          ['!fed_met'], True, {'set': ['fed_met'], 'note': 'Australia became a unified federal nation on the first day of the twentieth century, still within the British Empire.'}),
        T(['Wool aboard and the flags up. This shard was caught in the bunting.',
           'Now the customs officer wants a sailor. You look like you float.'],
          ['wool_done', '!wool_won'], True,
          {'set': ['wool_won'], 'shards': 1, 'note': 'Canada, Australia and New Zealand stayed in the British Empire with growing self-rule and parliaments of their own.'}),
        T(['Three bales from the wool grower to the ship at the pier.'], ['fed_met', '!wool_done']),
        T(['Britain did not want to lose us the way it lost the United States. So we got self-rule.']),
    ]),
    'grower': giver('Wool Grower', 'grower', 'wool', 'fed_met', 'wool_done',
        ['Here are the bales. British mills spin the wool. Sheep have been our fortune since well before 1840.'],
        'You have the bales. The ship is at the pier.',
        'Count the sheep if you like. You will nod off.'),
    'customs': NPC('Customs Officer', 'customs', [
        T(['Mail for four lands! Take the ship out and catch only what belongs to the land I call.'],
          ['wool_won', '!lanes_played'], True, {'mod': 'game:lanes'}),
        T(['All sorted and not a letter soggy. A shard for the postage.',
           'The next rift road leads back to Europe, 1914. Go carefully.'],
          ['lanes_played', '!lanes_won'], True,
          {'set': ['lanes_won'], 'shards': 1, 'note': 'The settler societies took European immigrants and institutions. The United States became the only one to be a major world force before 1914.'}),
        T(['See the speaker first. No sailing before the wool is loaded.'], ['!wool_won']),
        T(['Steamships and rails let huge lands fill up fast and stay in touch with Europe.']),
    ]),
    'digger': chat('Gold Digger', 'digger',
        ['Gold, 1851! Everybody came running. By 1861 we were more than a million.',
         'California had its own rush. I missed both nuggets.'],
        ['Still digging. Mostly holes.'],
        'The discovery of gold in 1851 spurred settlement, and Australia passed a million people by 1861.'),
    'nzsailor': chat('Sailor from New Zealand', 'nzsailor',
        ['Britain took control of New Zealand in 1840. The Maoris were well organized and fought in the 1860s.',
         'Later they won seats in parliament. Women there vote from 1893!'],
        ['More sheep than you can shake a crook at.'],
        'Britain took control of New Zealand in 1840. After wars in the 1860s the Maoris gained some seats in parliament.'),
    'canadian': chat('Visitor from Canada', 'canadian',
        ['From 1839 Britain gave us more self-rule. Quebec is the home of most French speakers.',
         'Railways from the 1850s opened the western plains.'],
        ['New settlers keep arriving from southern and eastern Europe.'],
        'Britain granted Canada self-rule from 1839. A federal system, a separate Quebec and railways shaped the new nation.'),
    'shearer': chat('Shearer', 'shearer',
        ['This place started in 1788 as a prison camp. A ship left convicts right here.',
         'The last convict ships were in 1853. By then most folks came by choice.'],
        ['Hunters and gatherers, the aborigines, lived here long before.'],
        'Britain founded a penal colony at Sydney in 1788. Convict shipments ended in 1853. Aborigines could not resist settlement.'),
    'farmer': chat('Migrant Farmer', 'farmer',
        ['Europe had more people than room, so millions of us sailed to new lands.',
         'Canada, Australia, the United States, Brazil, Argentina. I chose the one with sheep.'],
        ['Disease had already cut down many of the first peoples. That is the hard truth.'],
        'Huge European emigration filled settler societies, where disease had devastated many native populations.'),
    'salesman': chat('American Salesman', 'salesman',
        ['Buy a Singer sewing machine! The United States sells the world machines, grain and meat.',
         'Our Civil War, 1861 to 1865, ended slavery and sped up industry.'],
        ['Cold ships carry our meat. Europe\'s farmers grumble.'],
        'The American Civil War (1861 to 1865) ended slavery and sped industry. The United States became a major exporter.'),
    'chinese': chat('Chinese Traveler', 'chinese',
        ['Many of us crossed the ocean for work. In America some helped build the western railways.',
         'Not all were welcome. There were riots, and in 1882 a law began shutting Chinese out.'],
        ['Indians, Japanese and Filipinos made long journeys too.'],
        'A great migration left Asia in this period. Chinese workers faced riots and exclusion in the United States from 1882.'),
}

# ==========================================================================
# 6. A railway station, August 1914
# ==========================================================================

def station():
    # three platforms, two track beds and footbridges between them
    m = Map('a')
    m.rect(1, 17, 42, 3, 'z'); m.rect(1, 24, 42, 2, 'z')
    for x in (6, 35):
        m.bridge(x, 17, 3, 3); m.bridge(x, 24, 3, 2)
    m.deco('station', 21, 12, half=6, up=5)
    m.deco('townhouse', 5, 11, half=3, up=3); m.deco('townhouse', 38, 11, half=3, up=3)
    m.deco('train', 20, 19, half=7, up=2)
    m.deco('flowercart', 8, 29, half=1, up=1)
    m.deco('newsboard', 30, 22)
    m.stack(12, 9); m.stack(31, 9); m.gear(40, 30); m.tower(3, 30)
    m.each('lamp', (10, 15), (30, 15), (12, 22), (28, 22), (16, 28), (26, 28))
    m.over = [(10, 21), (32, 21), (21, 28)]
    m.stations.append({'id': 'train', 'at': [20, 15], 'name': 'the train'})
    m.who('master', 17, 14); m.who('flower', 11, 29); m.who('diplomat', 33, 22); m.who('newsboy', 31, 23)
    m.who('recruit', 25, 14); m.who('stoker', 13, 21); m.who('serb', 14, 31); m.who('maker', 34, 30)
    m.who('oldman', 25, 21)
    m.put(38, 14, 'G')
    m.put(2, 14, '*'); m.put(41, 31, '*')
    m.west(29)
    return m


STATION_PEOPLE = {
    'master': NPC('Stationmaster', 'master', [
        T(['August 1914. The troops leave today, and people cheer as if it were a holiday.',
           'Help the flower seller. Three bunches onto the train.'],
          ['!st_met'], True, {'set': ['st_met'], 'note': 'In 1914 troops left for the front expecting an exciting, quick war, and civilians draped their trains with flowers.'}),
        T(['The train looks lovely. I wish that were enough. Take this shard.',
           'The diplomat by the track has papers to sort, if you want to know how it came to this.'],
          ['fl_done', '!fl_won'], True,
          {'set': ['fl_won'], 'shards': 1, 'note': 'Four years after the cheering, almost everyone agreed that the war had been hell.'}),
        T(['Three bunches from the flower cart to the train.'], ['st_met', '!fl_done']),
        T(['Life was so disciplined and dull that some welcomed the war as a change. Imagine.']),
    ]),
    'flower': giver('Flower Seller', 'flower', 'flowers', 'st_met', 'fl_done',
        ['Flowers for the train. They say it will be over quickly. They say all sorts of things.'],
        'You have the flowers already. To the train with them.',
        'No more flowers to spare. Well, maybe one.'),
    'diplomat': NPC('Diplomat', 'diplomat', [
        T(['My papers are in a terrible muddle. Triple Alliance, Triple Entente or the Balkans? Sort them.'],
          ['fl_won', '!sort_played'], True, {'mod': 'game:sort'}),
        T(['Exactly right. Two teams of three, and one very dangerous corner of Europe.',
           'Here is my last shard. The rift opens on the platform when you have enough.'],
          ['sort_played', '!sort_won'], True,
          {'set': ['sort_won'], 'shards': 1, 'note': 'By 1907 Germany, Austria-Hungary and Italy (Triple Alliance) faced Britain, Russia and France (Triple Entente). Balkan crises set them off.'}),
        T(['Speak to the stationmaster. I cannot think with all this cheering.'], ['!fl_won']),
        T(['Bismarck held the balance with care. After him it grew much harder.']),
    ]),
    'newsboy': chat('Newsboy', 'newsboy',
        ['An Austrian archduke shot by a Serbian nationalist! Austria vows to punish Serbia!',
         'Russia backs Serbia. Germany declares war on August 1. Britain joins too!'],
        ['Papers full of our glory and their wickedness. Sells like hot cakes.'],
        'In 1914 a Serbian nationalist killed an Austrian archduke. Alliances pulled Austria, Russia, Germany and Britain into war.'),
    'recruit': chat('Young Recruit', 'recruit',
        ['Every great power but Britain drafts men in peacetime. So here I am.',
         'They say we will be home soon. I packed only two pairs of socks.'],
        ['The whole town came to wave. No going back now.'],
        'All the powers except Britain had peacetime conscription, building large armies and reserves.'),
    'stoker': chat('Stoker', 'stoker',
        ['My brother works on the new big battleships. Dreadnoughts, they call them.',
         'Germany builds a great navy, Britain builds more. That is an arms race.'],
        ['Talks about fewer weapons went nowhere.'],
        'An arms race grew: bigger armies, more artillery and the dreadnought battleship. Arms reduction talks failed.'),
    'serb': chat('Balkan Traveler', 'serb',
        ['Our small nations broke free from the Ottomans. Then we fought each other in 1912 and 1913.',
         'Serbia wants more. Austria, next door with many southern Slavs, is nervous.'],
        ['Russia calls us Slavic cousins. Austria calls us trouble.'],
        'Balkan nations won freedom from the Ottoman Empire, fought wars in 1912 and 1913, and drew in Austria and Russia.'),
    'maker': chat('Arms Maker', 'maker',
        ['Factories make so much, and armies and navies buy so much. Very good for business.',
         'Germany\'s industry is racing past Britain\'s. London does not like it.'],
        ['I would rather not discuss what it is all for.'],
        'Industry welcomed arms orders, and economic rivalry between a surging Germany and a lagging Britain added to the tension.'),
    'oldman': chat('Old Gentleman', 'oldman',
        ['Leaders fear socialists, strikes and angry feminists at home. A win abroad distracts people.',
         'Easy colonies ran out. Morocco and Libya were about the last, and what a fuss.'],
        ['I remember when a hundred years of progress sounded like a promise.'],
        'Imperial rivalry and worry over social protest at home pushed leaders toward risky diplomacy before 1914.'),
}

# ==========================================================================
# Echoes (src/core/echoes.js): one lost memory per place, each with its own review
# questions. "term" and "cause" name entries of this chapter's vocab and causeEffect
# as they are after tools/questions/ch17.json, and the right answer comes from there.
# ==========================================================================

def ASK(term, wrong, why):
    return {'term': term, 'wrong': wrong, 'why': why}


def LED(cause, why):
    return {'cause': cause, 'why': why}



def TELL(lead, q, said, ask=None):
    """An asker's question: what they say before it, and what they say once they remember."""
    return dict(q, lead=lead, said=said, **({'ask': ask} if ask else {}))


ECHOES = {
    'paris': [{'id': 'baker', 'at': [35, 26], 'sprite': 'c17_echo_baker', 'name': 'A Paris baker', 'asker': 'The baker',
        'questions': [
            TELL('I had a bakery on this street. Then came the bad harvests, and my life changed. What did they lead to? I cannot remember.',
                LED('Bad harvests hit France under Louis XVI',
                    'The slump of 1787 and 1788 came just when the king was short of money and could not manage reform.'),
                'Yes, the slump. My shelves stood empty. I never knew hunger could help bring down a king.'),
            TELL('Someone read a paper aloud in my shop, and everyone cheered. The Declaration of Rights. What was it?',
                ASK('Declaration of Rights',
                    ['French law code giving equality to men but not women',
                     'Constitution giving all French men the vote',
                     'Colonial statement breaking away from a distant king'],
                    'The new assembly issued it in 1789, and it named natural rights such as liberty, property and security.'),
                'Yes, equal. A baker and a duke! I asked them to read that part again.',
                'What was the Declaration of Rights?'),
            TELL('My brother farmed outside the city. He said the peasants had seized the lord\'s records. What came of it?',
                LED('Peasants seized the manorial records',
                    'Their revolt pushed the assembly to abolish manorialism, which ended the old claims of landlords.'),
                'Yes, the land! My brother wept when he told me. The field was his at last.'),
            TELL('There was a name people only whispered while they waited for bread. Robespierre. Who was he?',
                ASK('Robespierre',
                    ['General who made himself ruler and wrote new law codes',
                     'King who called the old parliament to discuss taxes',
                     'Philosopher who wanted rule by the general will'],
                    'He led the radicals, put down rival factions and was guillotined himself in 1794.'),
                'Yes, him. We all kept our voices low. Then one day it was his turn.',
                'Who was Robespierre?')]}],
    'london': [{'id': 'marcher', 'at': [14, 8], 'sprite': 'c17_echo_marcher', 'name': 'A suffrage marcher', 'asker': 'The marcher',
        'questions': [
            TELL('I walked behind Mrs. Pankhurst with so many other women. Feminists, people called us. What did we stand for?',
                ASK('Feminist movements',
                    ['Taught that women had a moral mission inside the home',
                     'Asked for welfare for working mothers but not the vote',
                     'Urged women to win factory jobs through revolution'],
                    'By 1900 many middle-class women wanted a political voice and equal access to colleges and professions.'),
                'Yes, the vote and so much more. I marched in the rain for my daughter. Tell me, did she get to vote?',
                'What were the feminist movements?'),
            TELL('Work ended earlier, and suddenly we had evenings of our own. You call it mass leisure culture. What was it?',
                ASK('Mass leisure culture',
                    ['Village festivals, religious holidays and folk games',
                     'Private concerts, salons and hunts for the upper class',
                     'Literacy classes and training run by the state'],
                    'Better wages and shorter hours gave ordinary people the time and money for fun.'),
                'Yes! We went to the music hall after a march once. I laughed until I forgot my sore feet.',
                'What was mass leisure culture?'),
            TELL('Every speaker in the square had an opinion on the social question. I shouted along. What was it?',
                ASK('Social question',
                    ['Debate over constitutions and the powers of kings',
                     'Debate over whether species change over time',
                     'Debate over which powers should hold colonies'],
                    'After 1870 the needs of workers and women replaced constitutions as the main political issue.'),
                'Yes. It was us they were arguing about, my friends at the factory and me.',
                'What was the social question?'),
            TELL('The factories made more and more, and the whole city began to look different. What did all those goods lead to?',
                LED('Factories poured out more goods than before',
                    'Factories made so much that people had to be persuaded to want things they had never needed.'),
                'Yes, the posters! They told me I needed a new hat. I wore it to the march.')]}],
    'station': [{'id': 'soldier', 'at': [10, 8], 'sprite': 'c17_echo_soldier', 'name': 'A young soldier', 'asker': 'The soldier',
        'questions': [
            TELL('I was a farm boy. Then an archduke was shot, far away, and they gave me a rifle. What did that one death lead to?',
                LED('A Serbian nationalist killed an archduke',
                    'Austria vowed to punish Serbia, Russia defended Serbia, and Germany and Britain joined their allies.'),
                'Yes. All of Europe. They hung flowers on our train, and I told my mother it would be over quickly.'),
            TELL('The officers drew two sides on a map. One was the Triple Entente. I should know this. What was it?',
                ASK('Triple Entente',
                    ['Bloc of Germany, Austria-Hungary and Italy',
                     'Bloc of Britain, France and Italy',
                     'Bloc of Russia, France and Austria-Hungary'],
                    'France wanted to escape isolation, and Britain worried about the growing German navy.'),
                'Yes, those three. On the map it was only ink. Nobody drew the boys on either side.',
                'What was the Triple Entente?'),
            TELL('My teacher spoke of Balkan nationalism. I was looking out of the window. What was it?',
                ASK('Balkan nationalism',
                    ['Push to unite the Balkans under Austrian rule',
                     'Ottoman drive to win back its lost Balkan lands',
                     'Agreement by Balkan states to share land peacefully'],
                    'New Balkan nations grew up as Ottoman power declined, and Austria feared for its own southern Slavs.'),
                'Yes, new countries. I could not find them on a map, and still I was sent to war over them.',
                'What was Balkan nationalism?'),
            TELL('On the train someone counted the Triple Alliance on three fingers. I have lost the names. What was it?',
                ASK('Triple Alliance',
                    ['Bloc of Britain, Russia and France',
                     'Bloc of Germany, Austria-Hungary and Russia',
                     'Bloc of Germany, Italy and the Ottoman Empire'],
                    'Germany dropped its tie with Russia after 1890, so by 1907 it stood with Austria-Hungary and Italy.'),
                'Yes, those three. Three against three. It sounded fair when they said it.',
                'What was the Triple Alliance?')]}],
}

# ==========================================================================
# Areas and quests
# ==========================================================================


def area(aid, m, people, **a):
    c17 = {'decor': m.decor, 'people': [], 'stations': m.stations, 'over': m.over}
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        c17['people'].append(dict(d, id=key, at=list(m.at[key])))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['tint'] = [0x1a1426, 0.2]
    a['c17'] = c17
    if aid in ECHOES: a['echoes'] = ECHOES[aid]
    return a


AREAS = {
    'paris': area('paris', paris(), PARIS_PEOPLE,
        name='Paris, 1789-1794', sub='The age of revolution', ambient='leaves', birds={'sprite': 'pigeon', 'n': 3},
        scrolls=[
            'The age of revolution ran from the American rising of 1775, through France in 1789, to the revolts of 1848.',
            'The Congress of Vienna in 1815 restored the French monarchy and balanced the powers. Conservatives defended church and king.'],
        exits={'p': {'to': 'mill', 'at': 'x', 'if': ['c17_crowd_won'], 'locked': 'The deputy wants you to learn how this revolution goes first.',
                     'travel': 'Across the water to Britain...\n\nA mill town in the 1830s.'}}),
    'mill': area('mill', mill(), MILL_PEOPLE,
        name='A British mill town, 1830s', sub='The first Industrial Revolution', ambient='leaves', birds={'sprite': 'pigeon', 'n': 2},
        scrolls=[
            'Before factories, seed drills and better crop rotation raised surpluses that could feed bigger cities.',
            'Cartwright\'s power loom of 1785 carried steam into weaving and spurred the metal industries too.'],
        exits={'x': {'to': 'paris', 'at': 'p', 'travel': 'Back to Paris...'},
               'p': {'to': 'berlin', 'at': 'x', 'if': ['c17_factory_won'], 'locked': 'The mill still has work for you.',
                     'travel': 'East and forward in time...\n\nBerlin, the 1880s.'}}),
    'berlin': area('berlin', berlin(), BERLIN_PEOPLE,
        name='Berlin, the 1880s', sub='A new nation and the social question', ambient='leaves', birds={'sprite': 'pigeon', 'n': 3},
        scrolls=[
            'France after 1870 built a conservative republic with votes for all men and more schooling, but no major social reform.',
            'By the 1870s the old fights over constitutions faded. The social question, about workers and women, took their place.'],
        exits={'x': {'to': 'mill', 'at': 'p', 'travel': 'Back to the mill town...'},
               'p': {'to': 'london', 'at': 'x', 'if': ['c17_alliance_won'], 'locked': 'Bismarck has not finished testing you.',
                     'travel': 'West to Britain again...\n\nLondon, 1908.'}}),
    'london': area('london', london(), LONDON_PEOPLE,
        name='London, 1908', sub='Votes, leisure and new ideas', ambient='petals', birds={'sprite': 'pigeon', 'n': 4},
        scrolls=[
            'By 1900 probably two thirds of people in the West lived above bare subsistence and could afford small treats.',
            'Painters such as Seurat used the science of color and the eye, laying tiny dots of paint that blend from afar.'],
        exits={'x': {'to': 'berlin', 'at': 'p', 'travel': 'Back to Berlin...'},
               'p': {'to': 'sydney', 'at': 'x', 'if': ['c17_spot_won'], 'locked': 'The schoolteacher says class is not over.',
                     'travel': 'Halfway round the world by steamship...\n\nSydney, 1901.'}}),
    'sydney': area('sydney', sydney(), SYDNEY_PEOPLE,
        name='Sydney, 1901', sub='The Western settler societies', ambient='petals', birds={'sprite': 'gull', 'n': 4},
        scrolls=[
            'The Louisiana Purchase, Texas and the rush to California carried the United States far past the Mississippi.',
            'The Monroe Doctrine of 1823 warned Europe off the Americas, though British policy and sea power did the guarding.'],
        exits={'x': {'to': 'london', 'at': 'p', 'travel': 'Back to London...'},
               'p': {'to': 'station', 'at': 'x', 'if': ['c17_lanes_won'], 'locked': 'The customs officer still needs a sailor.',
                     'travel': 'Back to Europe as the clouds gather...\n\nAugust 1914.'}}),
    'station': area('station', station(), STATION_PEOPLE,
        name='A railway station, 1914', sub='Alliances and the road to war', ambient='leaves', birds={'sprite': 'pigeon', 'n': 2},
        scrolls=[
            'Britain worried about Germany\'s drive overseas and its new navy. France, tired of being alone, made friends with Britain.',
            'After 1890 Germany let its Russian alliance drop, and France quickly took Russia as a partner.'],
        exits={'x': {'to': 'sydney', 'at': 'p', 'travel': 'Back to Sydney...'}}),
}


def quest(qid, title, start, *steps):
    q = {'id': qid, 'title': title, 'steps': [
        {'text': t, 'done': d if d.startswith('shards') else 'c17_' + d} for t, d in steps]}
    if start: q['start'] = 'c17_' + start
    return q


QUESTS = [
    quest('revolution', 'The Age of Revolution', None,
          ('Meet the deputy', 'dep_met'), ('Hear the 3 forces of change', 'forces>=3'),
          ('Lead the crowd for Robespierre', 'crowd_played'), ('Report to the deputy', 'crowd_won')),
    quest('mill', 'Full Steam', 'crowd_won',
          ('Go east and meet the mill owner', 'own_met'), ('Carry 3 coal loads to the engine', 'coal_done'),
          ('Tell the mill owner', 'coal_won'), ('Run the engineer\'s factory floor', 'factory_played'),
          ('Talk to the engineer', 'factory_won')),
    quest('germany', 'Iron and Votes', 'factory_won',
          ('Go east and meet Bismarck', 'bis_met'), ('Hear 3 sides of politics', 'sides>=3'),
          ("Run Bismarck's alliances", 'alliance_played'), ('Talk to Bismarck', 'alliance_won')),
    quest('votes', 'Votes for Women', 'alliance_won',
          ('Go east and meet Mrs. Pankhurst', 'pank_met'), ('Bring 3 petitions to the platform', 'pet_done'),
          ('Speak to Mrs. Pankhurst', 'pet_won'), ("Solve the schoolteacher's cards", 'spot_played'),
          ('Talk to the schoolteacher', 'spot_won')),
    quest('settlers', 'New Nations Overseas', 'spot_won',
          ('Go east and meet the speaker', 'fed_met'), ('Carry 3 wool bales to the ship', 'wool_done'),
          ('Tell the speaker', 'wool_won'), ('Sail the mail ship', 'lanes_played'),
          ('Talk to the customs officer', 'lanes_won')),
    quest('war', 'Flowers on the Train', 'lanes_won',
          ('Go east and meet the stationmaster', 'st_met'), ('Put 3 flower bunches on the train', 'fl_done'),
          ('Tell the stationmaster', 'fl_won'), ("Sort the diplomat's papers", 'sort_played'),
          ('Talk to the diplomat', 'sort_won')),
    quest('rift', 'Close the Rift', 'sort_won',
          ('Find 18 time shards', 'shards>=18'), ('Enter the rift at the station', 'never')),
]

# ==========================================================================
# Questions (boss fight)
# ==========================================================================

VOCAB = [
    ('Age of revolution', 'Era of upheaval from the American Revolution of 1775 up to 1848'),
    ('Population revolution', 'Huge growth in Western European population starting about 1730'),
    ('Proto-industrialization', 'Home workers making goods for city merchants before factories'),
    ('American Revolution', 'Revolt of Britain\'s Atlantic colonies, 1775 to 1783'),
    ('French Revolution', 'Upheaval from 1789 that overthrew the Bourbon monarchy'),
    ('Louis XVI', 'Bourbon king of France executed in the radical phase'),
    ('Declaration of Rights', 'French statement of 1789 that all citizens are equal'),
    ('Robespierre', 'Leader of the radical phase, guillotined in 1794'),
    ('Napoleon Bonaparte', 'General who turned the French republic into an empire'),
    ('Nationalism', 'Urged national unity and a shared identity'),
    ('Congress of Vienna', 'Meeting of 1815 to restore stability after Napoleon'),
    ('Conservative', 'Defender of monarchy and church against revolutionary goals'),
    ('Liberal', 'Wanted constitutions, parliaments and votes for property owners'),
    ('Radical', 'Wanted wider voting rights and reforms for the lower classes'),
    ('Socialism', 'Movement to attack private property in the name of equality'),
    ('Reform Bill of 1832', 'British law giving most middle-class men the vote'),
    ('Chartist movement', 'British workers\' campaign for the vote, which failed'),
    ('Luddism', 'Protest against the new machines, named for a mythical leader'),
    ('Demographic transition', 'New pattern of low birth rates and low death rates'),
    ('Louis Pasteur', 'French scientist who found that germs cause disease'),
    ('Social question', 'Issues about workers and women that rose after 1870'),
    ('Karl Marx', 'German socialist who saw history as class struggle'),
    ('Revisionism', 'Socialism by peaceful democratic reform, not revolution'),
    ('Feminist movements', 'Sought the vote, education and professions for women'),
    ('Mass leisure culture', 'Newspapers, music halls, vacations and team sports'),
    ('Charles Darwin', 'Explained how species evolve, in 1859'),
    ('Albert Einstein', 'Developed the theory of relativity'),
    ('Romanticism', 'Art movement that put emotion ahead of reason'),
    ('Trasformismo', 'Italian system where deputies of all parties backed the status quo'),
    ('American Civil War', 'War of 1861 to 1865 that ended slavery in the United States'),
    ('Triple Alliance', 'Germany, Austria-Hungary and Italy'),
    ('Triple Entente', 'Britain, Russia and France'),
    ('Balkan nationalism', 'Drive for new nations on Ottoman lands that sparked crises'),
]

TIMELINE = [
    ('American Revolution begins', 1775),
    ('The Bastille is stormed', 1789),
    ('Robespierre is guillotined', 1794),
    ('Napoleon takes power', 1799),
    ('Congress of Vienna meets', 1815),
    ('Reform Bill passes in Britain', 1832),
    ('Revolutions sweep Europe', 1848),
    ('Darwin publishes on species', 1859),
    ('American Civil War begins', 1861),
    ('Germany is united', 1871),
    ('Pankhurst forms suffrage group', 1903),
    ('World War I begins', 1914),
]

REGIONS = [
    ('Bastille', 'France'), ('Robespierre', 'France'), ('Voltaire', 'France'),
    ('Chartists', 'Britain'), ('Emmeline Pankhurst', 'Britain'), ('James Watt\'s engine', 'Britain'),
    ('Bismarck', 'Germany'), ('Social insurance', 'Germany'), ('Cavour', 'Italy'), ('Trasformismo', 'Italy'),
    ('Penal colony at Sydney', 'Australia'), ('Maori wars', 'New Zealand'), ('Quebec', 'Canada'),
    ('Monroe Doctrine', 'United States'), ('Singer machines', 'United States'),
]

CAUSE = [
    ('Better food, such as potatoes, cut the death rate', 'Western Europe\'s population jumped after about 1730'),
    ('Britain imposed new taxes on its colonies', 'The colonies rebelled and declared independence'),
    ('Bad harvests hit France in 1787 and 1788', 'An economic slump helped set off revolution'),
    ('Peasants seized the manorial records', 'Manorialism was abolished in France'),
    ('Napoleon invaded Russia in 1812', 'His army perished in the winter and the empire crumbled'),
    ('Steam engines needed workers close by', 'Production moved into factories'),
    ('Factories wanted cheap labor', 'Children played a large part in early industry'),
    ('City smoke blocked the sunlight', 'Diseases such as rickets spread'),
    ('The 1832 Reform Bill left workers out', 'The Chartists campaigned for the vote'),
    ('The revolutions of 1848 failed', 'Many turned to gradual methods instead of revolt'),
    ('Workers were drawn to socialism in Germany', 'Bismarck brought in social insurance'),
    ('Germs were discovered', 'Better hygiene saved mothers and children'),
    ('Factories poured out more goods than before', 'Advertising pushed people to consume'),
    ('Britain had lost the American colonies', 'It gave Canada growing self-rule'),
    ('Gold was found in Australia in 1851', 'More settlers poured in'),
    ('A Serbian nationalist killed an archduke', 'Alliances pulled Europe into war'),
]

# ==========================================================================
# Cutscenes
# ==========================================================================

CUTSCENES = {
    'intro': [
        {'anim': 'ch17/oldOrder', 'title': '1750 - 1900', 'sub': 'Industrial society comes to the West',
         'lines': [
             {'text': 'New ideas, growing trade and many more people. By the 1770s the calm of the old order is cracking.'},
             {'text': 'America rebels. Then France. Crowds, constitutions and a guillotine shake the Atlantic world.'}]},
        {'anim': 'ch17/steam', 'title': 'Steam', 'sub': 'Britain leads the way', 'cut': 'wipe',
         'lines': [
             {'text': 'A better steam engine pulls workers into factories. Cities swell, and the smoke rises.'},
             {'text': 'Then a rift tears open across a century and a half. The heroes tumble into Paris.'}]},
    ],
    'outro': [
        {'anim': 'ch17/departure', 'title': '1914', 'sub': 'A century of change ends in war',
         'lines': [
             {'text': 'In one long century the West gained parliaments, factories, schools and new nations overseas.'},
             {'text': 'It also built two armed alliances. The flowered trains roll toward a war nobody understands yet.'}]},
        {'anim': 'ch17/lastTrain',
         'lines': [{'text': 'The rift closes behind the last train. Its whistle fades into the dark.'}]}],
}

CHAPTER = {
    'id': 'ch17-industrial-west',
    'title': 'Chapter 17: The Emergence of Industrial Society in the West',
    'boss': {'name': 'The Iron Dreadnought', 'hp': 2300, 'sprite': 'c17_dreadnought',
             'bullets': {'rain': 'c17_shell', 'side': 'c17_cog', 'aimed': 'c17_spark', 'fan': 'c17_cog'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'Industrial West', 'start': 'paris', 'shardsNeeded': 18, 'zoom': 1.5, 'music': 'europe',
        'gateAt': 'the station', 'module': 'chapters/ch17/mod.js',
        'intro': 'Find 18 time shards to open the rift. Start with the deputy, just above you. Follow the gold arrow. Press J for your journal.',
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
            if key not in ('sprite', 'to', 'at', 'as', 'if', 'mod', 'id', 'module', 'start', 'kind', 'done', 'bg', 'time',
                           'weather', 'cut', 'do', 'prop', 'who', 'ambient', 'anim'):
                out.append(o)
        elif isinstance(o, dict):
            for k, v in o.items():
                if k in ('map', 'decor'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


def sprite_keys():
    """Every texture the chapter's art.js paints, plus the shared ones used here."""
    art = open('src/chapters/ch17/art.js', encoding='utf-8').read()
    keys = set(re.findall(r"(?:T|S)\('(c17_\w+)'", art)) | set(re.findall(r"tex\(scene, '(c17_\w+)'", art))
    keys |= set(re.findall(r'^\s*(c17_\w+):', art, re.M))
    return keys | {'hero_knight', 'hero_archer', 'hero_mage', 'hero_healer', 'pigeon', 'gull'}


def used_sprites(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ('sprite', 'rain', 'side', 'aimed', 'fan') and isinstance(v, str): yield v
            elif k == 'decor':
                for d in v: yield d[0]
            else: yield from used_sprites(v)
    elif isinstance(o, list):
        for v in o: yield from used_sprites(v)


# flags the mod sets itself (carry counters, "played" after a minigame)
MOD_FLAGS = {'c17_' + f for f in (
    'never carrying coal coal_done pet pet_done wool wool_done fl fl_done '
    'crowd_played factory_played alliance_played spot_played lanes_played sort_played line_played').split()}
GAMES = ('crowd', 'factory', 'alliance', 'spot', 'lanes', 'sort', 'line')


def check():
    errs = []
    flags_set, flags_used, games = set(MOD_FLAGS), set(), set()
    def note_do(do):
        for f in (do or {}).get('set', []): flags_set.add(f)
        for f in (do or {}).get('add', {}): flags_set.add(f)
        m = (do or {}).get('mod', '')
        if m.startswith('game:'): games.add(m[5:])
    def note_if(conds):
        for c in ([conds] if isinstance(conds, str) else conds or []):
            flags_used.add(re.split('>=|<', c.lstrip('!'))[0])
    for aid, a in AREAS.items():
        rows = a['map']
        if any(len(r) != len(rows[0]) for r in rows): errs.append(f'{aid}: ragged rows')
        exits = a['exits']
        for y, r in enumerate(rows):
            for x, ch in enumerate(r):
                if ch not in GROUND | SOLID | BUILTIN and ch not in exits: errs.append(f'{aid}: unknown "{ch}" at {x},{y}')
        if sum(r.count('*') for r in rows) != len(a['scrolls']): errs.append(f'{aid}: scrolls do not match shards')
        for k, e in exits.items():
            note_if(e.get('if'))
            if not any(k in r for r in rows): errs.append(f'{aid}: exit "{k}" is not on the map')
            if e['to'] not in AREAS or not any(e['at'] in r for r in AREAS[e['to']]['map']): errs.append(f'{aid}: exit leads nowhere')
            back = AREAS[e['to']]['exits'].get(e['at'])
            if not back or back['to'] != aid: errs.append(f'{aid}: exit to {e["to"]} has no way back')
        for n in a['c17']['people']:
            x, y = n['at']
            if rows[y][x] not in GROUND: errs.append(f'{aid}: {n["name"]} stands on "{rows[y][x]}" at {x},{y}')
            if not n['talk'] or n['talk'][-1].get('if'): errs.append(f'{aid}: {n["name"]} has no fallback line')
            for t in n['talk']:
                note_if(t.get('if')); note_do(t.get('do'))
                for line in t['lines']:
                    if len(line) > 140: errs.append(f'line too long ({len(line)}): {line[:40]}')
                note = (t.get('do') or {}).get('note')
                if note and len(note) > 230: errs.append(f'note too long ({len(note)}): {note[:40]}')
        plaques = json.load(open('data/plaques/' + OUT, encoding='utf-8')).get(aid, [])
        for e in a.get('echoes', []):
            x, y = e['at']
            if rows[y][x] not in GROUND: errs.append(f'{aid}: echo {e["id"]} floats over "{rows[y][x]}" at {x},{y}')
            busy = [n['at'] for n in a['c17']['people'] + a['c17']['stations'] + plaques] + [
                [xx, yy] for yy, r in enumerate(rows) for xx, ch in enumerate(r) if ch in '@*G' or ch in exits]
            if any(abs(x - bx) < 3 and abs(y - by) < 3 for bx, by in busy): errs.append(f'{aid}: echo {e["id"]} is too close to something')
            for l in [q.get(k, '') for q in e['questions'] for k in ('lead', 'said')]:
                if len(l) > 140: errs.append(f'echo line too long ({len(l)}): {l[:40]}')
            if not all(q.get('lead') and q.get('said') for q in e['questions']): errs.append(f'{aid}: echo {e["id"]} has nothing to say')
            if not 3 <= len(e['questions']) <= 4: errs.append(f'{aid}: echo {e["id"]} needs 3 or 4 questions')
            for q in e['questions']:
                if len(q['why']) > 140: errs.append(f'echo reason too long ({len(q["why"])}): {q["why"][:40]}')
                if any(len(w) > 60 for w in q.get('wrong', [])): errs.append(f'echo answer too long: {q["wrong"]}')
        for s in a['scrolls']:
            if len(s) > 215: errs.append(f'scroll too long: {s[:40]}')
    for q in QUESTS:
        note_if(q.get('start'))
        for st in q['steps']:
            note_if(st['done'])
            if len(st['text']) > 40: errs.append(f'quest step too long: {st["text"]}')
    for f in sorted(flags_used - flags_set - {'shards'}): errs.append(f'flag "{f}" is tested but never set')
    if games != set(GAMES): errs.append(f'minigames reachable: {sorted(games)}')
    for k in sorted(set(used_sprites(CHAPTER)) - sprite_keys()): errs.append(f'sprite "{k}" is never painted')
    for t, d in VOCAB:
        if len(t) > 24 or len(d) > 75: errs.append(f'vocab too long: {t} ({len(t)}, {len(d)})')
    for e, y in TIMELINE:
        if len(e) > 34: errs.append(f'timeline event too long: {e}')
    for t, r in REGIONS:
        if len(t) > 26 or len(r) > 16: errs.append(f'region too long: {t}')
    for c, e in CAUSE:
        if len(c) > 62 or len(e) > 75: errs.append(f'cause/effect too long: {c} -> {e}')
    for s in player_text():
        if BANNED.search(s): errs.append(f'dash or semicolon in: {s[:60]}')
    available = sum(r.count('*') for a in AREAS.values() for r in a['map']) + sum(
        (t.get('do') or {}).get('shards', 0) for a in AREAS.values() for n in a['c17']['people'] for t in n['talk'])
    if available < CHAPTER['world']['shardsNeeded'] + 1: errs.append(f'only {available} shards')
    # Can you walk to everything from the start? (Locked exits count as open.)
    taken = {aid: {tuple(n['at']) for n in a['c17']['people']} for aid, a in AREAS.items()}
    def solid(aid, x, y):
        rows = AREAS[aid]['map']
        if not (0 <= y < len(rows) and 0 <= x < len(rows[0])): return True
        return rows[y][x] in SOLID or (x, y) in taken[aid]
    start = CHAPTER['world']['start']
    seen, todo = set(), deque()
    for y, r in enumerate(AREAS[start]['map']):
        if '@' in r: todo.append((start, r.index('@'), y))
    while todo:
        aid, x, y = todo.popleft()
        if (aid, x, y) in seen or solid(aid, x, y): continue
        seen.add((aid, x, y))
        ex = AREAS[aid]['exits'].get(AREAS[aid]['map'][y][x])
        if ex:
            for yy, r in enumerate(AREAS[ex['to']]['map']):
                for xx, c in enumerate(r):
                    if c == ex['at']: todo.append((ex['to'], xx, yy))
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): todo.append((aid, x + dx, y + dy))
    for aid, a in AREAS.items():
        for y, r in enumerate(a['map']):
            for x, ch in enumerate(r):
                if (ch in '*G' or ch in a['exits']) and (aid, x, y) not in seen:
                    errs.append(f'{aid}: cannot reach "{ch}" at {x},{y}')
        for n in a['c17']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        for e in a.get('echoes', []):
            if (aid, *e['at']) not in seen: errs.append(f'{aid}: cannot reach echo {e["id"]}')
        for st in a['c17']['stations']:
            if (aid, *st['at']) not in seen: errs.append(f'{aid}: station {st["name"]} not walkable')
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
    subprocess.run([sys.executable, 'tools/apply_questions.py', 'ch17'], check=True)
    made = json.load(open('data/chapters/' + OUT, encoding='utf-8'))
    known = {v['term'] for v in made['vocab']} | {c['cause'] for c in made['causeEffect']}
    lost = [q.get('term') or q['cause'] for l in ECHOES.values() for e in l for q in e['questions'] if (q.get('term') or q['cause']) not in known]
    if lost: sys.exit(f'ERROR echo questions about things not in vocab or causeEffect: {lost}')
    scrolls = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote {OUT} ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {scrolls} map shards)')


if __name__ == '__main__':
    main()
