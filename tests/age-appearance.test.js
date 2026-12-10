import test from 'node:test';
import assert from 'node:assert/strict';
import {ageMorphWeights} from '../src/age-appearance.js';
import {deriveBodyProfile} from '../src/physical-development.js';

test('every preview year from 12 to 80 changes the same mesh morph influences',()=>{
  let previous;
  for(let age=12;age<=80;age++){
    const weights=ageMorphWeights(age);
    assert.ok(Object.values(weights).every(weight=>weight>=0&&weight<=1));
    if(previous)assert.notDeepEqual(weights,previous,'geometry must change at age '+age);
    previous=weights;
  }
  assert.equal(ageMorphWeights(12).Age12,1);
  assert.equal(ageMorphWeights(80).Age70,1);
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
