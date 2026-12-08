// Local career slots. v4 envelopes supplement, never overwrite, the v1-v3 save keys.
export const CAREER_SAVE_VERSION=4;
export const CAREER_SAVE_FORMAT='futbol-real-career';
const PREFIX='futbol-real-v04';
const BACKUP_SUFFIX='-backup';
const MAX_IMPORT_BYTES=2_000_000;
const cleanName=(value,fallback='Carrera')=>typeof value==='string'&&value.trim()?value.trim().slice(0,60):fallback;
function hash(text){let n=2166136261;for(let i=0;i<text.length;i++){n^=text.charCodeAt(i);n=Math.imul(n,16777619)}return (n>>>0).toString(16).padStart(8,'0')}
const plain=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
function validDate(value){return typeof value==='string'&&!Number.isNaN(Date.parse(value))&&new Date(value).toISOString()===value}
function encode(game,meta,settings){
  const body={meta,game,settings};
  return JSON.stringify({format:CAREER_SAVE_FORMAT,version:CAREER_SAVE_VERSION,...body,checksum:hash(JSON.stringify(body))});
}
export function decodeEnvelope(raw,validateGame){
  if(typeof raw!=='string'||raw.length>MAX_IMPORT_BYTES)throw new Error('Archivo demasiado grande o inválido');
  let data;try{data=JSON.parse(raw)}catch{throw new Error('JSON corrupto')}
  if(!plain(data)||data.format!==CAREER_SAVE_FORMAT||data.version!==CAREER_SAVE_VERSION||!plain(data.meta)||!plain(data.game))throw new Error('Formato de partida no compatible');
  const {meta,game,settings}=data;
  if(!validDate(meta.savedAt)||!Number.isFinite(meta.playSeconds)||meta.playSeconds<0||meta.playSeconds>1e9||
      !Number.isInteger(meta.revision)||meta.revision<1||meta.revision>1e9||
      typeof meta.name!=='string'||!meta.name.trim()||meta.name.length>60)throw new Error('Metadatos inválidos');
  if(hash(JSON.stringify({meta,game,settings}))!==data.checksum)throw new Error('Integridad de partida fallida');
  if(![2,3].includes(game.version))throw new Error('Versión de simulación no compatible');
  validateGame?.(JSON.stringify(game));
  return {meta,game,settings};
}
/** Optional cloud boundary: transport must provide upload(slot, portableJson) and download(slot). */
export function createSaveSyncPort(store,transport){
  if(!store||typeof store.exportSlot!=='function'||typeof store.importSlot!=='function'||
      typeof transport?.upload!=='function'||typeof transport?.download!=='function')throw new TypeError('Invalid synchronization port');
  return Object.freeze({push:slot=>transport.upload(slot,store.exportSlot(slot)),async pull(slot){const portable=await transport.download(slot);return store.importSlot(slot,portable)}});
}
export function createCareerStore(storage,{slots=3,legacyStore,validateGame,now=()=>new Date()}={}){
  if(typeof storage?.getItem!=='function'||typeof storage?.setItem!=='function'||
      !Number.isInteger(slots)||slots<1||slots>12)throw new TypeError('Invalid career storage');
  const key=slot=>{const id=Number(slot);if(!Number.isInteger(id)||id<1||id>slots)throw new RangeError('Invalid save slot');return PREFIX+(id===1?'':'-'+id)};
  const backupKey=slot=>key(slot)+BACKUP_SUFFIX;
  function inspect(slot){
    const raw=storage.getItem(key(slot)),backup=storage.getItem(backupKey(slot)),legacy=legacyStore?.read(slot);
    if(raw){try{return {status:'valid',source:'v4',...decodeEnvelope(raw,validateGame)}}catch(error){
      if(backup)try{return {status:'recoverable',source:'backup',error:error.message,...decodeEnvelope(backup,validateGame)}}catch{}
      if(legacy)try{validateGame?.(legacy);return {status:'recoverable',source:'legacy',error:error.message,game:JSON.parse(legacy),meta:legacyMeta(legacy),settings:null}}catch{}
      return {status:'corrupt',source:'v4',error:error.message};
    }}
    if(backup)try{return {status:'recoverable',source:'backup',...decodeEnvelope(backup,validateGame)}}catch{}
    if(legacy)try{validateGame?.(legacy);return {status:'valid',source:'legacy',game:JSON.parse(legacy),meta:legacyMeta(legacy),settings:null}}catch(error){return {status:'corrupt',source:'legacy',error:error.message}}
    return backup?{status:'corrupt',source:'backup',error:'Copia dañada'}:{status:'empty'};
  }
  function legacyMeta(raw){const game=JSON.parse(raw);return {name:cleanName(game.state?.name),savedAt:null,playSeconds:0,revision:0}}
  function has(slot){return inspect(slot).status!=='empty'}
  function read(slot){const result=inspect(slot);return ['valid','recoverable'].includes(result.status)?JSON.stringify(result.game):null}
  function metadata(slot){const {status,source,meta,error}=inspect(slot);return {status,source,meta,error}}
  function list(){return Array.from({length:slots},(_,i)=>({slot:String(i+1),...metadata(i+1)}))}
  function write(slot,game,{name,playSeconds=0,settings=null}={}){
    if(!plain(game))throw new TypeError('Invalid career state');
    const normalized={...game,version:3},content=JSON.stringify(normalized);
    validateGame?.(content);
    const prior=inspect(slot),savedAt=now().toISOString(),meta={
      name:cleanName(name,prior.meta?.name||normalized.state?.name||'Carrera'),savedAt,
      playSeconds:Math.max(0,Math.min(1e9,Number(playSeconds)||0)),revision:(prior.meta?.revision||0)+1};
    const previous=storage.getItem(key(slot));
    if(previous&&prior.source==='v4'&&prior.status==='valid')storage.setItem(backupKey(slot),previous);
    storage.setItem(key(slot),encode(normalized,meta,settings));
    return meta;
  }
  function rename(slot,name){const result=inspect(slot);if(!['valid','recoverable'].includes(result.status))throw new Error('No hay una partida válida');
    const renamed=cleanName(name,'');if(!renamed)throw new Error('Ingresá un nombre de carrera');
    const meta={...result.meta,name:renamed,revision:result.meta.revision+1};
    const previous=storage.getItem(key(slot));if(previous&&result.source==='v4'&&result.status==='valid')storage.setItem(backupKey(slot),previous);
    storage.setItem(key(slot),encode({...result.game,version:3},meta,result.settings));return meta;
  }
  function remove(slot){if(typeof storage.removeItem!=='function')throw new Error('La eliminación no está disponible');
    // Delete all representations; an old v3 must not reappear after deletion.
    for(const item of [key(slot),backupKey(slot)])storage.removeItem(item);
    for(const item of [legacyStore?.key(slot),...(Number(slot)===1?['futbol-real-v02','futbol-real-v01']:[])])if(item)storage.removeItem(item);
  }
  function recover(slot){const result=inspect(slot);if(result.status!=='recoverable')throw new Error('No hay copia recuperable');
    storage.setItem(key(slot),encode({...result.game,version:3},{...result.meta,savedAt:now().toISOString(),revision:Math.max(0,result.meta.revision)+1},result.settings));return metadata(slot);
  }
  function exportSlot(slot){const result=inspect(slot);if(!['valid','recoverable'].includes(result.status))throw new Error('No hay partida válida para exportar');
    const meta={...result.meta,savedAt:result.meta.savedAt||now().toISOString(),revision:Math.max(1,result.meta.revision)};
    return encode({...result.game,version:3},meta,result.settings);
  }
  function importSlot(slot,portable){
    // Never replace an occupied slot, even if its existing bytes are damaged.
    if(has(slot))throw new Error('El espacio está ocupado; elegí uno vacío');
    const parsed=decodeEnvelope(portable,validateGame);
    storage.setItem(key(slot),encode(parsed.game,{...parsed.meta,revision:1,savedAt:now().toISOString()},parsed.settings));
    return metadata(slot);
  }
  return Object.freeze({key,backupKey,has,read,write,rename,remove,recover,exportSlot,importSlot,metadata,list,inspect});
}
