// Pure simulation rules: metres, seconds and m/s. No browser dependencies.
export const STEP = 1 / 120;
export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const PITCH = { halfWidth: 18, halfLength: 32.4, goalHalfWidth: 3.5, goalHeight: 2.4, radius: .22 };
export function createTraining() {
  return { active: false, remaining: 120, attempts: 0, goals: 0, saves: 0, completed: false, rewarded: false };
}
export function createCareer() {
  return { technique: 10, discipline: 50, school: 50, family: 50, sessions: 0, matches: 0, wins: 0, draws: 0, losses: 0, points: 0, lastSchoolDay: -1, lastFamilyDay: -1 };
}
export function tickTraining(training, dt) {
  if (!training.active) return false;
  training.remaining = Math.max(0, training.remaining - dt);
  if (training.remaining === 0) {
    training.active = false;
    training.completed = true;
    return true;
  }
  return false;
}
export function finishTraining(training, career) {
  if (!training.completed || training.rewarded) return false;
  training.rewarded = true;
  career.sessions++;
  career.technique = clamp(career.technique + Math.min(5, training.goals), 0, 100);
  career.discipline = clamp(career.discipline + 2, 0, 100);
  return true;
}
export function finishCareerMatch(match, career, state) {
  if (!match.finished || match.resultRecorded) return false;
  match.resultRecorded = true;
  career.matches = (career.matches || 0) + 1;
  career.wins = (career.wins || 0) + Number(match.home > match.away);
  career.draws = (career.draws || 0) + Number(match.home === match.away);
  career.losses = (career.losses || 0) + Number(match.home < match.away);
  career.points = (career.points || 0) + (match.home > match.away ? 3 : Number(match.home === match.away));
  career.discipline = clamp(career.discipline + 1, 0, 100);
  const readiness = Math.min(career.discipline, career.school, career.family);
  career.technique = clamp(career.technique + (match.home > match.away ? 2 : 1) + Number(readiness >= 60), 0, 100);
  state.energy = clamp(state.energy - 15, 0, 100);
  state.minutes += 90;
  return true;
}
export function careerAction(state, career, action) {
  const day = Math.floor(state.minutes / 1440) + state.day;
  if (action === 'school') {
    if (career.lastSchoolDay === day) return 'Ya estudiaste hoy.';
    career.lastSchoolDay = day;
    career.school = clamp(career.school + 5, 0, 100);
    career.discipline = clamp(career.discipline + 1, 0, 100);
    state.minutes += 90;
    state.energy = clamp(state.energy - 8, 0, 100);
    return 'Estudiaste 90 minutos. Mejoraron tus estudios y disciplina.';
  }
  if (action === 'family') {
    if (career.lastFamilyDay === day) return 'Ya compartiste tiempo con tu familia hoy.';
    career.lastFamilyDay = day;
    career.family = clamp(career.family + 5, 0, 100);
    state.minutes += 30;
    return 'Compartiste media hora con tu familia.';
  }
  if (action === 'rest') {
    state.minutes += 480;
    state.energy = 100;
    state.hunger = clamp(state.hunger + 20, 0, 100);
    return 'Dormiste ocho horas. Recuperaste energía.';
  }
  return 'Acción no disponible.';
}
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
const numeric = (source, defaults, bounds = {}) => Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => {
  const v = source?.[key];
  const value = typeof fallback === 'number' ? (Number.isFinite(v) ? v : fallback) : fallback;
  return [key, bounds[key] ? clamp(value, ...bounds[key]) : value];
}));
export function decodeSave(raw, defaultState, defaultBall) {
  const data = JSON.parse(raw);
  if (!data || typeof data !== 'object' || !data.state || (data.version != null && data.version !== 2)) throw new Error('Partida inválida');
  const state = numeric(data.state, defaultState, {
    x: [-72,51], z: [-48,48], energy:[0,100], hunger:[0,100], age:[12,60],
    money:[0,1e9], minutes:[0,1e8], day:[1,36600], goals:[0,1e7]
  });
  state.name = typeof data.state.name === 'string' ? data.state.name.slice(0,40) : defaultState.name;
  state.country = ['Uruguay','Argentina'].includes(data.state.country) ? data.state.country : defaultState.country;
  const clubs = state.country === 'Uruguay' ? ['Peñarol','Nacional','Defensor Sporting','Danubio'] : ['River Plate','Boca Juniors','Racing','Independiente','San Lorenzo'];
  state.club = clubs.includes(data.state.club) ? data.state.club : clubs[0];
  const ball = numeric(data.ball, defaultBall, {x:[-36,36],z:[-47,47],y:[.22,100],vx:[-60,60],vz:[-60,60],vy:[-60,60]});
  const career = numeric(data.career, createCareer(), {technique:[0,100],discipline:[0,100],school:[0,100],family:[0,100],sessions:[0,1e7],matches:[0,1e7],wins:[0,1e7],draws:[0,1e7],losses:[0,1e7],points:[0,3e7]});
  return {state,ball,career,yaw:Number.isFinite(data.yaw)?data.yaw:0,cameraMode:[0,1,2].includes(data.cameraMode)?data.cameraMode:0};
}
