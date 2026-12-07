import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, advanceMatch, recordGoal, classifyRestart, isOffside } from '../src/match.js';

test('match counts goals for the correct side and finishes only once', () => {
  const match = createMatch();
  assert.equal(match.teammates.length, 9);
  assert.equal(match.opponents.length, 10);
  match.active = true;
  const player = { x: 0, z: 12 };
  const ball = { x: 0, z: 0, y: 2, vx: 0, vz: 0, vy: 0 };
  recordGoal(match, 1);
  recordGoal(match, -1);
  assert.equal(match.home, 1);
  assert.equal(match.away, 1);
  assert.equal(advanceMatch(match, ball, player, 179), 'descanso');
  assert.equal(advanceMatch(match, ball, player, 1), 'final');
  assert.equal(advanceMatch(match, ball, player, 1), null);
  recordGoal(match, 1);
  assert.equal(match.home, 1);
});

test('a teammate moves to and clears a loose nearby ball', () => {
  const match = createMatch();
  match.active = true;
  const teammate = match.teammates[0];
  const ball = { x: teammate.x, z: teammate.z, y: .22, vx: 0, vz: 0, vy: 0 };
  const event = advanceMatch(match, ball, { x: 0, z: 20 }, .01);
  assert.equal(event, 'compañero');
  assert.ok(ball.vz > 0);
  assert.equal(advanceMatch(match, ball, { x: 0, z: 20 }, .01), null);
});

test('restart distinguishes throw-ins, corners and goal kicks', () => {
  assert.deepEqual(classifyRestart({ x: 19, z: 4 }, 'home'), {
    type: 'saque lateral', side: 'away', x: 18, z: 4
  });
  assert.equal(classifyRestart({ x: 15, z: 33 }, 'away').type, 'córner');
  assert.equal(classifyRestart({ x: 15, z: 33 }, 'home').type, 'saque de arco');
  assert.equal(classifyRestart({ x: 0, z: -33 }, 'home').side, 'away');
  assert.equal(classifyRestart({ x: 0, z: 10 }), null);
});

test('offside checks receiver against ball and second-last opponent at pass time', () => {
  const match = createMatch();
  assert.equal(isOffside({ z: 12 }, { z: 5 }, match.opponents), true);
  assert.equal(isOffside({ z: 7 }, { z: 5 }, match.opponents), false);
  assert.equal(isOffside({ z: 12 }, { z: 13 }, match.opponents), false);
  assert.equal(isOffside({ z: -2 }, { z: -10 }, match.opponents), false);
});

test('opponent is speed-limited and kicks ball toward the player goal', () => {
  const match = createMatch();
  match.active = true;
  const player = { x: 0, z: 12 };
  const ball = { x: -12, z: -22, y: .22, vx: 0, vz: 0, vy: 0 };
  assert.equal(advanceMatch(match, ball, player, .01), 'robo');
  assert.ok(ball.vz < 0);
  assert.equal(advanceMatch(match, ball, player, .01), null);
  ball.x = 17;
  ball.z = 20;
  advanceMatch(match, ball, player, .1);
  assert.ok(match.opponents[0].x <= -11.72);
});
