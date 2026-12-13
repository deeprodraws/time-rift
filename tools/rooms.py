"""Rooms you can walk into. Shared by the chapter builders.

A room is a small indoor map (see "indoors" in src/core/tiles.js for the
characters). Room(w, h, face) gives four walls, a decorated wall face along the
top and a doorway 'x' in the middle of the bottom wall.
"""

IN_FLOOR = set('.,am')
IN_SOLID = set(' #WVHSATBPLKJNROFMI')
IN_TILES = IN_SOLID | IN_FLOOR | set('CD')


class Room:
    def __init__(self, w, h, face, floor='.'):
        assert len(face) == w - 2, f'wall face must be {w - 2} long, got {len(face)}'
        self.w, self.h = w, h
        self.g = [[floor] * w for _ in range(h)]
        self.rect(0, 0, w, 1, '#')
        self.put(0, 1, '#' + face + '#')
        for y in range(2, h):
            self.g[y][0] = self.g[y][w - 1] = '#'
        self.rect(0, h - 1, w, 1, '#')
        self.door = (w // 2, h - 1)
        self.g[h - 1][w // 2] = 'x'

    def put(self, x, y, s):
        for i, ch in enumerate(s):
            self.g[y][x + i] = ch
        return self

    def rect(self, x, y, w, h, ch):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.g[yy][xx] = ch
        return self

    def each(self, ch, *spots):
        for x, y in spots:
            self.g[y][x] = ch
        return self

    def rows(self):
        return [''.join(r) for r in self.g]


def area(name, sub, style, room, back_to, back_at, **more):
    """The area entry for a room whose doorway leads back to `back_at` in `back_to`."""
    return dict({'name': name, 'sub': sub, 'indoor': True, 'style': style, 'map': room,
                 'exits': {'x': {'to': back_to, 'at': back_at, 'as': 'D'}}}, **more)
