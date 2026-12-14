import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import { createHumanAnimations } from './human-rig.js';
import { deriveBodyProfile } from '../physical-development.js';
import { ageMorphWeights } from '../age-appearance.js';

// The template is an asset cache, not a second copy of game state.
let template=null,pending=null,generation=0,loadError=null;
export const humanAssetGeneration=()=>generation;
export const humanAssetStatus=()=>({ready:!!template,generation,error:loadError});
export function loadHumanModel(url=globalThis.__FR_HUMAN_GLB__||'assets/models/makehuman-hm08.glb'){
  if(template)return Promise.resolve(template);
  if(pending)return pending;
  pending=new GLTFLoader().loadAsync(url).then(gltf=>{
    const body=gltf.scene.getObjectByName('body_1')||gltf.scene.getObjectByName('body')||gltf.scene.getObjectByProperty('isSkinnedMesh',true);
    if(!body?.isSkinnedMesh||body.skeleton.bones.length<40||!body.morphTargetDictionary?.['caucasian-male-child'])throw Error('GLB humano inválido');
    template=gltf;generation++;loadError=null;return template;
  }).catch(error=>{loadError=String(error.message||error);pending=null;throw error});
  return pending;
}

const MAP={hips:'pelvis',spine:'spine_02',chest:'spine_03',neck:'neck_01',leftThigh:'thigh_l',rightThigh:'thigh_r',leftShin:'calf_l',rightShin:'calf_r',leftFoot:'foot_l',rightFoot:'foot_r',leftArm:'upperarm_l',rightArm:'upperarm_r',leftForearm:'lowerarm_l',rightForearm:'lowerarm_r',leftHand:'hand_l',rightHand:'hand_r'};
const SKIN={clara:0xc99f83,media:0xa66f52,'trigueña':0x784934,oscura:0x452c22};
const HAIR={negro:0x17130f,castaño:0x38251b,rubio:0x93734a,pelirrojo:0x773e29};
const SHIRTS={'Peñarol':0xd4ad27,Nacional:0xe9e9df,'River Plate':0xe3e3dd,'Boca Juniors':0x263c76,Racing:0x77abd1,Independiente:0xa93132};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createImportedHumanRig(identity={},club='Peñarol'){
  if(!template)throw Error('Modelo humano aún no cargado');
  const group=cloneSkeleton(template.scene),mesh=group.getObjectByName('body_1')||group.getObjectByName('body')||group.getObjectByProperty('isSkinnedMesh',true),deformMeshes=[];
  group.traverse(node=>{if(node.isMesh){node.castShadow=true;node.receiveShadow=true;node.frustumCulled=false;
    node.material=Array.isArray(node.material)?node.material.map(material=>material.clone()):node.material.clone();
    if(node.isSkinnedMesh&&node.morphTargetDictionary)deformMeshes.push(node)}});
  const bones=Object.fromEntries(mesh.skeleton.bones.map(bone=>[bone.name,bone]));
  // The MakeHuman bind pose has horizontal arms. Hold a relaxed shoulder
  // angle as the base pose so idle, walk, run and kick all inherit it.
  if(bones.upperarm_l&&bones.upperarm_r){bones.upperarm_l.rotation.z=1.03;bones.upperarm_r.rotation.z=-1.03}
  const original=createHumanAnimations(),clips=Object.fromEntries(Object.entries(original).map(([name,clip])=>[name,new THREE.AnimationClip(name,clip.duration,clip.tracks.map(track=>{
    const mapped=track.clone(),part=track.name.split('.')[0],boneName=MAP[part]||part;
    mapped.name=track.name.replace(part,boneName);
    // The source clips are offsets around a neutral pose. MakeHuman bones
    // have nonzero rest Euler angles (the thigh is almost 180 degrees on X).
    // Absolute zero tracks flipped the entire leg during a kick.
    const axis=/\.rotation\[([xyz])\]/.exec(track.name)?.[1],rest=bones[boneName]?.rotation[axis];
    if(axis&&Number.isFinite(rest))for(let i=0;i<mapped.values.length;i++)mapped.values[i]+=rest;
    return mapped}))]));
  const mixer=new THREE.AnimationMixer(group),actions=Object.fromEntries(Object.entries(clips).map(([name,clip])=>[name,mixer.clipAction(clip)]));
  for(const name of ['jump','kick','accelerate','brake','turn','sit','rest']){actions[name].setLoop(THREE.LoopOnce,1);actions[name].clampWhenFinished=true}
  actions.idle.play();let current='idle',lastTime=null,lastSpeed=0,lastYaw=0,lastAppearance='',heightScale=1,ageMorph=1;
  function setAppearance(profile=identity,team=club,age=12,fitness=40){
    const physical=deriveBodyProfile(profile,age,fitness),morphs=profile?.morphs||{};
    const aging=ageMorphWeights(age);
    ageMorph=aging['caucasian-male-child'];
    for(const part of deformMeshes)for(const [name,index] of Object.entries(part.morphTargetDictionary))
      part.morphTargetInfluences[index]=clamp((aging[name]||0)+(name.startsWith('caucasian-male-')||name==='Age12'||name==='Age70'?0:Number(morphs[name])||0),0,1);
    const modelHeight=(135.65*aging['caucasian-male-child']+174.813*aging['caucasian-male-young']+171.824*aging['caucasian-male-old'])
      *(1-.14*aging.Age12-.045*aging.Age70);
    heightScale=physical.height/modelHeight;
    const width=clamp(physical.weight/(physical.height*.30),.76,1.28);
    group.scale.set(width,heightScale,width);
    group.traverse(node=>{if(!node.isMesh)return;for(const mat of (Array.isArray(node.material)?node.material:[node.material])){
      if(mat.name==='Skin')mat.color.setHex(SKIN[profile.skin]||SKIN.media);
      if(mat.name==='Shirt')mat.color.setHex(profile.clothing==='casual'?0x394a45:profile.clothing==='entrenamiento'?0x52626a:SHIRTS[team]||0x346088);
      if(mat.name==='Shorts')mat.color.setHex(profile.clothing==='casual'?0x252b30:0x202632);
      if(mat.name==='Hair')mat.color.setHex(HAIR[profile.hair]||HAIR.castaño);
      if(mat.name==='Iris')mat.color.setHex(({marrones:0x573522,verdes:0x57745a,azules:0x567691,grises:0x777d80})[profile.eyes]||0x573522);
    }});
    const hair=group.getObjectByName('HairCap');if(hair)hair.visible=profile.style!=='rapado';
    lastAppearance=JSON.stringify([profile,team,age,fitness]);return physical;
  }
  setAppearance(identity,club);
  function update({now=0,x=0,y=0,z=0,yaw=0,speed=0,identity:profile=identity,team=club,age=12,fitness=40,activity='',kick=false,groundHeight=0,paused=false}={}){
    const delta=lastTime===null?0:clamp((now-lastTime)/1000,0,.08);lastTime=now;
    const v=Math.max(0,Number(speed)||0),turn=Math.atan2(Math.sin(yaw-lastYaw),Math.cos(yaw-lastYaw));
    let target=activity&&actions[activity]?activity:kick?'kick':v>3.8?'run':v>.3?'walk':'idle';
    if(!activity&&!kick&&v>lastSpeed+2)target='accelerate';else if(!activity&&!kick&&lastSpeed-v>2)target='brake';else if(!activity&&!kick&&Math.abs(turn)>.35&&v>.3)target='turn';
    if(target!==current){actions[target].reset().play();actions[current].crossFadeTo(actions[target],.18,true);current=target}
    if(!paused)mixer.update(delta);
    if(lastAppearance!==JSON.stringify([profile,team,age,fitness]))setAppearance(profile,team,age,fitness);
    const terrain=typeof groundHeight==='function'?groundHeight:()=>Number(groundHeight)||0;
    group.position.set(x,terrain(x,z)+y+heightScale*.82,z);group.rotation.y=yaw;
    group.updateMatrixWorld(true);
    for(const side of ['l','r']){const foot=bones['foot_'+side];if(!foot)continue;const world=foot.getWorldPosition(new THREE.Vector3()),surface=terrain(world.x,world.z);foot.rotation.x=clamp((surface-world.y)*.4,-.15,.15)}
    if(target==='jump'&&activity==='jump')group.position.y+=.28*Math.sin(Math.PI*clamp(actions.jump.time/.65,0,1));
    lastSpeed=v;lastYaw=yaw;return current;
  }
  return {group,bones,skeleton:mesh.skeleton,mixer,actions,mesh,update,setAppearance,get state(){return current},dispose(){group.traverse(node=>{if(node.isMesh){for(const material of Array.isArray(node.material)?node.material:[node.material])material.dispose()}})}};
}
