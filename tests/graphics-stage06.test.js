import test from 'node:test';
import assert from 'node:assert/strict';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GRAPHICS_CAPABILITIES, graphicsProfile, selectLod, validateAssetManifest } from '../src/graphics/pbr-scene.js';

test('quality profiles adjust actual light/shadow/environment budgets without touching simulation',()=>{
  const low=graphicsProfile('low'),ultra=graphicsProfile('ultra');
  assert.equal(low.shadows,false);assert.equal(low.shadowSize,0);
  assert.equal(ultra.shadows,true);assert.ok(ultra.shadowSize>graphicsProfile('high').shadowSize);
  assert.ok(ultra.environment>low.environment);
  assert.equal(selectLod(50,'low'),'distant');assert.equal(selectLod(50,'ultra'),'near');
  assert.equal(GRAPHICS_CAPABILITIES.compressedTextures.includes('not enabled'),true);
});

test('asset manifest rejects unsafe paths and duplicates, preserves known local GLB/GLTF entries',()=>{
  const items=validateAssetManifest([{id:'goal-a',url:'assets/goal.glb',distance:90,x:2,license:'original'}]);
  assert.equal(items[0].x,2);assert.equal(items[0].license,'original');
  assert.throws(()=>validateAssetManifest([{id:'a',url:'https://other/goal.glb',distance:20}]),/Modelo/);
  assert.throws(()=>validateAssetManifest([{id:'a',url:'assets/../secret.glb',distance:20}]),/Modelo/);
  assert.throws(()=>validateAssetManifest([{id:'a',url:'assets/a.glb',distance:20},{id:'a',url:'assets/a.glb',distance:20}]),/Modelo/);
});

test('the installed glTF loader parses an embedded metallic-roughness mesh',async()=>{
  const bytes=Buffer.alloc(36);[[0,0,0],[1,0,0],[0,1,0]].flat().forEach((v,i)=>bytes.writeFloatLE(v,i*4));
  const gltf={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0},material:0}]}],materials:[{pbrMetallicRoughness:{baseColorFactor:[.5,.4,.3,1],metallicFactor:.2,roughnessFactor:.75}}],buffers:[{byteLength:36,uri:'data:application/octet-stream;base64,'+bytes.toString('base64')}],bufferViews:[{buffer:0,byteOffset:0,byteLength:36}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[0,0,0],max:[1,1,0]}]};
  globalThis.ProgressEvent??=class ProgressEvent{constructor(type,init){this.type=type;Object.assign(this,init)}};
  const data=await new GLTFLoader().parseAsync(JSON.stringify(gltf),'');
  const mesh=data.scene.children[0];assert.equal(mesh.isMesh,true);
  assert.equal(mesh.material.roughness,.75);assert.equal(mesh.material.metalness,.2);
  assert.equal(mesh.geometry.getAttribute('position').count,3);
});
