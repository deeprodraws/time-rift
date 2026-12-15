"""Builds data/chapters/ch24-second-world-war.json.

Every place, person and fact follows Chapter 24 of Stearns, World
Civilizations, in our own words.    python tools/build_ch24_world.py

The "c24" block of each area is read only by src/chapters/ch24: walls (kind,
x, y, w, h), decor, moving things, stations and people. Co-op consoles are
people whose talk runs "coop:<mission>:<role>" (src/chapters/ch24/coop24.js).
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
OUT = 'ch24-second-world-war.json'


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




# ==========================================================================

class Map(Map):
    def __init__(self, w, h, fill='.'):
        super().__init__(w, h, fill)
        self.walls, self.moving, self.stations = [], [], []

    def wall(self, kind, x, y, w=1, h=1):
        self.rect(x, y, w, h, 'X')
        self.walls.append([kind, x, y, w, h])

    def frame(self, kind, gaps=()):
        """Walls all round, leaving the exit cells open."""
        for y in range(self.h):
            for x in range(self.w):
                edge = x in (0, self.w - 1) or y in (0, self.h - 1)
                if edge and (x, y) not in gaps and self.g[y][x] != '~': self.wall(kind, x, y)

    def exit(self, ch, cells):
        for x, y in cells: self.g[y][x] = ch

    def flat(self, sprite, *spots):
        for x, y in spots: self.decor.append([sprite, x, y, {'flat': True}])

    def move(self, kind, x, y, extra=None):
        self.moving.append([kind, x, y] + ([] if extra is None else [extra]))


def side(x, ys): return [(x, y) for y in ys]


def P(key, name, sprite, *talk): return key, NPC(name, sprite, list(talk))


def S(lines, cond, note=None, flag=None, count=None, shard=0, mod=None, set=(), mark=True):
    """A line that matters. flag sets one flag, count adds to a counter."""
    do = {}
    if flag or set: do['set'] = ([flag] if flag else []) + list(set)
    if count: do['add'] = {count: 1}
    if note: do['note'] = note
    if shard: do['shards'] = shard
    if mod: do['mod'] = mod
    return T(lines, cond, mark, do or None)


def quiz(lines, cond, flag, win):
    return T(lines, cond, True, quiz=Q('vocab', [win], {'set': [flag], 'shards': 1}, 'Not quite. Ask me again.'))


def give(kind, line, job, done):
    return (S([line], [job, '!' + done, '!carrying'], mod='carry:' + kind),
            T(['Get those where they belong first.'], ['carrying']))


# ==========================================================================
# 1. Sarajevo, 1914: a river town of bridges and crooked alleys

def coop(mid, role, line, cond):
    """A co-op console: talking starts your half of a two-player job."""
    return S([line], cond, mod=f'coop:{mid}:{role}')


# ==========================================================================
# 1. London, autumn 1940: blackout streets under the Blitz
# ==========================================================================

def london():
    m = Map(42, 28)
    m.rect(1, 10, 40, 6, ':'); m.rect(1, 9, 40, 1, ','); m.rect(1, 16, 40, 1, ',')
    m.rect(1, 17, 40, 10, '.')
    m.frame('brick', gaps=side(41, (12, 13)))
    m.exit('p', side(41, (12, 13)))
    m.deco('c24_terrace', 7, 8, half=5, up=3); m.deco('c24_terrace2', 20, 8, half=5, up=3); m.deco('c24_terrace', 33, 8, half=5, up=3)
    m.deco('c24_ruin', 7, 25, half=4, up=2)
    m.deco('c24_shelter', 33, 25, half=3, up=2)
    m.deco('c24_radarhut', 16, 21, half=2, up=2)
    m.deco('c24_searchlight', 26, 21, half=1, up=1)
    m.deco('c24_pillarbox', 13, 15); m.deco('c24_lamppost', 27, 15); m.deco('c24_lamppost', 4, 15)
    for r in ((19, 25, 5, 1), (37, 19, 3, 1), (1, 19, 3, 1)): m.wall('bags', *r)
    m.flat('c24_rubble', (12, 23), (3, 21), (22, 26), (38, 22))
    m.flat('c24_glass', (10, 12), (30, 14), (19, 18))
    m.move('beam', 10, 4); m.move('beam', 30, 3, 1); m.move('smoke', 7, 22); m.move('plane', 0, 2); m.move('fire', 6, 25); m.move('fire', 10, 25)
    m.move('crowd', 2, 16, ['c24_londoner', 12]); m.move('crowd', 38, 9, ['c24_child', 30])
    m.who('warden', 20, 12); m.who('churchill', 31, 11); m.who('czech', 9, 13); m.who('pole', 23, 18)
    m.who('radar', 13, 21); m.who('light', 28, 21); m.who('ration', 36, 17)
    m.put(13, 2, '*'); m.put(39, 2, '*'); m.put(2, 26, '*')
    m.put(17, 13, '@')
    return m


LONDON = dict([
    P('warden', 'Air Raid Warden', 'c24_warden',
      S(["London, autumn 1940. France has fallen and Britain stands alone. Every night the German bombers come.",
         "How did we get here again? Ask the people on this street. Three of them remember the steps."], ['!c24_ldn_met'],
        'By summer 1940 Germany held northern and central France, with the Vichy puppet regime in the south. Norway and Denmark were occupied and Britain stood alone.', 'c24_ldn_met'),
      S(["Now you know how it came. Tonight you can help. Keep the street dark and get people to the shelter."], ['c24_why>=3', '!blackout_played'], mod='game:blackout'),
      T(["Good work on the street. The radar hut and the searchlight need two sharp people. Find them by the hut."], ['blackout_played', '!c24_raid_done'], True),
      S(["Radar found them, the lights caught them, the fighters did the rest. Britain holds.",
         "Here. This glowing thing fell through the roof of number nine."], ['c24_raid_done', '!c24_ldn_done'],
        'In the Battle of Britain, strong leadership, a coalition cabinet, new air tactics, radar that tracked German aircraft and high morale beat the bombing of London.', 'c24_ldn_done', shard=1),
      T(["Hear three of them first. The Czech lady, the Polish pilot and the Prime Minister."], ['c24_ldn_met', 'c24_why<3']),
      T(["The east is next for Hitler. Go carefully out there."])),
    P('churchill', 'Winston Churchill', 'c24_churchill',
      S(["For years I warned that war was coming. They kept me out of power.",
         "Many feared that paying for weapons would end their plans for welfare at home. So we built too little, too late."], ['c24_ldn_met', '!seen_churchill'],
        'Churchill warned in the 1930s that war was inevitable but was kept from power. Chamberlain and the French socialists feared rearmament would wreck welfare plans.', 'seen_churchill', 'c24_why'),
      T(["This is our darkest hour, and we will not give in."])),
    P('czech', 'Czech Refugee', 'c24_czech',
      S(["In 1938 Britain and France met Hitler at Munich and handed him the Sudetenland. They called it peace.",
         "Within months he took the rest of my country."], ['c24_ldn_met', '!seen_czech'],
        'Hitler rearmed in 1935, moved troops into the Rhineland in 1936 and joined Austria to Germany in 1938. At Munich, Britain and France gave in over the Sudetenland.', 'seen_czech', 'c24_why'),
      T(["Giving in to a bully only teaches him to ask for more. We call it appeasement."])),
    P('pole', 'Polish Pilot', 'c24_pole',
      S(["August 1939. Hitler and Stalin signed a pact not to fight each other. Days later they tore Poland apart.",
         "Tanks, trucks, foot soldiers and planes, all together, all fast. Blitzkrieg."], ['c24_ldn_met', '!seen_pole'],
        'In August 1939 Hitler and Stalin signed a nonaggression pact. Germany invaded Poland with blitzkrieg, tanks, mechanized infantry, fighters and bombers working together.', 'seen_pole', 'c24_why'),
      T(["Britain and France declared war, then sat behind their defensive lines."])),
    P('radar', 'Radar Operator', 'c24_radarop',
      coop('raid', 'radar', "Sit at my screen. You call the bombers, your partner aims the light. On your own? Then you do both jobs.", ['blackout_played', '!c24_raid_done']),
      T(["Radar tracks the German planes as they come. That gives our fighters time."])),
    P('light', 'Searchlight Sergeant', 'c24_lightsgt',
      coop('raid', 'light', "Take the lamp. When the radar calls a sector, swing the beam there and light them up.", ['blackout_played', '!c24_raid_done']),
      T(["Our new air tactics need eyes in the dark."])),
    P('ration', 'Ration Clerk', 'c24_rationclerk',
      quiz(["Total war means ration books, the draft and the censor. Know your words? Test me."], ['c24_ldn_met', '!c24_q1'], 'c24_q1', "Spot on. Have this, it is not on the ration."),
      T(["Total war. The government runs the shops, the factories and the news."])),
])

# ==========================================================================
# 2. The Eastern Front, winter 1942: snow, ruins and a rail yard
# ==========================================================================

def stalingrad():
    m = Map(42, 28)
    m.rect(1, 1, 40, 26, '.'); m.rect(1, 12, 40, 3, ','); m.rect(1, 22, 40, 2, 'r')
    m.frame('rubble', gaps=side(0, (12, 13)) + side(41, (12, 13)))
    m.exit('x', side(0, (12, 13))); m.exit('p', side(41, (12, 13)))
    m.deco('c24_factory', 20, 8, half=6, up=3)
    m.deco('c24_ruinwall', 6, 7, half=3, up=1); m.deco('c24_ruinwall', 34, 7, half=3, up=1)
    m.deco('c24_train', 30, 21, half=5, up=1)
    m.deco('c24_tank', 8, 19, half=2, up=1)
    m.deco('c24_birch', 2, 4); m.deco('c24_birch', 39, 3); m.deco('c24_birch', 39, 17); m.deco('c24_birch', 3, 26)
    for r in ((14, 17, 6, 1), (24, 16, 2, 3), (1, 16, 4, 1), (33, 17, 4, 1)): m.wall('rubble', *r)
    m.flat('c24_snowdrift', (12, 3), (27, 4), (4, 10), (36, 10), (17, 19), (21, 26))
    m.flat('c24_crater', (10, 15), (29, 15), (37, 25))
    m.move('snow', 20, 0); m.move('smoke', 25, 4); m.move('fire', 35, 8); m.move('smoke', 9, 17)
    m.move('crowd', 2, 25, ['c24_soldier', 18])
    m.who('sergeant', 15, 13); m.who('quarter', 4, 18); m.who('engineer', 27, 13); m.who('farmer', 36, 4)
    m.who('tanker', 11, 20); m.who('lookout', 22, 20); m.who('guide', 36, 20); m.who('medic', 9, 9)
    m.put(12, 2, '*'); m.put(30, 2, '*'); m.put(39, 26, '*')
    m.stations = [{'at': [20, 15], 'name': 'the front line', 'id': 'line'}]
    return m


STALINGRAD = dict([
    P('sergeant', 'Soviet Sergeant', 'c24_sovsgt',
      S(["Winter 1942. Hitler broke his pact and drove deep into our land. Many of us at the front are women.",
         "The cold is our ally. Bring three loads of felt boots from the stores to the line."], ['!c24_stl_met'],
        'In 1941 Hitler turned on the Soviet Union. Soviet forces retreated east instead of surrendering, and many Soviet soldiers were women.', 'c24_stl_met'),
      S(["Warm feet, factories safe, and the partisans hold the woods. Here the German army will break.",
         "Take this. I dug it out of the snow."], ['c24_line_done', '!c24_stl_done'],
        'At Stalingrad in the winter of 1942 to 1943 a whole German army was destroyed. It was the turning point in the east, and in 1943 the Soviets went on the offensive.', 'c24_stl_done', shard=1),
      T(["Three loads of boots to the line, here in the middle of the yard."], ['c24_stl_met', '!c24_boots_done']),
      T(["The factory director needs a train driver. Then the partisans need help."], ['c24_boots_done', '!c24_line_done']),
      T(["They planned for summer. Our winter came instead."])),
    P('quarter', 'Quartermaster', 'c24_quarter',
      *give('boots', "Felt boots. The Germans were not ready for this cold. We know this snow.", 'c24_stl_met', 'c24_boots_done'),
      T(["Russian resistance stiffens when winter comes. It was the same for Napoleon."])),
    P('engineer', 'Factory Director', 'c24_engineer',
      S(["Stalin orders our factories moved east, across the Ural Mountains, far from German bombers.",
         "Drive the train. Keep the machines safe."], ['c24_boots_done', '!rail_played'], mod='game:rail'),
      T(["Factories out of reach of the bombers keep the army armed."], ['rail_played']),
      T(["The sergeant needs those boots first."])),
    P('farmer', 'Ukrainian Farmer', 'c24_farmer',
      S(["When they came, some here even hoped the Germans would free us. Then we saw how they treated us.",
         "Their cruelty sent tens, then hundreds of thousands into the woods to fight."], ['c24_stl_met', '!seen_farmer'],
        'Nazi mass killings and harsh treatment of the Slavic peoples roused hundreds of thousands of partisans, irregular fighters who fought behind German lines until the end.', 'seen_farmer'),
      T(["Cruelty made enemies faster than any army could."])),
    P('tanker', 'Tank Driver', 'c24_tanker',
      S(["Next summer comes Kursk. Thousands of tanks on each side. One of the greatest battles in all history."], ['c24_stl_met', '!seen_tanker'],
        'In 1942 the Germans again failed to take Moscow, Leningrad, Stalingrad or the Baku oil fields. At Kursk thousands of tanks fought on each side.', 'seen_tanker'),
      T(["Keep your head down near the rail line."])),
    P('lookout', 'Partisan Lookout', 'c24_partisan',
      coop('line', 'lookout', "Watch the patrol lamps from up here and call the dark gap. Your partner crosses the tracks. Alone? Do both.", ['rail_played', '!c24_line_done']),
      T(["We fight behind their lines, in the woods and the snow."])),
    P('guide', 'Partisan Guide', 'c24_partisan2',
      coop('line', 'cross', "When the lookout calls a gap, run for it. Stay in the dark, or the patrol will see you.", ['rail_played', '!c24_line_done']),
      T(["Their supply trains run here. We make sure some do not arrive."])),
    P('medic', 'Field Medic', 'c24_medic',
      quiz(["Keep your mind sharp in the cold. Answer me this and I will give you my lucky charm."], ['c24_stl_met', '!c24_q2'], 'c24_q2', "Correct. Keep warm, comrade."),
      T(["Leningrad and Moscow held. Barely."])),
])

# ==========================================================================
# 3. The Pacific, 1942 to 1944: a carrier deck, a lagoon and a beach
# ==========================================================================

def pacific():
    m = Map(44, 28, '~')
    m.rect(1, 3, 15, 22, '_')                      # the carrier's deck
    m.rect(16, 12, 6, 3, 'v')                      # the pier
    m.rect(22, 4, 21, 21, '.'); m.rect(22, 4, 21, 3, ','); m.rect(22, 22, 21, 3, ',')
    for y in range(4, 25):
        m.g[y][22] = ','
    m.frame('rail', gaps=side(0, (13, 14)) + side(43, (13, 14)))
    m.exit('x', side(0, (13, 14))); m.exit('p', side(43, (13, 14)))
    m.rect(1, 13, 1, 2, '_')
    m.deco('c24_island', 12, 9, half=2, up=4)
    m.deco('c24_plane', 5, 6, half=2, up=1); m.deco('c24_plane', 6, 20, half=2, up=1)
    m.deco('c24_palm', 25, 6); m.deco('c24_palm', 40, 6); m.deco('c24_palm', 33, 9); m.deco('c24_palm', 41, 20); m.deco('c24_palm', 24, 23)
    m.deco('c24_bunker', 36, 15, half=3, up=1)
    m.deco('c24_landingcraft', 19, 17, half=2, up=1)
    for r in ((27, 17, 5, 1), (29, 12, 2, 2)): m.wall('bags', *r)
    m.flat('c24_shells', (30, 21), (39, 11), (26, 13))
    m.move('plane', 0, 1); m.move('smoke', 37, 12); m.move('waves', 22, 25)
    m.who('admiral', 8, 13); m.who('sailor', 4, 9); m.who('aussie', 12, 18); m.who('pilot', 9, 4)
    m.who('spotter', 25, 18); m.who('cox', 19, 14); m.who('nurse', 34, 22)
    m.put(2, 23, '*'); m.put(41, 5, '*'); m.put(41, 23, '*')
    return m


PACIFIC = dict([
    P('admiral', 'Navy Commander', 'c24_navycmdr',
      S(["The Pacific, 1942. Japan has struck at Pearl Harbor and swept across Asia. Welcome aboard.",
         "Talk to my crew. Then help me find the enemy carriers."], ['!c24_pac_met'],
        'In December 1941 Japan attacked the American base at Pearl Harbor. Japan then took colonies across Southeast Asia and many Pacific islands.', 'c24_pac_met'),
      S(["Scout planes up. Their carriers are out there somewhere in this weather. Find them first."], ['c24_pac>=3', '!carrier_played'], mod='game:carrier'),
      S(["Midway turned the tide, and now the beaches are ours to take. Well done.",
         "Take this. It washed up on the deck."], ['c24_land_done', '!c24_pac_done'],
        'After Midway the Allies took Japanese island strongholds by assault from the sea. Naval power and submarines cut the home islands off from supplies.', 'c24_pac_done', shard=1),
      T(["Hear my crew first. The sailor, the Australian and the pilot."], ['c24_pac_met', 'c24_pac<3']),
      T(["Now the landing. The spotter on the beach and the boat at the pier need two of you."], ['carrier_played', '!c24_land_done'], True),
      T(["Every island is a fortress. It will be a long road."])),
    P('sailor', 'Pearl Harbor Sailor', 'c24_sailor',
      S(["I was at Pearl Harbor. The battleships burned. But all our big carriers were out at sea that day.",
         "Japan meant to sink them. They missed their chance."], ['c24_pac_met', '!seen_sailor'],
        'At Pearl Harbor every major American aircraft carrier was at sea, so Japan missed its chance to cripple the US Navy.', 'seen_sailor', 'c24_pac'),
      T(["Japan wanted the oil and food of Southeast Asia for its war."])),
    P('aussie', 'Australian Sailor', 'c24_aussie',
      S(["In May 1942 we met them in the Coral Sea. American and Japanese forces fought to a standoff.",
         "Nobody won. But the big fight was only weeks away."], ['c24_pac_met', '!seen_aussie'],
        'In May 1942 the Battle of the Coral Sea ended in a standoff. Less than a month later came the decisive American victory at Midway.', 'seen_aussie', 'c24_pac'),
      T(["Once we ruled the air and sea out here, the islands could be taken."])),
    P('pilot', 'Dive Bomber Pilot', 'c24_pilot',
      S(["Midway, June 1942. Yamamoto's powerful carrier force met us off Midway Island.",
         "Yamamoto planned the Pearl Harbor raid. This time we beat him. A decisive victory."], ['c24_pac_met', '!seen_pilot'],
        "At Midway in June 1942 the Allies won a decisive victory over Yamamoto's powerful carrier force.", 'seen_pilot', 'c24_pac'),
      T(["Ready to scout? Talk to the commander."])),
    P('spotter', 'Beach Spotter', 'c24_spotter',
      coop('land', 'spot', "I can see the reef from here. You call the gap, your partner steers the boat. No partner? Do both.", ['carrier_played', '!c24_land_done']),
      T(["The islands form two rings of fortresses. We take them one by one."])),
    P('cox', 'Landing Craft Pilot', 'c24_cox',
      coop('land', 'steer', "Climb in. The spotter calls the gap in the reef, you steer us through. The current pulls hard.", ['carrier_played', '!c24_land_done']),
      T(["Amphibious assault. Fancy words for a very wet morning."])),
    P('nurse', 'Navy Nurse', 'c24_navynurse',
      quiz(["Quiet day in the sick bay. Fancy a quiz? Get it right and the glowing stone is yours."], ['c24_pac_met', '!c24_q3'], 'c24_q3', "Well done. Here you go."),
      T(["From June 1944 our bombers reached Japan itself. Wooden houses burn fast."])),
])

# ==========================================================================
# 4. Yalta, February 1945: a white palace above the Black Sea
# ==========================================================================

def yalta():
    m = Map(42, 28)
    m.rect(1, 1, 40, 26, ':'); m.rect(1, 11, 40, 4, '_'); m.rect(18, 15, 6, 12, ',')
    m.rect(1, 25, 40, 2, 's')
    m.frame('balustrade', gaps=side(0, (12, 13)) + side(41, (12, 13)))
    m.exit('x', side(0, (12, 13))); m.exit('p', side(41, (12, 13)))
    m.deco('c24_palace', 21, 9, half=8, up=4)
    m.deco('c24_table', 21, 19, half=3, up=1)
    m.deco('c24_memorial', 6, 22, half=1, up=1)
    m.deco('c24_cypress', 3, 4); m.deco('c24_cypress', 38, 4); m.deco('c24_cypress', 11, 18); m.deco('c24_cypress', 31, 18)
    m.deco('c24_cypress', 38, 22)
    for r in ((10, 16, 1, 1), (32, 16, 1, 1)): m.wall('hedge', *r)
    m.flat('c24_snowpatch', (6, 3), (35, 8), (27, 22))
    m.flat('c24_candles', (7, 24), (5, 24))
    m.move('flag', 15, 6); m.move('flag', 27, 6); m.move('gull', 20, 26)
    m.move('crowd', 25, 15, ['c24_guard', 37])
    m.who('aide', 21, 13); m.who('fdr', 17, 18); m.who('pm', 25, 18); m.who('stalin', 21, 21)
    m.who('clerk', 35, 12); m.who('witness', 8, 22); m.who('delegate', 30, 24)
    m.put(2, 2, '*'); m.put(39, 2, '*'); m.put(39, 26, '*')
    m.stations = [{'at': [21, 17], 'name': 'the conference table', 'id': 'table'}]
    return m


YALTA = dict([
    P('aide', 'Conference Aide', 'c24_aide',
      S(["Yalta, in the Crimea, early 1945. Germany is beaten from east and west. The Big Three meet to plan the peace.",
         "Hear each of them, then help me with the agreements."], ['!c24_yal_met'],
        'In 1945 Germany was invaded from the west and the east. The leaders of Britain, the United States and the Soviet Union met at Yalta in the Crimea early that year.', 'c24_yal_met'),
      S(["You have heard all three. Now match each meeting and leader to what they agreed."], ['c24_big>=3', '!zones_played'], mod='game:zones'),
      S(["Bring the clerk's three map cases to the table, please. The zones must be drawn."], ['zones_played', '!c24_maps_job'], flag='c24_maps_job'),
      S(["Maps on the table, and the world has heard what was done in the camps. Never again, we say.",
         "This glowing stone was under the table. It is yours."], ['c24_maps_done', 'c24_witness', '!c24_yal_done'],
        'At Yalta, Germany was split into four zones of occupation, with France given one. The Allies argued over the future of Eastern Europe.', 'c24_yal_done', shard=1),
      T(["The Big Three are at the table. Hear all three."], ['c24_yal_met', 'c24_big<3']),
      T(["Three map cases from the clerk to the table."], ['c24_maps_job', '!c24_maps_done']),
      T(["Before we finish, go and listen to the witness by the candles."], ['c24_maps_done', '!c24_witness']),
      T(["The war ends, but the arguing has only started."])),
    P('fdr', 'Franklin Roosevelt', 'c24_fdr',
      S(["I want the Soviets to help us finish Japan. In return they get gains in Manchuria and islands north of Japan.",
         "And we confirm a new world body, the United Nations."], ['c24_yal_met', '!seen_fdr'],
        'At Yalta, Roosevelt promised the Soviets gains in Manchuria and the northern Japanese islands for help against Japan. The United Nations was confirmed.', 'seen_fdr', 'c24_big'),
      T(["In 1941 we wrote that all people have the right to choose their own government. The Atlantic Charter."])),
    P('pm', 'Winston Churchill', 'c24_churchill',
      S(["I want a free Poland and a free Eastern Europe. Our Russian friend has other plans.",
         "His armies already stand there."], ['c24_yal_met', '!seen_pm'],
        'Britain and the United States clashed with the Soviet Union over Eastern Europe. At Potsdam in July 1945, the Soviets kept much of eastern Poland.', 'seen_pm', 'c24_big'),
      T(["At Tehran in 1943 we agreed on the landings in France. They came in June 1944."])),
    P('stalin', 'Joseph Stalin', 'c24_stalin',
      S(["My country lost the most. We will have safe borders to the west.",
         "Poland will move west. It gets part of eastern Germany instead."], ['c24_yal_met', '!seen_stalin'],
        'At Potsdam, near Berlin, in July 1945, Poland lost lands in the east to the Soviet Union and gained part of eastern Germany.', 'seen_stalin', 'c24_big'),
      T(["Stalingrad. You remember Stalingrad."])),
    P('clerk', 'Map Clerk', 'c24_mapclerk',
      *give('maps', "Three cases of maps for the table. Four zones, one for each of the winners, France included.", 'c24_maps_job', 'c24_maps_done'),
      T(["Lines on maps. People will live with them for a long time."])),
    P('witness', 'Witness', 'c24_witness',
      S(["Listen. Since 1942 the Nazis made the killing of whole peoples their official plan.",
         "At least six million Jews were murdered, and millions of others. Remember them."], ['c24_maps_done', '!c24_witness'],
        'At the Wannsee Conference in 1942 the Nazis made genocide official policy. As many as 12 million people were murdered, at least 6 million of them Jews.', 'c24_witness'),
      S(["There were people who refused to hand Jews over, in Denmark and in Italy.",
         "But most countries, the Allies too, turned away the refugees who tried to flee."], ['c24_witness', '!seen_witness2'],
        'Danes and Italians resisted handing over Jews. But the Western Allies refused entry to most Jewish refugees.', 'seen_witness2'),
      T(["Light a candle, and remember."])),
    P('delegate', 'UN Delegate', 'c24_delegate',
      quiz(["The new United Nations will sit in New York. The great powers hold a veto. Test yourself before you go."], ['c24_yal_met', '!c24_q4'], 'c24_q4', "Excellent. A small gift for the record."),
      T(["The UN will also run famine relief and help farming, workers and women."])),
])

# ==========================================================================
# 5. Delhi, 1942 to 1947: a red stone city on the road to freedom
# ==========================================================================

def delhi():
    m = Map(42, 28)
    m.rect(1, 1, 40, 26, '.'); m.rect(1, 12, 40, 3, ','); m.rect(16, 1, 9, 11, '_')
    m.frame('sandstone', gaps=side(0, (12, 13)) + side(41, (12, 13)))
    m.exit('x', side(0, (12, 13))); m.exit('p', side(41, (12, 13)))
    m.deco('c24_fort', 20, 7, half=6, up=4)
    m.deco('c24_tent', 30, 21, half=2, up=1); m.deco('c24_tent', 36, 21, half=2, up=1); m.deco('c24_tent', 33, 25, half=2, up=1)
    m.deco('c24_well', 6, 20, half=1)
    m.deco('c24_banyan', 4, 5, half=1); m.deco('c24_banyan', 37, 5, half=1)
    m.deco('c24_stage', 12, 23, half=3, up=1)
    for r in ((10, 8, 4, 2), (27, 8, 4, 2)): m.wall('sandstone', *r)
    m.flat('c24_marigold', (14, 15), (25, 15), (20, 18))
    m.flat('c24_pots', (8, 21), (29, 24))
    m.move('flag', 20, 1); m.move('smoke', 34, 18); m.move('crowd', 2, 16, ['c24_refugee', 24]); m.move('crowd', 39, 10, ['c24_volunteer', 30])
    m.who('volunteer', 20, 13); m.who('gandhi', 12, 19); m.who('jinnah', 30, 13); m.who('officer', 24, 9)
    m.who('well', 7, 22); m.who('student', 37, 15); m.who('refugee', 33, 19)
    m.put(2, 2, '*'); m.put(39, 2, '*'); m.put(2, 26, '*')
    m.stations = [{'at': [33, 22], 'name': 'the refugee camp', 'id': 'camp'}]
    return m


DELHI = dict([
    P('volunteer', 'Congress Volunteer', 'c24_volunteer',
      S(["India in the war years. We fight for Britain overseas, yet Britain will not promise us freedom.",
         "Listen to three people: Gandhi, Jinnah and the British officer by the fort."], ['!c24_del_met'],
        'The Indian National Congress offered to support the war in return for a share of power and a promise of independence. The viceroy and Churchill refused.', 'c24_del_met'),
      S(["Now put the story in order, from the failed talks to freedom."], ['c24_voices>=3', '!quit_played'], mod='game:quit'),
      S(["Freedom came in 1947, and with it the split. Help at the camp. Fetch water from the well."], ['quit_played', '!c24_water_job'], flag='c24_water_job'),
      S(["Thank you. Burma and Ceylon will follow us to freedom, peacefully.",
         "Take this. Some say it fell from the sky the night we became free."], ['c24_water_done', '!c24_del_done'],
        'India and Pakistan became independent in the summer of 1947, and Burma and Ceylon soon followed peacefully. Gandhi was shot by a Hindu fanatic in January 1948.', 'c24_del_done', shard=1),
      T(["Hear all three first."], ['c24_del_met', 'c24_voices<3']),
      T(["Three jars of water from the well to the camp."], ['c24_water_job', '!c24_water_done']),
      T(["Freedom at last. And so much grief."])),
    P('gandhi', 'Gandhi', 'c24_gandhi',
      S(["In 1942 we told the British: Quit India. Leave, and let us rule ourselves.",
         "They answered by locking up thousands of us, Nehru and me among them."], ['c24_del_met', '!seen_gandhi'],
        'In the summer of 1942 Congress began the Quit India movement. The British arrested its leaders, Gandhi and Nehru among them, and kept them in prison for much of the war.', 'seen_gandhi', 'c24_voices'),
      T(["Nonviolence is the strongest force there is."])),
    P('jinnah', 'Muhammad Ali Jinnah', 'c24_jinnah',
      S(["The Muslim League backs Britain in this war. In return, Britain listens to us about Pakistan.",
         "Muslims need a nation of their own, not rule by a Hindu majority."], ['c24_del_met', '!seen_jinnah'],
        'Jinnah and the Muslim League supported the British war effort in return for promises that Muslims would get their own state, Pakistan.', 'seen_jinnah', 'c24_voices'),
      T(["Two nations. That is my answer."])),
    P('officer', 'British Officer', 'c24_officer',
      S(["In 1942 London sent Sir Stafford Cripps to bargain with the Congress. The talks collapsed.",
         "After the war Britain is worn out. We cannot hold India much longer."], ['c24_del_met', '!seen_officer'],
        'The Cripps mission of early 1942 failed. After the war a weakened Britain was ready to leave India.', 'seen_officer', 'c24_voices'),
      T(["The empire that never sets. It is setting."])),
    P('well', 'Water Carrier', 'c24_watercarrier',
      *give('water', "Three jars. Families walk for days to cross the new border, Hindus one way and Muslims the other.", 'c24_water_job', 'c24_water_done'),
      T(["The well never runs dry. I wish the same for kindness."])),
    P('refugee', 'Refugee', 'c24_refugee',
      S(["We left our village with what we could carry. Millions are on the roads.",
         "Neighbours of many years turned on each other."], ['c24_water_job', '!seen_refugee'],
        'Partition into India and Pakistan sent some 10 million refugees across the new borders, and many died in violence between Hindus, Muslims and Sikhs.', 'seen_refugee'),
      T(["Water, and a place to sit. Thank you."])),
    P('student', 'Student', 'c24_student',
      quiz(["I am studying for my exams. Help me revise? Get one right and I will give you this."], ['c24_del_met', '!c24_q5'], 'c24_q5', "Yes! You are better than my teacher."),
      T(["Pakistan will have its own leaders now. So will we."])),
])

# ==========================================================================
# 6. Accra, 1950s: a rally ground, a market and the hall of new nations
# ==========================================================================

def accra():
    m = Map(42, 28)
    m.rect(1, 1, 40, 26, '.'); m.rect(1, 12, 40, 3, ','); m.rect(26, 16, 14, 10, '_')
    m.frame('mud', gaps=side(0, (12, 13)))
    m.exit('x', side(0, (12, 13)))
    m.deco('c24_hall', 33, 9, half=6, up=3)
    m.deco('c24_stage', 12, 7, half=3, up=1)
    m.deco('c24_stall', 6, 20, half=1); m.deco('c24_stall', 12, 22, half=1); m.deco('c24_stall', 18, 20, half=1)
    m.deco('c24_palm', 2, 3); m.deco('c24_palm', 24, 3); m.deco('c24_palm', 2, 26); m.deco('c24_palm', 24, 26)
    for r in ((26, 15, 6, 1), (34, 15, 6, 1)): m.wall('mud', *r)
    m.flat('c24_cloth', (8, 16), (16, 25), (30, 20))
    m.move('flag', 9, 4); m.move('flag', 15, 4); m.move('crowd', 3, 10, ['c24_rallyfan', 20]); m.move('washing', 20, 18)
    m.who('nkrumah', 12, 9); m.who('vet', 4, 13); m.who('trader', 9, 21); m.who('teacher', 20, 13)
    m.who('kenyan', 28, 18); m.who('algerian', 37, 18); m.who('congolese', 28, 23); m.who('senegal', 37, 23)
    m.put(2, 2, '*'); m.put(39, 2, '*'); m.put(2, 25, '*')
    m.put(33, 25, 'G')
    m.stations = [{'at': [16, 9], 'name': 'the rally stage', 'id': 'stage'}]
    return m


ACCRA = dict([
    P('nkrumah', 'Kwame Nkrumah', 'c24_nkrumah',
      S(["The Gold Coast. I studied in mission schools and in America. Now I lead the Convention People's Party.",
         "Rallies and boycotts, not guns. Bring three bundles of party flags to the stage from the market."], ['!c24_acc_met'],
        "Kwame Nkrumah, educated in mission schools and the United States, built the Convention People's Party in the Gold Coast with mass rallies and boycotts.", 'c24_acc_met'),
      S(["The British jailed me, and still the people voted for us. In 1957 the Gold Coast becomes Ghana.",
         "Take this for the road. Africa is waking up."], ['roads_played', '!c24_acc_done'],
        'Nkrumah was jailed by the British, but his party kept winning support. In 1957 the Gold Coast became independent as Ghana, with Nkrumah as prime minister.', 'c24_acc_done', shard=1),
      T(["Three bundles of flags from the market to the stage."], ['c24_acc_met', '!c24_flags_done']),
      T(["Now go to the hall. Other lands took other roads to freedom."], ['c24_flags_done', '!roads_played']),
      T(["Freedom is not the end of the work. It is the start."])),
    P('trader', 'Market Trader', 'c24_trader',
      *give('flags', "Flags for the rally! The British marketing boards pay us little for our cocoa. We are ready for change.", 'c24_acc_met', 'c24_flags_done'),
      quiz(["Busy day. Quick quiz while you wait? I pay in shiny stones."], ['c24_acc_met', '!c24_q6'], 'c24_q6', "Clever! Here, take it."),
      T(["Marketing boards favor British merchants. Everybody knows it."])),
    P('vet', 'Ex-Serviceman', 'c24_vet',
      S(["I fought for Britain in the war. In 1948 we marched to ask for what we were promised. The police fired on us.",
         "Riots followed. Things could not go back after that."], ['c24_acc_met', '!seen_vet'],
        'In 1948 police fired on a march of African ex-servicemen in the Gold Coast, and riots followed. The war had changed what Africans would accept.', 'seen_vet'),
      T(["We saw that the Europeans could be beaten too."])),
    P('teacher', 'Teacher', 'c24_teacher',
      S(["Hear the four in the hall, then sort the roads. Where settlers held the land, freedom came hard."], ['c24_roads>=3', '!roads_played'], mod='game:roads'),
      T(["Where few settlers lived, freedom mostly came by talks. Where many did, it came by war."], ['roads_played']),
      T(["Visit the hall first. Hear at least three of our guests."])),
    P('kenyan', 'Kenyan Farmer', 'c24_kenyan',
      S(["In Kenya the white settlers blocked every reform. Kenyatta led a peaceful party, but some took to the forests.",
         "The British called them Mau Mau. They called themselves the Land and Freedom Army."], ['c24_acc_met', '!seen_kenyan'],
        'In Kenya, white settlers blocked reform. In the 1950s the Land and Freedom Army, which the British called Mau Mau, rose in revolt. Kenya became free in 1963.', 'seen_kenyan', 'c24_roads'),
      T(["They jailed Kenyatta. Later he led our free country."])),
    P('algerian', 'Algerian Student', 'c24_algerian',
      S(["France said Algeria was part of France itself. Over a million settlers lived there.",
         "From the 1950s the FLN fought a long and bitter war for freedom."], ['c24_acc_met', '!seen_algerian'],
        'France treated Algeria as part of France, home to over a million settlers. The FLN led a long revolt from the mid-1950s until de Gaulle agreed to talks.', 'seen_algerian', 'c24_roads'),
      T(["Some settlers even turned to terror to stop the talks."])),
    P('congolese', 'Congolese Clerk', 'c24_congolese',
      S(["Belgium ran the Congo and then left in a rush in 1960.",
         "In a land of over 13 million people, there were only 16 African college graduates."], ['c24_acc_met', '!seen_congolese'],
        'Belgium pulled out of the Congo in a hurry in 1960. It left only 16 African college graduates in a land of over 13 million people.', 'seen_congolese', 'c24_roads'),
      T(["A new country, with almost nobody trained to run it."])),
    P('senegal', 'Senegalese Poet', 'c24_senghor',
      S(["In French West Africa our leaders talked their way to freedom. Senghor in Senegal, Houphouet-Boigny in Ivory Coast.",
         "By 1960 every colony of French West Africa was free."], ['c24_acc_met', '!seen_senegal'],
        'Where few settlers lived, as in French West Africa, leaders like Senghor and Houphouet-Boigny won independence by talks. All of it was free by 1960.', 'seen_senegal', 'c24_roads'),
      T(["Words can be as strong as armies."])),
])
def area(m, people, **a):
    c24 = {'walls': m.walls, 'decor': m.decor, 'moving': m.moving, 'stations': m.stations, 'people': []}
    if set(m.at) != set(people): raise SystemExit(f'{a["name"]}: people do not match places')
    for key, d in people.items():
        c24['people'].append(dict(d, id=key, at=list(m.at[key])))
    a['map'] = m.rows()
    a['c24'] = c24
    a['clouds'] = False
    return a


def EX(to, at, travel, cond=None, locked=None):
    e = {'to': to, 'at': at, 'travel': travel}
    if cond: e.update({'if': [cond], 'locked': locked})
    return e


AREAS = {
    'london': area(london(), LONDON, name='London, autumn 1940', sub='The Blitz', ambient='smoke',
        scrolls=["In 1931 Japan seized Manchuria from China and set up a puppet state called Manchukuo. Korea had been a Japanese colony since 1910.",
                 "Mussolini's Italy invaded Ethiopia, bombing towns that could not defend themselves and using poison gas.",
                 "In 1940 German bombers flattened much of the Dutch port of Rotterdam. Over 40,000 civilians were killed."],
        exits={'p': EX('stalingrad', 'x', "East, far east, into Russia...\n\nThe Eastern Front, winter 1942.", 'c24_ldn_done', 'The warden still needs you.')}),
    'stalingrad': area(stalingrad(), STALINGRAD, name='The Eastern Front, winter 1942', sub='Snow, ruins and iron', ambient='snow',
        scrolls=["In 1937 Japanese troops took Nanjing, the Chinese capital, and killed huge numbers of soldiers and civilians.",
                 "Hitler wanted the land, grain and oil of the east. He broke his pact with Stalin and invaded the Soviet Union in 1941.",
                 "Germany's ally Italy was invaded by the Allies. Partisans captured and shot Mussolini near the end of the war."],
        exits={'x': EX('london', 'p', 'West, back to Britain...\n\nLondon.'),
               'p': EX('pacific', 'x', "Halfway round the world...\n\nThe Pacific, 1942.", 'c24_stl_done', 'The sergeant is not done with you.')}),
    'pacific': area(pacific(), PACIFIC, name='The Pacific, 1942 to 1944', sub='Carriers and island fortresses', ambient='sea',
        scrolls=["In a few weeks Japan swept into Malaya, Borneo, the Philippines, the Dutch East Indies and Burma, taking colonies from Western powers.",
                 "In March 1945 American bombers struck Tokyo. Over 125,000 people died there, most of them civilians, and much of the city burned.",
                 "In August 1945 atomic bombs destroyed Hiroshima and Nagasaki. Japan surrendered, but kept its emperor."],
        exits={'x': EX('stalingrad', 'p', 'Back to Russia...\n\nThe Eastern Front.'),
               'p': EX('yalta', 'x', "Victory is near. The leaders meet...\n\nYalta, February 1945.", 'c24_pac_done', 'The commander still needs you.')}),
    'yalta': area(yalta(), YALTA, name='Yalta, February 1945', sub='The Big Three plan the peace',
        scrolls=["In June 1944 the Allies landed in Normandy. Eisenhower led the Allied high command.",
                 "In the winter of 1944 to 1945 the Germans struck back in the Battle of the Bulge. It failed.",
                 "The United Nations made a home in New York. The great powers kept control through their veto in the Security Council."],
        exits={'x': EX('pacific', 'p', 'Back to the islands...\n\nThe Pacific.'),
               'p': EX('delhi', 'x', "The war is over. The empires are tired...\n\nDelhi, India.", 'c24_yal_done', 'The aide still needs you.')}),
    'delhi': area(delhi(), DELHI, name='Delhi, 1942 to 1947', sub='The end of the Raj', ambient='dust',
        scrolls=["In Java, Sukarno hid messages for freedom inside old shadow puppet stories, in a language his Japanese masters could not follow.",
                 "Sukarno declared Indonesia independent as the war ended in 1945.",
                 "The Atlantic Charter of 1941 spoke of the right of all peoples to choose their own government. Colonized peoples took it at its word."],
        exits={'x': EX('yalta', 'p', 'Back to Europe...\n\nYalta.'),
               'p': EX('accra', 'x', "West across the ocean to Africa...\n\nAccra, the Gold Coast.", 'c24_del_done', 'The volunteer still needs you.')}),
    'accra': area(accra(), ACCRA, name='Accra, the Gold Coast, 1950s', sub='Winds of change', ambient='dust',
        scrolls=["In South Africa, a white settler government began apartheid laws in 1948.",
                 "In 1961 South Africa's white parliament voted to break fully from Britain.",
                 "Where many settlers lived, freedom came late and hard. Where few lived, it mostly came by talks."],
        exits={'x': EX('delhi', 'p', 'East to India...\n\nDelhi.')}),
}


def quest(qid, title, start, *steps):
    q = {'id': qid, 'title': title, 'steps': [{'text': t, 'done': d} for d, t in steps]}
    if start: q['start'] = start
    return q


QUESTS = [
    quest('ldn', 'The Darkest Hour', None, ('c24_ldn_met', 'Meet the air raid warden'), ('c24_why>=3', 'Hear 3 people on how war came'),
          ('blackout_played', 'Keep the street dark'), ('c24_raid_done', 'Work the radar and searchlight'), ('c24_ldn_done', 'Report to the warden')),
    quest('east', 'The Winter Front', 'c24_ldn_done', ('c24_stl_met', 'Meet the Soviet sergeant'), ('c24_boots_done', 'Carry felt boots to the line'),
          ('rail_played', 'Drive the factory train east'), ('c24_line_done', 'Cross the line with the partisans'), ('c24_stl_done', 'Report to the sergeant')),
    quest('pac', 'Carriers and Islands', 'c24_stl_done', ('c24_pac_met', 'Meet the navy commander'), ('c24_pac>=3', 'Hear 3 of the crew'),
          ('carrier_played', 'Find the enemy carriers'), ('c24_land_done', 'Land on the beach'), ('c24_pac_done', 'Report to the commander')),
    quest('yal', 'The Big Three', 'c24_pac_done', ('c24_yal_met', 'Meet the conference aide'), ('c24_big>=3', 'Hear the Big Three'),
          ('zones_played', 'Match the agreements'), ('c24_maps_job', 'Return to the aide'), ('c24_maps_done', 'Carry 3 map cases to the table'),
          ('c24_witness', 'Listen to the witness'), ('c24_yal_done', 'Report to the aide')),
    quest('del', 'Quit India', 'c24_yal_done', ('c24_del_met', 'Meet the Congress volunteer'), ('c24_voices>=3', 'Hear 3 voices'),
          ('quit_played', 'Put the road to freedom in order'), ('c24_water_job', 'Return to the volunteer'),
          ('c24_water_done', 'Carry water to the camp'), ('c24_del_done', 'Report to the volunteer')),
    quest('acc', 'Winds of Change', 'c24_del_done', ('c24_acc_met', 'Meet Kwame Nkrumah'), ('c24_flags_done', 'Carry flags to the rally stage'),
          ('c24_roads>=3', 'Hear 3 guests in the hall'), ('roads_played', 'Sort the roads to freedom'), ('c24_acc_done', 'Return to Nkrumah')),
    quest('rift', 'The World Remade', 'c24_ldn_met', ('shards>=20', 'Collect 20 time shards'), ('never', 'Enter the rift in Accra')),
]

VOCAB = [
    ('Manchukuo', 'Puppet state Japan set up in Manchuria in 1931'),
    ('Appeasement', 'Giving in to Hitler to avoid war, as at Munich'),
    ('Munich conference', '1938 meeting where Britain and France gave Hitler the Sudetenland'),
    ('Sudetenland', 'Border land of Czechoslovakia handed to Germany in 1938'),
    ('Nonaggression pact', '1939 deal in which Hitler and Stalin agreed not to fight'),
    ('Blitzkrieg', 'Lightning war of tanks, troops and planes moving together'),
    ('Vichy', 'Puppet French government in the south after 1940'),
    ('Winston Churchill', "Britain's leader in its darkest hour"),
    ('Battle of Britain', '1940 German air offensive that Britain beat back'),
    ('Radar', 'Tracking of aircraft that helped win the Battle of Britain'),
    ('Partisans', 'Irregular fighters who fought behind German lines'),
    ('Stalingrad', 'City where a whole German army was destroyed in 1942-43'),
    ('Kursk', 'Huge 1943 battle with thousands of tanks on each side'),
    ('Wannsee Conference', '1942 meeting that made genocide official Nazi policy'),
    ('Holocaust', 'Nazi murder of at least 6 million Jews and millions more'),
    ('Pearl Harbor', 'American base Japan attacked in December 1941'),
    ('Coral Sea', 'Pacific battle that ended in a standoff'),
    ('Midway', 'Decisive American victory over a Japanese carrier force'),
    ('Yamamoto', 'Japanese admiral who planned the Pearl Harbor attack'),
    ('Total war', 'War that drafts, rations and directs a whole society'),
    ('Yalta', '1945 meeting that split Germany into four zones'),
    ('Potsdam', '1945 meeting near Berlin that moved Poland west'),
    ('United Nations', 'World body to settle disputes, based in New York'),
    ('Security Council', 'UN body where great powers can use a veto'),
    ('Atlantic Charter', '1941 statement of the right to choose a government'),
    ('Quit India', 'Mass campaign from 1942 to end British rule in India'),
    ('Muslim League', 'Party led by Jinnah that called for Pakistan'),
    ('Partition', 'Split of British India into India and Pakistan in 1947'),
    ('Sukarno', 'Indonesian leader who declared independence in 1945'),
    ('Kwame Nkrumah', 'Led the Gold Coast to independence as Ghana'),
    ('Land and Freedom Army', 'Kenyan rebels the British called Mau Mau'),
    ('FLN', 'Algerian movement that fought France for independence'),
    ('Apartheid', 'South African system of racial separation from 1948'),
]

TIMELINE = [('Japan seizes Manchuria', 1931), ('Germany rearms', 1935), ('Munich conference', 1938),
    ('Hitler and Stalin sign a pact', 1939), ('France falls to Germany', 1940), ('Pearl Harbor attacked', 1941),
    ('Battle of Midway', 1942), ('Normandy landings', 1944), ('Yalta conference', 1945),
    ('India and Pakistan independent', 1947), ('Apartheid laws begin', 1948), ('Ghana independent', 1957),
    ('Congo independent', 1960), ('Kenya independent', 1963)]

REGIONS = [('Sudetenland', 'Central Europe'), ('Munich', 'Central Europe'), ('Rotterdam', 'Western Europe'), ('Vichy', 'Western Europe'),
    ('Stalingrad', 'Russia'), ('Kursk', 'Russia'), ('Ural Mountains', 'Russia'), ('Midway', 'Pacific'), ('Pearl Harbor', 'Pacific'),
    ('Coral Sea', 'Pacific'), ('Nanjing', 'East Asia'), ('Manchukuo', 'East Asia'), ('Quit India', 'South Asia'), ('Partition', 'South Asia'),
    ('Sukarno', 'Southeast Asia'), ('Nkrumah', 'West Africa'), ('Senghor', 'West Africa'), ('Mau Mau', 'East Africa'), ('FLN', 'North Africa')]

CAUSE = [('The Depression shook Germany', 'Hitler and the Nazis won power'),
    ('Britain and France gave in at Munich', 'Hitler took the rest of Czechoslovakia'),
    ('Hitler and Stalin signed a pact', 'Germany invaded Poland and war began'),
    ('Radar tracked German planes', 'Britain won the Battle of Britain'),
    ('Stalin moved factories past the Urals', 'Soviet industry escaped German bombs'),
    ('The Nazis treated Slavs brutally', 'Hundreds of thousands joined the partisans'),
    ("America's carriers were at sea at Pearl Harbor", 'Japan failed to cripple the US Navy'),
    ('Britain refused India a promise of freedom', 'Congress began the Quit India movement'),
    ('Britain left India in a hurry', 'Partition violence and 10 million refugees'),
    ('Few settlers lived in French West Africa', 'Independence came by talks'),
    ('Over a million settlers lived in Algeria', 'Freedom came only after a long war')]

# every shot is painted in src/cutscenes/ch24.js
CUTSCENES = {
    'intro': [
        {'anim': 'ch24/march', 'title': 'A Second Global Conflict', 'sub': 'The 1930s',
         'lines': [
             {'text': 'The Depression shakes the world. In Germany, Italy and Japan, leaders promise glory through conquest.'},
             {'text': 'Britain and France hope that giving in will keep the peace.'}]},
        {'anim': 'ch24/blitz', 'title': 'The bombers come', 'sub': 'London, 1940', 'cut': 'wipe',
         'lines': [
             {'text': 'Poland falls, then France. Night after night the bombers come for London.'}]},
        {'anim': 'ch24/tear', 'title': 'Into the dark', 'sub': 'The rift opens', 'cut': 'wipe',
         'lines': [
             {'text': 'Searchlights cross the sky. Between them a rift tears open, and the heroes fall into the Blitz.'}]},
    ],
    'outro': [
        {'anim': 'ch24/ruins', 'title': 'The world in ruins', 'sub': '1945',
         'lines': [
             {'text': 'The war is over. Tens of millions are dead, and Europe lies broken between two new giants.'},
             {'text': 'The old empires are too weak to hold on.'}]},
        {'anim': 'ch24/flags',
         'lines': [
             {'text': 'Across Asia and Africa, new flags rise. The rift closes over a world remade.'}]},
    ],
}

CHAPTER = {
    'id': 'ch24-second-world-war',
    'title': 'Chapter 24: A Second Global Conflict and the End of the European World Order',
    'boss': {'name': 'The Axis of Aggression', 'hp': 2500, 'sprite': 'c24_axis',
             'bullets': {'rain': 'c24_b_bomb', 'side': 'c24_b_shell', 'aimed': 'c24_b_shot', 'fan': 'c24_b_flak'}},
    'storyMusic': 'story',
    'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
    'timeline': [{'event': e, 'year': y} for e, y in TIMELINE],
    'regions': [{'term': t, 'region': r} for t, r in REGIONS],
    'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
    'cutscenes': CUTSCENES,
    'world': {
        'name': 'World War II', 'start': 'london', 'shardsNeeded': 20, 'zoom': 1.5, 'music': 'europe',
        'gateAt': 'the south of the hall of new nations in Accra', 'module': 'chapters/ch24/mod.js',
        'intro': 'Find 20 time shards to open the rift. Start with the air raid warden. Follow the gold arrow. Press J for your journal.',
        'quests': QUESTS, 'areas': AREAS},
}

MOD_FLAGS_24 = {'never', 'carrying', 'c24_boots_done', 'c24_maps_done', 'c24_water_done', 'c24_flags_done',
                'c24_boots_n', 'c24_maps_n', 'c24_water_n', 'c24_flags_n',
                'blackout_played', 'rail_played', 'carrier_played', 'zones_played', 'quit_played', 'roads_played',
                'c24_raid_done', 'c24_line_done', 'c24_land_done'}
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
                if k in ('map', 'decor', 'walls', 'moving'): continue
                walk(v, k)
        elif isinstance(o, list):
            for v in o: walk(v, key)
    walk(CHAPTER)
    return out


MOD_FLAGS = MOD_FLAGS_24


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
        for n in a['c24']['people']:
            note_if(n.get('showIf')); note_if(n.get('hideIf'))
            x, y = n['at']
            if rows[y][x] in SOLID or rows[y][x] in defs or rows[y][x] in '*G': errs.append(f'{aid}: {n["name"]} stands in a wall at {x},{y}')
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
        d.get('shards', 0) for a in AREAS.values() for n in a['c24']['people'] for t in n['talk']
        for d in [t.get('do') or {}, ((t.get('quiz') or {}).get('win') or {}).get('do') or {}])
    if available < CHAPTER['world']['shardsNeeded'] + 1: errs.append(f'only {available} shards for {CHAPTER["world"]["shardsNeeded"]} needed')
    # Can you walk to everything? (Locked exits count as open.)
    PEOPLE_AT = {aid: {tuple(n['at']) for n in a['c24']['people']} for aid, a in AREAS.items()}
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
        for n in a['c24']['people']:
            x, y = n['at']
            if not any((aid, x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                errs.append(f'{aid}: cannot reach {n["name"]} at {x},{y}')
        c = a['c24']
        for st in c.get('stations', []):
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
    shards = sum(r.count('*') for a in AREAS.values() for r in a['map'])
    print(f'OK: wrote {OUT} ({len(VOCAB)} terms, {len(TIMELINE)} dates, {len(CAUSE)} causes, {shards} map shards)')


if __name__ == '__main__':
    main()
