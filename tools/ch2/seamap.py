"""The Monsoon Sea: the layout of Chapter 2's sailing map.

The chart is 120 x 70 tiles of 16 px. Land is drawn from the polygons below
(later shapes paint over earlier ones), then paint_ch2.py roughens the coasts,
shades the land and writes assets/ch2/sea.png and the collision grid.

The geography is squashed like an old sailing chart, but every place sits in
its real order: the Mediterranean in the west, the Red Sea and Persian Gulf in
the middle, India, then Malaya, then China in the east.
"""

W, H = 120, 70

# (kind, points). kinds: land, desert, green, mount, water, fog
SHAPES = [
    # Asia: one long band across the top, everything north of the seas
    ('green', [(44, 0), (120, 0), (120, 6), (113, 8), (110, 14), (111, 20), (108, 26), (104, 30), (96, 24), (90, 23), (76, 22), (70, 21), (64, 22), (56, 21), (48, 14), (44, 10)]),
    # Europe
    ('green', [(6, 0), (48, 0), (49, 9), (45, 11), (41, 10), (38, 12), (34, 10), (28, 11), (22, 9), (18, 9), (12, 9), (6, 10)]),
    ('green', [(8, 8), (21, 8), (21, 15), (17, 18), (10, 18), (8, 14)]),                       # Iberia
    ('green', [(29, 9), (34, 9), (39, 19), (37, 21), (35, 19), (31, 13)]),                     # Italy
    ('green', [(40, 9), (48, 9), (47, 14), (45, 18), (43, 19), (41, 14)]),                     # Greece and the Balkans
    # Africa
    ('green', [(6, 23), (24, 22), (48, 22), (53, 23), (56, 29), (61, 38), (65, 41), (60, 44), (56, 50), (55, 58), (51, 64), (45, 70), (34, 70), (24, 63), (16, 52), (10, 42), (6, 33)]),
    ('desert', [(6, 23), (24, 22), (48, 22), (53, 23), (56, 29), (54, 33), (40, 34), (24, 34), (6, 34)]),   # the Sahara
    # Arabia
    ('desert', [(56, 21), (64, 22), (70, 26), (77, 37), (73, 43), (64, 46), (60, 40), (57, 30)]),
    # India
    ('green', [(76, 22), (96, 24), (92, 34), (87, 46), (85, 47), (81, 37), (77, 30)]),
    # Southeast Asia: the mainland and the Malay peninsula
    ('green', [(96, 24), (104, 30), (108, 26), (109, 33), (104, 36), (103, 44), (101, 50), (99, 50), (100, 40), (98, 30)]),
    # Islands
    ('green', [(97, 50), (103, 48), (110, 55), (107, 57), (99, 54)]),          # Sumatra
    ('green', [(106, 59), (118, 58), (118, 61), (106, 61)]),                     # Java
    ('green', [(110, 39), (118, 38), (119, 48), (112, 50), (109, 45)]),          # Borneo
    ('green', [(114, 5), (118, 3), (120, 4), (120, 12), (116, 15), (115, 11)]),  # Japan
    ('green', [(14, 2), (20, 1), (21, 6), (15, 7)]),                             # the British Isles
    # Deserts and mountains inland
    ('desert', [(58, 3), (92, 3), (94, 13), (80, 15), (62, 15)]),                # the steppe and Central Asian deserts
    ('mount', [(78, 15), (99, 16), (98, 21), (90, 21), (80, 20)]),               # the Himalaya
    ('mount', [(66, 13), (74, 13), (76, 18), (68, 19)]),                         # the mountains above Persia
    ('desert', [(51.5, 21.6), (57.5, 20.5), (58, 25.6), (54.4, 25.2), (52.8, 23.6)]),    # Sinai: the land bridge camels cross
    # Water cut back into the land
    ('water', [(50, 3), (63, 2), (65, 6), (60, 10), (52, 10), (49, 7)]),         # the Black Sea
    ('water', [(48.6, 9), (50.2, 9), (50.2, 13), (48.6, 13)]),                  # the strait at Constantinople
    # the Red Sea: closed to the Mediterranean in the north (no canal, camels cross), open to the ocean in the south
    ('water', [(54.8, 25.3), (56.8, 25.5), (63.5, 40.5), (63.4, 45.2), (61.2, 45.2), (61.5, 41.5)]),
    ('water', [(65.5, 22.5), (68.5, 22.5), (75.5, 35), (73, 36.5), (69, 28)]),  # the Persian Gulf
    ('water', [(43, 11), (48, 11), (48, 14), (44, 15)]),                         # the Aegean
    # The Atlantic edge: fog, no dhow goes past it
    ('fog', [(0, 0), (5, 0), (5, 70), (0, 70)]),
]

# Places on the chart, in tile coordinates (on the water, next to the shore).
#   port     dock and walk in        caravan  a land crossing (travel card)
#   sign     something to read       wisp     a rift wisp to meet at sea
PORTS = [
    {'id': 'constantinople', 'name': 'Constantinople', 'kind': 'port', 'at': (49.4, 12.6), 'sub': 'Byzantine Empire'},
    {'id': 'maghrib', 'name': 'The Maghrib', 'kind': 'caravan', 'at': (18, 21.2), 'to': 'mali', 'sub': 'Camel caravans to Mali'},
    {'id': 'egypt', 'name': 'Egypt', 'kind': 'caravan', 'at': (51, 21.3), 'to': 'redsea', 'sub': 'Overland to the Red Sea'},
    {'id': 'redsea', 'name': 'Red Sea', 'kind': 'caravan', 'at': (56, 26.6), 'to': 'egypt', 'sub': 'Overland to the Mediterranean'},
    {'id': 'baghdad', 'name': 'Baghdad', 'kind': 'port', 'at': (67, 23.6), 'sub': 'Abbasid caliphate'},
    {'id': 'india', 'name': 'Indian coast', 'kind': 'port', 'at': (78.6, 33), 'sub': 'Delhi sultanate'},
    {'id': 'zenj', 'name': 'The Zenj coast', 'kind': 'port', 'at': (57.4, 52), 'sub': 'Swahili trading towns'},
    {'id': 'malaya', 'name': 'Malaya', 'kind': 'sign', 'at': (98.4, 44), 'sub': 'Islam arrives by sea'},
    {'id': 'hangzhou', 'name': 'Hangzhou', 'kind': 'port', 'at': (110.2, 18), 'sub': 'Southern Song China'},
    {'id': 'atlantic', 'name': 'The Atlantic', 'kind': 'sign', 'at': (7, 40), 'sub': 'The edge of the known sea'},
]

START = (60, 50)   # out in the open Arabian Sea
