# The Iron Admiral, chapter 16. blender -b -P tools/blender/admiral.py -- OUT part frames scale samples
# parts: land | hulk | caravel | fort | dutch
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from props import *; import people as pp
N = 8
IRON = dict(plates=1, hull='#5c6884', hull2='#3c4460', gilt='#e0a840', sail='#ecd8ac', sail2='#d4b484', spar='#6c4838')
CARA = dict(hull='#a8683c', hull2='#6c4028', gilt='#e0a840', sail='#f4e4c0', sail2='#d05848', spar='#7c5034')
DUTCH = dict(hull='#4c7c74', hull2='#2c5054', gilt='#e8c058', sail='#f0ece0', sail2='#f09840', spar='#6c4c38')

def hulk(f, e, A):
    # his iron-plated ship: the Admiral stands on the front deck and gives the order; an iron shield glows on her side
    w = tau * f / N; on = max(A.go, A.wind * .6); ship(e, f, N, A, 'galleon', IRON); hot = mat('hot', '#ff7a30', .4, emit=.9 + .3 * math.sin(w) + 2.5 * on); hot2 = mat('hot2', '#ffe080', .3, emit=1.5 + .4 * math.sin(w) + 3 * on); ir = mat('shield', '#8c98b0', .4, .4); gold = mat('gilt2', '#e8b850', .4)
    c = V((-.55, -1.12, .82)); C = lambda a, q, y=0: c + V((q * math.cos(a), y, q * math.sin(a)))
    for q0, q1, y, m, n in ((.36, .52, -.02, ir, 12), (.001, .37, -.05, hot, 12), (.001, .20, -.09, hot2, 8)): vs = [C(i * tau / n, q0, y) for i in range(n)] + [C(i * tau / n, q1, y) for i in range(n)]; mesh('disc', vs, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, False, e)
    [box('stud', tuple(C(i * tau / 8, .44, -.05)), (.08, .05, .08), gold, e) for i in range(8)]
    m = pp.man(dict(id='adm', coat='#4c1830', coat2='#7c2030', trim='#e8b850', steel='#4c5c80', head='morion', beard=1, hair='#3c2820', arm='sword', plate=1, hem=.55, legs='#2c2038'), w, A); m.location = (-2.22, -.40, 1.50); m.scale = (1.12,) * 3; m.rotation_euler = (0, 0, math.radians(26)); m.parent = e
    tube('rail', [V((-2.66, -.60, 1.62)), V((-1.58, -.60, 1.62))], .03, gold, e, 5, 1)

def lights():
    world('#7c6878', .9); sun((.80, .22, -.34), 5.0, '#ffd090', .03); sun((-.5, .6, -.4), 1.2, '#7ca0d0', .2); area('fill', (-3, 2, 3), (1, 10, 1.3), 4, 220, '#e0c8b8'); area('rim', (6, 17, 6), (2, 10, 1.6), 2, 1100, '#ffc080')
def waterline(y): g_ = mesh('gq', [(-60, 5, -.12), (60, 5, -.12), (60, y, -.12), (-60, y, -.12)], [(0, 1, 2, 3)], mat('hide', '#000000')); g_.is_holdout = True
def rock(e, f, A, k=1): e.rotation_euler.x = k * (.02 * math.sin(tau * f / N) + .05 * A.wind - .02 * A.go + .09 * A.kick + .10 * A.hurt); e.location.z += .04 * math.sin(tau * f / N)

if __name__ == '__main__':
    out, part, frames, k, sm = args()
    for f in frames:
        A = act(f, N); r = random.Random(6)
        if part == 'land':
            stage(k, sm); lights(); plank = [mat('pl%d' % i, c, .95) for i, c in enumerate(('#a87850', '#8c6040', '#bc8c5c'))]; post = mat('post', '#5c4034', .95); rope = mat('rope', '#d8b880', 1); hill = mat('hill', '#6c7c64', 1); hill2 = mat('hill2', '#8c94a0', 1); gr = mat('grs', '#5c8c4c', 1); sand = mat('sand', '#d8b478', 1); tr = mat('trk', '#6c4c38', .95); lf = mat('lf', '#3c7c4c', .9); lf2 = mat('lf2', '#6c9c4c', .9); wall = [mat('wl%d' % i, c, .95) for i, c in enumerate(('#ecd8b8', '#d8a880', '#f4e8d0'))]; roof = mat('roof', '#b85440', .95); roof2 = mat('roof2', '#8c4448', .95); dk = mat('dkw', '#4c3040', 1); foam = mat('foam', '#f4f4e8', .8); wood = mat('wdb', '#8c5838', .9); dkk = mat('crd', '#5c3c2c', .95); keg = mat('kg', '#9c6038', .9); hoop = mat('hp', '#4c4c5c', .5); spice = [mat('sp%d' % i, c, 1) for i, c in enumerate(('#e8943c', '#c84c38', '#d8b848'))]; sack = mat('sack', '#d0b48c', 1)
            def sea(u, v): y = 11.5 + 140 * v ** 2; x = (u - .5) * (30 + y * 1.8); p = V((x * .6, y * .9, 0)); return (x, y, -.16 + .05 * noise.noise(p) + .025 * noise.noise(p * 3))
            cloth('sea', sea, 260, 150, mat('sea', '#2c7c94', .12), None, .001)
            # the harbour wall we stand on: thick planks, mooring posts, rope
            for i in range(20): y = 3.6 + i * .44; [box('pk', (-9 + j * 3.0 + (i % 3) * .9, y, -.05 + r.uniform(-.012, .012)), (2.96, .42, .10), plank[r.randrange(3)]) for j in range(8)]
            box('edge', (0, 12.35, -.22), (40, .24, .5), post); [box('pst', (x, 12.45, .10), (.30, .30, .9), post) for x in (-6.6, -3.9, -1.2, 1.5, 4.2, 6.9)]
            for a, b in zip((-6.6, -3.9, -1.2, 1.5, 4.2), (-3.9, -1.2, 1.5, 4.2, 6.9)): tube('rp', [V((a, 12.4, .42)), V(((a + b) / 2, 12.4, .14)), V((b, 12.4, .42))], .035, rope, None, 5, 5)
            # spice for sale: sacks, open baskets, a crate
            for i, (x, y) in enumerate(((-6.9, 11.3), (-6.1, 11.5), (-6.5, 10.7))): loft('sk', [(x, y, 0, .28, .28), (x, y, .22, .36, .36), (x, y, .44, .30, .30)], sack, seg=8, n=1); loft('spc', [(x, y, .43, .29, .29), (x, y, .62, .02, .02)], spice[i], seg=8, n=1)
            crate((-7.6, 11.6, 0), (.9, .7, .7), wood, dkk, None, 8); barrel((-5.3, 11.8, 0), .26, .66, keg, hoop, None)
            def range_(y, z, m, sd, x0, x1): n = 160; vs = [(x0 + (x1 - x0) * i / n, y, -2) for i in range(n + 1)] + [(x0 + (x1 - x0) * i / n, y + 2, max(-1, z * min(1, i / n * 2.6, (1 - i / n) * 8) ** .8 * (.6 + .7 * abs(noise.fractal(V((i * .03, sd, 0)), .9, 2.1, 4))))) for i in range(n + 1)]; mesh('mt', vs, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], m, False)
            range_(140, 19, hill2, 2.3, -40, 130); range_(100, 9, hill, 5.1, -10, 100)
            cloth('shoreb', lambda u, v: (-14 + 74 * u, 58 + 20 * v, -.4 + 3.0 * v + .3 * noise.noise(V((u * 20, v * 4, 0)))), 60, 12, gr, None, .01); cloth('sandb', lambda u, v: (-15 + 74 * u, 55.5 + 4 * v + 1.0 * math.sin(u * 14), -.25 + .35 * v), 60, 3, sand, None, .01)
            for i in range(17): x = -11 + i * 2.5; y = 62 + (i % 3) * 4; h = r.uniform(1.8, 3.2); w_ = r.uniform(1.8, 2.6); z = (y - 58) * .15; box('hs', (x, y, z + h / 2), (w_, 1.8, h), wall[i % 3]); mesh('rf', [(x - w_ * .56, y - 1.1, z + h), (x + w_ * .56, y - 1.1, z + h), (x + w_ * .5, y, z + h + 1.0), (x - w_ * .5, y, z + h + 1.0)], [(0, 1, 2, 3)], roof if i % 2 else roof2, False); [box('wn', (x + q * w_ * .25, y - .95, z + h * .6), (.3, .1, .5), dk) for q in (-1, 1)]
            for i in range(22): x = -13 + i * 2.4 + r.uniform(-.5, .5); palm(x, 58.5 + r.uniform(0, 9), r.uniform(4.0, 6.4), tr, (lf, lf2)[i % 2], i)
        elif part == 'hulk':
            stage(k, sm, .3, 1, 600); lights(); point((1.0, 9.0, 3.0), 160, '#ffe0b0', .5); e = group((4.95, 17.2, -.30), 9, 1.16); hulk(f, e, A); rock(e, f, A, .7); point((3.4, 14.0, 1.0), 14 + 140 * max(A.wind * .6, A.go), '#ff9850', .2); waterline(16.0)
        elif part == 'caravel':
            stage(k, sm, .1, .8); lights(); e = group((.05, 15.4, -.25), 12, .86); ship(e, f, N, A, 'caravel', CARA); rock(e, f, A); waterline(14.6)
        elif part == 'fort':
            stage(k, sm, 0, .6); lights(); e = group((-10.9, 30.0, .8), 14, 1.2); bastion(e, f, N, A, ('#d8b898', '#c0a080', '#ecd0a8'), '#d04848', 1); rk = mat('hillr', '#7c6860', 1); gg = mat('hillg', '#5c8c4c', 1); [crag((x - 1.4, y, z), q, m, None, i, (1.5, .9, .8), 13) for i, (x, y, z, q, m) in enumerate(((-12.4, 28.6, -.1, 1.3, rk), (-10.4, 28.2, -.1, 1.4, rk), (-8.4, 28.0, -.1, 1.4, rk), (-6.4, 28.4, -.1, 1.2, rk), (-11.2, 27.4, -.2, .8, gg), (-9.0, 27.0, -.2, .8, gg), (-7.0, 27.4, -.2, .8, gg)))]; e.rotation_euler.y += .015 * A.hurt; waterline(26.8)
        else:
            stage(k, sm, .1, .9); lights(); e = group((-5.3, 33.0, -.3), 10, 1.05); ship(e, f, N, A, 'galleon', DUTCH); rock(e, f, A); waterline(32)
        shoot(f'{out}/{part}_{f}.png')
