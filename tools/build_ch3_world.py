"""Builds data/chapters/ch3-mongol-empire.json, the story world for chapter 3.

    python tools/build_ch3_world.py

Everything a player reads comes from the chapter 3 text (Stearns, "The Mongol
Empire", sections 3.1 to 3.6). The comment by each area names the passage it
is built on. Maps are made with tools/ch3/grid.py, the tile letters are
listed at the top of src/chapters/ch3/art.js.
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'ch3'))
from grid import Grid, apply_changes, reach, find  # noqa: E402
from text import VOCAB, TIMELINE, REGIONS, CAUSE, INTRO  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def T(cond, lines, do=None, mark=False, quiz=None):
    t = {'if': [cond] if isinstance(cond, str) else list(cond), 'lines': lines}
    if mark:
        t['mark'] = True
    if do:
        t['do'] = do
    if quiz:
        t['quiz'] = quiz
    return t


def Q(kind, win_lines, win_do, lose_lines, count=1, lose_do=None):
    q = {'kind': kind, 'count': count, 'win': {'lines': win_lines, 'do': win_do}, 'lose': {'lines': lose_lines}}
    if lose_do:
        q['lose']['do'] = lose_do
    return q


# =====================================================================
# 1. The steppe, 1206  (3.2 Nomads, 3.2.1 Temujin, 3.2.2 war machine)
# =====================================================================
def steppe():
    g = Grid(56, 36)
    # hills along the north and west, a river down the east side with two fords
    g.rect(0, 0, 56, 2, 'M')
    g.blobs('M', 5, (0, 2, 56, 3), size=(1.2, 2.2), seed=3)
    g.rect(0, 0, 2, 36, 'M')
    g.blobs('M', 4, (2, 4, 3, 30), size=(1.0, 2.0), seed=4)
    g.blobs(':', 9, (3, 3, 52, 31), size=(2, 5), seed=5)
    for y in range(2, 36):
        x = 38 + (y // 7) % 2
        g.rect(x, y, 3, 1, '~')
    g.rect(37, 12, 5, 2, ',')            # north ford
    g.rect(37, 27, 5, 2, ',')            # south ford
    # the camp: gers in a loose ring, ox wagons, a corral of sheep
    for x, y in [(8, 6), (14, 5), (21, 6), (27, 7), (6, 12), (28, 12), (9, 18), (25, 17)]:
        g.ger(x, y)
    for x, y in [(4, 9), (31, 9), (12, 22)]:
        g.wide(x, y, 'W')
    g.frame(15, 10, 9, 5, 'F')
    g.set(19, 14, '.')                   # corral gate
    g.path([(4, 15), (36, 15)], ',', only='.:')
    g.path([(19, 15), (19, 33)], ',', only='.:')
    # the kuriltai ground: a great felt carpet south of the camp
    g.rect(13, 24, 13, 6, 'a')
    g.set(12, 24, 'Q'); g.set(26, 24, 'Q')   # banner poles
    # signal fire on the western hill, boulders out east
    g.set(4, 27, 'O')
    g.sprinkle('K', 7, (42, 3, 13, 31), on='.', seed=8)
    g.sprinkle('K', 3, (3, 30, 30, 5), on='.', seed=9)
    # relay posts: the messengers' fresh horses
    g.set(34, 20, 'R'); g.set(47, 30, 'R')
    rows = None

    npcs = {}
    g.set(20, 16, '@')
    g.set(17, 17, 'b'); npcs['b'] = {
        'name': 'Herd boy', 'sprite': 'herdboy', 'talk': [
            T('!horse', [
                'You walked here? On your own two feet? Out here even the babies ride.',
                'Mongol boys and girls can ride as soon as they can walk. Take this pony. She is small and tough, like all of ours.',
                'Press R to get on or off. Hold SHIFT to gallop, but watch her strength. A tired pony is a slow pony.'],
              {'horse': 1, 'set': ['met_boy']}, mark=True),
            T([], ['Ride for days, eat in the saddle, sleep in the saddle. That is how the warriors do it.',
                   'If she gets tired, a relay post has fresh horses. The messengers swap horses there and keep going.'])]}
    g.set(10, 13, 'm'); npcs['m'] = {
        'name': "Temujin's mother", 'sprite': 'hoelun', 'wander': 1, 'talk': [
            T([], ['My son was born in the 1170s into a small clan fighting to survive after the death of Kabul Khan.',
                   'His father was poisoned by agents of a rival group. Most chiefs would not follow a mere boy.',
                   'In 1182 he was taken prisoner and locked in a wooden collar. Then one night he escaped and came back to us.',
                   'Women here are heard in the tribal councils. So hear this: he will not lose again.'])]}
    g.set(30, 14, 'o'); npcs['o'] = {
        'name': 'Old herder', 'sprite': 'herder', 'talk': [
            T([], ['Kabul Khan was Temujin\'s great-grandfather. He led a Mongol alliance that beat an army sent by the Jin kingdom of North China.',
                   'Soon after, he fell ill and died. His successors could not hold the alliance together, and the Mongols fell on hard times.',
                   'Now everyone wants to ride with Temujin. Funny how a winner makes friends.'])]}
    g.set(7, 21, 'h'); npcs['h'] = {
        'name': 'Herder', 'sprite': 'herder', 'talk': [
            T([], ['Our tents are round and made of felt, from the wool of our sheep. Our boots come from sheep hides too.',
                   'When we move, the tents go up on enormous wagons. So heavy, it takes a whole team of oxen to pull one.',
                   'The ponies round up the herds, hunt and make war. The sheep mostly complain.'])]}
    g.set(33, 21, 'z'); npcs['z'] = {
        'name': 'Messenger', 'sprite': 'messenger', 'talk': [
            T([], ['I ride for the messenger force. We bandage our bodies tight so we can stay in the saddle for days.',
                   'At each post I switch to a fresh horse and keep going. Try it. Ride your pony past the red flag.',
                   'Scouts out on the hills send news with flags and signal fires. Nothing moves on the steppe without us knowing.'])]}
    # Temujin, then Chinggis Khan after the kuriltai
    g.set(19, 22, 't'); npcs['t'] = {
        'name': 'Temujin', 'sprite': 'temujin', 'if': ['!kuriltai'], 'talk': [
            T('!tem_ask', [
                'You are the stranger who fell out of the sky? Good. I need someone fast.',
                'I have beaten my rivals. Now the chiefs must meet at a kuriltai, a meeting of all the Mongol chieftains, to choose one supreme ruler.',
                'Three chiefs still sit in their tents and wait to see who is strongest. Ride out and bring them here.',
                'Get a horse from the herd boy by the corral first. Nobody follows a man on foot.'],
              {'set': ['tem_ask']}, mark=True),
            T(['chief1', 'chief2', 'chief3'], ['They came. Now the elder will test whether you are worth following. Speak to him.']),
            T([], ['Bring me the three chiefs. A strong leader gathers allies. A weak one gets left behind.'])]}
    g.set(19, 22, 't')
    g.set(23, 23, 'e'); npcs['e'] = {
        'name': 'Kuriltai elder', 'sprite': 'shaman', 'if': ['!kuriltai'], 'talk': [
            T(['chief1', 'chief2', 'chief3', '!kuriltai'], [
                'All the chiefs are here. Before we raise anyone up, I will test the one who brought them.',
                'Get these wrong and the chiefs will ride home. They follow strength, not good manners.'],
              mark=True, quiz=Q('mixed', [
                  'The chiefs bang their cups. It is decided.',
                  'In 1206, at this kuriltai, Temujin is renamed Chinggis Khan and elected khagan, supreme ruler of the Mongol tribes.'],
                  {'set': ['kuriltai'], 'shards': 1, 'fx': 1,
                   'note': 'In 1206, at a kuriltai (a meeting of all Mongol chieftains), Temujin was renamed Chinggis Khan and elected khagan, supreme ruler of the Mongol tribes.'},
                  ['The chiefs look at each other. One of them shrugs, climbs on his horse and leaves.',
                   'If a leader looks weak, his followers abandon him and feel no remorse. Go and win that chief back.'],
                  count=2, lose_do={'leave': ['chief1', 'chief2', 'chief3']})),
            T([], ['When all three chiefs stand here, come and see me.'])]}
    g.set(19, 22, 't')
    g.set(19, 25, 'y'); npcs['y'] = {
        'name': 'Chinggis Khan', 'sprite': 'chinggis', 'if': ['kuriltai'], 'talk': [
            T('!west', [
                'Khagan. Hm. It suits me.',
                'Now the quarrels between clans end. Loyalty goes to the khagan, and our energy goes into conquest and tribute.',
                'Our army is split into tumens of 10,000 warriors. Heavy cavalry with lances and some metal armor. Light cavalry with the bow.',
                'Next I go after Xi Xia and the Jin empire in North China. But first, a matter in the west.',
                'I sent a caravan to Khwarazm to open trade. Its men were slaughtered. The shah laughed at me. Ride to the river crossing in the east when you are ready.'],
              {'set': ['west']}, mark=True),
            T([], ['Khwarazm is through the east, past the river. Our armies are already there.'])]}
    # the three chiefs (in their camps until they join you)
    g.set(9, 8, '1'); npcs['1'] = {
        'name': 'Chief of the hunters', 'sprite': 'chief', 'if': ['!chief1', '!kuriltai'], 'talk': [
            T(['tem_ask', 'hunt>=3'], ['Three antelope, shot from the saddle. You have courage.', 'Answer me one thing, and I ride with you.'], mark=True,
              quiz=Q('cause', ['Good. My clan follows.'], {'set': ['chief1']}, ['No. Think again, then ask me again.'])),
            T('tem_ask', ['Courage in battle shows first in the hunt. Go to Jebe by the river. Bring down three antelope with your bow, then come back.']),
            T([], ['Who are you? Go away, I am counting my sheep.'])]}
    g.set(29, 9, '2'); npcs['2'] = {
        'name': 'Chief of the river clans', 'sprite': 'chief2', 'if': ['!chief2', '!kuriltai'], 'talk': [
            T('tem_ask', ['Temujin wants my clan? Everyone wants my clan.', 'Show me you know where the world is. Then we talk.'], mark=True,
              quiz=Q('region', ['Fine. My riders are yours.'], {'set': ['chief2']}, ['Ha. You would get lost in your own tent.'])),
            T([], ['Busy. Very busy. Lying down is hard work.'])]}
    g.set(48, 22, '3'); npcs['3'] = {
        'name': 'Chief of the far camps', 'sprite': 'chief3', 'if': ['!chief3', '!kuriltai'], 'talk': [
            T('tem_ask', ['You rode all the way out here? On that pony? Brave or silly.', 'Prove you are not silly.'], mark=True,
              quiz=Q('vocab', ['Brave, then. I come.'], {'set': ['chief3']}, ['Silly, then. Try again.'])),
            T([], ['The raiders out here steal horses. Keep yours close.'])]}
    # chiefs standing at the kuriltai once it is held
    for ch, x, sp in [('4', 15, 'chief'), ('5', 17, 'chief2'), ('6', 22, 'chief3')]:
        g.set(x, 27, ch)
        npcs[ch] = {'name': 'Chief', 'sprite': sp, 'if': ['kuriltai'], 'still': 1,
                    'talk': [T([], ['Chinggis Khan! Chinggis Khan!'])]}
    # Jebe the Arrow by the north ford
    g.set(35, 11, 'j'); npcs['j'] = {
        'name': 'Jebe the Arrow', 'sprite': 'jebe', 'talk': [
            T(['horse', '!bow'], [
                'They call me Jebe, the Arrow. When my troops broke and ran, I stood my ground and shot Temujin\'s horse out from under him.',
                'Instead of killing me, he gave me a high post. He likes brave enemies.',
                'Here, take a short bow. A Mongol warrior can fire a whole quiver without breaking his horse\'s stride.',
                'Ride with R, then press F to shoot the way you are facing. The antelope are across the river.'],
              {'set': ['bow']}, mark=True),
            T('!horse', ['A bow is no use to someone without a horse. See the herd boy.']),
            T(['hunt>=3', '!jebe_test'], ['You hit three on the run! Now one question, like a real officer.'], mark=True,
              quiz=Q('vocab', ['Ha! The khan will want you.'],
                     {'set': ['jebe_test'], 'shards': 1, 'note': 'Jebe, nicknamed the Arrow, won Chinggis Khan\'s favor by standing his ground after his troops were routed and shooting the khan\'s horse out from under him.'},
                     ['Wrong. Even I miss sometimes. Not often.'])),
            T([], ['Shoot from the saddle. Standing still is for sheep.'])]}
    # antelope to hunt, raiders to the east
    for x, y in [(45, 8), (51, 12), (44, 17), (52, 20), (47, 25)]:
        g.set(x, y, 'g')
    for x, y in [(50, 5), (43, 29), (53, 33), (30, 32)]:
        g.set(x, y, 'w')
    # scrolls (time shards with notes)
    g.set(3, 33, '*'); g.set(53, 2, '*')

    exits = {'>': {'to': 'khwarazm', 'at': '<', 'if': ['west'], 'name': 'The east road',
                   'locked': 'The east road leads to war. Speak with Temujin first, and help him become khagan.',
                   'travel': 'Twelve years pass.\n\nKhwarazm, Central Asia. 1220.\nThe Mongol armies have come for the shah.'}}
    for y in range(16, 20):
        g.set(55, y, '>')
        g.set(54, y, '.')
    rows = g.rows()
    return {
        'name': 'The Mongolian steppe, 1206', 'sub': 'Homeland of the Mongol clans', 'look': 'steppe',
        'map': rows, 'npcs': npcs, 'exits': exits, 'ambient': 'dust', 'clouds': True,
        'birds': {'sprite': 'pigeon', 'n': 2},
        'scrolls': [
            'Mongol leaders were elected by the free men of the group. Women had influence in the family and the right to be heard in tribal councils, but men held the leading positions.',
            'Mongol warriors used lances, hatchets and iron maces, but their deadliest weapon was the short bow. They could hit enemy soldiers 350 yards away.'],
        'runner': {'sprite': 'game', 'name': 'Antelope', 'if': ['bow'], 'speed': 104, 'flee': 80, 'catch': 'arrow',
                   'caught': 'Good shot!', 'do': {'add': {'hunt': 1}}},
        'enemy': {'sprite': 'raider', 'name': 'A rival raider', 'chase': 70, 'speed': 40, 'scared': 'Raider scared off!', 'beaten': 'Raider driven off!'},
        'followers': [{'sprite': 'chief', 'if': ['chief1', '!kuriltai'], 'rides': True, 'coat': 'black'},
                      {'sprite': 'chief2', 'if': ['chief2', '!kuriltai'], 'rides': True, 'coat': 'dun'},
                      {'sprite': 'chief3', 'if': ['chief3', '!kuriltai'], 'rides': True, 'coat': 'grey'}],
        'walkers': [{'sprite': 'sheep', 'path': [[17, 11], [22, 12], [18, 13]], 'speed': 8, 'pause': 2400},
                    {'sprite': 'sheep', 'path': [[21, 11], [17, 12]], 'speed': 7, 'pause': 3000},
                    {'sprite': 'goat', 'path': [[16, 12], [21, 13], [20, 11]], 'speed': 9, 'pause': 2000},
                    {'sprite': 'ox', 'path': [[5, 25], [10, 31], [3, 31]], 'speed': 6, 'pause': 3000},
                    {'sprite': 'sheep', 'path': [[26, 30], [32, 33], [27, 33]], 'speed': 8, 'pause': 2600},
                    {'sprite': 'herder', 'path': [[11, 16], [26, 16]], 'speed': 16, 'pause': 1500}],
    }


# =====================================================================
# 2. Khwarazm, 1220  (chapter opening, 3.3 siege weapons, 3.3.1 first assault on the Islamic world)
# =====================================================================
def khwarazm():
    g = Grid(58, 38, ':')
    g.blobs('.', 8, (0, 0, 22, 38), size=(2, 4), on=':', seed=21)
    g.rect(0, 0, 58, 1, 'M')
    g.blobs('M', 3, (0, 1, 20, 2), size=(1, 2), on=':', seed=22)
    # the Mongol camp on the west
    for x, y in [(3, 4), (9, 3), (4, 10), (12, 8), (3, 30), (10, 32)]:
        g.ger(x, y)
    g.wide(15, 12, 'W'); g.wide(6, 24, 'W')
    g.set(16, 4, 'O')
    # Samarkand's wall: a long west wall with a gate, and a tower beside it
    WX = 24
    for y in range(2, 36):
        g.set(WX, y, 'H')
    g.rect(WX, 2, 22, 1, 'H')
    g.rect(WX, 35, 22, 1, 'H')
    g.set(WX, 18, 'J')                    # the gate
    g.set(WX, 16, 'Q'); g.set(WX, 9, 'Q'); g.set(WX, 27, 'Q')
    # inside: brick streets, blocks of houses, a market
    g.rect(WX + 1, 3, 20, 32, '_')
    for bx, by, bw, bh in [(27, 5, 4, 3), (33, 5, 5, 3), (27, 11, 4, 3), (27, 22, 4, 4), (33, 24, 4, 3), (27, 29, 6, 3), (38, 29, 4, 3)]:
        g.rect(bx, by, bw, bh, 'H')
    for x in (34, 36, 38, 40):
        g.set(x, 13, 'N')
    for x in (34, 36, 38):
        g.set(x, 19, 'N')
    # the river and Gurganj on the east bank, the floodgates on the river
    for y in range(0, 38):
        g.rect(46, y, 3, 1, '~')
    g.rect(WX + 21, 3, 1, 32, 'H')       # east wall of the city
    g.set(45, 15, '_'); g.set(45, 16, '_')  # river gate
    g.rect(46, 15, 3, 2, ',')            # bridge (a causeway)
    g.rect(49, 1, 9, 36, ',')            # Gurganj's dry streets
    for bx, by, bw, bh in [(51, 4, 3, 3), (55, 4, 2, 4), (51, 10, 4, 3), (51, 20, 3, 3), (55, 22, 2, 3), (51, 28, 4, 3)]:
        g.rect(bx, by, bw, bh, 'H')
    g.set(47, 8, 'E'); g.set(47, 25, 'E')   # the two floodgates
    g.rect(49, 14, 4, 4, ',')
    rows = g.rows()

    npcs = {}
    g.set(6, 18, '@')
    g.set(11, 17, 'n'); npcs['n'] = {
        'name': 'Tumen commander', 'sprite': 'chief3', 'talk': [
            T('!siege_ask', [
                'You are the rider from the kuriltai? Good timing.',
                'The shah of Khwarazm ignored our demands after the caravan was destroyed. That was a declaration of war.',
                'He was frozen with fear at first, and then he ran. His people are left to fend for themselves behind these walls.',
                'In North China we met big walled cities for the first time. Captured Chinese artisans built siege weapons for us. Three of them are in this camp.',
                'Find all three. They will build what we need.'],
              {'set': ['siege_ask']}, mark=True),
            T(['tower_down', 'gate_open', '!city_talk'], [
                'The gate is down. Towns that surrender are usually spared and pay tribute. Towns that fight are usually sacked.',
                'Go in. Find the scholars who would not stir up resistance. The khan wants useful people kept alive.'], {'set': ['city_talk']}),
            T([], ['Bukhara fell early this year after its Turkish garrison was wiped out. Samarkand is next.'])]}
    artisans = [('l', 5, 15, 'artisan', 'Chinese artisan', 'art1', 'vocab',
                 ['I was a craftsman in North China. Now I build for the Mongols. Life is strange.']),
                ('p', 14, 28, 'artisan2', 'Chinese carpenter', 'art2', 'cause',
                 ['A ram, you say? I can build a ram. I can build a very good ram.']),
                ('q', 19, 6, 'artisan3', 'Chinese engineer', 'art3', 'timeline',
                 ['Rockets are only bamboo, powder and a lot of hope. Mostly powder.'])]
    for ch, x, y, sp, name, flag, kind, lines in artisans:
        g.set(x, y, ch)
        npcs[ch] = {'name': name, 'sprite': sp, 'if': ['!' + flag], 'wander': 1, 'talk': [
            T('siege_ask', lines + ['Answer my question and I will come to the workshop.'], mark=True,
              quiz=Q(kind, ['Very well. Lead the way.'], {'set': [flag]}, ['No. I will wait for someone who listens.'])),
            T([], lines)]}
    g.set(17, 20, 'f'); npcs['f'] = {
        'name': 'Siege workshop', 'sprite': 'artisan', 'talk': [
            T(['art1', 'art2', 'art3', '!rockets'], [
                'All three of us! Then we start with bamboo rockets. They spread fire and fear.',
                'Stand back.'],
              {'set': ['rockets'], 'rout': 1, 'fx': 1}, mark=True),
            T(['rockets', '!tower_down'], ['The defenders ran. Now the catapult. Knock down the tower by the gate, or its archers will shoot the ram crew.',
                                           'Talk to the catapult to load it. Sort right and the stones will hit.'], mark=True),
            T(['tower_down', '!gate_open'], ['The tower is down. Now the battering ram!'],
              {'set': ['gate_open'], 'fx': 1}, mark=True),
            T(['gate_open'], ['Battering rams, catapults that throw rocks and exploding balls, and bamboo rockets. That is our whole show.']),
            T([], ['A workshop without workers. Find the three Chinese artisans in the camp.'])]}
    g.set(19, 18, 'x'); npcs['x'] = {
        'name': 'Catapult', 'sprite': 'catapult', 'still': 1, 'talk': [
            T(['rockets', '!tower_down'], ['Aim for the tower beside the gate.'],
              {'catapult': {'target': [WX, 16], 'counter': 'hits', 'need': 3,
                            'after': {'set': ['tower_down'], 'shards': 1, 'fx': 1,
                                      'note': 'With help from captured Chinese artisans, the Mongols built battering rams, catapults that hurled rocks and explosive balls, and bamboo rockets.'}}}),
            T([], ['A catapult. It throws rocks and exploding balls. Not toys.'])]}
    g.set(21, 15, 'r'); npcs['r'] = {
        'name': 'Battering ram', 'sprite': 'ram', 'still': 1, 'if': ['!gate_open'], 'talk': [T([], ['A ram on wheels. It needs the tower down first.'])]}
    # inside Samarkand
    g.set(31, 17, 's'); npcs['s'] = {
        'name': 'Muslim scholar', 'sprite': 'khw_scholar', 'talk': [
            T('!scholar', [
                'Peace. I told the people not to fight. I did not stir anyone up.',
                'Where the scholars and mosque attendants refused to encourage resistance, the Mongols usually left them alone. I am counting on that.',
                'Test me if you must.'], mark=True,
              quiz=Q('mixed', ['You see? A scholar is more useful alive.'],
                     {'set': ['scholar'], 'shards': 1, 'note': 'In Samarkand and other cities, Muslim scholars and mosque attendants who refused to encourage resistance were usually left unharmed.'},
                     ['Hm. Even scholars get it wrong. Ask again.'])),
            T([], ['The Mongols often spared famous scholars, and used them as advisors.'])]}
    g.set(39, 23, 'v'); npcs['v'] = {
        'name': 'Weaver', 'sprite': 'khw_weaver', 'talk': [
            T([], ['The soldiers took one look at my cloth and wrote my name on a list. Skilled artisans are spared, by the thousands.',
                   'Some of us are being sent to the Mongol capital at Karakorum. Others will carry their skills all over the empire.',
                   'I have never been to Karakorum. I hear the palace is a tent. A very nice tent.'])]}
    g.set(41, 9, 'd'); npcs['d'] = {
        'name': 'Merchant of Samarkand', 'sprite': 'merchant3', 'talk': [
            T([], ['Khwarazm sits on the Silk Roads. Trade made us rich. Bukhara, Samarkand, the finest cities in the world.',
                   'And the shah? He scoffed at the khan. Now look at us.'])]}
    g.set(43, 31, 'z'); npcs['z'] = {
        'name': 'Muhammad Shah', 'sprite': 'shah', 'if': ['!shah_gone'], 'talk': [
            T([], ['I am not running away. I am advancing in the other direction.',
                   'Yes I ignored the khan. It seemed a good idea at the time.',
                   'Excuse me. I hear there is a lovely island in the Caspian Sea.'],
              {'set': ['shah_gone'], 'note': 'Muhammad Shah fled across his empire. Within two years his kingdom was in Mongol hands, and he died on a desolate island in the Caspian Sea.'})]}
    # the floodgates of Gurganj
    g.set(45, 8, '7'); npcs['7'] = {
        'name': 'North floodgate', 'sprite': 'lever', 'still': 1, 'talk': [
            T(['gate_open', '!fg1'], ['A wheel that opens the floodgate. It is stiff. Answer to put your back into it.'], mark=True,
              quiz=Q('cause', ['The gate creaks open.'], {'set': ['fg1']}, ['It does not budge.'])),
            T('fg1', ['Open.']), T([], ['A floodgate on the river beside Gurganj.'])]}
    g.set(45, 25, '8'); npcs['8'] = {
        'name': 'South floodgate', 'sprite': 'lever', 'still': 1, 'talk': [
            T(['gate_open', '!fg2'], ['The second floodgate. The wheel is rusty.'], mark=True,
              quiz=Q('region', ['It turns. Water roars.'], {'set': ['fg2']}, ['It does not budge.'])),
            T('fg2', ['Open.']), T([], ['A floodgate on the river beside Gurganj.'])]}
    g.set(43, 16, '9'); npcs['9'] = {
        'name': 'Mongol engineer', 'sprite': 'scout', 'talk': [
            T(['fg1', 'fg2', '!flood'], [
                'Both gates are open. Gurganj, the old capital of Khwarazm, will be drowned by its own river.',
                'The khan\'s revenge for the caravan is terrible. Death and ruin on a huge scale, all from one shah\'s arrogance.'],
              {'set': ['flood'], 'shards': 1, 'fx': 1,
               'note': 'The Mongols flooded Gurganj, the former capital of Khwarazm, by opening the floodgates of a nearby river.'}, mark=True),
            T('flood', ['Khwarazm is finished. The road north goes back to Karakorum. The khan wants you there.']),
            T('gate_open', ['Open the two floodgates on the river, north and south.']),
            T([], ['Gurganj is over the river. Not yet.'])]}
    for x, y in [(21, 10), (22, 24), (20, 30), (22, 13), (18, 26)]:
        g.set(x, y, 'w')
    g.set(2, 36, '*')
    g.set(56, 36, '*')
    exits = {'<': {'to': 'steppe', 'at': '>', 'name': 'The road home'},
             '^': {'to': 'karakorum', 'at': 'v', 'if': ['flood'], 'name': 'The north road',
                   'locked': 'The commander wants Khwarazm finished first. Help with the siege.',
                   'travel': 'The artisans of Khwarazm travel east with you.\n\nKarakorum, capital of the Mongol Empire. 1220s.'}}
    for y in range(17, 21):
        g.set(0, y, '<')
    for x in range(7, 11):
        g.set(x, 0, '^'); g.set(x, 1, ':')
    changes = [
        {'if': ['tower_down'], 'tiles': [[WX, 16, 'U']]},
        {'if': ['gate_open'], 'tiles': [[WX, 18, 'Z']]},
        {'if': ['flood'], 'rects': [[49, 1, 9, 36, '~']]},
    ]
    return {
        'name': 'Khwarazm, 1220', 'sub': 'Samarkand, and Gurganj across the river', 'look': 'khwarazm',
        'map': g.rows(), 'npcs': npcs, 'exits': exits, 'changes': changes, 'ambient': 'smoke',
        'props': {'U': {'sprite': 'rubble', 'solid': True}, 'Z': {'sprite': 'gate_broken'}},
        'scrolls': ['Bamian, where Chinggis Khan\'s much-loved grandson was killed by a defender\'s arrow, was wiped out and given the name "accursed city".',
                    'The Mongols\' victories over Khwarazm let Chinggis Khan bring tens of thousands of Turkic horsemen into his armies.'],
        'enemy': {'sprite': 'defender', 'name': 'A city defender', 'chase': 64, 'speed': 36, 'scared': 'Defender falls back!', 'beaten': 'Defender gives up!'},
        'followers': [{'sprite': 'artisan', 'if': ['art1', '!rockets'], 'rides': True, 'coat': 'grey'},
                      {'sprite': 'artisan2', 'if': ['art2', '!rockets'], 'rides': True, 'coat': 'dun'},
                      {'sprite': 'artisan3', 'if': ['art3', '!rockets'], 'rides': True, 'coat': 'bay'}],
        'walkers': [{'sprite': 'camel', 'path': [[30, 15], [43, 15]], 'speed': 12, 'pause': 2000},
                    {'sprite': 'khw_weaver', 'path': [[26, 20], [32, 20], [32, 27]], 'speed': 14, 'pause': 1800},
                    {'sprite': 'ox', 'path': [[8, 22], [14, 22]], 'speed': 6, 'pause': 3000}],
        '_walk': [(WX, 18)],
    }


# =====================================================================
# 3. Karakorum, 1220s  (3.3.2 Chinggis Khan's court, legal code, 3.3.3 his death)
# =====================================================================
def karakorum():
    g = Grid(52, 36)
    g.rect(0, 0, 52, 1, 'M')
    g.blobs('M', 4, (0, 1, 52, 2), size=(1, 2), seed=31)
    g.blobs(':', 6, (0, 0, 52, 36), size=(2, 4), seed=32)
    # streets
    g.rect(4, 17, 44, 3, '_')
    g.rect(24, 8, 4, 28, '_')
    g.rect(16, 9, 20, 3, '_')
    # the palace of tents with gilded pillars
    g.palace(26, 8)
    # a ring of gers and a market
    for x, y in [(4, 4), (10, 5), (38, 4), (44, 6), (4, 23), (11, 26), (39, 23), (44, 27), (31, 29), (16, 30)]:
        g.ger(x, y)
    for x in (8, 10, 12, 14, 34, 36, 38, 40):
        g.set(x, 15, 'N')
    g.set(21, 22, 'R'); g.set(46, 14, 'R')
    g.frame(30, 12, 6, 4, 'F'); g.set(32, 15, '_')
    g.wide(18, 14, 'W')
    g.set(48, 2, 'O')
    rows = g.rows()
    npcs = {}
    g.set(26, 33, '@')
    g.set(26, 10, 'y'); npcs['y'] = {
        'name': 'Chinggis Khan', 'sprite': 'chinggis', 'if': ['!east'], 'talk': [
            T('!adv_ask', [
                'Welcome to Karakorum, my capital. Yes, the palace is a tent. Look at the gilded pillars and say something nice.',
                'I bring the wise and clever here from every corner of the empire. I like to question them, and argue about their beliefs.',
                'Three questions trouble me. How do I rule China? How do I build siege weapons and trade with the lands to the west? And how do I live forever?',
                'Find me the right three people.'],
              {'set': ['adv_ask']}, mark=True),
            T(['adv_conf', 'adv_eng', 'adv_dao', '!adv_done'], [
                'The Confucian scholar says rule China with order and with officials. The Muslim engineer has drawings of catapults and a map of the trade roads west.',
                'The Daoist says the elixir of immortality is nearly ready. He has said that before.',
                'Good. Muslim and Chinese advisors together will help run this empire.'],
              {'set': ['adv_done'], 'shards': 1,
               'note': 'At Karakorum, Chinggis Khan consulted Confucian scholars about ruling China, Muslim engineers about siege weapons and trade to the west, and Daoist holy men about an elixir of immortality.'}, mark=True),
            T(['adv_done', 'law', 'script', '!east'], [
                'My wars in the west are won. In 1226 I turn east again, to finish the conquest of China.',
                'Look after Karakorum while I am gone.'],
              {'set': ['east']}, mark=True),
            T('adv_done', ['Before I ride east, see that my law is kept and my scribes can write it down. Talk to the policeman and the scribe.']),
            T([], ['A Confucian scholar, a Muslim engineer and a Daoist holy man. They are all somewhere in the city.'])]}
    advisors = [('q', 8, 20, 'confucian', 'Confucian scholar', 'adv_conf', 'cause',
                 ['To rule China you need officials, order and very good paperwork.']),
                ('e', 40, 20, 'engineer', 'Muslim engineer', 'adv_eng', 'region',
                 ['Siege engines and trade roads. I can do both before lunch.']),
                ('d', 46, 31, 'daoist', 'Daoist holy man', 'adv_dao', 'vocab',
                 ['An elixir to live forever? Of course. Almost. Nearly. Soon.'])]
    for ch, x, y, sp, name, flag, kind, lines in advisors:
        g.set(x, y, ch)
        npcs[ch] = {'name': name, 'sprite': sp, 'if': ['!' + flag], 'talk': [
            T('adv_ask', lines + ['The khan sent you? Then answer me first.'], mark=True,
              quiz=Q(kind, ['Lead me to the palace.'], {'set': [flag]}, ['I think I will wait for a cleverer messenger.'])),
            T([], lines)]}
    g.set(33, 22, 'p'); npcs['p'] = {
        'name': 'Policeman', 'sprite': 'policeman', 'talk': [
            T('!thief_on', [
                'I am one of the specially chosen policemen who enforce the khan\'s legal code.',
                'The code ends the old quarrels between clans. Grazing lands are given to each tribe, and stealing horses brings harsh punishment.',
                'Speaking of which. Someone just stole a horse from the corral. He went south. Ride him down!'],
              {'set': ['thief_on']}, mark=True),
            T(['thief_caught', '!law'], ['You caught him! The law is the law, even in a city made of tents.'],
              {'set': ['law'], 'shards': 1, 'note': 'Chinggis Khan\'s legal code was enforced by special policemen. It allotted grazing lands to tribes and set harsh penalties for rustling livestock or stealing horses.'}, mark=True),
            T('law', ['Quiet day. I like quiet days.']),
            T([], ['The thief went south. He is fast on foot, so gallop.'])]}
    g.set(18, 24, 'x'); npcs['x'] = {
        'name': 'Scribe', 'sprite': 'scribe', 'talk': [
            T('!script', ['The khan had a script made for the Mongolian language, for keeping records and making the laws the same everywhere.',
                          'Now I write all day. Help me check my copy.'], mark=True,
              quiz=Q('mixed', ['Perfect. Ink for everyone!'], {'set': ['script'], 'shards': 1,
                     'note': 'A script was devised for the Mongolian language to help with record keeping and the standardization of laws.'},
                     ['A blot. Start again.'])),
            T([], ['Muslim and Chinese officials both work here. I translate a lot.'])]}
    g.set(14, 10, 's'); npcs['s'] = {
        'name': 'Shaman', 'sprite': 'shaman', 'wander': 1, 'talk': [
            T([], ['The khan follows the old shamanistic beliefs of his ancestors. We honor the spirits of nature.',
                   'But here every religion is tolerated. Monks, imams, priests, they all argue at his table, and he loves it.'])]}
    g.set(30, 25, 'h'); npcs['h'] = {
        'name': 'Weaver from Khwarazm', 'sprite': 'khw_weaver', 'talk': [
            T([], ['You again! They sent me here, to the capital. My workshop is busy every day.',
                   'Under Mongol rule, craft work and trade are thriving. Strange how things turn out.'])]}
    g.set(26, 22, 'm'); npcs['m'] = {
        'name': 'Messenger', 'sprite': 'messenger', 'if': ['east', '!kh_dead'], 'talk': [
            T([], ['News from the east, I rode without stopping.',
                   'The khan beat a much bigger Tangut army on the frozen Yellow River and overran Xi Xia. But he was hurt in a skirmish.',
                   'Chinggis Khan is dead. It is 1227.',
                   'A kuriltai will meet here at Karakorum to choose the next khagan.'],
              {'set': ['kh_dead'], 'note': 'Chinggis Khan died in 1227. A kuriltai at Karakorum then chose his successor.'}, mark=True)]}
    g.set(26, 10, 'y')
    g.set(23, 12, 'o'); npcs['o'] = {
        'name': 'Ogedei Khan', 'sprite': 'ogedei', 'if': ['kh_dead'], 'talk': [
            T('!ogedei', ['I am Ogedei, third son of Chinggis Khan. As my father wished, the kuriltai elected me khagan.',
                          'My brothers and nephews are better generals. I am the better diplomat. Someone has to keep the family from fighting.',
                          'The empire is splitting into four khanates. My nephew Batu will lead the Golden Horde west into Russia.',
                          'Answer me, and then ride with him.'], mark=True,
              quiz=Q('vocab', ['Go. Batu leaves for the west.'],
                     {'set': ['ogedei'], 'shards': 1,
                      'note': 'Ogedei, third son of Chinggis Khan, was elected khagan. He was a crafty diplomat. The empire divided into four khanates, one of them the Golden Horde led by Batu.'},
                     ['No. Diplomats listen carefully. Try again.'])),
            T([], ['Batu waits on the west road.'])]}
    g.set(41, 33, 'g')
    for x, y in [(6, 31), (47, 22), (36, 32)]:
        g.set(x, y, 'w')
    g.set(2, 34, '*')
    exits = {'v': {'to': 'khwarazm', 'at': '^', 'name': 'The road to Khwarazm'},
             '<': {'to': 'rus', 'at': '>', 'if': ['ogedei'], 'name': 'The west road',
                   'locked': 'The west road is for Batu\'s army. Not yet.',
                   'travel': 'Batu, ruler of the Golden Horde, rides west with more than 120,000 warriors.\n\nRussia. Winter, 1237.'}}
    for x in range(24, 28):
        g.set(x, 35, 'v')
    for y in range(17, 20):
        g.set(0, y, '<')
    return {
        'name': 'Karakorum, 1220s', 'sub': 'Capital of the Mongol Empire', 'look': 'karakorum',
        'map': g.rows(), 'npcs': npcs, 'exits': exits, 'ambient': 'smoke', 'clouds': True,
        'scrolls': ['Mongol rule brought a peace to much of Asia that lasted for generations in some areas. Craft work and scholarship flourished in the towns of the empire.'],
        'enemy': {'sprite': 'raider', 'name': 'A drunk brawler', 'chase': 56, 'speed': 34, 'scared': 'He staggers off!', 'beaten': 'He goes home to sleep!'},
        'runner': {'sprite': 'thief', 'name': 'Horse thief', 'if': ['thief_on'], 'speed': 96, 'flee': 90, 'catch': 'touch',
                   'caught': 'Caught!', 'do': {'set': ['thief_caught']},
                   'text': 'You ride the horse thief down. The policeman will want to hear about this.'},
        'followers': [{'sprite': 'confucian', 'if': ['adv_conf', '!adv_done']},
                      {'sprite': 'engineer', 'if': ['adv_eng', '!adv_done']},
                      {'sprite': 'daoist', 'if': ['adv_dao', '!adv_done']}],
        'walkers': [{'sprite': 'camel', 'path': [[5, 18], [22, 18]], 'speed': 12, 'pause': 2400},
                    {'sprite': 'merchant3', 'path': [[30, 18], [46, 18]], 'speed': 15, 'pause': 1800},
                    {'sprite': 'artisan', 'path': [[25, 13], [25, 30]], 'speed': 14, 'pause': 1500},
                    {'sprite': 'sheep', 'path': [[31, 13], [34, 14]], 'speed': 7, 'pause': 3000}],
    }


# =====================================================================
# 4. Russia, 1237 to 1241  (3.4 The Mongol drive to the west, 3.4.1 Russia and Europe)
# =====================================================================
def rus():
    g = Grid(58, 38, '-')
    # pine forests
    g.sprinkle('P', 40, (0, 0, 58, 13), on='-', seed=42, clear=0)
    g.sprinkle('P', 30, (0, 22, 20, 16), on='-', seed=43, clear=0)
    # the frozen river across the middle
    for x in range(58):
        y = 15 + (x // 9) % 2
        g.rect(x, y, 1, 4, 'i')
    # Novgorod in the north: a wooden town behind a fence
    g.rect(22, 3, 18, 9, '-')
    g.frame(22, 3, 18, 9, 'F')
    g.rect(29, 11, 3, 1, '-')
    for x, y in [(24, 5), (28, 5), (34, 5), (24, 8), (35, 8)]:
        g.wide(x, y, 'V')
    # Kiev in the south east: walls, a gate and Saint Sophia
    g.rect(36, 22, 21, 14, '_')
    g.frame(36, 22, 21, 14, 'H')
    g.set(36, 28, 'J')
    g.set(36, 24, 'Q'); g.set(36, 32, 'Q')
    g.sophia(48, 26)
    for x, y in [(39, 31), (43, 33), (51, 31), (40, 24)]:
        g.wide(x, y, 'V')
    # Batu's camp in the south west
    for x, y in [(4, 22), (9, 25), (4, 30)]:
        g.ger(x, y)
    g.wide(12, 30, 'W')
    g.set(15, 23, 'R')
    rows = g.rows()
    npcs = {}
    g.set(52, 20, '@')
    g.set(14, 27, 'b'); npcs['b'] = {
        'name': 'Batu', 'sprite': 'batu', 'talk': [
            T('!batu1', [
                'I am Batu, grandson of Chinggis Khan and ruler of the Golden Horde. The Russians call us Tatars. It means people from hell.',
                'We like winter. Frozen ground gives our horses good footing, and frozen rivers are roads straight to our enemies.',
                'On foot you will slide all over that ice. On a horse it is solid. Remember that.',
                'Ryazan, Moscow and Vladimir refused to surrender, and they are destroyed. Ride north across the river to Novgorod and see what its prince will do.'],
              {'set': ['batu1']}, mark=True),
            T(['nevsky', '!thaw'], [
                'Novgorod submits? Good. And just in time.',
                'Feel that? The air is warm. The spring thaw is coming. The ice melts, the snow turns to mud, and mud is where horsemen lose battles.',
                'We pull back for now.'],
              {'set': ['thaw'], 'fx': 1}, mark=True),
            T(['thaw', '!winter2'], [
                'Look at this mud. My horse sinks to the knees. The priests are thanking God, and I am blaming the weather.',
                'We return when the ground freezes. Ride around if you like, then talk to me again and we will skip to winter.'],
              {'set': ['winter2'], 'note': 'The Mongol commanders blamed the spring thaw for their first pullback from Russia. It slowed their horsemen and raised the risk of defeat in the treacherous mud. They returned in the winter of 1240.'}, mark=True),
            T(['winter2', '!kiev'], [
                'Winter, 1240. We are back.',
                'Kiev\'s ruler had our envoys thrown from the city walls. The greatest city in Russia will pay for it.',
                'Go to Kiev. The gate is open now.'],
              {'set': ['kiev'], 'fx': 1}, mark=True),
            T(['ogedei_dead'], ['Ogedei is dead, so we ride home for the struggle over who comes next.',
                                'Me? I will rule the Golden Horde from my new capital, Sarai, on the Volga River. Ride east and see what our peace has made.']),
            T([], ['Novgorod is north, over the frozen river.'])]}
    g.set(31, 7, 'n'); npcs['n'] = {
        'name': 'Alexander Nevsky', 'sprite': 'nevsky', 'talk': [
            T(['batu1', '!nevsky'], [
                'I am Alexander Nevsky, prince of Novgorod. Russia is split into many small kingdoms. Kiev is in decline. No one can unite us against you.',
                'So I will submit to your demands. For now. Prove you speak for Batu.'], mark=True,
              quiz=Q('cause', ['Then Novgorod bends, and Novgorod survives.'],
                     {'set': ['nevsky'], 'shards': 1,
                      'note': 'Novgorod was spared largely because its prince, Alexander Nevsky, was willing to submit, at least for a while, to Mongol demands.'},
                     ['That is not how Batu talks. Again.'])),
            T([], ['The chronicles will say Novgorod was spared by a miracle. I will let them.'])]}
    g.set(31, 31, 'q'); npcs['q'] = {
        'name': 'Village priest', 'sprite': 'rus_priest', 'talk': [
            T(['thaw', '!kiev'], ['The Tatars have gone! The snow melted and they rode away. We thank God for it.',
                                  'Our chronicler wrote that the Mongols came like locusts.']),
            T([], ['Ryazan, Moscow and Vladimir would not surrender. A chronicler wrote that no eye remained to weep for the dead.', 'Pray for Russia, traveller. Pray for Kiev.'])]}
    g.set(33, 9, 'f'); npcs['f'] = {
        'name': 'Townswoman', 'sprite': 'rus_woman', 'talk': [
            T([], ['A pilgrim told me that in the west some think your khan is Prester John.',
                   'Prester John is a rich and powerful Christian king from the old legends, cut off from Europe by the Muslims.',
                   'Your khan is not very Christian. Or very interested in Christians. Or in anyone who gets in his way.'])]}
    g.set(44, 29, 'p'); npcs['p'] = {
        'name': 'Priest of Saint Sophia', 'sprite': 'rus_priest', 'if': ['kiev'], 'talk': [
            T('!sophia', [
                'Kiev had more than 100,000 people. Now the city is looted and burned.',
                'Only this cathedral, Saint Sophia, was spared. Ask me what you came to ask.'], mark=True,
              quiz=Q('timeline', ['Remember Kiev, traveller.'],
                     {'set': ['sophia'], 'shards': 1,
                      'note': 'Angry that Kiev\'s ruler had their envoys thrown from the walls, the Mongols destroyed Kiev in their second campaign. The cathedral of Saint Sophia was spared.'},
                     ['No. Sit with it a while, and ask again.'])),
            T([], ['Ring the bells for those who are gone.'])]}
    # King Bela at the western border, with the English envoy
    g.set(4, 13, 'L'); npcs['L'] = {
        'name': 'King Bela of Hungary', 'sprite': 'bela', 'talk': [
            T(['kiev', '!bela'], [
                'Mongol envoys at my court? Demanding I hand over the nomads who fled here from Russia?',
                'I dismiss you. And I will not submit either. Hungary is not afraid of horse people.'],
              {'set': ['bela']}, mark=True),
            T('bela', ['Still here? The rulers of Europe have better things to worry about. Probably.']),
            T([], ['The border of Hungary. The king is not receiving visitors.'])]}
    g.set(7, 13, 'e'); npcs['e'] = {
        'name': 'Mongol envoy', 'sprite': 'polo', 'talk': [
            T([], ['Yes, I am a Mongol envoy. Yes, I am also an Englishman. It is a long story and the king did not want to hear it either.',
                   'The kings of Europe are slow to see how big the danger is.'])]}
    g.set(10, 21, 'm'); npcs['m'] = {
        'name': 'Messenger from Karakorum', 'sprite': 'messenger', 'if': ['bela'], 'talk': [
            T('!ogedei_dead', [
                'Batu! Batu! The khagan Ogedei is dead, in Karakorum.',
                'Every prince must come home for the fight over who rules next.'],
              {'set': ['ogedei_dead'], 'shards': 1,
               'note': 'The death of the khagan Ogedei forced Batu to withdraw from Europe to prepare for the struggle over succession. The conquest of Europe was never resumed.'}, mark=True),
            T([], ['Europe is spared. Nobody there knows why.'])]}
    for x, y in [(44, 6), (16, 9), (30, 27), (25, 33), (53, 12)]:
        g.set(x, y, 'w')
    g.set(56, 2, '*')
    exits = {'>': {'to': 'karakorum', 'at': '<', 'name': 'The road back east'},
             '<': {'to': 'silk', 'at': '>', 'if': ['ogedei_dead'], 'name': 'The trade road',
                   'locked': 'Batu has more to do here. Talk to him.',
                   'travel': 'The Mongol khanates now stretch from Russia and Persia to China.\n\nThe Silk Road, late 1200s.\nThe age of the Mongol peace.'}}
    for y in range(19, 22):
        g.set(57, y, '>')
    for y in range(34, 37):
        g.set(0, y, '<')
    changes = [
        {'if': ['thaw', '!winter2'], 'swap': {'i': '~', '-': 'u'}},
        {'if': ['kiev'], 'tiles': [[36, 28, 'Z']]},
    ]
    return {
        'name': 'Russia, 1237 to 1241', 'sub': 'The Golden Horde in winter', 'look': 'rus',
        'map': g.rows(), 'npcs': npcs, 'exits': exits, 'changes': changes, 'ambient': 'snow',
        'props': {'Z': {'sprite': 'gate_broken'}},
        'scrolls': ['The Golden Horde was named after the golden tent of the early khans of the western part of the Mongol Empire.'],
        'enemy': {'sprite': 'rusguard', 'name': 'A Russian soldier', 'if': ['!ogedei_dead'], 'chase': 64, 'speed': 38,
                  'scared': 'Soldier retreats!', 'beaten': 'Soldier surrenders!'},
        'walkers': [{'sprite': 'rus_woman', 'path': [[25, 10], [37, 10]], 'speed': 14, 'pause': 2000},
                    {'sprite': 'ox', 'path': [[3, 27], [8, 33]], 'speed': 6, 'pause': 3000}],
    }


# =====================================================================
# 5. The Silk Road, late 1200s  (3.4.2 Middle East, 3.5 China, 3.6 global connections)
# =====================================================================
def silk():
    g = Grid(66, 34, ':')
    g.blobs('.', 6, (0, 0, 66, 34), size=(2, 4), on=':', seed=51)
    g.rect(0, 0, 66, 2, 'M')
    g.blobs('M', 6, (0, 2, 66, 3), size=(1, 2), on=':', seed=52)
    g.rect(0, 32, 66, 2, 'M')
    g.blobs('M', 5, (0, 28, 66, 4), size=(1, 2), on=':', seed=53)
    # the road from the land of sunrise (east) to the land of sunset (west)
    g.path([(64, 16), (50, 16), (50, 10), (34, 10), (34, 22), (16, 22), (16, 15), (2, 15)], ',', width=2)
    g.sprinkle('K', 10, (3, 5, 60, 22), on=':', seed=54)
    # rest stations: fresh horses and shelter
    for x, y in [(58, 14), (42, 8), (30, 24), (12, 13)]:
        g.set(x, y, 'R')
    # the eastern market (China) and the western market (Persia)
    for x in (55, 57, 59):
        g.set(x, 20, 'N')
    for x in (5, 7, 9):
        g.set(x, 19, 'N')
    for x, y in [(56, 5), (61, 6), (3, 6), (8, 25)]:
        g.ger(x, y)
    # a fortified outpost against bandits
    g.frame(22, 4, 8, 5, 'H'); g.set(25, 8, ',')
    g.set(22, 4, 'Q'); g.set(29, 4, 'Q')
    rows = g.rows()
    npcs = {}
    g.set(62, 18, '@')
    g.set(60, 17, 'm'); npcs['m'] = {
        'name': 'Merchant of the east', 'sprite': 'merchant3', 'talk': [
            T(['!platter_done', '!platter_on'], [
                'A Muslim historian wrote that in the Mongol Empire a man could travel from the land of sunrise to the land of sunset with a golden platter on his head, and nobody would harm him.',
                'Let us test it. Carry this golden platter to the innkeeper at the rest station in the far west.',
                'Bandits still hide in the hills. If one catches you and you stumble, the platter is gone. Ride fast. Use the rest stations.'],
              {'set': ['platter_on', 'platter_try'], 'timer': {'secs': 95, 'label': 'Golden platter', 'name': 'The golden platter',
                                                'fail': {'unset': ['platter_on']},
                                                'failText': 'Too slow. The innkeeper has given up waiting. Go back to the merchant in the east and try again.',
                                                'foes': 'A bandit knocks the platter off your head and runs off with it. Go back to the merchant and try again.'}},
              mark=True),
            T('platter_on', ['Go! West! The platter is not getting any lighter.']),
            T([], ['The rest stations for tired merchants and the fortified outposts against bandits turned the empire into one big trade road.'])]}
    g.set(11, 16, 'n'); npcs['n'] = {
        'name': 'Innkeeper of the west', 'sprite': 'innkeeper', 'talk': [
            T('platter_on', ['A golden platter, carried all the way from the east, and not a scratch on it!', 'The Mongol peace really works.'],
              {'stopTimer': 1, 'unset': ['platter_on'], 'set': ['platter_done'], 'shards': 1,
               'note': 'Under Mongol rule, roads were so safe that, as one Muslim historian wrote, a man could travel from the land of sunrise to the land of sunset with a golden platter on his head without suffering violence.'}, mark=True),
            T('platter_done', ['Merchants from all over stay here now. Rest, eat, sleep, ride on.']),
            T([], ['The merchant in the far east has a challenge for you. Fast riders only.'])]}
    g.set(57, 22, 'D'); npcs['D'] = {
        'name': 'Kubilai Khan', 'sprite': 'kubilai', 'talk': [
            T('!kubilai', [
                'I am Kubilai, grandson of Chinggis Khan. I led the war against the Song of South China, and I rule China from 1260.',
                'In 1271, on the advice of my Chinese advisors, I gave my regime a Chinese name. The Yuan.',
                'Answer me, and I will tell the scribes you were here.'], mark=True,
              quiz=Q('timeline', ['Well answered.'], {'set': ['kubilai'], 'shards': 1,
                     'note': 'Kubilai Khan, a grandson of Chinggis Khan, ruled China from 1260 to 1294. In 1271 he renamed his Mongol regime the Yuan dynasty on the advice of Chinese advisors.'},
                     ['No. My Confucian officials would be ashamed of you.'])),
            T([], ['Twice we sailed for Japan, and twice we failed. Now the Japanese think they are special. Maybe they are.'])]}
    g.set(52, 18, 'p'); npcs['p'] = {
        'name': 'Marco Polo', 'sprite': 'polo', 'talk': [
            T('!polo', ['Marco Polo, from Venice! I am going all the way to China. 1271 to 1295, that is my plan.',
                        'Traders from Northern Italy have posts in the eastern Mediterranean, on the Black Sea and out to the Caspian. Quiz me back, I dare you.'], mark=True,
              quiz=Q('region', ['Bravo! You could write a travel book.'], {'set': ['polo'], 'shards': 1,
                     'note': 'Marco Polo travelled to Central Asia and China from 1271 to 1295. He was one of the most famous observers of the Mongol lands.'},
                     ['Hm. You would get lost in Venice.'])),
            T([], ['Europeans are learning about Chinese products. Explosive powder and printing, most of all.'])]}
    g.set(33, 18, 'f'); npcs['f'] = {
        'name': 'Friar Piano Carpini', 'sprite': 'friar', 'talk': [
            T('!friar', ['I am Giovanni de Piano Carpini, a Franciscan friar. In 1245 Pope Innocent IV sent me to the Great Khan.',
                         'I came to protest the attacks on Christian Europe. The protest did very little. But I wrote down everything I saw.'], mark=True,
              quiz=Q('vocab', ['I will put you in my report.'], {'set': ['friar'], 'shards': 1,
                     'note': 'In 1245 Pope Innocent IV sent the Franciscan friar Giovanni de Piano Carpini as an envoy to the Great Khan, to protest Mongol attacks on Christian Europe.'},
                     ['No, no. Write that down again.'])),
            T([], ['The Mongols are tolerant of every faith. I was expecting much worse food, too.'])]}
    g.set(20, 20, 'B'); npcs['B'] = {
        'name': 'Baibars', 'sprite': 'baibars', 'talk': [
            T('!baibars', ['I am Baibars, commander of the Mamluks of Egypt. The Mongols once enslaved me and sold me in Egypt. I rose through the army.',
                           'In 1260 at Ain Jalut, we defeated them. Their drive west ended there.',
                           'Even the Christians let my army cross their lands unopposed. The old crusader states have learned to get along with their Muslim neighbors.'], mark=True,
              quiz=Q('cause', ['Ha! You would make a good Mamluk.'], {'set': ['baibars'], 'shards': 1,
                     'note': 'In 1260 the Mamluk army of Egypt, led by Baibars, defeated the Mongols at Ain Jalut. Baibars had once been enslaved by the Mongols.'},
                     ['Wrong. Back to training.'])),
            T([], ['Egypt stands. Tell Hulegu I said hello.'])]}
    g.set(8, 22, 'h'); npcs['h'] = {
        'name': 'Hulegu', 'sprite': 'hulegu', 'talk': [
            T([], ['I am Hulegu, grandson of Chinggis Khan, ruler of the Ilkhan lands. In 1258 we took Baghdad and ended the Abbasid caliphate.',
                   'Then the Mamluks beat us, and my cousin Berke, khan of the Golden Horde, became a Muslim and threatened me.',
                   'So I will keep the kingdom I already have. Plenty of khans would be happy with that.'])]}
    g.set(41, 12, 'b'); npcs['b'] = {
        'name': 'Ibn Battuta', 'sprite': 'battuta', 'talk': [
            T('!battuta', ['Ibn Battuta, born in Morocco! I set out on the pilgrimage to Mecca and simply never stopped travelling.',
                           'I came after the Mongol decline began, in the middle of the 1300s. Still, the roads they opened carry me far.'], mark=True,
              quiz=Q('mixed', ['A fellow traveller!'], {'set': ['battuta'], 'shards': 1,
                     'note': 'Ibn Battuta, born in Morocco, began with a pilgrimage to Mecca and became perhaps the most ambitious traveller of his age, setting out after the Mongol decline had begun.'},
                     ['Hm. Even I get lost sometimes. Ask again.'])),
            T([], ['Merchants, missionaries, spies. Everyone is on this road.'])]}
    g.set(14, 18, 'z'); npcs['z'] = {
        'name': 'Sick cavalryman', 'sprite': 'scout', 'if': ['platter_done'], 'talk': [
            T('!plague', [
                'Stay back. Something came with us from the east. Fleas on the rats that nest in our saddle bags.',
                'The same roads that carry silk and silver carry the sickness. Across Central Asia to the Black Sea, then by ship to the Mediterranean and Europe.',
                'Look. The rats are everywhere now. They are heading for that glowing rift.'],
              {'set': ['plague'], 'fx': 1,
               'note': 'Some historians believe the Black Death was carried from China by fleas on rats nesting in Mongol saddle bags, across Central Asia to the Black Sea, then by ship to the Mediterranean and Europe. Constantinople was hit by 1347.'}, mark=True),
            T([], ['It devastated the nomads of Central Asia most of all. They took centuries to recover.'])]}
    g.set(4, 11, 'G')
    for x, y in [(46, 13), (38, 18), (27, 19), (21, 12), (6, 9)]:
        g.set(x, y, 'w')
    for x, y in [(24, 26), (18, 11), (9, 10), (36, 14), (6, 24)]:
        g.set(x, y, '%')
    g.set(64, 3, '*'); g.set(2, 30, '*')
    exits = {'>': {'to': 'rus', 'at': '<', 'name': 'The road to Russia'}}
    for y in range(15, 19):
        g.set(65, y, '>')
    return {
        'name': 'The Silk Road, late 1200s', 'sub': 'The Mongol peace', 'look': 'silk',
        'map': g.rows(), 'npcs': npcs, 'exits': exits, 'ambient': 'dust', 'clouds': True,
        'carry': {'if': ['platter_on']},
        'scrolls': ['Under the Mongols, China was opened to influences from Arab and Persian lands, and even to contacts with Europe.',
                    'The first true guns were used in China in the 1290s.'],
        'enemy': [{'sprite': 'plaguerat', 'name': 'A plague rat', 'at': '%', 'if': ['plague'], 'small': True, 'chase': 70, 'speed': 46,
                   'scared': 'Rat scurries off!', 'beaten': 'Rat gone!'},
                  {'sprite': 'raider', 'name': 'A bandit', 'chase': 66, 'speed': 40, 'scared': 'Bandit flees!', 'beaten': 'Bandit runs off!'}],
        'walkers': [{'sprite': 'camel', 'path': [[60, 16], [50, 16], [50, 10]], 'speed': 12, 'pause': 2000},
                    {'sprite': 'camel', 'path': [[16, 22], [33, 22]], 'speed': 11, 'pause': 2400},
                    {'sprite': 'merchant3', 'path': [[5, 15], [15, 15]], 'speed': 14, 'pause': 1800},
                    {'sprite': 'camel', 'path': [[35, 11], [35, 21]], 'speed': 12, 'pause': 2200}],
    }


# =====================================================================

def at(area, *chars):
    return {'area': area, 'ch': list(chars)}


# Quests in story order. The goal line and the arrow follow the first step that
# is not done yet, so the main story comes first and the side quests last.
QUESTS = [
    {'id': 'kuriltai', 'title': 'The Kuriltai of 1206', 'steps': [
        {'text': 'Speak with Temujin by the big felt carpet', 'done': 'tem_ask', 'at': at('steppe', 't')},
        {'text': 'Get a pony from the herd boy at the corral', 'done': 'horse', 'at': at('steppe', 'b')},
        {'text': 'Win over the river chief and the far chief', 'done': ['chief2', 'chief3'], 'at': at('steppe', '2', '3')},
        {'text': 'Get a bow from Jebe by the north ford', 'done': 'bow', 'at': at('steppe', 'j')},
        {'text': 'Ride (R) and shoot (F) three antelope across the river', 'done': 'hunt>=3', 'at': at('steppe', 'g')},
        {'text': 'Win over the chief of the hunters', 'done': 'chief1', 'at': at('steppe', '1')},
        {'text': 'Face the elder at the kuriltai', 'done': 'kuriltai', 'at': at('steppe', 'e')},
        {'text': 'Speak with Chinggis Khan', 'done': 'west', 'at': at('steppe', 'y')}]},
    {'id': 'siege', 'title': 'The Walls of Samarkand', 'start': 'west', 'steps': [
        {'text': 'Ride east to Khwarazm and find the commander', 'done': 'siege_ask', 'at': at('khwarazm', 'n')},
        {'text': 'Find the three Chinese artisans in the camp', 'done': ['art1', 'art2', 'art3'], 'at': at('khwarazm', 'l', 'p', 'q')},
        {'text': 'Bring them to the siege workshop', 'done': 'rockets', 'at': at('khwarazm', 'f')},
        {'text': 'Fire the catapult at the gate tower', 'done': 'tower_down', 'at': at('khwarazm', 'x')},
        {'text': 'Send in the battering ram from the workshop', 'done': 'gate_open', 'at': at('khwarazm', 'f')},
        {'text': 'Open both floodgates on the river', 'done': ['fg1', 'fg2'], 'at': at('khwarazm', '7', '8')},
        {'text': 'Report to the Mongol engineer by the bridge', 'done': 'flood', 'at': at('khwarazm', '9')}]},
    {'id': 'court', 'title': 'The Khan\'s Court', 'start': 'flood', 'steps': [
        {'text': 'Ride north to Karakorum and see Chinggis Khan', 'done': 'adv_ask', 'at': at('karakorum', 'y')},
        {'text': 'Find a Confucian scholar, a Muslim engineer and a Daoist', 'done': ['adv_conf', 'adv_eng', 'adv_dao'], 'at': at('karakorum', 'q', 'e', 'd')},
        {'text': 'Bring them to Chinggis Khan', 'done': 'adv_done', 'at': at('karakorum', 'y')},
        {'text': 'Help the policeman with the khan\'s law', 'done': 'law',
         'at': {'area': 'karakorum', 'ch': [{'ch': 'g', 'if': ['thief_on', '!thief_caught']}, 'p']}},
        {'text': 'Help the scribe check the new script', 'done': 'script', 'at': at('karakorum', 'x')},
        {'text': 'Speak with Chinggis Khan', 'done': 'east', 'at': at('karakorum', 'y')},
        {'text': 'Hear the messenger\'s news', 'done': 'kh_dead', 'at': at('karakorum', 'm')},
        {'text': 'Meet the new khagan', 'done': 'ogedei', 'at': at('karakorum', 'o')}]},
    {'id': 'winter', 'title': 'The Winter War', 'start': 'ogedei', 'steps': [
        {'text': 'Ride west to Russia and find Batu', 'done': 'batu1', 'at': at('rus', 'b')},
        {'text': 'Cross the frozen river to Novgorod on horseback', 'done': 'nevsky', 'at': at('rus', 'n')},
        {'text': 'Report to Batu', 'done': 'thaw', 'at': at('rus', 'b')},
        {'text': 'Wait out the spring thaw with Batu', 'done': 'kiev', 'at': at('rus', 'b')},
        {'text': 'Visit Saint Sophia in Kiev', 'done': 'sophia', 'at': at('rus', 'p')},
        {'text': 'Carry the khan\'s demands to King Bela', 'done': 'bela', 'at': at('rus', 'L')},
        {'text': 'Hear the news from Karakorum', 'done': 'ogedei_dead', 'at': at('rus', 'm')}]},
    {'id': 'peace', 'title': 'The Golden Platter', 'start': 'ogedei_dead', 'steps': [
        {'text': 'Find the merchant at the east end of the Silk Road', 'done': 'platter_try', 'at': at('silk', 'm')},
        {'text': 'Carry the golden platter to the western inn', 'done': 'platter_done',
         'at': {'area': 'silk', 'ch': [{'ch': 'n', 'if': ['platter_on']}, 'm']}},
        {'text': 'Find out what is wrong with the sick cavalryman', 'done': 'plague', 'at': at('silk', 'z')}]},
    {'id': 'travel', 'title': 'Travellers of the Road', 'start': 'ogedei_dead', 'steps': [
        {'text': 'Meet Kubilai, Marco Polo, Piano Carpini, Baibars and Ibn Battuta',
         'done': ['kubilai', 'polo', 'friar', 'baibars', 'battuta'], 'at': at('silk', 'D', 'p', 'f', 'B', 'b')}]},
    {'id': 'rift', 'title': 'Into the Rift', 'start': 'plague', 'steps': [
        {'text': 'Find more time shards (glowing scrolls and helpful people)', 'done': 'shards>=18'},
        {'text': 'Enter the rift by the western inn', 'done': 'never', 'at': at('silk', 'G')}]},
    {'id': 'hunt', 'title': 'Jebe\'s Question', 'start': 'hunt>=3', 'steps': [
        {'text': 'Answer Jebe\'s question by the north ford', 'done': 'jebe_test', 'at': at('steppe', 'j')}]},
    {'id': 'scholar', 'title': 'The Scholar of Samarkand', 'start': 'gate_open', 'steps': [
        {'text': 'Find the scholar inside Samarkand', 'done': 'scholar', 'at': at('khwarazm', 's')}]},
]


def check_text(obj, where='chapter'):
    """No em dashes or semicolons anywhere a player might read."""
    bad = []

    def walk(o, path):
        if isinstance(o, dict):
            for k, v in o.items():
                if k in ('map',):
                    continue
                walk(v, path + '.' + str(k))
        elif isinstance(o, list):
            for i, v in enumerate(o):
                walk(v, f'{path}[{i}]')
        elif isinstance(o, str):
            if '—' in o or '–' in o or ';' in o:
                bad.append((path, o))
    walk(obj, where)
    return bad


def main():
    areas = {'steppe': steppe(), 'khwarazm': khwarazm(), 'karakorum': karakorum(), 'rus': rus(), 'silk': silk()}
    problems = []
    for aid, a in areas.items():
        walk_extra = a.pop('_walk', [])
        rows = a['map']
        w = len(rows[0])
        if any(len(r) != w for r in rows):
            problems.append(f'{aid}: rows differ in length')
        # reachable with every story change made (doors open), from the start or the first exit
        flags = {k: True for k in ['tower_down', 'gate_open', 'kiev', 'winter2']}
        final = apply_changes(rows, a.get('changes', []), flags)
        start = find(final, '@')
        if not start:
            start = [find(final, list(a['exits'])[0])[0]]
        props = ''.join(k for k, v in a.get('props', {}).items() if v.get('solid'))
        seen = reach(final, start[0], props)
        need = []
        for ch in list(a.get('npcs', {})) + ['*', 'g', 'w', 'R', 'G', '%'] + list(a.get('exits', {})):
            for p in find(final, ch):
                ok = p in seen or any((p[0] + dx, p[1] + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                if not ok:
                    need.append((ch, p))
        if need:
            problems.append(f'{aid}: cannot reach {need}')
        n_scroll = sum(r.count('*') for r in rows)
        if n_scroll != len(a.get('scrolls', [])):
            problems.append(f'{aid}: {n_scroll} scroll spots but {len(a.get("scrolls", []))} scroll texts')
        for ch in a.get('npcs', {}):
            if ch in a.get('exits', {}) or ch in '.,:_~i-uaTWYMKFHJQPVOE&NRX@*wGckgR%' or ch in a.get('props', {}):
                problems.append(f'{aid}: npc key {ch} clashes with a tile, exit or prop')
            if not find(rows, ch):
                problems.append(f'{aid}: npc {ch} not on the map')
    for q in QUESTS:
        for st in q['steps']:
            a = st.get('at')
            if not a:
                continue
            for c in a['ch']:
                c = c if isinstance(c, str) else c['ch']
                if not find(areas[a['area']]['map'], c):
                    problems.append(f"quest step '{st['text']}' points to {c}, not on the {a['area']} map")
    shards = sum(sum(r.count('*') for r in a['map']) for a in areas.values())
    shards += len(re.findall(r'"shards": 1', json.dumps(areas)))
    chapter = {
        'id': 'ch3-mongol-empire',
        'title': 'Chapter 3: The Mongol Empire',
        'boss': {'name': 'The Black Death', 'hp': 2000, 'sprite': 'boss_plague'},
        'storyMusic': 'caravan',
        'vocab': [{'term': t, 'definition': d} for t, d in VOCAB],
        'timeline': [{'year': y, 'event': e} for y, e in TIMELINE],
        'regions': [{'term': t, 'region': r} for t, r in REGIONS],
        'causeEffect': [{'cause': c, 'effect': e} for c, e in CAUSE],
        'cutscenes': {'intro': INTRO},
        'world': {
            'scene': 'Ch3World', 'name': 'The Mongol Empire', 'start': 'steppe', 'shardsNeeded': 18, 'zoom': 1.5,
            'music': 'caravan', 'gateAt': 'the western inn on the Silk Road',
            'intro': 'Find 18 time shards to open the rift. Start with Temujin on the big felt carpet south of the camp. Press J for your journal.',
            'quests': QUESTS, 'areas': areas,
        },
    }
    # study list limits
    for v in VOCAB:
        if len(v[0]) > 24 or len(v[1]) > 75 or v[0].lower() in v[1].lower():
            problems.append(f'vocab too long or repeats its term: {v}')
    for y, e in TIMELINE:
        if len(e) > 34:
            problems.append(f'timeline event too long: {e}')
    if len({y for y, e in TIMELINE}) != len(TIMELINE):
        problems.append('timeline years must be unique')
    for t, r in REGIONS:
        if len(t) > 26 or len(r) > 16:
            problems.append(f'region too long: {t} {r}')
    for c, e in CAUSE:
        if len(c) > 62 or len(e) > 75:
            problems.append(f'cause/effect too long: {c} | {e}')
    problems += [f'text: {p} {s[:60]}' for p, s in check_text(chapter)]
    for p in problems:
        print('PROBLEM', p)
    out = os.path.join(ROOT, 'data', 'chapters', 'ch3-mongol-empire.json')
    with open(out, 'w') as f:
        json.dump(chapter, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print(f'wrote {out}: {len(areas)} areas, {shards} shards to find, {len(problems)} problems')
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
