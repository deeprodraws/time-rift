# Armed riders for the Steppe Storm, built on horse.py.
import math, random
from kit import *
import horse as H_

def tubeline(name, pts, r, m, parent, seg=8, n=5): return loft(name, [tuple(p) + (r, r) for p in pts], m, seg=seg, n=n, parent=parent)

def plates(name, rings, m, parent, w=.055, h=.075, thick=.010, gap=.90, a0=0, a1=2 * math.pi):
    # overlapping rows of small metal plates laced round a body: rings (center, up, right, front, rx, ry, flare)
    vs = []; fs = []
    for ri, (c, up, rt, fr, rx, ry, fl) in enumerate(rings):
        per = (a1 - a0) * (rx + ry) / 2; n = max(5, int(per / (w * gap)))
        for i in range(n):
            q = a0 + (a1 - a0) * (i + .5 * (ri % 2)) / n
            if q > a1: continue
            nrm = (fr * math.cos(q) * ry + rt * math.sin(q) * rx).normalized(); p = c + fr * math.cos(q) * rx + rt * math.sin(q) * ry
            tan = up.cross(nrm).normalized(); dn = (-up + nrm * fl).normalized(); k = len(vs)
            for z, d in ((-.5, .006), (.5, .022)):
                for x in (-.5, .5):
                    for o in (0, thick): vs.append(p + tan * x * w + dn * z * h + nrm * (d + o + .006 * (i % 2)))
            for f in ((0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)): fs.append(tuple(k + j for j in f))
    return mesh(name, vs, fs, m, False, parent)

def sheet(name, fn, nu, nv, m, parent, thick=.012):
    vs = [V(fn(i / nu, j / nv)) for i in range(nu + 1) for j in range(nv + 1)]
    o = mesh(name, vs, [(i * (nv + 1) + j, i * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j) for i in range(nu) for j in range(nv)], m, True, parent)
    s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = thick; return o

def sleeve(name, a, b, c, r, m, parent, seed=0):
    # arm in creased cloth: shoulder a, elbow b, wrist c
    rows = []; rr = random.Random(seed)
    for i in range(15):
        u = i / 14; p = a.lerp(b, u * 2) if u < .5 else b.lerp(c, u * 2 - 1); w = r * (1.12 - .42 * u) * (1 + (.13 if i % 2 else -.10) * rr.uniform(.5, 1.2)); rows.append(tuple(p) + (w, w * .88))
    return loft(name, rows, m, seg=14, n=2, pw=2.5, parent=parent)

BASE = {'hulegu': 'timur', 'raider': 'seljuk', 'prince': 'timur', 'spaniard': 'jurchen', 'cossack': 'jurchen', 'gaucho': 'jurchen', 'caudillo': 'timur'}
def rider(kind, t, parent, A=None):
    A = A or act(0); own = kind
    K = {
        'jurchen': dict(coat='#5a3a2a', coat2='#452b22', horse=lean_dark, cloth='#2f4a66', cloth2='#223650', metal='#6d7078', trim='#8a3a2c'),
        'seljuk': dict(coat='#a79c8e', coat2='#877c72', horse=None, cloth='#7a2a26', cloth2='#541c20', metal='#8d8a86', trim='#b98a3c'),
        'timur': dict(coat='#26222c', coat2='#19161f', horse=None, cloth='#3a2440', cloth2='#26182e', metal='#7c7468', trim='#c08a34'),
        'hulegu': dict(coat='#c8c0b0', coat2='#a89e90', horse=None, cloth='#274a78', cloth2='#1a3050', metal='#8c6a3a', trim='#e0ac44'),
        'raider': dict(coat='#7a5438', coat2='#5c3e2a', horse=None, cloth='#5c6a3c', cloth2='#3e4a2c', metal='#6c6458', trim='#a87a3c'),
        'prince': dict(coat='#94887c', coat2='#6c6058', horse=None, cloth='#a8842c', cloth2='#7c6020', metal='#585c6c', trim='#d8b050'),
        'spaniard': dict(coat='#8c5a38', coat2='#6c442a', horse=None, cloth='#a83428', cloth2='#7c241c', metal='#a4acb8', trim='#e0b048'),
        'cossack': dict(coat='#8c7c74', coat2='#6c5c58', horse=None, cloth='#a83038', cloth2='#7c1c28', metal='#4c5874', trim='#e0b048'),
        'gaucho': dict(coat='#a8784c', coat2='#805838', horse=None, cloth='#b84c3c', cloth2='#843430', metal='#b84c3c', trim='#f0d890'),
        'caudillo': dict(coat='#4c9484', coat2='#347068', horse=None, cloth='#5ca894', cloth2='#3c7c70', metal='#4c9484', trim='#e8b850')}[kind]
    M = dict(coat=mat('coat', K['coat'], .42, 0, K['coat2'], 3, .12, 60), dk=mat('dk', '#121016', .35), hair=mat('hair', {'jurchen': '#17110f', 'seljuk': '#4c4640', 'timur': '#0c0a10', 'hulegu': '#141016', 'raider': '#1a1210', 'prince': '#2c1a12', 'spaniard': '#1c1210', 'cossack': '#3c2418', 'gaucho': '#2c1a12', 'caudillo': '#2c5c58'}[kind], .5),
             cloth=mat('cloth', K['cloth'], .9, 0, K['cloth2'], 5, .5, 22), metal=mat('metal', K['metal'], .34, .85, '#3e3d44', 9, .25, 40), trim=mat('trim', K['trim'], .4, .7, '#5c3c22', 8), leather=mat('leather', '#5a3824', .6, 0, '#33201a', 7, .4, 40),
             skin=mat('skin', '#b97c56', .6, 0, '#99603f', 6, .2, 30), fur=mat('fur', '#6b503c', 1, 0, '#38281f', 14, .9, 60), wood=mat('wood', '#6e4a2e', .6, 0, '#432c1e', 10, .2, 30, (1, 1, 1)), steel=mat('steel', '#c9ccd2', .18, 1), rag=mat('rag', {'jurchen': '#8f2f26', 'seljuk': '#93402a', 'timur': '#7a1c20', 'hulegu': '#a83028', 'raider': '#7a4a2c', 'prince': '#8c2c30', 'spaniard': '#d8a840', 'cossack': '#e0b048', 'gaucho': '#e8c060', 'caudillo': '#3c8478'}[kind], .9, 0, '#451216', 3, .5, 18))
    if own == 'caudillo': M['skin'] = mat('bskin', '#6cb8a0', .5, .3); M['leather'] = mat('bleather', '#3c7468', .5, .3); M['steel'] = mat('steel', '#d8f0e0', .3, .3); M['rag'] = mat('brag', '#3c8478', .7, .2); M['dk'] = mat('bdk', '#1c3c40', .6); M['hair'] = mat('hair', '#347068', .6)
    kind = BASE.get(kind, kind)
    h = H_.horse(t, M['coat'], M['dk'], M['hair'], parent); P = h['P']; HH = h['H']; Q = lambda x, y, z: V((P(x, z)[0], y, P(x, z)[1])); r = random.Random(5); two = 2 * math.pi
    # ---- tack: bridle, breast strap, saddle cloth with a ragged hem
    for u, k in ((.40, .078), (.16, .15)):
        c = V(HH(u, -.005 if u < .3 else .002)); a = V(HH(u, .1)) - V(HH(u, 0)); a.normalize(); w = .064 if u > .3 else .092
        tubeline('strap', [c + a * math.cos(q) * k + V((0, 1, 0)) * math.sin(q) * w for q in [i * two / 14 for i in range(15)]], .010, M['trim'], parent, 6, 2)
    for s in (-1, 1):
        a, b = V(HH(.40, 0)), V(HH(.03, .07)); a.y, b.y = s * .066, s * .078; tubeline('cheekstrap', [a, a.lerp(b, .5) + V((0, s * .018, 0)), b], .009, M['trim'], parent, 6)
        tubeline('rein', [a, Q(-.75, s * .19, 1.45), Q(-.42, s * .12, 1.72)], .009, M['leather'], parent, 6)
        for i in range(7): q = Q(-.71 + .055 * i + .0, s * (.10 + .028 * i), 1.24 + .022 * i); tubeline('tassel', [q, q + V((.05, 0, -.10 - .03 * math.sin(two * t + i)))], .017, M['rag'], parent, 5, 2)
    tubeline('breast', [Q(-.20, -.262, 1.32), Q(-.50, -.24, 1.24), Q(-.73, -.10, 1.17), Q(-.755, 0, 1.15), Q(-.73, .10, 1.17), Q(-.50, .24, 1.24), Q(-.20, .262, 1.32)], .018, M['trim'], parent, 6)
    def blanket(u, v):
        x = -.30 + .66 * u; q = (v - .5) * 2; a = q * 2.15; f = min(1, abs(q) * 1.6); hem = .05 * math.sin(u * 23) + .03 * math.sin(u * 51)
        y = .285 * math.sin(min(abs(a), 1.57)) * (1 if a > 0 else -1); z = 1.505 - .05 * math.cos(u * 3.14) * 0 - (1 - math.cos(min(abs(a), 1.57))) * .30
        if abs(q) > .73: z -= (abs(q) - .73) * (1.3 + hem * 3); y += (1 if q > 0 else -1) * .03 * math.sin(u * 17 + t * two)
        return Q(x + .05 * f * math.sin(t * two), y * 1.03, z)
    sheet('blanket', blanket, 40, 40, M['rag'], parent, .02)
    def saddle(u, v):
        q = (v - .5) * 2; return Q(-.22 + .5 * u, .22 * math.sin(q * 1.2), 1.535 + .11 * (2 * u - 1) ** 4 + .05 * (1 - u) * (2 * u - 1) ** 2 - .13 * q * q)
    sheet('saddle', saddle, 14, 12, M['leather'], parent, .05)
    # ---- the man: he leans into the charge and rides the stride
    rise = .035 * math.sin(two * (t + .35)); lean = {'jurchen': .42, 'seljuk': .10, 'timur': .34}[kind] + {'jurchen': .16, 'seljuk': .06, 'timur': .22}[kind] * A.go - .10 * A.wind - .42 * A.hurt
    hip = Q(.04, 0, 1.63) + V((0, 0, rise)); chest = hip + V((-lean * .62, 0, .42)); neck = chest + V((-lean * .35 - .02, 0, .20)); up = (chest - hip).normalized(); rt = V((0, 1, 0)); fr = rt.cross(up).normalized(); fr = -fr if fr.x > 0 else fr
    twist = {'jurchen': .25, 'seljuk': -.55, 'timur': .35}[kind]; F = (fr * math.cos(twist) - rt * math.sin(twist)).normalized(); R = up.cross(F).normalized(); R = -R if R.y < 0 else R
    loft('torso', [tuple(hip - up * .05) + (.15, .19), tuple(hip + up * .10) + (.145, .18), tuple(hip + up * .28) + (.155, .20), tuple(chest) + (.165, .225), tuple(chest + up * .11) + (.125, .20), tuple(neck) + (.07, .075), tuple(neck + up * .08) + (.062, .065)], M['cloth'], seg=22, side=tuple(R), pw=2.5, parent=parent)
    rows = 9; plates('cuirass', [(hip + up * (.47 - i * .055), up, R, F, .190 - .010 * math.sin(i / 8 * 3.14), .240 - .025 * math.sin(i / 8 * 3.14), .06) for i in range(rows)], M['metal'], parent, .062, .082)
    tubeline('belt', [hip + up * .015 + F * math.cos(q) * .185 + R * math.sin(q) * .225 for q in [i * two / 18 for i in range(19)]], .026, M['trim'], parent, 8, 2)
    for i in range(5): q = -.7 + i * .35; tubeline('stud', [hip + up * .015 + F * math.cos(q) * .205 + R * math.sin(q) * .245, hip + up * .015 + F * math.cos(q) * .225 + R * math.sin(q) * .27], .03, M['trim'], parent, 6, 1)
    for s in (-1, 1):
        # thigh, knee, boot in the stirrup, with an armoured coat skirt over the top
        a = hip + V((-.02, s * .13, -.02)); k = Q(-.33, s * .345, 1.36) + V((0, 0, rise * .4)); an = Q(-.13, s * .37, .97); toe = Q(-.33, s * .40, .93)
        loft('thigh', [tuple(a) + (.13, .11), tuple(a.lerp(k, .5)) + (.12, .10), tuple(k) + (.083, .08), tuple(k.lerp(an, .3)) + (.078, .072)], M['cloth'], seg=14, pw=2.5, parent=parent)
        loft('boot', [tuple(k.lerp(an, .12)) + (.088, .082), tuple(k.lerp(an, .45)) + (.076, .07), tuple(k.lerp(an, .85)) + (.052, .05), tuple(an + V((-.02, 0, -.05))) + (.056, .048), tuple(an.lerp(toe, .6) + V((0, 0, -.03))) + (.045, .046), tuple(toe) + (.02, .03)], M['leather'], seg=14, pw=2.6, parent=parent)
        tubeline('stirrup', [Q(-.06, s * .30, 1.42), an + V((-.06, s * .05, .02)), an + V((-.10, s * .06, -.09)), an + V((-.10, -s * .06, -.09))], .011, M['metal'], parent, 6)
        d = (k - a).normalized(); o = V((0, s, 0)); o = (o - d * o.dot(d)).normalized(); f2 = d.cross(o) * s
        if f2.z < 0: f2 = -f2
        plates('skirt', [(a + d * (.04 + i * .062) + V((.03, 0, 0)), -d, o, f2, .135 + i * .006, .125 + i * .009, .10) for i in range(6)], M['metal'], parent, .062, .085, a0=-.9, a1=2.4)
    # ---- head: a hard face half lost in the shade of the helmet
    look = (V((-1, 0, -.10)) if kind != 'seljuk' else V((-1, -.12, .0))); look = (look + V((0, -.18, 0))).normalized(); c = neck + V((-.035, 0, .175)); hs = V((0, 0, 1)).cross(look).normalized(); hu = look.cross(hs); hu = -hu if hu.z < 0 else hu
    at = lambda f, s, u: c + look * f + hs * s + hu * u
    loft('skull', [tuple(at(0, 0, .13)) + (.05, .05), tuple(at(0, 0, .09)) + (.095, .078), tuple(at(.005, 0, 0)) + (.108, .082), tuple(at(.015, 0, -.075)) + (.095, .070), tuple(at(.035, 0, -.125)) + (.052, .046)], M['skin'], seg=18, side=tuple(hs), pw=2.5, parent=parent)
    loft('nose', [tuple(at(.095, 0, .035)) + (.012, .013), tuple(at(.118, 0, .0)) + (.018, .016), tuple(at(.132, 0, -.032)) + (.021, .024), tuple(at(.10, 0, -.05)) + (.012, .02)], M['skin'], seg=10, side=tuple(hs), parent=parent)
    for s in (-1, 1):
        loft('browridge', [tuple(at(.103, s * .010, .032)) + (.012, .014), tuple(at(.095, s * .046, .040)) + (.012, .014), tuple(at(.055, s * .078, .030)) + (.008, .010)], M['hair'], seg=8, parent=parent)
        loft('cheekbone', [tuple(at(.075, s * .035, -.018)) + (.015, .015), tuple(at(.062, s * .063, -.012)) + (.017, .013), tuple(at(.02, s * .080, .0)) + (.010, .008)], M['skin'], seg=8, parent=parent)
        loft('eyeb', [tuple(at(.094, s * .018, .012)) + (.006, .007), tuple(at(.088, s * .036, .013)) + (.009, .011), tuple(at(.074, s * .054, .012)) + (.005, .006)], M['dk'], seg=8, parent=parent)
        for i in range(5 if own != 'hulegu' else 3): a = at(.112 - i * .006, s * (.006 + i * .012), -.062 - i * .004); tubeline('moust', [a, a + hs * s * .03 - hu * .035, a + hs * s * .035 - hu * .085 - look * .01], .010, M['hair'], parent, 5, 2)
    for i in range(16 if own != 'hulegu' else 0): q = -1.3 + 2.6 * i / 15; a = at(.085 * math.cos(q) + .01, .075 * math.sin(q), -.10); tubeline('beard', [a, a + look * .025 * math.cos(q) - hu * .06, a + V((.03, 0, 0)) - hu * (.10 + .07 * math.cos(q)) + hs * r.uniform(-.02, .02)], .018, M['hair'], parent, 5, 2)
    if own == 'hulegu': loft('beard', [tuple(at(.075, 0, -.085)) + (.03, .03), tuple(at(.085, 0, -.13)) + (.028, .028), tuple(at(.08, 0, -.20)) + (.006, .006)], M['hair'], seg=8, parent=parent)
    if own == 'spaniard':      # a steel helmet with a comb and an upturned brim
        loft('helm', [tuple(at(0, 0, .050)) + (.165, .130), tuple(at(0, 0, .072)) + (.162, .126), tuple(at(0, 0, .092)) + (.126, .106), tuple(at(0, 0, .165)) + (.112, .094), tuple(at(0, 0, .22)) + (.06, .05), tuple(at(0, 0, .235)) + (.01, .01)], M['metal'], seg=18, side=tuple(hs), parent=parent); tubeline('comb', [at(.125 * math.cos(a), 0, .09 + .185 * math.sin(a)) for a in [i * math.pi / 10 for i in range(11)]], .024, M['metal'], parent, 6, 1)
        for q in (1, -1): loft('peak', [tuple(at(q * .12, 0, .06)) + (.03, .065), tuple(at(q * .18, 0, .09)) + (.018, .032), tuple(at(q * .22, 0, .13)) + (.004, .006)], M['metal'], seg=8, side=tuple(hs), parent=parent)
        for i in range(7): tubeline('plume', [at(-.06, .07, .12), at(-.15, .08, .26 + i * .012), at(-.30, .08 + .02 * math.sin(two * t + i), .28 - i * .025), at(-.40, .08, .16 - i * .03)], .024, M['rag'], parent, 5, 3)
    elif own == 'caudillo':      # a general's two-cornered hat, worn sideways, with a gold edge
        gl = M['trim']; W = [(-.34, .02), (-.24, .05), (-.12, .09), (0, .11), (.12, .09), (.24, .05), (.34, .02)]; loft('bicorne', [tuple(at(q, 0, .06 + h + .05 * abs(q) / .34)) + (.02 + 1.05 * h, .02 + .85 * h) for q, h in W], M['metal'], seg=10, n=2, side=tuple(hs), parent=parent, smooth=False); tubeline('hatgold', [at(q, -.07 if abs(q) < .3 else 0, .085 + 2.0 * h + .05 * abs(q) / .34) for q, h in W], .022, gl, parent, 6, 2)
    elif own in ('prince', 'gaucho'):      # a wide felt hat with a long feather
        loft('hat', [tuple(at(0, 0, .052)) + (.245, .215), tuple(at(0, 0, .070)) + (.240, .210), tuple(at(0, 0, .080)) + (.118, .104), tuple(at(0, 0, .17)) + (.106, .092), tuple(at(0, 0, .195)) + (.07, .06)], M['dk'], seg=20, side=tuple(hs), parent=parent); tubeline('band', [at(.122 * math.cos(q), .106 * math.sin(q), .092) for q in [i * two / 18 for i in range(19)]], .016, M['trim'], parent, 6, 1)
        for i in range(9): tubeline('plume', [at(.05, -.10, .10), at(-.08, -.14, .24 + i * .012), at(-.26, -.13 + .02 * math.sin(two * t + i), .26 - i * .02), at(-.42, -.10, .14 - i * .025)], .026, M['rag'], parent, 5, 3)
    elif own == 'cossack':      # a tall round fur hat with a red cloth top, the face left clear
        red = mat('hatred', '#c83440', .8); loft('furhat', [tuple(at(0, 0, .035)) + (.125, .105), tuple(at(0, 0, .06)) + (.155, .130), tuple(at(0, 0, .15)) + (.160, .134), tuple(at(-.01, 0, .23)) + (.140, .118)], mat('hatfur', '#4c3028', 1), seg=10, n=1, side=tuple(hs), parent=parent, smooth=False); loft('furtop', [tuple(at(-.01, 0, .225)) + (.128, .108), tuple(at(-.02, 0, .29)) + (.085, .070), tuple(at(-.03, 0, .31)) + (.02, .02)], red, seg=10, n=1, side=tuple(hs), parent=parent, smooth=False)
    elif kind == 'jurchen' or own == 'raider':
        loft('cap', [tuple(at(0, 0, .055)) + (.128, .105), tuple(at(0, 0, .11)) + (.118, .098), tuple(at(.0, 0, .17)) + (.085, .07), tuple(at(-.01, 0, .24)) + (.03, .028), tuple(at(-.01, 0, .29)) + (.012, .012)], M['metal'], seg=8, n=2, side=tuple(hs), parent=parent, smooth=False)
        fr2 = random.Random(8)
        for i in range(170):
            q = two * fr2.random(); a = at(.128 * math.cos(q), .108 * math.sin(q), .045 + fr2.uniform(-.015, .04)); n = (look * math.cos(q) + hs * math.sin(q)); tubeline('f', [a - n * .015, a + n * .045 + hu * fr2.uniform(-.03, .04)], .014, M['fur'], parent, 4, 1)
        for i in range(120):
            q = 1.25 + fr2.random() * (two - 2.5); a = at(.115 * math.cos(q), .100 * math.sin(q), fr2.uniform(-.13, .04)); n = (look * math.cos(q) + hs * math.sin(q)); tubeline('f', [a - n * .01, a + n * .03 - hu * .05], .014, M['fur'], parent, 4, 1)
    else:
        gold = kind == 'timur'
        loft('helm', [tuple(at(0, 0, .045)) + (.130, .106), tuple(at(0, 0, .10)) + (.124, .102), tuple(at(0, 0, .16)) + (.098, .082), tuple(at(-.005, 0, .225)) + (.05, .044), tuple(at(-.008, 0, .29)) + (.016, .016), tuple(at(-.008, 0, .39)) + (.004, .004)], M['metal'], seg=12, n=3, side=tuple(hs), parent=parent, smooth=False)
        tubeline('band', [at(.134 * math.cos(q), .110 * math.sin(q), .05) for q in [i * two / 18 for i in range(19)]], .019, M['trim'], parent, 6, 2)
        for i in range(6): q = i * two / 6; tubeline('rib', [at(.128 * math.cos(q), .104 * math.sin(q), .08), at(.102 * math.cos(q), .086 * math.sin(q), .16), at(.02 * math.cos(q), .02 * math.sin(q), .28)], .010, M['trim'], parent, 5, 3)
        loft('nasal', [tuple(at(.136, 0, .06)) + (.012, .016), tuple(at(.142, 0, .01)) + (.010, .013), tuple(at(.146, 0, -.03)) + (.006, .018)], M['trim'], seg=6, side=tuple(hs), parent=parent)
        plates('aventail', [(at(-.012, 0, .02 - i * .045), hu, hs, look, .128 + i * .010, .108 + i * .012, .15) for i in range(6)], M['metal'], parent, .036, .058, a0=.95, a1=two - .95)
        if gold:
            tubeline('plume', [at(-.006, 0, .24), at(-.01, 0, .32), at(-.01, 0, .30) + V((.05, 0, .12))], .030, M['rag'], parent, 8, 3)
            for i in range(26): a = at(-.01, 0, .30); q = r.uniform(-1, 1); tubeline('plume', [a, a + V((.07, q * .03, .13)), a + V((.24, q * .07 + .03 * math.sin(two * t + i), .15 + r.uniform(-.03, .05))), a + V((.42 + r.uniform(-.05, .1), q * .10, .02 + .06 * math.sin(two * t + i * .4)))], .016, M['rag'], parent, 5, 3)
    # ---- shoulders and arms
    def arm(s, el, wr, cover=5):
        a = chest + up * .07 + R * s * .215; b = V(el); w = V(wr); sleeve('arm', a, b, w, .085, M['cloth'], parent, s + 3); d = (b - a).normalized(); o = (R * s - d * (R * s).dot(d)); o = o.normalized() if o.length > .05 else up; f3 = d.cross(o)
        plates('pauldron', [(a + d * (-.035 + i * .055), -d, o, f3, .098 + .006 * i, .102 + .006 * i, .14) for i in range(cover)], M['metal'], parent, .055, .078)
        g = (w - b).normalized(); loft('bracer', [tuple(b.lerp(w, .35)) + (.068, .062), tuple(b.lerp(w, .95)) + (.054, .05)], M['leather'], seg=12, n=3, parent=parent)
        loft('fist', [tuple(w - g * .01) + (.040, .038), tuple(w + g * .035) + (.052, .044), tuple(w + g * .08) + (.050, .044), tuple(w + g * .10) + (.03, .03)], M['leather'], seg=10, n=3, pw=3, parent=parent); return w + g * .045
    if kind == 'jurchen':
        a = chest + V((-.05, -.42, -.20)); g = arm(-1, a, a + V((-.30 + .22 * A.wind - .16 * A.go, .06, .03 + .10 * A.wind))); arm(1, chest + V((-.18, .33, -.22)), Q(-.40, .12, 1.74))
        d = V((-1, -.10, -.13 + .20 * A.wind - .12 * A.go + .45 * A.hurt)).normalized(); Z = g + d * 2.05; tubeline('lance', [g - d * 1.1, g, Z], .021, M['wood'], parent, 8); n = V((0, 0, 1))
        s2 = d.cross(n).normalized(); u2 = s2.cross(d); mesh('blade', [Z - d * .02 + u2 * .02, Z + d * .10 + u2 * .055, Z + d * .40, Z + d * .10 - u2 * .055, Z - d * .02 - u2 * .02, Z + d * .12 + s2 * .02, Z + d * .12 - s2 * .02], [(0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 4, 5), (4, 0, 5), (1, 0, 6), (2, 1, 6), (3, 2, 6), (4, 3, 6), (0, 4, 6)], M['steel'], False, parent)
        for i in range(22): p = Z - d * (.02 + r.uniform(0, .05)); tubeline('tuft', [p, p + V((.10, r.uniform(-.06, .06), -.05 + r.uniform(-.06, .06))), p + V((.32, r.uniform(-.10, .10), -.12 + .05 * math.sin(two * t + i)))], .013, M['rag'], parent, 5, 2)
        # round shield on his back
        c2 = chest + V((.21, -.10, .0)); n = V((.75, -.62, .12)).normalized(); e1 = n.cross(V((0, 0, 1))).normalized(); e2 = n.cross(e1)
        for q0, q1, rr0, rr1, mm in ((0, .05, 0.0, .30, 'leather'),):
            vs = [c2 + n * .09]; fs = []; N = 28
            for k, (rad, hh) in enumerate(((.08, .085), (.20, .05), (.31, 0))): vs += [c2 + n * hh + e1 * math.cos(i * two / N) * rad + e2 * math.sin(i * two / N) * rad for i in range(N)]
            for i in range(N): fs.append((0, 1 + i, 1 + (i + 1) % N)); [fs.append((1 + N * k + i, 1 + N * k + N + i, 1 + N * k + N + (i + 1) % N, 1 + N * k + (i + 1) % N)) for k in range(2)]
            mesh('shield', vs, fs, M['leather'], True, parent)
        tubeline('rim', [c2 + e1 * math.cos(i * two / 24) * .31 + e2 * math.sin(i * two / 24) * .31 for i in range(25)], .017, M['metal'], parent, 6, 1); loft('boss', [tuple(c2 + n * .07) + (.085, .085), tuple(c2 + n * .12) + (.06, .06), tuple(c2 + n * .15) + (.01, .01)], M['metal'], seg=12, parent=parent)
    elif kind == 'seljuk':
        aim = V((-.96, .22, .07 + .06 * A.wind + .35 * A.hurt)).normalized(); s0 = chest + up * .06 + V((0, -.10, 0)); g = arm(-1, s0 + aim * .40 + V((0, -.04, -.01)), s0 + aim * .66, 5); pull = .24 + .03 * math.sin(two * t) - .12 * A.wind + .30 * A.go; st = s0 + aim * pull; side = aim.cross(V((0, 0, 1))).normalized()
        arm(1, s0 + V((.22, .30, .02)) - aim * .05, st - aim * (.02 + .52 * A.go) + V((.0, .03 + .06 * A.go, 0)), 5); bu = side.cross(aim).normalized()
        b0 = g + aim * .03; lim = [b0 + bu * v * .62 + aim * (.10 * math.cos(v * 1.9) - .04 - .20 * v * v + (.10 if abs(v) > .92 else 0)) for v in [i / 8 - 1 for i in range(17)]]
        loft('bow', [tuple(p) + (.018, .026) for p in lim], M['wood'], seg=8, n=3, parent=parent); tubeline('string', [lim[0], st, lim[-1]], .005, M['steel'], parent, 5, 1) if False else [tubeline('string', [x, st], .005, M['steel'], parent, 5, 1) for x in (lim[0], lim[-1])]
        if A.go < .1: tubeline('arrow', [st, b0 + aim * .24], .010, M['wood'], parent, 6, 2); q = b0 + aim * .22; loft('head', [tuple(q) + (.026, .012), tuple(q + aim * .05) + (.022, .01), tuple(q + aim * .13) + (.001, .001)], M['steel'], seg=6, n=2, parent=parent)
        a = hip + V((.16, -.24, .10)); d = V((.42, -.10, .62)).normalized(); loft('quiver', [tuple(a - d * .28) + (.06, .05), tuple(a) + (.078, .06), tuple(a + d * .27) + (.09, .07)], M['leather'], seg=12, pw=2.6, parent=parent)
        for i in range(9): p = a + d * .24 + V((r.uniform(-.05, .05), r.uniform(-.04, .04), 0)); tubeline('shaft', [p, p + d * .20], .008, M['wood'], parent, 5, 1); loft('fletch', [tuple(p + d * .15) + (.022, .006), tuple(p + d * .27) + (.024, .006)], M['rag'], seg=6, n=1, parent=parent)
    else:
        sw = .10 * math.sin(two * t); a = chest + V((.10 - .42 * A.go, -.46 + .10 * A.go, .16 - .20 * A.go)); w = a + V((.12 + .06 * A.wind - .50 * A.go, -.14, .20 + .08 * A.wind - .16 * A.go)); g = arm(-1, a, w); arm(1, chest + V((-.16, .32, -.22)), Q(-.40, .12, 1.74)); q = -.785 + sw * (1 - A.on) - .35 * A.wind + 2.75 * A.go - .5 * A.hurt; d = V((-math.sin(q), -.12, math.cos(q))).normalized(); n = V((-math.cos(q), 0, -math.sin(q))).normalized()
        tubeline('grip', [g - d * .09, g + d * .10], .022, M['leather'], parent, 8); tubeline('guard', [g + d * .10 - n * .12, g + d * .115, g + d * .10 + n * .12], .020, M['trim'], parent, 8)
        vs = []; fs = []; N = 16; s2 = d.cross(n).normalized()
        for i in range(N + 1): u = i / N; p = g + d * (.10 + .92 * u) - n * (.26 * u * u - .05 * u); w2 = .058 * (1 + .35 * math.sin(u * 3)) * (1 - u ** 6); vs += [p + n * w2, p + s2 * .008 * (1 - u), p - n * w2, p - s2 * .008 * (1 - u)]
        for i in range(N): fs += [(i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k) for k in range(4)]
        mesh('sabre', vs, fs, M['steel'], False, parent)
        def cloak(u, v):
            q = (v - .5) * 2; o = chest + up * .13 + R * q * (.24 + .28 * u); wv = math.sin(u * 7 - two * t + q * 2.0) * .13 * u + math.sin(u * 13 - two * t * 1 + q * 5) * .045 * u
            fold = .045 * math.sin(q * 13 + u * 3) * (.3 + u); return o + V((.12 + 1.45 * u + .05 * math.sin(q * 9) * u, wv * .8, -.05 - .52 * u * u + .10 * u + wv + fold - .10 * q * q * (1 - u)))
        sheet('cloak', cloak, 46, 46, M['rag'], parent, .015)
        for i in range(150): q = r.uniform(-1.25, 1.25); a = neck + V((0, 0, -.03)) + F * (-.10 - .02) * math.cos(q * 1.5) * .9 + R * .17 * math.sin(q * 1.2) + V((0, 0, r.uniform(-.03, .04))); tubeline('f', [a, a + V((r.uniform(.0, .06), r.uniform(-.04, .04), r.uniform(-.05, .05)))], .018, M['fur'], parent, 4, 1)
lean_dark = None
