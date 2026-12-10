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
  assert.equal(body.primitives.length, 4);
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
  const scalp = gltf.nodes.find(node => node.name === 'HairCap');
  assert.ok(scalp && scalp.skin !== undefined && scalp.mesh !== undefined);
});
