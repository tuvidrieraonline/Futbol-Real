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
export function bindKeyboard(target,keys,{started,paused,menuOpen=()=>false,openMenu=()=>{},phone,kick,camera,interact,tackle,blur}){
  target.addEventListener('keydown',event=>{
    if(!started()||menuOpen()||event.target.matches('input,select'))return;
    const code=event.code;
    if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code))event.preventDefault();
    keys.add(code);
    if(event.repeat)return;
    if(code==='Escape'&&!paused()){openMenu();return}
    if(code==='KeyM'||(code==='Escape'&&paused()))phone();
    if(paused())return;
    if(code==='Space')kick();
    if(code==='KeyQ')kick(7);
    if(code==='KeyC')camera();
    if(code==='KeyE')interact();
    if(code==='KeyF')tackle();
  });
  target.addEventListener('keyup',event=>keys.delete(event.code));
  target.addEventListener('blur',()=>{keys.clear();blur()});
}
