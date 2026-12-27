# Foot soldiers for any chapter, built facing -X and about 1.85 tall. man() takes
# the look as options and its pose from the attack frame A (kit.act).
from kit import *
import rider as rd
tau = 2 * math.pi; X, Y, Z = V((-1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))

def man(o, w, A):
    # o: coat, coat2, skin, hair, legs, boot, trim, steel; head: kettle|cap|eagle|jaguar|wrap; arm: pike|spear|club; shield: None|oval|round|feather; bare arms; plate
    g = o.get; e = group(); r = random.Random(g('seed', 4)); cl = mat('cl' + g('id', ''), o['coat'], .9); c2 = mat('cb' + g('id', ''), o['coat2'], .9); skin = mat('skin', g('skin', '#c89068'), .6); hair = mat('hair', g('hair', '#2c1c14'), .6); leg = mat('leg' + g('id', ''), g('legs', '#6a5444'), .9); boot = mat('boot', g('boot', '#3c2418'), .7); trim = mat('trim' + g('id', ''), g('trim', '#d8a83c'), .5); steel = mat('steel', g('steel', '#9aa2ae'), .3, .85); wood = mat('wood', '#7a5232', .7); dark = mat('dk', '#1a1414', .5)
    br = .008 * math.sin(w); st = .07 + .10 * A.go - .03 * A.wind; ln = .05 + .10 * A.go - .05 * A.wind - .14 * A.hurt
    for s in (-1, 1):
        q = st * s * -1; loft('leg', [(0, s * .09, .88, .10, .09), (q * .5, s * .11, .62, .088, .082), (q, s * .115, .46, .066, .062), (q + .015, s * .115, .32, .070, .062), (q + .01, s * .115, .12, .046, .044)], leg if not g('barelegs') else skin, seg=14, pw=2.4, parent=e); loft('boot', [(q + .01, s * .115, .16 if g('barelegs') else .34, .058, .054), (q + .01, s * .115, .11, .052, .05), (q - .02, s * .12, .05, .055, .05), (q - .13, s * .125, .035, .038, .045), (q - .19, s * .13, .04, .012, .02)], boot, seg=12, parent=e)
    hip = V((0, 0, .90)); ch = V((-ln * .7, 0, 1.24 + br)); nk = V((-ln, 0, 1.44 + br)); hem = g('hem', .58)
    loft('coat', [(0, 0, hem, .19, .215), (0, 0, (hem + .9) / 2, .165, .19), tuple(hip) + (.130, .155), tuple(ch) + (.150, .200), tuple(ch.lerp(nk, .6)) + (.11, .17), tuple(nk) + (.055, .06), tuple(nk + Z * .06) + (.05, .05)], cl, seg=22, pw=2.4, parent=e)
    if g('split'): cloth('half', lambda u, v: (lambda a, z: (-(.158 + .012 * math.sin(z * 9)) * math.cos(a) - ln * .7 * max(0, (z - .9) / .34), .205 * math.sin(a), z))(-.02 + v * 1.55, 1.34 - u * (1.34 - hem)), 12, 10, c2, e, .02)
    tube('belt', [hip + V((.140 * math.cos(a), .165 * math.sin(a), 0)) for a in [i * tau / 16 for i in range(17)]], .026, trim, e, 8, 1); tube('hem', [V((.192 * math.cos(a), .217 * math.sin(a), hem + .02)) for a in [i * tau / 18 for i in range(19)]], .016, trim if g('hemtrim') else c2, e, 6, 1)
    if g('plate'): rd.plates('cuir', [(V((-ln * .7 * i / 6, 0, .98 + i * .062)), Z, Y, X, .150, .200, .06) for i in range(6)], steel, e, .062, .085)
    # head
    hc = nk + V((-.02 + .03 * A.hurt, 0, .165)); look = V((-1, -.16, .03 + .25 * A.hurt)).normalized(); hs = Z.cross(look).normalized(); hu = look.cross(hs); hu = -hu if hu.z < 0 else hu; at = lambda a, b, c: hc + look * a + hs * b + hu * c; L = lambda n, rows, m, seg=12: loft(n, [tuple(at(*q[:3])) + q[3:] for q in rows], m, seg=seg, side=tuple(hs), parent=e)
    L('head', [(0, 0, .12, .05, .05), (0, 0, .05, .100, .080), (.01, 0, -.03, .097, .076), (.02, 0, -.09, .067, .056), (.025, 0, -.125, .03, .03)], skin, 18); L('nose', [(.092, 0, .02, .010, .012), (.116, 0, -.018, .018, .017), (.092, 0, -.035, .010, .014)], skin, 8)
    for s in (-1, 1): L('eye', [(.090, s * .022, .010, .005, .006), (.086, s * .038, .010, .008, .009), (.074, s * .052, .009, .004, .005)], hair, 8); tube('brow', [at(.099, s * .012, .034), at(.092, s * .040, .040), at(.072, s * .060, .032)], .009, hair, e, 5, 2)
    if g('beard'): L('beard', [(.05, 0, -.06, .060, .060), (.055, 0, -.11, .052, .05), (.05, 0, -.17, .02, .02)], hair, 12)
    hd = g('head', 'cap')
    if hd == 'kettle': L('hat', [(0, 0, .055, .185, .165), (0, 0, .070, .180, .160), (0, 0, .085, .120, .102), (0, 0, .14, .108, .092), (0, 0, .19, .06, .05), (0, 0, .205, .01, .01)], steel, 18)
    elif hd == 'cap':
        L('hat', [(0, 0, .035, .116, .098), (0, 0, .10, .110, .094), (0, 0, .16, .08, .07), (0, 0, .20, .02, .02)], c2, 16); tube('hb', [at(.118 * math.cos(a), .100 * math.sin(a), .045) for a in [i * tau / 16 for i in range(17)]], .017, trim, e, 6, 1)
        for i in range(g('charms', 0)): a = -1.0 + 2.0 * i / max(1, g('charms') - 1); box('charm', tuple(at(.128 * math.cos(a), .110 * math.sin(a), .085)), (.022, .03, .045), trim, e)
    elif hd in ('eagle', 'jaguar'):
        # the warrior looks out of an open beak or jaw
        L('hood', [(-.03, 0, -.13, .10, .105), (-.03, 0, -.02, .118, .108), (-.01, 0, .08, .128, .108), (.0, 0, .17, .10, .09), (-.02, 0, .23, .03, .03)], cl, 18); L('beak', [(.06, 0, .13, .075, .075), (.14, 0, .125, .055, .05), (.21, 0, .09, .03, .026), (.235, 0, .05, .006, .006)] if hd == 'eagle' else [(.06, 0, .12, .07, .08), (.15, 0, .115, .05, .062), (.18, 0, .10, .02, .03)], trim if hd == 'eagle' else cl, 12); L('jaw', [(.03, 0, -.145, .05, .06), (.08, 0, -.145, .03, .04), (.10, 0, -.14, .008, .01)], trim if hd == 'eagle' else cl, 10)
        for s in (-1, 1): L('eyeb', [(.095, s * .055, .165, .008, .008), (.10, s * .060, .172, .018, .014), (.105, s * .055, .165, .006, .006)], dark, 8)
        if hd == 'jaguar': [L('ear', [(-.02, s * .07, .19, .03, .025), (-.02, s * .085, .25, .012, .012)], cl, 8) for s in (-1, 1)]; [L('spot', [(q * .118 * math.cos(a), q * .105 * math.sin(a), z, .018, .018), (q * .13 * math.cos(a), q * .115 * math.sin(a), z, .012, .012)], dark, 6) for q, a, z in ((1, 1.9, .05), (1, 2.6, .12), (1, -1.9, .05), (1, -2.6, .12), (1, 2.3, -.05), (1, -2.3, -.05))]
        for i in range(9): a = (i - 4) * .20; b = at(-.05, math.sin(a) * .06, .19); tube('plume', [b, b + V((.10, math.sin(a) * .10, .16)), b + V((.24, math.sin(a) * .22, .20)), b + V((.34, math.sin(a) * .28, .10))], .020, (mat('pl1', '#2f9a6c', .7), mat('pl2', '#d8483c', .7), mat('pl3', '#e8c24c', .7))[i % 3], e, 5, 3, .008)
    else: L('hat', [(0, 0, .03, .118, .100), (0, 0, .07, .132, .114), (-.01, 0, .12, .125, .108), (-.01, 0, .17, .07, .06), (0, 0, .19, .01, .01)], c2, 16); [tube('fold', [at(.13 * math.cos(a), .112 * math.sin(a), .045 + .02 * i + .02 * math.sin(a * 2)) for a in [k * tau / 14 for k in range(15)]], .016, c2, e, 5, 1) for i in range(3)]
    if g('mottle'):      # spots on a jaguar suit
        for i in range(26): a = r.uniform(-2.2, 2.2); z = r.uniform(hem + .08, 1.3); rr = (.165, .205); p = V((-rr[0] * math.cos(a) - ln * .7 * max(0, z - .9) * 3, rr[1] * math.sin(a), z)); n = V((-math.cos(a), math.sin(a), 0)); loft('spot', [tuple(p - n * .004) + (.036, .036), tuple(p + n * .012) + (.026, .026)], dark, seg=6, n=1, parent=e)
    # arms
    sl = skin if g('bare') else cl
    def arm(s, b, c):
        a = ch + V((0, s * .20, .10)); b, c = V(b), V(c); rd.sleeve('arm', a, b, c, .066 if g('bare') else .074, sl, e, 2); d = (c - b).normalized(); loft('cuff', [tuple(c - d * .06) + (.050, .048), tuple(c - d * .01) + (.052, .050)], trim, seg=12, n=1, parent=e); loft('fist', [tuple(c) + (.034, .034), tuple(c + d * .04) + (.046, .042), tuple(c + d * .085) + (.02, .025)], skin, seg=10, parent=e); return c + d * .04
    k = g('arm', 'spear')
    if k in ('spear', 'pike'):
        low = (.4, .95, 1, 1, .7, .3)[A.i] if 0 <= A.i < 6 else .25 * A.hurt; gp = V((-.24 - .30 * A.go + .12 * A.wind, -.30, 1.10 - .04 * low)); a_ = .06 + 1.44 * low; d = V((-math.sin(a_), 0, math.cos(a_))); arm(-1, (gp.x * .4 + .04, -.36, 1.06), gp)
        up, dn = (1.72, .98) if k == 'pike' else (1.10, .98); tip = gp + d * up; tube('shaft', [gp - d * (dn - .25 * low), tip], .017, wood, e, 6, 2); loft('blade', [tuple(tip) + (.014, .014), tuple(tip + d * .06) + (.042, .012), tuple(tip + d * .26) + (.002, .002)], steel, seg=4, n=1, parent=e, smooth=False); tube('wrap', [tip - d * .10, tip], .026, trim, e, 6, 1)
        if k == 'pike': h2 = gp + d * .42; arm(1, h2.lerp(ch + V((0, .30, -.10)), .5), h2 + V((0, .03, 0)))
    else:
        q = .62 - 1.55 * A.wind + 1.15 * A.go - .5 * A.hurt; c = V((-.34 - .12 * A.go + .26 * A.wind, -.36, 1.00 + .58 * A.wind + .10 * A.go)); gp = arm(-1, (c.x * .4 + .10 * A.wind, -.40, 1.10 + .22 * A.wind), c); d = V((-math.sin(q), 0, math.cos(q))); n = V((-d.z, 0, d.x))
        tube('grip', [gp - d * .12, gp + d * .14], .020, wood, e, 8, 1); mesh('paddle', [gp + d * a + n * b + Y * y for y in (-.014, .014) for a, b in ((.12, -.035), (.18, -.062), (.62, -.070), (.66, -.05), (.66, .05), (.62, .070), (.18, .062), (.12, .035))], [tuple(range(8)), tuple(range(15, 7, -1))] + [(i, 8 + i, 8 + (i + 1) % 8, (i + 1) % 8) for i in range(8)], wood, False, e)
        for i in range(6):
            for s in (-1, 1): b = gp + d * (.21 + i * .075) + n * s * .068; mesh('chip', [b - d * .030, b + d * .030, b + n * s * .045 + d * .012, b + Y * .012, b - Y * .012], [(0, 1, 2), (0, 2, 3), (1, 2, 3), (0, 2, 4), (1, 2, 4)], dark, False, e)
    sh = g('shield')
    if sh:
        lift = .16 * A.hurt + .06 * A.wind; c = V((-.32 + .08 * A.wind + .06 * A.hurt, .10, 1.02 + lift)); arm(1, (-.10, .32, 1.06), c + V((.10, .06, 0))); ry, rz = {'oval': (.24, .46), 'round': (.27, .27), 'feather': (.27, .27)}[sh]; f = mat('sf' + g('id', ''), g('face', '#b04434'), .8); n = 26
        import mathutils; made = set(kids(e))
        vs = [c + V((-.09, 0, 0))]; fs = []
        for q, h in ((.35, -.08), (.7, -.05), (1, 0)): vs += [c + V((h, ry * q * math.cos(i * tau / n), rz * q * math.sin(i * tau / n))) for i in range(n)]
        for i in range(n): fs.append((0, 1 + i, 1 + (i + 1) % n)); [fs.append((1 + n * j + i, 1 + n * j + n + i, 1 + n * j + n + (i + 1) % n, 1 + n * j + (i + 1) % n)) for j in range(2)]
        mesh('shield', vs, fs, f, True, e); tube('rim', [c + V((0, ry * math.cos(i * tau / n), rz * math.sin(i * tau / n))) for i in range(n + 1)], .018, trim, e, 6, 1)
        for q in ((.55,) if sh == 'round' else (.45, .72)): tube('band', [c + V((-.09 + .075 * q * q, ry * q * math.cos(i * tau / n), rz * q * math.sin(i * tau / n))) for i in range(n + 1)], .013, trim if q > .5 else c2, e, 5, 1)
        if sh == 'feather': [tube('fr', [c + V((.01, ry * math.cos(a), rz * math.sin(a))), c + V((.02, ry * 1.12 * math.cos(a), rz * math.sin(a) - .07)), c + V((.03, ry * 1.15 * math.cos(a), rz * math.sin(a) - .15))], .026, (f, trim)[i % 2], e, 5, 2, .008) for i, a in enumerate([math.pi * 1.12 + j * math.pi * .76 / 8 for j in range(9)])]
        # turn the finished shield so its face, not its edge, looks at us
        t = mathutils.Matrix.Translation(c + V((-.04, -.10, 0))) @ mathutils.Matrix.Rotation(math.radians(38), 4, 'Z') @ mathutils.Matrix.Translation(-c)
        for o in kids(e):
            if o not in made: o.matrix_basis = t @ o.matrix_basis
    return e

def ranks(looks, spots, f, N, A, yaw=28, sc=.68, seed=6):
    # spots: (which look, x, y). Everyone bobs a little out of step.
    pro = [man(o, tau * f / N, A) for o in looks]; e = group(); r = random.Random(seed)
    for i, (k, x, y) in enumerate(spots):
        c = copy(pro[k], (x + r.uniform(-.04, .04), y, .014 * abs(math.sin(tau * f / N + i * 1.7)) * (1 - A.on)), yaw + r.uniform(-6, 6), sc + r.uniform(-.02, .02)); tilt(c, 9 * A.hurt - 5 * A.go, 0, .06 * A.wind - .18 * A.go); c.parent = e
    for p in pro: [setattr(q, 'hide_render', True) for q in kids(p)]
    return e
