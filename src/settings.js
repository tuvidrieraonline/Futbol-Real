// Device preferences are independent of the versioned career save.
export const SETTINGS_KEY='futbol-real-settings-v2';
export const PRESETS=Object.freeze({
  low:{scale:.75,distance:55,fps:30},medium:{scale:1,distance:100,fps:60},
  high:{scale:1.5,distance:160,fps:60},ultra:{scale:2,distance:220,fps:120}
});
export const DEFAULT_SETTINGS=Object.freeze({
  preset:'medium',scale:1,distance:100,fps:60,master:50,effects:100,
  camera:0,sport:'normal',life:'normal',duration:180,speed:1,
  language:'es',motion:'auto',contrast:false,hud:true,
  sensitivity:1,deadzone:.17,vibration:true,fov:60,
  bindings:{shoot:'Space',pass:'KeyQ',tackle:'KeyF',interact:'KeyE',camera:'KeyC',phone:'KeyM',jump:'KeyJ',run:'ShiftLeft',up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD'},
  pad:{shoot:1,pass:0,tackle:2,interact:3,jump:4,camera:10,run:7}
});
const allowed={preset:['auto','low','medium','high','ultra','custom'],sport:['easy','normal','hard'],life:['easy','normal','hard'],motion:['auto','reduced','full'],language:['es']};
const numbers={scale:[.5,2],distance:[40,220],fps:[30,120],master:[0,100],effects:[0,100],camera:[0,3],duration:[60,600],speed:[.5,2],sensitivity:[.2,3],deadzone:[.05,.5],fov:[45,100]};
const KEYS=['Space','KeyQ','KeyF','KeyE','KeyC','KeyM','KeyJ','KeyW','KeyS','KeyA','KeyD','KeyR','KeyT','KeyG','KeyV','KeyB','KeyN','KeyP','KeyL','KeyI','KeyK','KeyU','KeyO','Enter','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
export const KEY_CHOICES=Object.freeze(KEYS);
const actions=Object.keys(DEFAULT_SETTINGS.bindings),padActions=Object.keys(DEFAULT_SETTINGS.pad);
export function validateSettings(raw){
  const result={...DEFAULT_SETTINGS,bindings:{...DEFAULT_SETTINGS.bindings},pad:{...DEFAULT_SETTINGS.pad}};
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return result;
  for(const [key,values] of Object.entries(allowed))if(values.includes(raw[key]))result[key]=raw[key];
  for(const [key,[min,max]] of Object.entries(numbers))if(typeof raw[key]==='number'&&Number.isFinite(raw[key])&&raw[key]>=min&&raw[key]<=max)result[key]=raw[key];
  result.camera=Math.trunc(result.camera);
  for(const key of ['contrast','hud','vibration'])if(typeof raw[key]==='boolean')result[key]=raw[key];
  const bindings={...result.bindings};
  for(const action of actions)if(KEYS.includes(raw.bindings?.[action]))bindings[action]=raw.bindings[action];
  if(new Set(Object.values(bindings)).size===actions.length)result.bindings=bindings;
  else if(raw.bindings){ // Older saves can remap one action without new defaults; preserve valid custom entries.
    for(const action of actions)if(KEYS.includes(raw.bindings[action])&&!Object.values(result.bindings).includes(raw.bindings[action]))result.bindings[action]=raw.bindings[action];
  }
  const pad={...result.pad};
  for(const action of padActions)if(Number.isInteger(raw.pad?.[action])&&raw.pad[action]>=0&&raw.pad[action]<=15)pad[action]=raw.pad[action];
  if(new Set(Object.values(pad)).size===padActions.length)result.pad=pad;
  return result;
}
export function createSettingsStore(storage){
  let current=validateSettings();
  try{
    const saved=storage?.getItem(SETTINGS_KEY);
    if(saved)current=validateSettings(JSON.parse(saved));
    else{
      const legacy=JSON.parse(storage?.getItem('futbol-real-settings-v1')||'null');
      if(legacy)current=validateSettings({preset:legacy.quality,scale:{low:.75,medium:1,high:1.5}[legacy.quality],master:legacy.volume,motion:legacy.motion});
    }
  }catch{}
  return Object.freeze({get current(){return current},set(raw){current=validateSettings(raw);try{storage?.setItem(SETTINGS_KEY,JSON.stringify(current))}catch{}return current},reset(){return this.set(DEFAULT_SETTINGS)}});
}
export function presetSettings(current,preset){
  if(!PRESETS[preset])return validateSettings({...current,preset});
  return validateSettings({...current,...PRESETS[preset],preset});
}
export function supportedSettings(){return Object.freeze({
  graphics:['resolution scale','render distance','FPS limit','automatic scale','quality profiles'],
  audio:['master volume','effects volume'],
  game:['camera','opponent speed','needs rate','match duration','simulation speed'],
  interface:['Spanish','reduced motion','high contrast','HUD visibility'],
  input:['keyboard movement/actions','gamepad actions','look sensitivity','stick deadzone','supported gamepad vibration','camera field of view']
})}
