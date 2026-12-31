# The ribbon of the hero: its shape, its glass and its three lamps.
#
#   blender -b --factory-startup -P art/models/ribbon.py -- live       writes src/components/home/ribbon-data.ts
#   blender -b --factory-startup -P art/models/ribbon.py -- picture    renders art/models/ribbon.png
#   blender -b --factory-startup -P art/models/ribbon.py -- model      saves art/models/ribbon.blend, to open by hand
#
# "live" is for the ribbon that turns with the mouse. Blender works out how the light falls on it, once, and stores
# that with the shape. The browser adds the reflections, because those change when the ribbon turns.
# art/ribbon.webp is the picture, 1300 pixels wide, with its lower part faded out.
import array, base64, math, os, sys
import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))

ROWS, COLUMNS = 520, 26          # of the model
EVERY = 4                        # the browser gets every fourth row
KEEP = (0, 1, 7, 13, 19, 25, 26)  # and these columns
THICK = .02
BRIGHTEST = 1.5                  # the light is stored as a share of this

# Place, size in meters, power in watts, color. src/components/home/ribbon.ts has the same three.
LAMPS = [((-4, -5, 5), 4, 300, '#FFFFFF'), ((4, -4, -1), 5, 90, '#C9D3FF'), ((1, 5, 3), 4, 220, '#FFFFFF')]

# Along the ribbon, from one end to the other: its color, and how solid it is.
COLOR = [(0, '#AEBBFF'), (.13, '#2A48FF'), (.24, '#3E5BFF'), (.36, '#A6ACC9'), (.50, '#9298B6'), (.60, '#B4BADA'),
         (.69, '#1F3BFF'), (.78, '#4C69FF'), (.87, '#C9D1FF'), (1, '#EDEEFB')]
SOLID = [(0, 0), (.07, .55), (.16, .92), (.36, .86), (.60, .84), (.70, .97), (.80, .8), (.89, .34), (.965, 0)]


def linear(color):
    c = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


def ease(x):
    x = min(1, max(0, x))
    return x * x * (3 - 2 * x)


def shape():
    """A flat band around a tilted oval. It turns over once, at the right."""
    tilt = math.radians(39)

    def oval(angle):
        x, z = 1.66 * math.cos(angle), 1.04 * math.sin(angle)
        return Vector((x * math.cos(tilt) - z * math.sin(tilt), 0, x * math.sin(tilt) + z * math.cos(tilt)))

    points, places = [], []
    for row in range(ROWS + 1):
        t = row / ROWS
        angle = math.radians(-112) + 2 * math.pi * t
        along = (oval(angle + .001) - oval(angle - .001)).normalized()
        outward = Vector((along.z, 0, -along.x))
        twist = math.pi * ease((t - .06) / .30) + math.radians(24) * math.sin(2 * math.pi * (t - .1))
        across = outward * math.cos(twist) + Vector((0, 1, 0)) * math.sin(twist)
        middle = oval(angle) + Vector((0, .42 * math.sin(2 * math.pi * (t + .08)), 0))
        half = .37 * (1 + .28 * math.cos(2 * math.pi * (t - .72)))
        for column in range(COLUMNS + 1):
            points.append(tuple(middle + across * half * (column / COLUMNS * 2 - 1)))
            places.append((t, column / COLUMNS))
    n = COLUMNS + 1
    faces = [(r * n + c, r * n + n + c, r * n + n + c + 1, r * n + c + 1) for r in range(ROWS) for c in range(COLUMNS)]
    mesh = bpy.data.meshes.new('ribbon')
    mesh.from_pydata(points, [], faces)
    mesh.validate()
    layer = mesh.uv_layers.new(name='uv')
    for loop in mesh.loops:
        layer.data[loop.index].uv = places[loop.vertex_index]
    for face in mesh.polygons:
        face.use_smooth = True
    ribbon = bpy.data.objects.new('ribbon', mesh)
    bpy.context.collection.objects.link(ribbon)
    solidify = ribbon.modifiers.new('thickness', 'SOLIDIFY')
    solidify.thickness, solidify.offset, solidify.use_rim, solidify.material_offset_rim = THICK, 0, True, 1
    return ribbon


def glass():
    """Blue glass with a clear coat, and a bright edge."""
    face = bpy.data.materials.new('ribbon')
    face.use_nodes = True
    nodes, links = face.node_tree.nodes, face.node_tree.links
    main = nodes['Principled BSDF']
    split = nodes.new('ShaderNodeSeparateXYZ')
    links.new(nodes.new('ShaderNodeUVMap').outputs[0], split.inputs[0])

    def along(stops):
        ramp = nodes.new('ShaderNodeValToRGB')
        ramp.color_ramp.interpolation = 'EASE'
        marks = ramp.color_ramp.elements
        while len(marks) < len(stops):
            marks.new(.5)
        for mark, (place, value) in zip(marks, stops):
            mark.position, mark.color = place, linear(value) if isinstance(value, str) else (value, value, value, 1)
        links.new(split.outputs[0], ramp.inputs[0])
        return ramp.outputs[0]

    color, solid = along(COLOR), along(SOLID)
    links.new(color, main.inputs['Base Color'])
    links.new(color, main.inputs['Emission Color'])
    links.new(solid, main.inputs['Alpha'])
    for name, value in {'Emission Strength': .42, 'Roughness': .3, 'Coat Weight': .5, 'Coat Roughness': .12}.items():
        main.inputs[name].default_value = value

    edge = face.copy()
    edge.name = 'edge'
    main = edge.node_tree.nodes['Principled BSDF']
    for name in ('Base Color', 'Emission Color'):
        edge.node_tree.links.remove(main.inputs[name].links[0])
        main.inputs[name].default_value = linear('#F3F5FF')
    main.inputs['Emission Strength'].default_value = .75
    return face, edge


def studio():
    """An empty scene with the lamps, the sky and the camera."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    cards = bpy.context.preferences.addons['cycles'].preferences
    cards.compute_device_type = 'OPTIX'      # an NVIDIA card. Without one, delete these five lines
    cards.get_devices()
    for card in cards.devices:
        card.use = card.type == 'OPTIX'
    scene.cycles.device = 'GPU'
    scene.cycles.max_bounces, scene.cycles.transmission_bounces = 10, 8
    scene.cycles.caustics_reflective = scene.cycles.caustics_refractive = False
    scene.view_settings.view_transform = 'Standard'
    scene.world = bpy.data.worlds.new('sky')
    scene.world.use_nodes = True
    sky = scene.world.node_tree.nodes['Background'].inputs
    sky[0].default_value, sky[1].default_value = linear('#EEEDF8'), .5
    for place, size, watts, color in LAMPS:
        lamp = bpy.data.lights.new('lamp', 'AREA')
        lamp.size, lamp.energy, lamp.color = size, watts, linear(color)[:3]
        add(lamp, place)
    camera = bpy.data.cameras.new('camera')
    camera.lens = 78
    scene.camera = add(camera, (0, -9, .1))
    scene.cycles.samples, scene.cycles.use_denoising = 160, True
    scene.render.resolution_x, scene.render.resolution_y = 1500, 1300
    scene.render.film_transparent = True
    scene.render.image_settings.file_format, scene.render.image_settings.color_mode = 'PNG', 'RGBA'
    return scene


def add(thing, place):
    """Puts a lamp or the camera in its place, looking at the middle of the ribbon."""
    it = bpy.data.objects.new(thing.name, thing)
    it.location = place
    it.rotation_euler = (-Vector(place)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(it)
    return it


def picture(scene):
    scene.render.filepath = os.path.join(HERE, 'ribbon.png')
    bpy.ops.render.render(write_still=True)


def live(scene, ribbon):
    flat = [Vector(v.co) for v in ribbon.data.vertices]
    bpy.context.view_layer.objects.active = ribbon
    ribbon.select_set(True)
    bpy.ops.object.modifier_apply(modifier='thickness')
    mesh = ribbon.data

    # Light still falls through the glass, but its own color is stored as if it were solid.
    for material in mesh.materials:
        nodes, links = material.node_tree.nodes, material.node_tree.links
        solid = nodes['Principled BSDF'].inputs['Alpha']
        larger = nodes.new('ShaderNodeMath')
        larger.operation = 'MAXIMUM'
        links.new(solid.links[0].from_socket, larger.inputs[0])
        links.new(nodes.new('ShaderNodeLightPath').outputs['Is Camera Ray'], larger.inputs[1])
        links.new(larger.outputs[0], solid)

    layer = mesh.color_attributes.new('light', 'FLOAT_COLOR', 'CORNER')
    mesh.color_attributes.active_color = layer
    scene.cycles.samples, scene.cycles.use_denoising = 1024, False
    bake = scene.render.bake
    bake.target = 'VERTEX_COLORS'
    bake.use_pass_direct = bake.use_pass_indirect = bake.use_pass_diffuse = bake.use_pass_emit = True
    bake.use_pass_glossy = bake.use_pass_transmission = False
    bpy.ops.object.bake(type='COMBINED')

    # Solidify makes two copies of the flat band, and the edges between them. Which copy is the front one?
    n = COLUMNS + 1
    one_side = (ROWS + 1) * n
    here = 260 * n + 13
    normal = (flat[here + n] - flat[here - n]).cross(flat[260 * n + COLUMNS] - flat[260 * n])
    front = 0 if (mesh.vertices[here].co - flat[here]).dot(normal) > 0 else 1

    found = ({}, {})                         # by point: the light on the band, and on the edges
    for face in mesh.polygons:
        for corner in face.loop_indices:
            found[face.material_index].setdefault(mesh.loops[corner].vertex_index, []).append(layer.data[corner].color)

    def light(edge, row, column, side):
        """The light at one point. The average with its neighbors along the ribbon takes the noise out."""
        total, share = [0, 0, 0], 0
        for step in range(-6, 7):
            if 0 <= row + step <= ROWS:
                colors = found[edge][(row + step) * n + column + (front if side > 0 else 1 - front) * one_side]
                weight = (7 - abs(step)) / len(colors)
                share += 7 - abs(step)
                for color in colors:
                    total = [t + weight * c for t, c in zip(total, color)]
        return [t / share for t in total]

    rows = range(0, ROWS + 1, EVERY)
    places = array.array('h')
    for row in rows:
        for point in (flat[row * n], flat[row * n + COLUMNS]):
            places.extend(round(c / 2.5 * 32767) for c in point)

    colors = bytearray(round(255 * solid_at(row / ROWS)) for row in rows)
    lights = [light(0, row, column, side) for side in (1, -1) for row in rows for column in KEEP]
    lights += [light(1, row, column, side) for column in (0, COLUMNS) for row in rows for side in (1, -1)]
    colors.extend(byte(c) for color in lights for c in color)

    # As text inside a script. A file of its own, such as ribbon.bin, is something download managers take away.
    path = os.path.join(ROOT, 'src', 'components', 'home', 'ribbon-data.ts')
    with open(path, 'w', encoding='utf-8', newline='\n') as file:
        file.write("// Made by Blender from art/models/ribbon.py. Don't edit it by hand.\n")
        file.write('// The edges of the ribbon, how solid it is, and the light on it, packed as in build() in ribbon.ts.\n')
        file.write("export const data =\n  '" + base64.b64encode(places.tobytes() + bytes(colors)).decode() + "';\n")
    print('ribbon-data.ts:', os.path.getsize(path), 'bytes,', len(rows), 'rows')


def solid_at(t):
    """The same curve as in the glass, for one place."""
    for (from_, a), (to, b) in zip(SOLID, SOLID[1:]):
        if t <= to:
            return a + (b - a) * ease((t - from_) / (to - from_))
    return 0


def byte(light):
    share = min(1, light / BRIGHTEST)
    return round(255 * (share * 12.92 if share <= .0031308 else 1.055 * share ** (1 / 2.4) - .055))


what = sys.argv[sys.argv.index('--') + 1]
scene = studio()
ribbon = shape()
for material in glass():
    ribbon.data.materials.append(material)

if what == 'live':
    live(scene, ribbon)
elif what == 'picture':
    picture(scene)
elif what == 'model':
    # Blender's file browser remembers a folder of this computer, and this file is public.
    # The long value first: it writes over every letter of the old one.
    for screen in bpy.data.screens:
        for space in (space for area in screen.areas for space in area.spaces if space.type == 'FILE_BROWSER'):
            if space.params:
                space.params.directory = b'/' + b'-' * 900
                space.params.directory = b'//'
    bpy.context.preferences.filepaths.save_version = 0  # no second copy next to it
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'ribbon.blend'))
