import test from 'node:test';
import assert from 'node:assert/strict';
import { generateNpcAppearance, appearanceForActor } from '../src/npc-appearance.js';
import { HUMAN_MORPHS } from '../src/player-creator.js';

test('actors have reproducible, distinct traits without sharing the avatar profile',()=>{
  const first=generateNpcAppearance('teammate0'),again=generateNpcAppearance('teammate0'),other=generateNpcAppearance('teammate1');
  assert.deepEqual(first,again);
  assert.notDeepEqual(first,other);
  assert.deepEqual(Object.keys(first.morphs).sort(),Object.values(HUMAN_MORPHS).flat().sort());
  assert.ok(Object.values(first.morphs).every(value=>value>=0&&value<=1));
});

test('home teammates and goalkeeper do not inherit the protagonist appearance',()=>{
  const avatar={skin:'oscura',morphs:{'nose-volume-incr':.95}};
  assert.equal(appearanceForActor('player',avatar),avatar);
  for(const id of ['teammate0','teammate1','homeKeeper','opponent0','npc1']){
    const appearance=appearanceForActor(id,avatar);
    assert.notEqual(appearance,avatar);
    assert.deepEqual(appearance,appearanceForActor(id,avatar));
  }
});

test('family generation inherits compatible traits and bounded morphs',()=>{
  const parentA=generateNpcAppearance('parent-a'),parentB=generateNpcAppearance('parent-b');
  parentA.skin='clara';parentB.skin='oscura';
  parentA.morphs['nose-volume-incr']=1;parentB.morphs['nose-volume-incr']=0;
  const child=generateNpcAppearance('child',{parents:[parentA,parentB]});
  assert.ok(['clara','oscura'].includes(child.skin));
  assert.ok(child.morphs['nose-volume-incr']>=.44&&child.morphs['nose-volume-incr']<=.56);
  assert.deepEqual(child,generateNpcAppearance('child',{parents:[parentA,parentB]}));
});

