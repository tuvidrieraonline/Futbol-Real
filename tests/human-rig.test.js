import test from 'node:test';
import assert from 'node:assert/strict';
import {createHumanRig,createHumanAnimations,deriveBodyProfile,HUMAN_BONES} from '../src/graphics/human-rig.js';

test('shared human skeleton has bounded anatomy, genuine skin weights and validated physical progression',()=>{
  const teen=deriveBodyProfile({height:153,weight:46,gender:'masculino'},12,40),adult=deriveBodyProfile({height:153,weight:46,gender:'masculino'},20,60),older=deriveBodyProfile({height:153,weight:46,gender:'masculino'},70,25);
  assert.ok(teen.height<adult.height);assert.ok(older.height<adult.height);
  assert.ok(adult.weight>teen.weight);assert.ok(older.muscle<adult.muscle);
  const rig=createHumanRig({height:153,weight:46,skin:'oscura',hair:'rubio',eyes:'verdes'},'Peñarol');
  assert.equal(rig.skeleton.bones.length,HUMAN_BONES.length);
  const meshes=[];rig.group.traverse(object=>{if(object.isSkinnedMesh)meshes.push(object)});
  assert.ok(meshes.length>=6);
  const geo=meshes[0].geometry,weights=geo.getAttribute('skinWeight'),indices=geo.getAttribute('skinIndex');
  assert.ok(weights.count>30);for(let i=0;i<weights.count;i++){
    const sum=weights.getX(i)+weights.getY(i)+weights.getZ(i)+weights.getW(i);
    assert.ok(Math.abs(sum-1)<1e-6);assert.ok(indices.getX(i)<HUMAN_BONES.length);
  }
  rig.dispose();
});

test('skeletal clips blend walking/running, turning, jump, sitting, rest and conversation',()=>{
  const clips=createHumanAnimations();
  for(const name of ['idle','walk','run','accelerate','brake','turn','jump','sit','rest','talk','kick'])assert.ok(clips[name].tracks.length>0);
  const rig=createHumanRig();rig.update({now:1000,speed:0});rig.update({now:1100,speed:2});rig.update({now:1300,speed:2});
  assert.equal(rig.state,'walk');assert.notEqual(rig.bones.leftThigh.rotation.x,0);
  rig.update({now:1420,speed:5});rig.update({now:1550,speed:5});assert.equal(rig.state,'run');
  rig.update({now:1700,speed:0,activity:'sit'});assert.equal(rig.state,'sit');
  rig.update({now:1850,speed:0,activity:'talk'});assert.equal(rig.state,'talk');
  rig.update({now:2000,speed:0,activity:'rest'});assert.equal(rig.state,'rest');
  rig.update({now:2150,speed:0,activity:'jump'});assert.equal(rig.state,'jump');assert.ok(rig.group.position.y>=0);
  rig.dispose();
});

test('appearance swaps clothing and complexion on the same rig without resetting its skeleton',()=>{
  const first={height:153,weight:46,skin:'clara',hair:'castaño',eyes:'marrones',clothing:'club',style:'corto'};
  const rig=createHumanRig(first,'Peñarol'),bones=rig.skeleton,teenScale=rig.group.scale.y;
  const shirts=[];rig.group.traverse(object=>{if(object.isSkinnedMesh&&object.geometry.getAttribute('position').count>90)shirts.push(object)});
  rig.setAppearance({...first,skin:'oscura',hair:'rubio',clothing:'casual',style:'largo'},'Peñarol',22,75);
  assert.equal(rig.skeleton,bones);assert.ok(rig.group.scale.y>teenScale);
  assert.ok(shirts.some(mesh=>mesh.material.color.getHex()===0x394a45));
  rig.update({now:1000,age:22,fitness:75,identity:{...first,skin:'oscura',hair:'rubio',clothing:'casual',style:'largo'}});
  rig.dispose();
});

test('feet sample terrain and the physical profile changes the phone projection',async()=>{
  const rig=createHumanRig();rig.update({now:0,x:2,z:3,speed:0,groundHeight:(x,z)=>x*.025+z*.01});
  assert.ok(Math.abs(rig.group.position.y-.08)<1e-6);
  const left=rig.bones.leftFoot.position.y,right=rig.bones.rightFoot.position.y;
  assert.ok(Number.isFinite(left)&&Number.isFinite(right));
  rig.dispose();
  const {phoneView}=await import('../src/ui.js');
  const {createCareer}=await import('../src/core.js');
  const career=createCareer();const base={identity:{height:153,weight:46,gender:'masculino'},age:12,energy:100,hunger:0,goals:0,money:500};
  const view=phoneView('stats',{state:base,career,training:{},match:{}})[1];
  assert.match(view,/Altura estimada: 153 cm/);
  assert.match(phoneView('stats',{state:{...base,age:20},career,training:{},match:{}})[1],/171 cm/);
});

test('keyboard jump dispatch is available during play and blocked while paused',async()=>{
  const {bindKeyboard,createInputState}=await import('../src/input.js');
  const listeners={};const target={addEventListener:(name,fn)=>listeners[name]=fn};
  const keys=createInputState().keys;let jumps=0,paused=false;
  bindKeyboard(target,keys,{started:()=>true,paused:()=>paused,jump:()=>jumps++,bindings:()=>({}),phone(){},kick(){},camera(){},interact(){},tackle(){},blur(){}});
  const event={code:'KeyJ',repeat:false,target:{matches:()=>false},preventDefault(){}};
  listeners.keydown(event);assert.equal(jumps,1);
  listeners.keyup(event);paused=true;listeners.keydown(event);assert.equal(jumps,1);
});
