import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONS, createPlayerProfile, randomPlayerProfile, createPlayerOrigin, ageOn, ageInGame } from '../src/player-creator.js';
import { createCareer, createTraining, finishTraining, advanceWeek, decodeSave } from '../src/core.js';
import { careerAction } from '../src/life.js';
import { createSaveStore, decodeGameSave } from '../src/persistence.js';
import { createMatch } from '../src/match.js';
import { createRenderer } from '../src/render.js';

test('editor validates 12-year-old birth date, regions and every appearance field',()=>{
  const p=createPlayerProfile({firstName:' Lucía ',lastName:'Gómez',nickname:'La Zurda',gender:'femenino',country:'Argentina',city:'Rosario',birthDate:'2014-12-01',height:162,weight:50,build:'delgada',skin:'oscura',eyes:'verdes',hair:'negro',style:'largo',face:'angular',clothing:'casual',foot:'izquierda',position:'Mediocampista',favoriteClub:'Boca Juniors',formativeClub:'Racing',family:{income:'humilde',presence:'ausente',support:'poco comprometida'},talent:'destacado',personality:'disciplinada',lifeDifficulty:'extrema'});
  assert.equal(p.firstName,'Lucía');assert.equal(p.birthDate,'2014-12-01');
  assert.equal(p.family.income,'humilde');assert.equal(p.skin,'oscura');
  assert.equal(ageOn(p.birthDate),12);assert.equal(ageOn('2013-01-01'),14);
  assert.equal(ageOn('2014-02-30'),NaN);
  assert.equal(ageInGame(p,480,15),12);
  assert.equal(createPlayerProfile({...p,birthDate:'2013-01-01',city:'inexistente',height:1000}).birthDate,'2014-10-15');
  assert.equal(createPlayerProfile({...p,country:'Uruguay',formativeClub:'Racing'}).formativeClub,'Peñarol');
  assert.equal(REGIONS.Argentina.clubs.includes(p.favoriteClub),true);
});

test('origin outcomes affect economy, family action, growth and hidden potential',()=>{
  const harsh=createPlayerProfile({country:'Uruguay',family:{income:'humilde',presence:'ausente',support:'poco comprometida'},talent:'incipiente',personality:'disciplinada'});
  const easy=createPlayerProfile({family:{income:'adinerada',presence:'presente',support:'comprensiva'},talent:'destacado',favoriteClub:'Peñarol',formativeClub:'Peñarol'});
  const a=createPlayerOrigin(harsh,()=>.5),b=createPlayerOrigin(easy,()=>.5);
  assert.equal(a.money,95);assert.equal(b.money,2500);assert.ok(a.family<b.family);
  assert.ok(a.stress>b.stress);assert.ok(a.technique<b.technique);assert.ok(a.potential<b.potential);
  const career=createCareer(harsh,()=>.5),state={age:12,minutes:480,day:15,identity:harsh,energy:100};
  assert.equal(career.discipline,62);
  assert.match(careerAction(state,career,'family'),/no está disponible/);
  career.technique=career.potential-1;
  const training={...createTraining(),completed:true,goals:10};finishTraining(training,career);
  assert.equal(career.technique,career.potential);
  const supportive=createCareer(easy,()=>.5),player={age:12,minutes:480,day:15,identity:easy,energy:100};
  careerAction(player,supportive,'family');assert.ok(supportive.family>b.family);
});

test('profile and hidden potential survive versioned saves; legacy ages remain valid',()=>{
  const identity=createPlayerProfile({firstName:'Valentina',lastName:'Pereira',country:'Argentina',city:'Córdoba',birthDate:'2014-07-02',family:{income:'humilde',presence:'presente',support:'comprensiva'}});
  const baseState={name:'Valentina Pereira',country:'Argentina',club:'Racing',identity,age:12,x:0,z:0,yaw:0,energy:100,hunger:0,minutes:480,goals:0,money:95,day:15};
  const initial={state:baseState,ball:{x:0,z:0,y:.22,vx:0,vz:0,vy:0},career:createCareer(identity,()=>.75),match:createMatch(),training:createTraining()};
  const map=new Map(),store=createSaveStore({getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)});
  store.write(2,initial);
  const restored=decodeGameSave(store.read(2),initial);
  assert.equal(restored.state.identity.city,'Córdoba');assert.equal(restored.state.identity.birthDate,'2014-07-02');
  assert.equal(restored.career.potential,initial.career.potential);
  const legacy=JSON.stringify({version:2,state:{...baseState,age:20,identity:undefined},ball:initial.ball,career:createCareer()});
  const old=decodeSave(legacy,baseState,initial.ball);
  assert.equal(old.state.identity,undefined);assert.equal(old.state.age,20);
  const advanced={...baseState,minutes:480},seasonCareer=createCareer(identity,()=>.5);
  for(let i=0;i<53;i++)advanceWeek(advanced,seasonCareer);
  assert.equal(advanced.age,13);
});

test('the creator viewport draws the shared 3D character without world objects',()=>{
  let draws=0;const gl=new Proxy({}, {get:(_,key)=>key==='getShaderParameter'||key==='getProgramParameter'?()=>true:key==='drawArrays'?()=>{draws++}:()=>({})});
  const canvas={clientWidth:320,clientHeight:400,getContext:()=>gl};
  const renderer=createRenderer(canvas,{preview:true});
  assert.equal(renderer.buildings.length,0);
  const identity=createPlayerProfile({skin:'oscura',hair:'rubio',height:170});
  const frame={state:{identity,club:'Peñarol',minutes:480},ball:{},yaw:0,pitch:0,cameraMode:0,training:{},match:{},keeper:{},homeKeeper:{},steps:0,velocity:0,kickAnim:0};
  renderer.drawFrame(16,frame);const first=draws;frame.yaw=Math.PI*1.5;renderer.drawFrame(32,frame);
  assert.ok(first>10);assert.equal(draws,first*2);
});
