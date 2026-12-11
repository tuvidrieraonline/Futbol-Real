import * as THREE from 'three';

// Original procedural skinned human. Anatomical reference mesh, not final photoreal art.
const SKIN={clara:0xc99f83,media:0xa66f52,'trigueña':0x784934,oscura:0x452c22};
const HAIR={negro:0x1d1918,'castaño':0x463029,rubio:0x9c7940,pelirrojo:0x743a29};
const EYES={marrones:0x513529,verdes:0x63855b,azules:0x6487ac,grises:0x777b80};
const SHIRTS={'Peñarol':0xd4ad27,Nacional:0xe9e9df,'River Plate':0xe3e3dd,'Boca Juniors':0x263c76,Racing:0x77abd1,Independiente:0xa93132,'San Lorenzo':0x46477c,Danubio:0xdddddd,'Defensor Sporting':0x63396e};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
import { deriveBodyProfile } from '../physical-development.js';
export { deriveBodyProfile } from '../physical-development.js';
const BONE_NAMES=['hips','spine','chest','neck','head','leftThigh','leftShin','leftFoot','rightThigh','rightShin','rightFoot','leftArm','leftForearm','leftHand','rightArm','rightForearm','rightHand'];
export const HUMAN_BONES=Object.freeze(BONE_NAMES);
function skeleton(){
  const bones=Object.fromEntries(BONE_NAMES.map(name=>[name,new THREE.Bone()]));
  for(const name of BONE_NAMES)bones[name].name=name;
  const link=(parent,child,x,y,z=0)=>{parent.add(child);child.position.set(x,y,z)};
  bones.hips.position.y=.91;link(bones.hips,bones.spine,0,.19);link(bones.spine,bones.chest,0,.27);link(bones.chest,bones.neck,0,.20);link(bones.neck,bones.head,0,.16);
  for(const sign of [-1,1]){const side=sign<0?'left':'right';link(bones.hips,bones[side+'Thigh'],sign*.14,-.03);link(bones[side+'Thigh'],bones[side+'Shin'],0,-.41);link(bones[side+'Shin'],bones[side+'Foot'],0,-.37,.04);link(bones.chest,bones[side+'Arm'],sign*.30,.11);link(bones[side+'Arm'],bones[side+'Forearm'],sign*.025,-.30);link(bones[side+'Forearm'],bones[side+'Hand'],0,-.27)}
  const root=new THREE.Group();root.add(bones.hips);root.updateMatrixWorld(true);return {root,bones,skeleton:new THREE.Skeleton(BONE_NAMES.map(name=>bones[name]))};
}
// Ring profiles in bind-pose coordinates with two-bone blending at joints.
function loft(rings,boneA,boneB,weightAt,segments=12){
  const positions=[],normals=[],uv=[],skinIndex=[],skinWeight=[],indices=[];
  for(let j=0;j<rings.length;j++){
    const [x,y,z,rx,rz]=rings[j],weight=clamp(weightAt(j,rings.length),0,1);
    for(let k=0;k<=segments;k++){const t=2*Math.PI*k/segments,c=Math.cos(t),s=Math.sin(t);positions.push(x+c*rx,y,z+s*rz);uv.push(k/segments,j/(rings.length-1));skinIndex.push(boneA,boneB,0,0);skinWeight.push(1-weight,weight,0,0)}
  }
  for(let j=0;j<rings.length-1;j++)for(let k=0;k<segments;k++){const a=j*(segments+1)+k,b=a+segments+1;indices.push(a,b,a+1,b,b+1,a+1)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(skinIndex,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(skinWeight,4));geo.setIndex(indices);geo.computeVertexNormals();return geo;
}
function mesh(geo,material,rig,scene){const skinned=new THREE.SkinnedMesh(geo,material);skinned.bind(rig.skeleton);skinned.castShadow=true;skinned.receiveShadow=true;skinned.frustumCulled=false;scene.add(skinned);return skinned}
function cylinderRings(x,z,top,bottom,radiusTop,radiusBottom){return Array.from({length:9},(_,i)=>{const p=i/8,y=top+(bottom-top)*p,r=radiusTop+(radiusBottom-radiusTop)*p;return [x,y,z,r,r*.88]})}
function key(track,times,values){return new THREE.NumberKeyframeTrack(track,times,values)}
function clip(name,duration,tracks){return new THREE.AnimationClip(name,duration,tracks)}
function cycle(name,amplitude,frequency=1){const t=[0,.25,.5,.75,1].map(v=>v/frequency),v=[0,amplitude,0,-amplitude,0];return clip(name,1/frequency,[key('leftThigh.rotation[x]',t,v),key('rightThigh.rotation[x]',t,v.map(n=>-n)),key('leftShin.rotation[x]',t,[.03,.08,.35,.12,.03]),key('rightShin.rotation[x]',t,[.35,.12,.03,.08,.35]),key('leftArm.rotation[x]',t,v.map(n=>-n*.65)),key('rightArm.rotation[x]',t,v.map(n=>n*.65)),key('spine.rotation[z]',t,[0,.03,0,-.03,0])])}
export function createHumanAnimations(){return Object.freeze({
  idle:clip('idle',2,[
    key('chest.rotation[x]',[0,1,2],[0,.018,0]),
    key('spine.rotation[z]',[0,1,2],[-.012,.012,-.012]),
    key('leftArm.rotation[x]',[0,1,2],[.045,.06,.045]),
    key('rightArm.rotation[x]',[0,1,2],[-.045,-.06,-.045])
  ]),
  walk:cycle('walk',.38),run:cycle('run',.75,1.45),
  accelerate:clip('accelerate',.35,[key('spine.rotation[x]',[0,.18,.35],[0,.12,.03])]),
  brake:clip('brake',.38,[key('spine.rotation[x]',[0,.16,.38],[0,-.14,0])]),
  turn:clip('turn',.4,[key('spine.rotation[z]',[0,.2,.4],[0,.13,0])]),
  jump:clip('jump',.65,[key('leftThigh.rotation[x]',[0,.2,.45,.65],[0,-.55,-.25,0]),key('rightThigh.rotation[x]',[0,.2,.45,.65],[0,-.55,-.25,0]),key('leftShin.rotation[x]',[0,.25,.5,.65],[0,.9,.5,0]),key('rightShin.rotation[x]',[0,.25,.5,.65],[0,.9,.5,0])]),
  sit:clip('sit',1,[key('leftThigh.rotation[x]',[0,.5,1],[0,-1.25,-1.25]),key('rightThigh.rotation[x]',[0,.5,1],[0,-1.25,-1.25]),key('leftShin.rotation[x]',[0,.5,1],[0,1.2,1.2])]),
  rest:clip('rest',1,[key('spine.rotation[x]',[0,.5,1],[0,-.6,-.6]),key('leftThigh.rotation[x]',[0,.5,1],[0,-.7,-.7]),key('rightThigh.rotation[x]',[0,.5,1],[0,-.7,-.7])]),
  talk:clip('talk',1.3,[key('rightArm.rotation[z]',[0,.3,.65,1,1.3],[0,-.2,-.55,-.2,0]),key('head.rotation[y]',[0,.4,.8,1.3],[0,.08,-.08,0])]),
  kick:clip('kick',.52,[key('rightThigh.rotation[x]',[0,.16,.34,.52],[0,-.25,.42,0]),key('rightShin.rotation[x]',[0,.16,.34,.52],[0,.35,-.12,0]),key('spine.rotation[x]',[0,.2,.4,.52],[0,.08,-.04,0])])
})}
function surfaceTextures(){
  const size=32,skin=new Uint8Array(size*size*4),cloth=new Uint8Array(size*size*4),normal=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4,n=Math.abs(Math.sin(x*12.49+y*8.31)*173.17%1);const micro=Math.round(242+13*n);skin.set([micro,micro,micro,255],i);const thread=(x%4===0||y%4===0)?235:249;cloth.set([thread,thread,thread,255],i);normal.set([Math.round(127+(n-.5)*5),Math.round(127+(n-.5)*5),254,255],i)}
  const make=(bytes,color)=>{const t=new THREE.DataTexture(bytes,size,size,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);t.colorSpace=color?THREE.SRGBColorSpace:THREE.NoColorSpace;t.needsUpdate=true;return t};return {skin:make(skin,true),cloth:make(cloth,true),normal:make(normal,false)};
}
function mat(color,roughness=.8,metalness=0,textures=null,kind='skin'){return new THREE.MeshStandardMaterial({color,roughness,metalness,map:textures?.[kind]||null,normalMap:textures?.normal||null,normalScale:new THREE.Vector2(.12,.12)})}
function faceFeature(bone,geometry,material,x,y,z){const part=new THREE.Mesh(geometry,material);part.position.set(x,y,z);bone.add(part);return part}
export function createHumanRig(identity={},club='Peñarol'){
  const rig=skeleton(),group=rig.root,textures=surfaceTextures(),skin=mat(SKIN[identity.skin]||SKIN.media,.72,0,textures),hair=mat(HAIR[identity.hair]||HAIR['castaño'],.88,0,textures),eyeMat=mat(EYES[identity.eyes]||EYES.marrones,.16),white=mat(0xe5e7df,.75),dark=mat(0x242a30,.9,0,textures,'cloth'),shirt=mat(SHIRTS[club]||0x346088,.86,0,textures,'cloth'),casual=mat(0x394a45,.86,0,textures,'cloth'),training=mat(0x52626a,.83,0,textures,'cloth'),shorts=mat(0x202632,.9,0,textures,'cloth');
  const skins=[],tops=[],bottoms=[],calves=[];
  const body=loft([[0,.86,0,.19,.115],[0,.95,0,.23,.13],[0,1.07,0,.22,.12],[0,1.18,0,.22,.13],[0,1.31,0,.27,.15],[0,1.43,0,.31,.16],[0,1.52,0,.29,.14],[0,1.57,0,.20,.11]],0,2,(i)=>clamp((i-1)/5,0,1));tops.push(mesh(body,shirt,rig,group));
  for(const sign of [-1,1]){const side=sign<0?'left':'right',upper=side+'Thigh',shin=side+'Shin',arm=side+'Arm',forearm=side+'Forearm';const boneIndex=name=>BONE_NAMES.indexOf(name);
    bottoms.push(mesh(loft(cylinderRings(sign*.14,0,.91,.48,.124,.105),boneIndex(upper),boneIndex(shin),i=>clamp((i-5)/3,0,1)),shorts,rig,group));
    const calf=mesh(loft(cylinderRings(sign*.14,0,.50,.12,.092,.061),boneIndex(shin),boneIndex(side+'Foot'),i=>clamp((i-6)/2,0,1)),skin,rig,group);skins.push(calf);calves.push(calf);
    skins.push(mesh(loft(cylinderRings(sign*.30,0,1.49,.92,.095,.059),boneIndex(arm),boneIndex(forearm),i=>clamp((i-4)/4,0,1)),skin,rig,group));
    faceFeature(rig.bones[side+'Foot'],new THREE.BoxGeometry(.13,.11,.27),dark,0,-.045,.11);
    faceFeature(rig.bones[side+'Hand'],new THREE.SphereGeometry(.065,12,8),skin,0,-.035,0);
  }
  skins.push(mesh(loft([[0,1.53,0,.076,.07],[0,1.60,0,.075,.07],[0,1.66,0,.064,.06]],3,4,i=>i/2),skin,rig,group));
  const head=rig.bones.head,headGeo=new THREE.SphereGeometry(.137,24,18);headGeo.scale(.9,1.16,.91);
  const headMesh=faceFeature(head,headGeo,skin,0,.14,0);const hairCap=faceFeature(head,new THREE.SphereGeometry(.10,18,12),hair,0,.25,-.025);
  const eyes=[];for(const sign of [-1,1]){faceFeature(head,new THREE.SphereGeometry(.022,12,8),white,sign*.055,.16,.112);eyes.push(faceFeature(head,new THREE.SphereGeometry(.011,10,8),eyeMat,sign*.055,.16,.131));faceFeature(head,new THREE.CapsuleGeometry(.015,.02,4,8),skin,sign*.135,.14,0)}
  faceFeature(head,new THREE.ConeGeometry(.027,.052,12),skin,0,.115,.137).rotation.x=Math.PI/2;
  const mouth=faceFeature(head,new THREE.SphereGeometry(.025,12,8),dark,0,.058,.122);mouth.scale.set(1.6,.15,.2);
  const mixer=new THREE.AnimationMixer(group),clips=createHumanAnimations(),actions=Object.fromEntries(Object.entries(clips).map(([name,anim])=>[name,mixer.clipAction(anim)]));
  for(const name of ['sit','rest']){actions[name].clampWhenFinished=true;actions[name].setLoop(THREE.LoopOnce,1)}
  for(const name of ['jump','kick','accelerate','brake','turn'])actions[name].setLoop(THREE.LoopOnce,1);
  actions.idle.play();let current='idle',lastTime=null,lastSpeed=0,lastYaw=0,lastAppearance='';
  const setAppearance=(profile,team,age=12,fitness=40)=>{const physique=deriveBodyProfile(profile,age,fitness);const build=profile?.build==='robusta'?1.12:profile?.build==='delgada'?.90:1;group.scale.set(physique.widthScale*build,physique.heightScale,physique.widthScale*build);hairCap.scale.y=profile?.style==='largo'?1.65:profile?.style==='rapado'?.25:profile?.style==='medio'?1.25:1;headMesh.scale.x=profile?.face==='angular'?.88:profile?.face==='redondo'?1.1:1;skin.color.setHex(SKIN[profile?.skin]||SKIN.media);hair.color.setHex(HAIR[profile?.hair]||HAIR['castaño']);eyeMat.color.setHex(EYES[profile?.eyes]||EYES.marrones);shirt.color.setHex(SHIRTS[team]||0x346088);const dress=profile?.clothing||'club';for(const mesh of tops)mesh.material=dress==='casual'?casual:dress==='entrenamiento'?training:shirt;for(const mesh of bottoms)mesh.material=dress==='casual'?dark:shorts;for(const mesh of calves)mesh.material=dress==='casual'?dark:skin;lastAppearance=[age,fitness,team,profile?.skin,profile?.hair,profile?.eyes,profile?.height,profile?.weight,profile?.build,profile?.style,profile?.face,dress].join('|');return physique};
  setAppearance(identity,club);
  function update({now=0,x=0,y=0,z=0,yaw=0,speed=0,identity:profile=identity,team=club,age=12,fitness=40,activity='',kick=false,groundHeight=0,paused=false}={}){
    const delta=lastTime===null?0:clamp((now-lastTime)/1000,0,.08);lastTime=now;const v=Math.max(0,Number(speed)||0),turn=Math.atan2(Math.sin(yaw-lastYaw),Math.cos(yaw-lastYaw));
    let target=activity&&actions[activity]?activity:kick?'kick':v>3.8?'run':v>.3?'walk':'idle';
    if(!activity&&!kick&&v>lastSpeed+2)target='accelerate';else if(!activity&&!kick&&lastSpeed-v>2)target='brake';else if(!activity&&!kick&&Math.abs(turn)>.35&&v>.3)target='turn';
    if(target!==current){const old=actions[current],next=actions[target];next.reset().play();old.crossFadeTo(next,.18,true);current=target}
    if(!paused)mixer.update(delta);
    if(lastAppearance!==[age,fitness,team,profile?.skin,profile?.hair,profile?.eyes,profile?.height,profile?.weight,profile?.build,profile?.style,profile?.face,profile?.clothing||'club'].join('|'))setAppearance(profile,team,age,fitness);
    const terrain=typeof groundHeight==='function'?groundHeight:()=>Number(groundHeight)||0;group.position.set(x,terrain(x,z)+y,z);group.rotation.y=yaw;
    // Small foot correction around the ankle. The terrain sampler may later query real ground geometry.
    group.updateMatrixWorld(true);for(const side of ['left','right']){const foot=rig.bones[side+'Foot'];foot.position.y=-.37;group.updateMatrixWorld(true);const world=foot.getWorldPosition(new THREE.Vector3()),surface=terrain(world.x,world.z);if(v<.3||Math.abs(world.y-surface)<.12)foot.position.y+=clamp(surface-world.y,-.09,.09)}
    if(target==='jump'&&activity==='jump'){group.position.y+=.35*Math.sin(Math.PI*clamp(actions.jump.time/.65,0,1))}
    const blink=Math.sin(now*.0031)> .995;for(const eye of eyes)eye.scale.y=blink?.14:1;
    mouth.scale.y=activity==='talk'?.45+.25*Math.abs(Math.sin(now*.018)):.15;mouth.position.y=activity==='talk'?.052:.058;
    lastSpeed=v;lastYaw=yaw;return current;
  }
  return {group,bones:rig.bones,skeleton:rig.skeleton,mixer,actions,update,setAppearance,get state(){return current},dispose(){for(const part of [...skins,...tops,...bottoms])part.geometry.dispose();for(const material of [skin,hair,eyeMat,white,dark,shirt,casual,training,shorts])material.dispose();for(const texture of Object.values(textures))texture.dispose()}};
}
