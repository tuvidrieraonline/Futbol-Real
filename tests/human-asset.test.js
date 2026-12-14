import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { HUMAN_MORPHS } from '../src/player-creator.js';

const path = new URL('../assets/models/makehuman-hm08.glb', import.meta.url);

test('packaged human has a skin, UVs and real morph position streams for every editor control', () => {
  const binary = readFileSync(path);
  assert.equal(binary.toString('ascii', 0, 4), 'glTF');
  const jsonLength = binary.readUInt32LE(12);
  const gltf = JSON.parse(binary.subarray(20, 20 + jsonLength).toString('utf8'));
  const body = gltf.meshes.find(mesh => mesh.name === 'body');
  assert.ok(body);
  assert.ok(gltf.skins.some(skin => skin.joints.length >= 40));
  assert.ok(body.primitives.length >= 1);
  for (const primitive of body.primitives) {
    assert.ok(primitive.attributes.TEXCOORD_0 !== undefined);
    assert.ok(primitive.attributes.JOINTS_0 !== undefined);
    assert.ok(primitive.attributes.WEIGHTS_0 !== undefined);
    assert.equal(primitive.targets.length, body.extras.targetNames.length);
  }
  for (const name of Object.values(HUMAN_MORPHS).flat()) {
    const index = body.extras.targetNames.indexOf(name);
    assert.ok(index >= 0, `Missing morph ${name}`);
    assert.ok(body.primitives.some(primitive => {
      const accessor = gltf.accessors[primitive.targets[index].POSITION];
      return accessor.count > 0 && (accessor.sparse?.count ?? 1) > 0;
    }), `Morph ${name} has no position stream`);
  }
  assert.ok(body.extras.targetNames.includes('Age12'));
  assert.ok(body.extras.targetNames.includes('Age70'));
  for(const phase of ['child','young','old'])assert.ok(body.extras.targetNames.includes('caucasian-male-'+phase));
  for (const name of ['Jersey3D','Shorts3D','Boots3D']) {
    const node=gltf.nodes.find(node=>node.name?.startsWith(name));
    assert.ok(node?.skin!==undefined && node.mesh!==undefined, `${name} must be a separate skinned mesh`);
    const garment=gltf.meshes[node.mesh];
    assert.ok(garment.primitives.some(p=>p.attributes.TEXCOORD_0!==undefined && p.attributes.WEIGHTS_0!==undefined));
    assert.ok(garment.extras?.targetNames?.includes('Age12'), `${name} must follow the age morph`);
  }
  for (const name of ['Skin','Shirt','Shorts','Hair']) {
    const material=gltf.materials.find(m=>m.name===name);
    assert.ok(material?.pbrMetallicRoughness?.baseColorTexture, `${name} needs an embedded texture`);
  }
  assert.ok(gltf.nodes.some(node=>node.name?.startsWith('Iris ')), 'Eyes need separate iris geometry');
  for(const label of ['Eye l-eye','Eye r-eye','Iris l-eye','Iris r-eye']){
    const node=gltf.nodes.find(item=>item.name?.startsWith(label));
    assert.ok(node?.skin!==undefined && node.mesh!==undefined, label+' must follow the head rig');
    const targets=gltf.meshes[node.mesh].extras?.targetNames||[];
    for(const age of ['child','young','old'])assert.ok(targets.includes('caucasian-male-'+age), label+' must follow '+age);
    assert.ok(targets.includes('Age70'), label+' must follow the senior head correction');
  }
  const scalp = gltf.nodes.find(node => node.name === 'HairCap');
  assert.ok(scalp && scalp.skin !== undefined && scalp.mesh !== undefined);
});
