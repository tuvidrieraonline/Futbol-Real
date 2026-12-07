// Provisional articulated geometric mannequin shared by world and 3D creator.
// Anatomical mesh, skin materials and facial animation remain future assets.
const SKIN={clara:[.82,.67,.56],media:[.69,.48,.34],trigueña:[.49,.31,.20],oscura:[.29,.17,.11]};
const HAIR={negro:[.08,.07,.08],castaño:[.18,.11,.08],rubio:[.65,.48,.23],pelirrojo:[.50,.20,.11]};
const EYES={marrones:[.18,.11,.06],verdes:[.21,.42,.24],azules:[.18,.35,.58],grises:[.39,.43,.44]};
const SHIRTS={'Peñarol':[.79,.62,.11],Nacional:[.88,.88,.82],'River Plate':[.89,.89,.86],'Boca Juniors':[.13,.22,.52],Racing:[.35,.62,.78],Independiente:[.72,.14,.14],'San Lorenzo':[.22,.31,.56],Danubio:[.88,.89,.87],'Defensor Sporting':[.37,.18,.48]};
export function drawHuman(x,z,y,phase,moving,player,state,kickAnim,{draw,model,sphere,cube,white,black}){
  const identity=player?state.identity:null;
  const skin=SKIN[identity?.skin]||SKIN.media,hair=HAIR[identity?.hair]||HAIR.castaño,eyes=EYES[identity?.eyes]||EYES.marrones;
  const shirt=player?(identity?.clothing==='casual'?[.25,.36,.31]:identity?.clothing==='entrenamiento'?[.23,.31,.38]:SHIRTS[state.club]||[.20,.37,.57]):[.37,.44,.47];
  const shorts=[.10,.12,.12],c=Math.cos(y),s=Math.sin(y),height=player?Math.max(.85,Math.min(1.2,(identity?.height||153)/153)):1;
  const width=identity?.build==='robusta'?1.13:identity?.build==='delgada'?.88:1;
  function at(a,b,d){return[x+c*a+s*d,b*height,z-s*a+c*d]}
  function part(a,b,d,w,h,l,col,rx=0,shape=sphere){const p=at(a,b,d);draw(shape,model(...p,w*width,h*height,l*width,y,rx),col)}
  part(0,.76,0,.37,.29,.24,shorts);part(0,1.02,0,.43,.49,.27,shirt);
  if(player&&identity?.clothing!=='casual'&&state.club==='Peñarol')for(const a of [-.12,.12])part(a,1.04,.12,.055,.38,.035,black,0,cube);
  part(0,1.29,0,.13,.13,.12,skin);part(0,1.43,0,identity?.face==='angular'?.25:.26,.30,.25,skin);
  if(identity?.style!=='rapado')part(0,1.54,-.018,.27,identity?.style==='largo'?.24:.17,.26,hair);
  else part(0,1.57,-.018,.26,.055,.25,hair);
  part(0,1.42,.12,.07,.06,.07,skin);
  for(const sign of [-1,1]){
    const swing=moving?Math.sin(phase)*sign*.55:0,legKick=player&&kickAnim>0&&sign===(identity?.foot==='izquierda'?-1:1)?-.85:0,rot=swing+legKick;
    part(sign*.12,.59,Math.sin(rot)*.12,.17,.35,.17,shorts,rot);
    part(sign*.12,.30,Math.sin(rot)*.27,.13,.34,.13,skin,rot);
    part(sign*.12,.15,Math.sin(rot)*.31,.13,.20,.13,white,rot);
    part(sign*.12,.075,Math.sin(rot)*.32+.045,.16,.12,.26,black);
    part(sign*.27,1.03,-Math.sin(swing)*.12,.15,.28,.15,shirt,-swing);
    part(sign*.29,.82,-Math.sin(swing)*.23,.12,.28,.12,skin,-swing);
    part(sign*.08,1.46,.19,.025,.025,.02,eyes);
  }
}
