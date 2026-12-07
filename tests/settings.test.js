import test from 'node:test';
import assert from 'node:assert/strict';
import { createSettingsStore, validateSettings, presetSettings, PRESETS, DEFAULT_SETTINGS, SETTINGS_KEY } from '../src/settings.js';
import { createMatch, advanceMatch } from '../src/match.js';
import { createCareer, createTraining } from '../src/core.js';
import { createSaveStore, decodeGameSave } from '../src/persistence.js';
import { moveOpponent } from '../src/ai.js';
import { createRenderer } from '../src/render.js';
import { createEventBus } from '../src/architecture/event-bus.js';
import { createAudioSystem } from '../src/audio.js';
import { createInputState, bindKeyboard } from '../src/input.js';

test('preferences validate hostile storage, migrate v1 and persist across sessions',()=>{
  const data=new Map([['futbol-real-settings-v1',JSON.stringify({quality:'high',volume:33,motion:'reduced'})]]);
  const storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
  let store=createSettingsStore(storage);
  assert.equal(store.current.scale,1.5);assert.equal(store.current.master,33);
  store.set({...store.current,preset:'ultra',fps:120,bindings:{...store.current.bindings,shoot:'KeyR'}});
  store=createSettingsStore(storage);
  assert.equal(store.current.bindings.shoot,'KeyR');assert.equal(store.current.fps,120);
  assert.equal(JSON.parse(data.get(SETTINGS_KEY)).preset,'ultra');
  assert.equal(validateSettings({fps:Infinity,scale:-2,bindings:{shoot:'KeyQ'}}).fps,60);
  assert.equal(validateSettings({bindings:{...DEFAULT_SETTINGS.bindings,shoot:'KeyQ'}}).bindings.shoot,'Space');
  assert.deepEqual(presetSettings(DEFAULT_SETTINGS,'low').distance,PRESETS.low.distance);
  store.reset();assert.equal(createSettingsStore(storage).current.master,50);
  data.set(SETTINGS_KEY,'broken JSON');assert.equal(createSettingsStore(storage).current.master,50);
});

test('duration and opponent challenge change actual match rules without modifying past saves',()=>{
  const short=createMatch(60),long=createMatch(300);
  assert.equal(short.remaining,60);assert.equal(long.remaining,300);
  short.active=true;short.remaining=31;
  advanceMatch(short,{x:0,z:0,y:.22,vx:0,vz:0},{x:0,z:0},1);
  assert.equal(short.period,2);
  const slow={x:0,z:0,baseX:0,baseZ:0},fast={...slow};
  moveOpponent(slow,{x:10,z:0},1,true,2.1);
  moveOpponent(fast,{x:10,z:0},1,true,3.7);
  assert.ok(fast.x>slow.x);
  const data=new Map(),store=createSaveStore({getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)});
  const defaults={state:{name:'Emi',country:'Uruguay',club:'Peñarol',age:12,x:0,z:0,yaw:0,energy:100,hunger:0,minutes:480,goals:0,money:500,day:15},ball:{x:0,z:0,y:.22,vx:0,vz:0,vy:0},career:createCareer(),match:createMatch(),training:createTraining()};
  const saved={...defaults,match:createMatch(300)};saved.match.active=true;saved.match.remaining=220;
  store.write(1,saved);
  const restored=decodeGameSave(store.read(1),defaults);
  assert.equal(restored.match.totalDuration,300);assert.equal(restored.match.remaining,220);
});

test('renderer scale and distance change WebGL viewport and visible draw count',()=>{
  let draws=0,viewport=[];
  const gl=new Proxy({}, {get:(_,key)=>key==='getShaderParameter'||key==='getProgramParameter'?()=>true:key==='drawArrays'?()=>{draws++}:key==='viewport'?(_,__,w,h)=>{viewport=[w,h]}:()=>({})});
  const canvas={clientWidth:800,clientHeight:600,getContext:()=>gl};
  const renderer=createRenderer(canvas);
  const state={name:'X',minutes:480,x:0,z:0,yaw:0};
  const args={state,ball:{x:0,z:0,y:.22,vx:0,vz:0,vy:0},yaw:0,pitch:.3,cameraMode:0,training:createTraining(),match:createMatch(),keeper:{x:0,z:31},homeKeeper:{x:0,z:-31},steps:0,velocity:0,kickAnim:0,career:createCareer()};
  renderer.setPixelRatio(.5);renderer.setRenderDistance(40);renderer.drawFrame(16,args);
  const near=draws;assert.deepEqual(viewport,[400,300]);
  renderer.setPixelRatio(1);renderer.setRenderDistance(220);renderer.drawFrame(32,args);
  assert.deepEqual(viewport,[800,600]);assert.ok(draws-near>near);
  assert.throws(()=>renderer.setRenderDistance(400),RangeError);
});

test('audio master/effects mute without creating context; remapped key calls gameplay action',()=>{
  const bus=createEventBus();let created=0,shots=0;
  const audio=createAudioSystem(bus,{contextFactory:()=>{created++;return null}});
  audio.setVolume(0);bus.emit('football:kick',{power:15});assert.equal(created,0);
  audio.setVolume(1);audio.setEffects(0);bus.emit('football:goal',{});assert.equal(created,0);
  audio.setEffects(1);bus.emit('football:goal',{});assert.equal(created,1);
  const listeners={},target={addEventListener:(name,fn)=>listeners[name]=fn};
  const {keys}=createInputState();
  bindKeyboard(target,keys,{started:()=>true,paused:()=>false,bindings:()=>({...DEFAULT_SETTINGS.bindings,shoot:'KeyR'}),phone(){},kick(){shots++},camera(){},interact(){},tackle(){},blur(){}});
  listeners.keydown({code:'KeyR',target:{matches:()=>false},repeat:false,preventDefault(){}});
  assert.equal(shots,1);
  audio.dispose();
});
