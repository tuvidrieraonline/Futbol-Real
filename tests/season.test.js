import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeason, recordSeasonMatch, advanceSeason, restoreSeason, weekOf } from '../src/season.js';
import { createCareer, advanceWeek, decodeSave } from '../src/core.js';

test('a juvenile season closes once and starts a new year with a final table', () => {
  const career = createCareer();
  const player = { name:'Emi', country:'Uruguay', club:'Peñarol', age:12,
    minutes:480, day:15, x:0, z:0, energy:100, hunger:0, goals:0, money:500 };
  recordSeasonMatch(career.season, { home:2, away:1 }, weekOf(player.minutes));
  for(let week=0;week<52;week++) advanceWeek(player,career);
  assert.equal(career.seasonHistory.length,1);
  assert.equal(career.seasonHistory[0].number,1);
  assert.equal(career.seasonHistory[0].table.length,4);
  assert.equal(career.season.number,2);
  const save=JSON.stringify({version:3,state:player,ball:{x:0,z:0,y:.22,vx:0,vz:0,vy:0},career});
  const loaded=decodeSave(save,player,{x:0,z:0,y:.22,vx:0,vz:0,vy:0}).career;
  assert.equal(loaded.seasonHistory.length,1);
  assert.equal(loaded.season.number,2);
  advanceWeek(player,loaded);
  assert.equal(loaded.seasonHistory.length,1);
  assert.equal(loaded.season.clubs.user.played,0);
});

test('only one player fixture per week counts and table survives reload', () => {
  const season=createSeason();
  assert.equal(recordSeasonMatch(season,{home:3,away:0},0),true);
  assert.equal(recordSeasonMatch(season,{home:3,away:0},0),false);
  assert.equal(season.clubs.user.points,3);
  assert.equal(restoreSeason(JSON.parse(JSON.stringify(season))).clubs.user.points,3);
  const history=[];
  const result=advanceSeason(season,history,52,'Peñarol');
  assert.equal(result.closed.table.some(row=>row.club==='Peñarol'),true);
  assert.equal(history.length,1);
});
test('rivals advance through skipped weeks without duplicating after reload', () => {
  const history=[];
  const first=advanceSeason(createSeason(),history,15,'Peñarol');
  const snapshot=JSON.stringify(first.season);
  const repeat=advanceSeason(restoreSeason(first.season),history,15,'Peñarol');
  assert.equal(JSON.stringify(repeat.season),snapshot);
  const next=advanceSeason(repeat.season,history,104,'Peñarol');
  assert.deepEqual(history.map(item=>item.number),[1,2]);
  assert.equal(next.season.number,3);
  assert.equal(next.season.lastSimulatedWeek,104);
});
