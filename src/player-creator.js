// Player identity is one validated object in state; career stores only derived stats and hidden potential.
export const REGIONS=Object.freeze({
  Uruguay:{cities:['Montevideo','Canelones','Maldonado','Salto'],clubs:['Peñarol','Nacional','Defensor Sporting','Danubio']},
  Argentina:{cities:['Buenos Aires','Córdoba','Rosario','La Plata'],clubs:['River Plate','Boca Juniors','Racing','Independiente','San Lorenzo']}
});
export const APPEARANCE=Object.freeze({skin:['clara','media','trigueña','oscura'],eyes:['marrones','verdes','azules','grises'],hair:['negro','castaño','rubio','pelirrojo'],style:['corto','medio','largo','rapado'],face:['ovalado','redondo','angular'],clothing:['club','entrenamiento','casual'],build:['delgada','media','robusta']});
// These keys correspond to real MakeHuman morph targets in the shipped GLB.
export const HUMAN_MORPHS=Object.freeze({
  'Nariz / volumen':['nose-volume-incr'],'Nariz / ancho':['nose-scale-horiz-incr'],
  'Mentón / ancho':['chin-width-incr'],'Boca / ancho':['mouth-scale-horiz-incr'],
  'Cráneo / altura':['head-scale-vert-incr'],'Frente / altura':['forehead-scale-vert-incr'],
  'Ojos / tamaño':['l-eye-scale-incr','r-eye-scale-incr'],
  'Pómulos':['l-cheek-bones-incr','r-cheek-bones-incr'],
  'Orejas / altura':['l-ear-scale-vert-incr','r-ear-scale-vert-incr'],
  'Cuello / ancho':['neck-scale-horiz-incr'],'Hombros y torso':['torso-scale-horiz-incr'],
  'Brazos':['l-upperarm-scale-horiz-incr','r-upperarm-scale-horiz-incr'],
  'Piernas':['l-upperleg-fat-incr','r-upperleg-fat-incr'],
  'Manos':['l-hand-scale-incr','r-hand-scale-incr']
});
const MORPH_KEYS=Object.freeze(Object.values(HUMAN_MORPHS).flat());
export function validateMorphs(raw){return Object.fromEntries(MORPH_KEYS.map(key=>[key,Number.isFinite(Number(raw?.[key]))?Math.max(0,Math.min(1,Number(raw[key]))):0]))}
export const FAMILY=Object.freeze({income:['humilde','media','adinerada'],presence:['presente','ausente'],support:['comprensiva','poco comprometida']});
export const PERSONALITIES=Object.freeze(['disciplinada','creativa','resiliente','sociable']);
export const POSITIONS=Object.freeze(['Arquero','Defensor','Mediocampista','Delantero']);
export const START_DATE='2027-03-15';
const choice=(value,options,fallback)=>options.includes(value)?value:fallback;
const clean=(value,fallback,max=40)=>typeof value==='string'&&value.trim()?value.trim().slice(0,max):fallback;
const numeric=(value,min,max,fallback)=>Number.isFinite(Number(value))&&String(value).trim()!==''?Math.max(min,Math.min(max,Number(value))):fallback;
export function ageOn(date,current=START_DATE){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return NaN;
  const d=new Date(`${date}T00:00:00Z`),now=new Date(`${current}T00:00:00Z`);
  if(Number.isNaN(d.getTime())||d.toISOString().slice(0,10)!==date||Number.isNaN(now.getTime()))return NaN;
  let age=now.getUTCFullYear()-d.getUTCFullYear();if(now.getUTCMonth()<d.getUTCMonth()||now.getUTCMonth()===d.getUTCMonth()&&now.getUTCDate()<d.getUTCDate())age--;
  return age;
}
export function ageInGame(identity,minutes,day=15){
  const date=new Date(Date.UTC(2027,2,day+Math.floor(minutes/1440))).toISOString().slice(0,10);
  return ageOn(identity.birthDate,date);
}
export function createPlayerProfile(raw={}){
  const country=choice(raw.country,Object.keys(REGIONS),'Uruguay');
  const region=REGIONS[country];
  const birthDate=ageOn(raw.birthDate)===12?raw.birthDate:'2014-10-15';
  return {
    firstName:clean(raw.firstName,'Mateo',24),lastName:clean(raw.lastName,'Fernández',24),nickname:clean(raw.nickname,'',24),
    gender:choice(raw.gender,['masculino','femenino','no binario'],'masculino'),
    country,city:choice(raw.city,region.cities,region.cities[0]),birthDate,
    height:numeric(raw.height,135,185,153),weight:numeric(raw.weight,30,90,46),
    build:choice(raw.build,APPEARANCE.build,'media'),skin:choice(raw.skin,APPEARANCE.skin,'media'),
    eyes:choice(raw.eyes,APPEARANCE.eyes,'marrones'),hair:choice(raw.hair,APPEARANCE.hair,'castaño'),
    style:choice(raw.style,APPEARANCE.style,'corto'),face:choice(raw.face,APPEARANCE.face,'ovalado'),
    clothing:choice(raw.clothing,APPEARANCE.clothing,'club'),morphs:validateMorphs(raw.morphs),
    foot:choice(raw.foot,['derecha','izquierda'],'derecha'),position:choice(raw.position,POSITIONS,'Delantero'),
    favoriteClub:choice(raw.favoriteClub,region.clubs,region.clubs[0]),
    formativeClub:choice(raw.formativeClub,region.clubs,region.clubs[0]),
    family:{income:choice(raw.family?.income,FAMILY.income,'media'),presence:choice(raw.family?.presence,FAMILY.presence,'presente'),support:choice(raw.family?.support,FAMILY.support,'comprensiva')},
    talent:choice(raw.talent,['incipiente','equilibrado','destacado'],'equilibrado'),
    personality:choice(raw.personality,PERSONALITIES,'resiliente'),
    lifeDifficulty:choice(raw.lifeDifficulty,['accesible','realista','extrema'],'realista')
  };
}
export function randomPlayerProfile(random=Math.random){
  const pick=options=>options[Math.min(options.length-1,Math.floor(Math.max(0,Math.min(.999999,random()))*options.length))];
  const country=pick(Object.keys(REGIONS)),region=REGIONS[country];
  const birth=new Date(Date.UTC(2014,2,16+Math.floor(random()*365))).toISOString().slice(0,10);
  return createPlayerProfile({firstName:pick(['Mateo','Lucía','Valentina','Santiago','Emilia','Tomás']),lastName:pick(['Fernández','Pereira','Gómez','Silva','Rodríguez']),nickname:pick(['','La Joya','El Rayo','La Zurda']),gender:pick(['masculino','femenino','no binario']),country,city:pick(region.cities),birthDate:birth,height:145+Math.floor(random()*29),weight:37+Math.floor(random()*23),build:pick(APPEARANCE.build),skin:pick(APPEARANCE.skin),eyes:pick(APPEARANCE.eyes),hair:pick(APPEARANCE.hair),style:pick(APPEARANCE.style),face:pick(APPEARANCE.face),clothing:pick(APPEARANCE.clothing),morphs:Object.fromEntries(MORPH_KEYS.map(key=>[key,Math.round(random()*65)/100])),foot:pick(['derecha','izquierda']),position:pick(POSITIONS),favoriteClub:pick(region.clubs),formativeClub:pick(region.clubs),family:{income:pick(FAMILY.income),presence:pick(FAMILY.presence),support:pick(FAMILY.support)},talent:pick(['incipiente','equilibrado','destacado']),personality:pick(PERSONALITIES),lifeDifficulty:pick(['accesible','realista','extrema'])});
}
export function createPlayerOrigin(profile,random=Math.random){
  const p=createPlayerProfile(profile),income={humilde:95,media:500,adinerada:2500}[p.family.income];
  const present=p.family.presence==='presente',support=p.family.support==='comprensiva';
  const talent={incipiente:6,equilibrado:10,destacado:15}[p.talent];
  return {money:income,school:present?55:42,family:present?(support?65:38):(support?30:12),
    discipline:p.personality==='disciplinada'?62:50,fitness:p.position==='Defensor'?44:p.build==='robusta'?43:40,
    motivation:(support?65:48)+(p.favoriteClub===p.formativeClub?3:0),stress:present?(support?17:33):(support?38:52),
    technique:talent+(p.position==='Mediocampista'?2:0),reputation:10,
    // Hidden from the creator; private career ceiling influences gains, never guarantees success.
    potential:Math.max(35,Math.min(94,Math.round(53+talent*1.4+(random()-.5)*24)))};
}
