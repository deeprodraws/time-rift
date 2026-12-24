"""Builds data/chapters/ch2-global-1200.json for Chapter 2 (Stearns ch 2,
"The Global System around 1200 C.E.").

Every place, person and fact here comes from the chapter text. The town maps
come from towns.json (written by towns.py). Run from the repo root:

    python3 tools/ch2/build_ch2.py
"""
import json, os, random, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TOWNS = json.load(open(os.path.join(ROOT, 'assets/ch2/towns.json')))
SEA = json.load(open(os.path.join(ROOT, 'assets/ch2/sea.json')))
NEED = 10   # shards to open the rift (6 scrolls + 7 quest shards are out there)

# ---------------------------------------------------------------- cast
# Chapter people drawn by core/people.js (makePerson). Keys start c2_.
cast = {
    # Zenj coast
    'c2_official': {'skin': 'dark', 'robe': '#f1ece0', 'hat': 'cap', 'hatCol': '#c8262c', 'trim': '#e8b84a', 'beard': '#2a1c18', 'item': 'scroll'},
    'c2_ivory': {'skin': 'brown', 'robe': '#2f7d6d', 'hat': 'turban', 'hatCol': '#f1ece0', 'sash': '#e8b84a', 'beard': '#2a1c18', 'item': 'tray'},
    'c2_gems': {'skin': 'dark', 'robe': '#8e3fa8', 'hat': 'scarf', 'hatCol': '#f4d03f', 'trim': '#f4d03f'},
    'c2_captain': {'skin': 'brown', 'tunic': '#3f6fa8', 'legs': '#f1ece0', 'hat': 'turban', 'hatCol': '#c8262c', 'beard': '#3a2a20', 'sash': '#c8262c', 'item': 'staff'},
    'c2_bantu': {'skin': 'dark', 'tunic': '#b5652b', 'legs': '#5a3a22', 'sash': '#f4d03f', 'item': 'staff'},
    'c2_grandma': {'skin': 'dark', 'robe': '#d9532b', 'hat': 'scarf', 'hatCol': '#2f7d6d', 'trim': '#2f7d6d', 'hair': '#d8d8d8'},
    'c2_kid': {'skin': 'dark', 'tunic': '#f4d03f', 'legs': '#3f6fa8'},
    # Hangzhou
    'c2_examiner': {'skin': 'fair', 'robe': '#7a1f2b', 'hat': 'kanmuri', 'hatCol': '#1a1a1a', 'beard': '#d8d8d8', 'beard2': 1, 'collar': '#e8b84a', 'item': 'scroll'},
    'c2_porcelain': {'skin': 'fair', 'robe': '#3f6fa8', 'hat': 'cap', 'hatCol': '#1a1a1a', 'moustache': '#1a1a1a', 'item': 'tray'},
    'c2_printer': {'skin': 'fair', 'tunic': '#5a5a66', 'legs': '#2a2a3a', 'hat': 'topknot', 'hair': '#1a1a1a', 'item': 'book'},
    'c2_compass': {'skin': 'fair', 'robe': '#2f7d6d', 'hat': 'brim', 'hatCol': '#c79a2e', 'item': 'tray'},
    'c2_tea': {'skin': 'fair', 'robe': '#b5652b', 'hat': 'topknot', 'hair': '#1a1a1a', 'trim': '#f1ece0'},
    'c2_scholar': {'skin': 'fair', 'robe': '#1f3f6f', 'hat': 'kanmuri', 'hatCol': '#1a1a1a', 'collar': '#f1ece0', 'item': 'book'},
    'c2_guard': {'skin': 'fair', 'tunic': '#7a1f2b', 'legs': '#2a2a3a', 'hat': 'helmet', 'armor': '#6a6a74', 'item': 'sword'},
    # Baghdad
    'c2_caliph': {'skin': 'tan', 'robe': '#1a1a1a', 'hat': 'turban', 'hatCol': '#1a1a1a', 'trim': '#e8b84a', 'beard': '#3a2a20', 'beard2': 1},
    'c2_seljuk': {'skin': 'tan', 'tunic': '#2f7d6d', 'legs': '#5a3a22', 'hat': 'fur', 'hatCol': '#6a4a2a', 'moustache': '#2a1c18', 'boots': '#3a2a20', 'item': 'sword'},
    'c2_doctor': {'skin': 'tan', 'robe': '#f1ece0', 'hat': 'turban', 'hatCol': '#3f6fa8', 'beard': '#5a4a40', 'item': 'book'},
    'c2_numscholar': {'skin': 'tan', 'robe': '#3f6fa8', 'hat': 'turban', 'hatCol': '#f1ece0', 'beard': '#d8d8d8', 'item': 'scroll'},
    'c2_rugmaker': {'skin': 'tan', 'tunic': '#c8262c', 'legs': '#2a2a3a', 'hat': 'cap', 'hatCol': '#f1ece0', 'beard': '#2a1c18'},
    'c2_tapestry': {'skin': 'tan', 'robe': '#5a3a6a', 'hat': 'cap', 'hatCol': '#2a2a3a', 'beard': '#3a2a20', 'beard2': 1, 'item': 'scroll'},
    'c2_textile': {'skin': 'tan', 'robe': '#6a8a3a', 'hat': 'hood', 'hatCol': '#4a5a2a', 'beard': '#3a2a20'},
    'c2_translator': {'skin': 'tan', 'robe': '#8a6a3a', 'hat': 'turban', 'hatCol': '#e8b84a', 'item': 'book'},
    # Sind
    'c2_holyman': {'skin': 'brown', 'robe': '#e8802e', 'hat': 'longhair', 'hair': '#2a1c18', 'beard': '#5a4a40', 'beard2': 1, 'item': 'staff'},
    'c2_sufi': {'skin': 'tan', 'robe': '#6a5a4a', 'hat': 'turban', 'hatCol': '#2f7d6d', 'beard': '#d8d8d8', 'beard2': 1},
    'c2_turk': {'skin': 'tan', 'tunic': '#7a1f2b', 'legs': '#2a2a3a', 'hat': 'turban', 'hatCol': '#f1ece0', 'moustache': '#2a1c18', 'boots': '#3a2a20', 'item': 'sword'},
    'c2_cotton': {'skin': 'brown', 'robe': '#f1ece0', 'hat': 'pagri', 'hatCol': '#c8262c', 'moustache': '#1a1a1a'},
    'c2_mathematician': {'skin': 'brown', 'robe': '#f4d03f', 'hair': '#1a1a1a', 'sash': '#c8262c', 'item': 'scroll'},
    'c2_villager': {'skin': 'brown', 'tunic': '#f1ece0', 'legs': '#f1ece0', 'hat': 'pagri', 'hatCol': '#e8b84a', 'item': 'staff'},
    # Constantinople
    'c2_stamps': {'skin': 'fair', 'robe': '#5a2a7a', 'hat': 'cap', 'hatCol': '#e8b84a', 'trim': '#e8b84a', 'beard': '#5a4a40', 'item': 'scroll'},
    'c2_clerk1': {'skin': 'fair', 'robe': '#3f6fa8', 'hat': 'cap', 'hatCol': '#2a2a3a', 'item': 'book'},
    'c2_clerk2': {'skin': 'fair', 'robe': '#6a8a3a', 'hat': 'cap', 'hatCol': '#2a2a3a', 'beard': '#3a2a20', 'item': 'book'},
    'c2_icon': {'skin': 'fair', 'robe': '#1a1a2a', 'hat': 'hood', 'hatCol': '#1a1a2a', 'beard': '#5a4a40', 'beard2': 1, 'item': 'brush'},
    'c2_greekfire': {'skin': 'fair', 'tunic': '#c8262c', 'legs': '#5a3a22', 'hat': 'cap', 'hatCol': '#3f6fa8', 'beard': '#3a2a20'},
    'c2_venetian': {'skin': 'fair', 'robe': '#c8262c', 'hat': 'cap', 'hatCol': '#7a1f2b', 'trim': '#e8b84a'},
    'c2_carpet': {'skin': 'tan', 'tunic': '#e8b84a', 'legs': '#5a3a22', 'hat': 'cap', 'hatCol': '#c8262c', 'moustache': '#2a1c18'},
    'c2_rus': {'skin': 'pale', 'tunic': '#6a4a2a', 'legs': '#3a3a44', 'hat': 'fur', 'hatCol': '#8a6a4a', 'beard': '#c79a2e', 'beard2': 1, 'boots': '#3a2a20'},
    'c2_wallguard': {'skin': 'fair', 'tunic': '#3f6fa8', 'legs': '#3a3a44', 'hat': 'helmet', 'armor': '#8a8a94', 'item': 'staff'},
    # Mali
    'c2_imam': {'skin': 'dark', 'robe': '#f1ece0', 'hat': 'turban', 'hatCol': '#f1ece0', 'beard': '#d8d8d8', 'beard2': 1, 'item': 'book'},
    'c2_goldtrader': {'skin': 'dark', 'robe': '#2f7d6d', 'hat': 'cap', 'hatCol': '#e8b84a', 'trim': '#e8b84a', 'item': 'tray'},
    'c2_salttrader': {'skin': 'brown', 'robe': '#3f6fa8', 'hat': 'turban', 'hatCol': '#1f3f6f', 'item': 'staff'},
    'c2_smith': {'skin': 'dark', 'tunic': '#5a3a22', 'legs': '#3a2a20', 'vest': '#3a2a20', 'item': 'hammer'},
    'c2_griot': {'skin': 'dark', 'robe': '#c8262c', 'hat': 'cap', 'hatCol': '#f4d03f', 'trim': '#f4d03f', 'beard': '#d8d8d8'},
    'c2_dates': {'skin': 'dark', 'robe': '#e8802e', 'hat': 'scarf', 'hatCol': '#8e3fa8', 'item': 'tray'},
    'c2_traveller': {'skin': 'tan', 'robe': '#8a7a6a', 'hat': 'turban', 'hatCol': '#f1ece0', 'beard': '#3a2a20', 'item': 'staff'},
}

# ---------------------------------------------------------------- people
def T(*lines, **kw):
    d = {'lines': list(lines)}
    d.update(kw)
    return d

def quiz(kind, count, win_lines, win_do, lose_lines):
    return {'kind': kind, 'count': count, 'win': {'lines': win_lines, 'do': win_do}, 'lose': {'lines': lose_lines}}

PEP = {}

PEP['zenj'] = {
    '1': {'name': 'Town Official', 'sprite': 'c2_official', 'talk': [
        T("Welcome to the Zenj coast. That is what the Arabs call us.",
          "Our rulers use Islamic ceremonies and Islamic law, like the great cities of the Abbasid caliphate. Most people in town are not Muslim, though.",
          "Ships come here from Arabia, the Persian Gulf and India. Lately even from Malaya and China. Trade is everything.",
          if_=['!met_official'], mark=True, do={'set': ['met_official']}),
        T("A sharp visitor is a welcome visitor. Let me see how much you know about the world beyond our harbor.",
          if_=['met_official', '!official_quiz'], mark=True,
          quiz=quiz('region', 2, ["Very good. Take this blessing for the sea."],
                    {'set': ['official_quiz'], 'charge': 12, 'note': "The Swahili towns drew their buildings, ceremonies and legal codes from Islamic models in the Abbasid world, though most townspeople were not Muslim."},
                    ["Not quite. Walk the market and come back."])),
        T("Our language is Swahili. It means coastal. A good name for a town that lives off its harbor."),
    ]},
    '2': {'name': 'Ivory Merchant', 'sprite': 'c2_ivory', 'talk': [
        T("Ivory! The finest tusks on the coast, carried down from the interior.",
          "Buyers in China want ivory. And I want Chinese porcelain. You see where this is going.",
          "Take this tusk east to Hangzhou in Song China. Trade it for porcelain and bring it back to me. I will make the trip worth your while.",
          if_=['!ivory_start'], mark=True, do={'set': ['ivory_start', 'has_ivory']}),
        T("The porcelain merchant has a stall in the Hangzhou market. Sail east, and mind the monsoon.",
          if_=['has_ivory']),
        T("Porcelain from China! Look at that glaze. Everyone wants it, from here to the Persian Gulf.",
          "A deal is a deal. Here, for your trouble.",
          if_=['has_porcelain', '!ivory_done'], mark=True,
          do={'set': ['ivory_done'], 'clear': ['has_porcelain'], 'shards': 1,
              'note': "The Zenj coast traded with Arabia, the Persian Gulf and India, and by the 1200s with Malaya and China. Its towns exported gold, ivory and precious stones."}),
        T("Gold, ivory and precious stones leave this coast on every dhow. That is how a little harbor town gets rich."),
    ]},
    '3': {'name': 'Gem Seller', 'sprite': 'c2_gems', 'talk': [
        T("Precious stones! Gold! The prettiest things on the whole coast. Apart from me.",
          "Ships from Arabia, Persia and India all stop here. I have learned to haggle in every language they speak. Mostly the word for no."),
    ]},
    '4': {'name': 'Dhow Captain', 'sprite': 'c2_captain', 'talk': [
        T("That is my dhow out there. Small, but she has crossed to India more times than I can count.",
          "Talk to the ivory merchant in the market first. He has a job for us.",
          if_=['!ivory_start'], mark=True),
        T("The monsoon is our master. In winter it blows out to sea. In summer it blows back toward the land.",
          "Our sail is a triangle, a lateen sail. It lets us zigzag into the wind. Square-rigged ships cannot do that.",
          "Walk to the end of the pier when you are ready to sail."),
    ]},
    '5': {'name': 'Trader from the Interior', 'sprite': 'c2_bantu', 'talk': [
        T("I came down from the interior, many days' walk inland. My people speak Bantu.",
          "Here on the coast they mix it with Arabic and call it Swahili. I understand half of what they say. The rude half, mostly.",
          "Ivory and gold come down to the coast with traders like me. So do captives, sold as slaves by the coast merchants. Not everything on this coast is something to be proud of."),
    ]},
    '6': {'name': 'Grandmother', 'sprite': 'c2_grandma', 'talk': [
        T("In my family, everything passes through the mothers. That is the Bantu way, and most people in this town are Bantu.",
          "The Muslim merchant families pass things through the fathers. Two kinds of family, side by side in one town.",
          if_=['!met_grandma'], do={'set': ['met_grandma']}),
        T("You look like a traveller who listens. Let us see if you listened.",
          if_=['met_grandma', '!grandma_quiz'], mark=True,
          quiz=quiz('cause', 2, ["Good child. Here, take this, and eat something before you sail."],
                    {'set': ['grandma_quiz'], 'charge': 12}, ["Hmm. Sit down and think a little longer."])),
        T("My grandson speaks Arabic words and Bantu words in the same sentence. Then he says the sentence is mine."),
    ]},
    '7': {'name': 'Kid', 'sprite': 'c2_kid', 'talk': [
        T("Did you know Swahili means coastal? It is half Arabic and half Bantu.",
          "My teacher says that makes me twice as clever. My sister says it makes me twice as loud."),
    ]},
}

PEP['hangzhou'] = {
    '1': {'name': 'Chief Examiner', 'sprite': 'c2_examiner', 'talk': [
        T("Halt. This is the examination hall. Young men sit here and write answers on the works of Confucius.",
          "Pass, and you join the scholar-gentry who run the empire. Foreigners call us mandarins.",
          "Just learning to read takes years of school. Our writing has thousands of characters. Still, you want to try? Very well.",
          if_=['!exam_done'], mark=True,
          quiz=quiz('vocab', 3, ["Hm. Not bad for a sailor. You pass."],
                    {'set': ['exam_done'], 'shards': 1,
                     'note': "Song China chose officials by rigorous civil service exams. Those who passed were the scholar-gentry, often called mandarins."},
                    ["Fail. Go home and read some more."])),
        T("The Song emperors trust scholars more than generals. Some say that is our weakness. Those people did not pass the exam."),
    ]},
    '2': {'name': 'Porcelain Merchant', 'sprite': 'c2_porcelain', 'talk': [
        T("Is that ivory from the Zenj coast? I will take it. In return, the finest porcelain in the world.",
          "Carry it gently. Foreigners will pay anything for Chinese porcelain, silk and tea. That is why China sells far more than it buys.",
          if_=['has_ivory'], mark=True,
          do={'set': ['porcelain_got', 'has_porcelain'], 'clear': ['has_ivory'],
              'note': "Foreign demand for Chinese silk, tea and fine porcelain gave Song China a large trade surplus."}),
        T("Porcelain! Silk! Merchants come over the Silk Road and across the sea just to see my stall.",
          if_=['!porcelain_got']),
        T("Your ivory sold in an hour. Come back with more and I will make you rich. Well, richer."),
    ]},
    '3': {'name': 'Printer', 'sprite': 'c2_printer', 'talk': [
        T("Moveable type! Each character is its own little block. Set them in a row, ink them, and print page after page.",
          "The trouble is we have thousands of characters. My workshop is mostly very small boxes."),
    ]},
    '4': {'name': 'Compass Seller', 'sprite': 'c2_compass', 'talk': [
        T("Compasses! Ship captains use them to find their way at sea.",
          "Also kites, wheelbarrows and horse collars. We invent things the way other people sneeze.",
          "Gunpowder is not for sale. The guards get nervous."),
    ]},
    '5': {'name': 'Tea Seller', 'sprite': 'c2_tea', 'talk': [
        T("Tea, friend? Foreign merchants cannot get enough of it.",
          "The Daoists say to live simply and enjoy nature. I say enjoy nature with a hot cup in your hand."),
    ]},
    '6': {'name': 'Scholar-Official', 'sprite': 'c2_scholar', 'talk': [
        T("I passed the exams on my third try. Now I am an official. My mother tells everyone. Every day.",
          "We study Confucius to learn how to govern. Some of us also read the Daoists and the Buddhist teachers.",
          if_=['!met_scholar'], do={'set': ['met_scholar']}),
        T("Shall we test you the way I was tested? Only two questions. I am feeling generous.",
          if_=['met_scholar', '!scholar_quiz'], mark=True,
          quiz=quiz('cause', 2, ["Excellent reasoning. You would make a fine official."],
                    {'set': ['scholar_quiz'], 'charge': 12}, ["Hm. The exam hall would eat you alive."])),
        T("Even the great Confucian thinker Xunzi wrote about war. We read him. We just prefer not to do it."),
    ]},
    '7': {'name': 'Worried Guard', 'sprite': 'c2_guard', 'talk': [
        T("You came by sea? Good. The north is not safe.",
          "The Jurchens took our northern lands and pushed the Song court south to the Yangzi basin. Tangut tribes hold a kingdom near the Great Wall.",
          "And now travellers talk about new riders on the steppe. Mongols. I do not like the sound of that."),
    ]},
    '8': {'name': 'Buddhist Monk', 'sprite': 'monk', 'talk': [
        T("Buddhism came to China from India a long time ago. Now it feels as Chinese as the hills.",
          "Confucius tells you how to behave. The Daoists tell you to enjoy nature. The Buddha tells you not to worry so much. Between the three, we are doing fine."),
    ]},
}

PEP['baghdad'] = {
    '1': {'name': 'The Caliph', 'sprite': 'c2_caliph', 'talk': [
        T("I am the caliph, ruler of all the faithful. Officially.",
          "In truth the Seljuk sultan over there makes the decisions. Before him it was the Buyids. I mostly wave from the balcony.",
          "Please do not tell him I said that."),
    ]},
    '2': {'name': 'Seljuk Sultan', 'sprite': 'c2_seljuk', 'talk': [
        T("We Seljuks are Turks. We took over the Abbasid state and kept the caliph on his throne. It looks good for everyone.",
          "We hold eastern Anatolia too, right on the edge of Byzantium.",
          if_=['!met_seljuk'], do={'set': ['met_seljuk']}),
        T("A sultan must know his world. Do you? Two questions.",
          if_=['met_seljuk', '!seljuk_quiz'], mark=True,
          quiz=quiz('region', 2, ["Hah. You would make a decent vizier."],
                    {'set': ['seljuk_quiz'], 'charge': 12}, ["No. Go and learn your maps."])),
        T("The caliph prays. I rule. It is a good arrangement. For me."),
    ]},
    '3': {'name': 'Hospital Doctor', 'sprite': 'c2_doctor', 'talk': [
        T("Welcome to the hospital of Baghdad. Cities from the Mediterranean all the way to China build hospitals copied from ours and the ones in Cairo.",
          "We test things here. Experiments, we call them. Mostly on medicine. Occasionally on my assistant.",
          if_=['!doctor_quiz'], mark=True,
          quiz=quiz('timeline', 2, ["Healthy mind. Keep it that way."],
                    {'set': ['doctor_quiz'], 'charge': 12,
                     'note': "Hospitals in Baghdad and Cairo were models for those in cities from the Mediterranean to China."},
                    ["Your timeline needs medicine. Come back later."])),
        T("Wash your hands before you sail. Doctor's orders."),
    ]},
    '4': {'name': 'Scholar of the Stars', 'sprite': 'c2_numscholar', 'talk': [
        T("Is that a scroll from India? Let me see. Ah! This is how the Hindu scholars write their numbers!",
          "With these I can finish my star tables in half the time. My students will spread them everywhere.",
          "The Christians in the West will probably call them Arabic numerals. Funny, since they came from India.",
          if_=['has_numerals', '!numerals_done'], mark=True,
          do={'set': ['numerals_done'], 'clear': ['has_numerals'], 'shards': 1,
              'note': "Indian scholars shared their Hindu numbering system with Abbasid scholars. It reached the Christian West as Arabic numerals."}),
        T("I work on trigonometry, star tables and better maps. Europe and China both want our maps.",
          "But writing large numbers is a pain. I hear the scholars of India have a cleverer way. If only someone would bring it here.",
          if_=['!numerals_done']),
        T("With Indian numbers my star tables go twice as fast. My students are twice as unhappy."),
    ]},
    '5': {'name': 'Rug Maker', 'sprite': 'c2_rugmaker', 'talk': [
        T("My rugs sell from Venice to China. Every knot tied by hand.",
          "My neighbors are a Jewish tapestry merchant and a Christian textile trader. In Baghdad we work side by side. Business is business."),
    ]},
    '6': {'name': 'Tapestry Merchant', 'sprite': 'c2_tapestry', 'talk': [
        T("The caliphs treat Jews and Christians as people of the book. We are protected, and we trade.",
          "My cousin works with Muslim scholars to put old Greek books into Latin. Someday Christian Europe will read them and act like it found them all by itself."),
    ]},
    '7': {'name': 'Textile Trader', 'sprite': 'c2_textile', 'talk': [
        T("Silk Road merchants come here from China. Sea traders come up from India and Southeast Asia. Everyone ends up in Baghdad sooner or later.",
          if_=['!met_textile'], do={'set': ['met_textile']}),
        T("Two questions, and if you get them right I will give you a trader's luck.",
          if_=['met_textile', '!textile_quiz'], mark=True,
          quiz=quiz('vocab', 2, ["Sharp! Fair winds to you."],
                    {'set': ['textile_quiz'], 'charge': 12}, ["Ah, a pity. Try again later."])),
        T("Muslim, Jewish and Christian weavers, all in one city. Our cloth is better for it."),
    ]},
    '8': {'name': 'Translator', 'sprite': 'c2_translator', 'talk': [
        T("Jewish and Muslim scholars work together here and in Egypt. We turn the old Greek texts into Latin.",
          "One day those books will help wake up Christian Europe. You are welcome, Europe."),
    ]},
}

PEP['sind'] = {
    '1': {'name': 'Hindu Holy Man', 'sprite': 'c2_holyman', 'talk': [
        T("Listen. I sing the sacred songs in the language people speak at home, so everyone can understand.",
          "The Sufi saint across the square does the same. Some days we sing together. The crowd cannot tell where his songs end and mine begin.",
          if_=['!heard_hindu'], mark=True, do={'set': ['heard_hindu']}),
        T("You have heard us both. Now tell me what you have learned on your travels.",
          if_=['heard_hindu', 'heard_sufi', '!music_done'], mark=True,
          quiz=quiz('region', 2, ["You listen well. The songs go with you."],
                    {'set': ['music_done'], 'shards': 1,
                     'note': "In India, Sufi saints and Hindu holy men shared philosophy, poetry and sacred music in the regional languages people spoke."},
                    ["Not yet. Listen a little longer."])),
        T("Go and hear the Sufi too, then come back to me.", if_=['!heard_sufi']),
        T("Philosophy, poetry, music. Sometimes all three in one song."),
    ]},
    '2': {'name': 'Sufi Saint', 'sprite': 'c2_sufi', 'talk': [
        T("I came to India the same way Islam reached Malaya and Java. On a dhow.",
          "We Sufis teach with poetry and music. Many Hindus come to listen. I go and listen to them too.",
          if_=['!heard_sufi'], mark=True, do={'set': ['heard_sufi']}),
        T("You have heard us both. Now tell me what you have learned on your travels.",
          if_=['heard_hindu', 'heard_sufi', '!music_done'], mark=True,
          quiz=quiz('region', 2, ["You listen well. The songs go with you."],
                    {'set': ['music_done'], 'shards': 1,
                     'note': "In India, Sufi saints and Hindu holy men shared philosophy, poetry and sacred music in the regional languages people spoke."},
                    ["Not yet. Listen a little longer."])),
        T("Go and hear the holy man at the temple too, then come back.", if_=['!heard_hindu']),
        T("A song travels further than a sword."),
    ]},
    '3': {'name': 'Turkish Official', 'sprite': 'c2_turk', 'talk': [
        T("This land belongs to the Delhi sultanate now, from Sind in the west to Bengal in the east.",
          "The Hindu rajas never joined forces against us, so they fell one by one.",
          "Funny thing, though. We came to rule India, and now half of us dress and live like Indians. The high-caste Hindus still will not eat with us."),
    ]},
    '4': {'name': 'Cotton Seller', 'sprite': 'c2_cotton', 'talk': [
        T("Fine cotton cloth, for the dhows! Captains carry it all across the Arabian Sea.",
          "Feel that. Softer than a sultan's pillow. I would know. I sold him the pillow."),
    ]},
    '5': {'name': 'Mathematician', 'sprite': 'c2_mathematician', 'talk': [
        T("A traveller! Have you seen how we Hindus write numbers? It is quicker and cleverer than any other way.",
          "The scholars of Baghdad keep asking about it. Take this scroll to them. Numbers should travel.",
          if_=['!has_numerals', '!numerals_done'], mark=True, do={'set': ['has_numerals']}),
        T("Take the scroll to the scholar of the stars in Baghdad. Sail west, then up the Persian Gulf.",
          if_=['has_numerals']),
        T("Numbers travel faster than armies. Mine went to Baghdad on a dhow."),
    ]},
    '6': {'name': 'Villager', 'sprite': 'c2_villager', 'talk': [
        T("Turks rule in Delhi now. Out here, life goes on. We plant, we harvest, we listen to the singers.",
          "The old people say the steppe riders will never reach India. The mountains are too high, they say."),
    ]},
}

PEP['constantinople'] = {
    '1': {'name': 'Chief of the Office of Stamps', 'sprite': 'c2_stamps', 'talk': [
        T("A visitor! You wish to trade in Constantinople? Wonderful.",
          "You will need a permit. For a permit you need three stamps. One from each clerk beside me, and one from the guard at the land walls.",
          "Some people call our way of doing things byzantine. We call it thorough.",
          if_=['!stamps_start'], mark=True, do={'set': ['stamps_start']}),
        T("Three stamps! In the right order? It does not matter. Nobody checks the order. Here is your permit.",
          if_=['stamp1', 'stamp2', 'stamp3', '!stamps_done'], mark=True,
          do={'set': ['stamps_done'], 'shards': 1,
              'note': "Byzantium ran a huge, complicated bureaucracy. That is where the word byzantine, meaning tangled and slow, comes from."}),
        T("Three stamps. Two clerks beside me, one guard at the walls. Then come back.",
          if_=['!stamps_done']),
        T("The empire sits between three continents. Everything passes through here, and everything needs a stamp."),
    ]},
    '2': {'name': 'Clerk', 'sprite': 'c2_clerk1', 'talk': [
        T("Stamp? Of course. First, a short form. By form I mean a question.",
          if_=['stamps_start', '!stamp1'], mark=True,
          quiz=quiz('vocab', 1, ["Correct. Stamp!"], {'set': ['stamp1']}, ["Incorrect. Please queue again."])),
        T("Next!"),
    ]},
    '3': {'name': 'Clerk', 'sprite': 'c2_clerk2', 'talk': [
        T("The second stamp. Answer this question about dates. We love dates here. Mostly the ones on forms.",
          if_=['stamps_start', '!stamp2'], mark=True,
          quiz=quiz('timeline', 1, ["Correct. Stamp!"], {'set': ['stamp2']}, ["Incorrect. Please queue again."])),
        T("I have stamped four hundred forms today. My hand has its own bureaucracy now."),
    ]},
    '4': {'name': 'Icon Painter', 'sprite': 'c2_icon', 'talk': [
        T("Icons. Holy pictures of Christ and the saints. They sell to Russia, Greece and the Balkans faster than I can paint them.",
          "Since the split with Rome, our Orthodox church follows the patriarch here. The Latin church follows the pope. We even argue about what bread to use in communion."),
    ]},
    '5': {'name': 'Fleet Sailor', 'sprite': 'c2_greekfire', 'talk': [
        T("See those warships? They spray Greek fire, flames shot right at the enemy. No fleet has taken this city.",
          if_=['!met_sailor'], do={'set': ['met_sailor']}),
        T("Want to try your luck against a sailor's questions? Two of them.",
          if_=['met_sailor', '!sailor_quiz'], mark=True,
          quiz=quiz('cause', 2, ["Ha! You would survive on my ship."],
                    {'set': ['sailor_quiz'], 'charge': 12}, ["Overboard! Try again later."])),
        T("Walls on land, fire at sea. Constantinople does not like visitors with swords."),
    ]},
    '6': {'name': 'Venetian Merchant', 'sprite': 'c2_venetian', 'talk': [
        T("Venice used to belong to this empire. Now we are its biggest trade rival, and we are winning.",
          "Between you and me, I would not cry if someone knocked this city down a peg. Bad for them. Good for Venice."),
    ]},
    '7': {'name': 'Market Seller', 'sprite': 'c2_carpet', 'talk': [
        T("Carpets, linen, silk, incense and amphora jars! All made right here in Constantinople.",
          "Europe, Asia and Africa all meet at this stall. Mostly to argue about the price."),
    ]},
    '8': {'name': "Visitor from Rus'", 'sprite': 'c2_rus', 'talk': [
        T("I came down the rivers from Rus'. My grandfathers were Viking traders. Furs, beeswax, and slaves.",
          "Our prince Vladimir made us all Christians, the Byzantine way. Now we copy their churches, their chants and their laws, and we write in the Cyrillic alphabet.",
          "We even copied their bureaucracy. A smaller one, thank goodness."),
    ]},
    '9': {'name': 'Wall Guard', 'sprite': 'c2_wallguard', 'talk': [
        T("The third stamp? That is the Gate Stamp. I keep it out here at the walls. Tell me something first.",
          if_=['stamps_start', '!stamp3'], mark=True,
          quiz=quiz('region', 1, ["Fine. Stamp!"], {'set': ['stamp3']}, ["Wrong. The walls have heard better answers."])),
        T("Three rows of walls. Nobody has broken through in centuries. Nobody from outside, anyway."),
    ]},
}

PEP['mali'] = {
    '1': {'name': 'Imam', 'sprite': 'c2_imam', 'talk': [
        T("Welcome to the mosque. Its walls are wood and beaten clay, like the great walls of Djenne.",
          "Islam came to us across the desert, from Egypt and the Maghrib, with the traders.",
          "Our king is seen as divine, as kings were here long before Islam. But his court follows Muslim ways. We keep both."),
    ]},
    '2': {'name': 'Gold Trader', 'sprite': 'c2_goldtrader', 'talk': [
        T("Salt! From the desert! Here, gold from the rainforest in the south. A fair trade.",
          if_=['has_salt', '!gold_done'], mark=True,
          do={'set': ['gold_done'], 'clear': ['has_salt'], 'shards': 1,
              'note': "West African kingdoms traded gold from the southern rainforest for salt and dates carried by caravans across the Sahara."}),
        T("Gold, straight from the rainforest to the south. I only trade it for salt. Everyone needs salt, and nobody here has any.",
          if_=['!gold_done']),
        T("The caravans take our gold north across the Sahara. Everyone wants it."),
    ]},
    '3': {'name': 'Salt Trader', 'sprite': 'c2_salttrader', 'talk': [
        T("This salt crossed the Sahara by camel, oasis to oasis. Take a slab to the gold trader and watch his face light up.",
          "Pay me back with a good story some day.",
          if_=['!salt_got'], mark=True, do={'set': ['salt_got', 'has_salt']}),
        T("Salt and dates go south. Gold goes north. Ghana once ruled this trade from the desert oases."),
    ]},
    '4': {'name': 'Blacksmith', 'sprite': 'c2_smith', 'talk': [
        T("Iron, fire, hammer. Blacksmiths are the most valued craftsmen in these lands.",
          if_=['!met_smith'], do={'set': ['met_smith']}),
        T("A smith tests metal. Let me test you. Two questions.",
          if_=['met_smith', '!smith_quiz'], mark=True,
          quiz=quiz('cause', 2, ["Strong. Good metal in you."],
                    {'set': ['smith_quiz'], 'charge': 12}, ["Soft. Back in the fire with you."])),
        T("Clang. Clang. Sorry, did you say something?"),
    ]},
    '5': {'name': 'Griot', 'sprite': 'c2_griot', 'talk': [
        T("I am a griot. I keep the memory of Mali in songs, and I advise the king.",
          "Shall I sing of Sundiata, the Lion Prince of the Keita clan, who united Mali? First answer my questions. A good listener earns a good song.",
          if_=['!griot_done'], mark=True,
          quiz=quiz('mixed', 3, ["Then hear it. Sundiata, the Lion Prince, joined the clans together and made one great state. That state became the Mali Empire."],
                    {'set': ['griot_done'], 'shards': 1,
                     'note': "Sundiata, the Lion Prince of the Keita clan, created the unified state that became the Mali Empire. Griots kept his story alive in song."},
                    ["You were not listening. Griots always know."])),
        T("A people without a griot forgets who it is."),
    ]},
    '6': {'name': 'Dates Seller', 'sprite': 'c2_dates', 'talk': [
        T("Dates! Sweet desert dates! The caravans bring them south and trade them for gold.",
          "Try one. First one is free. The second one costs a little gold."),
    ]},
    '7': {'name': 'Traveller from Later', 'sprite': 'c2_traveller', 'talk': [
        T("I am... from later. The rift threw me here.",
          "In my time a famous Muslim traveller named Ibn Battuta writes about Mali. He praises how safe it is, and the skill of its craftsmen, especially the blacksmiths.",
          "Do not ask me how I know. Time is confusing."),
    ]},
}

SCROLLS = {
    'zenj': ["Arabs called the East African trading coast Zenj. Its towns exported gold, ivory and precious stones, and slaves taken from the Bantu peoples of the interior."],
    'hangzhou': ["Song China gave the world horse collars, wheelbarrows, kites, paper, porcelain, compasses, gunpowder and moveable type. It also had acupuncture and a calendar of 365 and a half days."],
    'baghdad': ["The Abbasid caliphate lasted for centuries while its caliphs became puppets of Buyid and then Seljuk overlords. Slave soldiers rioted in the towns and peasants rebelled."],
    'sind': ["Muslim rule spread in India after the armies of a Turkish slave dynasty pushed in from Afghanistan at the end of the 10th century. Its sultans built the Delhi sultanate."],
    'constantinople': ["In 1054 the Latin church of Rome and the Orthodox church of Constantinople split apart. They argued over many things, even what sort of bread to use in communion."],
    'mali': ["Mali blended African and Islamic ways. The idea of the ruler as divine was African. The court rituals and the religion of the elite were Muslim."],
}

AREAS = {
    'zenj': dict(name='The Zenj Coast', sub='Swahili trading towns, East Africa', birds={'sprite': 'gull', 'n': 5}),
    'hangzhou': dict(name='Hangzhou', sub='Southern Song China', birds={'sprite': 'pigeon', 'n': 4}),
    'baghdad': dict(name='Baghdad', sub='Abbasid caliphate', birds={'sprite': 'pigeon', 'n': 6}),
    'sind': dict(name='Sind', sub='Delhi sultanate, India', birds={'sprite': 'parrot', 'n': 5}),
    'constantinople': dict(name='Constantinople', sub='Byzantine Empire', birds={'sprite': 'gull', 'n': 6}),
    'mali': dict(name='Mali', sub='West Africa, across the Sahara', birds=None),
}

WALKERS = {
    'zenj': [('townsman', [[3, 9], [36, 9]], 20), ('marketwoman', [[10, 15], [30, 15]], 16), ('porter', [[19, 19], [19, 22]], 18)],
    'hangzhou': [('townsman', [[3, 15], [37, 15]], 18), ('townswoman', [[8, 12], [32, 12]], 15)],
    'baghdad': [('townsman', [[3, 14], [37, 14]], 18), ('porter', [[10, 19], [30, 19]], 20)],
    'sind': [('farmer', [[3, 14], [37, 14]], 16), ('marketwoman', [[10, 19], [30, 19]], 15)],
    'constantinople': [('townsman', [[8, 14], [39, 14]], 18), ('townswoman', [[12, 19], [36, 19]], 15)],
    'mali': [('marketwoman', [[5, 12], [35, 12]], 15), ('porter', [[8, 22], [32, 22]], 18)],
}

# ---------------------------------------------------------------- quiz data
vocab = [
    ('Dhow', 'Small Arab trading ship with triangular sails, built for long sea trips'),
    ('Lateen sail', 'Triangular sail that lets a ship zigzag, or tack, into the wind'),
    ('Monsoon', 'Winds that blow toward the sea or the land depending on the season'),
    ('Sufis', 'Muslim mystics who carried Islam by dhow to India, Java and Malaya'),
    ('Scholar-gentry', 'Chinese officials, often called mandarins, chosen by exams'),
    ('Civil service exams', 'Hard tests that decided who could become an official in China'),
    ('Song dynasty', 'Chinese dynasty of great inventions, pushed south by the Jurchens'),
    ('Moveable type', 'Chinese printing with a separate block for each character'),
    ('Jurchens', 'Northern people who forced the Song court south to the Yangzi'),
    ('Abbasid caliphate', 'Muslim empire ruled from Baghdad, later run by Turkish overlords'),
    ('Seljuks', 'Turks who took over the Abbasid state and held eastern Anatolia'),
    ('People of the book', 'Faiths that Muslim rulers tolerated, such as Jews and Christians'),
    ('Delhi sultanate', 'Turkish Muslim kingdom in India from Sind in the west to Bengal'),
    ('Arabic numerals', 'Hindu way of writing numbers, passed through Baghdad to the West'),
    ('Zenj', 'Arab name for the Muslim-led trading towns of the East African coast'),
    ('Swahili', 'Coastal language of East Africa that mixes Arabic and Bantu'),
    ('Griots', 'Oral historians of Mali who kept traditions and advised kings'),
    ('Sundiata', 'Lion Prince of the Keita clan who united the state that became Mali'),
    ('Maghrib', 'Mountainous North African land along the Mediterranean shore'),
    ('Greek fire', 'Flame weapon that Byzantine warships used against enemy fleets'),
    ('Icons', 'Holy paintings that tied Byzantium to Russia, Greece and the Balkans'),
    ('Fourth Crusade', 'Crusade paid for by Venice whose knights sacked Constantinople'),
    ('Cyrillic', "Slavic alphabet the Rus' used to copy Greek church texts"),
    ('Ibn Battuta', 'Muslim traveller who praised the safety and craftsmen of Mali'),
]

timeline = [
    ('Vietnam wins independence', 939),
    ('Song dynasty begins in China', 960),
    ('Christian reconquest of Iberia', 1018),
    ('First dynasty of Rus', 1019),
    ('Latin and Orthodox churches split', 1054),
    ('Normans conquer England', 1066),
    ('First Crusade begins', 1096),
    ('Gunpowder invented in China', 1100),
    ('Chinese use compasses at sea', 1119),
    ('Toltec capital at Tula falls', 1150),
    ('Kamakura shogunate founded', 1185),
    ('Mongols conquer the Tangut', 1226),
    ('Mongols reach Baghdad', 1258),
    ('Song dynasty ends', 1279),
    ('Ibn Battuta is born', 1304),
    ('Timur defeats Delhi sultanate', 1398),
]

regions = [
    ('Scholar-gentry', 'Song China'), ('Moveable type', 'Song China'), ('Jurchens', 'Song China'), ('Hangzhou', 'Song China'),
    ('Baghdad', 'Abbasid'), ('Seljuks', 'Abbasid'), ('Buyids', 'Abbasid'), ('Caliph as puppet', 'Abbasid'),
    ('Delhi sultanate', 'India'), ('Sind', 'India'), ('Hindu numbering', 'India'), ('Rajas', 'India'),
    ('Zenj', 'East Africa'), ('Swahili', 'East Africa'), ('Ivory exports', 'East Africa'), ('Bantu majority', 'East Africa'),
    ('Sundiata', 'West Africa'), ('Griots', 'West Africa'), ('Djenne', 'West Africa'), ('Gold for salt', 'West Africa'),
    ('Greek fire', 'Byzantium'), ('Hagia Sophia', 'Byzantium'), ('Icons', 'Byzantium'), ('Triple walls', 'Byzantium'),
]

cause_effect = [
    ('The monsoon winds change direction with the seasons', 'Dhows sail out in winter and come home in summer'),
    ('Lateen sails let dhows tack against the wind', 'Dhows could sail into the wind, unlike square-rigged ships'),
    ('Dhows carried Sufi teachers across the Indian Ocean', 'Islam spread to India, Java, Malaya and the Philippines'),
    ('Chinese writing used thousands of characters', 'Only well schooled men could pass the civil service exams'),
    ('Song rulers put the army under Confucian officials', 'The Song military weakened and northern peoples took land'),
    ('Foreigners wanted Chinese silk, tea and porcelain', 'China sold far more than it bought, a trade surplus'),
    ('Buyids and then Seljuks took over the Abbasid state', 'The caliphs became puppets of Persian and Turkish overlords'),
    ('Muslim rulers tolerated Jews and Christians', 'Muslim, Jewish and Christian merchants traded side by side'),
    ('Jewish and Muslim scholars translated Greek texts', 'Greek learning reached Christian Europe in Latin'),
    ('Hindu scholars shared their numbers with Abbasid scholars', 'The West came to know them as Arabic numerals'),
    ('Indian rajas failed to combine against the Turks', 'The Delhi sultanate came to rule from Sind to Bengal'),
    ("India's mountains and stable rule stood in the way", 'The Mongols did not conquer India'),
    ('Swahili rulers wanted to look legitimate', 'They used Islamic ceremonies and legal codes'),
    ('Ghana controlled the oases of the Sahara', 'Ghana dominated the trans-Saharan trade routes'),
    ('Triple walls and Greek fire defended Constantinople', 'The city held off every attacker for centuries'),
    ('Rome and Constantinople disagreed even on bread', 'The Christian church split into Latin and Orthodox'),
    ('Venice wanted to weaken its Byzantine trade rival', 'Venetians paid for the Fourth Crusade'),
    ('Crusaders could not get the bribes they wanted', 'The crusaders sacked Constantinople'),
    ('Vladimir I made his subjects Christian', "Rus' copied Byzantine churches, rituals and laws"),
    ('The Mongols reached Baghdad', 'The Abbasid caliph was deposed and the dynasty ended'),
]

# ---------------------------------------------------------------- quests
quests = [
    {'id': 'ivory', 'title': 'The Ivory Run', 'steps': [
        {'text': 'Talk to the ivory merchant in the Zenj market', 'done': 'ivory_start', 'go': {'area': 'zenj', 'npc': '2'}},
        {'text': 'Sail east to Hangzhou and trade the ivory for porcelain', 'done': 'porcelain_got', 'go': {'area': 'hangzhou', 'npc': '2'}},
        {'text': 'Bring the porcelain back to the Zenj coast', 'done': 'ivory_done', 'go': {'area': 'zenj', 'npc': '2'}},
    ]},
    {'id': 'exam', 'title': 'The Examination', 'start': 'ivory_start', 'steps': [
        {'text': 'Pass the chief examiner\'s test in Hangzhou', 'done': 'exam_done', 'go': {'area': 'hangzhou', 'npc': '1'}},
    ]},
    {'id': 'numbers', 'title': 'Numbers on the Wind', 'start': 'porcelain_got', 'steps': [
        {'text': 'Sail to Sind in India and meet the mathematician', 'done': ['has_numerals'], 'go': {'area': 'sind', 'npc': '5'}},
        {'text': 'Hear the Sufi saint and the Hindu holy man in Sind', 'done': 'music_done', 'go': {'area': 'sind', 'npc': ['1', '2']}},
        {'text': 'Carry the numbers to the scholar of the stars in Baghdad', 'done': 'numerals_done', 'go': {'area': 'baghdad', 'npc': '4'}},
    ]},
    {'id': 'stamps', 'title': 'Three Stamps', 'start': 'numerals_done', 'steps': [
        {'text': 'Reach Constantinople. Take the caravan from the Red Sea to Egypt', 'done': 'stamps_start', 'go': {'area': 'constantinople', 'npc': '1'}},
        {'text': 'Collect three stamps', 'done': ['stamp1', 'stamp2', 'stamp3'], 'go': {'area': 'constantinople', 'npc': ['2', '3', '9']}},
        {'text': 'Return to the Chief of the Office of Stamps', 'done': 'stamps_done', 'go': {'area': 'constantinople', 'npc': '1'}},
    ]},
    {'id': 'gold', 'title': 'Salt for Gold', 'start': 'stamps_done', 'steps': [
        {'text': 'Sail west to the Maghrib and ride the caravan to Mali', 'done': 'salt_got', 'go': {'area': 'mali', 'npc': '3'}},
        {'text': 'Trade the salt for gold', 'done': 'gold_done', 'go': {'area': 'mali', 'npc': '2'}},
        {'text': 'Hear the griot sing of Sundiata', 'done': 'griot_done', 'go': {'area': 'mali', 'npc': '5'}},
    ]},
    {'id': 'storm', 'title': 'The Steppe Storm', 'steps': [
        {'text': f'Gather {NEED} time shards', 'done': f'shards>={NEED}', 'go': {'shards': True}},
        {'text': 'Enter the rift in Baghdad', 'done': 'never', 'go': {'area': 'baghdad', 'npc': 'gate'}},
    ]},
]
# Quest "done" for numbers step 1: has_numerals is cleared when delivered, so also count the delivery.
quests[2]['steps'][0]['done'] = 'saw_math'

# ---------------------------------------------------------------- sea
def sea_wisps():
    g, cell = SEA['grid'], SEA['cell']
    rows, cols = len(g), len(g[0])
    def water(cx, cy, r=3):
        for y in range(cy - r, cy + r + 1):
            for x in range(cx - r, cx + r + 1):
                if not (0 <= y < rows and 0 <= x < cols) or g[y][x] != '0':
                    return False
        return True
    # spread wisps over open water: farthest-point picks from cells with room around them
    cand = [(x, y) for y in range(4, rows - 4, 3) for x in range(4, cols - 4, 3) if water(x, y, 4)]
    out = [tuple(SEA['start'])]
    pts = []
    while len(pts) < 14 and cand:
        best = max(cand, key=lambda c: min((c[0] * cell - q[0]) ** 2 + (c[1] * cell - q[1]) ** 2 for q in out))
        q = (best[0] * cell + cell // 2, best[1] * cell + cell // 2)
        out.append(q)
        pts.append([q[0], q[1]])
    out = pts
    return out

sea = {
    'scene': 'Sail',
    'image': 'assets/ch2/sea.png',
    'data': 'assets/ch2/sea.json',
    'dhow': 'assets/ch2/dhow.png',
    'name': 'The Monsoon Sea',
    'captain': 'Dhow Captain',
    'tutorial': [
        "Welcome aboard! Steer with the arrow keys or WASD. You can also click where you want to go.",
        "Watch the wind arrow. Sailing across the wind is fastest. Straight into the wind, we barely move, so zigzag.",
        "The monsoon turns with the seasons. In winter it blows out to sea, in summer back toward the land. The bar shows when it will turn.",
        "Rift wisps float on the water. Touch one and answer its question. Sail into a harbor and press SPACE to go ashore.",
    ],
    'cargo': [
        {'name': 'Ivory', 'if': ['has_ivory']},
        {'name': 'Porcelain', 'if': ['has_porcelain']},
        {'name': 'Number scroll', 'if': ['has_numerals']},
    ],
    'ports': {
        'zenj': {'area': 'zenj', 'at': '+', 'label': 'Zenj coast'},
        'hangzhou': {'area': 'hangzhou', 'at': '+', 'label': 'Hangzhou'},
        'baghdad': {'area': 'baghdad', 'at': '+', 'label': 'Baghdad'},
        'india': {'area': 'sind', 'at': '+', 'label': 'Sind, India'},
        'constantinople': {'area': 'constantinople', 'at': '+', 'label': 'Constantinople'},
        'maghrib': {'area': 'mali', 'at': '+', 'label': 'The Maghrib',
                    'travel': 'Your cargo goes onto camels. The caravan crosses the Sahara from oasis to oasis...\n\nMali, West Africa.'},
        'egypt': {'hop': 'redsea', 'label': 'Egypt',
                  'travel': 'Camels carry your goods overland from the Mediterranean to the Red Sea.'},
        'redsea': {'hop': 'egypt', 'label': 'Red Sea',
                   'travel': 'Camels carry your goods overland from the Red Sea to Egypt and the Mediterranean.'},
        'malaya': {'label': 'Malaya', 'sign': [
            "Malaya. Dhows carry Sufi teachers here, and from the early 1200s Islam is spreading through these islands and ports.",
            "No quest here today. The rift pulls harder to the west."]},
        'atlantic': {'label': 'The Atlantic', 'sign': [
            "Fog and open ocean. Dhows do not sail out here.",
            "Far across this ocean lie the Americas, which had no lasting contact with the rest of the world around 1200."]},
    },
}

# ---------------------------------------------------------------- areas
def free_above(rows, tx, ty):
    """How many rows up from the dock exit to a plain walkable tile."""
    for d in range(1, 5):
        r = rows[ty - d]
        if r[tx] == '.':
            return -d
    return -1

areas = {}
assets = {}
for aid, meta in AREAS.items():
    key = 'ch2_' + aid
    town = TOWNS[key]
    rows = [r.replace('e', '*') for r in town['map']]
    assets[key] = f'assets/ch2/{key}.png'
    if os.path.exists(os.path.join(ROOT, f'assets/ch2/{key}_top.png')):
        assets[key + '_top'] = f'assets/ch2/{key}_top.png'
    # the dock exit
    pl = [(x, y) for y, r in enumerate(rows) for x, c in enumerate(r) if c == '+']
    mx, my = pl[len(pl) // 2]
    exit_def = {'scene': 'Sail', 'name': 'Back to the dhow' if aid != 'mali' else 'Caravan road north'}
    if my < len(rows) - 1:
        exit_def['step'] = [0, free_above(rows, mx, my)]
    area = {'name': meta['name'], 'sub': meta['sub'], 'image': 'ch2_ground', 'map': rows,
            'scrolls': SCROLLS[aid], 'exits': {'+': exit_def}, 'npcs': {}}
    if meta['birds']:
        area['birds'] = meta['birds']
    for ch, p in PEP[aid].items():
        talk = []
        for t in p['talk']:
            t = dict(t)
            if 'if_' in t:
                t['if'] = t.pop('if_')
            talk.append(t)
        area['npcs'][ch] = {'name': p['name'], 'sprite': p['sprite'], 'talk': talk}
    area['walkers'] = [{'sprite': s, 'path': path, 'speed': sp} for s, path, sp in WALKERS[aid]]
    areas[aid] = area

# the mathematician hands over the scroll: mark the quest step too
for t in areas['sind']['npcs']['5']['talk']:
    if t.get('do', {}).get('set') == ['has_numerals']:
        t['do']['set'] = ['has_numerals', 'saw_math']

sea['wisps'] = sea_wisps()

# ---------------------------------------------------------------- cutscenes
intro = [
    {'bg': 'sea', 'time': 'dawn', 'title': 'Around 1200 C.E.', 'sub': 'The Global System',
     'cam': {'from': [140, 104, 1.3], 'to': [300, 100, 1.05], 'dur': 11000},
     'props': [{'kind': 'ship', 'x': -60, 'id': 'dhow', 'y': 168, 'scale': 1.3}],
     'lines': [
         {'text': 'Around 1200, the great civilizations of Asia, Africa and Europe are linked as never before.',
          'do': [{'at': 0, 'do': 'slide', 'prop': 'dhow', 'x': 300, 'dur': 9000}]},
         {'text': 'Small Arab ships called dhows ride the monsoon winds across the Indian Ocean, loaded with goods and travellers.'},
     ]},
    {'bg': 'city', 'title': 'Song China', 'sub': 'Scholars and inventions', 'cut': 'wipe',
     'cam': {'from': [200, 108, 1.2], 'to': [260, 104, 1.0], 'dur': 6000},
     'actors': [{'sprite': 'monk', 'x': 200, 'id': 'monk'}, {'sprite': 'farmer', 'x': 300, 'id': 'farmer', 'flip': True}],
     'lines': [
         {'text': 'In Song China, officials win their posts through hard examinations.'},
         {'text': 'China invents paper, porcelain, compasses, gunpowder and moveable type. The whole world wants its silk and tea.',
          'do': [{'at': 400, 'do': 'emote', 'who': 'farmer', 'mark': '!'}]},
     ]},
    {'bg': 'walls', 'time': 'dusk', 'title': 'Constantinople', 'sub': 'The Byzantine Empire', 'cut': 'wipe',
     'cam': {'from': [150, 110, 1.2], 'to': [260, 104, 1.0], 'dur': 6000},
     'props': [{'kind': 'dome', 'x': 330}, {'kind': 'banner', 'x': 60}],
     'lines': [
         {'text': 'From Baghdad to Constantinople to Mali, cities grow rich on trade, learning and faith.'},
     ]},
    {'bg': 'plain', 'weather': 'sand', 'title': 'On the steppe', 'sub': 'A storm gathers', 'cut': 'wipe',
     'cam': {'from': [120, 108, 1.25], 'to': [240, 104, 1.0], 'dur': 5000},
     'actors': [{'sprite': 'mongol', 'x': 60, 'id': 'riders', 'row': 4, 'gap': 34, 'dark': True, 'from': 'left'}],
     'lines': [
         {'text': 'But far to the north, the Mongols are uniting the herders of the steppe.',
          'do': [{'at': 0, 'do': 'run', 'who': 'riders*', 'x': 200, 'gap': 40, 'dur': 2000}, {'at': 1500, 'do': 'shake', 'amt': 4, 'dur': 600}]},
         {'text': 'Soon they will challenge every civilization from China to Central Europe.',
          'do': [{'at': 0, 'do': 'grade', 'time': 'smoke', 'dur': 2000}]},
     ]},
    {'bg': 'rift', 'title': 'The Monsoon Sea', 'sub': 'Chapter 2', 'cut': 'wipe',
     'cam': {'from': [240, 104, 1.2], 'to': [240, 104, 1.0], 'dur': 5000},
     'lines': [
         {'text': 'A time rift has torn open over the Monsoon Sea. The Steppe Storm is pouring through it.',
          'do': [{'at': 200, 'do': 'flash'}, {'at': 300, 'do': 'shake', 'amt': 5, 'dur': 700}]},
         {'text': 'Sail the dhow. Visit the trading towns. Gather time shards, then face the storm in Baghdad.'},
     ]},
]

outro = [
    {'bg': 'storm', 'title': 'The storm breaks', 'sub': 'For now',
     'cam': {'from': [240, 110, 1.3], 'to': [240, 104, 1.0], 'dur': 8000},
     'lines': [
         {'text': 'The Steppe Storm is pushed back through the rift. But history cannot be stopped.'},
         {'text': 'Within decades the Mongols sweep across Asia. In 1258 they reach Baghdad and end the Abbasid caliphate.',
          'do': [{'at': 0, 'do': 'grade', 'time': 'dark', 'dur': 2500}]},
     ]},
    {'bg': 'sea', 'time': 'dusk', 'title': 'The dhows sail on', 'cut': 'wipe',
     'cam': {'from': [300, 104, 1.1], 'to': [200, 100, 1.0], 'dur': 8000},
     'props': [{'kind': 'ship', 'x': 420, 'id': 'dhow', 'y': 168, 'scale': 1.3}],
     'lines': [
         {'text': 'Still, the links of 1200 survive. Goods, faiths, numbers and ideas keep moving across the seas.',
          'do': [{'at': 0, 'do': 'slide', 'prop': 'dhow', 'x': 160, 'dur': 7000}]},
         {'text': 'Chapter complete.'},
     ]},
]

# ---------------------------------------------------------------- assemble
chapter = {
    'id': 'ch2-global-1200',
    'title': 'Chapter 2: The Global System around 1200',
    'boss': {'name': 'The Steppe Storm', 'hp': 2000},
    'storyMusic': 'ch2_story',
    'vocab': [{'term': a, 'definition': b} for a, b in vocab],
    'timeline': [{'event': a, 'year': b} for a, b in timeline],
    'regions': [{'term': a, 'region': b} for a, b in regions],
    'causeEffect': [{'cause': a, 'effect': b} for a, b in cause_effect],
    'cutscenes': {'intro': intro, 'outro': outro},
    'world': {
        'name': 'The Monsoon Sea',
        'start': 'zenj',
        'shardsNeeded': NEED,
        'zoom': 1.5,
        'music': 'ch2_sail',
        'gateAt': 'Baghdad',
        'intro': f'Find {NEED} time shards across the Monsoon Sea, then enter the rift in Baghdad. Start with the ivory merchant in the Zenj market. Press J for your journal.',
        'quests': quests,
        'module': 'chapters/ch2/mod.js',   # the ports are painted by src/chapters/ch2/worlds.js now
        'cast': cast,
        'sea': sea,
        'areas': areas,
    },
}

out = os.path.join(ROOT, 'data/chapters/ch2-global-1200.json')
json.dump(chapter, open(out, 'w'), indent=1, ensure_ascii=False)
print('wrote', out, os.path.getsize(out), 'bytes')
