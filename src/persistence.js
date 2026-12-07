// Versioned storage and validation boundary. No DOM or WebGL dependency.
import { clamp } from './physics.js';
import { createMatch } from './match.js';
import { createTraining, decodeSave } from './core.js';

export const SAVE_VERSION=3;
export function createSaveStore(storage,{prefix='futbol-real-v03',slots=3}={}){
  if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function')throw new TypeError('Invalid storage');
  const key=slot=>{const id=Number(slot);if(!Number.isInteger(id)||id<1||id>slots)throw new RangeError('Invalid save slot');return prefix+(id===1?'':'-'+id)};
  const read=slot=>storage.getItem(key(slot))||(Number(slot)===1&&(storage.getItem('futbol-real-v02')||storage.getItem('futbol-real-v01')))||null;
  const has=slot=>read(slot)!==null;
  const write=(slot,value)=>{if(!value||typeof value!=='object')throw new TypeError('Invalid save');storage.setItem(key(slot),JSON.stringify({...value,version:SAVE_VERSION}));};
  return Object.freeze({key,read,has,write});
}
function restoreTraining(saved){const next=createTraining();if(!saved||typeof saved!=='object')return next;for(const field of ['remaining','attempts','goals','saves'])if(Number.isFinite(saved[field]))next[field]=clamp(saved[field],0,field==='remaining'?120:1e6);for(const field of ['active','completed','rewarded'])next[field]=saved[field]===true;if(next.rewarded)next.active=false;return next}
function restoreMatch(saved){
  const next=createMatch();
  if(!saved||typeof saved!=='object')return next;
  if(Number.isFinite(saved.totalDuration))next.totalDuration=clamp(saved.totalDuration,60,600);
  for(const field of ['remaining','home','away','period','possessionCooldown','restartTimer'])
    if(Number.isFinite(saved[field]))next[field]=clamp(saved[field],0,field==='remaining'?next.totalDuration:field==='period'?2:1e6);
  for(const field of ['active','finished','resultRecorded'])next[field]=saved[field]===true;
  if(next.finished||next.resultRecorded)next.active=false;
  for(const team of ['teammates','opponents'])
    if(Array.isArray(saved[team])&&saved[team].length===next[team].length)
      for(let i=0;i<next[team].length;i++)
        for(const axis of ['x','z'])
          if(Number.isFinite(saved[team][i]?.[axis]))next[team][i][axis]=clamp(saved[team][i][axis],axis==='x'?-17:-31,axis==='x'?17:31);
  for(const side of ['home','away']){
    const cardData=saved.cards?.[side];
    if(cardData&&typeof cardData==='object')
      for(const [id,card] of Object.entries(cardData))
        if(/^(?:player|[0-9]{1,2})$/.test(id)&&card&&typeof card==='object')
          next.cards[side][id]={yellow:clamp(Number(card.yellow)||0,0,2),red:card.red===true};
  }
  if(next.active&&saved.pendingOffside&&['home','away'].includes(saved.pendingOffside.side)){
    const {side,receiverIndex,x,z}=saved.pendingOffside;
    const team=side==='home'?next.teammates:next.opponents;
    if(Number.isInteger(receiverIndex)&&receiverIndex>=0&&receiverIndex<team.length&&Number.isFinite(x)&&Number.isFinite(z))
      next.pendingOffside={side,receiverIndex,x:clamp(x,-18,18),z:clamp(z,-32.4,32.4)};
  }
  if(next.active&&['home','away'].includes(saved.restartFor)){
    next.restartFor=saved.restartFor;
    next.restartType=String(saved.restartType||'');
  }
  next.teammate=next.teammates[0];
  return next;
}

export function decodeGameSave(raw,defaults){
  const data=decodeSave(raw,defaults.state,defaults.ball);
  const saved=JSON.parse(raw);
  const match=restoreMatch(saved.match);
  let training=restoreTraining(saved.training);
  if(match.active&&training.active)training=createTraining();
  return {...data,match,training,
    keeper:{x:clamp(Number(saved.keeper?.x)||0,-2.8,2.8),z:30.9,speed:3.1},
    homeKeeper:{x:clamp(Number(saved.homeKeeper?.x)||0,-2.8,2.8),z:-30.9,speed:3.1},
    lastTouch:['home','away'].includes(saved.lastTouch)?saved.lastTouch:'home'};
}
