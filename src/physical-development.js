// Deterministic morphology derived from the persistent birth profile and career fitness.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function deriveBodyProfile(identity={},age=12,fitness=40){
  const years=clamp(Number(age)||12,12,75),baseHeight=clamp(Number(identity.height)||153,135,185),baseWeight=clamp(Number(identity.weight)||46,30,90);
  const growth=clamp((years-12)/7,0,1),lateShrink=clamp((years-48)/27,0,1);
  const height=clamp(baseHeight+(identity.gender==='femenino'?8:18)*growth-3*lateShrink,135,205);
  const weight=clamp(baseWeight+(identity.gender==='femenino'?7:14)*growth+5*lateShrink,30,145);
  const muscle=clamp(.75+.004*clamp(Number(fitness)||40,0,100)+.12*growth-.22*lateShrink,.65,1.3);
  return Object.freeze({height,weight,muscle,heightScale:height/200,widthScale:clamp(weight/(height*.39),.7,1.45),age:years});
}
