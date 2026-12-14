"""Builds data/chapters/ch20-civilizations-in-crisis.json.

Every place, person, event and fact follows Chapter 20, "Civilizations in
Crisis: The Ottoman Empire, the Islamic Heartlands, and Qing China" (Stearns,
World Civilizations, 8th ed.): Ottoman retreat and reform, Egypt from Napoleon
to the British, the Mahdist state in the Sudan, the Opium War and the last
years of the Qing. The wording is our own.

    python tools/build_ch20_world.py        (add -v to print the maps)

The chapter brings its own art and gameplay in src/chapters/ch20/ (world.module).
The "c20" block of each area is read only by that code:
  decor     [sprite, x, y, opt?]  big pictures (their footprint is marked X here)
  people    NPC defs placed by the mod (same fields as "npcs", plus "at")
  stations  places you carry a load to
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
OUT = 'ch20-civilizations-in-crisis.json'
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

    def land(self, ch, ax, ay, half=3, up=4):
        """One of the big tiles (& % $): an X footprint with the tile at the bottom middle."""
        self.rect(ax - half, ay - up, half * 2 + 1, up + 1, 'X')
        self.g[ay][ax] = ch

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


def voice(name, sprite, key, counter, first, again, note):
    """Someone whose story counts toward a "hear three people" step."""
    return NPC(name, sprite, [
        T(first, ['!seen_' + key], True, {'set': ['seen_' + key], 'add': {counter: 1}, 'note': note}),
        T(again),
    ])


def homes(m, kind, *spots):
    for x, y in spots:
        m.deco(f'c20_home{kind}', x, y, half=2, up=1)


def terrace(m, y, *stairs, x=1, w=42):
    """A raised step across the area: a wall face with flights of stairs through it."""
    was = m.g[y][:]
    m.rect(x, y, w, 1, 'H')
    for a, n in stairs:
        m.g[y][a:a + n] = was[a:a + n]


def border(m, ch, bottom):
    m.rect(0, 0, m.w, 1, ch)
    m.rect(0, 0, 1, bottom, ch)
    m.rect(m.w - 1, 0, 1, bottom, ch)


# ==========================================================================
# 1. Istanbul, 1826: Mahmud II and the Janissaries
# ==========================================================================

def istanbul():
    m = Map(44, 30, '_')
    border(m, 'H', 25)
    m.put(43, 13, 'p'); m.put(43, 14, 'p')
    # the palace gate and its marble forecourt
    m.rect(18, 7, 9, 5, 'm')
    m.deco('c20_palace', 22, 6, half=5, up=3)
    # the great mosque
    m.land('&', 8, 8, 3, 4)
    for x, y in ((3, 10), (13, 10), (15, 4), (29, 4)): m.put(x, y, 'C')
    # the main street
    m.rect(1, 12, 42, 4, ',')
    # the bazaar
    m.rect(30, 10, 11, 2, 'a')
    for x in (31, 35, 39): m.put(x, 9, 'N')
    # the Janissaries' mess yard
    m.rect(2, 17, 14, 6, ',')
    m.deco('c20_barracks', 9, 19, half=4, up=2)
    m.deco('c20_kettles', 7, 21, half=1)
    m.deco('c20_kettles', 12, 22, half=1)
    m.put(3, 20, 'Z'); m.put(15, 20, 'Z')
    # a garden with a fountain
    m.rect(19, 17, 7, 5, 'g')
    m.put(22, 19, 'F'); m.put(20, 18, 'J'); m.put(24, 20, 'J'); m.put(19, 21, 'C'); m.put(25, 17, 'C')
    # the sultan's hidden barracks
    m.rect(29, 17, 13, 6, 's')
    m.deco('c20_barracks', 35, 20, half=4, up=2)
    m.put(30, 21, '"'); m.put(40, 21, '"')
    # the quay on the water
    m.rect(1, 23, 42, 2, ',')
    m.rect(0, 25, 44, 5, '~'); m.rect(0, 25, 20, 1, 'E'); m.rect(23, 25, 21, 1, 'E')
    m.rect(20, 25, 3, 1, ','); m.rect(20, 26, 3, 3, 'v')
    m.deco('c20_crates', 5, 24, half=1)
    m.put(30, 27, 'XyX'); m.put(9, 28, 'XyX')
    homes(m, 0, (15, 7), (33, 7), (39, 7))
    terrace(m, 11, (5, 3), (20, 5), (33, 3), (40, 2))
    m.who('mahmud', 22, 8); m.who('agent', 26, 10); m.who('ulama', 8, 10); m.who('ayan', 14, 10)
    m.who('artisan', 33, 10); m.who('greek', 37, 10); m.who('soldier', 40, 16); m.who('janissary', 10, 21)
    m.who('advisor', 8, 24)
    m.put(2, 5, '*'); m.put(41, 5, '*')
    m.put(22, 10, '@')
    return m


ISTANBUL_PEOPLE = {
    'mahmud': NPC("Sultan Mahmud II", 'c20_mahmud', [
        T(["I am Mahmud, sultan of the Ottomans. Sultan Selim III tried to build a new army. The Janissaries toppled him in 1807, and it cost him his life.",
           "I will not repeat his mistake. I am building a small professional army in secret, with help from European advisors.",
           "New arms are waiting on the quay. Carry three crates to my hidden barracks in the east. Walk past the Janissaries as if it is nothing."],
          ['!mahmud_met'], True, {'set': ['mahmud_met'], 'note': "Sultan Selim III (ruled 1789-1807) tried to make government more efficient and to build a new army and navy. The Janissaries saw this as a threat and toppled him in 1807."}),
        T(["Three crates in the barracks. My new army is ready.",
           "Now for the Janissaries. My agent by the palace gate knows the plan. Learn it from him. And take this, it fell into my garden."],
          ['arms_done', '!arms_won'], True,
          {'set': ['arms_won'], 'shards': 1, 'note': 'Before he moved against the Janissaries, Mahmud II secretly built a small trained army, guided by European advisors.'}),
        T(["It is done. The Janissaries are destroyed, and the ayan bow to the throne, at least in public.",
           "Now I can reform in earnest. Ambassadors in the capitals of Europe, and Western training for the whole army and navy."],
          ['kettles_played', '!kettles_won'], True,
          {'set': ['kettles_won'], 'shards': 1, 'note': 'After 1826 Mahmud II reformed mainly on Western models. He set up a diplomatic corps, exchanged ambassadors with Europe and brought in advisors to retrain the army and navy.'}),
        T(["Three crates of arms, from the advisor on the quay to my barracks in the east."], ['mahmud_met', '!arms_done']),
        T(["Speak to my agent, just by the palace gate."], ['arms_won', '!kettles_played']),
        T(["The Western powers have made a shambles of my empire. So I will learn from them. East of here, the years run on."]),
    ]),
    'advisor': NPC("European Advisor", 'c20_advisor', [
        T(["For the sultan's barracks? Take a crate. Try to look bored."], ['mahmud_met', '!arms_done', '!carrying'], True, {'mod': 'carry:arms'}),
        T(["One crate at a time. Off you go."], ['mahmud_met', '!arms_done', 'carrying']),
        T(["The sultan hired men like me to help train his new soldiers. Quietly, for now.",
           "Europe's armies have leapt ahead in weapons and training. The Ottoman armies never had the money to keep up."],
          ['!advisor_met'], True, {'set': ['advisor_met'], 'note': "Ottoman leaders were caught up in quarrels, and their armies lacked the resources to match the great advances in weapons and training made by their European rivals."}),
        T(["Later the sultan will want advisors for the whole army and the navy too. Good news for my career."]),
    ]),
    'agent': NPC("Sultan's Agent", 'c20_agent', [
        T(["The sultan has ordered us to stir the Janissaries into a mutiny. They will rush out with no plan and run straight into his new army.",
           "His men must drill in secret first. Keep them at it, but never while a Janissary is looking."],
          ['arms_won', '!kettles_played'], True, {'mod': 'game:kettles'}),
        T(["You have it. Go and tell the sultan."], ['kettles_played', '!kettles_won']),
        T(["I have nothing to say until the sultan's barracks are stocked."], ['!arms_won']),
        T(["The mutiny began when the angry Janissaries tipped over their giant soup pots at the barracks. Then they poured into the streets."]),
    ]),
    'janissary': NPC("Janissary", 'c20_janissary', [
        T(["We Janissaries have long been the strongest force in the sultan's army. A new army? That is a threat to us.",
           "We toppled Sultan Selim for less. Now, has anyone seen my soup spoon?"],
          ['!jan_met'], True, {'set': ['jan_met'], 'note': 'The Janissary corps were for ages the strongest part of the Ottoman army. Under weak sultans its commanders struggled for power with ministers and religious experts.'}),
        T(["These kettles are huge. Do not even think about tipping one over."]),
    ]),
    'ayan': NPC("Landowner (Ayan)", 'c20_ayan', [
        T(["I am one of the ayan, the landowners of the provinces. The local officials and I have an understanding about taxes.",
           "A good part of what the sultan is owed stays with us. The peasants pay either way."],
          ['!ayan_met'], True, {'set': ['ayan_met'], 'note': 'Provincial officials worked with the ayan, the local landowning class, to cheat the sultan of much of his taxes, and squeezed all they could from the already poor peasants.'}),
        T(["A strong sultan is bad for business. A weak one is splendid."]),
    ]),
    'ulama': NPC("Religious Scholar", 'c20_ulama', [
        T(["We of the ulama are the experts in religion. We say the empire should grow strong again by returning to its Ottoman and Islamic past.",
           "The sultan listens politely. Then he copies the West anyway."],
          ['!ulama_met'], True, {'set': ['ulama_met'], 'note': 'Religious scholars, the ulama, joined by some advisors argued for strength by going back to older Ottoman and Muslim ways. Mahmud II based his reforms mainly on the West.'}),
        T(["Do you know the words of this troubled age? Answer me, and you may have this stone a pigeon dropped in the courtyard."], ['ulama_met', '!ulama_quiz'], True,
          quiz=Q('vocab', ["Well answered. Here, it glows like a lamp at dusk."], {'set': ['ulama_quiz'], 'shards': 1}, "Not quite. Come back when you have learned more.")),
        T(["Some want change like Europe, some want the old Ottoman ways, and some want no change at all. Reform is a dangerous trade here."]),
    ]),
    'artisan': NPC("Guild Artisan", 'c20_artisan', [
        T(["Goods made in Europe pour into our markets. Hardly anyone buys my work now.",
           "We artisans of the guilds have rioted over it more than once."],
          ['!artisan_met'], True, {'set': ['artisan_met'], 'note': 'Imported European manufactures hurt Ottoman artisans. In the 1700s and early 1800s this led to riots in the towns, often led by craft guilds and clubs of young men.'}),
        T(["Handmade, every piece. Not that it matters to my customers."]),
    ]),
    'greek': NPC("Christian Merchant", 'c20_greek', [
        T(["My trade is with merchants in Europe. Many of us Christians and Jews in the empire depend on it more every year.",
           "And in Greece a revolt broke out a few years ago. The sultan's army cannot put it down."],
          ['!greek_met'], True, {'set': ['greek_met'], 'note': 'Merchants from minority communities, such as Jews and Christians, depended more and more on trade with Europeans. That brought in the Western goods that undercut local crafts.'}),
        T(["Serbia rose up in 1804. It took the sultan years of hard and costly fighting to end that one."]),
    ]),
    'soldier': NPC("Old Soldier", 'c20_soldier', [
        T(["I fought the Russians. They pushed across the steppe toward the Black Sea and took our lands in the Caucasus and the Crimea.",
           "Before my time, the Austrian Habsburgs drove us out of Hungary."],
          ['!soldier_met'], True, {'set': ['soldier_met'], 'note': "Austria's Habsburgs drove the Ottomans from Hungary and the north of the Balkans. From the late 1700s Russia was the main threat, taking land from us near the Caucasus and in Crimea."}),
        T(["Ideas of nations spread after the French revolution. Now the Christian peoples of the Balkans grow restless under our rule."]),
    ]),
}

# ==========================================================================
# 2. Istanbul, 1908: the Tanzimat years and the Young Turks
# ==========================================================================

def istanbul08():
    m = Map(44, 30, '_')
    border(m, 'H', 26)
    m.put(0, 13, 'x'); m.put(0, 14, 'x'); m.put(43, 13, 'p'); m.put(43, 14, 'p')
    m.rect(1, 12, 42, 4, ',')
    # the railway: a train, the station and the telegraph line beside it
    m.deco('c20_train', 21, 4, half=4, up=1)
    m.deco('c20_station', 34, 6, half=4, up=3)
    m.deco('c20_pole', 13, 5); m.deco('c20_pole', 27, 5); m.deco('c20_pole', 41, 9)
    # the house with the secret press
    m.deco('c20_press', 7, 7, half=3, up=2)
    for x, y in ((2, 9), (12, 9), (16, 9), (28, 9), (2, 17), (15, 19), (28, 18)): m.put(x, y, 'C')
    # mosque, newspaper office and barracks along the lower street
    m.land('&', 9, 22, 3, 4)
    m.deco('c20_news', 22, 21, half=3, up=2)
    m.rect(30, 18, 11, 6, 's')
    m.deco('c20_barracks', 35, 21, half=4, up=2)
    m.put(30, 22, 'Z'); m.put(40, 22, 'Z')
    m.put(27, 22, 'F')
    m.rect(1, 24, 42, 2, ',')
    m.rect(0, 26, 44, 4, '~'); m.rect(0, 26, 44, 1, 'E')
    m.put(15, 28, 'XyX'); m.put(33, 28, 'XyX')
    homes(m, 1, (18, 9))
    homes(m, 0, (40, 8))
    terrace(m, 16, (6, 3), (20, 5), (32, 3), (40, 2))
    m.who('officer', 22, 10); m.who('printer', 7, 9); m.who('editor', 22, 23); m.who('clerk', 14, 7)
    m.who('german', 41, 17); m.who('teacher', 26, 17); m.who('arab', 17, 17); m.who('weaver', 4, 17)
    m.who('envoy', 34, 8)
    m.put(2, 5, '*'); m.put(41, 24, '*')
    return m


ISTANBUL08_PEOPLE = {
    'officer': NPC("Young Turk Officer", 'c20_officer', [
        T(["We are the Ottoman Society for Union and Progress. People call us the Young Turks. Exiles founded us in Paris in 1889.",
           "Sultan Abdul Hamid threw out the constitution of 1876. We mean to bring it back and save the empire.",
           "Our secret press has tracts ready. Carry three bundles to the barracks. We need the army with us."],
          ['!yt_met'], True, {'set': ['yt_met'], 'note': 'Exiled Turkish thinkers and agitators founded the Ottoman Society for Union and Progress in Paris in 1889. Its members, the Young Turks, wanted the 1876 constitution restored.'}),
        T(["The soldiers are with us. Hardly anyone is willing to die defending the sultan.",
           "Take this. Then see the newspaper editor down the street. He can tell you who did what in this empire."],
          ['tracts_done', '!tracts_won'], True,
          {'set': ['tracts_won'], 'shards': 1, 'note': "The coup of 1908 was nearly bloodless. Sympathy in the military helped it succeed, and very few were ready to die for the sultan for his regime."}),
        T(["The constitution is back and the press is free. The sultan stays, but only as a figurehead and the highest religious authority.",
           "One thing we will not do is give up the empire. I doubt the Arabs will thank us for that."],
          ['reforms_played', '!reforms_won'], True,
          {'set': ['reforms_won'], 'shards': 1, 'note': 'The Young Turk officers brought back the constitution and a free press, and vowed to reform schools, government and the status of women. The sultan stayed as a figurehead.'}),
        T(["Three bundles of tracts, from the printer's house to the barracks."], ['yt_met', '!tracts_done']),
        T(["The newspaper editor is waiting for you, down by the water."], ['tracts_won', '!reforms_played']),
        T(["Before 1908 every plot of ours failed. We quarrelled among ourselves, and the police did the rest."]),
    ]),
    'printer': NPC("Secret Printer", 'c20_printer', [
        T(["For the barracks? Here is a bundle. If anyone asks, it is poetry."], ['yt_met', '!tracts_done', '!carrying'], True, {'mod': 'carry:tracts'}),
        T(["Deliver that one first. My nerves cannot take two at once."], ['yt_met', '!tracts_done', 'carrying']),
        T(["Our hidden presses print tracts against the regime, with the steps we must take to modernize and save the empire.",
           "The police would dearly love to find this house."],
          ['!printer_met'], True, {'set': ['printer_met'], 'note': 'Secret Young Turk printing presses turned out tracts that denounced the regime of Abdul Hamid and set out further steps to modernize and so save the empire.'}),
        T(["Ink on my hands again. It never washes off."]),
    ]),
    'editor': NPC("Newspaper Editor", 'c20_editor', [
        T(["Under Abdul Hamid I could not print freely. Now I can. So let me test you instead of the censor testing me.",
           "Think of the empire as a cracking palace. When trouble strikes, which reform would you prop it with?"],
          ['tracts_won', '!reforms_played'], True, {'mod': 'game:reforms'}),
        T(["It still stands. For now. Tell the officer."], ['reforms_played', '!reforms_won']),
        T(["Come back when the officer has finished with you. I have a deadline."], ['!tracts_won']),
        T(["The Tanzimat reforms ran from 1839 to 1876. Newspapers like mine first appeared in the major towns in those years."]),
    ]),
    'clerk': NPC("Telegraph Clerk", 'c20_clerk', [
        T(["State post and telegraph, a university on Western lines, then railways in the 1860s. All of it came with the Tanzimat reforms.",
           "Even Abdul Hamid kept building. His famous railway links Berlin to Baghdad."],
          ['!clerk_met'], True, {'set': ['clerk_met'], 'note': 'In the Tanzimat reforms (1839-1876) universities were rebuilt on a Western model, state postal and telegraph systems were set up, and railways were built.'}),
        T(["Dot, dot, dash. Sorry, I am listening to two conversations at once."]),
    ]),
    'german': NPC("German Advisor", 'c20_german', [
        T(["Abdul Hamid ruled as a despot. Yet he kept his army learning European arms and methods, more and more from us Germans.",
           "Decades of reform go deep. Even he could not stop them."],
          ['!german_met'], True, {'set': ['german_met'], 'note': 'Abdul Hamid (ruled 1878-1908) cancelled the constitution, limited press freedom and jailed or killed dissidents. Yet he kept Westernizing the army, railways, telegraphs and schools.'}),
        T(["Left, right, left. No, your other left."]),
    ]),
    'teacher': NPC("Schoolteacher", 'c20_teacher', [
        T(["Since the 1860s thinkers here have debated schooling for women and ending seclusion, veils and many wives.",
           "Debated. So far women have won almost nothing from all these reforms. Perhaps that changes now."],
          ['!teacher_met'], True, {'set': ['teacher_met'], 'note': 'Women\'s education and ending seclusion, veils and many wives were debated from the 1860s. But women won few improvements until after the sultan lost power in 1908.'}),
        T(["The officers have promised reforms in education and in the status of women. I am keeping a list of promises."]),
    ]),
    'arab': NPC("Leader from Damascus", 'c20_arab', [
        T(["We Arabs of Beirut and Damascus cheered this coup. We hoped it would end our long rule by the Turks.",
           "I am starting to think the Young Turks mean to control us more tightly than any sultan did."],
          ['!arab_met'], True, {'set': ['arab_met'], 'note': 'Arab leaders in Beirut and Damascus first backed the 1908 coup. Then they found the Young Turks meant to keep ruling them and to enforce state control more than the sultans had.'}),
        T(["Most Arabs resented Turkish rule. Still, the Ottomans were fellow Muslims, defenders of the faith. It was never simple."]),
    ]),
    'weaver': NPC("Weaver", 'c20_weaver', [
        T(["In 1838 a treaty with the British took away the import taxes that protected us. Western cloth flooded in.",
           "The reforms were kind to some. Not to artisans."],
          ['!weaver_met'], True, {'set': ['weaver_met'], 'note': 'An 1838 treaty with the British dropped the import taxes and trade walls that had shielded Ottoman producers. Artisans were gravely weakened.'}),
        T(["The legal reforms did help the minority religious groups. Their part in the economy keeps growing."]),
    ]),
    'envoy': NPC("British Envoy", 'c20_envoy', [
        T(["Britain keeps propping up the Ottomans. We cannot have Russia holding Istanbul and sailing into the Mediterranean.",
           "Each power fears the others would gain more if the empire broke apart. That fear has kept it alive."],
          ['!envoy_met'], True, {'set': ['envoy_met'], 'note': "The European powers each feared the others would gain from a breakup of the empire. Britain propped up the Ottomans again and again to keep Russia from controlling Istanbul."}),
        T(["Do you know why things happened as they did here? Tell me, and I will part with this curious stone."], ['envoy_met', '!envoy_quiz'], True,
          quiz=Q('cause', ["Quite right. Here, it was in my diplomatic bag."], {'set': ['envoy_quiz'], 'shards': 1}, "I am afraid not. Do try again.")),
        T(["Almost two centuries of lost battles and lost land, and the empire is still here. Remarkable, really."]),
    ]),
}

# ==========================================================================
# 3. Cairo, 1882: debt, the canal and the revolt of Ahmad Arabi
# ==========================================================================

def cairo():
    m = Map(44, 30, ':')
    border(m, 'Q', 30)
    m.rect(0, 29, 44, 1, 'Q')
    m.put(0, 13, 'x'); m.put(0, 14, 'x'); m.put(43, 13, 'p'); m.put(43, 14, 'p')
    m.rect(1, 12, 42, 4, ',')
    # the Nile, with a plank bridge on the road
    m.rect(35, 1, 5, 28, '~')
    m.rect(35, 13, 5, 2, 'v')
    # the pyramids, far off to the west
    m.deco('c20_pyramids', 9, 5, half=6, up=2)
    # al-Azhar and its court
    m.rect(19, 7, 11, 4, '_')
    m.deco('c20_azhar', 24, 6, half=5, up=3)
    m.put(29, 9, 'F')
    # the camp of Arabi's regiments
    m.put(31, 4, 't'); m.put(33, 7, 't'); m.put(32, 9, 'Z')
    # the khedive's palace
    m.rect(4, 22, 11, 2, 'm')
    m.deco('c20_kpalace', 9, 21, half=4, up=3)
    for x, y in ((3, 18), (15, 18), (2, 25), (16, 26), (17, 8), (41, 6), (41, 22), (33, 26)): m.put(x, y, 'Q')
    # cotton fields and bales
    for y in (19, 21, 23, 25):
        for x in (20, 24, 28, 32):
            if (x, y) != (32, 21): m.deco('c20_cottonrow', x, y, solid=False)
    m.deco('c20_cotton', 26, 17, half=1)
    # a boat on the Nile
    m.deco('c20_nileboat', 37, 22, half=2, up=2)
    homes(m, 1, (15, 7))
    homes(m, 2, (4, 10), (15, 10))
    terrace(m, 11, (7, 4), (22, 5), (31, 3), w=34)
    m.who('abduh', 24, 8); m.who('revivalist', 20, 9); m.who('veteran', 9, 7); m.who('farmer', 22, 17)
    m.who('treasurer', 9, 23); m.who('arabi', 31, 10); m.who('banker', 14, 16); m.who('pilot', 33, 16)
    m.who('consul', 41, 17)
    m.put(41, 5, '*'); m.put(2, 27, '*')
    return m


CAIRO_PEOPLE = {
    'abduh': NPC("Muhammad Abduh", 'c20_abduh', [
        T(["Welcome to al-Azhar, Cairo's ancient Muslim university. Thinkers from all over the Islamic world meet here.",
           "My teacher al-Afghani and I say Muslims must borrow science and technology from the West, and learn to invent again.",
           "But first see why Egypt is in trouble. The khedive's treasurer needs cotton hauled to the Nile boat. Ask the farmer for a bale."],
          ['!abduh_met'], True, {'set': ['abduh_met'], 'note': 'In the mid-1800s al-Azhar university in Cairo became a meeting place for Muslim thinkers. Al-Afghani and Muhammad Abduh, his follower, urged borrowing Western science and technology.'}),
        T(["Three bales of cotton, from the farmer in the fields to the boat on the Nile. Then talk to the treasurer."], ['abduh_met', '!cotton_done']),
        T(["Islamic civilization once taught Europe much in science and mathematics. It is fitting that we learn from them now.",
           "And the Qur'an need not be read word for word as the source of every truth. Reason has a long history in Islam."]),
    ]),
    'revivalist': NPC("Revivalist Scholar", 'c20_revivalist', [
        T(["I say the answer is not in the West. We must return to the faith as it was lived in the golden age of Muhammad.",
           "And we must wage holy war to push nonbelievers off Muslim soil. Abduh and I agree on one thing only. Muslims must unite."],
          ['!revive_met'], True, {'set': ['revive_met'], 'note': "Some Muslim scholars urged a jihad to force out the Europeans and a return to the religious life of Muhammad's golden age. They and the borrowers could not agree on a way forward."}),
        T(["Borrowers and revivalists, arguing in the same courtyard. We have been at it for years."]),
    ]),
    'veteran': NPC("Soldier of Muhammad Ali", 'c20_veteran', [
        T(["In 1798 Napoleon landed here. Near the pyramids his guns tore apart the Mamluk cavalry, who rode out in old armor with spears.",
           "Then Muhammad Ali took power. He drafted peasants like me, hired French officers and bought Western arms."],
          ['!veteran_met'], True, {'set': ['veteran_met'], 'note': 'In 1798 Napoleon invaded Egypt. At the Battle of the Pyramids, disciplined French firepower crushed the Mamluk cavalry of Murad, who wore medieval armor and carried spears.'}),
        T(["Murad, the Mamluk leader, called Napoleon a donkey boy. He stopped laughing quite soon.",
           "Muhammad Ali's army took Syria from the sultan, and his fleet threatened Istanbul. He died in 1849, a bitter man. Europe had held him back."],
          ['veteran_met', '!veteran_more'], True, {'set': ['veteran_more'], 'note': 'Muhammad Ali built the best army in the Middle East with conscripts, French officers and Western arms. He invaded Syria and threatened Istanbul, but Europe blocked him. He died in 1849.'}),
        T(["I am very old. I have seen Mamluks, Frenchmen, Albanians and now the British. Only the pyramids stay the same."]),
    ]),
    'farmer': NPC("Cotton Farmer", 'c20_farmer', [
        T(["For the treasurer's boat? Take a bale. It is lighter than it looks. Sorry, heavier."], ['abduh_met', '!cotton_done', '!carrying'], True, {'mod': 'carry:bale'}),
        T(["You have a bale already. The boat is on the river, east of here."], ['abduh_met', '!cotton_done', 'carrying']),
        T(["Cotton, cotton, cotton. The rulers want it for the markets of Europe, so we grow less grain.",
           "The landlords grow fat and we go hungry."],
          ['!farmer_met'], True, {'set': ['farmer_met'], 'note': "Under Muhammad Ali's successors cotton spread at the expense of food crops. Landlords grew rich, most peasants went hungry, and Egypt came to depend on a single export."}),
        T(["If the price of cotton drops in Europe, all of Egypt feels it."]),
    ]),
    'treasurer': NPC("Khedive's Treasurer", 'c20_treasurer', [
        T(["Three bales on the boat for Europe. It will not even cover this month's interest.",
           "We owe the financiers of Europe a fortune. Here, take this for your trouble. It is the only thing I have that is not owed to someone."],
          ['cotton_done', '!cotton_won'], True,
          {'set': ['cotton_won'], 'shards': 1, 'note': "The khedives could not balance their books and fell deep into debt to European financiers, who wanted Egypt's cheap cotton and a share in the Suez Canal."}),
        T(["You think ruling Egypt is easy? Sit in the chair, from Muhammad Ali's day to ours.",
           "Keep the treasury, the army and our freedom alive, if you can."],
          ['cotton_won', '!khedive_played'], True, {'mod': 'game:khedive'}),
        T(["Not bad. Go and tell the officer Ahmad Arabi, in the camp by the river. He has opinions about all of this."], ['khedive_played', '!khedive_won']),
        T(["Three bales of cotton, from the farmer to the Nile boat. Then we can talk."], ['abduh_met', '!cotton_done']),
        T(["Muhammad Ali's heirs have been called khedives since 1867. I only count what they spend."]),
    ]),
    'arabi': NPC("Ahmad Arabi", 'c20_arabi', [
        T(["So you have seen it. Debt, a canal in the hands of foreign bankers, and Turks holding the high ranks in our army.",
           "The khedive tried to save money by dismissing Egyptian officers and regiments. So this summer we rose. Take this, and remember us."],
          ['khedive_played', '!khedive_won'], True,
          {'set': ['khedive_won'], 'shards': 1, 'note': 'In 1882 the khedive tried to cut costs by breaking up Egyptian army units. Ahmad Arabi led a revolt. The khedive turned to the British, who crushed it and then dominated Egypt.'}),
        T(["I am Ahmad Arabi, a small farmer's son from lower Egypt. I studied under Muhammad Abduh, then rose in the khedive's army.",
           "The officer corps is run by Turks tied to the khedive. We Egyptians have had enough."],
          ['!arabi_met'], True, {'set': ['arabi_met']}),
        T(["South of here lies the Sudan. Egypt has tried to rule it since the 1820s. Cross the river and go and see how that is going."]),
    ]),
    'banker': NPC("French Banker", 'c20_banker', [
        T(["French and British bankers hold a good part of the khedive's shares in the Suez Canal.",
           "If he cannot repay his loans, we ask our governments to step in. Nothing personal."],
          ['!banker_met'], True, {'set': ['banker_met'], 'note': "French and British bankers bought up many of the khedives' canal shares, and urged their governments to step in with force when the khedives could not meet their loan payments."}),
        T(["We lend because we want Egypt's cheap cotton. And a canal. Mostly the canal."]),
    ]),
    'pilot': NPC("Canal Pilot", 'c20_pilot', [
        T(["The Suez Canal was finished in 1869. It joins the Mediterranean to the Red Sea.",
           "Europe's ships to Asia and East Africa pass through it. Everyone wants to control it."],
          ['!pilot_met'], True, {'set': ['pilot_met'], 'note': 'The Suez Canal, completed in 1869, linked the Mediterranean and Red seas. It made Egypt a spot of huge strategic value, a vital link between Europe and its empires.'}),
        T(["Which thing belongs to which land? Answer, and you can have what I fished out of the canal."], ['pilot_met', '!pilot_quiz'], True,
          quiz=Q('region', ["You know your way around. Here it is, still a bit wet."], {'set': ['pilot_quiz'], 'shards': 1}, "Wrong shore. Try me again later.")),
        T(["I steer ships between two seas for a living. Good work, if a little narrow."]),
    ]),
    'consul': NPC("British Consul", 'c20_consul', [
        T(["Our ships have shelled Arabi's coastal batteries, and our troops are going ashore.",
           "Egypt will keep its khedive. But British consuls and advisors will decide things from now on, money and foreign affairs above all."],
          ['!consul_met'], True, {'set': ['consul_met'], 'note': 'Egypt was never formally colonized. But after 1882 British consuls ruled through puppet khedives, and The British ran Egypt\'s money and its dealings abroad.'}),
        T(["There were riots in Alexandria and mutinies in the army. The khedive was frightened, so he asked for us."]),
    ]),
}

# ==========================================================================
# 4. The Sudan, 1898: the Mahdist state
# ==========================================================================

def sudan():
    m = Map(44, 30, 'd')
    border(m, 'K', 25)
    m.put(0, 13, 'x'); m.put(0, 14, 'x'); m.put(43, 13, 'p'); m.put(43, 14, 'p')
    m.rect(1, 12, 42, 3, ':')
    # the Khalifa's house and standards
    m.rect(18, 8, 9, 4, ':')
    m.deco('c20_mudhouse', 22, 7, half=3, up=2)
    m.put(18, 8, '"'); m.put(26, 8, '"')
    # the camp
    for x, y in ((6, 5), (9, 7), (4, 9), (34, 5), (37, 7), (32, 9), (39, 10), (12, 4)): m.put(x, y, 't')
    m.deco('c20_camel', 14, 9, half=1)
    m.deco('c20_camel', 29, 19, half=1)
    # river villages
    m.rect(1, 20, 42, 5, ':')
    m.deco('c20_mudhouse', 9, 19, half=3, up=2)
    m.deco('c20_mudhouse', 35, 18, half=3, up=2)
    for x in (27, 31, 35, 39): m.deco('c20_grainrow', x, 22, solid=False)
    for x, y in ((3, 23), (15, 22), (41, 24), (24, 21), (2, 17), (41, 16)): m.put(x, y, 'Q')
    # the Nile
    m.rect(0, 25, 44, 5, '~')
    m.deco('c20_nileboat', 20, 27, half=2, up=2)
    m.deco('c20_nileboat', 36, 28, half=2, up=2)
    homes(m, 2, (15, 7), (29, 7))
    terrace(m, 17, (15, 3), x=11, w=11)
    m.who('khalifa', 22, 9); m.who('judge', 33, 11); m.who('boat', 17, 24); m.who('nomad', 13, 11)
    m.who('sfarmer', 33, 23); m.who('horseman', 27, 16); m.who('sufi', 8, 16); m.who('prisoner', 9, 21)
    m.put(2, 5, '*'); m.put(41, 21, '*')
    return m


SUDAN_VOICES = ['boat', 'nomad', 'sfarmer']

SUDAN_PEOPLE = {
    'khalifa': NPC("Khalifa Abdallahi", 'c20_khalifa', [
        T(["I am the Khalifa Abdallahi. I was one of the Mahdi's commanders. When he died of typhus at the height of his power, I took his place.",
           "We have built a strong state here. Now a British general named Kitchener is marching on us.",
           "Before you judge us, hear three of my people. The boat builder, the camel herder and the river farmer. Then come back."],
          ['!khalifa_met'], True, {'set': ['khalifa_met'], 'note': 'After the Mahdi died of typhus, the Khalifa Abdallahi, one of his most skillful commanders, led the Mahdists. Under him they built a strong, expansive state in the Sudan.'}),
        T(["You understand us now. Whatever comes at Omdurman, remember what you learned here. Take this with you."],
          ['mahdi_played', '!mahdi_won'], True,
          {'set': ['mahdi_won'], 'shards': 1, 'note': "At Omdurman, in 1898, Kitchener's machine guns and artillery slaughtered thousands of Mahdist cavalry. The Mahdist state fell less than a year later."}),
        T(["You have listened well. Now see the judge among the tents to the east. He will test what you know of our laws and our story."],
          ['voices>=3', '!mahdi_played']),
        T(["Hear three of my people first. The boat builder by the river, the camel herder and the river farmer."], ['khalifa_met', 'voices<3']),
        T(["For nearly ten years our armies have pressed our neighbors on every side, Egypt among them."]),
    ]),
    'boat': voice("Boat Builder", 'c20_boat', 'boat', 'voices',
        ["Muhammad Ahmad was a boat builder's son, like me. The head of a Sufi brotherhood taught him.",
         "His family claimed descent from the Prophet. Then came his visions, and an escape from the Egyptians that looked like a miracle.",
         "So people took him for the Mahdi, the promised deliverer."],
        ["A boat builder's son who shook an empire. I tell my own son to tidy his tools."],
        'Muhammad Ahmad, a boat builder\'s son taught by a Sufi master, came to be accepted as the Mahdi, the promised deliverer. He proclaimed a jihad against the Egyptians and the British.'),
    'nomad': voice("Camel Herder", 'c20_nomad', 'nomad', 'voices',
        ["We herders of the dry plains fought Egypt from the start, back in the 1820s.",
         "Then in the 1870s Egypt tried to stamp out the slave trade. That angered Nile town traders against the herding peoples alike."],
        ["My camel does not care who rules. She dislikes everyone equally."],
        'Egypt tried to conquer the Sudan from the 1820s. Camel and cattle herding nomads led the resistance. Egyptian efforts in the 1870s to end the slave trade angered many in the north.'),
    'sfarmer': voice("River Farmer", 'c20_sfarmer', 'sfarmer', 'voices',
        ["We who farm the thin green strip by the river were the easiest for Egypt to rule. Their officials sat in Khartoum.",
         "They were corrupt, and their taxes crushed us. And they played favorites among the tribes."],
        ["The river gives, and the tax man takes. It was ever so."],
        'Egyptian rule was centered in river towns such as Khartoum. It was notoriously corrupt, taxed the peasants heavily and favored some Sudanic tribes over others.'),
    'judge': NPC("Mahdist Judge", 'c20_judge', [
        T(["The Mahdi promised to purge Islam of superstition and bad practices, and return the faith to its first purity.",
           "Let us see what you know. In each group of four, one thing does not belong. Find it."],
          ['voices>=3', '!mahdi_played'], True, {'mod': 'game:mahdi'}),
        T(["Sharp eyes. Tell the Khalifa."], ['mahdi_played', '!mahdi_won']),
        T(["Hear the people first, as the Khalifa asked. Then I will test you."], ['voices<3']),
        T(["No smoking, no dancing, no strong drink. And theft is punished hard. Those are the rules here."]),
    ]),
    'horseman': NPC("Mahdist Horseman", 'c20_horseman', [
        T(["The Mahdi fought like a guerrilla, and we won great victories over the Egyptians. His blessings and charms gave us courage.",
           "They say the British bring machine guns. We have spears, and garments that turn harm away."],
          ['!horse_met'], True, {'set': ['horse_met'], 'note': "The Mahdi's guerrilla tactics, and his followers' trust in his blessings and magical charms, won stunning victories over the Egyptians. Soon the Mahdists held most of today's Sudan."}),
        T(["When did it all happen? Answer me, and you can have the stone I found under my saddle."], ['horse_met', '!horse_quiz'], True,
          quiz=Q('timeline', ["You know your years. Here, it was making my horse grumpy."], {'set': ['horse_quiz'], 'shards': 1}, "No. Ride around and think, then try again.")),
        T(["My horse is brave. I have not told him about the machine guns."]),
    ]),
    'sufi': NPC("Sufi Student", 'c20_sufi', [
        T(["People here looked for the signs of the Mahdi. A cleft between the teeth, and a mole on the right cheek. Muhammad Ahmad had both.",
           "At one point his successors even dreamed of toppling the Ottoman sultan and invading Europe."],
          ['!sufi_met'], True, {'set': ['sufi_met'], 'note': 'Local people linked a cleft between the teeth and a mole on the right cheek with the promised Mahdi. Muhammad Ahmad had both, and it added to his reputation.'}),
        T(["He broke with his own Sufi master and gathered his own followers. Then the visions began."]),
    ]),
    'prisoner': NPC("Egyptian Prisoner", 'c20_prisoner', [
        T(["Most foreigners here were jailed or thrown out. I was not thrown out.",
           "The Mahdi called us Egyptians heretics, and the British infidels. And the ban on slavery? Lifted."],
          ['!prisoner_met'], True, {'set': ['prisoner_met'], 'note': 'The Mahdists enforced Islamic religious practices strictly, imprisoned or expelled most foreigners and lifted the ban on slavery.'}),
        T(["Khartoum was the center of Egyptian government in the Sudan. I used to have a desk there. I miss the desk."]),
    ]),
}

# ==========================================================================
# 5. Canton, 1839: Lin Zexu and the opium trade
# ==========================================================================

def canton():
    m = Map(44, 30, '.')
    border(m, 'B', 23)
    m.put(0, 13, 'x'); m.put(0, 14, 'x'); m.put(43, 13, 'p'); m.put(43, 14, 'p')
    m.rect(1, 12, 42, 3, ',')
    # the commissioner's hall
    m.rect(18, 8, 9, 4, '_')
    m.deco('c20_yamen', 22, 7, half=5, up=3)
    m.put(17, 9, 'L'); m.put(27, 9, 'L')
    # shops
    m.deco('c20_chouse', 8, 7, half=3, up=2)
    m.deco('c20_chouse', 36, 7, half=3, up=2)
    for x, y in ((3, 4), (14, 4), (30, 4), (41, 9), (3, 17), (14, 18), (24, 17), (41, 4)): m.put(x, y, 'T')
    # the yard where the opium ends up
    m.rect(4, 19, 9, 4, ',')
    m.deco('c20_yard', 8, 20, half=2, up=1)
    # the foreign trading area on the waterfront
    m.rect(28, 21, 15, 2, '_')
    m.deco('c20_factory', 34, 20, half=4, up=3)
    m.deco('c20_chests', 40, 20, half=1)
    m.rect(1, 21, 27, 2, ',')
    m.rect(0, 23, 44, 7, '~'); m.rect(0, 23, 19, 1, 'E'); m.rect(22, 23, 22, 1, 'E')
    m.rect(19, 23, 3, 1, ','); m.rect(19, 24, 3, 3, 'v')
    m.deco('c20_junk', 9, 28, half=3, up=2)
    m.deco('c20_gunboat', 33, 28, half=3, up=2)
    homes(m, 3, (15, 7), (30, 7))
    terrace(m, 11, (6, 3), (20, 5), (35, 3))
    m.who('lin', 22, 9); m.who('guard', 34, 22); m.who('rpilot', 20, 25); m.who('comprador', 27, 16)
    m.who('british', 40, 22); m.who('official', 13, 10); m.who('tea', 8, 9); m.who('candidate', 36, 9)
    m.who('junkcap', 4, 22)
    m.put(2, 5, '*'); m.put(41, 17, '*')
    return m


CANTON_PEOPLE = {
    'lin': NPC("Lin Zexu", 'c20_lin', [
        T(["I am Lin Zexu. The emperor sent me to stamp out the opium trade by every means I have.",
           "I asked the foreign merchants and naval officers to help end it. They refused. So I blockaded their trading area and searched their warehouses.",
           "Carry three chests of opium from their warehouse to my yard in the west. All of it will be destroyed."],
          ['!lin_met'], True, {'set': ['lin_met'], 'note': 'Near 1840 the emperor dispatched Lin Zexu, an official famous for his honesty, to end the opium trade. He blockaded the European trading areas in Canton and seized their opium.'}),
        T(["Good. Every chest will be destroyed.",
           "The merchants are furious. They say I broke their property rights and something they call free trade. Take this for your work."],
          ['chests_done', '!chests_won'], True,
          {'set': ['chests_won'], 'shards': 1, 'note': "The British said Lin's seizures violated the merchants' property rights and free trade, and threatened to send forces. When Lin persisted, war broke out in late 1839."}),
        T(["So that is how the trade runs, and what the British may do about me. I will not stop.",
           "If it goes badly, I expect I will be the one blamed."],
          ['opium_played', '!opium_won'], True,
          {'set': ['opium_won'], 'shards': 1, 'note': "British gunboats routed China's old war junks, and a British force won on land. The emperor had to sue for peace, and he sent Lin away to a distant province in disgrace."}),
        T(["Three chests, from the foreign warehouse by the water to my yard in the west."], ['lin_met', '!chests_done']),
        T(["The river pilot on the pier knows every ship that passes. Go out on the water with him."], ['chests_won', '!opium_played']),
        T(["Edicts against opium go back to the early 1700s. Nobody enforced them. I do."]),
    ]),
    'guard': NPC("Warehouse Guard", 'c20_guard', [
        T(["By order of Commissioner Lin. One chest. Do not open it, do not sniff it."], ['lin_met', '!chests_done', '!carrying'], True, {'mod': 'carry:chest'}),
        T(["Take that one to the yard first."], ['lin_met', '!chests_done', 'carrying']),
        T(["Each chest weighs 133 pounds. I know, because I have moved a great many today."],
          ['!guard_met'], True, {'set': ['guard_met']}),
        T(["When we chased the dealers out of Canton in the 1820s, they only moved to nearby islands and hidden coves."]),
    ]),
    'rpilot': NPC("River Pilot", 'c20_rpilot', [
        T(["I have steered every kind of ship past Canton. Come out on the water.",
           "Stand watch for the commissioner. Seize the boats that carry opium. Tea, silk and porcelain may pass."],
          ['chests_won', '!opium_played'], True, {'mod': 'game:opium'}),
        T(["A sharp watch. Go and tell the commissioner."], ['opium_played', '!opium_won']),
        T(["The commissioner has work for you first. I will be here. The river is not going anywhere."], ['!chests_won']),
        T(["European and other foreign traders have flocked to Canton for a long time. Good for a pilot."]),
    ]),
    'comprador': NPC("Comprador", 'c20_comprador', [
        T(["We compradors handle the import and export trade here on the south coast. Overseas trade made us rich.",
           "We are one of China's main links to the outside world."],
          ['!comp_met'], True, {'set': ['comp_met'], 'note': "Profits from overseas trade created the compradors, wealthy merchants who ran goods in and out along southern China and linked China to the outside world."}),
        T(["Under the late Ming, travel overseas was restricted. The Qing freed our merchants from that."]),
    ]),
    'tea': NPC("Tea Merchant", 'c20_tea', [
        T(["For centuries the British wanted our silk, porcelain and tea. They had little that we wanted, so they paid in silver.",
           "Then they found opium, raised in upland eastern India. Now the silver flows out instead of in."],
          ['!tea_met'], True, {'set': ['tea_met'], 'note': "The British paid silver for Chinese tea, silk and porcelain until they began selling opium from India. Then China's trade balance reversed and silver flowed out of the country."}),
        T(["Do you know the words of these times? Answer, and I will give you what I found in a tea chest."], ['tea_met', '!tea_quiz'], True,
          quiz=Q('vocab', ["Correct. Here. It smells faintly of jasmine now."], {'set': ['tea_quiz'], 'shards': 1}, "No. Have some tea and try again.")),
        T(["Tea, porcelain, silk. Honest goods. I sleep well at night."]),
    ]),
    'british': NPC("British Merchant", 'c20_british', [
        T(["About 4,500 chests a year, early in this century. Nearly 40,000 by now. Business has been splendid.",
           "Or it was, until this Commissioner Lin. Our government will hear of this!"],
          ['!brit_met'], True, {'set': ['brit_met'], 'note': 'In the early 1800s about 4,500 chests of opium a year were sold along southern China. By 1839, just before the war, the Chinese imported nearly 40,000 chests.'}),
        T(["Opium grows in China too. But the Indian kind is far stronger, and that is what the buyers want."]),
    ]),
    'official': NPC("Tired Official", 'c20_official', [
        T(["By last year about one person in a hundred in China was hooked on opium. Officials neglect their work. Laborers leave theirs.",
           "I should be at my desk right now, come to think of it."],
          ['!official_met'], True, {'set': ['official_met'], 'note': "By 1838 about one in a hundred of over 400 million Chinese were hooked on opium. Officials neglected their duties, and laborers and peasants abandoned their work."}),
        T(["Opium dens have spread through the towns and villages at an alarming rate."]),
    ]),
    'candidate': NPC("Exam Candidate", 'c20_candidate', [
        T(["The exams are rotten with cheating. Examiners take bribes. Rich men pay poor scholars to sit the test for their sons.",
           "A man named Hong Xiuquan has failed four times. In 1836, at Whampoa near here, he met missionaries from the United States."],
          ['!cand_met'], True, {'set': ['cand_met'], 'note': 'By the late 1700s the exam system was riddled with cheating and favoritism, and posts could be bought. In 1711 failed students at Yangzhou protested bribes paid by salt merchants.'}),
        T(["One merchant's son won high honors. He spent the exam days hundreds of miles away. I spent them in a cubicle."]),
    ]),
    'junkcap': NPC("War Junk Captain", 'c20_junkcap', [
        T(["My war junk is old. The British have gunboats.",
           "We treat these Europeans like the nomads of old. I fear they are a very different sort of challenge."],
          ['!junk_met'], True, {'set': ['junk_met'], 'note': 'The Qing treated Europeans like the nomads they saw as barbarians. But the Scientific and Industrial Revolutions gave Europe better organization and technology.'}),
        T(["England has 7 million people. China has 400 million. You would think that settles it. It does not."]),
    ]),
}

# ==========================================================================
# 6. Beijing, 1900: the last years of the Qing
# ==========================================================================

def beijing():
    m = Map(44, 30, '_')
    m.rect(0, 0, 44, 1, 'R'); m.rect(0, 29, 44, 1, 'R'); m.rect(0, 0, 1, 30, 'R'); m.rect(43, 0, 1, 30, 'R')
    m.put(0, 13, 'x'); m.put(0, 14, 'x')
    m.rect(1, 12, 42, 3, ',')
    # the gate of the Forbidden City
    m.deco('c20_gate', 22, 6, half=7, up=4)
    m.put(13, 7, 'L'); m.put(31, 7, 'L')
    # a foreign enclave
    m.deco('c20_legation', 37, 7, half=4, up=3)
    # the exam hall
    m.rect(2, 22, 13, 3, 's')
    m.deco('c20_yamen', 8, 21, half=5, up=3)
    for x, y in ((3, 4), (10, 4), (3, 26), (14, 27), (20, 27)): m.put(x, y, 'T')
    # the imperial garden, its lake and the marble boat
    m.rect(23, 17, 19, 11, 'g')
    m.rect(26, 19, 14, 7, 'l')
    m.deco('c20_marbleboat', 33, 23, half=4, up=2)
    for x, y in ((23, 17), (41, 17), (23, 27), (41, 27)): m.put(x, y, 'S')
    m.put(24, 22, 'G')
    homes(m, 3, (6, 8), (16, 26))
    terrace(m, 11, (5, 3), (19, 7), (36, 3))
    m.who('reformer', 22, 9); m.who('qveteran', 6, 10); m.who('boxer', 30, 16); m.who('student', 16, 17)
    m.who('examiner', 8, 23); m.who('cixi', 33, 17); m.who('refugee', 4, 16); m.who('diplomat', 37, 9)
    m.who('governor', 18, 23)
    m.put(2, 5, '*'); m.put(41, 10, '*')
    return m


BEIJING_VOICES = ['qveteran', 'boxer', 'student']

BEIJING_PEOPLE = {
    'reformer': NPC("Reform Official", 'c20_reformer', [
        T(["Quietly, please. In 1898 the dowager empress Cixi crushed our reforms. The emperor, her own nephew, is shut up in the Forbidden City.",
           "My friends were executed or driven from China. Yet China must change or fall.",
           "Hear three voices of this troubled time. An old soldier, a Boxer and a student. Then find me again."],
          ['!reformer_met'], True, {'set': ['reformer_met'], 'note': 'In 1898 the dowager empress Cixi and her allies smashed the boldest push for reform. The emperor was imprisoned in the Forbidden City, and leading reformers were executed or driven out.'}),
        T(["You know the names that made this century. One day soon the Qing will be only a name too.",
           "Your rift is in the imperial garden, beside that foolish marble boat. Take this."],
          ['names_played', '!names_won'], True,
          {'set': ['names_won'], 'shards': 1, 'note': "In late 1911 secret society risings, student protests and army mutinies spread. The Manchus had to abdicate, and in February 1912 Puyi, the boy who was China's last emperor, was deposed."}),
        T(["You have heard them. Now see the old examiner by the exam hall, to the southwest. He still loves a test."],
          ['echoes>=3', '!names_played']),
        T(["Three voices. The old soldier in the west, the Boxer by the garden and the student with no queue."], ['reformer_met', 'echoes<3']),
        T(["The court resists every far-reaching reform. It is the only hope of saving the dynasty, and they will not take it."]),
    ]),
    'qveteran': voice("Old Soldier", 'c20_qveteran', 'qveteran', 'echoes',
        ["I marched with Zeng Guofan against the Taipings. Their prophet, Hong Xiuquan, preached his own kind of Christianity.",
         "They took Nanjing in 1853 and made it their capital. They smashed ancestral tablets and seized the gentry's land.",
         "So the scholar-gentry rallied to the Qing. Zeng raised an army in his own province, just in time."],
        ["The Taipings promised land and a better life. They delivered quarrels. Their leaders plotted against each other."],
        'The Taiping Rebellion of the 1850s and 1860s under Hong Xiuquan, took Nanjing in 1853. Scholar-gentry such as Zeng Guofan raised provincial armies that helped crush it.'),
    'boxer': voice("Boxer", 'c20_boxer', 'boxer', 'echoes',
        ["We will drive every foreigner out of China! Our rising began in 1898.",
         "There are people in the Qing household who back us in secret. Do not tell anyone I said so."],
        ["Out with the foreigners! You are not a foreigner, are you? You dress strangely."],
        'The Boxer Rebellion broke out in 1898, aiming to expel the foreigners. Members of the Qing household secretly backed it. The imperialist powers put it down in 1901 and gained more control.'),
    'student': voice("Student", 'c20_student', 'student', 'echoes',
        ["See? No queue. The Manchus order every Chinese man to wear that braid. The Taipings cut theirs off, and so have we.",
         "We listen to men like Sun Yat-sen. We do not want another dynasty. We want a strong new nation, and help for the peasants and workers."],
        ["Secret societies like the Triads were our training ground. I should not have told you that either."],
        'Young rebels with Western-style schooling, many of them sons of port city merchants, joined secret societies such as the Triads. Sun Yat-sen was one of their clearest voices.'),
    'examiner': NPC("Old Examiner", 'c20_examiner', [
        T(["A test? At last, someone asks. Match each name of this dynasty to what it means.",
           "No cheat sheets. I have seen every trick."],
          ['echoes>=3', '!names_played'], True, {'mod': 'game:names'}),
        T(["Passed, and honestly too. Go and tell the reform official."], ['names_played', '!names_won']),
        T(["Come back when you have heard more of this age. One should study before a test."], ['echoes<3']),
        T(["The Manchus kept the exams when they took China, and had their own sons taught the classics. Now some at court doubt the old learning."]),
    ]),
    'cixi': NPC("Empress Dowager Cixi", 'c20_cixi', [
        T(["I am the Empress Dowager. Reform? The old order has served China well enough.",
           "Money was raised for modern warships. They say I spent it on a great marble boat for this lake. It is a very fine boat."],
          ['!cixi_met'], True, {'set': ['cixi_met'], 'note': 'It was widely reported that Cixi took funds raised to build modern warships and used them to build a huge marble boat in a lake of the imperial gardens.'}),
        T(["It does not sail. That is not the point of it."]),
    ]),
    'refugee': NPC("Flood Refugee", 'c20_refugee', [
        T(["I am from Shandong. Nobody paid to mend the great dikes of the Yellow River. The river broke loose and drowned our farms.",
           "Now the roads are full of beggars and bandits. When bandits come the troops are away, and when troops come the bandits are gone."],
          ['!refugee_met'], True, {'set': ['refugee_met'], 'note': 'Money meant for public works was diverted. By the 1850s the neglected Yellow River dikes had failed near Shandong, flooding farmland and leaving millions of peasants with nothing.'}),
        T(["Bandits everywhere. The old people say that is a sure sign a dynasty is ending."]),
    ]),
    'diplomat': NPC("Foreign Ambassador", 'c20_diplomat', [
        T(["China was forced to accept ambassadors like me at court. It meant admitting that other nations are its equals. That stung.",
           "Britain, France, Germany and Russia hold long leases on ports. British officials oversee China's foreign trade and customs."],
          ['!dip_met'], True, {'set': ['dip_met'], 'note': 'After its defeats China had to open ports, accept European ambassadors at court and let British officials oversee its trade and customs. By the 1890s, 90 ports were open to foreigners.'}),
        T(["Do you know why things fell out this way? Answer, and you may have this. I cannot find it in any treaty."], ['dip_met', '!dip_quiz'], True,
          quiz=Q('cause', ["Precisely. Here you are."], {'set': ['dip_quiz'], 'shards': 1}, "No. Consider it and ask me again.")),
        T(["Our enclaves here are guarded by our own troops and fly our own flags."]),
    ]),
    'governor': NPC("Provincial Governor", 'c20_governor', [
        T(["We provincial leaders began the self-strengthening movement. We modernized our armies and welcomed Western railways and factories.",
           "Even so, in 1894 and 1895 China lost a war with Japan. A shock."],
          ['!gov_met'], True, {'set': ['gov_met'], 'note': 'The self-strengthening movement, led by provincial officials, tried to counter the West with modern armies, railways and factories. China still lost losing to Japan in 1894-1895.'}),
        T(["With the court blocking reform, more and more power slips to us in the provinces."]),
    ]),
}

# ==========================================================================
# Areas
# ==========================================================================

def area(m, people, **a):
    c20 = dict(a.pop('c20', {}))
    m.rect(0, 0, m.w, 4, 'E')   # the evening sky: nobody walks there
    c20['decor'] = m.decor
    c20['people'] = []
    for key, d in people.items():
        if key not in m.at: raise SystemExit(f'{a["name"]}: {key} has no place on the map')
        x, y = m.at[key]
        c20['people'].append(dict(d, id=key, at=[x, y]))
    for key in m.at:
        if key not in people: raise SystemExit(f'{a["name"]}: {key} is placed but not defined')
    a['map'] = m.rows()
    a['c20'] = c20
    return a


AREAS = {
    'istanbul': area(istanbul(), ISTANBUL_PEOPLE,
        name='Istanbul, 1826', sub='Sultan Mahmud II and the Janissaries', birds={'sprite': 'gull', 'n': 3},
        scrolls=[
            "The first printing press in the Ottoman Empire was set up in 1727. It was one of a few modest changes made in the 1700s, before Selim III tried bolder ones.",
            "The Greeks won back their independence by 1830. Serbia gained its freedom in 1867, and near 1880 our empire had lost almost all of the Balkans."],
        exits={
            'p': {'to': 'istanbul08', 'at': 'x', 'if': ['kettles_won'], 'locked': 'The sultan has not finished with you yet.',
                  'travel': "The rift turns the years like pages. Reforms, a constitution, a sultan who tears it up...\n\nIstanbul again. It is 1908."}},
        c20={'stations': [{'at': [35, 22], 'name': 'the hidden barracks', 'id': 'armory'}]}),
    'istanbul08': area(istanbul08(), ISTANBUL08_PEOPLE,
        name='Istanbul, 1908', sub='The Young Turks take power', birds={'sprite': 'gull', 'n': 3},
        scrolls=[
            "The Young Turk officers soon fell to quarrelling. They lost new wars in the Balkans, and lost Libya, the last Ottoman land in North Africa, to Italy.",
            "In August 1914 a great war cut the quarrels short. One of the Young Turks, Mustafa Kemal, called Ataturk, later became the founder of modern Turkey."],
        exits={
            'x': {'to': 'istanbul', 'at': 'p', 'travel': 'Back through the years...\n\nIstanbul, 1826.'},
            'p': {'to': 'cairo', 'at': 'x', 'if': ['reforms_won'], 'locked': 'The Young Turk officer wants a word first.',
                  'travel': "South across the Mediterranean, and back a few years...\n\nCairo, in the summer of 1882."}},
        c20={'stations': [{'at': [35, 23], 'name': 'the barracks', 'id': 'barracks'}]}),
    'cairo': area(cairo(), CAIRO_PEOPLE,
        name='Cairo, 1882', sub='Debt, the canal and a revolt', ambient='dust', birds={'sprite': 'pigeon', 'n': 3},
        scrolls=[
            "The British sank most of Napoleon's fleet off Aboukir in August 1798. Napoleon slipped back to Paris, and the French left Egypt in 1801.",
            "Muhammad Ali tried to build cotton textile factories in Egypt. Resistance from Europe's great powers and cheap imported goods defeated his plans."],
        exits={
            'x': {'to': 'istanbul08', 'at': 'p', 'travel': 'North across the sea...\n\nIstanbul, 1908.'},
            'p': {'to': 'sudan', 'at': 'x', 'if': ['khedive_won'], 'locked': 'Ahmad Arabi should hear what you have learned.',
                  'travel': "South, up the Nile, past the last Egyptian posts...\n\nThe Sudan, 1898."}},
        c20={'stations': [{'at': [34, 22], 'name': 'the Nile boat', 'id': 'boat'}]}),
    'sudan': area(sudan(), SUDAN_PEOPLE,
        name='The Sudan, 1898', sub='The Mahdist state on the upper Nile', ambient='dust', birds={'sprite': 'pigeon', 'n': 2},
        scrolls=[
            "Jihads like the Mahdi's had swept through Africa south of the Sahara since the 1700s. His was the most extreme and violent of these answers to the growing threat of Europe.",
            "The French set out to seize Algeria before 1830. After 1900 Tunisia and Morocco came under French control, and Italy took Libya."],
        exits={
            'x': {'to': 'cairo', 'at': 'p', 'travel': 'North, down the Nile...\n\nCairo, 1882.'},
            'p': {'to': 'canton', 'at': 'x', 'if': ['mahdi_won'], 'locked': 'The Khalifa is waiting to hear from you.',
                  'travel': "East, across all of Asia, and back sixty years...\n\nCanton, on the south coast of China. 1839."}},
        c20={}),
    'canton': area(canton(), CANTON_PEOPLE,
        name='Canton, 1839', sub='Commissioner Lin against the opium trade', ambient='leaves', birds={'sprite': 'gull', 'n': 3},
        scrolls=[
            "The early Qing kept the exams and honored Confucian ways. The Kangxi emperor was a real Confucian scholar, and he paid huge teams of scholars to build giant encyclopedias.",
            "After the first war Hong Kong became a center of British trade, and five other ports were opened. A second war followed in the late 1850s."],
        exits={
            'x': {'to': 'sudan', 'at': 'p', 'travel': 'West across Asia...\n\nThe Sudan, 1898.'},
            'p': {'to': 'beijing', 'at': 'x', 'if': ['opium_won'], 'locked': 'Commissioner Lin has more to say.',
                  'travel': "North to the capital, as the century runs out...\n\nBeijing, 1900."}},
        c20={'stations': [{'at': [8, 22], 'name': "the commissioner's yard", 'id': 'yard'}]}),
    'beijing': area(beijing(), BEIJING_PEOPLE,
        name='Beijing, 1900', sub='The last years of the Qing dynasty', ambient='petals', birds={'sprite': 'pigeon', 'n': 3},
        scrolls=[
            "In 1905 China held its final civil service exams. It marked the end of a pattern of life the Chinese had kept for nearly 2,500 years.",
            "The reformer Liang Qichao wrote that China must study how other nations grew strong, and that it needed a parliament under a constitution, and leaders who answer to it."],
        exits={
            'x': {'to': 'canton', 'at': 'p', 'travel': 'South to the coast...\n\nCanton, 1839.'}},
        c20={}),
}

QUESTS = [
    {'id': 'janissary', 'title': "The Sultan's Secret Army", 'steps': [
        {'text': 'Meet Sultan Mahmud II', 'done': 'mahmud_met'},
        {'text': 'Carry 3 crates to the hidden barracks', 'done': 'arms_done'},
        {'text': 'Tell the sultan', 'done': 'arms_won'},
        {'text': 'Drill the secret army in secret', 'done': 'kettles_played'},
        {'text': 'Report to the sultan', 'done': 'kettles_won'}]},
    {'id': 'youngturks', 'title': 'The Young Turks', 'start': 'kettles_won', 'steps': [
        {'text': 'Go east to 1908, meet the officer', 'done': 'yt_met'},
        {'text': 'Carry 3 bundles to the barracks', 'done': 'tracts_done'},
        {'text': 'Tell the officer', 'done': 'tracts_won'},
        {'text': 'Prop up the cracking palace', 'done': 'reforms_played'},
        {'text': 'Report to the officer', 'done': 'reforms_won'}]},
    {'id': 'egypt', 'title': 'Cotton, Debt and a Canal', 'start': 'reforms_won', 'steps': [
        {'text': 'Go east and meet Muhammad Abduh', 'done': 'abduh_met'},
        {'text': 'Carry 3 bales to the Nile boat', 'done': 'cotton_done'},
        {'text': 'Talk to the treasurer', 'done': 'cotton_won'},
        {'text': 'Try to rule Egypt', 'done': 'khedive_played'},
        {'text': 'Tell Ahmad Arabi', 'done': 'khedive_won'}]},
    {'id': 'mahdi', 'title': 'The Promised Deliverer', 'start': 'khedive_won', 'steps': [
        {'text': 'Go east and meet the Khalifa', 'done': 'khalifa_met'},
        {'text': 'Hear 3 people of the Sudan', 'done': 'voices>=3'},
        {'text': "Pass the judge's test", 'done': 'mahdi_played'},
        {'text': 'Report to the Khalifa', 'done': 'mahdi_won'}]},
    {'id': 'opium', 'title': 'Chests at Canton', 'start': 'mahdi_won', 'steps': [
        {'text': 'Go east and meet Lin Zexu', 'done': 'lin_met'},
        {'text': "Carry 3 chests to Lin's yard", 'done': 'chests_done'},
        {'text': 'Tell Lin Zexu', 'done': 'chests_won'},
        {'text': 'Keep the river watch with the pilot', 'done': 'opium_played'},
        {'text': 'Report to Lin Zexu', 'done': 'opium_won'}]},
    {'id': 'qing', 'title': 'The End of a Dynasty', 'start': 'opium_won', 'steps': [
        {'text': 'Go east, meet the reform official', 'done': 'reformer_met'},
        {'text': 'Hear 3 voices of Beijing', 'done': 'echoes>=3'},
        {'text': "Pass the old examiner's test", 'done': 'names_played'},
        {'text': 'Report to the reform official', 'done': 'names_won'}]},
    {'id': 'rift', 'title': 'Empires in Crisis', 'start': 'mahmud_met', 'steps': [
        {'text': f'Collect {NEED} time shards', 'done': f'shards>={NEED}'},
        {'text': 'Enter the rift by the marble boat', 'done': 'never'}]},
]

# ==========================================================================
# Questions (boss fight and every test in the world)
# ==========================================================================

VOCAB = [
    ('Ayan', 'Wealthy landowners who helped cheat the sultan of his taxes'),
    ('Janissaries', 'Old Ottoman military corps, destroyed by Mahmud II in 1826'),
    ('Selim III', 'Reforming sultan overthrown when the Janissaries rose in 1807'),
    ('Mahmud II', 'Sultan who built a secret army and reformed on Western lines'),
    ('Ulama', 'Religious experts who wanted a return to the Islamic past'),
    ('Tanzimat reforms', 'Ottoman reforms of 1839 to 1876: schools, post, railways, new laws'),
    ('Abdul Hamid', 'Sultan who cancelled the constitution and ruled as a despot'),
    ('Young Turks', 'Society for Union and Progress, which took power in the 1908 coup'),
    ('Mamluks', "Egypt's rulers, whose cavalry Napoleon crushed in 1798"),
    ('Murad', 'Mamluk leader who mocked Napoleon and was badly beaten'),
    ('Muhammad Ali', 'Albanian officer who ruled Egypt and built a Western-style army'),
    ('Khedives', "Muhammad Ali's heirs, the formal rulers of Egypt after 1867"),
    ('Suez Canal', 'Waterway of 1869 joining the Mediterranean and Red seas'),
    ('Al-Azhar', "Cairo's ancient Muslim university, a meeting place of thinkers"),
    ('Jamal al-Din al-Afghani', 'Thinker who urged Muslims to borrow Western science'),
    ('Muhammad Abduh', 'Disciple of al-Afghani who taught reform at al-Azhar'),
    ('Ahmad Arabi', 'Egyptian officer whose 1882 revolt brought in the British'),
    ('Khartoum', 'River town that was the center of Egyptian rule in the Sudan'),
    ('Mahdi', 'The promised deliverer, a title taken by Muhammad Ahmad'),
    ('Muhammad Ahmad', 'Sufi leader in the Sudan who proclaimed a jihad as the Mahdi'),
    ('Khalifa Abdallahi', "The Mahdi's successor, beaten by Kitchener in 1898"),
    ('Kangxi', 'Qing emperor who was a Confucian scholar in his own right'),
    ('Compradors', "Rich merchants who ran south China's trade in and out"),
    ('Opium War', 'War from 1839 that Britain fought to protect its opium trade'),
    ('Lin Zexu', 'Official who blockaded Canton and destroyed the opium'),
    ('Taiping Rebellion', 'Great revolt of the 1850s against the Qing and the Confucian order'),
    ('Hong Xiuquan', 'Failed exam candidate and prophet who led the Taipings'),
    ('Zeng Guofan', 'Scholar-gentry official who raised armies against the Taipings'),
    ('Self-strengthening', 'Movement of provincial leaders in China to counter the West'),
    ('Cixi', 'Dowager empress who crushed the reforms of 1898'),
    ('Boxer Rebellion', 'Rising from 1898 to expel foreigners, ended by foreign armies'),
    ('Sun Yat-sen', 'Voice of the revolutionaries who wanted a Western-style nation'),
    ('Puyi', 'The child who was China\'s final emperor, deposed in 1912'),
]

TIMELINE = [
    ('First Ottoman printing press', 1727),
    ('Napoleon invades Egypt', 1798),
    ('Uprising breaks out in Serbia', 1804),
    ('Janissaries topple Selim III', 1807),
    ('Mahmud II ends the Janissaries', 1826),
    ('The Opium War breaks out', 1839),
    ('Muhammad Ali dies', 1849),
    ('Taipings make Nanjing a capital', 1853),
    ('Suez Canal is completed', 1869),
    ('Ottoman constitution proclaimed', 1876),
    ("British crush Arabi's revolt", 1882),
    ('Young Turks founded in Paris', 1889),
    ('Battle of Omdurman', 1898),
    ('Last civil service exams', 1905),
    ('Young Turk coup', 1908),
    ('Revolution topples the Qing', 1911),
]

REGIONS = [
    ('Janissary corps', 'Ottoman Empire'), ('Tanzimat reforms', 'Ottoman Empire'), ('Young Turks', 'Ottoman Empire'),
    ('Sultan Abdul Hamid', 'Ottoman Empire'), ('Berlin to Baghdad railway', 'Ottoman Empire'),
    ('Mamluks', 'Egypt'), ('Khedives', 'Egypt'), ('Suez Canal', 'Egypt'), ('University of al-Azhar', 'Egypt'), ("Ahmad Arabi's revolt", 'Egypt'),
    ('Khartoum', 'The Sudan'), ('The Mahdi', 'The Sudan'), ('Battle of Omdurman', 'The Sudan'), ('Khalifa Abdallahi', 'The Sudan'),
    ('Compradors', 'China'), ('Taiping Rebellion', 'China'), ('Boxer Rebellion', 'China'), ('Self-strengthening', 'China'), ('Lin Zexu', 'China'),
]

CAUSE = [
    ('Weak sultans let ministers and Janissaries fight for power', 'Ottoman control over its people and its taxes grew weaker'),
    ("Selim III's new army threatened the Janissaries", 'They revolted in 1807 and toppled him'),
    ('Mahmud II secretly built a professional army', 'He was able to crush the Janissary mutiny of 1826'),
    ('An 1838 treaty with Britain removed import taxes', 'Ottoman artisans lost their shield against Western goods'),
    ('Britain feared Russia would control Istanbul', 'The British propped up the Ottoman Empire again and again'),
    ('Abdul Hamid cancelled the constitution of 1876', 'Exiles formed the Young Turks to bring it back'),
    ('French guns crushed the Mamluks at the Pyramids', 'Muslims saw how far they had fallen behind Europe in war'),
    ('Egypt grew cotton in place of food crops', 'It came to depend on one export and its price in Europe'),
    ('The khedives could not repay European bankers', 'Britain and France gained a growing stake in Egypt'),
    ('The khedive dismissed Egyptian officers to save money', 'Ahmad Arabi led a revolt in the summer of 1882'),
    ('Egypt ruled the Sudan with corruption and heavy taxes', 'Many Sudanese rallied to the Mahdi and his jihad'),
    ("Kitchener's army had machine guns and artillery", 'The Mahdist cavalry was slaughtered at Omdurman'),
    ('The British sold more and more opium in China', "China's silver began to flow out of the country"),
    ('Lin Zexu seized and destroyed the opium', 'Britain went to war with China in late 1839'),
    ('The Taipings attacked the scholar-gentry', 'The gentry rallied to the Qing and raised armies'),
    ('Funds for the Yellow River dikes were diverted', 'Floods wiped out farms and left millions with nothing'),
    ('Cixi and her faction crushed the reforms of 1898', 'Real change was blocked in the last years of the Qing'),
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
        {'bg': 'china', 'time': 'dusk', 'title': '1750 - 1900', 'sub': 'Civilizations in crisis',
         'cam': {'from': [150, 104, 1.2], 'to': [300, 100, 1.2], 'dur': 10000},
         'actors': [A('c20_hong', 230, id='hong')],
         'lines': [
             {'text': "Hong Xiuquan, a peasant's son from China's southeast coast, has failed the state exams four times. His family's hopes rode on him."},
             {'text': 'Soon he will believe God has given him a sword. Tens of thousands will follow him against the Qing dynasty.'}]},
        {'bg': 'city', 'time': 'dusk', 'title': 'The Ottoman Empire', 'sub': 'Two centuries of lost land', 'cut': 'wipe',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.1], 'dur': 9000},
         'actors': [A('c20_mahmud', 215, id='mahmud'), A('c20_janissary', 275, id='jan', flip=True)],
         'lines': [
             {'text': 'Far to the east, the Ottoman Empire is in trouble too. Weak sultans, landowners who keep the taxes, and Russia pressing from the north.'},
             {'text': 'Sultan Mahmud II has a plan. It begins with the Janissaries, the old army that toppled the sultan before him.'}]},
        {'bg': 'desert', 'time': 'day', 'weather': 'sand', 'title': 'Egypt', 'sub': 'The Islamic heartlands', 'cut': 'wipe',
         'cam': {'from': [180, 104, 1.2], 'to': [290, 100, 1.2], 'dur': 8000},
         'actors': [A('c20_veteran', 240, id='vet')],
         'lines': [
             {'text': "In Egypt, French guns shatter the Mamluk cavalry beneath the pyramids. Muslim thinkers ask how to answer the power of Europe."}]},
        {'bg': 'walls', 'time': 'dawn', 'title': 'Istanbul', 'sub': '1826', 'cut': 'fade',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 100, 1.1], 'dur': 8000},
         'actors': [A('c20_agent', 240, id='agent')],
         'lines': [
             {'text': 'Old empires, and one hard century. A rift tears open over Istanbul, and the heroes step out by the palace gate.',
              'do': [B(0, 'flash', color=0xc9b8ff)]}]},
    ],
    'outro': [
        {'bg': 'china', 'time': 'dusk', 'title': 'Empires in crisis', 'sub': 'Reform, revolt and retreat',
         'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 9000},
         'actors': [A('c20_reformer', 240, id='ref')],
         'lines': [
             {'text': 'The Ottomans lost most of their lands and held on. Islam was shaken but survived, with many centers to defend and a faith to rally around.'},
             {'text': 'In China the end of Qing rule and the end of the exams shook a way of life more than two thousand years old. Neither land was fully colonized.'}]},
        {'bg': 'china', 'time': 'night', 'weather': 'stars',
         'cam': {'from': [240, 100, 1.1], 'to': [240, 90, 1.25], 'dur': 4000},
         'props': [PR('rift', 240, id='rift', y=82, open=True)],
         'actors': [dict(h, hidden=False) for h in HEROES],
         'beats': [B(900, 'hop', who='hero*'), B(1300, 'rift', prop='rift', close=True), B(2400, 'flash', color=0xc9b8ff)],
         'lines': [{'text': 'The rift closes over the imperial garden. The marble boat stays exactly where it is.'}]}],
}

CHAPTER = {
    'id': 'ch20-civilizations-in-crisis',
    'title': 'Chapter 20: Civilizations in Crisis',
    'boss': {'name': 'The Marble Warship', 'hp': 2500, 'sprite': 'c20_marbleboss',
             'bullets': {'rain': 'c20_ball', 'side': 'c20_chest', 'aimed': 'c20_shot', 'fan': 'c20_chest'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'Civilizations in Crisis', 'start': 'istanbul', 'shardsNeeded': NEED, 'zoom': 1.5, 'music': 'bazaar',
        'gateAt': 'the marble boat in Beijing', 'module': 'chapters/ch20/mod.js',
        'intro': f'Find {NEED} time shards to open the rift. Start with Sultan Mahmud II, just above you. Follow the gold arrow. Press J for your journal.',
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
            if key not in ('sprite', 'to', 'at', 'as', 'if', 'mod', 'id', 'showIf', 'hideIf', 'module', 'start', 'kind', 'done', 'bg', 'time', 'weather', 'cut', 'do', 'side', 'mark', 'prop', 'map', 'who'):
                out.append(o)
        elif isinstance(o, dict):
            for k, v in o.items():
                if k in ('map', 'decor'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


# Flags and counters the chapter's own code (mod.js) sets.
CARRY = {'arms': ('arms', 'arms_done', 'armory', 'istanbul'), 'tracts': ('tracts', 'tracts_done', 'barracks', 'istanbul08'),
         'bale': ('cotton', 'cotton_done', 'boat', 'cairo'), 'chest': ('chests', 'chests_done', 'yard', 'canton')}
GAMES = ['kettles', 'reforms', 'khedive', 'mahdi', 'opium', 'names']
MOD_FLAGS = {'never', 'carrying'} | {g + '_played' for g in GAMES} | {c[0] for c in CARRY.values()} | {c[1] for c in CARRY.values()}
BACKDROPS = {'court', 'estate', 'battle', 'kamakura', 'sea', 'storm', 'city', 'plain', 'garden', 'walls', 'hall', 'camp', 'shelter',
             'steppe', 'china', 'castle', 'harbor', 'ocean', 'seanight', 'savanna', 'desert', 'lake', 'aztec', 'andes', 'rift'}
SHARED_SPRITES = {'hero_knight', 'hero_archer', 'hero_mage', 'hero_healer', 'gull', 'pigeon'}


def read(rel):
    p = os.path.join(ROOT, rel)
    return open(p, encoding='utf-8').read() if os.path.exists(p) else ''


def check():
    errs = []
    flags_set, flags_used = set(MOD_FLAGS), set()
    art, mod, learn = read('src/chapters/ch20/art.js'), read('src/chapters/ch20/mod.js'), read('src/minigames/learn/ch20.js')
    painted = set(re.findall(r"'(c20_[a-z0-9_]+)'", art)) | set(re.findall(r'^\s+(c20_[a-z0-9_]+):', art, re.M))
    sprites_used = set()
    acts = []
    def note_do(do):
        for f in (do or {}).get('set', []): flags_set.add(f)
        for f in (do or {}).get('add', {}): flags_set.add(f)
        if (do or {}).get('mod'): acts.append(do['mod'])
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
        if a.get('birds'): sprites_used.add(a['birds']['sprite'])
        for d in a['c20']['decor']:
            sprites_used.add(d[0])
            if not (0 <= d[1] < w and 0 <= d[2] < len(rows)): errs.append(f'{aid}: decor {d[0]} is off the map')
        ids = [n['id'] for n in a['c20']['people']]
        for n in a['c20']['people']:
            sprites_used.add(n['sprite'])
            x, y = n['at']
            if rows[y][x] in SOLID or rows[y][x] in defs or rows[y][x] in '*G@': errs.append(f'{aid}: {n["name"]} stands in a wall at {x},{y}')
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
        if len(set(ids)) != len(ids): errs.append(f'{aid}: two people share an id')
        for s in a.get('scrolls', []): line_ok(aid + ' scroll', s, 215)
    for q in QUESTS:
        note_if(q.get('start'))
        for st in q['steps']:
            note_if(st['done'])
            if len(st['text']) > 40: errs.append(f'quest step too long: {st["text"]}')
            if mod and ("'" + st['done'] + "'") not in mod and (st['done'] + ':') not in mod: errs.append(f'mod.js has no goal for step "{st["done"]}"')
    for f in sorted(flags_used - flags_set - {'shards'}): errs.append(f'flag "{f}" is tested but never set')
    # every quest step can be finished: its flag is set by a talk, or by the mod
    for q in QUESTS:
        for st in q['steps']:
            f = re.split('>=', st['done'])[0]
            if f not in flags_set and f != 'shards': errs.append(f'quest step "{st["text"]}" can never be done')
    # minigames and carry jobs: each act is one the mod knows, each game exists and has an owner in its area
    for act in acts:
        what, arg = act.split(':')
        if what == 'game':
            if arg not in GAMES: errs.append(f'unknown game {arg}')
            own = arg in ('kettles', 'reforms', 'opium')   # made for this chapter, in ch20/games.js
            if learn and not own and not re.search(r'^  ' + arg + r': \{', learn, re.M): errs.append(f'learn/ch20.js has no game "{arg}"')
        elif what == 'carry':
            if arg not in CARRY: errs.append(f'unknown load {arg}')
            else:
                sprites_used.add('c20_' + arg)
                st_id, st_area = CARRY[arg][2], CARRY[arg][3]
                if not any(s['id'] == st_id for s in AREAS[st_area]['c20'].get('stations', [])): errs.append(f'no station "{st_id}" in {st_area} for {arg}')
        else: errs.append(f'unknown act {act}')
    for g in GAMES:
        if ('game:' + g) not in acts: errs.append(f'game {g} is never started by anyone')
    for c in CARRY:
        if ('carry:' + c) not in acts: errs.append(f'nobody hands out {c}')
    # sprites: every picture used is painted by art.js (or is a shared one)
    for shots in CUTSCENES.values():
        for s in shots:
            if s['bg'] not in BACKDROPS: errs.append(f'unknown backdrop {s["bg"]}')
            for ac in s.get('actors', []): sprites_used.add(ac['sprite'])
    sprites_used.add(CHAPTER['boss']['sprite'])
    sprites_used.update(CHAPTER['boss']['bullets'].values())
    if art:
        for s in sorted(sprites_used - painted - SHARED_SPRITES): errs.append(f'sprite "{s}" is not painted in art.js')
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
        d.get('shards', 0) for a in AREAS.values() for n in a['c20']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < NEED + 1: errs.append(f'only {available} shards for {NEED} needed')
    if sum(r.count('G') for a in AREAS.values() for r in a['map']) != 1: errs.append('there must be exactly one rift gate')
    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c20']['people']} for aid, a in AREAS.items()}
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
                if (ch in '*wG' or ch in a.get('items', {}) or ch in a.get('exits', {})) and (aid, x, y) not in seen:
                    errs.append(f'{aid}: cannot reach "{ch}" at {x},{y}')
        for n in a['c20']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        for st in a['c20'].get('stations', []):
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
    with open(os.path.join(ROOT, 'data', 'chapters', OUT), 'w', encoding='utf-8', newline='\n') as f:
        json.dump(CHAPTER, f, ensure_ascii=False, indent=1)
    people = sum(len(a['c20']['people']) for a in AREAS.values())
    print(f'OK: wrote {OUT} ({len(AREAS)} areas, {people} people, {len(VOCAB)} terms, {len(TIMELINE)} dates, '
          f'{len(CAUSE)} causes, {available} shards for {NEED} needed)')
    # The lead adds this to data/chapters/index.json:
    print(json.dumps({'id': CHAPTER['id'], 'title': 'Chapter 20: Civilizations in Crisis', 'subtitle': 'Ottomans, Egypt, the Mahdi and Qing China',
                      'file': OUT, 'number': 20, 'years': '1750-1900', 'color': '#2f8a7a'}))


if __name__ == '__main__':
    main()
