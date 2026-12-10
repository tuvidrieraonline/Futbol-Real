// Integration harness for UI wiring and simulation, not a GPU/visual test.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import * as core from '../src/core.js';
import * as matchLogic from '../src/match.js';
import * as seasonLogic from '../src/season.js';
import { createRenderer } from '../src/render.js';
import { phoneView } from '../src/ui.js';
import { createAudioSystem } from '../src/audio.js';
import { MENU_ROUTES, createMenuNavigation } from '../src/menu.js';
import { createSettingsStore, presetSettings, DEFAULT_SETTINGS, KEY_CHOICES } from '../src/settings.js';
import { REGIONS, HUMAN_MORPHS, createPlayerProfile, randomPlayerProfile, ageInGame, ageOn } from '../src/player-creator.js';
import { createInputState, movementIntent, bindKeyboard, createDeviceTracker, readGamepad, gamepadKind } from '../src/input.js';
import { CAMERA_NAMES, cameraPose, createFreeCamera } from '../src/camera.js';
import { createEventBus } from '../src/architecture/event-bus.js';
import { createConfig } from '../src/architecture/config.js';
import { createGameState } from '../src/architecture/game-state.js';
import { createSceneManager } from '../src/architecture/scene-manager.js';
import { createSaveStore, decodeGameSave } from '../src/persistence.js';
import { createCareerStore } from '../src/save-management.js';

test('career starts, training pauses, finishes, saves and loads through UI handlers', () => {
  const storage=new Map(), listeners={}, elements=new Map();
  const gl=new Proxy({}, {get:(_,k)=>k==='getShaderParameter'||k==='getProgramParameter'?()=>true:()=>({})});
  function element(id) {
    if(!elements.has(id)) elements.set(id,{
      value:({nameInput:'Emi',country:'Uruguay',club:'Peñarol'})[id]||'',
      style:{},classList:{add(){},remove(){}},hidden:false,clientWidth:1280,clientHeight:720,
      addEventListener(){},querySelectorAll:()=>[],ownerDocument:{activeElement:null},setPointerCapture(){},getContext:()=>gl,replaceChildren(){},
      matches:()=>false,click(){this.onclick?.()},focus(){},
    });
    return elements.get(id);
  }
  const window={addEventListener:(name,fn)=>listeners[name]=fn};
  const context=vm.createContext({...core,...matchLogic,...seasonLogic,phoneView,createAudioSystem,MENU_ROUTES,createMenuNavigation,createSettingsStore,presetSettings,DEFAULT_SETTINGS,KEY_CHOICES,REGIONS,HUMAN_MORPHS,createPlayerProfile,randomPlayerProfile,ageInGame,ageOn,createRenderer,createInputState,movementIntent,bindKeyboard,createDeviceTracker,readGamepad,gamepadKind,CAMERA_NAMES,cameraPose,createFreeCamera,createEventBus,createConfig,createGameState,createSceneManager,createSaveStore,decodeGameSave,createCareerStore,window,
    document:{getElementById:element,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})},
    navigator:{getGamepads:()=>[]},performance:{now:()=>0},requestAnimationFrame(){},
    setTimeout:()=>0,clearTimeout(){},devicePixelRatio:1,
    localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k),removeItem:k=>storage.delete(k)}
  });
  const js=readFileSync(new URL('../src/game.js',import.meta.url),'utf8').replace(/^import .*?;\n/gm,'');
  vm.runInContext(js,context);
  element('play').click();
  assert.equal(window.futbolReal.snapshot().state.name,'Emi');
  element('training').click();
  assert.equal(window.futbolReal.snapshot().training.active,true);
  assert.equal(vm.runInContext('gameState.current.training===training && gameState.current.ball===ball',context),true);
  vm.runInContext('render(16)',context);
  element('phoneBtn').click();
  const remaining=window.futbolReal.snapshot().training.remaining;
  vm.runInContext('render(1000)',context);
  assert.equal(window.futbolReal.snapshot().training.remaining,remaining);
  element('closePhone').click();
  vm.runInContext('for(let i=0;i<14401;i++)simulate(STEP,{x:0,z:0,run:false})',context);
  assert.equal(window.futbolReal.snapshot().career.sessions,1);
  assert.ok(storage.has('futbol-real-v04'));
  element('load').click();
  assert.equal(window.futbolReal.snapshot().career.sessions,1);
  element('match').click();
  assert.equal(window.futbolReal.snapshot().match.active,true);
  assert.equal(vm.runInContext('gameState.current.match===match && gameState.current.ball===ball',context),true);
  element('save').click();
  element('load').click();
  assert.equal(window.futbolReal.snapshot().match.active,true);
  assert.equal(vm.runInContext('gameState.current.state===state && gameState.current.match===match',context),true);
  // A flagged teammate is restored by index, and the whistle only sounds at touch.
  vm.runInContext(`match.teammates[0].x=0;match.teammates[0].z=18;
    state.x=0;state.z=2;ball.x=0;ball.z=3;ball.y=.22;
    beginPass(match,ball,match.teammates[0]);save(true)`,context);
  element('load').click();
  assert.equal(window.futbolReal.snapshot().match.pendingOffside.receiverIndex,0);
  vm.runInContext(`ball.x=0;ball.z=18;match.possessionCooldown=0;
    match.opponents.forEach(o=>{o.x=17;o.z=-28});simulate(STEP,{x:0,z:0,run:false})`,context);
  assert.equal(window.futbolReal.snapshot().match.restartFor,'away');
  assert.equal(window.futbolReal.snapshot().ball.vz,0);
  element('load').click();
  assert.equal(window.futbolReal.snapshot().match.restartFor,'away');
  assert.equal(window.futbolReal.snapshot().match.pendingOffside,null);
  // A player tackle in their own box awards a rival penalty and persists the card.
  vm.runInContext(`match.restartFor=null;state.x=0;state.z=-26;
    ball.x=0;ball.z=-26;ball.y=.22;match.opponents[0].x=0;
    match.opponents[0].z=-26;velocity=4;tackle()`,context);
  assert.equal(window.futbolReal.snapshot().match.restartType,'penal');
  assert.equal(window.futbolReal.snapshot().match.cards.home.player.yellow,1);
  element('load').click();
  assert.equal(window.futbolReal.snapshot().match.cards.home.player.yellow,1);
  assert.equal(window.futbolReal.snapshot().match.restartFor,'away');
  vm.runInContext('ball.x=19;ball.z=0;ball.vx=ball.vz=0;simulate(STEP,{x:0,z:0,run:false})',context);
  assert.equal(window.futbolReal.snapshot().ball.x,18);
  vm.runInContext('for(let i=0;i<21601;i++)simulate(STEP,{x:0,z:0,run:false})',context);
  assert.equal(window.futbolReal.snapshot().match.finished,true);
  for(let week=0;week<52;week++) element('week').click();
  assert.equal(window.futbolReal.snapshot().career.seasonHistory.length,1);
  element('load').click();
  assert.equal(window.futbolReal.snapshot().career.season.number,2);
  assert.equal(window.futbolReal.snapshot().career.seasonHistory.length,1);
  listeners.blur();
  assert.equal(window.futbolReal.snapshot().paused,true);
});
