import { clamp } from './core.js';

export function createMatch() {
  return { active: false, remaining: 180, home: 0, away: 0, finished: false,
    opponents: [{ x: -7, z: 10 }, { x: 6, z: 3 }, { x: 0, z: -12 }],
    teammate: { x: -8, z: 17 }, possessionCooldown: 0 };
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
  for (const opponent of match.opponents) {
    const dx = ball.x - opponent.x;
    const dz = ball.z - opponent.z;
    const distance = Math.hypot(dx, dz);
    if (distance > .5) {
      const travel = Math.min(2.8 * dt, distance - .5);
      opponent.x = clamp(opponent.x + dx / distance * travel, -17, 17);
      opponent.z = clamp(opponent.z + dz / distance * travel, -31, 31);
    }
    if (distance < 1.05 && ball.y < .55 && !match.possessionCooldown) {
      const targetX = clamp((player.x - ball.x) * -.4, -3, 3);
      ball.vx = targetX;
      ball.vz = -11;
      ball.vy = .6;
      match.possessionCooldown = 1.3;
      return 'robo';
    }
  }
  match.teammate.x = clamp(player.x - 7, -16, 16);
  match.teammate.z = clamp(player.z + 5, -25, 28);
  return null;
}

export function recordGoal(match, side) {
  if (!match.active) return;
  if (side === 1) match.home++;
  if (side === -1) match.away++;
}
