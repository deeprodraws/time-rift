# Foot soldiers for any chapter, built facing -X and about 1.85 tall. man() takes
# the look as options and its pose from the attack frame A (kit.act).
from kit import *
import rider as rd
tau = 2 * math.pi; X, Y, Z = V((-1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))

def man(o, w, A):
    # o: coat, coat2, skin, hair, legs, boot, trim, steel; head: kettle|cap|eagle|jaguar|wrap; arm: pike|spear|club; shield: None|oval|round|feather; bare arms; plate
    g = o.get; e = group(); r = random.Random(g('seed', 4)); cl = mat('cl' + g('id', ''), o['coat'], .9); c2 = mat('cb' + g('id', ''), o['coat2'], .9); skin = mat('skin', g('skin', '#c89068'), .6); hair = mat('hair', g('hair', '#2c1c14'), .6); leg = mat('leg' + g('id', ''), g('legs', '#6a5444'), .9); boot = mat('boot', g('boot', '#3c2418'), .7); trim = mat('trim' + g('id', ''), g('trim', '#d8a83c'), .5); steel = mat('steel', g('steel', '#9aa2ae'), .3, .85); wood = mat('wood', '#7a5232', .7); dark = mat('dk', '#1a1414', .5)
    br = .008 * math.sin(w); st = g('stride', .07 + .10 * A.go - .03 * A.wind); ln = g('lean', 0) + .05 + .10 * A.go - .05 * A.wind - .14 * A.hurt
    for s in (-1, 1) if g('gait') is not None else ():      # walking and running legs, bent at the knee
        ph = g('gait') + (0 if s > 0 else math.pi); w_ = g('step', .55); th = w_ * math.sin(ph) + .12; kn = .22 + w_ * 1.5 * max(0, math.cos(ph)); hp = V((0, s * .09, .88)); k_ = hp + V((-math.sin(th), 0, -math.cos(th))) * .42; an = k_ + V((-math.sin(th - kn), 0, -math.cos(th - kn))) * .36; e['dz'] = min(e.get('dz', 9), an.z - .10)
        loft('leg', [tuple(hp) + (.10, .09), tuple(hp.lerp(k_, .6)) + (.088, .082), tuple(k_) + (.068, .064), tuple(k_.lerp(an, .4)) + (.070, .062), tuple(an) + (.046, .044)], leg, seg=14, pw=2.4, parent=e); d_ = (an - k_).normalized(); f_ = V((d_.z, 0, -d_.x)); f_ = f_ if f_.x < 0 else -f_
        loft('boot', [tuple(an - d_ * .18) + (.058, .054), tuple(an) + (.052, .05), tuple(an + d_ * .06 + f_ * .03) + (.055, .05), tuple(an + d_ * .07 + f_ * .14) + (.038, .045), tuple(an + d_ * .065 + f_ * .20) + (.012, .02)], boot, seg=12, parent=e)
    for s in (-1, 1) if g('gait') is None else ():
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
    if g('beard') == 'long': L('beard', [(.05, 0, -.055, .070, .075), (.07, 0, -.13, .070, .080), (.075, 0, -.25, .050, .060), (.07, 0, -.36, .012, .015)], hair, 10)
    elif g('beard'): L('beard', [(.05, 0, -.06, .060, .060), (.055, 0, -.11, .052, .05), (.05, 0, -.17, .02, .02)], hair, 12)
    hd = g('head', 'cap')
    if hd == 'kettle': L('hat', [(0, 0, .055, .185, .165), (0, 0, .070, .180, .160), (0, 0, .085, .120, .102), (0, 0, .14, .108, .092), (0, 0, .19, .06, .05), (0, 0, .205, .01, .01)], steel, 18)
    elif hd == 'morion':
        L('hat', [(0, 0, .045, .150, .118), (0, 0, .065, .148, .114), (0, 0, .085, .116, .098), (0, 0, .15, .104, .088), (0, 0, .20, .06, .05), (0, 0, .215, .01, .01)], steel, 18); tube('comb', [at(.115 * math.cos(a), 0, .085 + .165 * math.sin(a)) for a in [i * math.pi / 10 for i in range(11)]], .022, steel, e, 6, 1)
        for q in (1, -1): L('peak', [(q * .11, 0, .055, .03, .06), (q * .165, 0, .085, .018, .03), (q * .20, 0, .12, .004, .006)], steel, 8)
        for i in range(4): tube('plume', [at(-.05, .06, .10), at(-.13, .07 + i * .012, .20 + i * .02), at(-.24, .06, .20 - i * .03)], .022, trim, e, 5, 3, .006)
    elif hd == 'sun':      # a pale sun helmet with a sloping brim
        L('hat', [(0, 0, .035, .185, .150), (0, 0, .065, .140, .116), (0, 0, .13, .124, .104), (0, 0, .19, .080, .066), (0, 0, .21, .012, .012)], mat('sunh', '#f4e8c8', .9), 14)
    elif hd == 'bork':     # the Janissaries' tall white cap, folded over at the back, with a gold band
        wh = mat('bork', '#f4ecd8', .9); L('hat', [(0, 0, .035, .112, .096), (0, 0, .14, .108, .094), (-.01, 0, .30, .112, .098), (-.06, 0, .37, .100, .092), (-.13, 0, .36, .07, .085)], wh, 12); L('flap', [(-.12, 0, .36, .05, .09), (-.17, 0, .20, .035, .10), (-.17, 0, -.06, .025, .095)], wh, 8); L('hatgold', [(0, 0, .035, .120, .104), (0, 0, .085, .120, .104)], trim, 12)
    elif hd == 'fez':      # a flat-topped red felt cap with a tassel
        rf = mat('fez', '#c83c3c', .9); L('hat', [(0, 0, .035, .112, .096), (0, 0, .19, .090, .078), (0, 0, .195, .03, .03)], rf, 12); tube('tassel', [at(0, 0, .20), at(-.09, -.03, .19), at(-.12, -.04, .06)], .016, mat('tsl', '#28243c', .9), e, 5, 1)
    elif hd == 'top':      # a diplomat's black top hat
        tk = mat('toph', '#2c2838', .7); L('hat', [(0, 0, .050, .175, .150), (0, 0, .066, .175, .150), (0, 0, .072, .106, .092), (0, 0, .24, .104, .090), (0, 0, .29, .116, .100), (0, 0, .30, .05, .05)], tk, 12); L('hatgold', [(0, 0, .076, .112, .098), (0, 0, .115, .111, .097)], trim, 12)
    elif hd == 'fur':      # a winter fur hat with folded ear flaps
        fu = mat('fur', '#6c5444', 1); L('hat', [(0, 0, .020, .128, .116), (0, 0, .05, .146, .132), (0, 0, .13, .146, .130), (0, 0, .15, .118, .104), (0, 0, .23, .112, .098), (0, 0, .24, .05, .05)], fu, 9); L('hatgold', [(.115, 0, .07, .045, .050), (.115, 0, .12, .045, .050)], trim, 6)
    elif hd == 'flat':     # a soldier's round peaked cap
        L('hat', [(0, 0, .040, .112, .096), (0, 0, .09, .116, .100), (-.01, 0, .13, .155, .135), (-.01, 0, .155, .150, .130), (-.01, 0, .165, .05, .05)], c2, 12); L('hatgold', [(0, 0, .040, .118, .102), (0, 0, .080, .120, .104)], trim, 12); L('peak', [(.09, 0, .040, .055, .075), (.10, 0, .050, .050, .070)], mat('shk', '#28283c', .8), 8)
    elif hd == 'kabuto':   # a samurai helmet: a dark bowl, a flared neck guard, a gold crest
        dk_ = mat('kab', '#343858', .4, .3); L('hat', [(0, 0, .045, .130, .112), (0, 0, .12, .118, .102), (0, 0, .18, .07, .06), (0, 0, .20, .02, .02)], dk_, 12); L('neckg', [(-.05, 0, .06, .115, .120), (-.07, 0, -.03, .150, .165), (-.08, 0, -.10, .170, .190)], cl, 10); L('peak', [(.10, 0, .050, .05, .085), (.13, 0, .040, .04, .070)], dk_, 8)
        for s in (-1, 1): tube('hatgold', [at(.125, 0, .10), at(.13, s * .07, .15), at(.12, s * .11, .25), at(.11, s * .10, .34)], .020, trim, e, 5, 3, .008)
    elif hd == 'shako':    # a tall black army hat with a peak, a gold plate and a plume
        dk_ = mat('shk', '#28283c', .8); L('hat', [(0, 0, .055, .112, .096), (0, 0, .24, .128, .110), (0, 0, .25, .06, .05)], dk_, 12); L('peak', [(.09, 0, .050, .055, .075), (.10, 0, .062, .050, .070)], dk_, 8); L('hatgold', [(.112, 0, .10, .012, .035), (.120, 0, .18, .012, .035)], trim, 6); tube('plume', [at(.10, 0, .24), at(.10, 0, .40)], .030, mat('plm', '#d84048', .9), e, 6, 1)
    elif hd == 'wide':
        bt = g('brim', 0); L('hat', [(0, 0, .050 - bt, .215, .195), (0, 0, .066 + bt, .210, .190), (0, 0, .075, .108, .096), (0, 0, .15 + bt * 2, .098, .086), (0, 0, .175 + bt * 2, .07, .06)], c2, 18); tube('hb', [at(.112 * math.cos(a), .098 * math.sin(a), .085) for a in [i * tau / 16 for i in range(17)]], .015, trim, e, 6, 1)
        for i in range(5): tube('plume', [at(.03, -.10, .10), at(-.08, -.13, .20 + i * .012), at(-.21, -.12, .20 - i * .02), at(-.30, -.10, .12 - i * .03)], .024, trim, e, 5, 3, .008)
    elif hd == 'fur':      # a boyar's tall fur hat
        L('hat', [(0, 0, .035, .125, .108), (0, 0, .10, .130, .112), (0, 0, .24, .142, .122), (0, 0, .30, .135, .116), (0, 0, .315, .05, .05)], c2, 12)
    elif hd == 'tricorn':
        L('hat', [(0, 0, .055, .112, .100), (0, 0, .13, .100, .090), (0, 0, .165, .06, .05)], c2, 12); P_ = [at(q * math.cos(a), q * math.sin(a), z) for a, q, z in [(i * tau / 12, (.235, .150, .165, .165, .235, .150, .150, .150, .235, .165, .165, .150)[i], (.05, .12, .13, .13, .06, .13, .13, .13, .06, .13, .13, .12)[i]) for i in range(12)]]; mesh('hat', [at(0, 0, .055)] + P_, [(0, 1 + i, 1 + (i + 1) % 12) for i in range(12)], c2, False, e); tube('hb', P_ + P_[:1], .016, trim, e, 5, 1)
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
    if k == 'haul': arm(-1, (-.20, -.38, 1.02), (-.52, -.20, .96)); arm(1, (-.20, .38, 1.02), (-.52, .20, .96))
    elif k == 'torch':
        gp = arm(-1, (-.12, -.42, 1.34), (-.30, -.34, 1.66 + .10 * g('up', 0))); arm(1, (-.10, .34, 1.02), (-.36, .20, .98)); d = V((-.18, 0, 1)).normalized(); tube('shaft', [gp - d * .16, gp + d * .34], .024, wood, e, 6, 1); q = gp + d * .36
        loft('fl', [tuple(q) + (.05, .05), tuple(q + V((0, 0, .10))) + (.11, .11), tuple(q + V((.05, .03 * g('fk', 0), .24))) + (.07, .07), tuple(q + V((.09 + .05 * g('fk', 0), 0, .40 + .06 * g('fk', 0)))) + (.01, .01)], mat('flA', '#ff8c2c', .5, emit=1.6), seg=8, n=1, parent=e); loft('fl', [tuple(q + V((-.03, -.06, .02))) + (.04, .04), tuple(q + V((-.03, -.07, .10))) + (.07, .07), tuple(q + V((0, -.07, .22))) + (.01, .01)], mat('flB', '#ffe08c', .5, emit=2.2), seg=8, n=1, parent=e)
    elif k == 'fist':
        arm(-1, (-.10, -.42, 1.38), (-.24, -.32, 1.72 + .12 * g('up', 0))); arm(1, (-.10, .36, 1.02), (-.36, .22, 1.0))
    elif k == 'musket':      # held low across the body, up to the cheek to fire, a forked rest under the barrel
        aim = (.45, 1, 1, 1, .85, .35)[A.i] if 0 <= A.i < 6 else 0; g0, d0, h0 = V((-.30, -.20, 1.00)), V((-.62, .10, .72)), V((-.46, .06, 1.24)); g1 = ch + V((-.25, -.13, .13)); d1 = V((-1, .02, .02 + .20 * A.kick)); h1 = ch + V((-.58, -.05, .15 + .07 * A.kick))
        p = g0.lerp(g1, aim) + V((0, 0, .10 * A.hurt)); d = d0.lerp(d1, aim).normalized(); h = h0.lerp(h1, aim) + V((0, .10 * A.hurt, .16 * A.hurt)); p = arm(-1, p.lerp(ch + V((0, -.36, -.12)), .5) + V((.04, -.10, -.03)), p); arm(1, h.lerp(ch + V((0, .32, -.10)), .5) + V((0, .05, -.05)), h)
        n = V((-d.z, 0, d.x)); n = -n if n.z < 0 else n; tube('butt', [p - d * .30 - n * .06, p - d * .16 - n * .03, p + d * .02], .042, wood, e, 8, 2, .030); tube('stock', [p, p + d * .74], .028, wood, e, 8, 1, .020); tube('barrel', [p + d * .08 + n * .026, p + d * 1.10 + n * .026], .019, steel, e, 8, 1); box('lock', tuple(p + d * .06 + n * .03 - Y * .03), (.12, .03, .05), steel, e)
        q = h + d * .14; b = V((q.x - .10, -.12, 0)).lerp(V((q.x + .22, -.30, .02)), 1 - aim); tube('rest', [q - n * .03, b], .013, wood, e, 6, 1)
    elif k == 'sword':      # raised to give the order, then swept down
        q = .45 - .55 * A.wind + 1.05 * A.go - .4 * A.hurt; c = V((-.36 - .10 * A.go + .20 * A.wind, -.32, 1.12 + .42 * A.wind + .04 * A.go)); gp = arm(-1, (c.x * .4 + .06 * A.wind, -.38, 1.14 + .18 * A.wind), c); d = V((-math.sin(q), 0, math.cos(q))); arm(1, (-.04, .36, 1.08), (-.16, .22, .98)); tube('guard', [gp + d * .07 - X * .10, gp + d * .07 + X * .10], .022, trim, e, 5, 1); tube('blade', [gp + d * .06, gp + d * .92], .030, steel, e, 4, 1, .012)
    elif k == 'paper':      # a treaty held up in both hands, then ripped down the middle
        rip = max(A.go, A.kick); up = .10 * A.wind + .14 * A.hurt; pw = mat('treaty', '#f8ecd0', .9); ink = mat('ink', '#7c6c6c', .9); c = ch + V((-.34, 0, -.02 + up))
        for s_ in (-1, 1):
            h = arm(s_, (-.10, s_ * .34, 1.06 + up * .6), c + V((0, s_ * (.17 + .13 * rip), .02 + .10 * rip * s_))); o_ = V((0, s_ * .13 * rip, .10 * rip * s_)); q0 = [V((-.05, s_ * .17, .20)), V((-.05, 0, .22)), V((-.05, s_ * .03, .06)), V((-.05, 0, -.10)), V((-.05, s_ * .17, -.20))]
            mesh('treaty', [c + o_ + q_ for q_ in q0], [(0, 1, 2, 3, 4)], pw, False, e); [box('ink', tuple(c + o_ + V((-.058, s_ * .095, z_))), (.006, .09, .016), ink, e) for z_ in (.13, .05, -.03, -.10)]
    elif k == 'axe':      # a long-handled axe, swung down from over the shoulder
        q = .25 - 1.25 * A.wind + 1.45 * A.go - .5 * A.hurt; c = V((-.32 - .14 * A.go + .22 * A.wind, -.30, 1.02 + .45 * A.wind + .06 * A.go)); gp = arm(-1, (c.x * .4 + .08 * A.wind, -.38, 1.10 + .18 * A.wind), c); d = V((-math.sin(q), 0, math.cos(q))); n = V((-d.z, 0, d.x)); n = n if n.x < 0 else -n; arm(1, (gp - d * .34).lerp(ch + V((0, .30, -.10)), .5), gp - d * .34 + V((0, .05, 0)))
        tube('shaft', [gp - d * .75, gp + d * .92], .024, wood, e, 6, 1); mesh('blade', [gp + d * a + n * b + Y * y for y in (-.02, .02) for a, b in ((.60, .02), (.58, .12), (.64, .20), (.78, .22), (.90, .16), (.84, .02))], [tuple(range(6)), tuple(range(11, 5, -1))] + [(i, 6 + i, 6 + (i + 1) % 6, (i + 1) % 6) for i in range(6)], steel, False, e)
    elif k in ('spear', 'pike'):
        low = (.4, .95, 1, 1, .7, .3)[A.i] if 0 <= A.i < 6 else .25 * A.hurt; gp = V((-.24 - .30 * A.go + .12 * A.wind, -.30, 1.10 - .04 * low + .16 * g('up', 0))); a_ = .06 + 1.44 * low; d = V((-math.sin(a_), 0, math.cos(a_))); arm(-1, (gp.x * .4 + .04, -.36, 1.06), gp)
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
