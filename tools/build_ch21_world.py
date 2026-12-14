"""Builds data/chapters/ch21-russia-and-japan.json.

Every place, person, event and fact follows Chapter 21, "Russia and Japan:
Industrialization Outside the West" (Stearns, World Civilizations, 8th ed.):
Russia before reform and the Crimean War, the emancipation of the serfs and
the reform era, early industry, protest and the Revolution of 1905, the last
years of the shogunate, Perry in Edo Bay, and the Meiji state. The wording is
our own.

    python tools/build_ch21_world.py        (add -v to print the maps)

The chapter brings its own art and gameplay in src/chapters/ch21/ (world.module).
The "c21" block of each area is read only by that code:
  decor     [sprite, x, y, opt?]  big pictures (their footprint is marked X here)
  people    NPC defs placed by the mod (same fields as "npcs", plus "at")
  stations  places you carry a load to (gold ring, label and goal arrow)
"""
import json
import os
import re
import sys
from collections import deque

GROUND = set('.,:_vr=~zmsagdlf')
SOLID = set('~zTSPBMKoLbhWE#I^AYUVX[]lFQCJHRijONty&%$|Z"')
THINGS = set('TSPBMKoLbhWE#ID^AnYUVFQCJHRijONty&%$|Z"')
TILES = GROUND | SOLID | THINGS
BUILTIN = set('@*wGck')
OUT = 'ch21-russia-and-japan.json'
NEED = 18
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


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

    def who(self, key, x, y):
        self.at[key] = (x, y)

    def rows(self):
        return [''.join(r) for r in self.g]


SKY = 5   # the top rows of every area are open sky with far scenery


def terrace(m, y, *stairs):
    """A retaining wall two tiles high across the area, with flights of stairs."""
    m.rect(1, y, 42, 2, '#')
    for x, w in stairs:
        m.rect(x, y, w, 2, '=')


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


def voice(name, sprite, key, counter, need_flag, first, again, note):
    """One of three people you must hear out. Counts once toward `counter`."""
    return NPC(name, sprite, [
        T(first, [need_flag, '!seen_' + key], True, {'set': ['seen_' + key], 'add': {counter: 1}, 'note': note}),
        T(again),
    ])


# ==========================================================================
# 1. The Crimea, 1856: the war that showed Russia it had fallen behind
# ==========================================================================

def crimea():
    m = Map(44, 30, '.')
    m.rect(0, 0, 1, 22, 'T'); m.rect(43, 0, 1, 22, 'T')
    m.put(43, 13, 'p'); m.put(43, 14, 'p')
    m.rect(1, 13, 42, 2, ','); m.rect(21, 7, 2, 12, ',')
    # three levels: the staff ridge, the camp road, the shore
    terrace(m, 10, (20, 4), (8, 2), (33, 2))
    terrace(m, 16, (20, 4), (5, 2), (37, 2))
    m.deco('c21_hqtent', 22, 6, half=3, up=1)
    for x, y in ((6, 6), (11, 6), (33, 6), (38, 6), (3, 9), (40, 9)): m.deco('c21_tent', x, y, half=1, up=1)
    m.deco('c21_izba', 15, 7, half=2, up=2); m.deco('c21_izba', 30, 7, half=2, up=2)
    m.deco('c21_wagon', 15, 12, half=1, up=0)
    m.rect(27, 9, 5, 1, 'W')
    m.rect(1, 19, 42, 3, ':')
    m.deco('c21_battery', 10, 19, half=3, up=1)
    m.deco('c21_battery', 29, 19, half=3, up=1)
    m.deco('c21_balls', 24, 18); m.deco('c21_balls', 16, 18); m.deco('c21_balls', 40, 18)
    m.rect(0, 22, 44, 8, '~')
    m.deco('c21_warship', 11, 27, half=4, up=3)
    m.deco('c21_warship', 34, 26, half=4, up=3, dx=6)
    for x, y in ((2, 7), (41, 7), (2, 15), (41, 12), (27, 5), (18, 5), (30, 12), (13, 15)): m.put(x, y, 'T')
    for x, y in ((4, 20), (40, 20), (26, 12), (2, 12)): m.put(x, y, 'K')
    m.rect(0, 0, 44, SKY, 'X')
    m.who('colonel', 22, 7); m.who('staff', 25, 7); m.who('gunner', 14, 20); m.who('quarter', 18, 12)
    m.who('conscript', 36, 20); m.who('veteran', 8, 8); m.who('diplomat', 30, 15); m.who('censor', 36, 8)
    m.who('polish', 4, 15); m.who('adoctor', 38, 15); m.who('landlord', 17, 15)
    m.put(2, 5, '*'); m.put(41, 5, '*'); m.put(2, 20, '*')
    m.put(21, 9, '@')
    return m


CRIMEA_PEOPLE = {
    'colonel': NPC("Russian Colonel", 'c21_colonel', [
        T(["So the rift drops strangers into my camp. Fine. Nothing surprises me any more. We have lost this war.",
           "It began in 1853, when Tsar Nicholas I picked a new fight with the Ottoman Empire. Then Britain and France came to help the sultan.",
           "We fought in our own backyard and still lost. Ask my men why. The gunner, the supply sergeant and the young soldier."],
          ['!colonel_met'], True, {'set': ['colonel_met'], 'note': "The Crimean War (1854-1856) began as a Russian move against the Ottoman Empire. Britain and France joined the sultan's side and beat Russia on the Black Sea."}),
        T(["Three men, one answer. Now see my staff officer. He will test what you know of the Russia that marched into this war."],
          ['lessons>=3', '!war_played'], True),
        T(["So you see it. The West did not win with clever tactics. It won with industry.",
           "The new tsar, Alexander II, must change Russia or we will lose again. Take this. I found it in the mud."],
          ['war_played', '!war_won'], True,
          {'set': ['war_won'], 'shards': 1, 'note': 'The Western powers won the Crimean War because of their industrial advantage, not better tactics. The defeat helped convince the new tsar, Alexander II, that Russia needed reform.'}),
        T(["The road east leads to the villages. Reform has to start there, with the serfs."], ['war_won']),
        T(["Ask the gunner, the supply sergeant and the young soldier why we lost."]),
    ]),
    'staff': NPC("Staff Officer", 'c21_staff', [
        T(["I keep the army's maps and papers. Four things on each card, and one does not belong. Find the odd one out."],
          ['lessons>=3', '!war_played'], True, {'mod': 'game:war'}),
        T(["Sharp eyes. The colonel will want to hear it."], ['war_played', '!war_won']),
        T(["Before this war Russia called itself the anchor of order in Europe. In 1849 we even helped Austria crush a revolution in Hungary."], ['war_won']),
        T(["Talk to the men first. The gunner, the supply sergeant and the young soldier."], ['colonel_met']),
        T(["Papers, papers. See the colonel in front of the big tent. He is the one to talk to."]),
    ]),
    'gunner': voice("Gunner", 'c21_gunner', 'gunner', 'lessons', 'colonel_met',
        ["Their cannons shoot farther and truer than ours. Our guns are made at home, and it shows.",
         "Each side has lost about 250,000 men. It has been a hard, hard fight."],
        ["My cannon is older than I am. Do not tell the colonel I said that."],
        "Western artillery and other weapons were far better than Russia's home-produced ones. Each side lost about 250,000 troops in the Crimean War."),
    'quarter': voice("Supply Sergeant", 'c21_quarter', 'quarter', 'lessons', 'colonel_met',
        ["Britain and France have the ships to carry mountains of supplies a very long way.",
         "And we are the ones fighting in our own backyard. Think about that."],
        ["Count the crates. Then count them again. That is my whole day."],
        "Britain and France had the ships to send masses of military supplies over long distances, even though the war was fought in Russia's own backyard."),
    'conscript': voice("Young Soldier", 'c21_conscript', 'conscript', 'lessons', 'colonel_met',
        ["Back home I am a serf. I work my lord's land, and my lord sells the grain to the West.",
         "We have only a few factories. Russia farms the old way while the West builds machines."],
        ["If I get home, it is back to the fields for me."],
        'Before reform, Russia was a farming society based mostly on serf labor. As the West industrialized, Russia fell further behind in technology and trade.'),
    'veteran': NPC("Old Officer", 'c21_veteran', [
        T(["I remember 1825. Army officers who admired the West rose up and asked for reform. The Decembrists, we call them.",
           "They failed. Tsar Nicholas I only grew stricter. More secret police, and tight control of newspapers and schools."],
          ['!veteran_met'], True, {'set': ['veteran_met'], 'note': 'In the Decembrist uprising of 1825, Western-minded army officers called for reform. Tsar Nicholas I put it down, then expanded the secret police and tightened censorship.'}),
        T(["Do you know the words of this age? Answer me, and you can have this bright stone."], ['veteran_met', '!veteran_quiz'], True,
          quiz=Q('vocab', ["Good. Here, it has been glowing in my pocket all week."], {'set': ['veteran_quiz'], 'shards': 1}, "Not quite. Come back when you have learned more.")),
        T(["I was young in 1825. I kept my mouth shut. That is why I am old now."]),
    ]),
    'diplomat': NPC("Tsar's Diplomat", 'c21_diplomat', [
        T(["After Napoleon fell, Tsar Alexander I backed the Holy Alliance. Russia, Prussia and Austria, together for religion and the old order.",
           "In truth the alliance did very little. But it sounded grand."],
          ['!diplomat_met'], True, {'set': ['diplomat_met'], 'note': 'At the Congress of Vienna, Tsar Alexander I sponsored the Holy Alliance, in which Russia, Prussia and Austria joined to defend religion and the established order.'}),
        T(["Tsar Nicholas said Russia must protect Christian interests in the Holy Land. That was one of his reasons for this war."]),
    ]),
    'censor': NPC("Censor", 'c21_censor', [
        T(["I check the newspapers and the schools. Only a small part of Russia has either, and I watch them closely.",
           "Critics of the tsar do their talking far away, in Paris and London. It changes little here."],
          ['!censor_met'], True, {'set': ['censor_met'], 'note': 'Under Nicholas I, newspapers and schools were tightly supervised. Political critics worked mostly in exile in places like Paris and London, with little effect on Russia.'}),
        T(["Europe had waves of revolution in 1830 and 1848. Russia largely avoided them. You are welcome."]),
    ]),
    'polish': NPC("Polish Conscript", 'c21_polish', [
        T(["I am from Poland. Russia has held most of it since the Congress of Vienna in 1815.",
           "We rose up in 1830 and 1831. Tsar Nicholas crushed us with great brutality, and many of our leaders fled abroad."],
          ['!polish_met'], True, {'set': ['polish_met'], 'note': 'Russia confirmed its hold on most of Poland in 1815. A Polish nationalist uprising in 1830 and 1831 was put down with great brutality by Nicholas I.'}),
        T(["Catholics, under an Orthodox power. We have not forgotten."]),
    ]),
    'adoctor': NPC("Army Doctor", 'c21_adoctor', [
        T(["Between patients I read Pushkin. He writes in the romantic style about the Russian soul and the dignity of common people.",
           "Our rulers are proud of Russian art in Western styles. It is Western politics they cannot stand."],
          ['!adoctor_met'], True, {'set': ['adoctor_met'], 'note': "Russia's elite welcomed Western artistic styles, and writers like the poet Pushkin won respect. Thinkers with liberal or radical political ideas were censored."}),
        T(["Poetry does not close a wound. But it helps me, at least."]),
    ]),
    'landlord': NPC("Visiting Landlord", 'c21_landlord', [
        T(["The West pays well for my grain. So I make my serfs work more days. Simple.",
           "Improve my farming methods? Why bother, when I can just demand more labor?"],
          ['!landlord_met'], True, {'set': ['landlord_met'], 'note': 'Russian landlords raised grain exports to the West not by improving their methods but by tightening the labor demands on their serfs.'}),
        T(["You look clever. Tell me what leads to what, and I will pay you with this shiny thing from my fields."], ['landlord_met', '!landlord_quiz'], True,
          quiz=Q('cause', ["Hm. Correct. A deal is a deal."], {'set': ['landlord_quiz'], 'shards': 1}, "Wrong. Think it over and try me again.")),
        T(["With the grain money I buy Western machines and fine things to show off. A cultured man needs his badges."]),
    ]),
}

# ==========================================================================
# 2. A Russian village, 1861: the serfs are freed
# ==========================================================================

def village():
    m = Map(44, 30, '.')
    m.rect(0, 0, 1, 30, 'T'); m.rect(43, 0, 1, 30, 'T'); m.rect(0, 29, 44, 1, 'T')
    m.put(0, 13, 'x'); m.put(0, 14, 'x'); m.put(43, 13, 'p'); m.put(43, 14, 'p')
    m.rect(1, 13, 42, 2, ','); m.rect(26, 10, 2, 3, ','); m.rect(8, 15, 2, 6, ',')
    # the landlord's hill above, a frozen stream below the road
    terrace(m, 11, (8, 2), (26, 3), (39, 2))
    m.rect(1, 16, 42, 2, '~'); m.rect(8, 16, 2, 2, 'v'); m.rect(23, 16, 3, 2, 'v'); m.rect(36, 16, 2, 2, 'v')
    m.deco('c21_manor', 34, 8, half=4, up=3)
    m.deco('c21_cart', 29, 9, half=1, up=1)
    m.deco('c21_zemstvo', 21, 8, half=2, up=2)
    for x, y in ((6, 7), (13, 8), (5, 21), (14, 22), (33, 21)): m.deco('c21_izba', x, y, half=2, up=2)
    m.deco('c21_well', 11, 9)
    m.rect(18, 19, 9, 1, 'W')
    for x, y in ((21, 22), (25, 22), (21, 25), (25, 25)): m.deco('c21_field', x, y, solid=False, dx=8)
    m.deco('c21_hay', 17, 20); m.deco('c21_hay', 29, 24); m.deco('c21_hay', 39, 20)
    m.rect(32, 24, 7, 4, '~')
    for x, y in ((2, 9), (17, 6), (27, 6), (41, 9), (41, 18), (11, 18), (18, 27), (40, 27), (3, 25), (30, 19), (2, 18), (3, 6), (25, 9)):
        m.deco('c21_birch', x, y)
    for x, y in ((40, 6), (2, 5), (30, 28), (11, 26)): m.put(x, y, 'T')
    for x, y in ((29, 27), (40, 23)): m.put(x, y, 'K')
    m.rect(0, 0, 44, SKY, 'X')
    m.who('elder', 10, 13); m.who('woman', 9, 22); m.who('noble', 34, 9); m.who('zdoctor', 21, 9)
    m.who('soldier', 16, 13); m.who('teacher', 24, 10); m.who('angry', 23, 21); m.who('lawclerk', 18, 10)
    m.who('youth', 40, 13)
    m.put(2, 7, '*'); m.put(41, 6, '*'); m.put(41, 27, '*')
    return m


VILLAGE_PEOPLE = {
    'elder': NPC("Village Elder", 'c21_elder', [
        T(["Welcome, strangers. It is 1861, and Tsar Alexander II has freed the serfs. We even got most of the land.",
           "But it is no gift. We must pay for it, and we stay tied to the village until we do.",
           "A payment is due at the cart by the manor. Carry three sacks of grain there for me? The woman by the far cottage has them."],
          ['!elder_met'], True, {'set': ['elder_met'], 'note': 'In 1861 Alexander II emancipated the serfs. They received most of the land but had to make redemption payments for it, and stayed tied to their villages until they paid.'}),
        T(["Paid, for now. The money goes to the nobles, to keep their class alive.",
           "We always thought this land was ours already. Here, take this for your sore back."],
          ['sacks_done', '!sacks_won'], True,
          {'set': ['sacks_won'], 'shards': 1, 'note': 'Redemption money went to the aristocrats to help preserve their class. The payments added greatly to peasant hardship, and peasants felt the land was theirs with no need to pay.'}),
        T(["The doctor at the zemstvo house has a hard question for you. Go and see him."], ['sacks_won', '!tsar_played'], True),
        T(["We still work our small plots the way our grandfathers did. Freedom did not bring new methods."], ['sacks_won']),
        T(["Three sacks of grain, from the woman by the far cottage to the cart by the manor."]),
    ]),
    'woman': NPC("Peasant Woman", 'c21_woman', [
        T(["For the payment? Here. It is heavy. Everything is heavy."], ['elder_met', '!sacks_done', '!carrying'], True, {'mod': 'carry:sack'}),
        T(["One sack at a time. You are not an ox."], ['elder_met', '!sacks_done', 'carrying']),
        T(["More babies in the village every year. We grow more potatoes now, and they fill many bellies.",
           "More mouths, the same small plots. You can guess the rest."],
          ['!woman_met'], True, {'set': ['woman_met'], 'note': "Russia's population grew quickly, helped by wider use of the potato. With more people on small plots, rural unrest grew after 1861."}),
        T(["Potatoes for breakfast. Potatoes for supper. Guess what is for lunch."]),
    ]),
    'noble': NPC("Noble Landlord", 'c21_noble', [
        T(["Yes, the serfs are free. But I kept part of the land, and the most fertile part, naturally.",
           "The tsar has no wish to ruin us nobles. We are his most loyal friends, and most of his officials."],
          ['!noble_met'], True, {'set': ['noble_met'], 'note': "Emancipation protected the nobles. They kept part of the land, including the best of it, and remained the tsar's most reliable allies and the source of most bureaucrats."}),
        T(["The freed serfs got no new political rights. The tsar's grip is as tight as ever. I sleep well."]),
    ]),
    'zdoctor': NPC("Zemstvo Doctor", 'c21_zdoctor', [
        T(["I sit on the zemstvo, our new local council. We look after roads and schools.",
           "But the big choices are the tsar's alone. Try it. Sit in his chair and choose as Alexander II did."],
          ['sacks_won', '!tsar_played'], True, {'mod': 'game:tsar'}),
        T(["So you see how he ruled. Reform, yes. Sharing power, never.",
           "We on the zemstvo get a taste of politics, but no say in the nation. Take this. Council business."],
          ['tsar_played', '!tsar_won'], True,
          {'set': ['tsar_won'], 'shards': 1, 'note': 'Alexander II created zemstvos, local councils that ran roads, schools and regional matters. They gave doctors and lawyers political experience but had no influence on national policy.'}),
        T(["Many of us doctors work for the zemstvo. People like me depend on what the state starts."], ['tsar_won']),
        T(["I am busy with a fever case. Help the elder first, then come and see me."]),
    ]),
    'soldier': NPC("Soldier on Leave", 'c21_soldier', [
        T(["The army is changing since the Crimea. Officers now rise by merit, and more of us are called up.",
           "I learned new skills in uniform. Not bad for a peasant's son."],
          ['!soldier_met'], True, {'set': ['soldier_met'], 'note': 'After the Crimean War the army was reformed. Officers were promoted by merit, recruitment was widened, and many peasants learned new skills through military service.'}),
        T(["Left, right, left, right. Now I cannot walk any other way."]),
    ]),
    'teacher': NPC("Schoolteacher", 'c21_teacher', [
        T(["The state now pays for some basic schools, though they spread unevenly. More Russians can read every year.",
           "A few women even reach higher education now, and some become doctors."],
          ['!teacher_met'], True, {'set': ['teacher_met'], 'note': 'From the reform era, literacy rose quickly in Russia. Some women won access to higher education, and a minority entered professions such as medicine.'}),
        T(["Geography lesson! Tell me where things belong, and you earn a gold star. Well, a shard."], ['teacher_met', '!teacher_quiz'], True,
          quiz=Q('region', ["Top of the class. Here is your star."], {'set': ['teacher_quiz'], 'shards': 1}, "No. Back to your seat, and try again later.")),
        T(["Sit up straight. Yes, you too, time traveler."]),
    ]),
    'angry': NPC("Angry Peasant", 'c21_angry', [
        T(["Pay for our own land? We have worked it for generations!",
           "Mark my words. Our hopes were raised, and now they are dashed. There will be more risings, not fewer."],
          ['!angry_met'], True, {'set': ['angry_met'], 'note': 'Emancipation did not bring contentment. Peasant uprisings became more common as hopes for a better future were dashed by the limits of the reform.'}),
        T(["Tell me what causes what around here. If you are right, I will stop shouting. And give you this."], ['angry_met', '!angry_quiz'], True,
          quiz=Q('cause', ["Huh. You understand us better than the tsar does."], {'set': ['angry_quiz'], 'shards': 1}, "Wrong! Now I am shouting again.")),
        T(["Some villages seize the record books that say what they owe, and burn them. I am only saying."]),
    ]),
    'lawclerk': NPC("Law Clerk", 'c21_lawclerk', [
        T(["New law codes. Now that serfs are free in the eyes of the law, the old harsh punishments are cut back.",
           "Free, but with strings. Some restrictions stay for now."],
          ['!lawclerk_met'], True, {'set': ['lawclerk_met'], 'note': 'New law codes under Alexander II cut back traditional punishments, since former serfs were now legally free, though still under transitional restrictions.'}),
        T(["Paper, paper, paper. Reform is mostly paper."]),
    ]),
    'youth': NPC("Young Peasant", 'c21_youth', [
        T(["I am off to the city to find work. More of us go every year.",
           "Russia needs workers who can move to new jobs. Well, here I go."],
          ['!youth_met'], True, {'set': ['youth_met'], 'note': 'Emancipation helped create a larger urban labor force, which Russia needed in order to industrialize. It did not bring a revolution in farm productivity.'}),
        T(["East along the road, they say. Factories and railways."]),
    ]),
}

# ==========================================================================
# 3. St. Petersburg, 1906: factories, strikes and the Duma
# ==========================================================================

def petersburg():
    m = Map(44, 30, '_')
    m.rect(0, 0, 1, 27, 'H'); m.rect(43, 0, 1, 27, 'H')
    m.put(0, 13, 'x'); m.put(0, 14, 'x'); m.put(43, 13, 'p'); m.put(43, 14, 'p')
    m.deco('c21_factory', 9, 8, half=5, up=3)
    m.deco('c21_tenement', 19, 8, half=2, up=3)
    m.deco('c21_tenement', 24, 8, half=2, up=3)
    m.deco('c21_duma', 33, 8, half=5, up=3)
    for x, y in ((16, 11), (27, 11), (2, 11), (41, 11)): m.deco('c21_lamp', x, y)
    m.rect(1, 17, 42, 9, ',')
    # the street stands high above the rail yard
    terrace(m, 15, (6, 3), (20, 4), (33, 3))
    m.deco('c21_tracks', 22, 22, solid=False)
    m.deco('c21_loco', 26, 22, half=3, up=1)
    m.deco('c21_station', 36, 20, half=4, up=3)
    m.deco('c21_tenement', 14, 20, half=2, up=3)
    m.deco('c21_coalpile', 6, 21, half=1)
    m.deco('c21_barrels', 17, 20); m.deco('c21_barrels', 41, 24); m.deco('c21_barrels', 3, 24)
    m.deco('c21_lamp', 30, 18); m.deco('c21_lamp', 11, 18)
    m.rect(0, 26, 44, 1, 'E'); m.rect(0, 27, 44, 3, '~')
    m.rect(0, 0, 44, SKY, 'X')
    m.who('engineer', 30, 23); m.who('heaver', 8, 22); m.who('fclerk', 36, 22); m.who('weaver', 9, 10)
    m.who('owner', 13, 10); m.who('striker', 12, 12); m.who('student', 20, 10); m.who('deputy', 33, 10)
    m.who('kulak', 38, 12); m.who('bookseller', 24, 11); m.who('sailor', 4, 18)
    m.put(2, 6, '*'); m.put(41, 6, '*'); m.put(20, 24, '*')
    return m


PETERSBURG_PEOPLE = {
    'engineer': NPC("Railway Engineer", 'c21_engineer', [
        T(["Welcome to St. Petersburg. It is 1906, and Russia runs on rails now.",
           "Since the 1870s we have laid track everywhere. The trans-Siberian line links European Russia with the Pacific.",
           "My engine is hungry. Bring three loads of coal from the heaver across the yard?"],
          ['!engineer_met'], True, {'set': ['engineer_met'], 'note': 'Russia built a large railroad network from the 1870s. Its crowning work, the trans-Siberian railroad, linked European Russia with the Pacific.'}),
        T(["Steam again! Now help me finish the line. Lay track across Siberia to the Pacific, then see how Japan lays hers. Beat the clock."],
          ['coal_done', '!rail_played'], True, {'mod': 'game:rail'}),
        T(["Full steam! Railways need iron and coal, so those industries boomed too.",
           "Trains also carry our grain west for sale. That pays for Western machines. Here, this was in the firebox."],
          ['rail_played', '!coal_won'], True,
          {'set': ['coal_won'], 'shards': 1, 'note': "The railroad boom stimulated Russia's iron and coal industries and its grain exports to the West, which earned money for advanced Western machinery. It also opened up Siberia."}),
        T(["There is a striking worker up by the factory. Go and hear what the workers have to say."], ['coal_won', '!who_played'], True),
        T(["The line to the Pacific pulled Russia deeper into Asia. And into trouble with Japan."], ['coal_won']),
        T(["Three loads of coal, from the heaver to my engine."]),
    ]),
    'heaver': NPC("Coal Heaver", 'c21_heaver', [
        T(["Coal for the engine? Take a load. Mind your clean clothes."], ['engineer_met', '!coal_done', '!carrying'], True, {'mod': 'carry:coal'}),
        T(["You have a load already. Off you go."], ['engineer_met', '!coal_done', 'carrying']),
        T(["I came from the village to find work. So many of us did.",
           "The factories are huge and the conditions are harsh. And we have no legal way to push back."],
          ['!heaver_met'], True, {'set': ['heaver_met'], 'note': 'A new industrial working class grew quickly in Russian cities, drawn from the troubled countryside. Unions and strikes were illegal, and workers became radical.'}),
        T(["Shovel, lift, carry. At least it is warm near the engine."]),
    ]),
    'fclerk': NPC("Finance Clerk", 'c21_fclerk', [
        T(["I served Count Witte, finance minister from 1892 to 1903. High tariffs to protect our new industry, and better banks.",
           "He invited foreigners to build great factories here. By 1900 about half of Russian industry was foreign owned."],
          ['!fclerk_met'], True, {'set': ['fclerk_met'], 'note': 'Sergei Witte, finance minister from 1892 to 1903, used high tariffs, a better banking system and Western investment to speed up Russian industry.'}),
        T(["We are fourth in the world in steel, and second only to the United States in oil. We also owe a great deal of money."]),
    ]),
    'weaver': NPC("Factory Woman", 'c21_weaver', [
        T(["At some factories they fine us for coming late, for poor work, even for laughing.",
           "Sit down because you feel ill? That is a fine too. The fines can eat most of a day's pay."],
          ['!weaver_met'], True, {'set': ['weaver_met'], 'note': 'A doctor and reformer, M. I. Pokrovskaia, reported that Russian factory women were fined for lateness, for laughing, and even for sitting down when they felt unwell.'}),
        T(["I have no money, but I have a good head for dates. Match me, and this is yours."], ['weaver_met', '!weaver_quiz'], True,
          quiz=Q('timeline', ["Right! Here. I found it under my loom."], {'set': ['weaver_quiz'], 'shards': 1}, "No. Come back and try again.")),
        T(["Do not make me laugh. I cannot afford it."]),
    ]),
    'owner': NPC("British Factory Owner", 'c21_owner', [
        T(["Splendid country for business. British, German and French firms run many of the big factories here.",
           "Frankly, many factories and workers are not up to Western standards. But Russia is so very large."],
          ['!owner_met'], True, {'set': ['owner_met'], 'note': "By 1900 about half of Russian industry was foreign owned, led by British, German and French industrialists. Russia's rank came more from its size and resources than from thorough mechanization."}),
        T(["Russia has no large, confident middle class of its own. So the state and we foreigners fill the gap."]),
    ]),
    'striker': NPC("Striking Worker", 'c21_striker', [
        T(["We lost the war with Japan, and the whole country rose up. Strikes in the cities, risings in the villages.",
           "So many names and groups in Russia now. Can you match who is who? Prove it, and I will trust you."],
          ['coal_won', '!who_played'], True, {'mod': 'game:who'}),
        T(["You know them all. First the tsar sent the police, which only made the crowds angrier. Then he gave us a parliament, the Duma.",
           "Keep this. And keep your head down."],
          ['who_played', '!who_won'], True,
          {'set': ['who_won'], 'shards': 1, 'note': 'Defeat by Japan set off the Revolution of 1905. Workers held general strikes and peasants rose. After police repression failed, the tsar created a national parliament, the Duma.'}),
        T(["Our strikes are illegal. So are our unions. We do it anyway."], ['who_won']),
        T(["The engineer needs a hand in the rail yard. Help him, then find me."]),
    ]),
    'student': NPC("Radical Student", 'c21_student', [
        T(["We are the intelligentsia. We want political freedom and deep social change, but not a copy of the materialistic West.",
           "Some radicals are anarchists who want no government at all. Their leader Bakunin said tearing down must come first."],
          ['!student_met'], True, {'set': ['student_met'], 'note': 'The intelligentsia were educated Russians who wanted radical change while keeping a distinct Russian culture. Anarchists, such as Bakunin, wanted to abolish all formal government.'}),
        T(["Others follow Marx. Lenin says Russia can have a workers' revolution without waiting for a middle-class one.",
           "His group is the Bolsheviks. It means majority. They are really a minority. Do not tell Lenin."],
          ['student_met', '!student_more'], True, {'set': ['student_more'], 'note': 'Lenin, born Vladimir Ilyich Ulyanov, adapted Marxism for Russia and insisted on disciplined revolutionary cells. His followers were the Bolsheviks, or majority party, though really a minority.'}),
        T(["In 1881 a terrorist bomb killed Tsar Alexander II. After that, the tsars only pressed down harder."]),
    ]),
    'deputy': NPC("Duma Deputy", 'c21_deputy', [
        T(["I sit in the Duma, our new national parliament. For a moment it felt like a new Russia.",
           "But Tsar Nicholas II cannot give up ruling alone. Bit by bit, our powers are being taken away."],
          ['!deputy_met'], True, {'set': ['deputy_met'], 'note': 'The Duma was steadily stripped of power. Nicholas II could not give up autocratic rule, so it became a hollow institution that satisfied no one.'}),
        T(["A parliament that cannot decide anything. It is a very nice building, though."]),
    ]),
    'kulak': NPC("Prosperous Farmer", 'c21_kulak', [
        T(["Minister Stolypin has changed the rules. We peasants are freer from redemption payments and from the village's control.",
           "I can buy and sell land more freely now. I bought more fields. They call farmers like me kulaks."],
          ['!kulak_met'], True, {'set': ['kulak_met'], 'note': 'The Stolypin reforms gave peasants more freedom from redemption payments and village controls, and let them buy and sell land. Go-getting farmers called kulaks grew more and bought more.'}),
        T(["My neighbors do not like me much. My harvest does."]),
    ]),
    'bookseller': NPC("Bookseller", 'c21_bookseller', [
        T(["Russian novels are brilliant just now. Tolstoy and Dostoevsky write about a special Russian spirit.",
           "Turgenev prefers modern, Western values. And for music, there is Tchaikovsky."],
          ['!bookseller_met'], True, {'set': ['bookseller_met'], 'note': 'Late nineteenth-century Russia shone in culture: the novels of Turgenev, Tolstoy and Dostoevsky, the music of Tchaikovsky, and the science of Ivan Pavlov on conditioned reflexes.'}),
        T(["A word game? I sell words all day. Get mine right and you may have this odd glowing bookmark."], ['bookseller_met', '!bookseller_quiz'], True,
          quiz=Q('vocab', ["Well read! It is yours."], {'set': ['bookseller_quiz'], 'shards': 1}, "Not that one. Read a little more and come back.")),
        T(["So many new readers since the reforms. Good for Russia. Good for my shop."]),
    ]),
    'sailor': NPC("Wounded Sailor", 'c21_sailor', [
        T(["I was in the war against Japan. They struck our fleet at Port Arthur first.",
           "Then our Baltic fleet sailed all that way to help, and was humbled at Tsushima Strait. That ended it."],
          ['!sailor_met'], True, {'set': ['sailor_met'], 'note': 'In the Russo-Japanese War (1904-1905), Japan attacked the Russian fleet at Port Arthur. A fleet sent from the Baltic was humiliated at Tsushima Strait, which effectively ended the war.'}),
        T(["Nobody expected Japan to win. Except Japan."]),
    ]),
}

# ==========================================================================
# 4. Edo Bay, 1853: Perry's ships
# ==========================================================================

def edo():
    m = Map(44, 30, '.')
    m.rect(0, 0, 1, 20, 'T'); m.rect(43, 0, 1, 20, 'T')
    m.put(0, 13, 'x'); m.put(0, 14, 'x'); m.put(43, 13, 'p'); m.put(43, 14, 'p')
    m.rect(1, 13, 42, 2, ','); m.rect(21, 9, 2, 4, ','); m.rect(21, 15, 2, 1, ',')
    # a canal with two bridges, and a stone sea wall above the beach
    m.rect(28, 5, 2, 11, '~'); m.rect(28, 9, 2, 2, 'v'); m.rect(28, 13, 2, 2, 'v')
    terrace(m, 16, (20, 4), (6, 2), (36, 2))
    m.deco('c21_office', 22, 8, half=4, up=3)
    m.deco('c21_townhouse', 7, 7, half=2, up=2)
    m.deco('c21_townhouse', 36, 7, half=2, up=2)
    m.deco('c21_townhouse', 14, 7, half=2, up=2)
    m.deco('c21_school', 10, 11, half=3, up=2)
    m.deco('c21_townhouse', 35, 11, half=2, up=2)
    for x, y in ((3, 6), (17, 7), (31, 6), (40, 6), (3, 15), (41, 15), (26, 6), (2, 11), (41, 10), (12, 15), (31, 15)): m.put(x, y, 'S')
    for x, y in ((18, 12), (25, 12)): m.put(x, y, 'L')
    for x, y in ((2, 8), (41, 8), (32, 8), (3, 12)): m.put(x, y, 'B')
    m.put(15, 15, 'hh')
    m.rect(1, 18, 42, 2, ':')
    m.rect(0, 20, 44, 10, '~'); m.rect(0, 20, 21, 1, 'E'); m.rect(23, 20, 21, 1, 'E')
    m.rect(21, 20, 2, 4, 'v')
    m.deco('c21_boat', 25, 23, half=1)
    m.deco('c21_blackship', 10, 27, half=4, up=3)
    m.deco('c21_blackship', 34, 28, half=4, up=3, dx=-4)
    m.rect(0, 0, 44, SKY, 'X')
    m.who('official', 22, 9); m.who('sensei', 10, 12); m.who('dutchsch', 15, 11); m.who('national', 31, 12)
    m.who('daimyo', 26, 9); m.who('samurai', 18, 15); m.who('merchant', 35, 12); m.who('farmer', 5, 15)
    m.who('american', 26, 18); m.who('boatman', 20, 19)
    m.put(2, 5, '*'); m.put(41, 5, '*'); m.put(22, 23, '*')
    return m


EDO_PEOPLE = {
    'official': NPC("Shogun's Official", 'c21_official', [
        T(["It is 1853. American warships sit in Edo Bay. Their commodore, Matthew Perry, demands that we let Americans trade here.",
           "He threatens to bombard us, and our navy cannot stop him. What should Japan do?",
           "Hear three voices in town first. The teacher, the Dutch Studies scholar and the National Studies scholar."],
          ['!official_met'], True, {'set': ['official_met'], 'note': 'In 1853 the American commodore Matthew Perry brought a squadron into Edo Bay and used the threat of bombardment to insist that Japan open to American trade.'}),
        T(["Three voices, three answers. Now go down to the pier. The boatman will row you out among the black ships."],
          ['voices>=3', '!ships_played'], True),
        T(["You have seen them up close. Their navy is too strong. We have no choice but to open Japan.",
           "Our whole system depended on keeping the world out. I fear what comes next. Take this, and go east."],
          ['ships_played', '!ships_won'], True,
          {'set': ['ships_won'], 'shards': 1, 'note': 'The shogunate saw no choice but to open Japan. In 1854 Perry won the right to station a consul, and in 1856 two ports were opened. Britain, Russia and Holland soon won similar rights.'}),
        T(["Westerners living here will answer to their own officials, not to Japanese law. Just as in China."], ['ships_won']),
        T(["Hear the teacher, the Dutch Studies scholar and the National Studies scholar. Then come back."]),
    ]),
    'sensei': voice("Terakoya Teacher", 'c21_sensei', 'sensei', 'voices', 'official_met',
        ["This is a terakoya, a school for common people. Reading, writing and a little Confucius.",
         "More of our people can read than almost anywhere outside the West. That will matter, whatever comes."],
        ["Brushes down! No, not you. You may keep talking."],
        'Terakoya were commoner schools that taught reading, writing and basic Confucianism. By 1859 more than 40 percent of Japanese men and over 15 percent of women could read.'),
    'dutchsch': voice("Dutch Studies Scholar", 'c21_dutchsch', 'dutchsch', 'voices', 'official_met',
        ["Some of us kept up our Dutch to deal with the traders at Nagasaki. Through Dutch books we found Western science.",
         "Their anatomy books beat the Chinese ones. I say trade more freely with the West, and learn."],
        ["When I meet a student of Chinese books, I just feel sorry for him."],
        'Dutch Studies scholars learned Western science through Dutch books after the ban on Western books ended in 1720. By 1850 their schools were in all major cities.'),
    'national': voice("National Studies Scholar", 'c21_national', 'national', 'voices', 'official_met',
        ["Japan has its own greatness. The office of the emperor. The Shinto faith.",
         "Our land is the source of all other lands, and it excels them in everything. So my school teaches."],
        ["In all matters Japan excels. I have checked."],
        'The national studies school praised Japanese traditions, including the office of emperor and the Shinto religion. It later helped inspire ultranationalist feeling.'),
    'daimyo': NPC("Daimyo", 'c21_daimyo', [
        T(["I am a daimyo, a lord of my own lands. Give in to the foreigners? Never!",
           "We lords pushed back so hard that the shogun had to ask the emperor for support. Imagine. The emperor, in politics again."],
          ['!daimyo_met'], True, {'set': ['daimyo_met'], 'note': 'The conservative daimyo opposed opening Japan. Their resistance forced the shogun to appeal to the emperor, who began to emerge from centuries as a mainly religious and ceremonial figure.'}),
        T(["Things were fine as they were. Things are always fine as they were."]),
    ]),
    'samurai': NPC("Young Samurai", 'c21_samurai', [
        T(["The shogun pays us samurai a stipend for our loyalty. But his government keeps running short of money.",
           "Some of us see a chance in all this. A weak shogun can be unseated."],
          ['!samurai_met'], True, {'set': ['samurai_met'], 'note': 'The shogunate paid stipends to the samurai while its taxes rested on farming, so it often ran short of money. Some samurai saw change as a chance to unseat the shogun.'}),
        T(["You like dates? So do I. Get mine right and this is yours. I found it on the beach."], ['samurai_met', '!samurai_quiz'], True,
          quiz=Q('timeline', ["Correct. A promise is a promise."], {'set': ['samurai_quiz'], 'shards': 1}, "Wrong. Practice, then return.")),
        T(["The budget reform of 1841 to 1843 failed. The shogunate is weaker for it."]),
    ]),
    'merchant': NPC("Soy Sauce Merchant", 'c21_merchant', [
        T(["Business grows. Big merchant companies hold monopoly rights, and country workshops make soy sauce and silk for us to sell.",
           "Yet the shogun's taxes still rest on farming, not on trade. I am not complaining."],
          ['!merchant_met'], True, {'set': ['merchant_met'], 'note': "Japan's economy kept developing under the shoguns. Merchant companies won monopoly rights, and rural manufacturing of goods like soy sauce and silk expanded."}),
        T(["A merchant knows where everything comes from. Do you? Answer, and I will throw in something shiny."], ['merchant_met', '!merchant_quiz'], True,
          quiz=Q('region', ["Exactly right. Pleasure doing business."], {'set': ['merchant_quiz'], 'shards': 1}, "No sale. Come back when you know your places.")),
        T(["Soy sauce! Makes anything taste better. Even bad news."]),
    ]),
    'farmer': NPC("Farmer", 'c21_farmer', [
        T(["Times are hard in the fields. There have been riots in many regions since my grandfather's day.",
           "We are not rising against the government. We are angry at rich peasants, merchants and landlords."],
          ['!farmer_met'], True, {'set': ['farmer_met'], 'note': 'Rural riots grew from the late 1700s. They were aimed at wealthy peasants, merchants and landlords rather than at the government, but they made leaders more willing to consider change.'}),
        T(["The officials put the riots down without much trouble. They still worry, though."]),
    ]),
    'american': NPC("American Officer", 'c21_american', [
        T(["Compliments of Commodore Perry. We want Japan open to American trade, and we mean to have it.",
           "Our warships make the argument for us."],
          ['!american_met'], True, {'set': ['american_met'], 'note': 'The United States pressed Japan much as the Opium War had pressed China, using Western military superiority to demand open markets for its growing economy.'}),
        T(["We will be back next year for your answer. Do have one ready."]),
    ]),
    'boatman': NPC("Harbor Boatman", 'c21_boatman', [
        T(["You want a close look at the black ships? Hop in. Row close and take notes, but stay out of the lantern light."],
          ['voices>=3', '!ships_played'], True, {'mod': 'game:ships'}),
        T(["Back on dry land. Tell the official what you saw."], ['ships_played', '!ships_won']),
        T(["Back in 1791 a book said Japan needed a strong navy. I am one man with one boat."], ['ships_won']),
        T(["The official said to hear three voices in town first. I can wait. Those ships are not leaving."], ['official_met']),
        T(["Big ships. Very big ships. Go and talk to the official by the gate."]),
    ]),
}

# ==========================================================================
# 5. Tokyo, 1890: the Meiji state
# ==========================================================================

def tokyo():
    m = Map(44, 30, '_')
    m.rect(0, 0, 1, 22, 'H'); m.rect(43, 0, 1, 22, 'H')
    m.put(0, 13, 'x'); m.put(0, 14, 'x')
    # the government quarter stands on a granite terrace
    terrace(m, 11, (7, 3), (20, 5), (34, 2))
    m.deco('c21_ministry', 8, 8, half=4, up=3)
    m.deco('c21_diet', 22, 8, half=6, up=3)
    m.deco('c21_townhouse', 36, 8, half=2, up=2)
    m.deco('c21_tracks', 30, 16, solid=False)
    m.deco('c21_loco', 37, 16, half=3, up=1)
    for x, y in ((14, 10), (30, 10), (18, 16), (26, 16), (2, 16)): m.deco('c21_lamp', x, y)
    for x, y in ((2, 9), (41, 6), (16, 17), (2, 6), (41, 10), (15, 10), (31, 9), (28, 17), (12, 15)): m.put(x, y, 'S')
    m.rect(1, 19, 42, 3, ',')
    m.deco('c21_mill', 9, 18, half=4, up=3)
    m.deco('c21_silkbales', 16, 18, half=1)
    m.deco('c21_barrels', 25, 20); m.deco('c21_barrels', 39, 19)
    m.rect(0, 22, 44, 8, '~'); m.rect(0, 22, 30, 1, 'E'); m.rect(32, 22, 12, 1, 'E')
    m.rect(30, 22, 2, 3, 'v')
    m.deco('c21_steamer', 37, 28, half=4, up=3)
    m.deco('c21_boat', 20, 25, half=1)
    m.rect(0, 0, 44, SKY, 'X')
    m.who('fukuzawa', 22, 10); m.who('minister', 8, 10); m.who('silkgirl', 15, 20); m.who('oldsam', 27, 10)
    m.who('manager', 34, 20); m.who('shibusawa', 13, 13); m.who('dietman', 19, 10); m.who('jteacher', 36, 10)
    m.who('jstudent', 24, 15); m.who('jofficer', 4, 13)
    m.put(40, 20, 'G')
    m.put(2, 7, '*'); m.put(41, 7, '*'); m.put(2, 20, '*')
    return m


TOKYO_PEOPLE = {
    'fukuzawa': NPC("Fukuzawa Yukichi", 'c21_fukuzawa', [
        T(["I am Fukuzawa Yukichi. I began traveling to America and Europe in 1860, and I came home sure that Japan must change.",
           "Our old Confucian schooling undervalued science and mathematics. Western education does better there.",
           "Look around Tokyo. Start with the man from the Ministry of Industry. He needs strong arms."],
          ['!fuku_met'], True, {'set': ['fuku_met'], 'note': 'Fukuzawa Yukichi (1834-1904) was a leading educational reformer who visited the West from 1860. He argued that Confucian schooling undervalued science, mathematics and independence.'}),
        T(["Now, a question I like to ask. Russia and Japan both chose to change. How were they alike, and how different? Sort it out."],
          ['meiji_won', '!compare_played'], True, {'mod': 'game:compare'}),
        T(["Well reasoned. Both states were centralized and strict. But Japan brought its business leaders into government.",
           "Conservatives are cross with me, so I speak more softly these days. I have not changed my mind. Take these."],
          ['compare_played', '!compare_won'], True,
          {'set': ['compare_won'], 'shards': 2, 'note': 'Russia and Japan both industrialized late, with the state in the lead. Japan changed more deeply, brought business leaders into government, and avoided revolution.'}),
        T(["I did not like everything in the West. Their parliaments argue and divide. Still, we had much to learn."], ['compare_won']),
        T(["See the Ministry man, then the old samurai by the Diet. Come back to me after that."]),
    ]),
    'minister': NPC("Ministry Official", 'c21_minister', [
        T(["The Ministry of Industry was set up in 1870. We set economic policy and run mines, shipyards and metal plants.",
           "But Japan is poor in coal and other raw materials. We must export to pay for machines. And what sells is silk.",
           "Three bales of silk for the steamer at the pier, please. The mill girl has them."],
          ['!minister_met'], True, {'set': ['minister_met'], 'note': "Japan's Ministry of Industry, set up in 1870, set economic policy and ran mines, shipyards and metal plants. State banks, railroads and steamers built the base for industry."}),
        T(["The bales are aboard, but the buyers want more. Sit at the reel. Keep the thread tight, not too tight. Silk buys our machines."],
          ['silk_done', '!reel_played'], True, {'mod': 'game:reel'}),
        T(["Loaded. That silk will help pay for machines from the West.",
           "We abolished the guilds and the road tariffs inside Japan, so there is one national market. Here, for your work."],
          ['reel_played', '!silk_won'], True,
          {'set': ['silk_won'], 'shards': 1, 'note': 'Japan needed exports, above all silk, to pay for imported machines and raw materials such as coal. Guilds and internal road tariffs were abolished to create a national market.'}),
        T(["We use foreign advisors, and we watch them closely. More closely than Russia does."], ['silk_won']),
        T(["Three bales of silk, from the mill girl to the steamer at the pier."]),
    ]),
    'silkgirl': NPC("Silk Mill Girl", 'c21_silkgirl', [
        T(["Silk for the steamer? Take a bale. Careful with it, please."], ['minister_met', '!silk_done', '!carrying'], True, {'mod': 'carry:silk'}),
        T(["One bale at a time, please."], ['minister_met', '!silk_done', 'carrying']),
        T(["My family farms. They sold me into service at the silk works. The pay is very low.",
           "Most of our silk goes to buyers in the West."],
          ['!silkgirl_met'], True, {'set': ['silkgirl_met'], 'note': "Japan's silk was made largely by poorly paid women working at home or in sweatshops. Some were sold into service by farm families. Protests were firmly repressed."}),
        T(["They say Japan is growing rich. I have not met the part of Japan that is."]),
    ]),
    'oldsam': NPC("Former Samurai", 'c21_oldsam', [
        T(["I was a samurai. Then the government ended our class and our stipends, and paid us in bonds that lost their value.",
           "I have lived through all of it. Put the years in order for me, and I will know you understand."],
          ['silk_won', '!meiji_played'], True, {'mod': 'game:meiji'}),
        T(["Just so. Some samurai rose up one last time in 1877. The new army of drafted men held firm.",
           "I became a clerk. Others went into business or politics. Take this, and go back to Fukuzawa."],
          ['meiji_played', '!meiji_won'], True,
          {'set': ['meiji_won'], 'shards': 1, 'note': 'Between 1873 and 1876 the Meiji government abolished the samurai class and its stipends. A final samurai uprising came in 1877, but the new conscript army kept the nation secure.'}),
        T(["In 1871 the daimyo were replaced by prefects appointed by the national government. Feudal Japan was over."], ['meiji_won']),
        T(["The Ministry man is looking for help. See him first."]),
    ]),
    'manager': NPC("Mitsubishi Manager", 'c21_manager', [
        T(["Our founder, Iwasaki Yataro, was a samurai who began by buying weapons for a feudal lord. After 1868 he set up Mitsubishi.",
           "The government gave him contracts for railroad and steamship lines, to compete with British companies."],
          ['!manager_met'], True, {'set': ['manager_met'], 'note': 'Iwasaki Yataro (1834-1885), a former samurai, founded the Mitsubishi Company after 1868. Government contracts helped it grow into shipbuilding, mining, banking and transport.'}),
        T(["Huge industrial combines are forming in Japan in these years. Later, people will call them zaibatsu."]),
    ]),
    'shibusawa': NPC("Shibusawa Eiichi", 'c21_shibusawa', [
        T(["I was born a peasant. I became a merchant, then an official of the Finance Ministry.",
           "In 1873 I turned to banking. With other people's money, I set up cotton-spinning mills."],
          ['!shibu_met'], True, {'set': ['shibu_met'], 'note': 'Shibusawa Eiichi, born a peasant, became a merchant, a Finance Ministry official and then a banker in 1873, funding cotton-spinning mills and other textile businesses.'}),
        T(["A banker thinks in causes and effects. Show me you can, and I will invest this in you."], ['shibu_met', '!shibu_quiz'], True,
          quiz=Q('cause', ["A sound answer. Your return, with interest."], {'set': ['shibu_quiz'], 'shards': 1}, "A poor investment. Try again later.")),
        T(["Private business matters most in textiles. The state cannot do everything."]),
    ]),
    'dietman': NPC("Diet Member", 'c21_dietman', [
        T(["The constitution was issued in 1889. Now, in 1890, our parliament, the Diet, meets for the first time.",
           "We may pass laws and approve budgets. But the emperor commands the military and names his own ministers."],
          ['!dietman_met'], True, {'set': ['dietman_met'], 'note': 'The constitution of 1889 created the Diet. It could pass laws and approve budgets, but the emperor kept great powers, so parliament could advise the government, not control it.'}),
        T(["Only about 5 percent of Japanese men are rich enough to vote. I am one of them, luckily."]),
    ]),
    'jteacher': NPC("Primary Teacher", 'c21_jteacher', [
        T(["There are primary schools for all children now. We teach science and technical subjects, and loyalty to the nation and the emperor.",
           "In the 1870s hundreds of Western teachers came. Since 1879 we stress traditional morals again."],
          ['!jteacher_met'], True, {'set': ['jteacher_met'], 'note': 'Meiji Japan built universal primary schooling that stressed science and loyalty to the emperor. After 1879, traditional moral education was stressed alongside the new skills.'}),
        T(["Foreign books on morality are banned, and the government inspects our textbooks."]),
    ]),
    'jstudent': NPC("Modern Student", 'c21_jstudent', [
        T(["Like my haircut? Western style. The old samurai topknot is out.",
           "I brush my teeth, I use the Western calendar and I measure in meters. But my spirit is Japanese."],
          ['!jstudent_met'], True, {'set': ['jstudent_met'], 'note': 'Many Japanese copied Western fashions, hygiene, the Western calendar and the metric system. Few became Christian, and they aimed to keep a distinctly Japanese spirit.'}),
        T(["My father hates my hair. The old and the young argue about such things a lot these days."]),
    ]),
    'jofficer': NPC("Army Officer", 'c21_jofficer', [
        T(["Our army rests on calling up all young men. Officers get formal training, and our weapons meet Western standards.",
           "Western advisors helped us set up a modern navy too."],
          ['!jofficer_met'], True, {'set': ['jofficer_met'], 'note': "Japan's new army rested on universal conscription, with formal officer training and Western-standard weapons. Western advisors helped create a modern navy."}),
        T(["Attention! Tell me the meaning of a word from these times. Get it right and you are dismissed, with a reward."], ['jofficer_met', '!jofficer_quiz'], True,
          quiz=Q('vocab', ["Correct. Dismissed. Take this with you."], {'set': ['jofficer_quiz'], 'shards': 1}, "Incorrect. Study, then report back.")),
        T(["The emperor commands the military directly. Our general staff follows the German style."]),
    ]),
}

# ==========================================================================
# Areas
# ==========================================================================

def area(m, people, **a):
    c21 = dict(a.pop('c21', {}))
    c21['decor'] = m.decor
    c21['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c21['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c21'] = c21
    return a


AREAS = {
    'crimea': area(crimea(), CRIMEA_PEOPLE,
        name='The Crimea, 1856', sub='A Russian camp on the Black Sea', clouds=False, birds={'sprite': 'gull', 'n': 2},
        scrolls=[
            "Russia and Japan were the only societies outside the West to begin full industrialization before the 1960s. Both had learned from outsiders before: Japan from China, Russia from Byzantium and the West.",
            "Napoleon's invasion in 1812 made Russia's rulers think hard about defense. Conservative writers said that Russia, with its serfdom, knew the true meaning of community and stability.",
            "Russia backed nationalist movements in the Balkans, such as the Greek war of independence in the 1820s. The wish to cut back the Ottoman Turks outweighed its conservatism."],
        exits={
            'p': {'to': 'village', 'at': 'x', 'if': ['war_won'], 'locked': 'The colonel wants to hear why the war was lost.',
                  'travel': "East, away from the sea and the guns...\n\nThe rift carries you to a Russian village. The year is 1861."}},
        c21={}),
    'village': area(village(), VILLAGE_PEOPLE,
        name='A Russian Village, 1861', sub='The serfs are free. The land is not.', clouds=False, birds={'sprite': 'pigeon', 'n': 2},
        scrolls=[
            "Russia freed its serfs at about the same time that the United States and Brazil decided to free their slaves. Serfs got most of the land. Freed slaves got their freedom and nothing else.",
            "Russian reformers did not mean to copy the West fully. They wanted to protect Russian institutions such as the landed nobles and the tightly knit peasant villages.",
            "Serfdom had ended in western Europe after 1789, and in Prussia and Hungary after the revolutions of 1848. In Russia it lasted until 1861."],
        exits={
            'x': {'to': 'crimea', 'at': 'p', 'travel': 'West, back to the sea...\n\nThe Crimea, 1856.'},
            'p': {'to': 'petersburg', 'at': 'x', 'if': ['tsar_won'], 'locked': 'The zemstvo doctor has a question for you first.',
                  'travel': "East along the road, where the rails begin...\n\nSt. Petersburg, 1906. Smoke hangs over the city."}},
        c21={'stations': [{'at': [29, 10], 'name': 'Payment cart', 'id': 'cart', 'item': 'sack', 'showIf': ['elder_met']}]}),
    'petersburg': area(petersburg(), PETERSBURG_PEOPLE,
        name='St. Petersburg, 1906', sub='Factories, strikes and a new Duma', clouds=False, birds={'sprite': 'pigeon', 'n': 2},
        scrolls=[
            "After Alexander II was killed in 1881, repression grew. Poles were closely watched, Ukrainians were forced to learn in Russian, and mass attacks called pogroms drove many Jews to emigrate.",
            "Russia took parts of northern Manchuria along its new railroad and long leases on Chinese land in the 1890s. Japan, worried about northern China and Korea, went to war in 1904.",
            "Russia helped create new Slavic nations in the Balkans, such as Serbia and Bulgaria. Its moves there after 1905 won nothing solid, but they helped lead to World War I."],
        exits={
            'x': {'to': 'village', 'at': 'p', 'travel': 'West, back down the road...\n\nA Russian village, 1861.'},
            'p': {'to': 'edo', 'at': 'x', 'if': ['who_won'], 'locked': 'The striking worker wants to know if you can be trusted.',
                  'travel': "East, to the far end of the long railway, and back through the years...\n\nJapan. Edo Bay, 1853."}},
        c21={'stations': [{'at': [25, 23], 'name': 'Engine', 'id': 'engine', 'item': 'coal', 'showIf': ['engineer_met']}]}),
    'edo': area(edo(), EDO_PEOPLE,
        name='Edo Bay, 1853', sub="Black ships off the shogun's coast", clouds=False, birds={'sprite': 'gull', 'n': 2},
        scrolls=[
            "Under the shoguns, Neo-Confucianism gained ground among the elite at the expense of Buddhism. Japan grew more secular, so there was no strong religious resistance to change.",
            "In the 1860s samurai attacked foreigners, and Western ships bombarded feudal forts. Civil war broke out in 1866, fought with surplus weapons from the American Civil War.",
            "In 1868 the winning reformers proclaimed a new emperor, Mutsuhito. His reign was called Meiji, which means Enlightened. In his name, samurai leaders put down the shogun's troops."],
        exits={
            'x': {'to': 'petersburg', 'at': 'p', 'travel': 'West, and forward through the years...\n\nSt. Petersburg, 1906.'},
            'p': {'to': 'tokyo', 'at': 'x', 'if': ['ships_won'], 'locked': 'The official is waiting to hear about the black ships.',
                  'travel': "The shogun falls. A young emperor takes his place...\n\nTokyo, 1890. The Meiji era."}},
        c21={}),
    'tokyo': area(tokyo(), TOKYO_PEOPLE,
        name='Tokyo, 1890', sub='The first Diet meets', clouds=False, birds={'sprite': 'gull', 'n': 2},
        scrolls=[
            "In 1894 and 1895 Japan quickly beat China in a war for influence in Korea. Western powers then made Japan give up the Liaodong peninsula, which humiliated the Japanese.",
            "A 1902 alliance with Britain showed that Japan had arrived as an equal. In 1904 it went to war with Russia over Manchuria and Korea, and won thanks to its superior navy.",
            "Japan annexed Korea in 1910 and joined the imperialist powers. In the West, fear of its rise was given a scornful name, the yellow peril."],
        exits={
            'x': {'to': 'edo', 'at': 'p', 'travel': 'Back through the years...\n\nEdo Bay, 1853.'}},
        c21={'stations': [{'at': [30, 23], 'name': 'Steamer', 'id': 'steamer', 'item': 'silk', 'showIf': ['minister_met']}]}),
}

QUESTS = [
    {'id': 'war', 'title': 'The Lost War', 'steps': [
        {'text': 'Meet the Russian colonel', 'done': 'colonel_met'},
        {'text': 'Ask 3 soldiers why Russia lost', 'done': 'lessons>=3'},
        {'text': "Find the staff officer's odd ones out", 'done': 'war_played'},
        {'text': 'Report to the colonel', 'done': 'war_won'}]},
    {'id': 'serfs', 'title': 'Free, but Not Free', 'start': 'war_won', 'steps': [
        {'text': 'Go east and meet the village elder', 'done': 'elder_met'},
        {'text': 'Carry 3 grain sacks to the cart', 'done': 'sacks_done'},
        {'text': 'Tell the elder', 'done': 'sacks_won'},
        {'text': "Rule as tsar for the zemstvo doctor", 'done': 'tsar_played'},
        {'text': 'Hear what the doctor thinks', 'done': 'tsar_won'}]},
    {'id': 'city', 'title': 'Smoke over St. Petersburg', 'start': 'tsar_won', 'steps': [
        {'text': 'Go east and meet the engineer', 'done': 'engineer_met'},
        {'text': 'Carry 3 loads of coal to the engine', 'done': 'coal_done'},
        {'text': 'Lay the line with the engineer', 'done': 'coal_won'},
        {'text': 'Match who is who for the striker', 'done': 'who_played'},
        {'text': 'Hear about the Revolution of 1905', 'done': 'who_won'}]},
    {'id': 'bay', 'title': 'The Black Ships', 'start': 'who_won', 'steps': [
        {'text': "Go east and meet the shogun's official", 'done': 'official_met'},
        {'text': 'Hear 3 voices in the town', 'done': 'voices>=3'},
        {'text': 'Row out with the boatman', 'done': 'ships_played'},
        {'text': 'Report to the official', 'done': 'ships_won'}]},
    {'id': 'meiji', 'title': 'The Meiji State', 'start': 'ships_won', 'steps': [
        {'text': 'Go east and meet Fukuzawa', 'done': 'fuku_met'},
        {'text': 'Meet the Ministry official', 'done': 'minister_met'},
        {'text': 'Carry 3 silk bales to the steamer', 'done': 'silk_done'},
        {'text': 'Reel silk for the Ministry man', 'done': 'silk_won'},
        {'text': "Put the old samurai's years in order", 'done': 'meiji_played'},
        {'text': 'Hear the old samurai out', 'done': 'meiji_won'},
        {'text': 'Sort Russia and Japan for Fukuzawa', 'done': 'compare_played'},
        {'text': 'Hear what Fukuzawa thinks', 'done': 'compare_won'}]},
    {'id': 'rift', 'title': 'Two Roads to Industry', 'start': 'colonel_met', 'steps': [
        {'text': f'Collect {NEED} time shards', 'done': f'shards>={NEED}'},
        {'text': 'Enter the rift on the Tokyo docks', 'done': 'never'}]},
]

# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

VOCAB = [
    ('Holy Alliance', 'Russia, Prussia and Austria joined to defend religion and the old order'),
    ('Decembrist uprising', 'Failed 1825 revolt of reform-minded Russian army officers'),
    ('Nicholas I', 'Tsar who put down the Decembrists and tightened repression'),
    ('Crimean War', 'War of 1854 to 1856 that Russia lost to Western industrial power'),
    ('Alexander II', 'Tsar who freed the serfs and began an era of reform'),
    ('Emancipation of serfs', '1861 act that freed Russian serfs but gave them no political rights'),
    ('Redemption payments', 'Money that freed serfs had to pay for the land they were given'),
    ('Zemstvos', 'Local councils in Russia that handled roads and schools'),
    ('Trans-Siberian railroad', 'Rail line linking European Russia with the Pacific'),
    ('Sergei Witte', 'Finance minister who used tariffs and foreign money to build industry'),
    ('Intelligentsia', 'Russian intellectuals as a class, many bent on radical change'),
    ('Anarchists', 'Radicals who wanted to abolish all formal government'),
    ('Lenin', 'Marxist leader, born Ulyanov, who led the Bolsheviks'),
    ('Bolsheviks', "Lenin's radical Marxist party, whose name means majority"),
    ('Pogroms', 'Mass attacks on Jews in Russia'),
    ('Russo-Japanese War', "War of 1904 to 1905 over Manchuria, won by Japan's navy"),
    ('Duma', 'Russian national parliament created after the Revolution of 1905'),
    ('Stolypin reforms', 'Reforms that eased redemption payments and freed up land sales'),
    ('Kulaks', 'Go-getting Russian farmers who bought more land and grew more'),
    ('Terakoya', 'Commoner schools in Tokugawa Japan that taught reading and writing'),
    ('Dutch Studies', 'Japanese scholars who studied Western science through Dutch books'),
    ('Matthew Perry', 'American commodore who made Japan open to trade in 1853 and 1854'),
    ('Meiji', 'Name for the reign of Emperor Mutsuhito, meaning Enlightened'),
    ('Prefects', 'District administrators who replaced the daimyo in 1871'),
    ('Diet', 'Japanese parliament set up under the constitution of 1889'),
    ('Ministry of Industry', 'Japanese agency of 1870 that set economic policy and ran key industries'),
    ('Zaibatsu', 'Huge industrial combines formed in Japan by the 1890s'),
    ('Fukuzawa Yukichi', 'Reformer who pushed Western-style education in Japan'),
    ('Sino-Japanese War', "Japan's quick win over China in 1894 and 1895"),
    ('Yellow peril', "Scornful Western term for the supposed threat of Japan's rise"),
]

TIMELINE = [
    ('Japan ends ban on Western books', 1720),
    ('Napoleon invades Russia', 1812),
    ('Decembrist uprising', 1825),
    ('Polish uprising begins', 1830),
    ('Russia helps Austria in Hungary', 1849),
    ('Perry arrives in Edo Bay', 1853),
    ('Crimean War ends', 1856),
    ('Russian serfs are freed', 1861),
    ('Meiji emperor is proclaimed', 1868),
    ('Daimyo replaced by prefects', 1871),
    ('Final samurai uprising', 1877),
    ('Alexander II is assassinated', 1881),
    ("Japan's constitution is issued", 1889),
    ('Sino-Japanese War begins', 1894),
    ('Japan allies with Britain', 1902),
    ('Russo-Japanese War begins', 1904),
    ('Japan annexes Korea', 1910),
]

REGIONS = [
    ('Zemstvo councils', 'Russia'), ('The Duma', 'Russia'), ('St. Petersburg factories', 'Russia'), ('Kulaks', 'Russia'),
    ('Decembrist uprising', 'Russia'), ('Redemption payments', 'Russia'),
    ('Terakoya schools', 'Japan'), ('The Diet', 'Japan'), ('Zaibatsu', 'Japan'), ('Edo Bay', 'Japan'),
    ('Dutch Studies', 'Japan'), ('Nagasaki traders', 'Japan'),
    ('Serbia and Bulgaria', 'The Balkans'), ('Greek independence war', 'The Balkans'),
    ('Liaodong peninsula', 'China'), ('Manchuria', 'China'),
]

CAUSE = [
    ('The West beat Russia with ships and guns in the Crimea', 'Russian leaders decided that reform could not wait'),
    ('Russia needed a labor force that could move to new jobs', 'Alexander II freed the serfs in 1861'),
    ('Freed serfs had to pay for land they thought was theirs', 'Peasant uprisings became more common after 1861'),
    ('Nobles no longer ruled the peasants directly', 'The tsar set up local councils called zemstvos'),
    ('Russia lacked a strong middle class and capital', 'The state led the drive to industrialize'),
    ('Russia built railroads from the 1870s', 'Its iron and coal industries grew'),
    ('Witte invited Western investors to build factories', 'About half of Russian industry was foreign owned by 1900'),
    ('Anarchists failed to win over the peasants', 'Many turned to bombings and assassinations'),
    ('Terrorists killed Alexander II in 1881', 'Later tsars opposed political reform and stepped up repression'),
    ('Russia lost the war with Japan', 'Strikes and risings broke out in the Revolution of 1905'),
    ('Nicholas II would not give up ruling alone', 'The Duma was stripped of power and satisfied no one'),
    ("The shogun's taxes rested on farming, not trade", 'The shogunate kept running short of money'),
    ("Perry's fleet threatened to bombard Japan", 'Japan opened ports to American trade'),
    ('The shogunate depended on keeping Japan closed', 'It could not survive the strain of foreign pressure'),
    ('Samurai lost their stipends and grew poor', 'A final samurai uprising broke out in 1877'),
    ('Japan was poor in coal and other raw materials', 'It needed exports like silk, and pressure to expand grew'),
    ('The West made Japan give up the Liaodong peninsula', 'Japan planned a war against Russia'),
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
        {'bg': 'plain', 'time': 'smoke', 'title': 'The Crimea', 'sub': '1854 - 1856',
         'cam': {'from': [150, 104, 1.25], 'to': [300, 100, 1.2], 'dur': 10000},
         'actors': [A('c21_colonel', 210, id='col'), A('c21_gunner', 262, id='gun', flip=True)],
         'lines': [
             {'text': 'By the Black Sea, Russia fights Britain and France. It is fighting in its own backyard, and it is losing.'},
             {'text': 'The West has the ships and the guns that industry makes. Russia still runs on the labor of serfs.'}]},
        {'bg': 'ocean', 'time': 'day', 'title': 'Edo Bay', 'sub': 'Japan, 1853', 'cut': 'wipe',
         'cam': {'from': [300, 104, 1.2], 'to': [200, 100, 1.2], 'dur': 9000},
         'props': [PR('ship', 330, id='ship')],
         'actors': [A('c21_official', 150, id='off'), A('c21_samurai', 110, id='sam')],
         'lines': [
             {'text': 'On the far side of Asia, American warships sail into Edo Bay. Japan has kept the world out for a very long time.'},
             {'text': 'Their commodore wants trade, and he threatens to open fire if he does not get it.'}]},
        {'bg': 'kamakura', 'time': 'dusk', 'title': '1750 - 1914', 'sub': 'Russia and Japan: industry outside the West', 'cut': 'wipe',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.1], 'dur': 8000},
         'actors': [A('c21_fukuzawa', 240, id='fuku')],
         'lines': [
             {'text': "A tsar's empire and a shogun's islands. Both must change fast, or be pushed around by the West."},
             {'text': 'How will each one do it? A rift tears open, and the heroes fall toward the sound of cannon.',
              'do': [B(0, 'flash', color=0xc9b8ff)]}]},
    ],
    'outro': [
        {'bg': 'ocean', 'time': 'dusk', 'title': '1904 - 1905', 'sub': 'The Russo-Japanese War',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 9000},
         'props': [PR('ship', 320, id='ship')],
         'actors': [A('c21_jofficer', 190, id='off')],
         'lines': [
             {'text': 'The two late industrializers collide. Against almost all expectations, Japan beats Russia, and Russia slides into revolution.'},
             {'text': "By 1914 one thing is plain. The West's monopoly on industry is coming to an end."}]},
        {'bg': 'seanight', 'time': 'night', 'weather': 'stars',
         'cam': {'from': [240, 100, 1.1], 'to': [240, 90, 1.25], 'dur': 4000},
         'props': [PR('rift', 240, id='rift', y=82, open=True)],
         'actors': [dict(h, hidden=False) for h in HEROES],
         'beats': [B(900, 'hop', who='hero*'), B(1300, 'rift', prop='rift', close=True), B(2400, 'flash', color=0xc9b8ff)],
         'lines': [{'text': 'The rift closes over the Tokyo docks. The steamers sail on without you.'}]}],
}

CHAPTER = {
    'id': 'ch21-russia-and-japan',
    'title': 'Chapter 21: Russia and Japan: Industrialization Outside the West',
    'boss': {'name': 'The Iron Engine', 'hp': 2400, 'sprite': 'c21_engine',
             'bullets': {'rain': 'c21_coalshot', 'side': 'c21_gear', 'aimed': 'c21_spark', 'fan': 'c21_gear'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'Russia and Japan', 'start': 'crimea', 'shardsNeeded': NEED, 'zoom': 1.5, 'music': 'europe',
        'gateAt': 'the Tokyo docks', 'module': 'chapters/ch21/mod.js',
        'intro': f'Find {NEED} time shards to open the rift. Start with the Russian colonel, just above you. Follow the gold arrow. Press J for your journal.',
        'quests': QUESTS, 'areas': AREAS},
}

INDEX_ENTRY = {'id': CHAPTER['id'], 'title': CHAPTER['title'], 'subtitle': "Tsars, serfs and rails. Black ships and the Meiji state",
               'file': OUT, 'number': 21, 'years': '1750-1914', 'color': '#b8503a'}

# ==========================================================================
# Checks
# ==========================================================================

BANNED = re.compile('[;—–]')
BACKDROPS = {'court', 'estate', 'battle', 'kamakura', 'sea', 'storm', 'city', 'plain', 'garden', 'walls', 'hall', 'camp', 'shelter',
             'steppe', 'china', 'castle', 'harbor', 'ocean', 'seanight', 'savanna', 'desert', 'lake', 'aztec', 'andes', 'rift'}
MUSIC = {'steppe', 'eastasia', 'europe', 'africa', 'americas', 'ocean', 'bazaar', 'caravan', 'world'}
CORE_SPRITES = {'hero_knight', 'hero_archer', 'hero_mage', 'hero_healer', 'gull', 'pigeon'}
GAMES = ['war', 'tsar', 'who', 'ships', 'meiji', 'compare', 'rail', 'reel']
MOD_FLAGS = {'never', 'carrying', 'sacks_done', 'coal_done', 'silk_done', 'sacks', 'coals', 'silks'} | {g + '_played' for g in GAMES}


def read(rel):
    p = os.path.join(ROOT, rel)
    return open(p, encoding='utf-8').read() if os.path.exists(p) else ''


def player_text():
    out = []
    def walk(o, key=''):
        if isinstance(o, str):
            if key not in ('sprite', 'to', 'at', 'as', 'if', 'mod', 'id', 'showIf', 'hideIf', 'module', 'start', 'kind', 'done', 'bg', 'time', 'weather', 'cut', 'do', 'side', 'mark', 'prop', 'map', 'who', 'item'):
                out.append(o)
        elif isinstance(o, dict):
            for k, v in o.items():
                if k in ('map', 'decor'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


def check():
    errs = []
    flags_set, flags_used = set(MOD_FLAGS), set()
    sprites_used, games_used = set(), set()
    def note_do(do):
        for f in (do or {}).get('set', []): flags_set.add(f)
        for f in (do or {}).get('add', {}): flags_set.add(f)
        mod = (do or {}).get('mod')
        if mod and mod.startswith('game:'): games_used.add(mod[5:])
    def note_if(conds):
        for c in ([conds] if isinstance(conds, str) else conds or []):
            if '<' in c: errs.append(f'condition "{c}": the game only knows >=')
            flags_used.add(re.split('>=', c.lstrip('!'))[0])
    def line_ok(where, line, limit=170):
        if len(line) > limit: errs.append(f'{where}: line too long ({len(line)}): {line[:40]}')
    for aid, a in AREAS.items():
        rows = a['map']
        w = len(rows[0])
        if any(len(r) != w for r in rows): errs.append(f'{aid}: ragged rows')
        defs = set(a.get('exits', {}))
        for y, r in enumerate(rows):
            for x, ch in enumerate(r):
                if ch not in TILES and ch not in BUILTIN and ch not in defs: errs.append(f'{aid}: unknown "{ch}" at {x},{y}')
        for k in defs:
            if k in TILES or k in BUILTIN: errs.append(f'{aid}: "{k}" collides with a tile')
            if not any(k in r for r in rows): errs.append(f'{aid}: "{k}" is defined but not on the map')
        if sum(r.count('*') for r in rows) != len(a.get('scrolls', [])): errs.append(f'{aid}: scrolls do not match shards')
        if a.get('birds') and a['birds']['sprite'] not in CORE_SPRITES: errs.append(f'{aid}: unknown bird')
        for e in a.get('exits', {}).values():
            note_if(e.get('if'))
            if e['to'] not in AREAS or not any(e['at'] in r for r in AREAS[e['to']]['map']): errs.append(f'{aid}: exit leads nowhere')
            else:
                back = AREAS[e['to']].get('exits', {}).get(e['at'])
                if not back or back['to'] != aid: errs.append(f'{aid}: exit to {e["to"]} has no way back')
        c = a['c21']
        for d in c['decor']:
            sprites_used.add(d[0])
            if not (0 <= d[1] < w and 0 <= d[2] < len(rows)): errs.append(f'{aid}: decor {d[0]} is off the map')
        ids = [n['id'] for n in c['people']]
        if len(ids) != len(set(ids)): errs.append(f'{aid}: two people share an id')
        for n in c['people']:
            sprites_used.add(n['sprite'])
            x, y = n['at']
            if rows[y][x] in SOLID or rows[y][x] in defs or rows[y][x] in '*G@': errs.append(f'{aid}: {n["name"]} stands in a wall at {x},{y}')
            if len(n['talk']) and n['talk'][-1].get('if'): errs.append(f'{aid}: {n["name"]} can run out of things to say')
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
        for st in c.get('stations', []): note_if(st.get('showIf'))
        for s in a.get('scrolls', []): line_ok(aid + ' scroll', s, 215)
    for q in QUESTS:
        note_if(q.get('start'))
        for st in q['steps']:
            note_if(st['done'])
            if len(st['text']) > 40: errs.append(f'quest step too long ({len(st["text"])}): {st["text"]}')
    for f in sorted(flags_used - flags_set - {'shards'}): errs.append(f'flag "{f}" is tested but never set')
    for t, d in VOCAB:
        if len(t) > 24 or len(d) > 75: errs.append(f'vocab too long: {t} ({len(d)})')
    for e, y in TIMELINE:
        if len(e) > 34: errs.append(f'timeline event too long: {e}')
    for t, r in REGIONS:
        if len(t) > 26 or len(r) > 16: errs.append(f'region too long: {t}')
    for c, e in CAUSE:
        if len(c) > 62 or len(e) > 75: errs.append(f'cause/effect too long ({len(c)}, {len(e)}): {c} -> {e}')
    if len({y for _, y in TIMELINE}) < 5: errs.append('timeline needs 5 distinct years')
    for s in player_text():
        if BANNED.search(s): errs.append(f'em dash or semicolon in: {s[:60]}')
    available = sum(r.count('*') for a in AREAS.values() for r in a['map']) + sum(
        d.get('shards', 0) for a in AREAS.values() for n in a['c21']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < NEED + 1: errs.append(f'only {available} shards for {NEED} needed')
    if not 15 <= NEED <= 22: errs.append('shardsNeeded should be 15 to 22')

    # cutscenes, music, the boss
    for name, shots in CUTSCENES.items():
        for s in shots:
            if s['bg'] not in BACKDROPS: errs.append(f'{name}: unknown backdrop {s["bg"]}')
            for a in s.get('actors', []): sprites_used.add(a['sprite'])
            for l in s['lines']: line_ok(name, l['text'], 150)
    if CHAPTER['world']['music'] not in MUSIC: errs.append('unknown music key')
    sprites_used.add(CHAPTER['boss']['sprite']); sprites_used.update(CHAPTER['boss']['bullets'].values())

    # every picture and person used here is painted by the chapter's art (or is a core sprite)
    art = read('src/chapters/ch21/art.js')
    if art:
        painted = set(re.findall(r"'(c21_[a-z0-9_]+)'", art)) | set(re.findall(r'^\s*(c21_[a-z0-9_]+):', art, re.M))
        for k in sorted(sprites_used - painted - CORE_SPRITES): errs.append(f'sprite "{k}" is used but never painted')
    else:
        print('note: src/chapters/ch21/art.js not found, sprite keys not checked')
    # every minigame exists, has someone who starts it and sets its flag
    learn = read('src/minigames/learn/ch21.js')
    if learn:
        have = set(re.findall(r'^  ([a-z]+): \{$', learn, re.M))
        own = re.search(r'export const GAMES = \{(.*?)\};', read('src/chapters/ch21/games.js'), re.S)
        have |= set(re.findall(r'[a-z]+', own.group(1) if own else ''))
        for g in GAMES:
            if g not in have: errs.append(f'minigame "{g}" is missing from learn/ch21.js')
            if g not in games_used: errs.append(f'minigame "{g}" is never started by anyone')
        for g in sorted(games_used - set(GAMES)): errs.append(f'someone starts an unknown minigame "{g}"')
    else:
        print('note: src/minigames/learn/ch21.js not found, minigames not checked')
    mod = read('src/chapters/ch21/mod.js')
    if mod:
        ids = {n['id'] for a in AREAS.values() for n in a['c21']['people']}
        for q in QUESTS:
            for st in q['steps']:
                if f"'{st['done']}'" not in mod and f"{st['done']}:" not in mod: errs.append(f'mod.js has no goal for step "{st["done"]}"')
        block = re.search(r'const GOALS = \{(.*?)\n\};', mod, re.S)
        for who in re.findall(r"\['[a-z]+', '([a-z0-9]+)'\]", block.group(1) if block else ''):
            if who not in ids and who not in ('shard', 'gate', 'station'): errs.append(f'mod.js points the arrow at unknown person "{who}"')

    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c21']['people']} for aid, a in AREAS.items()}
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
        if not any(s[0] == aid for s in seen): errs.append(f'{aid}: the area cannot be reached')
        for y, r in enumerate(a['map']):
            for x, ch in enumerate(r):
                if (ch in '*wG' or ch in a.get('exits', {})) and (aid, x, y) not in seen:
                    errs.append(f'{aid}: cannot reach "{ch}" at {x},{y}')
        for n in a['c21']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        for st in a['c21'].get('stations', []):
            x, y = st['at']
            if (aid, x, y) not in seen: errs.append(f'{aid}: station {st["name"]} not walkable')
    if sum(r.count('G') for a in AREAS.values() for r in a['map']) != 1: errs.append('there must be exactly one rift gate')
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
    path = os.path.join(ROOT, 'data', 'chapters', OUT)
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(CHAPTER, f, ensure_ascii=False, indent=1)
    with open(path, encoding='utf-8') as f:
        json.load(f)   # it parses
    scrolls = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote {OUT} ({len(AREAS)} areas, {len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {scrolls} map shards)')
    print('index.json entry (the lead adds it):')
    print(json.dumps(INDEX_ENTRY, ensure_ascii=False))


if __name__ == '__main__':
    main()
