import * as THREE from 'three';
import { createHumanRig } from './human-rig.js';
// Creator view uses the same skinned rig and material choices as the world.
export function createHumanPreview(canvas,{maxPixelRatio=1}={}){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(39,1,.1,20);
  scene.add(new THREE.HemisphereLight(0xdde6f4,0x5c5650,2));const key=new THREE.DirectionalLight(0xffecd8,2);key.position.set(-3,4,4);scene.add(key);
  const fill=new THREE.DirectionalLight(0xb4cbf7,.8);fill.position.set(2,2,-3);scene.add(fill);
  let character=null,signature='',ratio=maxPixelRatio,last=0;
  function drawFrame(now,{state,yaw=0}={}){
    const profile=state?.identity||{},next=[profile.skin,profile.hair,profile.eyes,profile.height,profile.weight,profile.clothing,profile.build,profile.style,state?.club].join('|');
    if(!character){character=createHumanRig(profile,state?.club||'Peñarol');scene.add(character.group)}
    if(signature!==next){character.setAppearance(profile,state?.club||'Peñarol',12,40);signature=next}
    character.update({now,x:0,z:0,yaw,identity:profile,team:state?.club||'Peñarol',age:12,fitness:40});
    const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight),dpr=Math.min(2,(globalThis.devicePixelRatio||1)*ratio);
    renderer.setPixelRatio(dpr);renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();camera.position.set(0,1.02,3.8);camera.lookAt(0,.95,0);renderer.render(scene,camera);last=now;
  }
  return {drawFrame,buildings:[],characterDiagnostics(){return {backend:'WebGL2 creator',playerBones:character?.skeleton.bones.length||0,playerPose:character?.state||null}},setPixelRatio(value){ratio=value},setRenderDistance(){},dispose(){character?.dispose();renderer.dispose()}};
}
