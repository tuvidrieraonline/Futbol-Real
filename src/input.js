// Device-independent movement intent and keyboard adapter.
// Domain rules receive input intent; they do not read DOM events.
export function createInputState(){return {keys:new Set(),touch:{x:0,z:0,run:false}}}
export function movementIntent(keys,touch,pad){
  return {
    x:(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+touch.x+pad.x,
    z:(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+touch.z+pad.z,
    run:keys.has('ShiftLeft')||keys.has('ShiftRight')||touch.run||pad.run
  };
}
export function bindKeyboard(target,keys,{started,paused,menuOpen=()=>false,openMenu=()=>{},bindings=()=>({shoot:'Space',pass:'KeyQ',tackle:'KeyF',interact:'KeyE',camera:'KeyC',phone:'KeyM'}),phone,kick,camera,interact,tackle,jump=()=>{},blur}){
  target.addEventListener('keydown',event=>{
    if(!started()||menuOpen()||event.target.matches('input,select'))return;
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
    if(code==='KeyJ')jump();
  });
  target.addEventListener('keyup',event=>keys.delete(event.code));
  target.addEventListener('blur',()=>{keys.clear();blur()});
}
