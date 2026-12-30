# A galloping horse with real joints. pose(t): t from 0 to 1 is one stride.
import math, random, bpy
from kit import *

def bend(hip, foot, a, b, fwd):
    d = foot - hip; L = min(d.length, (a + b) * .995); d = d.normalized() * L
    k = (a * a - b * b + L * L) / (2 * L); h = math.sqrt(max(0, a * a - k * k)); n = V((-d.z, 0, d.x)).normalized() * fwd
    return hip + d.normalized() * k + n * h, hip + d

def stroll(t, reach, back, lift):
    t %= 1
    if t < .64: return -reach + (reach + back) * t / .64, 0
    u = (t - .64) / .36; return back - (reach + back) * u * u * (3 - 2 * u), math.sin(math.pi * u) * lift

def step(t, reach, back, lift):
    # where the hoof is: on the ground sliding back, or swinging forward
    t %= 1
    if t < .28: u = t / .28; return -reach + (reach + back) * u, 0
    u = (t - .28) / .72; e = u * u * (3 - 2 * u); return back - (reach + back) * e, math.sin(math.pi * u) ** .8 * lift

def horse(t, coat, dark, hair, parent, lean=1.0, walk=False, gaunt=0, eyes=None, droop=0):
    B = []; bob = math.sin(2 * math.pi * (t + .1)) * .05; pit = math.sin(2 * math.pi * t) * .05; nod = math.sin(2 * math.pi * (t + .2)) * .05
    W = lean
    if walk: bob, pit, nod = bob * .35, pit * .25, nod * 1.2
    def P(x, z): return x, z + bob + x * pit
    def row(x, z, h, w, y=0): X, Z = P(x, z); return (X, y, Z, h, w * W)
    trunk = [(-.70, 1.13, .10, .10), (-.62, 1.15, .24, .17), (-.44, 1.20, .355, .21), (-.18, 1.155, .335, .245), (.10, 1.165, .30, .26), (.34, 1.215, .265, .245), (.56, 1.25, .275, .245), (.76, 1.22, .24, .20), (.90, 1.17, .12, .11)]
    B.append(loft('trunk', [row(*r) for r in trunk], seg=28, pw=2.25))
    nk = [(-.40, 1.34, .30, .15), (-.62, 1.50, .235, .105), (-.84, 1.68 + nod, .165, .082), (-1.02, 1.82 + nod, .125, .075), (-1.10, 1.88 + nod, .09, .07)]
    nk = [(x, z - droop * (-x - .4), h, w) for x, z, h, w in nk]
    B.append(loft('neck', [row(*r) for r in nk], seg=24, pw=2.2))
    hx, hz = P(-1.05, 1.87 + nod - droop * .65); hd = V((-.80, 0, -.60 + nod)).normalized(); up = V((-hd.z, 0, hd.x)); up = -up if up.z < 0 else up
    def H(u, v): q = V((hx, 0, hz)) + hd * u + up * v; return q.x, 0, q.z
    B.append(loft('head', [(*H(-.07, 0), .07, .05), (*H(.02, -.01), .125, .078), (*H(.14, -.02), .135, .086), (*H(.27, -.005), .098, .064), (*H(.40, .005), .072, .05), (*H(.50, 0), .066, .054), (*H(.555, -.01), .035, .036)], seg=22, pw=2.5))
    for s in (-1, 1): B.append(loft('cheek', [(*H(.05, -.05)[:1], s * .058, H(.05, -.05)[2], .075, .03), (H(.17, -.05)[0], s * .06, H(.17, -.05)[2], .07, .028), (H(.25, -.03)[0], s * .05, H(.25, -.03)[2], .02, .012)], seg=12)); B.append(loft('brow', [(H(.05, .07)[0], s * .055, H(.05, .07)[2], .025, .02), (H(.13, .065)[0], s * .065, H(.13, .065)[2], .028, .022), (H(.24, .04)[0], s * .045, H(.24, .04)[2], .012, .01)], seg=10))
    hooves = []; G = {}
    for s, ph, kind in ((-1, .42, 'f'), (1, .54, 'f'), (-1, 0, 'h'), (1, .12, 'h')):
        y = s * (.135 if kind == 'f' else .15) * W; fx, fz = stroll(t + {(-1, 'f'): .25, (1, 'f'): .75, (-1, 'h'): 0, (1, 'h'): .5}[(s, kind)], .30, .30, .20) if walk else step(t + ph, .62 if kind == 'f' else .58, .50 if kind == 'f' else .62, .50 if kind == 'f' else .40)
        swing = fz / .5
        if kind == 'f':
            sh = V((P(-.46, 1)[0], y, P(-.46, .93)[1])); fet = V((-.46 + fx, y, .16 + fz)); kn, fet = bend(sh, fet, .42, .37, 1 if False else -1)
            if kn.x > (sh.x + fet.x) / 2: kn, fet = bend(sh, V((-.46 + fx, y, .16 + fz)), .42, .37, 1)
            tip = fet + (V((-.085, 0, -.10)) if swing < .15 else V((.10 * min(1, swing * 2), 0, -.09)))
            B.append(loft('fl', [(sh.x + .02, y * .85, sh.z + .24, .15, .06), (sh.x, y, sh.z + .05, .115, .075), tuple(sh.lerp(kn, .35)) + (.082, .06), tuple(sh.lerp(kn, .8)) + (.05, .042), tuple(kn) + (.052, .048), tuple(kn.lerp(fet, .25)) + (.036, .032), tuple(kn.lerp(fet, .75)) + (.033, .027), tuple(fet) + (.043, .037), tuple(fet.lerp(tip, .6)) + (.032, .032), tuple(tip) + (.038, .04)], seg=16, n=5, pw=2.4))
        else:
            sh = V((P(.60, 1)[0], y * .9, P(.60, 1.10)[1])); st = V((.50 + fx * .28, y, .88 + bob)); fet = V((.66 + fx, y, .16 + fz)); hk, fet = bend(st, fet, .40, .40, 1)
            if hk.x < (st.x + fet.x) / 2: hk, fet = bend(st, fet, .40, .40, -1)
            tip = fet + (V((-.085, 0, -.10)) if swing < .15 else V((.10 * min(1, swing * 2), 0, -.09)))
            B.append(loft('hl', [(sh.x + .06, y * .8, sh.z + .16, .13, .07), (sh.x + .02, y * .95, sh.z, .20, .11), tuple(sh.lerp(st, .6)) + (.18, .10), tuple(st) + (.135, .08), tuple(st.lerp(hk, .45)) + (.088, .058), tuple(st.lerp(hk, .85)) + (.05, .038), tuple(hk) + (.055, .042), tuple(hk.lerp(fet, .3)) + (.04, .033), tuple(hk.lerp(fet, .78)) + (.035, .029), tuple(fet) + (.044, .038), tuple(fet.lerp(tip, .6)) + (.033, .033), tuple(tip) + (.038, .04)], seg=16, n=5, pw=2.4))
        d = (tip - fet).normalized(); hooves.append(loft('hoof', [tuple(tip - d * .015) + (.043, .043), tuple(tip + d * .03) + (.055, .052), tuple(tip + d * .062) + (.066, .058)], dark, seg=12, n=2, parent=parent))
    if gaunt:      # starved: every rib, the hips and the backbone stand out
        for s in (-1, 1):
            for i in range(9): B.append(loft('bone', [row(-.30 + i * .082, 1.40 - i * .004, .020, .02, s * .15 * W), row(-.27 + i * .086, 1.24, .022, .026 * gaunt, s * .262 * W), row(-.22 + i * .09, 1.04, .020, .024 * gaunt, s * .262 * W), row(-.20 + i * .09, .90, .016, .016, s * .17 * W)], seg=8))
            B.append(loft('hip', [row(.46, 1.44, .05, .03, s * .12 * W), row(.56, 1.42, .06, .045, s * .19 * W), row(.70, 1.34, .04, .03, s * .20 * W)], seg=8))
        for i in range(13): B.append(loft('spine', [row(-.36 + i * .085, 1.49 - (.0 if i < 2 else .02), .045, .022), row(-.33 + i * .085, 1.49, .03, .02)], seg=8, n=2))
    # muscle under the skin
    for s in (-1, 1):
        B.append(loft('shoulder', [row(-.36, 1.46, .05, .02, s * .13 * W), row(-.45, 1.28, .11, .045, s * .185 * W), row(-.56, 1.08, .10, .05, s * .175 * W), row(-.52, .95, .05, .03, s * .16 * W)], seg=14))
        B.append(loft('neckm', [row(-.98, 1.76 + nod - droop * .58, .03, .02, s * .055 * W), row(-.80, 1.58 + nod * .6 - droop * .4, .05, .03, s * .085 * W), row(-.58, 1.36, .06, .04, s * .135 * W), row(-.50, 1.20, .03, .02, s * .15 * W)], seg=10))
        B.append(loft('triceps', [row(-.28, 1.30, .04, .02, s * .20 * W), row(-.36, 1.10, .09, .045, s * .195 * W), row(-.40, .94, .06, .035, s * .165 * W)], seg=12))
        for i in range(6): B.append(loft('rib', [row(-.12 + i * .075, 1.32 - i * .008, .012, .010, s * .232 * W), row(-.10 + i * .078, 1.16, .015, .013, s * .252 * W), row(-.06 + i * .08, 1.00, .010, .010, s * .235 * W)], seg=8))
        B.append(loft('flank', [row(.30, 1.36, .04, .02, s * .215 * W), row(.42, 1.20, .05, .028, s * .225 * W), row(.50, 1.02, .04, .02, s * .19 * W)], seg=10))
        B.append(loft('haunch', [row(.44, 1.40, .07, .03, s * .17 * W), row(.58, 1.26, .15, .05, s * .215 * W), row(.70, 1.08, .13, .05, s * .20 * W), row(.70, .95, .05, .03, s * .17 * W)], seg=14))
    skin = weld(B, 'skin', coat, .012, 2, parent)
    for s in (-1, 1):
        a = V(H(-.02, .10)); a.y = s * .05; b = V(H(-.10, .25)); b.y = s * .075
        loft('ear', [tuple(a) + (.03, .022), tuple(a.lerp(b, .45)) + (.034, .018), tuple(b) + (.004, .004)], coat, seg=10, n=4, parent=parent)
        e = V(H(.125, .045)); e.y = s * .083; loft('eye', [(e.x - .02, e.y, e.z, .006, .006), (e.x, e.y, e.z, .026 if eyes else .02, .016 if eyes else .012), (e.x + .02, e.y, e.z, .006, .006)], eyes or dark, seg=10, parent=parent)
        q = V(H(.52, .02)); q.y = s * .045; loft('nostril', [(q.x - .012, q.y, q.z, .006, .004), (q.x, q.y, q.z, .017, .010), (q.x + .012, q.y, q.z, .006, .004)], dark, seg=8, parent=parent)
    # mane and tail: many separate locks blown back
    r = random.Random(3)
    def lock(a, d, ln, w, k):
        g = [V(a)]; v = V(d).normalized()
        for i in range(5): v = (v + V((.24, r.uniform(-.10, .10), .10 * math.sin(2 * math.pi * t + i * .9 + k)))).normalized(); g.append(g[-1] + v * ln / 5)
        loft('lock', [tuple(p) + (w * (1 - i / 5.2), w * .4 * (1 - i / 5.2)) for i, p in enumerate(g)], hair, seg=6, n=3, parent=parent)
    for i in range(34):
        u = i / 33; x, z = P(-1.08 + u * .72, 1.99 - u * .36 + nod * (1 - u) - droop * .68 * (1 - u)); z += .02 * math.sin(u * 3.14); lock((x, r.uniform(-.03, .03), z), (.25, r.uniform(-.5, .5), .75), r.uniform(.26, .42), .035, i)
    for i in range(5): lock((hx - .01 * i, r.uniform(-.03, .03), hz + .10), (-.3, r.uniform(-.4, .4), -.1), .2, .025, i)
    x, z = P(.88, 1.30)
    for i in range(18): lock((x, r.uniform(-.04, .04), z + r.uniform(-.05, .05)), (.8, r.uniform(-.25, .25), .28), r.uniform(.6, 1.0), .05, i * .3)
    return dict(P=P, H=H, bob=bob, pit=pit)
