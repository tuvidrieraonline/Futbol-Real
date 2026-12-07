// Integration harness for UI wiring and simulation, not a GPU/visual test.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import * as core from '../src/core.js';
import * as matchLogic from '../src/match.js';
import * as seasonLogic from '../src/season.js';

test('career starts, training pauses, finishes, saves and loads through UI handlers', () => {
  const storage=new Map(), listeners={}, elements=new Map();
  const gl=new Proxy({}, {get:(_,k)=>k==='getShaderParameter'||k==='getProgramParameter'?()=>true:()=>({})});
  function element(id) {
    if(!elements.has(id)) elements.set(id,{
      value:({nameInput:'Emi',country:'Uruguay',club:'Peñarol'})[id]||'',
      style:{},classList:{add(){},remove(){}},hidden:false,clientWidth:1280,clientHeight:720,
      addEventListener(){},setPointerCapture(){},getContext:()=>gl,replaceChildren(){},
      matches:()=>false,click(){this.onclick?.()},focus(){},
    });
    return elements.get(id);
  }
  const window={addEventListener:(name,fn)=>listeners[name]=fn};
  const context=vm.createContext({...core,...matchLogic,...seasonLogic,window,
    document:{getElementById:element,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})},
    navigator:{getGamepads:()=>[]},performance:{now:()=>0},requestAnimationFrame(){},
    setTimeout:()=>0,clearTimeout(){},devicePixelRatio:1,
    localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)}
  });
  const js=readFileSync(new URL('../src/game.js',import.meta.url),'utf8').replace(/^import .*?;\n/gm,'');
  vm.runInContext(js,context);
  element('play').click();
  assert.equal(window.futbolReal.snapshot().state.name,'Emi');
  element('training').click();
  assert.equal(window.futbolReal.snapshot().training.active,true);
  vm.runInContext('render(16)',context);
  element('phoneBtn').click();
  const remaining=window.futbolReal.snapshot().training.remaining;
  vm.runInContext('render(1000)',context);
  assert.equal(window.futbolReal.snapshot().training.remaining,remaining);
  element('closePhone').click();
  vm.runInContext('for(let i=0;i<14401;i++)simulate(STEP,{x:0,z:0,run:false})',context);
  assert.equal(window.futbolReal.snapshot().career.sessions,1);
  assert.ok(storage.has('futbol-real-v03'));
  element('load').click();
  assert.equal(window.futbolReal.snapshot().career.sessions,1);
  element('match').click();
  assert.equal(window.futbolReal.snapshot().match.active,true);
  element('save').click();
  element('load').click();
  assert.equal(window.futbolReal.snapshot().match.active,true);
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
