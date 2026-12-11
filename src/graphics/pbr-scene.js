import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createHumanRig } from './human-rig.js';
import { createImportedHumanRig, humanAssetGeneration } from './human-model.js';
import { cameraPose } from '../camera.js';
import { buildWorld } from '../world.js';
import { appearanceForActor } from '../npc-appearance.js';

// Rendering reads the simulation snapshot. This module never advances the simulation.
export const GRAPHICS_CAPABILITIES=Object.freeze({backend:'WebGL2',materials:'metallic-roughness PBR',normalMaps:true,ambientOcclusion:'material AO map',shadows:'PCF sun shadow map',reflections:'PMREM environment',antialiasing:'MSAA',models:'glTF 2.0 / GLB with meshopt',compressedTextures:'requires separately licensed transcoder; not enabled'});
export function graphicsProfile(preset){
  return ({low:{shadows:false,shadowSize:0,environment:.25,anisotropy:1},medium:{shadows:true,shadowSize:512,environment:.45,anisotropy:2},high:{shadows:true,shadowSize:1024,environment:.65,anisotropy:4},ultra:{shadows:true,shadowSize:2048,environment:.8,anisotropy:8}})[preset]||({shadows:true,shadowSize:512,environment:.45,anisotropy:2});
}
export function selectLod(distance,profile){return distance>(graphicsProfile(profile).shadowSize>=1024?65:35)?'distant':'near'}
export function validateAssetManifest(manifest){
  if(!Array.isArray(manifest)||manifest.length>100)throw new TypeError('Inventario de modelos inv�lido');
  const ids=new Set();return manifest.map(item=>{
    if(typeof item?.id!=='string'||!/^[a-z0-9-]{1,60}$/.test(item.id)||ids.has(item.id)||typeof item.url!=='string'||!/^(?:\.\/|\.\.\/|assets\/)[\w./-]+\.(?:glb|gltf)$/.test(item.url)||item.url.includes('..')||!Number.isFinite(item.distance)||item.distance<0||item.distance>220)throw new TypeError('Modelo no permitido');
    ids.add(item.id);return Object.freeze({id:item.id,url:item.url,distance:item.distance,x:Number(item.x)||0,y:Number(item.y)||0,z:Number(item.z)||0,license:item.license||'sin documentar'});
  });
}
function textureSet(){
  const size=64,color=new Uint8Array(size*size*4),normal=new Uint8Array(size*size*4),ao=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=(y*size+x)*4,t=(Math.sin(x*13.17+y*9.73)*43758.5)%1,r=Math.abs(t),grain=Math.round(225+25*r);
    color.set([grain,grain,grain,255],i);normal.set([127+Math.round((r-.5)*4),127+Math.round((r-.5)*4),254,255],i);ao.set([Math.round(225+30*r),Math.round(225+30*r),Math.round(225+30*r),255],i);
  }
  function create(data,srgb){const t=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,4);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
  return {base:create(color,true),normal:create(normal,false),ao:create(ao,false)};
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createPbrRenderer(canvas,{onFps,maxPixelRatio=1.6,assetManifest=[]}={}){
  if(typeof WebGL2RenderingContext==='undefined')throw new Error('WebGL2 no disponible');
  const manifest=validateAssetManifest(assetManifest);
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.82;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x8299af);scene.fog=new THREE.FogExp2(0x8299af,.004);
  const camera=new THREE.PerspectiveCamera(60,1,.07,230),sun=new THREE.DirectionalLight(0xfff3dc,1.5),ambient=new THREE.HemisphereLight(0xc7dcff,0x6f755b,.7);
  sun.position.set(-40,75,35);sun.castShadow=true;sun.shadow.camera.left=-80;sun.shadow.camera.right=80;sun.shadow.camera.top=80;sun.shadow.camera.bottom=-80;sun.shadow.camera.near=1;sun.shadow.camera.far=190;sun.shadow.bias=-.00015;sun.target.position.set(0,0,0);scene.add(sun,sun.target,ambient);
  const pmrem=new THREE.PMREMGenerator(renderer),environment=pmrem.fromScene(new RoomEnvironment()).texture;scene.environment=environment;pmrem.dispose();
  const texture=textureSet(),cube=new THREE.BoxGeometry(1,1,1),sphere=new THREE.SphereGeometry(.5,16,12),lowSphere=new THREE.IcosahedronGeometry(.5,1);
  for(const g of [cube,sphere,lowSphere])g.setAttribute('uv2',g.getAttribute('uv'));
  const materialCache=new Map();let quality=graphicsProfile('medium'),ratio=maxPixelRatio,distance=100,referenceVisible=true;
  function material(color,geometry){const key=color.join(',')+'|'+geometry;let mat=materialCache.get(key);if(mat)return mat;
    const c=new THREE.Color().setRGB(...color);const metallic=color[0]<.35&&Math.abs(color[0]-color[1])<.06?.18:.03;
    mat=new THREE.MeshStandardMaterial({color:c,roughness:metallic>.1?.66:.9,metalness:metallic,map:texture.base,normalMap:texture.normal,normalScale:new THREE.Vector2(.18,.18),aoMap:texture.ao,aoMapIntensity:.65,envMapIntensity:quality.environment});
    materialCache.set(key,mat);return mat;
  }
  const instances=[],pending=[],buildingMeshes=[];
  const cubes=[],balls=[];const buildings=buildWorld({add(x,y,z,sx,sy,sz,color,shape='cube',ry=0,rx=0){(shape==='sphere'?balls:cubes).push({x,y,z,sx,sy,sz,color,ry,rx})},cube:'cube',sphere:'sphere',white:[.91,.92,.87],road:[.23,.24,.24],concrete:[.49,.49,.44]});
  // Spatial batches: identical materials share one instanced draw per 20-metre cell.
  const batches=new Map();for(const item of [...cubes.map(v=>({...v,shape:'cube'})),...balls.map(v=>({...v,shape:'sphere'}))]){
    const key=item.shape+'|'+item.color.join(',')+'|'+Math.floor(item.x/20)+'|'+Math.floor(item.z/20);
    if(!batches.has(key))batches.set(key,[]);batches.get(key).push(item);
  }
  const dummy=new THREE.Object3D();for(const group of batches.values()){
    const first=group[0],mesh=new THREE.InstancedMesh(first.shape==='sphere'?sphere:cube,material(first.color,first.shape),group.length);
    for(let i=0;i<group.length;i++){const v=group[i];dummy.position.set(v.x,v.y,v.z);dummy.rotation.set(v.rx,v.ry,0);dummy.scale.set(v.sx,v.sy,v.sz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)}
    mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=group.some(v=>v.y>.4);mesh.receiveShadow=true;mesh.frustumCulled=false;
    const cx=group.reduce((sum,v)=>sum+v.x,0)/group.length,cz=group.reduce((sum,v)=>sum+v.z,0)/group.length;
    scene.add(mesh);let farMesh=null;if(first.shape==='sphere'){farMesh=new THREE.InstancedMesh(lowSphere,mesh.material,group.length);farMesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);for(let i=0;i<group.length;i++)farMesh.setMatrixAt(i,new THREE.Matrix4().fromArray(mesh.instanceMatrix.array,i*16));farMesh.instanceMatrix.needsUpdate=true;farMesh.frustumCulled=false;farMesh.castShadow=false;farMesh.receiveShadow=true;scene.add(farMesh)}instances.push({mesh,farMesh,x:cx,z:cz});
  }
  // Material/light reference is inside the existing playing field, not a separate demo.
  const reference=new THREE.Group(),samples=[{name:'piel',color:[.69,.48,.34],metalness:0,roughness:.82},{name:'c�sped',color:[.22,.36,.15],metalness:0,roughness:.94},{name:'cer�mica',color:[.48,.52,.54],metalness:.02,roughness:.25},{name:'metal',color:[.55,.57,.59],metalness:.9,roughness:.24}];
  samples.forEach((sample,i)=>{const mat=material(sample.color,'sphere').clone();mat.metalness=sample.metalness;mat.roughness=sample.roughness;const ball=new THREE.Mesh(sphere,mat);ball.position.set(-7+i*1.7,.75,0);ball.scale.set(1.15,1.15,1.15);ball.castShadow=true;ball.receiveShadow=true;ball.name='Material '+sample.name;reference.add(ball)});
  scene.add(reference);
  const dynamic=[],actors=new Map(),actorPositions=new Map();let renderPaused=false,lastCueId=0,newActorsFrame=0;
  function human(id,x,z,y,phase,moving,player,state,kickAnim,now,activity=''){
    if(id!=='player'){const p=new THREE.Vector3(x,1,z).project(camera);if(p.z< -1||p.z>1||Math.abs(p.x)>1.3||Math.abs(p.y)>1.4)return}
    let rig=actors.get(id);if(rig&&rig.assetGeneration!==humanAssetGeneration()){scene.remove(rig.group);rig.dispose();actors.delete(id);rig=null}
    const avatar=id==='player',team=player?state.club:'Rival';
    if(!rig){if(newActorsFrame>=2)return;newActorsFrame++;const appearance=appearanceForActor(id,state.identity);rig=humanAssetGeneration()?createImportedHumanRig(appearance,team):createHumanRig(appearance,team);rig.appearance=appearance;rig.assetGeneration=humanAssetGeneration();scene.add(rig.group);actors.set(id,rig)}
    const previous=actorPositions.get(id),elapsed=previous?Math.max(.016,(now-previous.now)/1000):0,dx=previous?x-previous.x:0,dz=previous?z-previous.z:0;actorPositions.set(id,{x,z,now});
    const actualSpeed=player?phase:elapsed?Math.min(6,Math.hypot(dx,dz)/elapsed):0;const facing=!player&&actualSpeed>.4?Math.atan2(dx,dz):y;
    rig.group.visible=true;rig.update({now,x,z,yaw:facing,speed:moving?actualSpeed:0,identity:avatar?state.identity||{}:rig.appearance,team,age:avatar?state.age||12:id.startsWith('npc')?20:state.age||12,fitness:avatar?state.fitness||40:40,activity,kick:avatar&&kickAnim>0,paused:renderPaused});
  }
  function dynamicMesh(index,shape,color){let mesh=dynamic[index];const geom=shape==='sphere'?sphere:cube,mat=material(color,shape);
    if(!mesh){mesh=new THREE.Mesh(geom,mat);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);dynamic[index]=mesh}
    if(mesh.geometry!==geom)mesh.geometry=geom;if(mesh.material!==mat)mesh.material=mat;mesh.visible=true;return mesh;
  }
  let cursor=0,frames=0,fpsStart=performance.now(),loadCount=0;
  function part(shape,matrix,color){const mesh=dynamicMesh(cursor++,shape,color);mesh.matrixAutoUpdate=false;mesh.matrix.fromArray(matrix);mesh.matrixWorldNeedsUpdate=true;}
  const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
  async function loadModel(item){const entry=typeof item==='string'?manifest.find(v=>v.id===item):validateAssetManifest([item])[0];if(!entry)throw new Error('Modelo no registrado');
    const data=await loader.loadAsync(entry.url,progress=>{loadCount=progress.total?progress.loaded/progress.total:0});
    const node=data.scene;node.position.set(entry.x,entry.y,entry.z);node.traverse(object=>{if(object.isMesh){object.castShadow=true;object.receiveShadow=true}});scene.add(node);buildingMeshes.push({node,entry});loadCount=1;return node;
  }
  // Start model requests after first paint. Absent files do not block gameplay.
  let queued=manifest.slice();
  function drawFrame(now,snapshot){
    const {state,ball,yaw,pitch,cameraMode,training,match,keeper,homeKeeper,steps,velocity,kickAnim,animationCue,paused}=snapshot;
    const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight),dpr=Math.min(3,(globalThis.devicePixelRatio||1)*ratio);
    renderer.setPixelRatio(dpr);renderer.setSize(width,height,false);camera.aspect=width/height;camera.far=distance+8;camera.updateProjectionMatrix();
    const hour=(state.minutes%1440)/60,day=clamp((hour-5)/2,0,1)*clamp((20-hour)/2,0,1);
    sun.intensity=.18+1.7*day;ambient.intensity=.25+.7*day;scene.background.setRGB(.025+.59*day,.05+.62*day,.11+.62*day);scene.fog.color.copy(scene.background);
    const view=snapshot.view||cameraPose({state,yaw,pitch,cameraMode,buildings});
    camera.fov=view.fov;camera.position.set(...view.eye);camera.lookAt(...view.target);camera.updateProjectionMatrix();
    sun.position.set(state.x-40,75,state.z+35);sun.target.position.set(state.x,0,state.z);sun.target.updateMatrixWorld();
    for(const item of instances){const d=Math.hypot(item.x-camera.position.x,item.z-camera.position.z),inRange=d<distance+20,lod=item.farMesh&&d>(quality.shadowSize>=1024?65:35);item.mesh.visible=inRange&&!lod;if(item.farMesh)item.farMesh.visible=inRange&&!!lod;}
    for(const {node,entry} of buildingMeshes)node.visible=Math.hypot(entry.x-camera.position.x,entry.z-camera.position.z)<Math.min(distance,entry.distance);
    renderPaused=!!paused;reference.visible=referenceVisible;cursor=0;newActorsFrame=0;camera.updateMatrixWorld();for(const rig of actors.values())rig.group.visible=false;
    const freshCue=!renderPaused&&animationCue&&animationCue.id!==lastCueId;if(freshCue)lastCueId=animationCue.id;const cue=!renderPaused&&animationCue&&(animationCue.until>now||freshCue)?animationCue.kind:'';
    if(cameraMode!==1)human('player',state.x,state.z,state.yaw,velocity,velocity>0,true,{...state,fitness:snapshot.career?.fitness},kickAnim,now,cue);
    const shadow=new THREE.Matrix4().makeScale(.75,.025,.55).setPosition(state.x,.035,state.z);part('sphere',shadow.elements,[.15,.22,.11]);
    const football=new THREE.Matrix4().makeScale(.88,.88,.88).setPosition(ball.x,ball.y,ball.z);part('sphere',football.elements,[.91,.92,.87]);
    if(training.active||match.active)human('awayKeeper',keeper.x,keeper.z,Math.PI,3,true,false,state,0,now);
    if(match.active){human('homeKeeper',homeKeeper.x,homeKeeper.z,0,3,true,true,state,0,now);match.opponents.forEach((opponent,i)=>human('opponent'+i,opponent.x,opponent.z,Math.PI,3,true,false,state,0,now));match.teammates.forEach((mate,i)=>human('teammate'+i,mate.x,mate.z,0,3,true,true,state,0,now))}
    human('npc1',-12,-10,.5,0,false,false,state,0,now);human('npc2',13,7,-.5,0,false,false,state,0,now);
    for(let i=cursor;i<dynamic.length;i++)dynamic[i].visible=false;
    renderer.render(scene,camera);
    if(queued.length){const next=queued.shift();loadModel(next).catch(error=>{console.warn('Modelo no cargado',next.id,error.message)})}
    frames++;if(now-fpsStart>1000){onFps?.(Math.round(frames*1000/(now-fpsStart)));frames=0;fpsStart=now}
  }
  function setQuality(preset){quality=graphicsProfile(preset);renderer.shadowMap.enabled=quality.shadows;sun.castShadow=quality.shadows;if(quality.shadowSize){sun.shadow.mapSize.set(quality.shadowSize,quality.shadowSize);sun.shadow.map?.dispose();sun.shadow.map=null}for(const mat of materialCache.values())mat.envMapIntensity=quality.environment;for(const t of Object.values(texture))t.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),quality.anisotropy)}
  setQuality('medium');
  return {drawFrame,buildings,characterDiagnostics(){const player=actors.get('player');let skinned=0;player?.group.traverse(node=>{if(node.isSkinnedMesh)skinned++});return {backend:'WebGL2 PBR',actors:actors.size,playerBones:player?.skeleton.bones.length||0,playerPose:player?.state||null,skinnedMeshes:skinned,asset:player?.assetGeneration?'MakeHuman HM08':'procedural',morphWeights:player?.mesh?.morphTargetDictionary?Object.fromEntries(Object.entries(player.mesh.morphTargetDictionary).map(([name,index])=>[name,player.mesh.morphTargetInfluences[index]])):null}},setPixelRatio(value){if(!Number.isFinite(value)||value<.5||value>4)throw new RangeError('Invalid pixel ratio');ratio=value},setRenderDistance(value){if(!Number.isFinite(value)||value<40||value>220)throw new RangeError('Invalid render distance');distance=value},setQuality,setReferenceVisible(value){referenceVisible=!!value},loadModel,get loadProgress(){return loadCount},dispose(){renderer.dispose();environment.dispose();for(const item of instances){item.mesh.dispose();item.farMesh?.dispose()}for(const rig of actors.values())rig.dispose();for(const mat of materialCache.values())mat.dispose();for(const t of Object.values(texture))t.dispose()}};
}

