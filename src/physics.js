// Deterministic pitch and ball dynamics. Pure simulation, independent of DOM/WebGL.
export const STEP = 1 / 120;
export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const PITCH = Object.freeze({ halfWidth: 18, halfLength: 32.4, goalHalfWidth: 3.5, goalHeight: 2.4, radius: .22 });
// Swept line test prevents high-speed shots from skipping the goal line.
export function crossedGoal(before, after) {
  for (const side of [-1, 1]) {
    const line = side * (PITCH.halfLength + PITCH.radius);
    if (!(side * before.z < side * line && side * after.z >= side * line)) continue;
    const t = (line - before.z) / (after.z - before.z);
    const x = before.x + (after.x - before.x) * t;
    const y = before.y + (after.y - before.y) * t;
    if (Math.abs(x) + PITCH.radius < PITCH.goalHalfWidth && y + PITCH.radius < PITCH.goalHeight) return side;
  }
  return 0;
}
export function stepBall(ball, dt) {
  ball.x += ball.vx * dt;
  ball.z += ball.vz * dt;
  ball.y += ball.vy * dt;
  if (ball.y > PITCH.radius || ball.vy > 0) ball.vy -= 9.81 * dt;
  if (ball.y < PITCH.radius) {
    ball.y = PITCH.radius;
    ball.vy = Math.abs(ball.vy) > .8 ? -ball.vy * .35 : 0;
  }
  const friction = Math.exp(-dt * (ball.y > .25 ? .19 : 1.35));
  ball.vx *= friction;
  ball.vz *= friction;
}
export function stepKeeper(keeper, ball, dt) {
  const target = ball.vz > .2 ? ball.x + ball.vx * clamp((keeper.z-ball.z)/ball.vz, 0, 2) : ball.x * .35;
  const delta = clamp(target, -2.8, 2.8) - keeper.x;
  keeper.x += clamp(delta, -keeper.speed * dt, keeper.speed * dt);
}
export function keeperSave(before, ball, keeper) {
  if (ball.vz <= 0 || before.z > keeper.z || ball.z < keeper.z) return false;
  const t = (keeper.z - before.z) / (ball.z - before.z);
  const x = before.x + (ball.x - before.x) * t;
  const y = before.y + (ball.y - before.y) * t;
  if (Math.abs(x - keeper.x) > .65 || y > 1.95) return false;
  ball.z = keeper.z - .24;
  ball.vz = -Math.abs(ball.vz) * .45;
  ball.vx += (x - keeper.x) * 3;
  ball.vy = 1.3;
  return true;
}
