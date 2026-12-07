import { clamp } from './core.js';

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
    period: 1, resultRecorded: false };
}

export function advanceMatch(match, ball, player, dt) {
  if (!match.active) return null;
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
  const nearest = [...match.opponents].sort((a, b) =>
    Math.hypot(a.x - ball.x, a.z - ball.z) - Math.hypot(b.x - ball.x, b.z - ball.z)
  );
  for (const opponent of match.opponents) {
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
      const targetX = clamp((player.x - ball.x) * -.4, -3, 3);
      ball.vx = targetX;
      ball.vz = -11;
      ball.vy = .6;
      match.possessionCooldown = 1.3;
      return 'robo';
    }
  }
  for (const teammate of match.teammates) {
    const x = clamp(teammate.baseX + (player.x - teammate.baseX) * .18, -16, 16);
    const z = clamp(teammate.baseZ + (ball.z - teammate.baseZ) * .2, -28, 29);
    const dx = x - teammate.x, dz = z - teammate.z;
    const distance = Math.hypot(dx, dz);
    if (distance > .01) {
      const travel = Math.min(2.1 * dt, distance);
      teammate.x += dx / distance * travel;
      teammate.z += dz / distance * travel;
    }
  }
  return null;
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
