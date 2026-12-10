import { createAudioSystem } from './audio.js';
import { MENU_ROUTES, createMenuNavigation } from './menu.js';
import { createSettingsStore, presetSettings, DEFAULT_SETTINGS, KEY_CHOICES } from './settings.js';
import { REGIONS, HUMAN_MORPHS, createPlayerProfile, randomPlayerProfile, ageInGame, ageOn } from './player-creator.js';
import { phoneView } from './ui.js';
import { careerAction } from './life.js';
import { createInputState, movementIntent, bindKeyboard, createDeviceTracker, readGamepad, gamepadKind } from './input.js';
import { CAMERA_NAMES, cameraPose, createFreeCamera } from './camera.js';
import { createSaveStore, decodeGameSave } from './persistence.js';
import { createCareerStore } from './save-management.js';
import { createEventBus } from './architecture/event-bus.js';
import { createConfig } from './architecture/config.js';
import { createGameState } from './architecture/game-state.js';
import { createSceneManager } from './architecture/scene-manager.js';
import { weekOf } from './competitions.js';
import { createMatch, advanceMatch, recordGoal, passTarget, classifyRestart, beginPass, cancelOffside, adjudicateContact, applyMatchRestart } from './football.js';
import { STEP, clamp, crossedGoal, stepBall, stepKeeper, keeperSave } from './physics.js';
import { createTraining, createCareer, tickTraining, finishTraining, finishCareerMatch, advanceWeek } from './core.js';

'use strict';
import { createRenderer } from './render.js';
import { createPbrRenderer } from './graphics/pbr-scene.js';
import { createHumanPreview } from './graphics/human-preview.js';
import { loadHumanModel, humanAssetStatus } from './graphics/human-model.js';
const len=Math.hypot;
const events=createEventBus(),config=createConfig(),scenes=createSceneManager({events});
const audioSystem=createAudioSystem(events,{contextFactory:()=>{const Audio=window.AudioContext||window.webkitAudioContext;return Audio?new Audio():null}});
const $=id=>document.getElementById(id),canvas=$('world');
let renderer;
try{renderer=(typeof WebGL2RenderingContext!=='undefined'?createPbrRenderer:createRenderer)(canvas,{onFps:fps=>{ $('fps').textContent=`${fps} FPS`;if(settings?.preset==='auto'&&started&&scenes.current!=='menu'&&fps>0){autoScale=clamp(autoScale+(fps<settings.fps*.82?-.08:fps>settings.fps*.97?.04:0),.5,1.5);renderer.setPixelRatio(autoScale)}},maxPixelRatio:config.graphics.maxPixelRatio})}
catch(e){document.body.innerHTML='<div style="padding:30px">Tu navegador no ofrece WebGL. Probá con un navegador actualizado y aceleración gráfica activada.</div>';throw e}
const buildings=renderer.buildings;
const freeCamera=createFreeCamera(),devices=createDeviceTracker();
// State and persistence; simulation runs only during active play.
let state={name:'Mateo Fernández',country:'Uruguay',club:'Peñarol',identity:createPlayerProfile(),age:12,x:0,z:10,yaw:Math.PI,energy:100,hunger:0,minutes:480,goals:0,money:500,day:15};let ball={x:0,z:6,y:.22,vx:0,vz:0,vy:0};let yaw=0,pitch=.30,cameraMode=0,started=false,paused=false,last=performance.now(),lastHud=0,steps=0,velocity=0,kickAnim=0,goalCooldown=0,toastTimer;const {keys,touch}=createInputState();let prevButtons=[],gamepadActive=false;
function notify(s){events.emit('ui:notification',{message:s});$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2400)}
function resetBall(){shotPending=false;ball={x:state.x+Math.sin(state.yaw)*1.3,z:state.z+Math.cos(state.yaw)*1.3,y:.22,vx:0,vz:0,vy:0};gameState.current.ball=ball;goalCooldown=.3}let activeSlot='1',autosaveAccum=0;let match=createMatch(),career=createCareer(),training=createTraining(),keeper={x:0,z:30.9,speed:3.1},homeKeeper={x:0,z:-30.9,speed:3.1},accumulator=0,shotPending=false,lastTouch='home';
const gameState=createGameState({state,ball,career,match,training,keeper,homeKeeper,yaw,cameraMode,lastTouch},events);
let saveStore;try{const legacyStore=createSaveStore(localStorage,config.save);saveStore=createCareerStore(localStorage,{slots:config.save.slots,legacyStore,validateGame:raw=>decodeGameSave(raw,gameState.current)})}catch(e){}
let mode='career',suspendedCareer=null,suspendedCareerMeta=null,menuRoute=null,playSeconds=0,careerName='',deleteTarget=null,animationCue=null,animationCueId=0;
const lastSlotKey='futbol-real-last-slot';
const settingsStore=createSettingsStore(typeof localStorage==='undefined'?null:localStorage);
let settings=settingsStore.current,autoScale=settings.scale;
function applySettings(){
  autoScale=settings.scale;renderer.setPixelRatio(autoScale);renderer.setRenderDistance(settings.distance);renderer.setQuality?.(settings.preset==='custom'||settings.preset==='auto'?'medium':settings.preset);
  audioSystem.setVolume(settings.master/100);audioSystem.setEffects(settings.effects/100);
  document.body?.classList?.toggle('reduced-motion',settings.motion==='reduced'||settings.motion==='auto'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  document.body?.classList?.toggle('high-contrast',settings.contrast);
  document.body?.classList?.toggle('hud-off',!settings.hud);
  cameraMode=settings.camera;if(cameraMode===3)freeCamera.reset(state,yaw,pitch);
  updateHud();
}
applySettings();
const controlNames={shoot:'Rematar',pass:'Pasar',tackle:'Entrada',interact:'Interactuar',camera:'Cámara',phone:'Teléfono',jump:'Saltar',run:'Correr',up:'Avanzar',down:'Retroceder',left:'Izquierda',right:'Derecha'};
function keyLabel(code){return code==='Space'?'Espacio':code==='Enter'?'Enter':code.replace('Key','')}
const buttonNames=['Cruz / A','Círculo / B','Cuadrado / X','Triángulo / Y','L1 / LB','R1 / RB','L2 / LT','R2 / RT','Compartir / Vista','Opciones / Menú','Stick izq.','Stick der.','Cruceta ↑','Cruceta ↓','Cruceta ←','Cruceta →'];
function createControlFields(){
  const keys=Object.entries(settings.bindings).map(([action])=>'<label>'+controlNames[action]+'<select data-bind="'+action+'">'+KEY_CHOICES.map(code=>'<option value="'+code+'">'+keyLabel(code)+'</option>').join('')+'</select></label>').join('');
  const pads=Object.entries(settings.pad).map(([action])=>'<label>'+controlNames[action]+'<select data-pad="'+action+'">'+buttonNames.map((name,index)=>'<option value="'+index+'">'+name+'</option>').join('')+'</select></label>').join('');
  $('keyboardBindings').innerHTML='<h3>TECLADO</h3>'+keys;
  $('gamepadBindings').innerHTML='<h3>MANDO</h3>'+pads;
}
createControlFields();
function fillSettingsForm(){
  $('graphicsQuality').value=settings.preset;
  for(const [id,value] of Object.entries({resolutionScale:Math.round(settings.scale*100),renderDistance:settings.distance,fpsLimit:settings.fps,masterVolume:settings.master,effectsVolume:settings.effects,cameraSetting:settings.camera,sportDifficulty:settings.sport,lifeDifficulty:settings.life,matchDuration:settings.duration,simSpeed:settings.speed,languageSetting:settings.language,motionMode:settings.motion,lookSensitivity:Math.round(settings.sensitivity*100),stickDeadzone:Math.round(settings.deadzone*100),cameraFov:settings.fov}))$(id).value=String(value);
  $('contrastSetting').checked=settings.contrast;$('hudSetting').checked=settings.hud;$('vibrationSetting').checked=settings.vibration;
  for(const select of document.querySelectorAll('[data-bind]'))select.value=settings.bindings[select.dataset.bind];
  for(const select of document.querySelectorAll('[data-pad]'))select.value=String(settings.pad[select.dataset.pad]);
  updateSettingsLabels();
}
function updateSettingsLabels(){
  for(const [id,source,suffix] of [['scaleValue','resolutionScale','%'],['distanceValue','renderDistance',' m'],['volumeValue','masterVolume','%'],['effectsValue','effectsVolume','%'],['sensitivityValue','lookSensitivity','%'],['deadzoneValue','stickDeadzone','%'],['fovValue','cameraFov','°']])$(id).textContent=$(source).value+suffix;
}
function formNumber(id,fallback){const raw=$(id).value;return raw===''||!Number.isFinite(Number(raw))?fallback:Number(raw)}
function saveSettingsForm(){
  const bindings={...settings.bindings},pad={...settings.pad};
  for(const select of document.querySelectorAll('[data-bind]'))bindings[select.dataset.bind]=select.value;
  for(const select of document.querySelectorAll('[data-pad]'))pad[select.dataset.pad]=Number(select.value);
  if(new Set(Object.values(bindings)).size!==Object.keys(bindings).length||new Set(Object.values(pad)).size!==Object.keys(pad).length){$('menuStatus').textContent='Cada acción necesita una tecla y un botón de mando distintos.';return}
  settings=settingsStore.set({...settings,preset:$('graphicsQuality').value,scale:formNumber('resolutionScale',settings.scale*100)/100,distance:formNumber('renderDistance',settings.distance),fps:formNumber('fpsLimit',settings.fps),master:formNumber('masterVolume',settings.master),effects:formNumber('effectsVolume',settings.effects),camera:formNumber('cameraSetting',settings.camera),sport:$('sportDifficulty').value||settings.sport,life:$('lifeDifficulty').value||settings.life,duration:formNumber('matchDuration',settings.duration),speed:formNumber('simSpeed',settings.speed),language:'es',motion:$('motionMode').value||settings.motion,contrast:$('contrastSetting').checked??settings.contrast,hud:$('hudSetting').checked??settings.hud,sensitivity:formNumber('lookSensitivity',settings.sensitivity*100)/100,deadzone:formNumber('stickDeadzone',settings.deadzone*100)/100,fov:formNumber('cameraFov',settings.fov),vibration:$('vibrationSetting').checked??settings.vibration,bindings,pad});
  applySettings();$('menuStatus').textContent='Ajustes aplicados y guardados en este dispositivo.';
}
function save(silent=false){
  if(mode!=='career')return;
  try{
    if(!saveStore)throw new Error('Storage unavailable');
    Object.assign(gameState.current,{yaw,cameraMode,lastTouch});
    saveStore.write(activeSlot,gameState.snapshot(),{name:careerName||state.name,playSeconds,settings});
    try{localStorage.setItem(lastSlotKey,activeSlot)}catch{}
    events.emit('save:written',{slot:activeSlot});
    if(menuRoute==='load')refreshSaveSlots();
    if(!silent)notify('Partida guardada en este dispositivo.');
  }catch(e){if(!silent)notify('El navegador no permite guardar.')}
}
function load(){
  try{
    const slot=$('slot').value||'1',item=saveStore?.inspect(slot),raw=saveStore?.read(slot);
    if(!raw)return notify(item?.status==='corrupt'?'Partida dañada. Importá una copia externa o eliminá este espacio.':'No hay una partida guardada.');
    const data=decodeGameSave(raw,gameState.current);
    gameState.replace(data);mode='career';suspendedCareer=null;
    if(item.settings){settings=settingsStore.set(item.settings);applySettings()}
    ({state,ball,career,match,training,keeper,homeKeeper,yaw,cameraMode,lastTouch}=gameState.current);cameraMode=settings.camera;if(cameraMode===3)freeCamera.reset(state,yaw,pitch);
    activeSlot=slot;playSeconds=item.meta.playSeconds;careerName=item.meta.name;
    try{localStorage.setItem(lastSlotKey,slot)}catch{}
    if(scenes.current!=='menu')scenes.transition('menu');
    $('phone').hidden=true;
    begin();
    if(match.active)scenes.transition('match');
    else if(training.active)scenes.transition('training');
    events.emit('save:loaded',{slot});
  }catch(e){notify('No se pudo recuperar la partida: datos inválidos.')}
}
function startTraining(){if(!started||paused||training.active||match.active)return;training=createTraining();gameState.current.training=training;training.active=true;scenes.transition('training');events.emit('training:started',{});state.x=0;state.z=20;state.yaw=0;yaw=Math.PI;keeper.x=0;resetBall();shotPending=false;notify('Definición: 2 minutos frente al arquero. Atacá el arco norte.');}
function startMatch(){if(!started||paused||training.active||match.active)return;if(mode==='career'&&career.season.lastPlayedWeek===weekOf(state.minutes))return notify('Ya jugaste esta semana. Avanzá el calendario.');match=createMatch(settings.duration);gameState.current.match=match;match.active=true;scenes.transition('match');events.emit('match:started',{});lastTouch='home';state.x=0;state.z=19;state.yaw=0;yaw=Math.PI;keeper.x=0;homeKeeper.x=0;resetBall();save(true);notify('Partido juvenil de tres minutos. Atacá el arco norte.');}
function finishMatch(){if(mode==='career'){if(!finishCareerMatch(match,career,state))return;}else{match.active=false;match.finished=true;}scenes.transition('world');events.emit('match:finished',{home:match.home,away:match.away});notify('Final del partido: '+match.home+' - '+match.away);save();}
function completeTraining(){if(mode==='career')finishTraining(training,career);else{training.active=false;training.completed=true;}scenes.transition('world');events.emit('training:finished',{goals:training.goals});notify('Sesión completa: '+training.goals+' goles'+(mode==='career'?' · Técnica '+career.technique:''));save();}
function begin(){started=true;paused=false;if(scenes.current==='menu')scenes.transition('world');$('start').hidden=true;updateHud();notify('Bienvenido al predio de entrenamiento.')}function camera(){cameraMode=(cameraMode+1)%CAMERA_NAMES.length;if(cameraMode===3)freeCamera.reset(state,yaw,pitch);notify(CAMERA_NAMES[cameraMode])}
function resumeGame(){if(!started)return;scenes.transition('world');if(match.active)scenes.transition('match');else if(training.active)scenes.transition('training');$('start').hidden=true;paused=false;accumulator=0;keys.clear();updateHud()}
function freshSession(){
  const root={state:{name:'Mateo Fernández',country:'Uruguay',club:'Peñarol',identity:createPlayerProfile(),age:12,x:0,z:10,yaw:Math.PI,energy:100,hunger:0,minutes:480,goals:0,money:500,day:15},ball:{x:0,z:6,y:.22,vx:0,vz:0,vy:0},career:createCareer(),match:createMatch(),training:createTraining(),keeper:{x:0,z:30.9,speed:3.1},homeKeeper:{x:0,z:-30.9,speed:3.1},yaw:0,cameraMode:0,lastTouch:'home'};
  gameState.replace(root);({state,ball,career,match,training,keeper,homeKeeper,yaw,cameraMode,lastTouch}=gameState.current);cameraMode=settings.camera;started=false;autosaveAccum=0;playSeconds=0;careerName='';
}
function openMenu(){
  if(scenes.current==='menu')return;
  if(mode==='career')save(true);
  if(scenes.overlay)scenes.setOverlay(null);
  $('phone').hidden=true;scenes.transition('menu');paused=true;keys.clear();touch.x=touch.z=0;touch.run=false;accumulator=0;
  $('start').hidden=false;showMenuHome();menuNav.focusFirst();updateHud();
}
function showMenuHome(){
  menuRoute=null;$('menuHome').hidden=false;$('menuPanel').hidden=true;$('homeResume').hidden=!started;
  $('menuCurrent').textContent=started?(mode==='career'?state.name+' · '+state.club:mode==='quick'?'PARTIDO RÁPIDO ACTIVO':'ENTRENAMIENTO LIBRE ACTIVO'):'SIN CARRERA ACTIVA';
}
function menuPanel(route,body,status=''){
  menuRoute=route;$('menuHome').hidden=true;$('menuPanel').hidden=false;
  $('menuPanelTitle').textContent=MENU_ROUTES[route].title.toUpperCase();
  $('menuPanelBody').textContent=body;$('menuStatus').textContent=status;
  for(const id of ['creatorForm','loadForm','settingsForm','controlList','slotRow','menuResume'])$(id).hidden=true;
  $('menuPanelActions').replaceChildren();$('menuResume').hidden=!started;
  menuNav.focusFirst();
}
function backMenu(){if(menuRoute){showMenuHome();menuNav.focusFirst()}else if(started)resumeGame()}
function suspendCareer(){
  if(mode==='career'&&started){save(true);suspendedCareer=gameState.snapshot();suspendedCareerMeta={playSeconds,careerName,activeSlot};}
}
function temporary(which){
  suspendCareer();freshSession();mode=which;begin();
  if(which==='quick')startMatch();else startTraining();
}
function restoreCareer(){
  if(!suspendedCareer)return false;
  gameState.replace(suspendedCareer);({state,ball,career,match,training,keeper,homeKeeper,yaw,cameraMode,lastTouch}=gameState.current);
  ({playSeconds,careerName,activeSlot}=suspendedCareerMeta);suspendedCareer=null;suspendedCareerMeta=null;mode='career';started=true;resumeGame();return true;
}
function latestSlot(){
  try{const preferred=localStorage.getItem(lastSlotKey);if(preferred&&saveStore?.read(preferred))return preferred}catch{}
  for(const slot of ['3','2','1'])if(saveStore?.read(slot))return slot;
  return null;
}
function handleMenuRoute(route){
  if(route==='continue'){
    if(mode==='career'&&started){resumeGame();return}
    if(restoreCareer())return;
    const slot=latestSlot();if(slot){$('slot').value=slot;load();return}
    menuPanel(route,'Creá una carrera o cargá una partida para comenzar.','No hay una carrera guardada todavía.');return;
  }
  if(route==='new'||route==='solo'){
    menuPanel(route,'Empezá a los 12 años. Tu historia continuará en el espacio de guardado que elijas.');
    $('slotRow').hidden=false;$('creatorForm').hidden=false;openCreatorPreview();return;
  }
  if(route==='load'){menuPanel(route,'Seleccioná uno de los tres espacios locales para continuar exactamente donde lo dejaste.');$('slotRow').hidden=false;$('loadForm').hidden=false;refreshSaveSlots();return}
  if(route==='quick'||route==='training'){temporary(route==='quick'?'quick':'free-training');return}
  if(MENU_ROUTES[route].kind==='future'){menuPanel(route,'Esta modalidad requiere infraestructura que se desarrollará en una etapa posterior.',MENU_ROUTES[route].dependency+' · TODAVÍA NO DISPONIBLE');return}
  if(route==='settings'){
    menuPanel(route,'Ajustá el rendimiento, el audio y las animaciones de la interfaz.');
    $('settingsForm').hidden=false;fillSettingsForm();return;
  }
  if(route==='controls'){
    menuPanel(route,'Controles disponibles en el juego actual.');
    $('controlList').hidden=false;$('controlList').textContent='Teclado: WASD mover · Shift correr · mouse arrastrar cámara · E interactuar · Espacio rematar · Q pasar · F entrada · J saltar · C cámara · M teléfono · Esc menú. Mando PlayStation / Xbox: stick izquierdo mover · stick derecho cámara · Cruz / A pase · Círculo / B remate · Triángulo / Y interactuar · Cuadrado / X entrada · Options / Menu menú. Táctil: palanca y acciones en pantalla.';return;
  }
  if(route==='profile'){const person=mode==='career'&&started?{state,career}:suspendedCareer;menuPanel(route,person?person.state.name+(person.state.identity?.nickname?' «'+person.state.identity.nickname+'»':'')+' · '+person.state.age+' años · '+(person.state.identity?.city||person.state.country)+' · '+person.state.club+' · '+(person.state.identity?.position||'Juvenil')+' · '+person.state.goals+' goles · Técnica '+person.career.technique:'No hay una carrera activa. Creá o cargá una para ver tu futbolista.');return}
  if(route==='credits')menuPanel(route,'Fútbol Real · desarrollo original. Gráficos WebGL, geometría y sonido sintetizado provisionales. Sin marcas, futbolistas ni recursos comerciales licenciados.');
}
const menuNav=createMenuNavigation($('start'),{onSelect:handleMenuRoute,onBack:backMenu});
$('menuBack').onclick=()=>{showMenuHome();menuNav.focusFirst()};$('menuResume').onclick=resumeGame;$('homeResume').onclick=resumeGame;$('menuBtn').onclick=openMenu;$('phoneMenu').onclick=openMenu;
for(const id of ['resolutionScale','renderDistance','masterVolume','effectsVolume','lookSensitivity','stickDeadzone'])$(id).oninput=()=>{$('graphicsQuality').value=id==='resolutionScale'||id==='renderDistance'?'custom':$('graphicsQuality').value;updateSettingsLabels()};
$('fpsLimit').onchange=()=>{$('graphicsQuality').value='custom'};
$('graphicsQuality').onchange=()=>{const chosen=$('graphicsQuality').value;if(chosen==='auto'){$('resolutionScale').value=100;$('renderDistance').value=100;$('fpsLimit').value=60}else if(chosen!=='custom'){const next=presetSettings(settings,chosen);$('resolutionScale').value=Math.round(next.scale*100);$('renderDistance').value=next.distance;$('fpsLimit').value=next.fps}updateSettingsLabels()};
$('settingsApply').onclick=saveSettingsForm;
$('settingsReset').onclick=()=>{settings=settingsStore.reset();applySettings();fillSettingsForm();$('menuStatus').textContent='Valores predeterminados restaurados y guardados.'};
function phone(open=!paused){scenes.setOverlay(open?'phone':null);paused=scenes.paused;$('phone').hidden=!open;keys.clear();touch.x=touch.z=0;touch.run=false;accumulator=0;if(open)showApp('messages');updateHud()}
function showApp(app){
  $('lifeActions').hidden=app!=='life';
  const t=phoneView(app,gameState.current);
  if(!t)return;
  $('phoneTitle').textContent=t[0];$('phoneBody').textContent=t[1];
  document.querySelectorAll('[data-life]').forEach(b=>b.disabled=training.active||match.active);
}

function cue(kind,duration=1700){animationCue={kind,until:performance.now()+duration,id:++animationCueId}}
function jump(){if(!started||paused||animationCue?.kind==='jump'&&animationCue.until>performance.now())return;cue('jump',650)}
function interact(){if(paused||!started)return;if(!training.active&&!match.active&&len(state.x+52,state.z-8)<9){const before=state.minutes;notify(careerAction(state,career,'school'));if(state.minutes>before)cue('sit');save();return}if(!training.active&&!match.active&&len(state.x+52,state.z+22)<9){const before=state.minutes;notify(careerAction(state,career,'family'));if(state.minutes>before)cue('talk');save();return}if(len(state.x-ball.x,state.z-ball.z)<2){resetBall();notify('Balón preparado.')}else if(len(state.x+25,state.z-2)<8){state.energy=Math.min(100,state.energy+20);state.hunger=Math.max(0,state.hunger-25);state.minutes+=30;notify('Descansaste y comiste en el predio.')}else notify('Visitá el colegio al oeste o tu casa al sudoeste. También podés usar el balón y el predio.')}
function kick(power=15){
  if(!started||paused)return;
  if(match.active&&match.cards.home.player?.red)return notify('Expulsado: tu equipo continúa con uno menos.');
  if(match.active&&match.restartFor==='away')return notify('Saca el rival.');
  if(len(state.x-ball.x,state.z-ball.z)>1.8||ball.y>1.4)return notify('Acercate al balón para jugarlo.');
  let dx=Math.sin(state.yaw),dz=Math.cos(state.yaw);
  ball.x=state.x+dx*.85;ball.z=state.z+dz*.85;
  ball.vx=dx*power;ball.vz=dz*power;
  if(match.active){
    match.restartFor=null;match.restartType=null;
    if(power<=10){
      const receiver=passTarget(match,state);
      beginPass(match,ball,receiver);
      if(receiver){const vx=receiver.x-ball.x,vz=receiver.z-ball.z,distance=Math.hypot(vx,vz)||1;ball.vx=vx/distance*power;ball.vz=vz/distance*power;}
    }else cancelOffside(match);
  }
  ball.vy=power>10?3.1:.8;ball.y=.22;kickAnim=.35;lastTouch='home';
  if(training.active&&power>10){training.attempts++;shotPending=true;}
  events.emit('football:kick',{power});if(settings.vibration)try{navigator.getGamepads?.()?.find(Boolean)?.vibrationActuator?.playEffect?.('dual-rumble',{duration:60,strongMagnitude:.2,weakMagnitude:.35})}catch{}
  notify(power>10?'Remate':'Pase corto');
}
function restartPlay(restart){
  if(!restart)return;
  if(!match.pendingRestart)match.pendingRestart=restart;
  applyMatchRestart(match,ball,match.pendingRestart);
  match.restartFor=restart.side;
  match.restartType=restart.type;
  match.restartTimer=1;
  lastTouch=restart.side;
  if(restart.side==='home'&&!match.cards.home.player?.red){state.x=clamp(restart.x,-17,17);state.z=clamp(restart.z-1.2,-31,31);state.yaw=0;}
  notify(restart.type+' para '+(restart.side==='home'?'tu equipo':'el rival')+(restart.card?' · Tarjeta '+restart.card:''));
}
function tackle(){
  if(!match.active||paused||match.cards.home.player?.red||match.restartFor)return;
  const opponent=match.opponents.map((actor,index)=>({actor,index,distance:len(actor.x-state.x,actor.z-state.z)})).sort((a,b)=>a.distance-b.distance)[0];
  if(!opponent||opponent.distance>1.5||len(ball.x-state.x,ball.z-state.z)>2.8)return notify('Acercate al rival y al balón para disputar.');
  const foul=adjudicateContact(match,'player','home','away',opponent.actor.x,opponent.actor.z,velocity+len(ball.vx,ball.vz)*.25);
  if(foul){restartPlay(foul);save();}
  else{ball.vx=Math.sin(state.yaw)*4;ball.vz=Math.cos(state.yaw)*5;ball.vy=.4;lastTouch='home';cancelOffside(match);notify('Entrada limpia.');}
}

function updateHud(){state.age=state.identity?Math.max(12,Math.min(80,ageInGame(state.identity,state.minutes,state.day))):Math.max(state.age,Math.min(80,12+Math.floor(state.minutes/(365*1440))));let mins=Math.floor(state.minutes)%1440,hh=String(Math.floor(mins/60)).padStart(2,'0'),mm=String(mins%60).padStart(2,'0');$('playerName').textContent=state.name;$('profile').textContent=`${state.age} años · ${state.identity?.city||(state.country==='Uruguay'?'Montevideo':'Buenos Aires')} · ${state.club}`;$('sessionLabel').textContent=match.active?'Partido juvenil · '+Math.ceil(match.remaining)+' s'+(match.restartFor?' · '+match.restartType:''):match.finished?'Partido terminado':training.active?'Definición · '+Math.ceil(training.remaining)+' s':training.completed?'Sesión terminada · '+training.goals+' goles':'Entrenamiento libre';$('training').disabled=!started||paused||training.active||match.active;$('match').disabled=!started||paused||match.active||training.active||career.season.lastPlayedWeek===weekOf(state.minutes);$('week').disabled=!started||paused||match.active||training.active;$('score').textContent=match.active||match.finished?match.home+' - '+match.away:`${state.goals} ${state.goals===1?'GOL':'GOLES'}`;$('cards').textContent=match.active||match.finished?'Tarjetas: '+Object.values(match.cards?.home||{}).filter(c=>c.yellow).length+' amarillas / '+Object.values(match.cards?.home||{}).filter(c=>c.red).length+' rojas · Rival '+Object.values(match.cards?.away||{}).filter(c=>c.yellow).length+' amarillas / '+Object.values(match.cards?.away||{}).filter(c=>c.red).length+' rojas':'';$('clock').textContent=`${new Date(Date.UTC(2027,2,state.day+Math.floor(state.minutes/1440))).toLocaleDateString('es-AR',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})} · ${hh}:${mm}`;for(let a of ['energy','hunger']){$(a).style.width=state[a]+'%';$(a+'Text').textContent=Math.round(state[a])}$('device').textContent=devices.active==='playstation'?'△ ○ × □ · PlayStation':devices.active==='xbox'?'Y B A X · Xbox':devices.active==='generic'?'Mando compatible':devices.active==='touch'?'Pantalla táctil':'Teclado / mouse';document.body?.classList?.toggle('football-controls',match.active||training.active);$('controlHint').textContent=cameraMode===3?'Cámara libre: mover '+keyLabel(settings.bindings.up)+'/'+keyLabel(settings.bindings.down)+'/'+keyLabel(settings.bindings.left)+'/'+keyLabel(settings.bindings.right)+' · U/O altura · arrastrar para mirar · '+keyLabel(settings.bindings.camera)+' cambiar cámara':devices.active==='touch'?'Joystick mover · deslizar para mirar · botones de acción':devices.connected&&devices.active===devices.connected?'Stick izquierdo mover · stick derecho mirar · '+buttonNames[settings.pad.run]+' correr · '+buttonNames[settings.pad.jump]+' saltar':keyLabel(settings.bindings.up)+'/'+keyLabel(settings.bindings.down)+'/'+keyLabel(settings.bindings.left)+'/'+keyLabel(settings.bindings.right)+' mover · '+keyLabel(settings.bindings.run)+' correr · '+keyLabel(settings.bindings.jump)+' saltar · '+keyLabel(settings.bindings.interact)+' usar · '+keyLabel(settings.bindings.camera)+' cámara';$('objective').textContent=len(state.x-ball.x,state.z-ball.z)<1.8?'Balón al alcance · apuntá y rematá.':'Explorá el barrio: colegio al oeste y casa al sudoeste.'}
$('week').onclick=()=>{if(!started||paused||training.active||match.active)return;notify(advanceWeek(state,career));save();updateHud()};$('match').onclick=startMatch;$('training').onclick=startTraining;document.querySelectorAll('[data-life]').forEach(b=>b.onclick=()=>{if(training.active||match.active)return;const before=state.minutes;notify(careerAction(state,career,b.dataset.life));if(state.minutes>before)cue(({school:'sit',family:'talk',rest:'rest',eat:'sit',gym:'run',work:'talk'})[b.dataset.life]||'idle');save();showApp('career');updateHud()});
function option(value){const el=document.createElement('option');el.textContent=value;el.value=value;return el}
function regionChanged(){const region=REGIONS[$('country').value]||REGIONS.Uruguay;for(const [id,values] of [['city',region.cities],['club',region.clubs],['favoriteClub',region.clubs]])$(id).replaceChildren(...values.map(option));refreshPreview()}
$('country').onchange=regionChanged;
function readCreator(){return createPlayerProfile({firstName:$('nameInput').value,lastName:$('lastName').value,nickname:$('nickname').value,gender:$('gender').value,country:$('country').value,city:$('city').value,birthDate:$('birthDate').value,height:$('height').value,weight:$('weight').value,build:$('build').value,skin:$('skin').value,eyes:$('eyes').value,hair:$('hair').value,style:$('style').value,face:$('face').value,clothing:$('clothing').value,morphs:Object.fromEntries([...document.querySelectorAll('[data-morph]')].flatMap(input=>(HUMAN_MORPHS[input.dataset.morph]||[]).map(key=>[key,Number(input.value)/100]))),foot:$('foot').value,position:$('position').value,formativeClub:$('club').value,favoriteClub:$('favoriteClub').value,family:{income:$('familyIncome').value,presence:$('familyPresence').value,support:$('familySupport').value},talent:$('talent').value,personality:$('personality').value,lifeDifficulty:$('creatorDifficulty').value})}
function fillCreator(profile){
  const p=createPlayerProfile(profile);$('country').value=p.country;regionChanged();
  for(const [id,value] of Object.entries({nameInput:p.firstName,lastName:p.lastName,nickname:p.nickname,gender:p.gender,city:p.city,birthDate:p.birthDate,height:p.height,weight:p.weight,build:p.build,skin:p.skin,eyes:p.eyes,hair:p.hair,style:p.style,face:p.face,clothing:p.clothing,foot:p.foot,position:p.position,club:p.formativeClub,favoriteClub:p.favoriteClub,familyIncome:p.family.income,familyPresence:p.family.presence,familySupport:p.family.support,talent:p.talent,personality:p.personality,creatorDifficulty:p.lifeDifficulty}))$(id).value=String(value);
  for(const input of document.querySelectorAll('[data-morph]'))input.value=String(Math.round((p.morphs[HUMAN_MORPHS[input.dataset.morph]?.[0]]||0)*100));
  refreshPreview();
}
let previewRenderer=null,previewYaw=0,previewDrag=null;
function openCreatorPreview(){if(!previewRenderer)try{previewRenderer=(typeof WebGL2RenderingContext!=='undefined'?createHumanPreview:createRenderer)($('playerPreview'),{preview:true,maxPixelRatio:1})}catch{$('menuStatus').textContent='Vista 3D no disponible en este dispositivo.'}refreshPreview()}
let previewProfile=createPlayerProfile();
const previewAge=$('previewAge');
previewAge.addEventListener('input',()=>{$('previewAgeValue').value=previewAge.value+' años'});
const morphControls=$('morphControls');morphControls.innerHTML=Object.keys(HUMAN_MORPHS).map(label=>`<label class="menu-field">${label.toUpperCase()}<input type="range" min="0" max="100" value="0" data-morph="${label}"></label>`).join('');
function refreshPreview(){previewProfile=readCreator()}
$('creatorForm').addEventListener('input',refreshPreview);$('creatorForm').addEventListener('change',refreshPreview);
$('randomOrigin').onclick=()=>fillCreator(randomPlayerProfile());
$('rotateLeft').onclick=()=>previewYaw=(previewYaw-Math.PI/6+Math.PI*2)%(Math.PI*2);
$('rotateRight').onclick=()=>previewYaw=(previewYaw+Math.PI/6)%(Math.PI*2);
$('zoomIn').onclick=()=>previewRenderer?.zoom?.(-.35);$('zoomOut').onclick=()=>previewRenderer?.zoom?.(.35);$('studioLight').onclick=()=>previewRenderer?.cycleLight?.();
let faceEditing=false;$('faceEdit').onclick=()=>{faceEditing=!faceEditing;$('faceEdit').setAttribute?.('aria-pressed',String(faceEditing));$('previewHelp').textContent=faceEditing?'Arrastrá horizontalmente sobre frente, ojos, nariz, boca o mentón para deformar la malla.':'Arrastrá para girar; usá los controles anatómicos para ajustar la malla.'};
$('playerPreview').addEventListener('pointerdown',e=>{previewDrag={id:e.pointerId,x:e.clientX,morph:faceEditing?previewRenderer?.pick?.(e.clientX,e.clientY):null};e.currentTarget.setPointerCapture?.(e.pointerId)});
$('playerPreview').addEventListener('pointermove',e=>{if(previewDrag?.id===e.pointerId){const dx=e.clientX-previewDrag.x;if(previewDrag.morph){const input=[...document.querySelectorAll('[data-morph]')].find(item=>HUMAN_MORPHS[item.dataset.morph]?.includes(previewDrag.morph));if(input){input.value=String(Math.max(0,Math.min(100,Number(input.value)+dx*.7)));refreshPreview()}}else previewYaw=(previewYaw+dx*.012+Math.PI*2)%(Math.PI*2);previewDrag.x=e.clientX}});
for(const type of ['pointerup','pointercancel'])$('playerPreview').addEventListener(type,()=>previewDrag=null);
$('play').onclick=()=>{const slot=$('slot').value||'1';try{if(saveStore?.has(slot))return notify('Ya existe una carrera en este espacio. Elegí otro o continuá la partida.')}catch(e){}
  if($('birthDate').value&&ageOn($('birthDate').value)!==12)return $('menuStatus').textContent='La carrera debe comenzar a los 12 años. Revisá la fecha de nacimiento.';
  const profile=readCreator();if(started&&mode==='career')save(true);freshSession();mode='career';suspendedCareer=null;activeSlot=slot;
  careerName=$('careerName').value.trim().slice(0,60);state.identity=profile;state.name=(( $('nameInput').value.trim()||profile.firstName)+($('lastName').value.trim()?' '+profile.lastName:'')).slice(0,40);
  careerName=careerName||state.name;state.country=profile.country;state.club=profile.formativeClub;career=createCareer(profile);gameState.current.career=career;
  state.money={humilde:95,media:500,adinerada:2500}[profile.family.income];begin();save(true)};
$('load').onclick=load;$('slot').onchange=refreshSaveSlots;
function refreshSaveSlots(){if(!saveStore)return;const items=saveStore.list();$('saveSlots').replaceChildren(...items.map(item=>{const row=document.createElement('div');row.className='save-slot';const date=item.meta?.savedAt?new Date(item.meta.savedAt).toLocaleString('es-AR'):'Guardado anterior';row.textContent=`ESPACIO ${item.slot} · ${item.meta?.name||'Vacío'} · ${item.status==='corrupt'?'DAÑADO':item.status==='recoverable'?'RECUPERABLE':item.status==='empty'?'LIBRE':date} · ${Math.floor((item.meta?.playSeconds||0)/60)} min jugados`;return row}));const chosen=items.find(item=>item.slot===($('slot').value||'1'));$('saveStatus').textContent=chosen?.status==='corrupt'?'Datos dañados: se necesita una copia exportada.':chosen?.status==='recoverable'?'Hay una copia recuperable. Podés cargarla o restaurarla.':chosen?.status==='empty'?'Espacio libre para importar o crear una carrera.':`Último guardado: ${chosen?.meta?.savedAt||'anterior al formato v4'}`;$('saveName').value=chosen?.meta?.name||'';$('recoverSave').disabled=chosen?.status!=='recoverable';$('load').disabled=!['valid','recoverable'].includes(chosen?.status);$('deleteConfirm').hidden=true;deleteTarget=null}
$('renameSave').onclick=()=>{try{const slot=$('slot').value;const meta=saveStore.rename(slot,$('saveName').value);if(mode==='career'&&started&&activeSlot===slot)careerName=meta.name;refreshSaveSlots();$('menuStatus').textContent='Carrera renombrada.'}catch(e){$('menuStatus').textContent=e.message}};
$('recoverSave').onclick=()=>{try{saveStore.recover($('slot').value);refreshSaveSlots();$('menuStatus').textContent='Copia restaurada.'}catch(e){$('menuStatus').textContent=e.message}};
$('deleteSave').onclick=()=>{const slot=$('slot').value;if(!saveStore?.has(slot))return $('menuStatus').textContent='El espacio está vacío.';if(mode==='career'&&started&&activeSlot===slot)return $('menuStatus').textContent='Salí de esta carrera antes de eliminar su partida activa.';deleteTarget=slot;$('deleteQuestion').textContent=`¿Eliminar definitivamente el espacio ${slot}? Esta acción quita también sus copias locales.`;$('deleteConfirm').hidden=false};
$('cancelDelete').onclick=()=>{$('deleteConfirm').hidden=true;deleteTarget=null};
$('confirmDelete').onclick=()=>{if(!deleteTarget||deleteTarget!==$('slot').value)return;$('deleteConfirm').hidden=true;try{saveStore.remove(deleteTarget);deleteTarget=null;refreshSaveSlots();$('menuStatus').textContent='Partida eliminada.'}catch(e){$('menuStatus').textContent=e.message}};
$('exportSave').onclick=()=>{try{const content=saveStore.exportSlot($('slot').value),blob=new Blob([content],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`Futbol-Real-partida-${$('slot').value}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('menuStatus').textContent='Archivo de partida exportado.'}catch(e){$('menuStatus').textContent=e.message}};
$('importSave').onclick=async()=>{try{const file=$('importFile').files?.[0];if(!file)throw new Error('Elegí un archivo .json');const item=saveStore.importSlot($('slot').value,await file.text());refreshSaveSlots();$('menuStatus').textContent=`Partida importada: ${item.meta.name}.`}catch(e){$('menuStatus').textContent=e.message}};
$('cam').onclick=camera;$('phoneBtn').onclick=()=>phone(true);$('closePhone').onclick=()=>phone(false);$('reset').onclick=()=>{resetBall();notify('Balón reubicado.')};$('save').onclick=()=>save();document.querySelectorAll('[data-app]').forEach(b=>b.onclick=()=>showApp(b.dataset.app));
bindKeyboard(window,keys,{jump,started:()=>started,paused:()=>paused,menuOpen:()=>scenes.current==='menu',openMenu,bindings:()=>settings.bindings,phone,kick,camera,interact,tackle,onDevice:type=>devices.use(type),blur:()=>{touch.x=touch.z=0;touch.run=false;if(started&&!paused)phone(true)}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&started){save(true);if(!paused)phone(true)}});window.addEventListener('pagehide',()=>{if(started)save(true)});
let lastDraw=-Infinity,drag=null;function lookStart(e){if(!started||paused)return;devices.use(e.pointerType==='touch'?'touch':'keyboard');drag={id:e.pointerId,x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}function lookMove(e){if(!drag||drag.id!==e.pointerId)return;yaw-=(e.clientX-drag.x)*.006*settings.sensitivity;pitch=clamp(pitch+(e.clientY-drag.y)*.004*settings.sensitivity,.04,.9);drag.x=e.clientX;drag.y=e.clientY}for(let el of [canvas,$('look')]){el.addEventListener('pointerdown',lookStart);el.addEventListener('pointermove',lookMove);el.addEventListener('pointerup',()=>drag=null);el.addEventListener('pointercancel',()=>drag=null)}
let padId=null;function padMove(e){if(padId!==e.pointerId)return;let r=$('pad').getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/45,z=(e.clientY-r.top-r.height/2)/45,l=Math.max(1,len(x,z));touch.x=x/l;touch.z=z/l;$('stick').style.transform=`translate(${touch.x*40}px,${touch.z*40}px)`}$('pad').onpointerdown=e=>{devices.use('touch');padId=e.pointerId;$('pad').setPointerCapture(padId);padMove(e)};$('pad').onpointermove=padMove;$('pad').onpointerup=$('pad').onpointercancel=()=>{padId=null;touch.x=touch.z=0;$('stick').style.transform=''};$('touchJump').onclick=()=>{devices.use('touch');jump()};$('touchKick').onclick=()=>{devices.use('touch');kick()};$('touchPass').onclick=()=>{devices.use('touch');kick(7)};$('touchTackle').onclick=()=>{devices.use('touch');tackle()};$('touchInteract').onclick=()=>{devices.use('touch');interact()};$('touchRun').onpointerdown=e=>{devices.use('touch');touch.run=true;e.currentTarget.setPointerCapture(e.pointerId)};$('touchRun').onpointerup=$('touchRun').onpointercancel=()=>touch.run=false;
function gamepad(dt){
  const gp=Array.from(navigator.getGamepads?.()||[]).find(Boolean);
  gamepadActive=!!gp;
  if(!gp){prevButtons=[];devices.disconnect();return{x:0,z:0,run:false}}
  devices.connect(gp.id);
  const input=readGamepad(gp,settings.deadzone),b=input.buttons,pressed=i=>b[i]&&!prevButtons[i];
  if(b.some(Boolean)||Math.hypot(input.move.x,input.move.z)>0||Math.hypot(input.look.x,input.look.z)>0)devices.use(gamepadKind(gp.id));
  const wasPaused=paused;
  if(scenes.current==='menu'){
    if(pressed(12)||pressed(14))menuNav.move(-1);
    if(pressed(13)||pressed(15))menuNav.move(1);
    if(pressed(0))menuNav.activate();if(pressed(1))menuNav.back();
    if(pressed(9)&&started)resumeGame();prevButtons=b;return{x:0,z:0,run:false};
  }
  if(started){
    if(pressed(9))openMenu();
    else if(paused){
      const buttons=[...document.querySelectorAll('#phone button')].filter(button=>!button.disabled&&!button.closest('[hidden]'));
      const focus=buttons.indexOf(document.activeElement);
      if(pressed(13))buttons[(focus+1)%buttons.length]?.focus();
      if(pressed(12))buttons[(focus-1+buttons.length)%buttons.length]?.focus();
      if(pressed(0))document.activeElement?.click();if(pressed(1))phone(false);
    }
    if(pressed(8)&&!paused)startTraining();if(pressed(11)&&!paused)startMatch();
    if(!paused&&!wasPaused&&!pressed(9)){
      if(pressed(settings.pad.shoot))kick();if(pressed(settings.pad.pass))kick(7);
      if(pressed(settings.pad.interact))interact();if(pressed(settings.pad.tackle))tackle();
      if(pressed(settings.pad.camera))camera();if(pressed(settings.pad.jump))jump();
      yaw-=input.look.x*dt*2.5*settings.sensitivity;
      pitch=clamp(pitch+input.look.z*dt*1.5*settings.sensitivity,.04,.9);
    }
  }
  prevButtons=b;
  return{x:input.move.x,z:input.move.z,run:b[settings.pad.run]};
}
function simulate(dt,g){let {x,z,run}=movementIntent(cameraMode===3?new Set():keys,cameraMode===3?{x:0,z:0,run:false}:touch,cameraMode===3?{x:0,z:0,run:false}:g,settings.bindings);let l=len(x,z);let physical=state.identity?Math.max(.88,Math.min(1.08,1+(state.identity.height-153)*.003-(state.identity.weight-46)*.002)):1;let speed=(run?5.4:2.85)*(.55+state.energy*.0045)*physical;if(l>.04){x/=Math.max(1,l);z/=Math.max(1,l);let dx=x*Math.cos(yaw)+z*Math.sin(yaw),dz=-x*Math.sin(yaw)+z*Math.cos(yaw);let nx=clamp(state.x+dx*speed*dt,-72,51),nz=clamp(state.z+dz*speed*dt,-48,48);if(!buildings.some(b=>Math.abs(nx-b.x)<b.w/2+.3&&Math.abs(nz-b.z)<b.d/2+.3)){state.x=nx;state.z=nz}state.yaw=Math.atan2(dx,dz);velocity=speed;steps+=dt*speed*3;state.energy=clamp(state.energy-dt*(run?.09:.025)*{easy:.65,normal:1,hard:1.45}[settings.life]*{accesible:.7,realista:1,extrema:1.55}[state.identity?.lifeDifficulty||'realista'],0,100);if(len(state.x-ball.x,state.z-ball.z)<.88&&ball.y<.45&&len(ball.vx,ball.vz)<speed+2){ball.x=state.x+dx*.72;ball.z=state.z+dz*.72;ball.vx=dx*speed*.8;ball.vz=dz*speed*.8}}else{velocity=0;state.energy=clamp(state.energy+dt*.02,0,100)}state.hunger=clamp(state.hunger+dt*.028*{easy:.65,normal:1,hard:1.45}[settings.life]*{accesible:.7,realista:1,extrema:1.55}[state.identity?.lifeDifficulty||'realista'],0,100);state.minutes+=dt*.8;kickAnim=Math.max(0,kickAnim-dt);goalCooldown=Math.max(0,goalCooldown-dt);const before={...ball};stepBall(ball,dt);if(training.active||match.active){stepKeeper(keeper,ball,dt);if(keeperSave(before,ball,keeper)){if(training.active&&shotPending){training.saves++;shotPending=false;}lastTouch='away';notify('¡Atajada! Buscá un rincón.');}}const event=advanceMatch(match,ball,state,dt,{easy:2.1,normal:2.8,hard:3.7}[settings.sport]);if(event==='robo'){lastTouch='away';notify('¡Robo de pelota!')}if(event==='fuera de juego'){restartPlay(match.pendingRestart);save(true)}if(event==='compañero')lastTouch='home';if(event==='descanso')notify('Segundo tiempo.');if(event==='final')finishMatch();if(match.active){match.contactCooldown=Math.max(0,(match.contactCooldown||0)-dt);if(match.restartFor==='away'){match.restartTimer=Math.max(0,(match.restartTimer||0)-dt);if(!match.restartTimer){ball.vx=(state.x-ball.x)*.18;ball.vz=-10;ball.vy=.7;match.restartFor=null;match.restartType=null;match.possessionCooldown=1;}}else if(!match.restartFor&&!match.contactCooldown&&!match.pendingRestart){const hit=match.opponents.map((actor,index)=>({actor,index,distance:len(actor.x-state.x,actor.z-state.z)})).sort((a,b)=>a.distance-b.distance)[0];if(hit?.distance<.75&&len(ball.x-state.x,ball.z-state.z)<2.2&&velocity>1.8){match.contactCooldown=2;const foul=adjudicateContact(match,'away-'+hit.index,'away','home',state.x,state.z,velocity+2.8);if(foul){restartPlay(foul);save(true);}}}}if(match.active&&ball.vz<0){const reversed={...ball,z:-ball.z,vz:-ball.vz};const prior={...before,z:-before.z,vz:-before.vz};const mirroredKeeper={...homeKeeper,z:-homeKeeper.z};stepKeeper(mirroredKeeper,reversed,dt);homeKeeper.x=mirroredKeeper.x;if(keeperSave(prior,reversed,mirroredKeeper)){ball.z=-reversed.z;ball.vz=-reversed.vz;ball.vx=reversed.vx;ball.vy=reversed.vy;lastTouch='home';notify('¡Atajó tu arquero!');}}const goal=crossedGoal(before,ball);if(goalCooldown===0&&goal){cancelOffside(match);match.restartFor=null;if(!match.active||goal===1)state.goals++;recordGoal(match,goal);if(training.active&&goal===1&&shotPending){training.goals++;shotPending=false;}if(match.active){state.x=0;state.z=goal===1?19:-19;state.yaw=goal===1?0:Math.PI;resetBall();}goalCooldown=2;events.emit('football:goal',{side:goal});notify('¡GOL!');if(match.active)save(true);ball.vx*=.2;ball.vz*=.2}if(match.active&&!goal){const restart=classifyRestart(ball,lastTouch);if(restart){cancelOffside(match);restartPlay(restart);save(true);}}if(Math.abs(ball.x)>36||Math.abs(ball.z)>47){ball.x=clamp(ball.x,-36,36);ball.z=clamp(ball.z,-47,47);ball.vx=ball.vz=0}if(training.active&&goalCooldown===0&&(Math.abs(ball.z)>33||Math.abs(ball.x)>18)){state.x=0;state.z=20;state.yaw=0;resetBall();}if(tickTraining(training,dt))completeTraining();if(mode==='career'){autosaveAccum+=dt;if(autosaveAccum>=(match.active?5:30)){autosaveAccum=0;save(true);}}}

function render(now){
  const dt=Math.min(config.simulation.maxFrameDelta,(now-last)/1000);last=now;
  const g=gamepad(dt);
  if(started&&!paused){if(cameraMode===3){const move=movementIntent(keys,touch,g,settings.bindings);freeCamera.step(dt,{x:move.x,z:move.z,up:(keys.has('KeyU')?1:0)-(keys.has('KeyO')?1:0)},yaw,buildings)}if(mode==='career')playSeconds+=dt;accumulator+=dt*settings.speed;while(accumulator>=config.simulation.step){simulate(config.simulation.step,g);accumulator-=config.simulation.step}}
  else accumulator=0;
  if(now-lastDraw>=1000/settings.fps){if(scenes.current!=='menu'||!previewRenderer||$('creatorForm').hidden)renderer.drawFrame(now,{...gameState.current,yaw,pitch,cameraMode,steps,velocity,kickAnim,animationCue,paused,view:cameraPose({state,yaw,pitch,cameraMode,fov:settings.fov,free:freeCamera.position,buildings})});lastDraw=now;}
  if(previewRenderer&&!$('creatorForm').hidden&&['new','solo'].includes(menuRoute))previewRenderer.drawFrame(now,{state:{...state,identity:previewProfile,club:previewProfile.formativeClub,previewAge:Number($('previewAge').value)||12,minutes:480},ball,yaw:previewYaw,pitch:0,cameraMode:0,training,match,keeper,homeKeeper,steps:0,velocity:0,kickAnim:0});
  if(now-lastHud>180){updateHud();lastHud=now}
  requestAnimationFrame(render);
}
requestAnimationFrame(render);
// Small diagnostics interface for automated smoke tests, not an online service.
window.futbolReal={snapshot:()=>({...gameState.snapshot(),cameraMode,started,paused,scene:scenes.current,playSeconds,careerName,activeSlot}),graphics:()=>({world:renderer.characterDiagnostics?.()||{backend:'WebGL1'},creator:previewRenderer?.characterDiagnostics?.()||null,cue:animationCue?.kind||null,human:typeof WebGL2RenderingContext!=='undefined'?humanAssetStatus():null})};
if(typeof WebGL2RenderingContext!=='undefined')loadHumanModel().catch(error=>{$('menuStatus').textContent='Modelo humano no disponible: se mantiene el personaje provisional.'});
