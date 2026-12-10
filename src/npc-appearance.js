import { APPEARANCE, HUMAN_MORPHS } from './player-creator.js';

const MORPH_KEYS=Object.freeze(Object.values(HUMAN_MORPHS).flat());
const hash=value=>{let h=2166136261;for(const char of String(value)){h^=char.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
function randomFrom(seed){let state=hash(seed);return ()=>{state=(state+0x6D2B79F5)>>>0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}};
const choose=(random,values)=>values[Math.floor(random()*values.length)];
const clamp=value=>Math.max(0,Math.min(1,value));

/** Visual traits derived from a stable actor ID; no second persistent career state. */
export function generateNpcAppearance(id,{parents=[]}={}){
  const random=randomFrom(id),a=parents[0]||null,b=parents[1]||null;
  const trait=(key,values)=>{
    const inherited=[a?.[key],b?.[key]].filter(value=>values.includes(value));
    return inherited.length&&random()<.85?choose(random,inherited):choose(random,values);
  };
  const morphs=Object.fromEntries(MORPH_KEYS.map(key=>{
    const inherited=a&&b&&Number.isFinite(a.morphs?.[key])&&Number.isFinite(b.morphs?.[key]);
    return [key,Math.round(clamp(inherited?(a.morphs[key]+b.morphs[key])/2+(random()-.5)*.12:random()*.6)*100)/100];
  }));
  return {
    skin:trait('skin',APPEARANCE.skin),hair:trait('hair',APPEARANCE.hair),eyes:trait('eyes',APPEARANCE.eyes),
    style:choose(random,APPEARANCE.style),face:choose(random,APPEARANCE.face),
    build:choose(random,APPEARANCE.build),clothing:choose(random,APPEARANCE.clothing),
    height:Math.round(a&&b&&Number.isFinite(a.height)&&Number.isFinite(b.height)?(a.height+b.height)/2+(random()-.5)*8:145+random()*29),
    weight:Math.round(a&&b&&Number.isFinite(a.weight)&&Number.isFinite(b.weight)?(a.weight+b.weight)/2+(random()-.5)*8:37+random()*23),
    morphs
  };
}

export function appearanceForActor(id,playerIdentity){
  return id==='player'?playerIdentity||{}:generateNpcAppearance(id);
}

