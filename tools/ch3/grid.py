"""Small map helper for building chapter 3 maps (see tools/build_ch3_world.py)."""
import random
from collections import deque

GROUND = set('.,:_~i-ua')
BLOCK = set('~TWYMKFHJQPVOE&NRX')


class Grid:
    def __init__(self, w, h, fill='.'):
        self.w, self.h = w, h
        self.g = [[fill] * w for _ in range(h)]

    def get(self, x, y):
        return self.g[y][x] if 0 <= x < self.w and 0 <= y < self.h else None

    def set(self, x, y, ch):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.g[y][x] = ch

    def rect(self, x, y, w, h, ch, only=None):
        for ty in range(y, y + h):
            for tx in range(x, x + w):
                if only is None or self.get(tx, ty) in only:
                    self.set(tx, ty, ch)

    def frame(self, x, y, w, h, ch):
        for tx in range(x, x + w):
            self.set(tx, y, ch); self.set(tx, y + h - 1, ch)
        for ty in range(y, y + h):
            self.set(x, ty, ch); self.set(x + w - 1, ty, ch)

    def put(self, x, y, s):
        """Write a string from (x, y). A space leaves that tile alone."""
        for i, ch in enumerate(s):
            if ch != ' ':
                self.set(x + i, y, ch)

    def block(self, x, y, lines):
        for j, s in enumerate(lines):
            self.put(x, y + j, s)

    def ger(self, x, y):
        self.put(x, y, 'TXX')

    def wide(self, x, y, ch):     # two-wide things: ox wagon, log house
        self.put(x, y, ch + 'X')

    def palace(self, x, y):       # anchor at the bottom middle of a 7 x 4 footprint
        self.rect(x - 3, y - 3, 7, 4, 'X')
        self.set(x, y, 'Y')

    def sophia(self, x, y):       # anchor at the bottom middle of a 5 x 3 footprint
        self.rect(x - 2, y - 2, 5, 3, 'X')
        self.set(x, y, '&')

    def path(self, pts, ch=',', width=1, only=None):
        """A track through a list of points, going sideways then down at each corner."""
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            sx = 1 if x1 >= x0 else -1
            for x in range(x0, x1 + sx, sx):
                self.rect(x, y0, 1, width, ch, only)
            sy = 1 if y1 >= y0 else -1
            for y in range(y0, y1 + sy, sy):
                self.rect(x1, y, width, 1, ch, only)

    def sprinkle(self, ch, n, area, on='.', seed=1, clear=1):
        """Scatter n of ch over area (x, y, w, h) on tiles of `on`, keeping a gap around each."""
        rnd = random.Random(seed)
        x0, y0, w, h = area
        tries = 0
        while n > 0 and tries < 4000:
            tries += 1
            x, y = rnd.randrange(x0, x0 + w), rnd.randrange(y0, y0 + h)
            ok = all(self.get(x + dx, y + dy) in (on, None) for dx in range(-clear, clear + 1) for dy in range(-clear, clear + 1))
            if ok:
                self.set(x, y, ch); n -= 1

    def blobs(self, ch, n, area, size=(2, 5), on='.', seed=2):
        rnd = random.Random(seed)
        x0, y0, w, h = area
        for _ in range(n):
            cx, cy = rnd.randrange(x0, x0 + w), rnd.randrange(y0, y0 + h)
            r = rnd.uniform(*size)
            for y in range(int(cy - r), int(cy + r) + 1):
                for x in range(int(cx - r * 1.4), int(cx + r * 1.4) + 1):
                    if ((x - cx) / 1.4) ** 2 + (y - cy) ** 2 <= r * r and self.get(x, y) == on and rnd.random() < 0.92:
                        self.set(x, y, ch)

    def rows(self):
        return [''.join(r) for r in self.g]


def apply_changes(rows, changes, flags):
    g = [list(r) for r in rows]
    for c in changes:
        conds = c.get('if', [])
        conds = [conds] if isinstance(conds, str) else conds
        if not all(flags.get(k.lstrip('!'), False) != k.startswith('!') for k in conds if '>=' not in k):
            continue
        for tx, ty, ch in c.get('tiles', []):
            g[ty][tx] = ch
        for x, y, w, h, ch in c.get('rects', []):
            for ty in range(y, y + h):
                for tx in range(x, x + w):
                    g[ty][tx] = ch
        for a, b in c.get('swap', {}).items():
            g = [[b if ch == a else ch for ch in r] for r in g]
    return [''.join(r) for r in g]


def reach(rows, start, blocked_extra=''):
    """Tiles reachable on foot from start (players are 8 px wide, so one tile gaps are fine)."""
    h, w = len(rows), len(rows[0])
    seen = {start}
    q = deque([start])
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen:
                ch = rows[ny][nx]
                if ch in BLOCK or ch in blocked_extra:
                    continue
                seen.add((nx, ny)); q.append((nx, ny))
    return seen


def find(rows, ch):
    return [(x, y) for y, r in enumerate(rows) for x, c in enumerate(r) if c == ch]
