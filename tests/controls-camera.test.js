import test from 'node:test';
import assert from 'node:assert/strict';
import {cameraPose,createFreeCamera} from '../src/camera.js';
import {createDeviceTracker,gamepadKind,readGamepad,movementIntent,CONTROL_PROFILES,bindKeyboard,createInputState} from '../src/input.js';
import {createSettingsStore,validateSettings,DEFAULT_SETTINGS} from '../src/settings.js';

test('third person avoids building geometry, first person looks ahead, FOV and free camera stay bounded',()=>{
  const state={x:0,z:0},wall={x:0,z:3,w:3,d:1,h:5};
  const third=cameraPose({state,yaw:0,cameraMode:0,buildings:[wall],fov:85});
  assert.ok(third.eye[2]<2.5,JSON.stringify(third));assert.equal(third.fov,85);
  const first=cameraPose({state,yaw:0,cameraMode:1});assert.deepEqual(first.eye,[0,1.48,0]);assert.ok(first.target[2]<0);
  const follow=cameraPose({state,cameraMode:2});assert.ok(follow.eye[1]>10);
  const free=createFreeCamera();free.reset(state,0,.3);const previous=free.position;free.step(.2,{z:-1,up:1},0);
  assert.ok(free.position.z<previous.z);assert.ok(free.position.y>previous.y);
  const view=cameraPose({state,cameraMode:3,free:free.position,fov:200});assert.equal(view.fov,100);assert.equal(view.eye[2],free.position.z);
  const near=free.position;free.step(.1,{x:1},0,[{x:near.x+.7,z:near.z,w:1,d:1,h:9}]);assert.equal(free.position.x,near.x);
});

test('radial deadzone, device handoff, remapped movement and profile contracts',()=>{
  assert.equal(gamepadKind('Sony DualSense Wireless Controller'),'playstation');
  assert.equal(gamepadKind('Xbox 360 Controller'),'xbox');assert.equal(gamepadKind('Generic USB'),'generic');
  const gp={axes:[.1,.1,.7,0],buttons:[{pressed:true},{value:0}]};
  const quiet=readGamepad(gp,.2);assert.deepEqual(quiet.move,{x:0,z:0});assert.ok(quiet.look.x>.5);assert.equal(quiet.buttons[0],true);
  const tracker=createDeviceTracker();tracker.connect(gp.id);tracker.use('generic');tracker.use('touch');assert.equal(tracker.active,'touch');tracker.disconnect();assert.equal(tracker.active,'touch');
  const keys=new Set(['KeyI','ShiftRight']);assert.deepEqual(movementIntent(keys,{x:0,z:0,run:false},{x:0,z:0,run:false},{up:'KeyI',run:'ShiftRight'}),{x:0,z:-1,run:true});
  assert.ok(CONTROL_PROFILES.driving.includes('steer'));assert.ok(CONTROL_PROFILES.football.includes('shoot'));
});

test('remapped jump and FOV persist; legacy preferences keep remapped actions',()=>{
  const storage=new Map(),adapter={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
  let settings=createSettingsStore(adapter);settings.set({...settings.current,fov:90,bindings:{...settings.current.bindings,jump:'KeyL'},pad:{...settings.current.pad,jump:5}});
  settings=createSettingsStore(adapter);assert.equal(settings.current.fov,90);assert.equal(settings.current.bindings.jump,'KeyL');assert.equal(settings.current.pad.jump,5);
  assert.equal(validateSettings({fov:130}).fov,60);
  assert.equal(validateSettings({bindings:{...DEFAULT_SETTINGS.bindings,up:'KeyI'}}).bindings.up,'KeyI');
  assert.equal(validateSettings({bindings:{shoot:'KeyR'}}).bindings.shoot,'KeyR');
  const listeners={},target={addEventListener:(name,fn)=>listeners[name]=fn},input=createInputState();let jumped=0;
  bindKeyboard(target,input.keys,{started:()=>true,paused:()=>false,bindings:()=>settings.current.bindings,kick(){},camera(){},interact(){},tackle(){},phone(){},jump(){jumped++},blur(){}});
  listeners.keydown({code:'KeyL',target:{matches:()=>false},repeat:false,preventDefault(){}});assert.equal(jumped,1);
  listeners.keydown({code:'KeyJ',target:{matches:()=>false},repeat:false,preventDefault(){}});assert.equal(jumped,1);
});
