import test from 'node:test';
import assert from 'node:assert/strict';
import {ageMorphWeights} from '../src/age-appearance.js';
import {deriveBodyProfile} from '../src/physical-development.js';
import {decodeSave} from '../src/core.js';

test('every preview year from 12 to 80 changes the same mesh morph influences',()=>{
  let previous;
  for(let age=12;age<=80;age++){
    const weights=ageMorphWeights(age);
    assert.ok(Object.values(weights).every(weight=>weight>=0&&weight<=1));
    if(previous)assert.notDeepEqual(weights,previous,'geometry must change at age '+age);
    previous=weights;
  }
  assert.ok(ageMorphWeights(12)['caucasian-male-child']>.5);
  assert.equal(ageMorphWeights(20)['caucasian-male-young'],1);
  assert.equal(ageMorphWeights(80)['caucasian-male-old'],1);
  assert.deepEqual(ageMorphWeights(90),ageMorphWeights(80));
});

test('body profile advances through old age without overwriting birth measurements',()=>{
  const identity={height:153,weight:46,gender:'masculino'};
  const child=deriveBodyProfile(identity,12),adult=deriveBodyProfile(identity,25),senior=deriveBodyProfile(identity,80);
  assert.ok(child.height<adult.height);
  assert.ok(senior.height<adult.height);
  assert.equal(senior.age,80);
  assert.deepEqual(identity,{height:153,weight:46,gender:'masculino'});
});

test('save decoder preserves age 80 for a continued career',()=>{
  const baseline={name:'Mateo',country:'Uruguay',club:'Peñarol',age:12,x:0,z:0,energy:100,hunger:0,money:0,minutes:0,day:15,goals:0};
  const ball={x:0,z:0,y:.2,vx:0,vz:0,vy:0};
  const loaded=decodeSave(JSON.stringify({version:3,state:{...baseline,age:80},ball}),baseline,ball);
  assert.equal(loaded.state.age,80);
});
