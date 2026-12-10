// DOM/event integration without a browser binary. The WebGL methods are inert;
// state changes and button handlers are real game code.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import * as core from '../src/core.js';
import * as match from '../src/match.js';
import * as season from '../src/season.js';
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

const gameCode=readFileSync(new URL('../src/game.js',import.meta.url),'utf8').replace(/^import .*?;\n/gm,'');
function openGame(storage) {
  const elements=new Map(), listeners={},documentState={activeElement:null};
  const menuButtons=Object.keys(MENU_ROUTES).map(route=>'route-'+route);
  const apps=['career','season','life','messages','calendar','bank','stats'];
  const actions=['school','family','rest','eat','drink','gym','work'];
  const gl=new Proxy({}, {get:(_,key)=>key==='getShaderParameter'||key==='getProgramParameter'?()=>true:()=>({})});
  const element=id=>{
    if(!elements.has(id))elements.set(id,{
      id,value:({nameInput:'Mateo Fernández',country:'Uruguay',club:'Peñarol',slot:'1'})[id]||'',
      options:[],style:{},classList:{add(){},remove(){}},hidden:id==='phone',
      clientWidth:1280,clientHeight:720,disabled:false,dataset:{},
      addEventListener(name,callback){(this.listeners??={})[name]=callback},querySelectorAll:selector=>id==='start'&&selector==='[data-menu]'?menuButtons.map(element):id==='start'?menuButtons.map(element):[],ownerDocument:documentState,setPointerCapture(){},getContext:()=>gl,
      replaceChildren(...options){this.options=options;this.value=options[0]?.textContent||''},
      matches:()=>false,closest:()=>null,click(){if(!this.disabled){this.listeners?.click?.();this.onclick?.()}},focus(){documentState.activeElement=this}
    });
    return elements.get(id);
  };
  for(const route of Object.keys(MENU_ROUTES))element('route-'+route).dataset.menu=route;
  for(const app of apps)element('app-'+app).dataset.app=app;
  for(const action of actions)element('life-'+action).dataset.life=action;
  const context=vm.createContext({...core,...match,...season,phoneView,createAudioSystem,MENU_ROUTES,createMenuNavigation,createSettingsStore,presetSettings,DEFAULT_SETTINGS,KEY_CHOICES,REGIONS,HUMAN_MORPHS,createPlayerProfile,randomPlayerProfile,ageInGame,ageOn,createRenderer,createInputState,movementIntent,bindKeyboard,createDeviceTracker,readGamepad,gamepadKind,CAMERA_NAMES,cameraPose,createFreeCamera,createEventBus,createConfig,createGameState,createSceneManager,createSaveStore,decodeGameSave,createCareerStore,
    window:{addEventListener:(event,fn)=>listeners[event]=fn},
    document:{...documentState,get activeElement(){return documentState.activeElement},getElementById:element,querySelectorAll:selector=>selector==='[data-app]'?apps.map(app=>element('app-'+app)):selector==='[data-life]'?actions.map(action=>element('life-'+action)):[],addEventListener(){},createElement:()=>({textContent:''})},
    navigator:{getGamepads:()=>[]},performance:{now:()=>0},requestAnimationFrame(){},
    setTimeout:()=>0,clearTimeout(){},devicePixelRatio:1,
    localStorage:{setItem:(key,value)=>storage.set(key,value),getItem:key=>storage.get(key)||null,removeItem:key=>storage.delete(key)}
  });
  vm.runInContext(gameCode,context);
  return {element,context,listeners,snapshot:()=>context.window.futbolReal.snapshot(),run:code=>vm.runInContext(code,context)};
}

test('all visible menu and phone options, neighborhood, season and save continuation', () => {
  const storage=new Map();
  let g=openGame(storage),el=g.element;
  el('load').click();
  assert.equal(g.snapshot().started,false);
  assert.match(el('toast').textContent,/No hay una partida guardada/);
  assert.equal(el('country').value,'Uruguay');
  assert.equal(el('club').value,'Peñarol');
  el('nameInput').value='Emi';
  el('country').value='Argentina';el('country').onchange();
  assert.deepEqual(el('club').options.map(option=>option.textContent),
    ['River Plate','Boca Juniors','Racing','Independiente','San Lorenzo']);
  el('club').value='River Plate';el('play').click();
  assert.equal(g.snapshot().state.name,'Emi');
  assert.equal(g.snapshot().state.country,'Argentina');
  assert.equal(g.snapshot().state.club,'River Plate');
  assert.ok(storage.has('futbol-real-v04'));
  el('cam').click();
  assert.equal(g.snapshot().cameraMode,1);
  el('reset').click();
  assert.ok(Math.hypot(g.snapshot().ball.x-g.snapshot().state.x,g.snapshot().ball.z-g.snapshot().state.z)<1.4);
  // Walk across the neighborhood, then use the interaction input at both facilities.
  g.run('yaw=0;for(let i=0;i<160;i++)simulate(.1,{x:-1,z:0,run:false})');
  assert.ok(g.snapshot().state.x < -40);
  const school=g.snapshot().career.school;
  g.run('interact()');
  assert.equal(g.snapshot().career.school,school+5);
  g.run('for(let i=0;i<100;i++)simulate(.1,{x:0,z:-1,run:false})');
  const family=g.snapshot().career.family;
  g.run('interact()');
  assert.equal(g.snapshot().career.family,family+5);
  el('phoneBtn').click();
  for(const [app,expected] of Object.entries({
    career:'Partidos:',season:'Temporada 1',life:'Elegí cómo usar tu tiempo',
    messages:'aún no permite responder',calendar:'Próximo rival: Academia Norte',bank:'Saldo personal',stats:'Hidratación:'
  })){
    el('app-'+app).click();
    assert.match(el('phoneBody').textContent,new RegExp(expected));
  }
  assert.match(el('phoneTitle').textContent,/Estado físico/);
  el('app-messages').click();
  assert.match(el('phoneTitle').textContent,/provisional/);
  el('app-life').click();
  const money=g.snapshot().state.money;
  el('life-eat').click();
  assert.equal(g.snapshot().state.money,money-25);
  el('app-life').click();el('life-drink').click();
  assert.equal(g.snapshot().state.money,money-30);
  el('app-life').click();el('life-gym').click();
  assert.equal(g.snapshot().career.fitness,43);
  el('app-life').click();el('life-work').click();
  assert.equal(g.snapshot().career.earnings,0,'work is age restricted at 12');
  el('app-life').click();el('life-rest').click();
  assert.equal(g.snapshot().state.energy,100);
  el('app-bank').click();
  assert.match(el('phoneBody').textContent,/Saldo personal: \$470/);
  el('app-stats').click();
  assert.match(el('phoneBody').textContent,/Condición: 43%/);
  el('closePhone').click();
  el('training').click();
  assert.equal(g.snapshot().training.active,true);
  g.run('for(let i=0;i<14401;i++)simulate(STEP,{x:0,z:0,run:false})');
  assert.equal(g.snapshot().career.sessions,1);
  el('match').click();
  assert.equal(g.snapshot().match.active,true);
  g.run('for(let i=0;i<21601;i++)simulate(STEP,{x:0,z:0,run:false})');
  assert.equal(g.snapshot().match.finished,true);
  assert.equal(g.snapshot().career.matches,1);
  el('phoneBtn').click();el('app-season').click();
  assert.match(el('phoneBody').textContent,/River Plate: 1 pts · 1 PJ/);
  el('closePhone').click();
  el('week').click();
  assert.equal(g.snapshot().career.season.number,1);
  for(let i=1;i<52;i++)el('week').click();
  assert.equal(g.snapshot().career.seasonHistory.length,1);
  el('phoneBtn').click();el('app-season').click();
  assert.match(el('phoneBody').textContent,/Temporada 2/);
  assert.match(el('phoneBody').textContent,/Temporada 1 · tabla final/);
  const seasonView=el('phoneBody').textContent;
  el('closePhone').click();el('save').click();
  g=openGame(storage);el=g.element;
  assert.equal(g.snapshot().started,false,'the saved game must not skip the initial menu');
  el('load').click();
  assert.equal(g.snapshot().started,true);
  assert.equal(g.snapshot().state.name,'Emi');
  assert.equal(g.snapshot().career.matches,1);
  assert.equal(g.snapshot().career.seasonHistory.length,1);
  el('phoneBtn').click();el('app-season').click();
  assert.equal(el('phoneBody').textContent,seasonView);
  el('closePhone').click();el('week').click();
  assert.equal(g.snapshot().career.seasonHistory.length,1);
  const newCareer=openGame(storage);
  assert.equal(newCareer.snapshot().started,false);
  newCareer.element('nameInput').value='Otra jugadora';
  newCareer.element('play').click();
  assert.equal(newCareer.snapshot().started,false,'existing save is protected');
  assert.match(newCareer.element('toast').textContent,/Ya existe una carrera/);
  newCareer.element('slot').value='2';
  newCareer.element('play').click();
  assert.equal(newCareer.snapshot().state.name,'Otra jugadora');
  assert.equal(newCareer.snapshot().career.matches,0);
  assert.ok(storage.has('futbol-real-v04-2'));
  const oldCareer=openGame(storage);
  oldCareer.element('load').click();
  assert.equal(oldCareer.snapshot().state.name,'Emi');
  const secondCareer=openGame(storage);
  secondCareer.element('slot').value='2';secondCareer.element('load').click();
  assert.equal(secondCareer.snapshot().state.name,'Otra jugadora');
});

test('stage 02 menu routes connect playable modes and label future dependencies',()=>{
  const storage=new Map(),g=openGame(storage),el=g.element;
  g.run("handleMenuRoute('continue')");
  assert.equal(g.snapshot().started,false);
  assert.match(el('menuStatus').textContent,/No hay una carrera/);
  for(const route of ['new','solo']){
    g.run(`handleMenuRoute('${route}')`);
    assert.equal(el('creatorForm').hidden,false);
    assert.equal(el('slotRow').hidden,false);
  }
  g.run("handleMenuRoute('load')");
  assert.equal(el('loadForm').hidden,false);
  el('nameInput').value='Emi';el('play').click();
  assert.equal(g.snapshot().state.name,'Emi');
  g.run('openMenu()');
  assert.equal(g.snapshot().scene,'menu');
  assert.equal(g.snapshot().paused,true);
  g.run("handleMenuRoute('profile')");
  assert.match(el('menuPanelBody').textContent,/Emi/);
  for(const route of ['friends','online']){
    g.run(`handleMenuRoute('${route}')`);
    assert.match(el('menuStatus').textContent,/TODAVÍA NO DISPONIBLE/);
    assert.equal(g.snapshot().scene,'menu');
  }
  for(const route of ['controls','credits']){
    g.run(`handleMenuRoute('${route}')`);
    assert.ok(el('menuPanelBody').textContent.length>20);
  }
  g.run("handleMenuRoute('settings')");
  assert.equal(el('settingsForm').hidden,false);
  el('graphicsQuality').value='low';el('masterVolume').value='35';el('motionMode').value='reduced';
  el('settingsApply').click();
  assert.equal(JSON.parse(storage.get('futbol-real-settings-v2')).master,35);
  assert.match(el('menuStatus').textContent,/guardados/);
  g.run("handleMenuRoute('training')");
  assert.equal(g.snapshot().training.active,true);
  assert.equal(g.snapshot().scene,'training');
  g.run('openMenu()');
  const remaining=g.snapshot().training.remaining;
  g.run('render(1000)');
  assert.equal(g.snapshot().training.remaining,remaining);
  g.run("handleMenuRoute('profile')");
  assert.match(el('menuPanelBody').textContent,/Emi/);
  el('menuResume').click();
  assert.equal(g.snapshot().scene,'training');
  g.run('openMenu()');
  g.run("handleMenuRoute('continue')");
  assert.equal(g.snapshot().state.name,'Emi');
  assert.equal(g.snapshot().training.active,false);
  g.run('openMenu()');
  g.run("handleMenuRoute('quick')");
  assert.equal(g.snapshot().match.active,true);
  assert.equal(g.snapshot().scene,'match');
  g.run('openMenu()');
  assert.equal(g.snapshot().scene,'menu');
  g.run('resumeGame()');
  assert.equal(g.snapshot().scene,'match');
  g.run('finishMatch()');
  assert.equal(g.snapshot().career.matches,0);
  g.run('openMenu()');
  g.run("handleMenuRoute('continue')");
  assert.equal(g.snapshot().state.name,'Emi');
  assert.equal(g.snapshot().career.matches,0);
  assert.equal(JSON.parse(storage.get('futbol-real-v04')).game.state.name,'Emi');
  g.run('openMenu()');g.run("handleMenuRoute('load')");el('load').click();
  assert.equal(g.snapshot().state.name,'Emi');
  assert.equal(g.snapshot().scene,'world');
  el('phoneBtn').click();el('phoneMenu').click();
  assert.equal(g.snapshot().scene,'menu');
  assert.equal(el('phone').hidden,true);
  g.run('backMenu()');
  assert.equal(g.snapshot().scene,'world');
});

test('stage 02 menu accepts pointer, keyboard and gamepad selection',()=>{
  const g=openGame(new Map()),el=g.element;
  el('route-settings').click();
  assert.equal(el('settingsForm').hidden,false);
  el('menuBack').click();
  el('route-continue').focus();
  el('start').listeners.keydown({key:'ArrowDown',preventDefault(){}});
  assert.equal(el('start').ownerDocument.activeElement.dataset.menu,'new');
  el('start').ownerDocument.activeElement.click();
  assert.equal(el('creatorForm').hidden,false);
  el('start').listeners.keydown({key:'Escape',preventDefault(){}});
  assert.equal(el('menuHome').hidden,false);
  g.run("navigator.getGamepads=()=>[{buttons:Array.from({length:16},(_,i)=>({pressed:i===13})),axes:[0,0,0,0]}];gamepad(.016)");
  assert.equal(el('start').ownerDocument.activeElement.dataset.menu,'new');
  g.run("navigator.getGamepads=()=>[{buttons:Array.from({length:16},(_,i)=>({pressed:i===0})),axes:[0,0,0,0]}];gamepad(.016)");
  assert.equal(el('creatorForm').hidden,false);
});

test('Continue remembers the last used save slot across a new instance',()=>{
  const storage=new Map();let g=openGame(storage);
  g.element('nameInput').value='Primera';g.element('slot').value='1';g.element('play').click();
  g.run('openMenu()');g.element('slot').value='2';g.element('nameInput').value='Segunda';g.element('play').click();
  assert.equal(storage.get('futbol-real-last-slot'),'2');
  g.run('openMenu()');g.element('slot').value='1';g.element('load').click();
  assert.equal(storage.get('futbol-real-last-slot'),'1');
  g=openGame(storage);g.run("handleMenuRoute('continue')");
  assert.equal(g.snapshot().state.name,'Primera');
});

test('stage 03 settings change live simulation, match length and survive reload',()=>{
  const storage=new Map();let g=openGame(storage),el=g.element;
  g.run("handleMenuRoute('settings')");
  el('graphicsQuality').value='custom';el('resolutionScale').value='50';el('renderDistance').value='40';
  el('fpsLimit').value='30';el('masterVolume').value='0';el('effectsVolume').value='0';
  el('cameraSetting').value='2';el('sportDifficulty').value='hard';el('lifeDifficulty').value='hard';
  el('matchDuration').value='60';el('simSpeed').value='2';el('motionMode').value='reduced';
  el('hudSetting').checked=false;el('lookSensitivity').value='200';el('stickDeadzone').value='30';
  el('settingsApply').click();
  assert.equal(g.run('settings.duration'),60);assert.equal(g.run('settings.speed'),2);
  assert.equal(g.snapshot().cameraMode,2);
  assert.equal(JSON.parse(storage.get('futbol-real-settings-v2')).distance,40);
  el('nameInput').value='Ajustes';el('play').click();el('match').click();
  assert.equal(g.snapshot().match.remaining,60);
  g.run('render(1000)');
  assert.ok(g.snapshot().match.remaining<60);
  const previous=g.snapshot().match.remaining;
  el('menuBtn').click();g.run('render(2000)');
  assert.equal(g.snapshot().match.remaining,previous);
  g=openGame(storage);assert.equal(g.run('settings.duration'),60);
  assert.equal(g.run('settings.master'),0);assert.equal(g.run('settings.hud'),false);
  g.run("handleMenuRoute('settings')");g.element('settingsReset').click();
  assert.equal(g.run('settings.duration'),180);
  assert.equal(createSettingsStore({getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)}).current.hud,true);
});

test('stage 03 FPS cap skips draw calls and auto profile lowers scale under measured load',()=>{
  const g=openGame(new Map());
  g.run('settings={...settings,fps:30};let drawCount=0;renderer.drawFrame=()=>{drawCount++};render(0);render(10);render(20);render(35)');
  assert.equal(g.run('drawCount'),2);
  const h=openGame(new Map());h.element('play').click();
  h.run("settings={...settings,preset:'auto',fps:60,scale:1};applySettings();render(0);render(2500)");
  assert.ok(h.run('autoScale')<1,JSON.stringify(h.run('({autoScale,preset:settings.preset,started,scene:scenes.current,lastDraw})')));
});

test('stage 04 creator previews, validates, saves and reloads a custom footballer',()=>{
  const storage=new Map();let g=openGame(storage),el=g.element;
  g.run("handleMenuRoute('new')");
  assert.equal(el('creatorForm').hidden,false);
  assert.ok(g.run('previewRenderer!==null'));
  const yaw=g.run('previewYaw');el('rotateRight').click();assert.notEqual(g.run('previewYaw'),yaw);
  el('country').value='Argentina';el('country').onchange();
  assert.deepEqual(el('club').options.map(o=>o.textContent),['River Plate','Boca Juniors','Racing','Independiente','San Lorenzo']);
  el('nameInput').value='Lucía';el('lastName').value='Ríos';el('nickname').value='La Zurda';
  el('gender').value='femenino';el('city').value='Rosario';el('club').value='Racing';el('favoriteClub').value='Boca Juniors';
  el('birthDate').value='2013-02-01';el('play').click();
  assert.equal(g.snapshot().started,false);assert.match(el('menuStatus').textContent,/12 años/);
  el('birthDate').value='2014-10-15';el('skin').value='oscura';el('eyes').value='verdes';el('hair').value='negro';
  el('height').value='164';el('weight').value='51';el('foot').value='izquierda';el('position').value='Mediocampista';
  el('familyIncome').value='humilde';el('familyPresence').value='ausente';el('familySupport').value='poco comprometida';
  el('talent').value='destacado';el('personality').value='disciplinada';el('creatorDifficulty').value='extrema';
  g.run('refreshPreview()');g.run('render(16)');el('play').click();
  const snapshot=g.snapshot();assert.equal(snapshot.state.name,'Lucía Ríos');
  assert.equal(snapshot.state.identity.city,'Rosario');assert.equal(snapshot.state.identity.gender,'femenino');
  assert.equal(snapshot.state.identity.foot,'izquierda');assert.equal(snapshot.state.identity.lifeDifficulty,'extrema');
  assert.equal(snapshot.state.money,95);assert.equal(snapshot.career.discipline,62);
  assert.ok(snapshot.career.potential>=35&&snapshot.career.potential<=94);
  assert.equal(storage.has('futbol-real-v04'),true);
  g=openGame(storage);g.element('slot').value='1';g.element('load').click();
  assert.equal(g.snapshot().state.identity.nickname,'La Zurda');
  assert.equal(g.snapshot().state.identity.skin,'oscura');
  assert.equal(g.snapshot().career.potential,snapshot.career.potential);
  assert.equal(g.snapshot().state.age,12);
  g.run('state.minutes+=365*1440;updateHud()');
  assert.equal(g.snapshot().state.age,13);
});

test('stage 04 random origin creates a valid saved player and extreme life changes wear',()=>{
  const storage=new Map(),g=openGame(storage),el=g.element;
  g.run("handleMenuRoute('solo')");el('randomOrigin').click();
  const profile=g.run('readCreator()');
  assert.equal(ageOn(profile.birthDate),12);
  assert.ok(REGIONS[profile.country].cities.includes(profile.city));
  assert.ok(REGIONS[profile.country].clubs.includes(profile.formativeClub));
  el('creatorDifficulty').value='extrema';el('play').click();
  const energy=g.snapshot().state.energy;
  g.run('keys.add("KeyW");simulate(STEP,{x:0,z:0,run:false})');
  assert.ok(g.snapshot().state.energy<energy);
  assert.equal(JSON.parse(storage.get('futbol-real-v04')).game.state.identity.lifeDifficulty,'extrema');
});

test('stage 05 UI: create, autosave, mid-match reload, finish once, rename, export/import and confirmed deletion',async()=>{
  const storage=new Map();let g=openGame(storage),el=g.element;
  el('nameInput').value='Emi';el('careerName').value='Mi cantera';el('play').click();
  assert.equal(g.snapshot().careerName,'Mi cantera');
  g.run('playSeconds=125;state.money=333;state.x=-15;state.hunger=31;career.relationships={ana:{bond:7}};save(true)');
  el('match').click();g.run('state.x=-15;match.remaining=36;match.home=2;match.away=1;save(true)');
  g=openGame(storage);el=g.element;el('load').click();
  assert.equal(g.snapshot().match.remaining,36);assert.equal(g.snapshot().match.home,2);
  assert.equal(g.snapshot().state.money,333);assert.equal(g.snapshot().state.x,-15);
  assert.equal(g.snapshot().state.hunger,31);assert.equal(g.snapshot().playSeconds,125);
  assert.equal(g.snapshot().career.relationships.ana.bond,7);
  g.run('match.period=2;match.remaining=.001;simulate(STEP,{x:0,z:0,run:false})');
  assert.equal(g.snapshot().career.matches,1);
  g=openGame(storage);el=g.element;el('load').click();
  assert.equal(g.snapshot().career.matches,1);assert.equal(g.snapshot().match.finished,true);
  el('menuBtn').click();el('route-load').click();
  assert.match(el('saveSlots').options[0].textContent,/Mi cantera/);
  el('saveName').value='Renombrada';el('renameSave').click();
  assert.equal(JSON.parse(storage.get('futbol-real-v04')).meta.name,'Renombrada');
  el('slot').value='2';el('slot').onchange();
  el('importFile').files=[{text:async()=>storage.get('futbol-real-v04')}];
  await el('importSave').onclick();
  assert.equal(JSON.parse(storage.get('futbol-real-v04-2')).game.career.matches,1);
  el('deleteSave').click();assert.equal(el('deleteConfirm').hidden,false);
  el('cancelDelete').click();assert.equal(storage.has('futbol-real-v04-2'),true);
  el('deleteSave').click();el('confirmDelete').click();
  assert.equal(storage.has('futbol-real-v04-2'),false);
});

test('stage 07 life actions and input cues connect character poses without changing career save schema',()=>{
  const g=openGame(new Map()),el=g.element;el('play').click();
  el('touchJump').click();assert.equal(g.run('animationCue.kind'),'jump');
  el('life-school').click();assert.equal(g.run('animationCue.kind'),'sit');
  el('life-family').click();assert.equal(g.run('animationCue.kind'),'talk');
  el('life-rest').click();assert.equal(g.run('animationCue.kind'),'rest');
  assert.equal(g.snapshot().career.family>50,true);
});

test('stage 07 creator viewport does not suppress world drawing after starting career',()=>{
  const g=openGame(new Map()),el=g.element;
  el('route-new').click();el('play').click();
  const frames=g.run('let worldFrames=0;renderer.drawFrame=()=>worldFrames++;render(100);worldFrames');
  assert.ok(frames>0);
});

test('stage 08 camera mode, FOV and free movement leave the career state unchanged',()=>{
  const g=openGame(new Map()),el=g.element;
  el('play').click();
  g.run('camera();camera();camera()');
  assert.equal(g.snapshot().cameraMode,3);
  const x=g.snapshot().state.x,z=g.snapshot().state.z;
  g.run("keys.add('KeyW');last=0;render(50)");
  assert.equal(g.snapshot().state.x,x);assert.equal(g.snapshot().state.z,z);
  assert.ok(g.run('freeCamera.position.z')!==z);
  const view=g.run('cameraPose({state,yaw,pitch,cameraMode,fov:90,free:freeCamera.position,buildings})');
  assert.equal(view.fov,90);
  g.run("openMenu();handleMenuRoute('settings')");el('cameraFov').value='80';el('cameraSetting').value='1';el('settingsApply').click();
  assert.equal(g.run('settings.fov'),80);assert.equal(g.snapshot().cameraMode,1);
});

test('stage 08 remapped controller and keyboard jump change active device and pose',()=>{
  const g=openGame(new Map()),el=g.element;
  el('play').click();
  g.run("settings={...settings,bindings:{...settings.bindings,jump:'KeyL'},pad:{...settings.pad,jump:5}}");
  g.listeners.keydown({code:'KeyL',target:{matches:()=>false},repeat:false,preventDefault(){}});
  assert.equal(g.run('animationCue.kind'),'jump');assert.equal(g.run('devices.active'),'keyboard');
  g.run('animationCue=null');
  g.run("navigator.getGamepads=()=>[{id:'Xbox Wireless Controller',buttons:Array.from({length:16},(_,i)=>({pressed:i===5})),axes:[0,0,0,0]}];gamepad(.016)");
  assert.equal(g.run('devices.active'),'xbox');assert.equal(g.run('animationCue.kind'),'jump');
  g.run('navigator.getGamepads=()=>[];gamepad(.016)');assert.equal(g.run('devices.active'),'keyboard');
});
