import test from 'node:test';
import assert from 'node:assert/strict';
import { createCareerStore, createSaveSyncPort, decodeEnvelope } from '../src/save-management.js';
import { createSaveStore, decodeGameSave } from '../src/persistence.js';
import { createCareer, finishCareerMatch } from '../src/core.js';
import { createMatch } from '../src/match.js';

function fixture(){
  const map=new Map(),storage={getItem:key=>map.get(key)||null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};
  const defaults={state:{name:'Emi',country:'Uruguay',club:'Peñarol',age:12,x:0,z:10,energy:100,hunger:0,minutes:480,goals:0,money:500,day:15},ball:{x:0,z:6,y:.22,vx:0,vz:0,vy:0}};
  const validator=raw=>decodeGameSave(raw,defaults);
  let clock=Date.parse('2026-12-08T12:00:00.000Z');
  const legacy=createSaveStore(storage),store=createCareerStore(storage,{legacyStore:legacy,validateGame:validator,now:()=>new Date(clock)});
  const game={version:3,...defaults,career:createCareer(),match:createMatch(),training:{active:false},yaw:0,cameraMode:0};
  return {map,storage,legacy,store,game,advance:()=>clock+=60_000};
}

test('three named slots persist independent state, playtime, settings and future domain collections',()=>{
  const {store,game,advance}=fixture();
  game.career.inventory=[{id:'boots',quantity:1}];game.career.contracts=[{id:'junior',wage:40}];
  game.career.relationships={ana:{bond:5}};game.career.calendarEvents=[{id:'training',day:3}];
  store.write(1,game,{name:'La carrera de Emi',playSeconds:65,settings:{master:30}});
  advance();store.write(2,{...game,state:{...game.state,name:'Luna',money:200}},{name:'Otra carrera',playSeconds:400});
  assert.equal(store.list()[0].meta.name,'La carrera de Emi');
  assert.equal(store.list()[1].meta.playSeconds,400);
  assert.equal(store.list()[2].status,'empty');
  assert.equal(store.inspect(1).settings.master,30);
  assert.deepEqual(decodeGameSave(store.read(1),game).career.inventory,[{id:'boots',quantity:1}]);
  assert.deepEqual(decodeGameSave(store.read(1),game).career.contracts,[{id:'junior',wage:40}]);
  assert.deepEqual(decodeGameSave(store.read(1),game).career.relationships,{ana:{bond:5}});
  assert.deepEqual(decodeGameSave(store.read(1),game).career.calendarEvents,[{id:'training',day:3}]);
  assert.equal(store.inspect(2).game.state.name,'Luna');
  store.rename(1,'Nueva historia');assert.equal(store.metadata(1).meta.name,'Nueva historia');
});

test('v1 and v3 older saves migrate on first write without destroying old bytes',()=>{
  const {map,legacy,store,game}=fixture();
  map.set('futbol-real-v01',JSON.stringify({state:game.state,ball:game.ball,career:game.career}));
  assert.equal(store.inspect(1).source,'legacy');
  store.write(1,decodeGameSave(store.read(1),game));
  assert.equal(store.inspect(1).source,'v4');assert.ok(map.has('futbol-real-v01'));
  legacy.write(2,game);assert.equal(store.inspect(2).source,'legacy');
  store.write(2,decodeGameSave(store.read(2),game));
  assert.ok(map.has('futbol-real-v03-2'));
});

test('corrupt primary can recover from backup, damaged import never overwrites occupied slot',()=>{
  const {map,store,game}=fixture();
  store.write(1,game,{name:'Inicial'});
  game.state.money=720;store.write(1,game,{name:'Actualizado'});
  const good=store.exportSlot(1);
  map.set(store.key(1),'{roto');
  assert.equal(store.inspect(1).status,'recoverable');
  assert.equal(store.inspect(1).game.state.money,500);
  store.recover(1);assert.equal(store.inspect(1).status,'valid');
  assert.throws(()=>store.importSlot(1,good),/ocupado/);
  map.set(store.key(3),'corrupto');
  assert.equal(store.inspect(3).status,'corrupt');
  assert.throws(()=>store.importSlot(3,good),/ocupado/);
  assert.throws(()=>decodeEnvelope(good.replace('Actualizado','Manipulado')),/Integridad/);
  assert.throws(()=>store.importSlot(2,'{roto'),/JSON corrupto/);
  assert.equal(store.inspect(2).status,'empty');
});

test('export/import then deletion remove all representations, sync port uses explicit transport',async()=>{
  const {map,store,game}=fixture();
  store.write(1,game,{name:'Portable',playSeconds:88});
  const portable=store.exportSlot(1);
  store.importSlot(2,portable);
  assert.equal(store.metadata(2).meta.name,'Portable');
  let remote;const sync=createSaveSyncPort(store,{upload:async(_,json)=>remote=json,download:async()=>remote});
  await sync.push(1);await sync.pull(3);assert.equal(store.metadata(3).meta.playSeconds,88);
  map.set('futbol-real-v03',JSON.stringify(game));
  store.remove(1);assert.equal(store.metadata(1).status,'empty');
  assert.equal(map.has('futbol-real-v03'),false);
});

test('reloaded finished match grants a career result only once',()=>{
  const {store,game}=fixture();const match=createMatch();match.active=false;match.finished=true;match.home=2;match.away=1;
  game.match=match;finishCareerMatch(match,game.career,game.state);store.write(1,game);
  for(let i=0;i<2;i++){const loaded=decodeGameSave(store.read(1),game);assert.equal(loaded.career.matches,1);assert.equal(finishCareerMatch(loaded.match,loaded.career,loaded.state),false)}
});
