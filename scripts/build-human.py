"""Convert the pinned CC0 MakeHuman HM08 mesh, targets and game rig to GLB.

Run: blender -b -t 2 --python scripts/build-human.py
No MPFB source code is executed or bundled. Each target is kept as a glTF morph.
"""
import bpy
import bmesh
import gzip
import json
import math
from math import pi
from pathlib import Path
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'assets/source/makehuman'
OUT = ROOT / 'assets/models/makehuman-hm08.glb'
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj, do_unlink=True)
bpy.ops.wm.obj_import(filepath=str(SOURCE / 'base.obj'), use_split_groups=True)
keep = {'body', 'helper-l-eye', 'helper-r-eye'}
for obj in list(bpy.data.objects):
    if obj.name not in keep:
        bpy.data.objects.remove(obj, do_unlink=True)
body = bpy.data.objects['body']
assert len(body.data.vertices) == 13380 and len(body.data.uv_layers) > 0

# HM08 OBJ is in decimetres, Y-up; MPFB's game rig is in metres, Z-up.
transform = Matrix.Rotation(pi / 2, 4, 'X') @ Matrix.Scale(.1, 4)
for obj in [body, bpy.data.objects['helper-l-eye'], bpy.data.objects['helper-r-eye']]:
    # OBJ importer has already set a Y-up to Z-up object transform. Apply
    # exactly one conversion to data, with an identity object matrix.
    obj.matrix_world.identity()
    obj.data.transform(transform)
    obj.data.update()

body.shape_key_add(name='Basis')
target_count = 0
macro_targets = {}
for path in sorted((SOURCE / 'targets').rglob('*.target.gz')):
    shape = body.shape_key_add(name=path.stem.replace('.target', ''))
    edited = 0
    macro = {} if path.parent.name == 'macro' else None
    with gzip.open(path, 'rt') as stream:
        for row in stream:
            if not row or row[0] == '#':
                continue
            index, dx, dy, dz = row.split()[:4]
            index = int(index)
            if macro is not None:
                macro[index] = Vector((float(dx)*.1, -float(dz)*.1, float(dy)*.1))
            if index >= 13380:
                continue
            shape.data[index].co += Vector((float(dx)*.1, -float(dz)*.1, float(dy)*.1))
            edited += 1
    assert edited > 0, path
    if macro is not None:
        macro_targets[shape.name] = macro
    target_count += 1

# Distinct youth and senior proportions, in addition to derived stature.
# These are original supplementary morphs, not claimed as MakeHuman targets.
basis = body.data.shape_keys.key_blocks['Basis']
for name in ('Age12', 'Age70'):
    key = body.shape_key_add(name=name)
    for i, vertex in enumerate(basis.data):
        x, y, z = vertex.co
        if name == 'Age12':
            # A larger head relative to torso, narrower shoulders, shorter limbs.
            h = max(0, min(1, (z - .43) / .13))
            key.data[i].co = (x * (.85 + .27*h), y * (.92 + .20*h), z*.86 + (z-.52)*.075*h)
        else:
            h = max(0, min(1, (z - .15) / .4))
            key.data[i].co = (x*.98, y + .045*h, z*(1-.045*h))

# The neutral adult base has chest volume inappropriate for this 12-year-old.
# Smooth that region on the youth shape, with a falloff at seams.
young = body.data.shape_keys.key_blocks['Age12']
for i, point in enumerate(young.data):
    x, y, z = point.co
    if .27 < z < .53 and abs(x) < .30 and y < -.08:
        fade = min(1, (z-.27)/.055, (.53-z)/.055, (.30-abs(x))/.06)
        point.co.y = y + (max(y, -.105)-y) * max(0, fade)

# Correct the *combined* twelve-year-old surface. The childhood and young
# macro targets are additive glTF deltas, so flattening Age12 alone leaves
# the two inherited adult chest lobes visible through the jersey.
child = body.data.shape_keys.key_blocks['caucasian-male-child']
young_macro = body.data.shape_keys.key_blocks['caucasian-male-young']
for i, point in enumerate(young.data):
    x, y, z = basis.data[i].co
    if .27 < z < .53 and abs(x) < .27 and y < -.055:
        fade = max(0, min(1, (z-.27)/.045, (.53-z)/.045, (.27-abs(x))/.045))
        combined = y + .7*(child.data[i].co.y-y) + .3*(young_macro.data[i].co.y-y) + .7*(point.co.y-y)
        target = -.115 + .023*(abs(x)/.27)**2
        point.co.y += max(0, target-combined) * fade / .7

rig_data = json.loads((SOURCE / 'rig.game_engine.json').read_text())
armature = bpy.data.armatures.new('MakeHuman game rig')
rig = bpy.data.objects.new('Human skeleton', armature)
bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
for name, info in rig_data.items():
    bone = armature.edit_bones.new(name)
    bone.head = Vector(info['head'].get('default_position', [0, 0, 0]))
    bone.tail = Vector(info['tail'].get('default_position', [0, 0, .01]))
    if (bone.tail-bone.head).length < .002:
        bone.tail.z += .01
for name, info in rig_data.items():
    if info.get('parent') in armature.edit_bones:
        armature.edit_bones[name].parent = armature.edit_bones[info['parent']]
bpy.ops.object.mode_set(mode='OBJECT')

weights = json.loads((SOURCE / 'weights.game_engine.json').read_text())['weights']
for name, entries in weights.items():
    group = body.vertex_groups.new(name=name)
    for index, value in entries:
        if index < 13380 and value > 0:
            group.add([index], value, 'REPLACE')
body.parent = rig
body.modifiers.new('Deform with MakeHuman rig', 'ARMATURE').object = rig

def detail_image(name, kind, size=256):
    # Original tileable microdetail, packed into the GLB.
    image = bpy.data.images.new(name, width=size, height=size, alpha=True)
    pixels = []
    for y in range(size):
        for x in range(size):
            grain = ((x * 73856093 ^ y * 19349663) & 255) / 255 - .5
            if kind == 'skin':
                value = .94 + .055 * grain + .012 * math.sin(x * .71) * math.sin(y * .67)
                pixels.extend((value, value * .985, value * .975, 1))
            elif kind == 'hair':
                strand = .72 + .1 * math.sin(x * .79 + y * .07) + .08 * grain
                pixels.extend((strand, strand * .94, strand * .88, 1))
            else:
                weave = .9 + .045 * math.sin(x * 1.8) * math.sin(y * 1.8) + .035 * grain
                pixels.extend((weave, weave, weave, 1))
    image.pixels.foreach_set(pixels)
    image.pack()
    return image

def material(name, color, roughness, texture=None):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Roughness'].default_value = roughness
    if texture:
        tex = mat.node_tree.nodes.new('ShaderNodeTexImage')
        tex.image = texture
        mat.node_tree.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    return mat

skin = material('Skin', (.65, .44, .32), .68, detail_image('Skin microdetail', 'skin'))
shirt = material('Shirt', (.67, .48, .06), .82, detail_image('Jersey weave', 'fabric'))
shorts = material('Shorts', (.025, .037, .05), .88, detail_image('Shorts weave', 'fabric'))
boots = material('Boots', (.055, .06, .065), .72)
body.data.materials.append(skin)

def garment(name, mat, include, offset, keep_morphs):
    # Separate skinned meshes preserve UVs, shape keys and bone weights.
    cloth = body.copy()
    cloth.data = body.data.copy()
    cloth.name = name
    bpy.context.collection.objects.link(cloth)
    cloth.data.materials.clear()
    cloth.data.materials.append(mat)
    selected = bmesh.new()
    selected.from_mesh(cloth.data)
    bmesh.ops.delete(selected, geom=[face for face in selected.faces
        if not include(tuple(sum(v.co[i] for v in face.verts) / len(face.verts)
                             for i in range(3)))], context='FACES')
    selected.to_mesh(cloth.data)
    selected.free()
    cloth.data.update()
    if not cloth.data.polygons:
        raise RuntimeError('Empty garment: ' + name)
    for key in list(cloth.data.shape_keys.key_blocks)[1:]:
        if key.name not in keep_morphs:
            cloth.shape_key_remove(key)
    reference_positions = [point.co.copy() for point in cloth.data.shape_keys.key_blocks['Basis'].data]
    torso_indices = [i for i, point in enumerate(body.data.shape_keys.key_blocks['Basis'].data)
                     if .24 < point.co.z < .49 and abs(point.co.x) < .23 and point.co.y < -.03]
    assert torso_indices
    for key in cloth.data.shape_keys.key_blocks:
        if name == 'Jersey3D':
            source = body.data.shape_keys.key_blocks[key.name]
            depths = sorted(source.data[i].co.y for i in torso_indices)
            front_depth = depths[int(len(depths) * .04)] - .014
        for i, vertex in enumerate(cloth.data.vertices):
            co = key.data[i].co
            co += vertex.normal * offset
            if name == 'Jersey3D':
                # Same torso topology at every age; the cloth depth follows
                # each anatomical target instead of using one adult offset.
                x, y, z = reference_positions[i]
                if .17 < z < .61 and abs(x) < .32 and y < -.045:
                    fade_z = min(1, (z-.17)/.045, (.61-z)/.045)
                    fade_x = min(1, (.32-abs(x))/.06)
                    weight = max(0, min(fade_z, fade_x))
                    target = front_depth + .023*(abs(x)/.32)**2
                    co.y = co.y * (1-weight) + target * weight
    return cloth

jersey = garment('Jersey3D', shirt, lambda p: .11 < p[2] < .57 and abs(p[0]) < .48 and (abs(p[0]) < .34 or p[2] > .28), .009,
    {'Age12', 'Age70', 'caucasian-male-child', 'caucasian-male-young', 'caucasian-male-old',
     'torso-scale-horiz-incr', 'l-upperarm-scale-horiz-incr', 'r-upperarm-scale-horiz-incr'})
shorts3d = garment('Shorts3D', shorts, lambda p: -.36 < p[2] < .11 and abs(p[0]) < .47, .012,
    {'Age12', 'Age70', 'caucasian-male-child', 'caucasian-male-young', 'caucasian-male-old',
     'torso-scale-horiz-incr', 'l-upperleg-fat-incr', 'r-upperleg-fat-incr'})
boots3d = garment('Boots3D', boots, lambda p: p[2] < -.68, .008,
    {'Age12', 'Age70', 'caucasian-male-child', 'caucasian-male-young', 'caucasian-male-old'})

# A conforming scalp from the anatomical topology. This is a development
# placeholder for licensed strand cards, but is an actual skinned 3D mesh.
hair = body.copy()
hair.data = body.data.copy()
hair.name = 'HairCap'
bpy.context.collection.objects.link(hair)
hair.data.materials.clear()
hair.data.materials.append(material('Hair', (.11, .075, .052), .72, detail_image('Hair strands', 'hair')))
scalp = bmesh.new()
scalp.from_mesh(hair.data)
def below_hairline(face):
    x,y,z = (sum(vertex.co[i] for vertex in face.verts)/len(face.verts)
             for i in range(3))
    front = max(0, min(1, (-y-.02)/.12))
    center = (1-min(1,abs(x)/.18))**1.4
    return z < .73 + front*(.052+.031*center) + .006*math.sin(31*x)
bmesh.ops.delete(scalp, geom=[face for face in scalp.faces if below_hairline(face)], context='FACES')
scalp.to_mesh(hair.data)
scalp.free()
hair.data.update()
for key in hair.data.shape_keys.key_blocks:
    for i, vertex in enumerate(hair.data.vertices):
        crown = max(0, min(1, (vertex.co.z-.76)/.22))
        wave = math.sin(49*vertex.co.x+13*vertex.co.y)*math.sin(29*vertex.co.y-7*vertex.co.x)
        key.data[i].co += vertex.normal * (.013+.024*crown+.005*crown*wave)
hair.modifiers.new('Hair volume', 'SOLIDIFY').thickness = .006

# HM08 imports with flat face normals. Keep the anatomical topology and
# interpolate normals across its polygons, including all separate garments.
for obj in (body, jersey, shorts3d, boots3d, hair):
    for polygon in obj.data.polygons:
        polygon.use_smooth = True

for eye_name in ('helper-l-eye', 'helper-r-eye'):
    eye = bpy.data.objects[eye_name]
    eye.name = eye_name.replace('helper-', 'Eye ')
    start = 14598 if 'l-eye' in eye_name else 14670
    assert len(eye.data.vertices) == 72
    eye.shape_key_add(name='Basis')
    for name, offsets in macro_targets.items():
        key = eye.shape_key_add(name=name)
        for i in range(72):
            key.data[i].co += offsets.get(start+i, Vector((0, 0, 0)))
    senior = eye.shape_key_add(name='Age70')
    for i, vertex in enumerate(eye.data.shape_keys.key_blocks['Basis'].data):
        x, y, z = vertex.co
        h = max(0, min(1, (z - .15) / .4))
        senior.data[i].co = (x*.98, y + .045*h, z*(1-.045*h))
    eye.data.materials.append(material('Sclera '+eye_name, (.82, .82, .77), .22))
    eye.vertex_groups.new(name='head').add(list(range(len(eye.data.vertices))), 1, 'REPLACE')
    eye.parent = rig
    eye.modifiers.new('Follow head', 'ARMATURE').object = rig

# Shallow iris and pupil geometry follows each anatomical eyeball on the head bone.
irises = []
for eye_name in ('Eye l-eye', 'Eye r-eye'):
    eye = bpy.data.objects[eye_name]
    coords = [v.co for v in eye.data.vertices]
    cx = (min(v.x for v in coords) + max(v.x for v in coords)) / 2
    cz = (min(v.z for v in coords) + max(v.z for v in coords)) / 2
    front = min(v.y for v in coords)
    radius = min(max(v.x for v in coords)-min(v.x for v in coords),
                 max(v.z for v in coords)-min(v.z for v in coords)) * .23
    count = 20
    vertices = [(cx, front-.0015, cz)]
    for fraction in (.42, 1.0):
        for j in range(count):
            a = 2 * pi * j / count
            vertices.append((cx+radius*fraction*math.cos(a),
                             front-.0015+radius*.13*fraction*fraction,
                             cz+radius*fraction*math.sin(a)))
    faces = []
    for j in range(count):
        faces.append((0, 1+(j+1)%count, 1+j))
        faces.append((1+j, 1+(j+1)%count, 1+count+(j+1)%count, 1+count+j))
    mesh_data = bpy.data.meshes.new('Iris geometry')
    mesh_data.from_pydata(vertices, [], faces)
    mesh_data.update()
    iris = bpy.data.objects.new('Iris '+eye_name.split(' ')[1], mesh_data)
    bpy.context.collection.objects.link(iris)
    start = 14598 if 'l-eye' in eye_name else 14670
    iris.shape_key_add(name='Basis')
    for name, offsets in macro_targets.items():
        key = iris.shape_key_add(name=name)
        shift = sum((offsets.get(start+i, Vector((0, 0, 0))) for i in range(72)), Vector((0, 0, 0))) / 72
        for point in key.data:
            point.co += shift
    senior = iris.shape_key_add(name='Age70')
    for i, vertex in enumerate(iris.data.shape_keys.key_blocks['Basis'].data):
        x, y, z = vertex.co
        h = max(0, min(1, (z - .15) / .4))
        senior.data[i].co = (x*.98, y + .045*h, z*(1-.045*h))
    iris.data.materials.append(material('Pupil', (.012, .01, .009), .12))
    iris.data.materials.append(material('Iris', (.19, .11, .055), .22))
    for polygon in iris.data.polygons:
        polygon.material_index = 0 if polygon.index < count*2 and polygon.index % 2 == 0 else 1
    iris.vertex_groups.new(name='head').add(list(range(len(vertices))), 1, 'REPLACE')
    iris.parent = rig
    iris.modifiers.new('Follow head', 'ARMATURE').object = rig
    irises.append(iris)

bpy.ops.object.select_all(action='DESELECT')
for obj in (rig, body, hair, jersey, shorts3d, boots3d, bpy.data.objects['Eye l-eye'], bpy.data.objects['Eye r-eye'], *irises):
    obj.select_set(True)
OUT.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format='GLB', use_selection=True,
    export_morph=True, export_skins=True, export_normals=True, export_texcoords=True,
    export_materials='EXPORT', export_animations=False, export_morph_normal=False,
    export_try_sparse_sk=True, export_try_omit_sparse_sk=True)
print('STAGE061_EXPORT', OUT, 'bones', len(rig_data), 'morphs', target_count+2, 'vertices', len(body.data.vertices), 'bytes', OUT.stat().st_size)
