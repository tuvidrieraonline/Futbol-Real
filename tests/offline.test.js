import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

test('offline HTML contains every script and style without external references', () => {
  execFileSync('python3', ['scripts/build-offline.py']);
  const html = readFileSync('dist/Futbol-Real.html', 'utf8');
  assert.match(html, /function startMatch\(/);
  assert.match(html, /function createSeason\(/);
  assert.match(html, /function advanceMatch\(/);
  assert.doesNotMatch(html, /<script[^>]*src=|<link[^>]*href=|^import |^export /m);
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script);
  execFileSync('node', ['--check', '-'], { input: script });
});

test('bundled HTML actually initializes the existing menu and persists a career',()=>{
  const html=readFileSync('dist/Futbol-Real.html','utf8');
  const script=html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script);
  const elements=new Map(),storage=new Map();
  const gl=new Proxy({}, {get:(_,key)=>key==='getShaderParameter'||key==='getProgramParameter'?()=>true:()=>({})});
  const element=id=>{
    if(!elements.has(id))elements.set(id,{
      value:({nameInput:'Emi',country:'Uruguay',club:'Peñarol',slot:'1'})[id]||'',
      style:{},classList:{add(){},remove(){}},hidden:false,clientWidth:800,clientHeight:600,
      addEventListener(){},querySelectorAll:()=>[],ownerDocument:{activeElement:null},setPointerCapture(){},getContext:()=>gl,
      replaceChildren(){},matches:()=>false,click(){this.onclick?.()}
    });
    return elements.get(id);
  };
  const window={addEventListener(){}};
  const context=vm.createContext({window,document:{getElementById:element,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})},
    performance:{now:()=>0},requestAnimationFrame(){},navigator:{getGamepads:()=>[]},
    setTimeout:()=>0,clearTimeout(){},devicePixelRatio:1,
    localStorage:{getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)}});
  vm.runInContext(script,context);
  element('play').click();
  assert.equal(window.futbolReal.snapshot().state.name,'Emi');
  assert.equal(window.futbolReal.snapshot().scene,'world');
  assert.equal(JSON.parse(storage.get('futbol-real-v04')).game.version,3);
});
