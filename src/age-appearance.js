// Aging is derived from career age and never persisted as a second profile.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Morphs are CC0 MakeHuman macrodetails. The child-to-young blend represents
// adolescence; measurements are adjusted separately by deriveBodyProfile.
const KNOTS=[
  [12,.70,.30,0], [16,.28,.72,0], [20,0,1,0],
  [30,0,.96,.04], [40,0,.83,.17], [50,0,.65,.35],
  [60,0,.45,.55], [70,0,.22,.78], [80,0,0,1]
];
export function ageMorphWeights(age=12){
  const years=clamp(Number.isFinite(Number(age))?Number(age):12,12,80);
  const upper=KNOTS.findIndex(row=>row[0]>=years);
  const a=KNOTS[Math.max(0,upper-1)],b=KNOTS[Math.max(0,upper)];
  const t=a===b?0:(years-a[0])/(b[0]-a[0]);
  const [,child,young,old]=a.map((v,i)=>v+(b[i]-v)*t);
  return {
    'caucasian-male-child':child,
    'caucasian-male-young':young,
    'caucasian-male-old':old,
    // The original youth/senior proportion corrections live in the GLB as
    // separate shape keys; they must be driven with the macro age blend.
    Age12:child,
    Age70:old
  };
}
