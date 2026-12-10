// Aging is derived from career age and never persisted as a second profile.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const KNOTS=[
  [12,1,0,0,0,0], [16,.52,0,.04,.02,.01],
  [21,0,0,.10,.06,.025], [30,0,0,.15,.10,.055],
  [40,0,.08,.21,.14,.09], [50,0,.28,.26,.20,.13],
  [60,0,.52,.31,.26,.17], [70,0,.78,.36,.32,.20],
  [80,0,1,.40,.38,.22]
];
export function ageMorphWeights(age=12){
  const years=clamp(Number.isFinite(Number(age))?Number(age):12,12,80);
  const upper=KNOTS.findIndex(row=>row[0]>=years);
  const a=KNOTS[Math.max(0,upper-1)],b=KNOTS[Math.max(0,upper)];
  const t=a===b?0:(years-a[0])/(b[0]-a[0]);
  const [,youth,senior,face,neck,eye]=a.map((v,i)=>v+(b[i]-v)*t);
  return {
    Age12:youth,Age70:senior,
    'chin-width-incr':face*.65,
    'nose-volume-incr':face*.55,
    'l-cheek-bones-incr':face*.38,
    'r-cheek-bones-incr':face*.38,
    'neck-scale-horiz-incr':neck,
    'l-eye-scale-incr':eye,
    'r-eye-scale-incr':eye
  };
}
