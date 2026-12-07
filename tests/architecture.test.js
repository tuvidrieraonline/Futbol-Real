import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { createEventBus } from '../src/architecture/event-bus.js';
import { createConfig } from '../src/architecture/config.js';
import { createSceneManager } from '../src/architecture/scene-manager.js';
import { createGameState } from '../src/architecture/game-state.js';
import { createSaveStore, decodeGameSave } from '../src/persistence.js';
import { createCareer, createTraining } from '../src/core.js';
import { createMatch } from '../src/match.js';
import { spend, earn } from '../src/economy.js';
import { createInputState, movementIntent } from '../src/input.js';
import { validateCommand } from '../src/multiplayer.js';
import { createAudioSystem } from '../src/audio.js';
import { createRenderer } from '../src/render.js';

const initial=()=>({state:{name:'Emi',country:'Uruguay',club:'Peñarol',age:12,x:0,z:0,yaw:0,energy:100,hunger:0,minutes:480,goals:0,money:500,day:15},ball:{x:0,z:0,y:.22,vx:0,vz:0,vy:0},career:createCareer(),match:createMatch(),training:createTraining(),keeper:{x:0,z:30.9,speed:3.1},homeKeeper:{x:0,z:-30.9,speed:3.1},yaw:0,cameraMode:0,lastTouch:'home'});

test('event bus isolates delivery and scenes reject invalid transitions',()=>{
  const events=createEventBus(),seen=[];
  events.once('match:finished',x=>seen.push(x.home));
  events.emit('match:finished',{home:2});events.emit('match:finished',{home:3});
  assert.deepEqual(seen,[2]);
  const scene=createSceneManager({events});
  assert.equal(scene.paused,true);
  assert.throws(()=>scene.transition('match'),/Cannot transition/);
  scene.transition('world');scene.setOverlay('phone');
  assert.equal(scene.paused,true);
  scene.setOverlay(null);scene.transition('training');
  assert.equal(scene.paused,false);
  scene.transition('world');
  assert.equal(scene.current,'world');
});

test('single root replaces loaded state and rejects partial updates atomically',()=>{
  const events=createEventBus(),revisions=[];
  events.on('state:replaced',x=>revisions.push(x.revision));
  const game=createGameState(initial(),events),root=game.current;
  const first=game.snapshot();first.state.name='Another';
  assert.equal(root.state.name,'Emi');
  assert.throws(()=>game.update(draft=>{draft.state=null}),/Missing|Mutation removed/);
  assert.equal(root.state.name,'Emi');
  game.update(draft=>{draft.state.money-=25});
  assert.equal(root.state.money,475);
  const loaded=initial();loaded.state.name='Continuada';
  game.replace(loaded);
  assert.strictEqual(game.current,root);
  assert.strictEqual(root.state,loaded.state);
  assert.deepEqual(revisions,[2]);
});

test('save slots keep version 3 and migrate old slot one through validation',()=>{
  const data=new Map(),storage={getItem:key=>data.get(key)||null,setItem:(key,value)=>data.set(key,value)};
  const saves=createSaveStore(storage);
  assert.throws(()=>saves.key(4),/slot/);
  saves.write(2,initial());
  assert.equal(saves.has(1),false);assert.equal(saves.has(2),true);
  const decoded=decodeGameSave(saves.read(2),initial());
  assert.equal(decoded.state.name,'Emi');
  assert.equal(decoded.match.active,false);
  assert.equal(JSON.parse(data.get(saves.key(2))).version,3);
  data.set('futbol-real-v02',JSON.stringify({version:2,state:initial().state,ball:initial().ball,career:createCareer()}));
  assert.equal(saves.has(1),true);
  assert.equal(decodeGameSave(saves.read(1),initial()).career.matches,0);
});

test('config, input, economy and future command boundary validate actual state',()=>{
  const config=createConfig({graphics:{maxPixelRatio:2}});
  assert.equal(config.graphics.maxPixelRatio,2);
  assert.throws(()=>createConfig({save:{slots:4}}),/Save config/);
  const input=createInputState();input.keys.add('KeyW');input.touch.x=.2;
  assert.deepEqual(movementIntent(input.keys,input.touch,{x:0,z:0,run:false}),{x:.2,z:-1,run:false});
  const state=initial().state,career=createCareer();
  assert.equal(spend(state,career,25),true);earn(state,career,80);
  assert.deepEqual([state.money,career.expenses,career.earnings],[555,25,80]);
  assert.equal(spend(state,career,1000),false);
  assert.equal(validateCommand({version:1,sequence:1,playerId:'p1',action:'pass'}).action,'pass');
  assert.throws(()=>validateCommand({version:1,sequence:-1,playerId:'p1',action:'pass'}),/sequence/);
});

test('audio port handles unavailable output without affecting simulation',()=>{
  const events=createEventBus();let called=0;
  const audio=createAudioSystem(events,{contextFactory:()=>{called++;return null}});
  events.emit('football:kick',{power:7});
  assert.equal(called,1);
  audio.dispose();events.emit('football:goal',{});
  assert.equal(called,1);
});

test('render reads live world state but never advances simulation or changes it',()=>{
  const gl=new Proxy({}, {get:(_,key)=>key==='getShaderParameter'||key==='getProgramParameter'?()=>true:()=>({})});
  const canvas={getContext:()=>gl,clientWidth:800,clientHeight:600};
  const renderer=createRenderer(canvas),state=initial();
  const before=JSON.stringify(state);
  renderer.drawFrame(16,{...state,pitch:.3,steps:0,velocity:0,kickAnim:0});
  assert.equal(JSON.stringify(state),before);
  assert.ok(renderer.buildings.length>0);
  assert.ok(canvas.width>0);
});

test('all local ES module imports resolve and the dependency graph is acyclic',()=>{
  const root=resolve('src'),files=[];
  const walk=dir=>{for(const entry of readdirSync(dir,{withFileTypes:true})){const path=join(dir,entry.name);if(entry.isDirectory())walk(path);else if(entry.name.endsWith('.js'))files.push(path)}};
  walk(root);
  const graph=new Map(files.map(file=>[file,[...readFileSync(file,'utf8').matchAll(/from ['"](\.{1,2}\/[^'"]+)['"]/g)].map(([,path])=>resolve(dirname(file),path))]));
  const seen=new Set(),active=new Set();
  const visit=file=>{assert.ok(graph.has(file),`Missing module ${file}`);assert.ok(!active.has(file),`Circular import ${file}`);if(seen.has(file))return;active.add(file);for(const dep of graph.get(file))visit(dep);active.delete(file);seen.add(file)};
  for(const file of files)visit(file);
  assert.equal(files.length>=15,true);
});
