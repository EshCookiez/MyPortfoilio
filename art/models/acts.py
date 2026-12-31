# The objects that open by themselves when you see them: their shapes, how they move, and the light on them.
#
#   blender -b --factory-startup -P art/models/acts.py -- bake laptop      writes src/components/acts/laptop.ts
#   blender -b --factory-startup -P art/models/acts.py -- picture laptop   renders its last moment to art/act-laptop.webp
#   blender -b --factory-startup -P art/models/acts.py -- sheet laptop     renders twelve moments, to look at the move
#   blender -b --factory-startup -P art/models/acts.py -- model laptop     saves art/models/laptop.blend, to open by hand
#
# "bake" works out the light at every moment of the move and stores it with the shape, as a few patterns that are mixed
# in different amounts. The browser only mixes them (src/components/acts/player.ts), so nothing has to be lit there.
#
# The light is white, and shade is gray. Blue is the color of a thing here, never a light: a screen or a blue part
# doesn't shine on the stone or on the floor.
import base64, json, math, os, re, sys
import bmesh, bpy
import numpy as np
from mathutils import Matrix, Vector, geometry
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SOURCE = os.path.join(ROOT, 'art', 'source')
ACTS = os.path.join(ROOT, 'src', 'components', 'acts')

FRAMES = 49          # moments from the start of a move to its end
BRIGHTEST = 1.6      # the light is stored as a share of this
FLOOR = (128, 96)    # the shadow on the floor, in dots
LIT = 8              # patterns of light on each part
SHADED = 6           # patterns of shadow on the floor
STEP = .012          # one step of a pattern
FINE = .001          # one step of the light at the end
SAMPLES = 192        # rays for every dot and corner. The noise averages out over the moments
ENDS = 8             # how often the end is worked out at least, because that is what people look at
APART = 60           # meters between two moments, while the light is worked out

# Place, target, size in meters, power in watts. All of them are white. player.ts has the same three.
LAMPS = [((-5.5, -3.2, 6.5), (0, 0, .6), 2.6, 760), ((6, -4, 3), (0, 0, .8), 5, 46), ((1, 6, 5), (0, 0, 1), 4, 170)]
# One more for some of them, for a side that you only see when you turn it.
MORE = dict(laptop=[((.6, 8, 5), (0, .6, 1), 7, 190)])
SKY = .342
STONE, INK, BLUE = '#DEDEE7', '#14151C', '#1F39FF'
KINDS = ('stone', 'ink', 'blue', 'screen')


def linear(color):
    c = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


def ease(t, start=0, end=1):
    """0 before the start, 1 after the end, and gently from one to the other."""
    x = min(1, max(0, (t - start) / (end - start)))
    return x * x * x * (x * (6 * x - 15) + 10)


def mix(a, b, share):
    return a + (b - a) * share


def turn(degrees, axis):
    return Matrix.Rotation(math.radians(degrees), 4, axis)


def to(x, y, z):
    return Matrix.Translation((x, y, z))


# ---------------------------------------------------------------- shapes

def rounded(w, h, r, k=6):
    """The outline of a rectangle with round corners. r is one radius, or right-top, left-top, left-bottom, right-bottom."""
    r = (r,) * 4 if isinstance(r, (int, float)) else r
    out = []
    for (sx, sy, first), q in zip(((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)), r):
        for i in range(k + 1):
            a = math.radians(first + 90 * i / k)
            out.append((sx * (w / 2 - q) + q * math.cos(a), sy * (h / 2 - q) + q * math.sin(a)))
    return out


def circle(r, k=28):
    return [(r * math.cos(2 * math.pi * i / k), r * math.sin(2 * math.pi * i / k)) for i in range(k)]


def cookie(across):
    """The logo: the line around it from outside and from inside, and its chips. It is drawn in one place only, art/cookie.svg."""
    with open(os.path.join(ROOT, 'art', 'cookie.svg'), encoding='utf-8') as file:
        drawing = file.read()
    numbers = lambda text: [float(n) for n in re.findall(r'-?(?:\d+\.?\d*|\.\d+)', text)]
    small = lambda x, y: (x * across / 96, y * across / 96)
    way = [2 * math.pi * i / 64 for i in range(64)]

    def line(path, more):
        """A closed line of curves, as far from the middle as it is in each direction. Here it is small, so it gets a little thicker."""
        first, *rest = np.array(numbers(path)).reshape(-1, 2)
        dots = []
        for a, b, c in np.reshape(rest, (-1, 3, 2)):
            dots += [first + 3 * a * k * (1 - k) ** 2 + 3 * b * k * k * (1 - k) + c * k ** 3 for k in np.arange(12) / 12]
            first = first + c
        x, y = np.array(dots).T - 48
        far = np.interp(way, np.arctan2(-y, x), np.hypot(x, y), period=2 * math.pi) + more
        return [small(r * math.cos(a), r * math.sin(a)) for r, a in zip(far, way)]

    outer, inner = re.search(r'id="cookie-outline".*? d="M(.*?)zM(.*?)z"', drawing).groups()
    chips = []
    for tag in re.findall('<(?:circle|ellipse).*?/>', re.search('id="cookie-chips".*?</g>', drawing)[0]):
        x, y, r, *rest = numbers(tag)
        wide, high, lean = (r, *rest[:2]) if rest else (r, r, 0)
        place = turn(-lean, 'Z')
        chips.append([small(x - 48 + p.x, 48 - y + p.y) for p in (place @ Vector((c, s, 0)) for c, s in ((wide * c + .8 * c, high * s + .8 * s) for c, s in circle(1, 16)))])
    return line(outer, 1), line(inner, -1), chips


def print_on(part, across, place):
    """The logo, printed on something."""
    outer, inner, chips = cookie(across)
    for shape in (band(outer, inner, place), *(sheet(chip, 0, place) for chip in chips)):
        part.add(shape, 'ink', thin=True)


def solid(outline, low, high, bevel=.03, cut=.15, steps=2, place=Matrix(), hidden=None, sits=False, hole=0):
    """An outline pulled up from low to high, with soft edges, and cut into small faces that can hold light.
    hidden: a function of x, y, z. Faces with all their corners there are left out. sits: it has no underside.
    hole: the radius of a round hole in the middle."""
    bm = bmesh.new()
    look = bm.verts.layers.float_vector.new('look')
    down, up = [[bm.verts.new((x, y, z)) for x, y in outline] for z in (low, high)]
    n = len(outline)
    if hole:
        # Rings close to both edges keep what is dark there from spreading over the whole side.
        ups, downs, rings = [up], [down], (min(math.hypot(x, y) for x, y in outline) - .1, hole + .05, hole)
        for r in rings:
            for all_, z in ((downs, low), (ups, high)):
                all_.append([bm.verts.new((x * r / math.hypot(x, y), y * r / math.hypot(x, y), z)) for x, y in outline])
        for i in range(n):
            j = (i + 1) % n
            for k in range(len(rings)):
                bm.faces.new((ups[k][i], ups[k][j], ups[k + 1][j], ups[k + 1][i]))
                bm.faces.new((downs[k][j], downs[k][i], downs[k + 1][i], downs[k + 1][j]))
            bm.faces.new((downs[-1][j], downs[-1][i], ups[-1][i], ups[-1][j]))
    else:
        bm.faces.new(up)
        bm.faces.new(down[::-1])
    for i in range(n):
        bm.faces.new((down[i], down[(i + 1) % n], up[(i + 1) % n], up[i]))
    bm.normal_update()
    soft = bm.faces.layers.int.new('soft')
    if bevel:
        edges = [e for e in bm.edges if e.calc_face_angle(0) > math.radians(35) and not (sits and all(v in down for v in e.verts))]
        for face in bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=steps, profile=.5, affect='EDGES', clamp_overlap=True)['faces']:
            face[soft] = 1
        # Where there is no room, a soft edge ends on the corner next to it. Two corners in one place become one.
        bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    if sits:
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(v.co.z < low + 1e-5 for v in f.verts)], context='FACES_ONLY')
    # A corner of a flat side looks the way that side looks. Only the soft edges bend.
    # Cutting comes after this, so that what is new between two corners looks to somewhere in between.
    bm.normal_update()
    for v in bm.verts:
        flat = [f for f in v.link_faces if not f[soft]] or v.link_faces
        v[look] = sum((f.normal * f.calc_area() for f in flat), Vector()).normalized()
    if cut:
        for axis in (2,) if hole else range(3):
            lows, highs = [f(v.co[axis] for v in bm.verts) for f in (min, max)]
            many = round((highs - lows) / cut)
            for i in range(1, many):
                at, way = Vector(), Vector()
                at[axis], way[axis] = lows + (highs - lows) * i / many, 1
                # Not right next to a corner that is there already: the light would jump between the two.
                bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=.02, plane_co=at, plane_no=way)
    if hidden:
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(hidden(*v.co) for v in f.verts)], context='FACES')
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bmesh.ops.transform(bm, matrix=place, verts=bm.verts[:])
    bm.verts.index_update()
    turned = place.to_3x3()
    out = [tuple(v.co) for v in bm.verts], [tuple((turned @ v[look]).normalized()) for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces]
    bm.free()
    return out


def sheet(outline, cut=0, place=Matrix()):
    """A flat shape that lies on something, and looks up. Cut into small faces that can hold light."""
    bm = bmesh.new()
    bm.faces.new([bm.verts.new((x, y, 0)) for x, y in outline])
    if cut:
        for axis in (0, 1):
            lows, highs = [f(v.co[axis] for v in bm.verts) for f in (min, max)]
            many = round((highs - lows) / cut)
            for i in range(1, many):
                at, way = Vector(), Vector()
                at[axis], way[axis] = lows + (highs - lows) * i / many, 1
                bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=at, plane_no=way)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bmesh.ops.transform(bm, matrix=place, verts=bm.verts[:])
    bm.verts.index_update()
    look = tuple(place.to_3x3() @ Vector((0, 0, 1)))
    out = [tuple(v.co) for v in bm.verts], [look] * len(bm.verts), [tuple(v.index for v in f.verts) for f in bm.faces]
    bm.free()
    return out


def band(outer, inner, place=Matrix()):
    """A flat line between two outlines with as many corners."""
    n, look = len(outer), tuple(place.to_3x3() @ Vector((0, 0, 1)))
    faces = [f for i in range(n) for f in ((i, (i + 1) % n, n + (i + 1) % n), (i, n + (i + 1) % n, n + i))]
    return [tuple(place @ Vector((x, y, 0))) for x, y in outer + inner], [look] * (2 * n), faces


class Part:
    """What moves together."""

    def __init__(self, name):
        self.name, self.places, self.looks, self.faces, self.kinds, self.on, self.tones, self.thin = name, [], [], [], [], [], [], []

    def add(self, shape, kind, tone=1, thin=False):
        """tone: how much of the light it gives back, or a function that says so for x, y, z.
        thin: something flat or small on a bigger thing. It gets light and shade, but gives no shade itself. That would be a smudge
        around it, because the bigger thing holds light at few places."""
        places, looks, faces = shape
        first = len(self.places)
        self.places += places
        self.looks += looks
        self.faces += [tuple(first + i for i in face) for face in faces]
        self.kinds += [KINDS.index(kind)] * len(places)
        self.on += [(0, 0)] * len(places)
        self.tones += [tone(*p) if callable(tone) else tone for p in places]
        self.thin += [thin] * len(places)
        return self

    def screen(self, outline, place, where):
        """A lit picture. where: from a corner of the outline to its place in the picture, 0 to 1 from the left and from below."""
        n, look = len(outline), tuple(place.to_3x3() @ Vector((0, 0, 1)))
        self.add(([tuple(place @ Vector((x, y, 0))) for x, y in outline], [look] * n, [(0, i, i + 1) for i in range(1, n - 1)]), 'screen', thin=True)
        self.on[-n:] = [where(x, y) for x, y in outline]
        return self


def in_order(part):
    """Puts each triangle next to one before it, and numbers the corners as they come up. Then the file packs much smaller."""
    beside = {}
    for i, face in enumerate(part.faces):
        for a in range(3):
            beside.setdefault(frozenset((face[a], face[a - 1])), []).append(i)
    left, trail, number, faces = dict.fromkeys(range(len(part.faces))), [], {}, []
    while left:
        now = None
        while trail and now is None:
            face = part.faces[trail[-1]]
            near = {i for a in range(3) for i in beside[frozenset((face[a], face[a - 1]))] if i in left}
            if near:
                now = max(near, key=lambda i: (sum(v in number for v in part.faces[i]), sum(number.get(v, 0) for v in part.faces[i])))
            else:
                trail.pop()
        now = next(iter(left)) if now is None else now
        del left[now]
        trail.append(now)
        face = part.faces[now]
        new = [a for a in range(3) if face[a] not in number]
        first = (new[0] + 1) % 3 if len(new) == 1 else 0        # a new corner comes last
        face = face[first:] + face[:first]
        for v in face:
            number.setdefault(v, len(number))
        faces.append(tuple(number[v] for v in face))
    old = sorted(number, key=number.get)
    for name in ('places', 'looks', 'kinds', 'on', 'tones', 'thin'):
        setattr(part, name, [getattr(part, name)[i] for i in old])
    part.faces = faces


# ---------------------------------------------------------------- the acts
# Each gives its parts, and for a moment from 0 to 1: where the parts are, and where the camera is.

def laptop():
    """It opens, with the website on its screen."""
    w, d, high = 3.5, 2.36, .15
    base, lid = Part('base'), Part('lid')
    base.add(solid(rounded(w, d, (.12, .12, .19, .19), 8), 0, high, .042, .16, 3, sits=True), 'stone')
    # The keyboard and the pad under it lie flat on the stone.
    bed = (3.08, 1.20, .345)
    base.add(sheet(rounded(bed[0], bed[1], .075, 5), 0, to(0, bed[2], high + .0015)), 'ink', thin=True)
    rows = [[1] * 13 + [1.5], [1.5] + [1] * 13, [1.75] + [1] * 11 + [1.75], [2.25] + [1] * 10 + [2.25], [1, 1, 1, 1.25, 5, 1.25, 1, 1, 2]]
    edge, gap, top = .036, .034, high + .024
    unit, pitch = (bed[0] - 2 * edge + gap) / 14.5, (bed[1] - 2 * edge + gap) / 5
    shaded = lambda x, y, z: mix(.42, 1, min(1, max(0, (z - high - .002) / (top - high - .002))) ** .8)
    for r, row in enumerate(rows):
        x = -bed[0] / 2 + edge
        for size in row:
            wide = size * unit - gap
            base.add(solid(rounded(wide, pitch - gap, .036, 2), high + .002, top, .009, 0, 1, to(x + wide / 2, bed[2] + bed[1] / 2 - edge - (pitch - gap) / 2 - pitch * r, 0), sits=True), 'stone', shaded, True)
            x += size * unit
    pad = lambda more: rounded(1.24 + more, .68 + more, .075 + more / 2, 5)
    base.add(band(pad(.028), pad(0), to(0, -.715, high + .0015)), 'stone', .60, True)

    # The zero of the lid is its hinge.
    back = to(0, -d / 2, 0)
    lid.add(solid(rounded(w, d, (.06, .06, .19, .19), 8), .02, .115, .034, .16, 3, place=back), 'stone')
    lid.add(sheet(rounded(w - .10, d - .10, (.03, .03, .145, .145), 8), 0, back @ to(0, 0, .0185) @ turn(180, 'Y')), 'ink', thin=True)
    print_on(lid, .74, back @ to(0, 0, .1165))
    sw, sh = w - .26, (w - .26) / 1.6
    lid.screen(rounded(sw, sh, .045, 4), to(0, -d / 2 + .01, .017) @ turn(180, 'X'), lambda x, y: (x / sw + .5, y / sh + .5))
    # A dark bar holds the lid to the base.
    lid.add(solid(circle(.034, 14), -1.42, 1.42, 0, 0, place=to(0, .012, .040) @ turn(90, 'Y')), 'ink', thin=True)

    def pose(t):
        whole = turn(mix(-34, -13, ease(t, 0, .8)), 'Z')
        opened = 111 * ease(t, .05, .62) + 3 * math.sin(math.pi * ease(t, .5, .85))
        return [whole, whole @ to(0, d / 2 - .055, high + .014) @ turn(-opened, 'X')]

    def camera(t):
        k = ease(t, 0, .8)
        return Vector((0, mix(-9.2, -10, k), mix(6.2, 2.5, k))), Vector((0, .1, mix(.15, 1.13, ease(t, .12, .5)))), mix(70, 82, ease(t, .35, .95))

    return [base, lid], pose, camera


def phone():
    """It jumps up, spins, flips open in the air, and lands on its base with the app on."""
    w, h, thick, r = 1.24, 1.30, .115, .19
    dock, lower, upper = Part('dock'), Part('lower'), Part('upper')
    dock.add(solid(rounded(2.0, 1.75, .16), 0, .17, .035, .09, sits=True), 'stone')
    sw = 1.10
    sh, q, rim = sw * 805 / 372, .115, .035
    for part, sign, corners in ((lower, -1, (.012, .012, r, r)), (upper, 1, (r, r, .012, .012))):
        middle = to(0, sign * h / 2, 0)
        under_glass = lambda x, y, z: z > -.03 and abs(x) < w / 2 - rim - .03 and abs(y) < h / 2 - rim - .03
        part.add(solid(rounded(w, h, corners), -thick, -.004, .03, .16, place=middle, hidden=under_glass), 'stone')
        part.add(solid(rounded(w - 2 * rim, h - rim, tuple(max(.004, c - rim) for c in corners)), -.006, 0, 0, 0, place=to(0, sign * (h - rim) / 2, 0), sits=True), 'ink')
        glass = (.001, .001, q, q) if sign < 0 else (q, q, .001, .001)
        part.screen(rounded(sw, sh / 2, glass), to(0, sign * sh / 4, .002), lambda x, y, s=sign: (x / sw + .5, .5 + s * .25 + y / sh))
    lower.add(solid(circle(.05, 16), -w / 2 + .05, w / 2 - .05, 0, 0, place=to(0, 0, -thick / 2) @ turn(90, 'Y')), 'ink')
    # The outside of the upper half: two lenses and the logo
    out = to(0, h / 2, -thick) @ turn(180, 'Y')
    upper.add(solid(rounded(.80, .36, .15), -.005, .035, .014, .12, 2, out @ to(.14, .38, 0), sits=True), 'stone')
    for x in (-.06, .30):
        upper.add(solid(circle(.115), .03, .05, .008, 0, 1, out @ to(x, .38, 0), sits=True), 'ink')
    print_on(upper, .42, out @ to(0, -.20, .0015))

    def pose(t):
        rise, flip, land = ease(t, .05, .36), ease(t, .28, .62), ease(t, .52, .78)
        high = mix(mix(.17 + thick, 1.78, rise), .17 + h - .006, land)
        body = to(0, mix(-.02, .05, rise), high) @ turn(mix(-24, 346, ease(t, .04, .62)), 'Z') @ turn(mix(0, 86, ease(t, .07, .42)), 'X') @ to(0, mix(h / 2, 0, flip), 0)
        fold = 180 * (1 - flip) - 5 * math.sin(math.pi * ease(t, .54, .86))
        return [turn(-14, 'Z'), body, body @ to(0, 0, .006) @ turn(fold, 'X') @ to(0, 0, -.006)]

    def camera(t):
        return Vector((0, -10, mix(4.6, 2.6, ease(t, .05, .7)))), Vector((0, 0, mix(mix(.62, 1.5, ease(t, .02, .42)), 1.34, ease(t, .58, .92)))), mix(mix(88, 78, ease(t, 0, .4)), 83, ease(t, .58, .95))

    return [dock, lower, upper], pose, camera


def api():
    """A block of stone comes apart, and shows what runs inside: the part you don't see."""
    left, right, cap, rods = Part('left'), Part('right'), Part('cap'), Part('rods')
    side, heights = 1.15, (.42, .87, 1.32)
    for part, way in ((left, 1), (right, -1)):
        part.add(solid(rounded(side, side, .06, 3), 0, 1.7, .045, .115, sits=True), 'stone')
        for z in heights:
            # Just off the block: a corner inside it would get no light, and pass that on.
            part.add(solid(circle(.20, 24), side / 2 + .001, side / 2 + .05, .02, 0, 1, to(0, 0, z) @ turn(90 * way, 'Y'), sits=True), 'stone')
    cap.add(solid(rounded(side, side, .06, 3), 0, .5, .045, .115, sits=True), 'stone')
    for z in heights:
        # Their ends stay inside the blocks.
        rods.add(solid(circle(.115, 20), -.68, .68, 0, .09, place=to(0, 0, z) @ turn(90, 'Y'), hidden=lambda x, y, z: abs(z) > .679), 'blue')

    def pose(t):
        apart = mix(side / 2 + .004, 1.2, ease(t, 0, .60)) + .03 * math.sin(math.pi * ease(t, .48, .85))
        whole = turn(mix(16, 0, ease(t, 0, .75)), 'Z')
        return [whole @ to(-apart, 0, 0), whole @ to(apart, 0, 0), whole @ to(apart, 0, 1.70) @ turn(9 * ease(t, .25, .80), 'Z'), whole]

    def camera(t):
        k = ease(t, 0, .85)
        return Vector((3.0, -8.2, mix(4.6, 3.4, k))), Vector((0, 0, mix(1.02, 1.04, k))), mix(73, 67, k)

    return [left, right, cap, rods], pose, camera


def cog(teeth, r, high):
    """The outline of a gear."""
    out, wide = [], 2 * math.pi / teeth
    for i in range(teeth):
        for k, q in ((-.27, r), (-.19, r + high), (0, r + high), (.19, r + high), (.27, r), (.5, r)):
            a = i * wide + k * wide
            out.append((q * math.cos(a), q * math.sin(a)))
    return out


def tools():
    """A small blue gear slides in, and then the big one no longer has to be pushed."""
    stand, big, small = Part('stand'), Part('big'), Part('small')
    upright = turn(90, 'X')
    at, there = Vector((-.55, 0, 1.34)), Vector((1.3, 0, 1.1))
    stand.add(solid(rounded(3.5, .9, .04, 2), 0, .10, .03, .16, place=to(.25, 0, 0), sits=True), 'stone')
    stand.add(solid(circle(.30, 28), -.37, .37, .03, 0, place=to(*at) @ upright), 'stone')
    stand.add(solid(circle(.13, 20), -.37, .37, .02, 0, place=to(*there) @ upright), 'stone')
    big.add(solid(cog(16, 1.02, .20), -.25, .25, .018, .25, 1, hole=.42), 'stone')
    small.add(solid(cog(9, .55, .20), -.25, .25, .018, .25, 1, hole=.20), 'blue')
    lean = math.degrees(math.atan2(at.z - there.z, there.x - at.x))

    def pose(t):
        far = 1 - ease(t, 0, .34)
        spin = 125 * (max(0, t - .30) / .70) ** 1.35
        return [Matrix(), to(*at) @ upright @ turn(-lean - spin, 'Z'), to(there.x + .25 * far, -1.25 * far, there.z + .12 * far) @ upright @ turn(-lean + spin * 16 / 9 + 80 * far, 'Z')]

    def camera(t):
        k = ease(t, 0, .9)
        return Vector((mix(4.2, 3.4, k), -8.2, mix(3.55, 2.95, k))), Vector((mix(.40, .3, k), 0, mix(1.15, 1.21, k))), mix(60, 66, k)

    return [stand, big, small], pose, camera


def arch():
    """An arch that has slumped. The blue stone gets up from the floor and drops into the gap, and then it stands."""
    n, r0, r1 = 7, .92, 1.6
    feet, key = Part('feet'), Part('key')
    stones = []
    upright = to(0, 0, .52) @ turn(90, 'X')
    for x in (-1.26, 1.26):
        feet.add(solid(rounded(.7, .82, .03, 2), 0, .5, .03, .14, place=to(x, 0, 0), sits=True), 'stone')
    for i in range(n):
        middle = i == n // 2
        inner, outer = (r0 - .07, r1 + .13) if middle else (r0, r1)
        a, b = math.pi * i / n + .012, math.pi * (i + 1) / n - .012
        line = [a + (b - a) * j / 6 for j in range(7)]
        outline = [(outer * math.cos(v), outer * math.sin(v)) for v in line] + [(inner * math.cos(v), inner * math.sin(v)) for v in line[::-1]]
        half = .43 if middle else .40
        part = key if middle else Part(f'stone {i}')
        part.add(solid(outline, -half, half, .022, .15, 2, upright), 'blue' if middle else 'stone')
        if not middle:
            stones.append(part)
    heart = Vector((0, 0, .52 + 1.29))

    def lean(way, joint, degrees):
        """A stone tips over the inner edge of the joint below it."""
        v = math.pi * joint / n
        edge = Vector((way * r0 * math.cos(v), 0, .52 + r0 * math.sin(v)))
        return to(*edge) @ turn(-way * degrees, 'Y') @ to(*-edge)

    def pose(t):
        # Without the stone in the middle both sides lean in. It pushes them apart, a little too far, and then all of it fits.
        slump = 1 - ease(t, .52, .63) - .16 * math.sin(math.pi * ease(t, .60, .84))
        out = [Matrix()]
        for way, order in ((1, (0, 1, 2)), (-1, (2, 1, 0))):
            first = lean(way, 1, 3.5 * slump)
            each = {0: Matrix(), 1: first, 2: first @ lean(way, 2, 6 * slump)}
            out += [each[i] for i in order]
        # From the floor, up over the arch, and down into the gap
        up, over, down = ease(t, 0, .34), ease(t, .14, .44), ease(t, .40, .62)
        place = Vector((mix(.10, 0, over), mix(-.95, 0, over), mix(mix(.31, 2.50, up), heart.z, down)))
        out.append(to(*place) @ turn(mix(24, 0, over), 'Z') @ turn(mix(102.9, 0, ease(t, 0, .38)), 'Y') @ to(*-heart))
        return out

    def camera(t):
        k = ease(t, 0, .8)
        return Vector((mix(2.2, 3.1, k), -8.5, mix(3.7, 2.8, k))), Vector((0, mix(-.15, 0, k), mix(mix(1.12, 1.45, ease(t, 0, .3)), 1.12, ease(t, .45, .75)))), mix(mix(64, 57, ease(t, 0, .3)), 71, ease(t, .45, .92))

    return [feet] + stones + [key], pose, camera


def yours():
    """An idea, still only lines, comes up out of the stone. It is a box, and it opens."""
    base, box, lid = Part('base'), Part('box'), Part('lid')
    base.add(solid(rounded(2.5, 2.1, .05, 3), 0, .34, .04, .13, sits=True, hidden=lambda x, y, z: z > .3 and abs(x) < .92 and abs(y) < .75), 'stone')
    base.add(solid(rounded(2.0, 1.65, .05, 3), .341, .68, .04, .11, sits=True), 'stone')
    h, thin = .52, .021
    line = solid(circle(thin, 10), -h - thin, h + thin, 0, .3)
    def edge(part, place):
        points, looks, faces = line
        way = place.to_3x3()
        part.add(([tuple(place @ Vector(p)) for p in points], [tuple(way @ Vector(n)) for n in looks], faces), 'blue')
    for a in (-h, h):
        for b in (-h, h):
            edge(box, to(a, b, 0))
        edge(box, to(0, a, -h) @ turn(90, 'Y'))
        edge(box, to(a, 0, -h) @ turn(90, 'X'))
        # The zero of the lid is its hinge, at the back
        edge(lid, to(0, a - h, 0) @ turn(90, 'Y'))
        edge(lid, to(a, -h, 0) @ turn(90, 'X'))

    def pose(t):
        rise = ease(t, 0, .58)
        whole = to(0, 0, mix(.12, 1.38, rise) + .03 * math.sin(math.pi * ease(t, .5, .85))) @ turn(mix(-204, -24, ease(t, 0, .80)), 'Z')
        opened = 112 * ease(t, .48, .92)
        return [turn(-24, 'Z'), whole, whole @ to(0, h, h) @ turn(-opened, 'X')]

    def camera(t):
        return Vector((0, -8.6, 3.7)), Vector((.04, 0, mix(.72, 1.30, ease(t, .1, .8)))), mix(74, 57, ease(t, .1, .8))

    return [base, box, lid], pose, camera


SCENES = dict(laptop=laptop, phone=phone, api=api, tools=tools, arch=arch, yours=yours)
SCREEN = dict(laptop='pickleplay.jpg', phone='fitquest-leaderboard.jpg')
SIZE = dict(laptop=(1200, 1000), phone=(1200, 1000), api=(1200, 844), tools=(1200, 844), arch=(1200, 844), yours=(1200, 844))
NARROW = dict(laptop=1.14, phone=.72, api=1.2, tools=1.3, arch=1.2, yours=1.1)               # width by height of the narrowest place where nothing gets cut
AREA = dict(laptop=(-4.2, -3.4, 5.4, 3.8), phone=(-3.2, -2.6, 5.6, 4.0), api=(-3.6, -2.8, 6.0, 4.4), tools=(-3.4, -3.4, 6.2, 3.8), arch=(-3.4, -3.0, 6.2, 4.2), yours=(-3.4, -2.8, 5.0, 3.5))   # the floor that gets a shadow: left, front, right, back

NEAR = 1.5           # how far from the foot of an object its shadow ends, in meters


# ---------------------------------------------------------------- the studio

def studio(name):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    cards = bpy.context.preferences.addons['cycles'].preferences
    cards.compute_device_type = 'OPTIX'      # an NVIDIA card. Without one, delete these five lines
    cards.get_devices()
    for card in cards.devices:
        card.use = card.type == 'OPTIX'
    scene.cycles.device = 'GPU'
    scene.cycles.max_bounces = 4
    scene.view_settings.view_transform = 'Standard'
    scene.world = bpy.data.worlds.new('sky')
    scene.world.use_nodes = True
    sky = scene.world.node_tree.nodes['Background'].inputs
    sky[0].default_value, sky[1].default_value = (1, 1, 1, 1), SKY
    for place, target, wide, watts in LAMPS + MORE.get(name, []):
        lamp = bpy.data.lights.new('lamp', 'AREA')
        lamp.size, lamp.energy = wide, watts
        it = bpy.data.objects.new('lamp', lamp)
        it.location, it.rotation_euler = place, look_at(place, target)
        bpy.context.collection.objects.link(it)
    scene.camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
    bpy.context.collection.objects.link(scene.camera)
    scene.render.film_transparent = True
    scene.render.image_settings.file_format, scene.render.image_settings.color_mode = 'PNG', 'RGBA'
    scene.render.resolution_x, scene.render.resolution_y = SIZE[name]
    return scene


def look_at(place, target):
    return (Vector(target) - Vector(place)).to_track_quat('-Z', 'Y').to_euler()


def seen_by_camera(nodes):
    """1 for what the camera sees, 0 for light on its way from one thing to another."""
    return nodes.new('ShaderNodeLightPath').outputs['Is Camera Ray']


def shine(nodes, link, inputs, strength):
    """Something bright that gives no light to the things around it."""
    much = nodes.new('ShaderNodeMath')
    much.operation, much.inputs[1].default_value = 'MULTIPLY', strength
    link(seen_by_camera(nodes), much.inputs[0]), link(much.outputs[0], inputs['Emission Strength'])


def material(kind, picture=None, plain=False):
    """plain: without the grain of the stone, for the light alone."""
    it = bpy.data.materials.new(kind)
    it.use_nodes = True
    nodes, link = it.node_tree.nodes, it.node_tree.links.new
    is_ = nodes['Principled BSDF'].inputs
    if kind == 'stone':
        is_['Base Color'].default_value, is_['Roughness'].default_value = linear(STONE), .84
        if not plain:
            where, before = nodes.new('ShaderNodeTexCoord'), None
            for scale, detail, low, high, dark, light in ((2.1, 9, .34, .66, .885, .91), (48, 6, .30, .62, .96, 1)):
                noise, ramp, both = nodes.new('ShaderNodeTexNoise'), nodes.new('ShaderNodeValToRGB'), nodes.new('ShaderNodeMix')
                noise.inputs['Scale'].default_value, noise.inputs['Detail'].default_value = scale, detail
                ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = low, high
                ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (dark, dark, dark, 1), (light, light, light, 1)
                both.data_type, both.blend_type, both.inputs[0].default_value, both.inputs[6].default_value = 'RGBA', 'MULTIPLY', 1, linear(STONE)
                link(where.outputs['Object'], noise.inputs['Vector']), link(noise.outputs['Fac'], ramp.inputs[0]), link(ramp.outputs[0], both.inputs[7])
                if before:
                    link(before.outputs[2], both.inputs[6])
                before = both
            link(before.outputs[2], is_['Base Color'])
    elif kind == 'ink':
        is_['Base Color'].default_value, is_['Roughness'].default_value = linear(INK), .38
    elif kind == 'blue':
        # Only the camera sees that it is blue. The light it gives back to the stone is gray.
        color = nodes.new('ShaderNodeMix')
        color.data_type, color.inputs[6].default_value, color.inputs[7].default_value = 'RGBA', (.3, .3, .3, 1), linear(BLUE)
        link(seen_by_camera(nodes), color.inputs[0]), link(color.outputs[2], is_['Base Color'])
        is_['Roughness'].default_value, is_['Emission Color'].default_value = .3, linear(BLUE)
        shine(nodes, link, is_, .45)
    else:
        is_['Base Color'].default_value, is_['Roughness'].default_value, is_['Specular IOR Level'].default_value = (0, 0, 0, 1), .2, .12
        if picture:
            file = nodes.new('ShaderNodeTexImage')
            file.image, file.extension = bpy.data.images.load(picture), 'EXTEND'
            link(file.outputs[0], is_['Emission Color'])
            shine(nodes, link, is_, 1)
    return it


def mesh(name, places, looks, faces, kinds, on, materials):
    """All of it is triangles, and there can be a million of them, so it goes in as whole lists of numbers."""
    faces, kinds = np.asarray(faces, np.int32), np.asarray(kinds, np.int32)
    it = bpy.data.meshes.new(name)
    it.vertices.add(len(places))
    it.vertices.foreach_set('co', np.asarray(places, np.float32).ravel())
    it.loops.add(faces.size)
    it.loops.foreach_set('vertex_index', faces.ravel())
    it.polygons.add(len(faces))
    it.polygons.foreach_set('loop_start', np.arange(0, faces.size, 3, np.int32))
    for one in materials:
        it.materials.append(one)
    it.polygons.foreach_set('material_index', kinds[faces[:, 0]])
    it.polygons.foreach_set('use_smooth', np.ones(len(faces), bool))
    it.update(calc_edges=True)
    if on is not None:
        it.uv_layers.new(name='picture').data.foreach_set('uv', np.asarray(on, np.float32)[faces.ravel()].ravel())
    it.normals_split_custom_set_from_vertices(np.asarray(looks, np.float32))
    thing = bpy.data.objects.new(name, it)
    bpy.context.collection.objects.link(thing)
    return thing


# ---------------------------------------------------------------- pictures

def show(scene, name, times, percent, samples):
    parts, pose, camera = SCENES[name]()
    materials = [material(kind, os.path.join(SOURCE, SCREEN[name]) if name in SCREEN else None) for kind in KINDS]
    things = [mesh(p.name, p.places, p.looks, p.faces, p.kinds, p.on, materials) for p in parts]
    floor = mesh('floor', [(-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], [(0, 0, 1)] * 4, [(0, 1, 2), (0, 2, 3)], [0] * 4, [(0, 0)] * 4, materials)
    floor.is_shadow_catcher = True
    scene.cycles.samples, scene.cycles.use_denoising, scene.cycles.denoiser = samples, True, 'OPTIX'
    scene.render.resolution_percentage = percent
    for i, t in enumerate(times):
        place_all(scene, things, pose, camera, t)
        yield i, t


def still(render, file, scene, name):
    """The render as a master for scripts/pictures.ts. The shadow ends close to the object, as it does in the browser."""
    image = bpy.data.images.load(render)
    dots = np.empty(len(image.pixels), np.float32)
    image.pixels.foreach_get(dots)
    dots = dots.reshape(image.size[1], image.size[0], 4)
    edge = lambda n: np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / (n * .1), 0, 1)
    fade = np.minimum.outer(edge(image.size[1]), edge(image.size[0]))
    # Where on the floor each dot of the picture is
    high, wide = dots.shape[:2]
    lens = scene.camera.data.lens / scene.camera.data.sensor_width * max(wide, high)
    across, up = np.meshgrid((np.arange(wide) + .5 - wide / 2) / lens, (np.arange(high) + .5 - high / 2) / lens)
    rays = np.stack([across, up, np.full_like(up, -1)], -1) @ np.array(scene.camera.matrix_world)[:3, :3].T
    place = scene.camera.matrix_world.translation
    far = np.where(rays[..., 2] < -1e-3, -place.z / np.minimum(rays[..., 2], -1e-3), 1e3)
    parts, pose, _ = SCENES[name]()
    near = close_by(np.stack([place.x + rays[..., 0] * far, place.y + rays[..., 1] * far], -1).reshape(-1, 2), stand(parts, pose(1))[0]).reshape(high, wide)
    alpha = dots[..., 3]
    dots[..., 3] = np.where(alpha < .97, alpha * near * fade * fade * (3 - 2 * fade), alpha)
    image.pixels.foreach_set(dots.ravel())
    image.filepath_raw, image.file_format = file, 'WEBP'
    image.save(quality=92)
    os.remove(render)


def place_all(scene, things, pose, camera, t):
    for thing, matrix in zip(things, pose(t)):
        thing.matrix_world = matrix
    place, target, lens = camera(t)
    scene.camera.location, scene.camera.rotation_euler, scene.camera.data.lens = place, look_at(place, target), lens


# ---------------------------------------------------------------- the light

def bake(scene, name):
    """Every moment stands in one scene, far apart, so that the light on all of them is worked out in one go."""
    parts, pose, camera = SCENES[name]()
    for part in parts:
        in_order(part)
    plain = [material(kind, plain=True) for kind in KINDS] + [material('stone', plain=True)]
    plain[4].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = linear('#F1F0FA')
    # Most of them stand still for a while at the end. All of those moments are the same picture, each with other noise.
    ends = lambda: [np.allclose(pose(t), pose(1), atol=1e-5) for t in times]
    times = [i / (FRAMES - 1) for i in range(FRAMES)]
    times += [1] * (ENDS - sum(ends()))
    left, front, right, behind = AREA[name]
    across, deep = FLOOR
    dots = np.array([(left + (right - left) * (i + .5) / across, front + (behind - front) * (j + .5) / deep, 0) for j in range(deep) for i in range(across)])
    corner = np.array([j * across + i for j in range(deep - 1) for i in range(across - 1)])
    squares = np.concatenate([np.stack([corner, corner + 1, corner + 1 + across], 1), np.stack([corner, corner + 1 + across, corner + across], 1)])
    ground = np.array([(-APART / 2, -APART / 2, -.001), (APART / 2, -APART / 2, -.001), (APART / 2, APART / 2, -.001), (-APART / 2, APART / 2, -.001)])
    places = [np.array(p.places) for p in parts]
    looks = [np.array(p.looks) for p in parts]
    many, each = sum(map(len, places)), sum(map(len, places)) + len(dots) + 4

    first = [(o, o.location.copy()) for o in scene.objects if o.type == 'LIGHT']
    all_places, all_looks, all_faces, all_kinds, all_thin, lamps = [], [], [], [], [], []
    # The last place stays empty: that is how bright the floor is without anything on it.
    for i, t in enumerate([*times, None]):
        away = np.array([(i % 8) * APART, (i // 8) * APART, 0])
        matrices = [np.array(m) for m in pose(1 if t is None else t)]
        below = np.array([0, 0, -50 if t is None else 0])
        all_places += [p @ m[:3, :3].T + m[:3, 3] + away + below for p, m in zip(places, matrices)] + [dots + away, ground + away]
        all_looks += [n @ m[:3, :3].T for n, m in zip(looks, matrices)] + [np.tile([0., 0., 1.], (len(dots) + 4, 1))]
        start = i * each
        for part in parts:
            all_faces.append(np.array(part.faces) + start)
            start += len(part.places)
        all_faces += [squares + start, np.array([(0, 1, 2), (0, 2, 3)]) + start + len(dots)]
        all_kinds += [k for p in parts for k in p.kinds] + [4] * (len(dots) + 4)
        all_thin += [k for p in parts for k in p.thin] + [False] * (len(dots) + 4)
        for lamp, place in first:
            copy = bpy.data.objects.new('lamp', lamp.data)
            copy.location, copy.rotation_euler = place + Vector(away), lamp.rotation_euler
            bpy.context.collection.objects.link(copy)
            lamps.append(copy)
    for lamp, _ in first:
        lamp.hide_render = True
    spots, faces = np.concatenate(all_places), np.concatenate(all_faces)
    is_thin = np.array(all_thin)[faces[:, 0]]
    things, faces = [], np.concatenate([faces[~is_thin], faces[is_thin]])
    for some in (faces[:len(faces) - is_thin.sum()], faces[len(faces) - is_thin.sum():]):
        if not len(some):
            continue
        thing = mesh('all', spots, np.concatenate(all_looks), some, all_kinds, None, plain)
        thing.data.color_attributes.active_color = thing.data.color_attributes.new('light', 'FLOAT_COLOR', 'CORNER')
        if things:
            for way in ('diffuse', 'glossy', 'transmission', 'volume_scatter', 'shadow'):
                setattr(thing, f'visible_{way}', False)
        thing.select_set(True)
        things.append(thing)
    bpy.context.view_layer.objects.active = things[0]
    scene.cycles.samples, scene.cycles.use_denoising, scene.cycles.use_adaptive_sampling = SAMPLES, False, False
    scene.render.bake.target = 'VERTEX_COLORS'

    # Every corner of every triangle gets its own light. At the edge of a flat side, only the triangles that lie flat count:
    # the ones of the rounded edge look away from some of the light. Unless the flat ones are covered, like next to the glass.
    facing = np.cross(spots[faces[:, 1]] - spots[faces[:, 0]], spots[faces[:, 2]] - spots[faces[:, 0]])
    facing /= np.maximum(np.linalg.norm(facing, axis=1, keepdims=True), 1e-12)
    lies = (np.einsum('ik,ijk->ij', facing, np.concatenate(all_looks)[faces]) > .999).ravel().astype(float)
    faces = faces.ravel()
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'})
    got = []
    for thing in things:
        one = np.empty(len(thing.data.loops) * 4, np.float32)
        thing.data.color_attributes['light'].data.foreach_get('color', one)
        got.append(one.reshape(-1, 4)[:, :3] @ np.array([.2126, .7152, .0722]))
    got = np.concatenate(got)

    def mean(share):
        return (np.bincount(faces, share * got, len(spots)) / np.maximum(np.bincount(faces, share, len(spots)), 1e-9)).reshape(-1, each)
    flat, around = mean(lies), mean(1 - lies)
    light = np.where(flat.mean(axis=0) > .6 * around.mean(axis=0), flat, around)[:, :-4]
    empty, light = light[-1, many:], light[:-1]

    light[ends()] = light[ends()].mean(axis=0)
    light, times = light[:FRAMES], times[:FRAMES]

    # What lies right under something else is dark, and that would show as a smudge around it. So it takes the light next to it.
    start = 0
    for part in parts:
        here = light[:, start:start + len(part.places)]
        here[:] = here @ borrow(part).T
        start += len(part.places)

    light[:, :many] *= [k for p in parts for k in p.tones]

    # The shadow is gone before the floor ends.
    edge = lambda n: np.minimum(np.arange(n), np.arange(n)[::-1]) / 12
    fade = np.clip(np.minimum.outer(edge(deep), edge(across)), 0, 1).ravel()
    stood = [stand(parts, pose(t)) for t in times]
    dark = clean(1 - light[:, many:] / empty, np.array([covered(dots, *there) for there in stood])) * fade
    dark *= [close_by(dots[:, :2], spots) for spots, _ in stood]
    write(name, parts, pose, camera, calm(parts, np.sqrt(np.clip(light[:, :many] / BRIGHTEST, 0, 1))), dark)


def stand(parts, matrices):
    """Every corner and triangle, where they are at this moment."""
    spots = np.concatenate([np.array(p.places) @ np.array(m)[:3, :3].T + np.array(m)[:3, 3] for p, m in zip(parts, matrices)])
    first = np.cumsum([0] + [len(p.places) for p in parts])
    return spots, np.concatenate([np.array(p.faces) + start for p, start in zip(parts, first)])


def covered(dots, spots, faces):
    """Which dots of the floor nobody sees, because something stands on them."""
    tree = BVHTree.FromPolygons(spots.tolist(), faces.tolist())
    left, front = spots[:, :2].min(axis=0)
    right, behind = spots[:, :2].max(axis=0)
    return [left < x < right and front < y < behind and tree.ray_cast(Vector((x, y, -.02)), Vector((0, 0, 1)), .07)[0] is not None for x, y, _ in dots]


def close_by(dots, spots):
    """1 next to what stands on the floor, and 0 as far away as NEAR. A shadow that goes on behind it looks like a stain from other sides."""
    feet = spots[spots[:, 2] < .05][:, :2]
    around = feet[geometry.convex_hull_2d([Vector(f) for f in feet])]
    ahead = np.roll(around, -1, axis=0) - around
    away, inside = np.full(len(dots), 1e9), np.ones(len(dots), bool)
    for (x, y), (dx, dy) in zip(around, ahead):
        along = np.clip(((dots[:, 0] - x) * dx + (dots[:, 1] - y) * dy) / (dx * dx + dy * dy), 0, 1)
        away = np.minimum(away, np.hypot(dots[:, 0] - x - along * dx, dots[:, 1] - y - along * dy))
        inside &= dx * (dots[:, 1] - y) - dy * (dots[:, 0] - x) > 0
    share = np.where(inside, 1, np.clip(1 - away / NEAR, 0, 1))
    return share * share * (3 - 2 * share)


def borrow(part):
    """For each corner, whose light it takes. Mostly its own."""
    places, looks, kinds = np.array(part.places), np.array(part.looks), np.array(part.kinds)
    tree = BVHTree.FromPolygons(part.places, [face for face in part.faces if not part.thin[face[0]]])

    def covered(p, n):
        """Something lies on it: a thin thing close by, or a thicker one, of which it sees the inside."""
        hit, side, _, far = tree.ray_cast(Vector(p) + Vector(n) * .0005, Vector(n))
        return hit is not None and max(map(abs, n)) > .9 and (far < .045 or side.dot(Vector(n)) > .01)
    under = np.array([covered(p, n) for p, n in zip(part.places, part.looks)])
    out = np.eye(len(places))
    for i in np.flatnonzero(under):
        others = np.flatnonzero(~under & (kinds == kinds[i]) & (looks @ looks[i] > .9))
        if len(others):
            far = np.linalg.norm(places[others] - places[i], axis=1)
            near = np.argsort(far)[:6]
            out[i] = 0
            out[i, others[near]] = 1 / far[near] ** 2 / (1 / far[near] ** 2).sum()
    return out


def calm(parts, light):
    """Takes the noise of the rays out: each corner is averaged with the ones around it that look the same way and get the
    same light during the whole move. Where a shadow passes, the light differs, so its edge stays."""
    out, start = light.copy(), 0
    for part in parts:
        places, looks, kinds = np.array(part.places), np.array(part.looks), np.array(part.kinds)
        here = light[:, start:start + len(places)]
        near, apart = [], []
        for i in range(len(places)):
            them = np.flatnonzero((np.abs(places - places[i]).max(axis=1) < .3) & (kinds == kinds[i]) & (looks @ looks[i] > .97))
            them = them[them != i]
            near.append(them)
            apart.append(((here[:, them] - here[:, [i]]) ** 2).mean(axis=0))
        # How much two corners differ when only the noise makes the difference.
        usual = max(np.median([a.min() for a in apart if len(a)] or [0]), 1e-9)
        for i, (them, a) in enumerate(zip(near, apart)):
            share = np.exp(-.5 * a / usual)
            out[:, start + i] = (here[:, i] + here[:, them] @ share) / (1 + share.sum())
        start += len(places)
    return out


def clean(dark, hidden):
    """
    Takes the noise out of the shadow at each moment. What is as faint as the noise is no shadow, and would look like a stain.
    A dot that something stands on is black. It gets the shade of the dots around it, or its edge would show as a row of teeth.
    """
    out = []
    for sheet, seen in zip(dark.reshape(-1, FLOOR[1], FLOOR[0]), 1. - hidden.reshape(-1, FLOOR[1], FLOOR[0])):
        wide, soft, sharp = [(soften(sheet * seen, times) + 1e-4) / (soften(seen, times) + 1e-4) for times in (12, 8, 3)]
        near = np.clip(3 * soften(1 - seen, 6), 0, 1)            # sharper right next to the object, and softer farther away
        out.append((soft + (sharp - soft) * near) * np.clip((wide - .008) / .04, 0, 1))
    return np.clip(out, 0, 1).reshape(len(dark), -1)


def soften(sheet, times):
    """A soft blur, one dot wide each time."""
    for _ in range(times):
        for axis in (0, 1):
            edge = np.pad(sheet, [(1, 1) if a == axis else (0, 0) for a in range(2)], mode='edge')
            sheet = (np.take(edge, range(0, sheet.shape[axis]), axis) + 2 * sheet + np.take(edge, range(2, sheet.shape[axis] + 2), axis)) / 4
    return sheet


# ---------------------------------------------------------------- the file for the browser

def patterns(light, how_many, share=1):
    """Light that changes over time: how it is at the end, and a few still patterns with how much of each there is before that.
    The end is stored by itself, because that is what people look at and turn around for as long as they like.
    share: how much each place counts."""
    end, weight = light[-1], np.sqrt(share + .3 * np.mean(share))
    time, strong, still = np.linalg.svd((light - end) * weight, full_matrices=False)
    amounts, still = time[:, :how_many] * strong[:how_many], still[:how_many] / weight
    most = np.maximum(np.abs(amounts).max(axis=0), 1e-6)
    off = np.sqrt((((light - end - amounts @ still) * weight) ** 2).mean() / np.mean(weight ** 2))
    return end, amounts / most, still * most[:, None], off


def surface(part):
    """How much of the surface each corner stands for, in square meters. What is wrong with a large, plain side shows the most."""
    places, faces = np.array(part.places), np.array(part.faces)
    a, b, c = (places[faces[:, i]] for i in range(3))
    return np.bincount(faces.ravel(), np.repeat(np.linalg.norm(np.cross(b - a, c - a), axis=1) / 6, 3), len(places))


def halves(numbers):
    """Whole numbers in two bytes each: first all the low ones, then all the high ones."""
    both = np.asarray(numbers).astype('<i2').tobytes()
    return both[0::2] + both[1::2]


def steps(rows):
    """Rows of whole numbers, each as the change from the one before it."""
    return halves(np.diff(np.asarray(rows, int), axis=-1, prepend=0).ravel())


def letters(data):
    """Bytes as text that a browser's download still packs tightly. The usual ways to do this cost a quarter more."""
    small = np.frombuffer(data, np.int8).astype(int)
    code = 35 + np.where(small < 0, -2 * small - 1, 2 * small)
    code += code >= 92          # no backslash
    code += code >= 96          # no backtick
    code += 34 * (code >= 127)  # none that can't be seen
    return ''.join(map(chr, code))


def write(name, parts, pose, camera, light, dark):
    """The shape, the moves and the light, as text inside a script. Download managers take away files with bare numbers."""
    places = np.array([v for p in parts for v in p.places])
    reach = float(np.abs(places).max())
    # Each corner of a triangle counts back from the newest one so far. 0 is a new one.
    corners, first, newest = [], 0, 0
    for p in parts:
        for i in (first + i for face in p.faces for i in face):
            corners.append(newest - i)
            newest = max(newest, i + 1)
        first += len(p.places)

    moves = []
    for i in range(FRAMES):
        t, row = i / (FRAMES - 1), []
        for matrix in pose(t):
            q = matrix.to_quaternion()
            if moves and sum(a * b for a, b in zip(q, moves[-1][len(row):])) < 0:
                q = -q
            row += [*q, *(v / 8 for v in matrix.to_translation())]
        place, target, lens = camera(t)
        moves.append(row + [v / 16 for v in (*place, *target)] + [lens / 128])

    # Each part moves in its own way, so the light on it has its own patterns.
    starts = np.cumsum([0] + [len(p.places) for p in parts])
    end, lights, lit, off = zip(*(patterns(light[:, a:b], LIT, surface(p)) for p, a, b in zip(parts, starts, starts[1:])))
    end, lights, lit = np.concatenate(end), np.concatenate(lights, axis=1), np.concatenate(lit, axis=1)
    left, shadows, floor, blur = patterns(dark, SHADED - 1)
    print('  the light is off by', *(f'{o:.3f}' for o in off), 'on the way, and the shadow by', f'{blur:.3f}')
    shadows, floor = np.insert(shadows, 0, 1, axis=1), np.insert(floor, 0, left, axis=0)
    # The patterns on the floor go from -1 to 1, so that the picture has as many steps as it can. Their strength goes to the amounts.
    strength = np.maximum(np.abs(floor).max(axis=1), 1e-6)
    shadows, floor = shadows * strength / 2, floor / strength[:, None]
    whole = lambda x: np.clip(np.round(x), -127, 127).astype(np.int8)
    data = b''.join([
        steps(np.round(places / reach * 4095).T),
        halves(corners),
        steps(np.round(np.concatenate([np.array(moves), lights, shadows], axis=1).T * 32767)),
        steps(np.round(np.array([w for p in parts for w in p.on]).T * 4095)),
        steps(np.round(end[None] / FINE)),
        whole(np.array([v for p in parts for v in p.looks]).T * 127).tobytes(),
        np.array([k for p in parts for k in p.kinds], np.int8).tobytes(),
        whole(lit / STEP).tobytes(),
    ])

    # The floor is soft, so a small picture holds it: one pattern under the other, the first at the top, each from front to back.
    # The weaker patterns are mostly the noise of the rays, so they are blurred more. And they only count while something moves:
    # steps that nobody can see make the picture half as big.
    floor = np.concatenate([soften(sheet, 1 + i) for i, sheet in enumerate(floor.reshape(-1, FLOOR[1], FLOOR[0]))])
    step = np.repeat(.008 / strength, FLOOR[1])[:, None]
    floor[FLOOR[1]:] = (np.round(floor / step) * step)[FLOOR[1]:]
    file = os.path.join(bpy.app.tempdir, 'floor.webp')
    sheet = bpy.data.images.new('floor', FLOOR[0], len(floor), is_data=True)
    sheet.colorspace_settings.name = 'Non-Color'
    # The first one is never less than nothing, so it gets all the shades. It is what people look at while they turn the object.
    gray = np.concatenate([.02 + floor[:FLOOR[1]] * .96, .5 + floor[FLOOR[1]:] * .48])[::-1]     # Blender counts from the bottom up
    sheet.pixels.foreach_set(np.stack([gray, gray, gray, np.ones_like(gray)], axis=-1).astype(np.float32).ravel())
    save_webp(sheet, file)
    with open(file, 'rb') as made:
        picture = base64.b64encode(made.read()).decode()

    about = dict(
        corners=[len(p.places) for p in parts], triangles=[len(p.faces) for p in parts], reach=round(reach, 5), shape=round(SIZE[name][0] / SIZE[name][1], 4), narrow=NARROW[name], floor=AREA[name],
    )
    os.makedirs(ACTS, exist_ok=True)
    path = os.path.join(ACTS, f'{name}.ts')
    with open(path, 'w', encoding='utf-8', newline='\n') as out:
        out.write("// Made by Blender from art/models/acts.py, so don't edit it by hand. player.ts can read it.\n")
        out.write(f"import type {{ Recording }} from './player.ts';\n\nexport const {name}: Recording = {{\n")
        for key, value in about.items():
            out.write(f'  {key}: {json.dumps(value)},\n')
        out.write(f"  shadows:\n    'data:image/webp;base64,{picture}',\n  data:\n    \"{letters(data)}\",\n}};\n")
    print(f'{name}.ts:', sum(map(len, places[None])), 'corners,', len(corners) // 3, 'triangles,', len(data), 'numbers,', len(picture), 'for the floor')


def save_webp(image, file):
    """Without any loss: that is what 100 means here. Otherwise a soft shadow gets blotches."""
    scene = bpy.context.scene
    kept = scene.view_settings.view_transform
    scene.render.image_settings.file_format, scene.render.image_settings.color_mode, scene.render.image_settings.quality = 'WEBP', 'RGB', 100
    scene.view_settings.view_transform = 'Raw'
    image.save_render(file, scene=scene)
    scene.view_settings.view_transform = kept


# ---------------------------------------------------------------- what to do

if __name__ == '__main__':
    what, name = sys.argv[sys.argv.index('--') + 1:][:2]
    rest = sys.argv[sys.argv.index('--') + 3:]
    scene = studio(name)
    if what == 'bake':
        bake(scene, name)
    elif what in ('sheet', 'picture', 'moment'):
        times = [1] if what == 'picture' else [float(t) for t in rest] if what == 'moment' else [i / 11 for i in range(12)]
        for i, t in show(scene, name, times, 40 if what == 'sheet' else 100, 48 if what == 'sheet' else 192):
            scene.render.filepath = os.path.join(HERE, f'{name}-{i}.png')
            bpy.ops.render.render(write_still=True)
            if what == 'picture':
                still(scene.render.filepath, os.path.join(ROOT, 'art', f'act-{name}.webp'), scene, name)
    elif what == 'model':
        for i, t in show(scene, name, [f / 48 for f in range(49)], 100, 192):
            scene.frame_set(i + 1)
            for thing in [o for o in scene.objects if o.type in ('MESH', 'CAMERA')]:
                thing.rotation_mode = 'QUATERNION' if thing.type == 'MESH' else thing.rotation_mode
                for path in ('location', 'rotation_quaternion' if thing.type == 'MESH' else 'rotation_euler'):
                    thing.keyframe_insert(path)
            scene.camera.data.keyframe_insert('lens')
        scene.frame_start, scene.frame_end = 1, 49
        bpy.ops.file.pack_all()
        for image in bpy.data.images:             # the copy inside remembers a folder of this computer, and this file is public
            for copy in image.packed_files:
                copy.filepath = '//../source/' + os.path.basename(image.filepath)
        for space in (s for screen in bpy.data.screens for area in screen.areas for s in area.spaces if s.type == 'FILE_BROWSER'):
            if space.params:                      # and so does this
                space.params.directory = b'/' + b'-' * 900
                space.params.directory = b'//'
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, f'{name}.blend'), compress=True)
