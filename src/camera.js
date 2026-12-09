// Shared, renderer-independent camera geometry in world metres.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const CAMERA_NAMES=Object.freeze(['Tercera persona','Primera persona','Seguimiento elevado','Cámara libre']);

export function cameraPose({state,yaw=0,pitch=.3,cameraMode=0,fov=60,free=null,buildings=[]}){
  const look=[-Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];
  const focus=[state.x,1.15,state.z];
  let eye,target;
  if(cameraMode===1){eye=[state.x,1.48,state.z];target=eye.map((v,i)=>v+look[i]*8)}
  else if(cameraMode===3&&free){eye=[free.x,free.y,free.z];target=eye.map((v,i)=>v+look[i]*8)}
  else if(cameraMode===2){eye=[state.x+9,12,state.z+12];target=focus}
  else{eye=[state.x+Math.sin(yaw)*5.7,1.6+Math.sin(pitch)*6,state.z+Math.cos(yaw)*5.7];target=focus}
  // Cast from the player to the camera through building footprints. Pull the
  // camera ahead of the first wall, without disturbing simulation state.
  if(cameraMode===0){
    let hit=1;const start=focus,delta=eye.map((v,i)=>v-start[i]);
    for(const b of buildings){
      let low=0,high=1;
      for(const [axis,min,max] of [[0,b.x-b.w/2-.18,b.x+b.w/2+.18],[2,b.z-b.d/2-.18,b.z+b.d/2+.18],[1,0,(b.h||8)+.15]]){
        const d=delta[axis],s=start[axis];
        if(Math.abs(d)<1e-8){if(s<min||s>max){low=2;break}}
        else{const a=(min-s)/d,c=(max-s)/d;low=Math.max(low,Math.min(a,c));high=Math.min(high,Math.max(a,c))}
      }
      if(low<=high&&low>=0&&low<hit)hit=low;
    }
    if(hit<1)eye=start.map((v,i)=>v+delta[i]*Math.max(.08,hit-.045));
  }
  return {eye,target,fov:clamp(fov,45,100)};
}

export function createFreeCamera(){
  let position=null;
  return {
    reset(state,yaw,pitch){position={x:state.x+Math.sin(yaw)*5.7,y:1.6+Math.sin(pitch)*6,z:state.z+Math.cos(yaw)*5.7}},
    step(dt,{x=0,z=0,up=0}={},yaw=0,buildings=[]){if(!position)return;const speed=8*Math.min(Math.max(dt,0),.1),nx=position.x+(x*Math.cos(yaw)+z*Math.sin(yaw))*speed,nz=position.z+(-x*Math.sin(yaw)+z*Math.cos(yaw))*speed,ny=clamp(position.y+up*speed,.35,35);
      const blocked=(px,pz)=>buildings.some(b=>ny<(b.h||8)+.2&&Math.abs(px-b.x)<b.w/2+.2&&Math.abs(pz-b.z)<b.d/2+.2);
      if(!blocked(nx,position.z))position.x=nx;if(!blocked(position.x,nz))position.z=nz;position.y=ny},
    get position(){return position&&{...position}}
  };
}
