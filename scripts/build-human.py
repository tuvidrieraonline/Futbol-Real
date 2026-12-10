"""Convert the pinned CC0 MakeHuman HM08 mesh, targets and game rig to GLB.

Run: blender -b -t 2 --python scripts/build-human.py
No MPFB source code is executed or bundled. Each target is kept as a glTF morph.
"""
import bpy
import bmesh
import gzip
import json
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
for path in sorted((SOURCE / 'targets').rglob('*.target.gz')):
    shape = body.shape_key_add(name=path.stem.replace('.target', ''))
    edited = 0
    with gzip.open(path, 'rt') as stream:
        for row in stream:
            if not row or row[0] == '#':
                continue
            index, dx, dy, dz = row.split()[:4]
            index = int(index)
            if index >= 13380:
                continue
            shape.data[index].co += Vector((float(dx)*.1, -float(dz)*.1, float(dy)*.1))
            edited += 1
    assert edited > 0, path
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

def material(name, color, roughness):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Roughness'].default_value = roughness
    return mat

skin = material('Skin', (.53, .31, .23), .68)
shirt = material('Shirt', (.67, .48, .06), .82)
shorts = material('Shorts', (.025, .037, .05), .88)
boots = material('Boots', (.055, .06, .065), .72)
for mat in (skin, shirt, shorts, boots):
    body.data.materials.append(mat)
for polygon in body.data.polygons:
    center = polygon.center
    # Polygon centers are recalculated after shape keys and mesh transforms.
    z = sum(body.data.vertices[i].co.z for i in polygon.vertices)/len(polygon.vertices)
    x = abs(sum(body.data.vertices[i].co.x for i in polygon.vertices)/len(polygon.vertices))
    polygon.material_index = 3 if z < -.67 else 2 if -.35 < z < .05 and x < .42 else 1 if .08 < z < .57 and x < .41 else 0

# A conforming scalp from the anatomical topology. This is a development
# placeholder for licensed strand cards, but is an actual skinned 3D mesh.
hair = body.copy()
hair.data = body.data.copy()
hair.name = 'HairCap'
bpy.context.collection.objects.link(hair)
hair.data.materials.clear()
hair.data.materials.append(material('Hair', (.11, .075, .052), .72))
scalp = bmesh.new()
scalp.from_mesh(hair.data)
bmesh.ops.delete(scalp, geom=[face for face in scalp.faces
    if sum(vertex.co.z for vertex in face.verts) / len(face.verts) < .76], context='FACES')
scalp.to_mesh(hair.data)
scalp.free()
hair.data.update()
hair.modifiers.new('Hair volume', 'SOLIDIFY').thickness = .005

for eye_name in ('helper-l-eye', 'helper-r-eye'):
    eye = bpy.data.objects[eye_name]
    eye.name = eye_name.replace('helper-', 'Eye ')
    eye.data.materials.append(material('Sclera '+eye_name, (.82, .82, .77), .22))
    eye.vertex_groups.new(name='head').add(list(range(len(eye.data.vertices))), 1, 'REPLACE')
    eye.parent = rig
    eye.modifiers.new('Follow head', 'ARMATURE').object = rig

bpy.ops.object.select_all(action='DESELECT')
for obj in (rig, body, hair, bpy.data.objects['Eye l-eye'], bpy.data.objects['Eye r-eye']):
    obj.select_set(True)
OUT.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format='GLB', use_selection=True,
    export_morph=True, export_skins=True, export_normals=True, export_texcoords=True,
    export_materials='EXPORT', export_animations=False, export_morph_normal=False,
    export_try_sparse_sk=True, export_try_omit_sparse_sk=True)
print('STAGE061_EXPORT', OUT, 'bones', len(rig_data), 'morphs', target_count+2, 'vertices', len(body.data.vertices), 'bytes', OUT.stat().st_size)
