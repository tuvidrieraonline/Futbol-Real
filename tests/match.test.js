import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, advanceMatch, recordGoal, classifyRestart, isOffside,
  beginPass, resolveOffside, cancelOffside, adjudicateContact, applyMatchRestart } from '../src/match.js';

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
  match.opponents[0].z = 31.2;
  assert.equal(isOffside({ z: 31 }, { z: 2 }, match.opponents), true);
  assert.equal(isOffside({ z: 30.9 }, { z: 2 }, match.opponents), false);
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

test('offside snapshots the pass position but whistles only on effective involvement', () => {
  const match = createMatch();
  match.active = true;
  const receiver = match.teammates[0];
  receiver.x = 0;
  receiver.z = 18;
  const ball = { x: 0, y: .22, z: 3, vx: 4, vy: 0, vz: 12 };
  assert.equal(beginPass(match, ball, receiver), true);
  assert.equal(match.pendingRestart, null);
  // Later movement of defenders does not change the decision made at the kick.
  for (const defender of match.opponents) defender.z = 22;
  assert.equal(resolveOffside(match, ball, receiver), null);
  ball.z = 18;
  assert.equal(resolveOffside(match, ball, match.teammates[1]), null);
  assert.deepEqual(resolveOffside(match, ball, receiver), {
    type: 'fuera de juego', side: 'away', x: 0, z: 18
  });
  assert.equal(resolveOffside(match, ball, receiver), null);
  assert.equal(applyMatchRestart(match, ball), true);
  assert.equal(ball.vx, 0);
  assert.equal(ball.vz, 0);
  assert.equal(ball.y, .22);
  assert.equal(match.pendingOffside, null);
  assert.equal(applyMatchRestart(match, ball), false);
});

test('legal pass and defender interception cancel a pending offside', () => {
  const match = createMatch();
  match.active = true;
  const receiver = match.teammates[0];
  receiver.z = 20;
  const ball = { x: receiver.x, y: .22, z: 21 };
  assert.equal(beginPass(match, ball, receiver), false); // Behind ball at kick.
  ball.z = 3;
  assert.equal(beginPass(match, ball, receiver), true);
  cancelOffside(match); // Defender deliberately controls the ball.
  ball.z = 20;
  assert.equal(resolveOffside(match, ball, receiver), null);
  const awayReceiver = match.opponents[0];
  awayReceiver.z = -20;
  ball.z = -3;
  assert.equal(beginPass(match, ball, awayReceiver, 'away'), true);
  ball.z = -20;
  ball.x = awayReceiver.x;
  assert.equal(resolveOffside(match, ball, awayReceiver, 'away').side, 'home');
});

test('automatic teammate touch whistles offside before a clearance; dismissed defender does not play', () => {
  const match = createMatch();
  match.active = true;
  const player = { x: 0, z: 10 };
  const receiver = match.teammates[0];
  receiver.x = 0;
  receiver.z = 18;
  receiver.baseX = 0;
  receiver.baseZ = 18;
  const ball = { x: 0, z: 5, y: .22, vx: 0, vy: 0, vz: 0 };
  assert.equal(beginPass(match, ball, receiver), true);
  ball.z = 18;
  match.possessionCooldown = 0;
  assert.equal(advanceMatch(match, ball, player, .01), 'fuera de juego');
  assert.equal(ball.vz, 0);
  assert.equal(match.pendingRestart.side, 'away');
  applyMatchRestart(match, ball);
  const opponent = match.opponents[0];
  match.cards.away['away-0'] = { yellow: 1, red: true };
  opponent.x = ball.x;
  opponent.z = ball.z;
  for (const other of match.opponents.slice(1)) { other.x = 16; other.z = -30; }
  ball.x = opponent.x;
  ball.z = opponent.z;
  match.possessionCooldown = 0;
  assert.notEqual(advanceMatch(match, ball, player, .01), 'robo');
});

test('flagged receiver challenges a defender at the ball before defender control', () => {
  const match = createMatch();
  match.active = true;
  const receiver = match.teammates[0];
  receiver.x = 0;
  receiver.z = 18;
  const ball = { x: 0, z: 3, y: .22, vx: 0, vy: 0, vz: 0 };
  assert.equal(beginPass(match, ball, receiver), true);
  ball.z = 18;
  match.opponents[0].x = 0;
  match.opponents[0].z = 18;
  for (const opponent of match.opponents.slice(1)) { opponent.x = 17; opponent.z = -29; }
  assert.equal(advanceMatch(match, ball, { x: 0, z: 2 }, .01), 'fuera de juego');
  assert.equal(match.pendingRestart.side, 'away');
  assert.equal(ball.vz, 0);
});

test('minor contact is legal; foul awards a free kick once with no card', () => {
  const match = createMatch();
  match.active = true;
  const ball = { x: 5, z: 5, y: 1, vx: 2, vy: -1, vz: -3 };
  assert.equal(adjudicateContact(match, 'away-0', 'away', 'home', 5, 5, 2.3), null);
  const foul = adjudicateContact(match, 'away-0', 'away', 'home', 5, 5, 3);
  assert.equal(foul.type, 'tiro libre');
  assert.equal(foul.side, 'home');
  assert.equal(foul.card, null);
  assert.equal(adjudicateContact(match, 'away-0', 'away', 'home', 5, 5, 5), null);
  assert.equal(applyMatchRestart(match, ball), true);
  assert.deepEqual([ball.x, ball.z, ball.vx, ball.vy, ball.vz], [5, 5, 0, 0, 0]);
  assert.equal(applyMatchRestart(match, ball, foul), false);
});

test('reckless tackle is yellow, second caution is red and violent tackle directly red', () => {
  const match = createMatch();
  match.active = true;
  const ball = { x: 0, y: .22, z: 0 };
  const first = adjudicateContact(match, 'away-2', 'away', 'home', 0, 0, 4.5);
  assert.equal(first.card, 'amarilla');
  assert.deepEqual(match.cards.away['away-2'], { yellow: 1, red: false });
  applyMatchRestart(match, ball);
  const second = adjudicateContact(match, 'away-2', 'away', 'home', 0, 0, 4.2);
  assert.equal(second.card, 'roja');
  assert.equal(match.cards.away['away-2'].red, true);
  applyMatchRestart(match, ball);
  assert.equal(adjudicateContact(match, 'away-2', 'away', 'home', 0, 0, 4.2), null);
  assert.equal(adjudicateContact(match, 'home-player', 'home', 'away', 0, 0, 7.1).card, 'roja');
});

test('foul inside defender penalty area awards a penalty to the attacking side', () => {
  const match = createMatch();
  match.active = true;
  const north = adjudicateContact(match, 'away-1', 'away', 'home', 3, 25, 3);
  assert.deepEqual([north.type, north.side, north.x, north.z], ['penal', 'home', 0, 26]);
  const ball = { x: 3, z: 25, y: .22 };
  applyMatchRestart(match, ball);
  const south = adjudicateContact(match, 'home-1', 'home', 'away', -3, -25, 4);
  assert.deepEqual([south.type, south.side, south.x, south.z, south.card],
    ['penal', 'away', 0, -26, 'amarilla']);
  applyMatchRestart(match, ball);
  assert.equal(adjudicateContact(match, 'away-1', 'away', 'home', 12, 25, 3).type, 'tiro libre');
});
