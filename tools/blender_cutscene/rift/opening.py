# The other backgrounds of the chapter 16 opening, for the drawn scenes. Uses the worlds of s1 to s4 with new cameras.
#   blender -b --factory-startup -P opening.py -- storm|cape|deck|market OUT first last [step]     (graphics card, 12 pictures a second)
import sys, os
a_ = sys.argv[sys.argv.index('--') + 1:]; SHOT, OUT, F0, F1 = a_[0], a_[1], int(a_[2]), int(a_[3]); STEP = int(a_[4]) if len(a_) > 4 else 1
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.join(HERE, '..'); sys.path.insert(0, UP)
FILE = dict(storm='s1_storm', cape='s2_cape', deck='s3_deck', market='s4_market')[SHOT]; src = open(f'{UP}/{FILE}.py', encoding='utf8').read(); src = src[:src.rindex('play(CUTS, update')]
def swap(a, b):
    global src; assert src.count(a) >= 1, a; src = src.replace(a, b)
if SHOT == 'storm':      # at this size a peaked wave with foam streaks reads as a mountain with pines, so: a long wall, a smooth crest, foam lines along it
    swap('31 * np.exp(-((X - b.x - 20) / 85) ** 2)', '30 * np.exp(-((X - b.x - 45) / 190) ** 4)'); swap('.92 + .08 * np.sin(X * .11)', '.90 + .10 * np.sin(X * .045 + 1 + T_ * .5)')
    swap('* 1.3 + np.sin(X * 1.7 + np.sin(X * .4) * 2);', '* .5;'); swap('st = np.clip((.20 - np.abs(st - .30)) * 3.4, 0, .56)', 'st = np.clip((np.sin(d * .62 + 1.6 * np.sin(X * .06 + 1) + .8 * np.sin(X * .17)) - .80) * 3.2 * (np.sin(X * .11 + d * .3) > -.35), 0, .60)')
if SHOT == 'cape':       # the ships sail on, then ease to a stop so the last seconds can run in a circle
    swap('math.cos(ya) * sp * t', 'math.cos(ya) * sp * go(t)'); swap('math.sin(ya) * sp * t', 'math.sin(ya) * sp * go(t)'); swap('3.0 * t +', '3.0 * go(t) +'); swap('+ 3 * t,', '+ 3 * go(t),')
if SHOT == 'cape': swap('((4.5, 36), (-14, 92)', '((27, 70), (-14, 92)')      # the nearest ship stays clear of the caption
if SHOT == 'deck': swap('sea.ride(4 * t, 0, 0, t, 9, 3, 0, 9, .85)', 'sea.ride(4 * t, 0, 0, t, 9, 3, 0, 9, .40)')
def go(t): T = 4.6; return t if t < T - 1 else T - 1 + (1 - (1 - min(1, (t - T + 1) / 2)) ** 2)
g_ = dict(__name__='scene', __file__=f'{UP}/{FILE}.py', go=go); exec(compile(src, FILE, 'exec'), g_); globals().update({k: v for k, v in g_.items() if not k.startswith('__')})
def deck_cam(t, u): cam_set(cam, V((7.9, .15, Z + 1.75)), V((20, -.35, Z + 2.15)), 25)
def market_cam(t, u): k = 1 - ease(u); cam_set(cam, V((-.35, 1.6 - .8 * k, 1.75 + .5 * k)), V((.05, 12, 2.65 + 4.2 * k)), 27)
def frame(f):
    if SHOT == 'storm': u = f / 38; update(1.25 + f / 12, f, 's1a', c1a, u)
    elif SHOT == 'cape': u = .17 + .55 * min(1, f / 56); update(1 + f / 12, f, 's2b', c2b, u)
    elif SHOT == 'deck':
        update(3 + f / 12, f, 's3a', deck_cam, 0); pil.show(False); cp.show(False); lamp.data.energy *= 1.5; face.data.energy = 0
        for o in bpy.data.objects:
            if o.name.split('.')[0] in ('lpost', 'lan'): o.hide_render = True      # its glass would glare beside the pilot's hand
    else:
        update(4 + f / 12, f, 's4b', market_cam, f / 28)
        for q in (cap_, mate, mer): q.show(False)
        pot.hide_render = True
        for w in W_: x, y = w.f.g.location[:2]; w.f.show(y > 5.2 and y < 45)      # nobody right against the lens: the drawn people stand there
        for q in ST: q[0].show(q[2] > 5)
bpy.context.scene.render.image_settings.compression = 15; os.makedirs(OUT, exist_ok=True)
for f in range(F0, F1 + 1, STEP): frame(f); bpy.context.scene.render.filepath = f'{OUT}/{SHOT}_{f:03d}.png'; bpy.ops.render.render(write_still=True)
