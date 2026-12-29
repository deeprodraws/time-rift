# The Autocrat, chapter 14: Peter the Great, giant, with the shears he took to his nobles' beards.
# blender -b -P tools/blender/autocrat.py -- OUT part frames scale samples    parts: land | tsar | cossacks | boyars | police
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import people as pp; import rider as rd
N = 8

def tsar(f, e, A):
    # about 3.6 tall: high boots, a long green coat with red facings, a blue sash, long dark hair, a moustache and a gold crown edged with fur
    w = tau * f / N; go, wd, hu = A.go, A.wind, A.hurt; br = .012 * math.sin(w); on = max(go, wd * .6)
    coat = mat('coat', '#2f7c5c', .85); coatd = mat('coatd', '#205444', .9); red = mat('face', '#c83c40', .8); gold = mat('gold', '#e8b040', .35, .4); skin = mat('skin', '#dca078', .6); hair = mat('hair', '#4c2c24', .7); boot = mat('boot', '#30242c', .5); white = mat('linen', '#f0e8dc', .8); sash = mat('sash', '#4c84cc', .6); fur = mat('fur', '#7c5440', 1); ew = mat('ew', '#fff0e0', .4); dk = mat('dk', '#181218', .5); steel = mat('steel', '#ccd8e8', .25, .5); jewel = mat('jewel', '#d83c5c', .3, emit=.4); star = mat('star', '#ffd860', .3, emit=.9 + .3 * math.sin(w) + 2.5 * on); ln = .10 * go - .08 * wd - .16 * hu
    for s in (-1, 1):
        q = (.26 if s < 0 else -.10) * (1 + .5 * go); loft('leg', [(0, s * .24, 1.55, .24, .22), (-q * .5, s * .27, 1.18, .19, .18), (-q, s * .28, .95, .16, .16)], white, seg=12, parent=e); loft('boot', [(-q, s * .28, 1.10, .22, .21), (-q, s * .28, 1.0, .20, .19), (-q + .02, s * .28, .55, .16, .15), (-q + .02, s * .28, .20, .13, .13), (-q - .05, s * .29, .10, .15, .14), (-q - .28, s * .30, .08, .11, .13), (-q - .44, s * .31, .10, .03, .06)], boot, seg=12, parent=e); tube('cuffb', [V((-q + .225 * math.cos(a), s * .28 + .215 * math.sin(a), 1.08)) for a in [i * tau / 12 for i in range(13)]], .035, fur, e, 6, 1)
    hip = V((0, 0, 1.72)); ch = V((-ln * .7, 0, 2.38 + br)); nk = V((-ln, 0, 2.78 + br))
    def skirt(u, v):      # open down the front, swinging behind
        a = .30 + v * (tau - .60); q = .30 + .20 * u; return (-(q + .02 * math.sin(v * 40) * u) * math.cos(a) + .05 * u + .05 * u * math.sin(w) + .14 * go * u, (q + .04) * math.sin(a), 1.78 - .80 * u)
    cloth('skirt', skirt, 8, 34, coat, e, .03); [cloth('lapel', lambda u, v, s=s: V(skirt(u, (.0 + .07 * v) if s > 0 else 1 - .07 * v)) + V((-.03, 0, 0)), 8, 4, red, e, .02) for s in (-1, 1)]; tube('hemr', [V(skirt(1, v)) for v in [i / 26 for i in range(27)]], .035, gold, e, 5, 1)
    loft('trunk', [(0, 0, 1.62, .30, .35), tuple(hip) + (.29, .34), tuple(hip.lerp(ch, .5)) + (.30, .38), tuple(ch) + (.32, .46), tuple(ch.lerp(nk, .65)) + (.23, .40), tuple(nk) + (.12, .13)], coat, seg=20, pw=2.5, parent=e)
    F = lambda y, z, o=0: V((-(.315 + o) * math.sqrt(max(.05, 1 - (y / .50) ** 2)) - ln * .7 * max(0, min(1, (z - 1.72) / .66)), y, z + br))
    for s in (-1, 1): cloth('lapel', lambda u, v, s=s: F(s * (.05 + .13 * v * (1 - .3 * u)), 2.58 - .82 * u, .02), 10, 3, red, e, .03); [loft('btn', [tuple(F(s * .16, 2.50 - i * .15, .05)) + (.032, .032), tuple(F(s * .16, 2.50 - i * .15, .08)) + (.02, .02)], gold, seg=6, n=1, side=(0, 0, 1), parent=e) for i in range(5)]
    cloth('vest', lambda u, v: F(-.05 + .10 * v, 2.60 - .85 * u, .015), 8, 3, white, e, .02); tube('belt', [V((-.31 * math.cos(a), .36 * math.sin(a), 1.76)) for a in [i * tau / 18 for i in range(19)]], .055, gold, e, 6, 1); box('buckle', (-.35, 0, 1.76), (.05, .15, .15), gold, e)
    cloth('sash', lambda u, v: F(-.34 + .62 * u, 2.62 - .80 * u - .13 * v, .055), 14, 3, sash, e, .02)
    c0 = F(.20, 2.24, .09)      # the star on his chest: the glowing heart of the boss
    mesh('star', [c0 + V((-.05, 0, 0))] + [c0 + V((0, math.sin(i * tau / 16) * (.165 if i % 2 == 0 else .075), math.cos(i * tau / 16) * (.165 if i % 2 == 0 else .075))) for i in range(16)], [(0, 1 + i, 1 + (i + 1) % 16) for i in range(16)], star, False, e)
    for s in (-1, 1): loft('epaul', [(ch.x + .02, s * .36, 2.66 + br, .10, .08), (ch.x + .02, s * .48, 2.63 + br, .15, .10), (ch.x + .02, s * .58, 2.55 + br, .08, .05)], gold, seg=8, n=1, side=(1, 0, 0), parent=e)
    # head, 1.75 times a soldier's
    K = 2.05; hc = nk + V((-.02 + .05 * hu, 0, .30)); look = V((-1, -.20 + .03 * math.sin(w), -.10 + .25 * hu)).normalized(); hs = Z.cross(look).normalized(); hu_ = look.cross(hs); hu_ = -hu_ if hu_.z < 0 else hu_; at = lambda a, b, c: hc + (look * a + hs * b + hu_ * c) * K; L = lambda n, rows, m, seg=12, **q: loft(n, [tuple(at(*r_[:3])) + (r_[3] * K, r_[4] * K) for r_ in rows], m, seg=seg, side=tuple(hs), parent=e, **q)
    for s in (-1, 1): L('locks', [(-.01, s * .080, .09, .05, .035), (-.005, s * .105, .0, .062, .040), (.0, s * .118, -.10, .066, .044), (-.01, s * .122, -.20, .045, .036)], hair, 10)
    L('locks', [(-.07, 0, .10, .06, .08), (-.085, 0, -.05, .07, .10), (-.08, 0, -.20, .05, .10)], hair, 10)
    L('head', [(0, 0, .12, .05, .05), (0, 0, .05, .100, .080), (.008, 0, -.03, .098, .078), (.02, 0, -.09, .076, .062), (.028, 0, -.135, .036, .036)], skin, 20); L('neck', [(-.02, 0, -.09, .055, .055), (-.02, 0, -.18, .06, .06)], skin, 10); L('nose', [(.092, 0, .03, .011, .012), (.118, 0, -.012, .018, .016), (.128, 0, -.030, .016, .018), (.098, 0, -.045, .010, .014)], skin, 8)
    for s in (-1, 1):
        L('iris', [(.096, s * .020, .008, .010, .010), (.094, s * .046, .008, .010, .010)], dk, 8); tube('browh', [at(.106, s * .010, .030), at(.100, s * .040, .044), at(.075, s * .068, .034)], .014 * K, hair, e, 6, 2); tube('mou', [at(.114, s * .002, -.052), at(.106, s * .036, -.060), at(.090, s * .062, -.040)], .012 * K, hair, e, 6, 3, .004 * K)
    cloth('cravat', lambda u, v: nk + V((-.13 - .06 * math.sin(u * 3), (v - .5) * (.20 + .06 * u), .02 - .26 * u)), 6, 4, white, e, .03)
    # the crown: a band of fur, a domed gold cap, a cross
    L('furb', [(0, 0, .072, .120, .100), (0, 0, .085, .136, .116), (0, 0, .115, .136, .116), (0, 0, .128, .118, .100)], fur, 14); L('crown', [(0, 0, .12, .108, .092), (0, 0, .17, .106, .090), (0, 0, .225, .070, .060), (0, 0, .25, .02, .02)], gold, 10)
    for i in range(6): a = tau * i / 6 + .2; tube('crown', [at(.112 * math.cos(a), .096 * math.sin(a), .13), at(.110 * math.cos(a), .094 * math.sin(a), .18), at(.02 * math.cos(a), .02 * math.sin(a), .255)], .012 * K, red if i % 2 else gold, e, 5, 2)
    L('jewel', [(.118, 0, .15, .010, .010), (.124, 0, .165, .018, .018), (.118, 0, .18, .010, .010)], jewel, 6); box('crown', tuple(at(0, 0, .30)), (.05, .05, .20), gold, e); box('crown', tuple(at(0, 0, .315)), (.05, .14, .05), gold, e, (0, 0, -.2))
    def arm(s, b, c):
        a = ch + V((0, s * .46, .22)); b, c = V(b), V(c); loft('sleeve', [tuple(a) + (.17, .16), tuple(a.lerp(b, .5)) + (.155, .15), tuple(b) + (.14, .14), tuple(b.lerp(c, .55)) + (.14, .135), tuple(b.lerp(c, .72)) + (.15, .145)], coat, seg=12, n=2, parent=e); d = (c - b).normalized(); loft('cuff', [tuple(b.lerp(c, .66)) + (.175, .17), tuple(b.lerp(c, .92)) + (.20, .19)], red, seg=10, n=1, parent=e); loft('lace', [tuple(b.lerp(c, .90)) + (.13, .13), tuple(c) + (.14, .13)], white, seg=8, n=1, parent=e); loft('fist', [tuple(c) + (.08, .08), tuple(c + d * .10) + (.105, .10), tuple(c + d * .19) + (.05, .06)], skin, seg=8, n=1, parent=e); return c + d * .10
    # the giant shears, held open in both hands: they swing back, then snap shut at you
    p = V((-.62 - .26 * go + .30 * wd, -.30, 1.86 + .34 * wd - .10 * go + .12 * hu)); aim = V((-1, -.10, .42 + .55 * wd - .50 * go + .30 * hu)).normalized(); n = V((-aim.z, 0, aim.x)).normalized(); n = -n if n.z < 0 else n; op = math.radians(11 + 5 * math.sin(w) * (1 - A.on) + 17 * wd * (go < .5) - (9 if go > .8 else 5 * go) + 6 * hu)
    h = []
    for s in (-1, 1):
        d = (aim * math.cos(op) + n * s * math.sin(op)).normalized(); m = V((-d.z, 0, d.x)).normalized(); m = -m if m.z < 0 else m; y = Y * -.03 * s
        mesh('shear', [p + d * a + m * s * b + y + Y * t for t in (-.022, .022) for a, b in ((-.08, -.05), (.12, -.10), (1.02, -.02), (1.22, .0), (.95, .06), (.40, .105), (-.05, .08))], [tuple(range(7)), tuple(range(13, 6, -1))] + [(i, 7 + i, 7 + (i + 1) % 7, (i + 1) % 7) for i in range(7)], steel, False, e)
        b = p - d * .42 - Y * .0 * s; c = b - d * .16; tube('hand_', [p, b + d * .04], .045, dk, e, 6, 1); tube('loop_', [c + (d * math.cos(a) + m * math.sin(a)) * .15 for a in [i * tau / 12 for i in range(13)]], .040, dk, e, 6, 1); h.append(c)
    loft('pin', [tuple(p - Y * .09) + (.07, .07), tuple(p - Y * .13) + (.03, .03)], gold, seg=8, n=1, side=(1, 0, 0), parent=e)
    lo, hi = sorted(h, key=lambda q: q.z); arm(-1, (-.10 + .14 * wd - .12 * go, -.82, 1.92 + .16 * wd), lo + V((.10, -.08, -.02))); arm(1, (-.12, .70, 2.02 + .16 * wd), hi + V((.10, .10, .04)))

def lights():
    world('#6078a0', .95); sun((.80, .22, -.36), 4.4, '#ffd0a8', .03); sun((-.5, .6, -.4), 1.4, '#7c9ce0', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 240, '#c0d0f0'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1100, '#ffc8b0')
def onion(x, y, z, q, m, e=None):      # an onion dome with its cross
    loft('dome', [(x, y, z, q * .55, q * .55), (x, y, z + q * .35, q * .95, q * .95), (x, y, z + q * .75, q, q), (x, y, z + q * 1.25, q * .62, q * .62), (x, y, z + q * 1.7, q * .22, q * .22), (x, y, z + q * 2.1, .05, .05)], m, seg=12, n=1, parent=e, smooth=False); g = mat('cross', '#ffd060', .4); box('cr', (x, y, z + q * 2.5), (.10 + q * .05, .1, q * .9), g, e); box('cr', (x, y, z + q * 2.6), (q * .5, .1, .10 + q * .05), g, e)

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6)
        if part == 'land':
            stage(k, sm); lights(); snow = mat('snow', '#dce4f4', .95); snow2 = mat('snow2', '#f4f4fc', .95); path = mat('path', '#a8b0cc', .95); br = mat('brick', '#a84440', .95); br2 = mat('brick2', '#c86050', .95); wh = mat('white', '#ece0d8', .95); dk = mat('dkw', '#3c2838', 1); lit = mat('litw', '#ffc860', .5, emit=1.2); gr = mat('groof', '#3c7c70', .9); tr = mat('fir', '#2c4c58', 1); far = mat('far', '#7c84ac', 1)
            hs = lambda x, y: .10 * noise.noise(V((x * .5, y * .6, 0))) + .03 * noise.noise(V((x * 2, y * 2, 0)))
            cloth('snowg', lambda u, v: (lambda y: ((u - .5) * (12 + y * 1.7), y, hs((u - .5) * (12 + y * 1.7), y)))(3 + 50 * v ** 1.6), 240, 150, snow, None, .001)
            cloth('track', lambda u, v: (lambda y: (3.2 - 7.5 * v + math.sin(v * 5) * .6 + (u - .5) * (1.5 + v), y, .03 + hs(0, y)))(6 + 22 * v), 10, 60, path, None, .001)
            cloth('ridge', lambda u, v: ((u - .5) * 190, 80, -1 + v * (3.0 + 2.5 * abs(noise.fractal(V((u * 9, 3, 0)), .9, 2.1, 4)))), 160, 2, far, None, .01)
            # the Kremlin: a red wall with swallow-tail teeth, gate towers, white churches with coloured domes behind it
            Y0 = 58
            for x0, x1 in ((-13, 33),): box('wall', ((x0 + x1) / 2, Y0, 2.1), (x1 - x0, 1.2, 4.2), br); [box('merl', (x0 + .5 + i * 1.1, Y0 - .2, 4.7), (.62, .8, 1.0), br2) for i in range(int((x1 - x0) / 1.1))]; box('cap', ((x0 + x1) / 2, Y0 - .65, 4.15), (x1 - x0, .3, .25), snow2); [box('loop', (x0 + 1 + i * 2.2, Y0 - .64, 2.6), (.30, .1, .8), dk) for i in range(20)]
            def tower(x, y, q, h, roof):
                box('tw', (x, y, h / 2), (q, q, h), br); box('tw', (x, y, h * .62), (q * 1.12, q * 1.12, h * .06), wh); box('tw', (x, y, h * 1.10), (q * .72, q * .72, h * .22), br2); [box('wn', (x + i * q * .24, y - q * .52, h * .82), (q * .14, .1, h * .10), lit) for i in (-1, 1)]; loft('sp', [(x, y, h, q * .74, q * .74), (x, y, h * 1.06, q * .52, q * .52)], snow2, seg=4, n=1, smooth=False); loft('sp', [(x, y, h * 1.20, q * .56, q * .56), (x, y, h * 1.75, .06, .06)], roof, seg=4, n=1, smooth=False); g = mat('cross', '#ffd060', .4); box('cr', (x, y, h * 1.82), (.14, .1, h * .16), g); box('sg', (x, y - q * .54, .9 * q), (q * .5, .1, q * .95), dk)
            tower(-7.5, Y0 - .6, 3.0, 6.6, gr); tower(9.5, Y0 - .8, 3.6, 8.2, gr); tower(27.0, Y0 - .6, 3.0, 6.6, gr)
            cols = [mat('d%d' % i, c, .5) for i, c in enumerate(('#e8b040', '#3c84b8', '#e8b040', '#c84858', '#4ca080'))]
            for x, y, w_, h, ds in ((1.5, 68, 5.4, 7.6, ((0, 1.7, 0), (-1.9, 1.05, 1), (1.9, 1.05, 1))), (20.5, 70, 6.4, 8.6, ((0, 2.0, 3), (-2.2, 1.2, 4), (2.2, 1.2, 2))), (36, 70, 5, 7, ((0, 1.6, 0),))):
                box('ch', (x, y, h / 2), (w_, 4, h), wh); box('chs', (x, y - 2.02, h * .98), (w_ * 1.04, .2, .4), snow2); [box('wn', (x + i * w_ * .28, y - 2.05, h * .78), (.5, .1, 1.5), dk if i else lit) for i in (-1, 0, 1)]
                for dx, q, c in ds: loft('drum', [(x + dx, y - .5, h - .2, q * .62, q * .62), (x + dx, y - .5, h + 1.3, q * .58, q * .58)], wh, seg=10, n=1); onion(x + dx, y - .5, h + 1.3, q, cols[c])
            for i, (x, y, h) in enumerate(((-14, 40, 6), (-11.5, 44, 7.5), (-17.5, 42, 7), (-20.5, 46, 8), (-8.4, 48, 6.5), (-24, 44, 7), (-6.2, 46, 5))):
                for j in range(4): z = h * (.12 + j * .21); q = h * (.24 - j * .048); loft('firt', [(x, y, z, q, q), (x, y, z + h * .30, .04, .04)], tr, seg=8, n=1, smooth=False); loft('firs', [(x, y - .05, z + h * .10, q * .74, q * .70), (x, y - .05, z + h * .31, .05, .05)], snow2, seg=8, n=1, smooth=False)
            for i in range(26): x = r.uniform(-7, 7); y = r.uniform(4.6, 14); q = r.uniform(.10, .34); crag((x, y, hs(x, y) - q * .15), q, snow2, None, i, (1.8, 1, .5), 10)
        elif part == 'tsar':
            stage(k, sm, .3, 1, 576); lights(); point((1.4, 7.4, 3.2), 120, '#ffe4c8', .4); e = group((3.05, 11.0, 0), 33, .94); tsar(f, e, A); tilt(e, 5 * A.hurt - 2 * A.go, 0, .10 * A.hurt - .10 * A.go); catcher('#dce4f4')
        elif part == 'cossacks':
            stage(k, sm, .05, .85); lights(); e = group()
            for i, (x, y) in enumerate(((-1.55, 10.4), (-.85, 12.4))): q = group((x, y, 0), 30, .84, e); rd.rider('cossack', (f + i * 3) / N, q, A); tilt(q, 5 * A.wind - 2 * A.go + 5 * A.hurt, .75, .10 * A.hurt)
            catcher('#dce4f4')
        elif part == 'boyars':
            stage(k, sm, .1, .95); lights(); base = dict(head='fur', beard='long', arm='axe', hem=.22, hemtrim=1, trim='#e8b850', boot='#5c2c30'); L = [dict(base, id='a', coat='#a83848', coat2='#5c3830', hair='#d8ccc0'), dict(base, id='b', coat='#5c4c9c', coat2='#4c3038', hair='#8c4c28', seed=5), dict(base, id='c', coat='#b87830', coat2='#54342c', hair='#5c4840', seed=7)]
            pp.ranks(L, [(0, .15, 15.6), (1, 1.15, 15.2), (2, 2.15, 15.8), (2, .75, 17.4), (0, 1.8, 17.6)], f, N, A, 28, 1.22); catcher('#dce4f4')
        else:
            stage(k, sm, .25, 1); lights(); base = dict(head='tricorn', arm='musket', hem=.50, coat2='#2c2440', trim='#d8dce8', boot='#241c2c', legs='#d8d0cc', hair='#5c4434'); L = [dict(base, id='a', coat='#4c4470'), dict(base, id='b', coat='#403a64', seed=5, hair='#2c2028')]
            pp.ranks(L, [(0, 3.05, 9.6), (1, 3.85, 9.3), (0, 4.6, 9.7)], f, N, A, 28, .92); point((2.4, 8.4, 1.4), 120 * A.go, '#ffc060', .2); catcher('#dce4f4')
        shoot(f'{out}/{part}_{f}.png')
