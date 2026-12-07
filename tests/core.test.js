import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP, createTraining, createCareer, tickTraining, finishTraining, finishCareerMatch, careerAction, crossedGoal, stepBall, stepKeeper, keeperSave, decodeSave } from '../src/core.js';
const state = {name:'Emi',country:'Uruguay',club:'Peñarol',age:12,x:0,z:10,yaw:0,energy:100,hunger:0,minutes:480,goals:0,money:500,day:15};
const ball = {x:0,z:6,y:.22,vx:0,vz:0,vy:0};
test('whole ball must cross goal line; high-speed shots use crossing coordinates', () => {
  assert.equal(crossedGoal({x:0,y:1,z:32},{x:0,y:1,z:32.5}),0);
  assert.equal(crossedGoal({x:0,y:1,z:30},{x:9,y:1,z:40}),1);
  assert.equal(crossedGoal({x:0,y:1,z:40},{x:0,y:1,z:30}),0);
  assert.equal(crossedGoal({x:3.4,y:1,z:32},{x:3.4,y:1,z:33}),0);
  assert.equal(crossedGoal({x:0,y:2.3,z:32},{x:0,y:2.3,z:33}),0);
  assert.equal(crossedGoal({x:0,y:1,z:-32},{x:0,y:1,z:-33}),-1);
});
test('ball settles above ground without gaining horizontal energy', () => {
  const b={...ball,y:3,vx:10,vy:2};
  for(let i=0;i<1200;i++) stepBall(b,STEP);
  assert.equal(b.y,.22);
  assert.equal(b.vy,0);
  assert.ok(b.vx>=0 && b.vx<.01);
});
test('keeper has bounded speed and intercepts crossed shots once', () => {
  const k={x:0,z:30.9,speed:3.1};
  stepKeeper(k,{x:10,z:20,vz:20,vx:0},.1);
  assert.ok(Math.abs(k.x-.31)<1e-9);
  const b={...ball,x:.31,z:31.1,y:1,vz:20};
  assert.equal(keeperSave({...b,z:30.5},b,k),true);
  assert.ok(b.vz<0);
  assert.equal(keeperSave({...b,z:30.5},b,k),false);
});
test('session finishes on time, rewards once and caps attributes', () => {
  const t={...createTraining(),active:true,goals:4};
  const c={...createCareer(),technique:99};
  assert.equal(tickTraining(t,119),false);
  assert.equal(tickTraining(t,2),true);
  assert.equal(t.remaining,0);
  assert.equal(finishTraining(t,c),true);
  assert.equal(finishTraining(t,c),false);
  assert.equal(c.technique,100);
  assert.equal(c.sessions,1);
});
test('daily actions consume time and cannot be farmed within a day', () => {
  const s={...state},c=createCareer();
  careerAction(s,c,'school');careerAction(s,c,'school');
  assert.equal(s.minutes,570);
  assert.equal(c.school,55);
  careerAction(s,c,'family');careerAction(s,c,'rest');
  assert.equal(s.energy,100);
  assert.equal(c.family,55);
  s.minutes+=1440;careerAction(s,c,'school');
  assert.equal(c.school,60);
});
test('match result changes career and cannot be awarded twice', () => {
  const match = { finished: true, resultRecorded: false, home: 2, away: 1 };
  const career = createCareer();
  const player = { ...state };
  assert.equal(finishCareerMatch(match, career, player), true);
  assert.equal(finishCareerMatch(match, career, player), false);
  assert.equal(career.matches, 1);
  assert.equal(career.wins, 1);
  assert.equal(career.points, 3);
  assert.equal(career.technique, 12);
  assert.equal(player.energy, 85);
});
test('education, family and discipline affect match progression', () => {
  const career = { ...createCareer(), school: 62, family: 62, discipline: 62 };
  const player = { ...state };
  finishCareerMatch({ finished: true, resultRecorded: false, home: 0, away: 0 }, career, player);
  assert.equal(career.draws, 1);
  assert.equal(career.points, 1);
  assert.equal(career.technique, 12);
  finishCareerMatch({ finished: true, resultRecorded: false, home: 0, away: 1 }, career, player);
  assert.equal(career.losses, 1);
  assert.equal(career.matches, 2);
});
test('v0.1 save migrates, v0.2 keeps career, malformed saves are rejected', () => {
  const old=decodeSave(JSON.stringify({state,ball}),state,ball);
  assert.equal(old.state.name,'Emi');
  assert.equal(old.career.technique,10);
  const next=decodeSave(JSON.stringify({version:2,state:{...state,x:1e90,energy:-10},ball,career:{technique:30}}),state,ball);
  assert.equal(next.state.x,51);
  assert.equal(next.state.energy,0);
  assert.equal(next.career.technique,30);
  assert.throws(()=>decodeSave('null',state,ball));
  assert.throws(()=>decodeSave('{broken',state,ball));
  assert.throws(()=>decodeSave(JSON.stringify({version:3,state}),state,ball));
});
