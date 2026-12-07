import { clamp } from './physics.js';

// Deterministic, local opponent navigation. A later tactical AI can replace
// this policy without changing possession or referee rules.
export function moveOpponent(opponent, ball, dt, chasing, speed=2.8) {
  const targetX = chasing ? ball.x : opponent.baseX + clamp(ball.x * .16, -3, 3);
  const targetZ = chasing ? ball.z : opponent.baseZ + clamp(ball.z * .12, -4, 4);
  const dx = targetX - opponent.x, dz = targetZ - opponent.z;
  const distance = Math.hypot(dx, dz);
  if (distance > .5) {
    const travel = Math.min(speed * dt, distance - .5);
    opponent.x = clamp(opponent.x + dx / distance * travel, -17, 17);
    opponent.z = clamp(opponent.z + dz / distance * travel, -31, 31);
  }
}
