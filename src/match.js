import { clamp, PITCH } from './core.js';

export function createMatch() {
  const positions = [
    [-12, -22], [-4, -23], [4, -23], [12, -22],
    [-12, -8], [0, -7], [12, -8],
    [-9, 9], [0, 10], [9, 9]
  ];
  // The controllable player fills the tenth field position on the home side.
  const teammates = positions.filter((_, index) => index !== 8)
    .map(([x, z]) => ({ x, z: -z, baseX: x, baseZ: -z }));
  const opponents = positions.map(([x, z]) => ({ x, z, baseX: x, baseZ: z }));
  return { active: false, remaining: 180, home: 0, away: 0, finished: false,
    opponents, teammates, teammate: teammates[0], possessionCooldown: 0,
    period: 1, resultRecorded: false, pendingOffside: null,
    pendingRestart: null, cards: { home: {}, away: {} } };
}

export function advanceMatch(match, ball, player, dt) {
  if (!match.active) return null;
  match.cards ??= { home: {}, away: {} };
  match.remaining = Math.max(0, match.remaining - dt);
  match.possessionCooldown = Math.max(0, match.possessionCooldown - dt);
  if (match.remaining === 0) {
    match.active = false;
    match.finished = true;
    return 'final';
  }
  if (match.period === 1 && match.remaining <= 90) {
    match.period = 2;
    return 'descanso';
  }
  if (match.restartFor || match.pendingRestart) return null;
  const nearest = match.opponents.filter((_, index) =>
    !match.cards.away[`away-${index}`]?.red).sort((a, b) =>
    Math.hypot(a.x - ball.x, a.z - ball.z) - Math.hypot(b.x - ball.x, b.z - ball.z)
  );
  for (const opponent of match.opponents) {
    if (match.cards.away[`away-${match.opponents.indexOf(opponent)}`]?.red) continue;
    const chasing = nearest.indexOf(opponent) < 2;
    const targetX = chasing ? ball.x : opponent.baseX + clamp(ball.x * .16, -3, 3);
    const targetZ = chasing ? ball.z : opponent.baseZ + clamp(ball.z * .12, -4, 4);
    const dx = targetX - opponent.x;
    const dz = targetZ - opponent.z;
    const distance = Math.hypot(dx, dz);
    if (distance > .5) {
      const travel = Math.min(2.8 * dt, distance - .5);
      opponent.x = clamp(opponent.x + dx / distance * travel, -17, 17);
      opponent.z = clamp(opponent.z + dz / distance * travel, -31, 31);
    }
    if (chasing && Math.hypot(ball.x - opponent.x, ball.z - opponent.z) < 1.05 && ball.y < .55 && !match.possessionCooldown) {
      const pending = match.pendingOffside;
      const flagged = pending?.side === 'home' ? match.teammates[pending.receiverIndex] : null;
      if (flagged && Math.hypot(flagged.x - opponent.x, flagged.z - opponent.z) < 1.4 &&
          Math.hypot(flagged.x - ball.x, flagged.z - ball.z) < 1.1 &&
          resolveOffside(match, ball, flagged)) return 'fuera de juego';
      cancelOffside(match);
      const targetX = clamp((player.x - ball.x) * -.4, -3, 3);
      ball.vx = targetX;
      ball.vz = -11;
      ball.vy = .6;
      match.possessionCooldown = 1.3;
      return 'robo';
    }
  }
  for (const teammate of match.teammates) {
    if (match.cards.home[`home-${match.teammates.indexOf(teammate)}`]?.red) continue;
    const ballDistance = Math.hypot(ball.x - teammate.x, ball.z - teammate.z);
    const helping = ballDistance < 5 && teammate.z > ball.z - 8;
    const x = helping ? ball.x : clamp(teammate.baseX + (player.x - teammate.baseX) * .18, -16, 16);
    const z = helping ? ball.z : clamp(teammate.baseZ + (ball.z - teammate.baseZ) * .2, -28, 29);
    const dx = x - teammate.x, dz = z - teammate.z;
    const distance = Math.hypot(dx, dz);
    if (distance > .01) {
      const travel = Math.min(2.1 * dt, distance);
      teammate.x += dx / distance * travel;
      teammate.z += dz / distance * travel;
    }
    if (helping && Math.hypot(ball.x - teammate.x, ball.z - teammate.z) < .9 &&
        ball.y < .55 && match.possessionCooldown === 0) {
      if (resolveOffside(match, ball, teammate)) return 'fuera de juego';
      ball.vx = clamp(-ball.x * .3, -4, 4);
      ball.vz = ball.z > 19 ? 15 : 8;
      ball.vy = ball.z > 19 ? 2 : .5;
      match.possessionCooldown = 1.3;
      return 'compañero';
    }
  }
  return null;
}

// Called after ball physics and goal detection. Restart decisions use the
// physical touchline and the team that last touched the ball.
export function classifyRestart(ball, lastTouch = 'home') {
  if (Math.abs(ball.x) > PITCH.halfWidth + PITCH.radius) {
    return { type: 'saque lateral', side: lastTouch === 'home' ? 'away' : 'home',
      x: clamp(ball.x, -PITCH.halfWidth, PITCH.halfWidth),
      z: clamp(ball.z, -PITCH.halfLength, PITCH.halfLength) };
  }
  if (Math.abs(ball.z) > PITCH.halfLength + PITCH.radius) {
    const north = ball.z > 0;
    const defending = north ? 'away' : 'home';
    const attacking = north ? 'home' : 'away';
    const type = lastTouch === defending ? 'córner' : 'saque de arco';
    return { type, side: type === 'córner' ? attacking : defending,
      x: type === 'córner' ? Math.sign(ball.x || 1) * PITCH.halfWidth : 0,
      z: Math.sign(ball.z) * (type === 'córner' ? PITCH.halfLength : PITCH.halfLength - 5) };
  }
  return null;
}

// Home attacks north. The keeper guards z = 30.9; second-last includes him.
// Position is sampled at the instant the pass leaves the foot.
export function isOffside(receiver, ball, opponents) {
  if (receiver.z <= 0 || receiver.z <= ball.z) return false;
  const ordered = [...opponents.map(defender => defender.z), 30.9].sort((a, b) => b - a);
  return receiver.z > ordered[1];
}

// Snapshot the positions when the pass is struck. Being in an offside
// position alone is not an offence; involvement is checked separately.
export function beginPass(match, ball, receiver, side = 'home') {
  match.pendingOffside = null;
  if (!match.active || match.pendingRestart || !receiver || !['home', 'away'].includes(side)) return false;
  const team = side === 'home' ? match.teammates : match.opponents;
  const defenders = side === 'home' ? match.opponents : match.teammates;
  const index = team.indexOf(receiver);
  if (index < 0) return false;
  const orderedAwayDefenders = [...defenders.map(defender => defender.z), -30.9]
    .sort((a, b) => a - b);
  const offside = side === 'home'
    ? isOffside(receiver, ball, defenders)
    : receiver.z < 0 && receiver.z < ball.z && receiver.z < orderedAwayDefenders[1];
  if (offside) match.pendingOffside = { side, receiverIndex: index,
    x: receiver.x, z: receiver.z };
  return offside;
}

export function resolveOffside(match, ball, actor, side = 'home') {
  const pending = match.pendingOffside;
  if (!match.active || !pending || pending.side !== side || match.pendingRestart) return null;
  const team = side === 'home' ? match.teammates : match.opponents;
  if (team[pending.receiverIndex] !== actor) return null;
  if (!actor || ball.y > 1.9 || Math.hypot(ball.x - actor.x, ball.z - actor.z) > 1.1) return null;
  const restart = { type: 'fuera de juego', side: side === 'home' ? 'away' : 'home',
    x: clamp(actor.x, -PITCH.halfWidth, PITCH.halfWidth),
    z: clamp(actor.z, -PITCH.halfLength, PITCH.halfLength) };
  match.pendingRestart = restart;
  match.pendingOffside = null;
  return restart;
}

export function cancelOffside(match) {
  match.pendingOffside = null;
}

// Called for a contact event computed by the game. The collision speed is
// supplied in m/s. A goalkeeper is not treated as an ordinary tackle here.
export function adjudicateContact(match, offenderId, offenderSide, victimSide, x, z, relativeSpeed) {
  if (!match.active || match.pendingRestart || offenderSide === victimSide ||
      !['home', 'away'].includes(offenderSide) || !['home', 'away'].includes(victimSide) ||
      !Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(relativeSpeed) ||
      relativeSpeed < 2.4) return null;
  match.cards ??= { home: {}, away: {} };
  const booked = match.cards[offenderSide][offenderId] ?? { yellow: 0, red: false };
  if (booked.red) return null;
  const red = relativeSpeed >= 7 || (relativeSpeed >= 4 && booked.yellow >= 1);
  const yellow = !red && relativeSpeed >= 4;
  if (red) booked.red = true;
  else if (yellow) booked.yellow++;
  match.cards[offenderSide][offenderId] = booked;
  const penaltyArea = Math.abs(x) < 11 &&
    (offenderSide === 'away' ? z > 22 : z < -22);
  const restart = { type: penaltyArea ? 'penal' : 'tiro libre',
    side: victimSide,
    x: penaltyArea ? 0 : clamp(x, -PITCH.halfWidth, PITCH.halfWidth),
    z: penaltyArea ? (offenderSide === 'away' ? 26 : -26)
      : clamp(z, -PITCH.halfLength, PITCH.halfLength),
    card: red ? 'roja' : yellow ? 'amarilla' : null,
    offenderId };
  match.pendingRestart = restart;
  match.pendingOffside = null;
  return restart;
}

export function applyMatchRestart(match, ball, restart = match.pendingRestart) {
  if (!restart || !match.active || restart !== match.pendingRestart) return false;
  ball.x = restart.x;
  ball.z = restart.z;
  ball.y = PITCH.radius;
  ball.vx = ball.vy = ball.vz = 0;
  match.pendingRestart = null;
  match.pendingOffside = null;
  match.possessionCooldown = .8;
  return true;
}

export function passTarget(match, player) {
  return match.teammates
    .filter(teammate => teammate.z > player.z - 4)
    .sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z))[0] ?? null;
}

export function recordGoal(match, side) {
  if (!match.active) return;
  if (side === 1) match.home++;
  if (side === -1) match.away++;
}
