import * as THREE from 'three';
import { createHumanRig } from './human-rig.js';
import { createImportedHumanRig, humanAssetGeneration } from './human-model.js';
import { deriveBodyProfile } from '../physical-development.js';
// Creator view uses the same skinned rig and material choices as the world.
export function createHumanPreview(canvas,{maxPixelRatio=1}={}){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(39,1,.1,20);
  scene.add(new THREE.HemisphereLight(0xffffff,0x666765,1.8));const key=new THREE.DirectionalLight(0xffffff,2);key.position.set(-3,4,4);scene.add(key);
  const fill=new THREE.DirectionalLight(0xffffff,.8);fill.position.set(2,2,-3);scene.add(fill);
  let character=null,signature='',ratio=maxPixelRatio,last=0,assetGeneration=-1,zoom=3.35,light=0;
  function drawFrame(now,{state,yaw=0}={}){
    const profile=state?.identity||{},age=Number(state?.previewAge)||12,next=JSON.stringify([profile,state?.club,age]);
    if(character&&assetGeneration!==humanAssetGeneration()){scene.remove(character.group);character.dispose();character=null}
    if(!character){character=humanAssetGeneration()?createImportedHumanRig(profile,state?.club||'Peñarol'):createHumanRig(profile,state?.club||'Peñarol');scene.add(character.group);assetGeneration=humanAssetGeneration();signature=''}
    if(signature!==next){character.setAppearance(profile,state?.club||'Peñarol',age,40);signature=next}
    character.update({now,x:0,z:0,yaw,identity:profile,team:state?.club||'Peñarol',age,fitness:40});
    const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight),dpr=Math.min(2,(globalThis.devicePixelRatio||1)*ratio);
    renderer.setPixelRatio(dpr);renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
    const stature=deriveBodyProfile(profile,age).height/100;
    const portrait=Math.max(0,Math.min(1,(2.7-zoom)/1.2));
    const focus=stature*(.52+.35*portrait);
    camera.position.set(0,focus+.07,zoom);camera.lookAt(0,focus,0);renderer.render(scene,camera);last=now;
  }
  return {drawFrame,buildings:[],zoom(delta){zoom=Math.max(.8,Math.min(6,zoom+delta))},cycleLight(){light=(light+1)%3;key.intensity=[2,.9,2.8][light];fill.intensity=[.8,1.8,.3][light];return light},pick(clientX,clientY){
    if(!character?.mesh)return null;const bounds=canvas.getBoundingClientRect(),pointer=new THREE.Vector2((clientX-bounds.left)/bounds.width*2-1,-((clientY-bounds.top)/bounds.height*2-1));
    const ray=new THREE.Raycaster();ray.setFromCamera(pointer,camera);const hit=ray.intersectObject(character.mesh)[0];if(!hit||hit.point.y<1.14)return null;
    const height=hit.point.y;return height>1.54?'forehead-scale-vert-incr':height>1.45?'l-eye-scale-incr':height>1.34?'nose-volume-incr':height>1.26?'mouth-scale-horiz-incr':'chin-width-incr';
  },characterDiagnostics(){
    const mesh=character?.mesh,jersey=character?.group.getObjectByName('Jersey3D');
    const weights=part=>part?.morphTargetDictionary?Object.fromEntries(Object.entries(part.morphTargetDictionary)
      .map(([name,index])=>[name,part.morphTargetInfluences[index]])):null;
    return {backend:'WebGL2 creator',playerBones:character?.skeleton.bones.length||0,playerPose:character?.state||null,
      asset:assetGeneration?'MakeHuman HM08':'procedural',morphs:mesh?.morphTargetDictionary?Object.keys(mesh.morphTargetDictionary).length:0,
      morphWeights:weights(mesh),jerseyWeights:weights(jersey)};
  },setPixelRatio(value){ratio=value},setRenderDistance(){},dispose(){character?.dispose();renderer.dispose()}};
}
