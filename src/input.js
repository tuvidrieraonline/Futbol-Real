// Device-independent movement intent and keyboard adapter.
// Domain rules receive input intent; they do not read DOM events.
export const CONTROL_PROFILES=Object.freeze({exploration:['move','look','run','jump','interact','camera','phone'],football:['move','look','run','jump','shoot','pass','tackle','camera'],menu:['navigate','confirm','back'],driving:['steer','accelerate','brake','look']});
export function gamepadKind(id=''){return /xbox|xinput|microsoft/i.test(id)?'xbox':/dualshock|dualsense|playstation|sony|wireless controller/i.test(id)?'playstation':'generic'}
export function createDeviceTracker(initial='keyboard'){
  let active=initial,connected=null;
  return {use(type){active=type;return active},connect(id){connected=gamepadKind(id);return connected},disconnect(){connected=null;if(['playstation','xbox','generic'].includes(active))active='keyboard'},get active(){return active},get connected(){return connected}};
}
export function readGamepad(gp,deadzone=.17){
  const axis=i=>Number.isFinite(gp?.axes?.[i])?gp.axes[i]:0;
  function stick(i){const x=axis(i),z=axis(i+1),r=Math.hypot(x,z),limit=Math.max(.05,Math.min(.5,deadzone));if(r<=limit)return{x:0,z:0};const length=Math.min(1,(r-limit)/(1-limit))/r;return{x:x*length,z:z*length}}
  return {move:stick(0),look:stick(2),buttons:Array.from(gp?.buttons||[],b=>!!(b?.pressed||b?.value>.5))};
}
export function createInputState(){return {keys:new Set(),touch:{x:0,z:0,run:false}}}
export function movementIntent(keys,touch,pad,bindings={}){
  return {
    x:(keys.has(bindings.right||'KeyD')||keys.has('ArrowRight')?1:0)-(keys.has(bindings.left||'KeyA')||keys.has('ArrowLeft')?1:0)+touch.x+pad.x,
    z:(keys.has(bindings.down||'KeyS')||keys.has('ArrowDown')?1:0)-(keys.has(bindings.up||'KeyW')||keys.has('ArrowUp')?1:0)+touch.z+pad.z,
    run:keys.has(bindings.run||'ShiftLeft')||((!bindings.run||bindings.run==='ShiftLeft')&&keys.has('ShiftRight'))||touch.run||pad.run
  };
}
export function bindKeyboard(target,keys,{started,paused,menuOpen=()=>false,openMenu=()=>{},bindings=()=>({shoot:'Space',pass:'KeyQ',tackle:'KeyF',interact:'KeyE',camera:'KeyC',phone:'KeyM',jump:'KeyJ',run:'ShiftLeft'}),phone,kick,camera,interact,tackle,jump=()=>{},blur,onDevice=()=>{}}){
  target.addEventListener('keydown',event=>{
    if(!started()||menuOpen()||event.target.matches('input,select'))return;
    onDevice('keyboard');
    const code=event.code;
    if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code))event.preventDefault();
    keys.add(code);
    if(event.repeat)return;
    if(code==='Escape'&&!paused()){openMenu();return}
    const map=bindings();
    if(code===map.phone||(code==='Escape'&&paused()))phone();
    if(paused())return;
    if(code===map.shoot)kick();
    if(code===map.pass)kick(7);
    if(code===map.camera)camera();
    if(code===map.interact)interact();
    if(code===map.tackle)tackle();
    if(code===(map.jump||'KeyJ'))jump();
  });
  target.addEventListener('keyup',event=>keys.delete(event.code));
  target.addEventListener('blur',()=>{keys.clear();blur()});
}
