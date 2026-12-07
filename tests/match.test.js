import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, advanceMatch, recordGoal } from '../src/match.js';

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
