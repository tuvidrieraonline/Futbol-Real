// Pure simulation rules: metres, seconds and m/s. No browser dependencies.
import { createSeason, recordSeasonMatch, advanceSeason, restoreSeason, weekOf } from './season.js';
export const STEP = 1 / 120;
export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const PITCH = { halfWidth: 18, halfLength: 32.4, goalHalfWidth: 3.5, goalHeight: 2.4, radius: .22 };
export function createTraining() {
  return { active: false, remaining: 120, attempts: 0, goals: 0, saves: 0, completed: false, rewarded: false };
}
export function createCareer() {
  return { technique: 10, discipline: 50, school: 50, family: 50, fitness: 40,
    motivation: 60, stress: 20, reputation: 10, hydration: 85, health: 100,
    sessions: 0, matches: 0, wins: 0, draws: 0, losses: 0, points: 0,
    lastSchoolDay: -1, lastFamilyDay: -1, lastGymDay: -1, lastWorkDay: -1,
    earnings: 0, expenses: 0, season: createSeason(), seasonHistory: [] };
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
  career.fitness = clamp((career.fitness ?? 40) + 2, 0, 100);
  career.motivation = clamp((career.motivation ?? 60) + 2, 0, 100);
  career.hydration = clamp((career.hydration ?? 85) - 4, 0, 100);
  return true;
}
export function finishCareerMatch(match, career, state) {
  if (!match.finished || match.resultRecorded) return false;
  if (!recordSeasonMatch(career.season, match, weekOf(state.minutes))) return false;
  match.resultRecorded = true;
  career.matches = (career.matches || 0) + 1;
  career.wins = (career.wins || 0) + Number(match.home > match.away);
  career.draws = (career.draws || 0) + Number(match.home === match.away);
  career.losses = (career.losses || 0) + Number(match.home < match.away);
  career.points = (career.points || 0) + (match.home > match.away ? 3 : Number(match.home === match.away));
  career.discipline = clamp(career.discipline + 1, 0, 100);
  const readiness = Math.min(career.discipline, career.school, career.family);
  career.technique = clamp(career.technique + (match.home > match.away ? 2 : 1) + Number(readiness >= 60), 0, 100);
  career.reputation = clamp((career.reputation ?? 10) + (match.home > match.away ? 3 : match.home === match.away ? 1 : -1), 0, 100);
  career.motivation = clamp((career.motivation ?? 60) + (match.home > match.away ? 4 : match.home === match.away ? 0 : -3), 0, 100);
  career.stress = clamp((career.stress ?? 20) + 3, 0, 100);
  career.hydration = clamp((career.hydration ?? 85) - 12, 0, 100);
  if (career.hydration < 20 || state.energy < 15) career.health = clamp((career.health ?? 100) - 2, 0, 100);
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
    career.stress = clamp((career.stress ?? 20) + 2, 0, 100);
    state.minutes += 90;
    state.energy = clamp(state.energy - 8, 0, 100);
    return 'Estudiaste 90 minutos. Mejoraron tus estudios y disciplina.';
  }
  if (action === 'family') {
    if (career.lastFamilyDay === day) return 'Ya compartiste tiempo con tu familia hoy.';
    career.lastFamilyDay = day;
    career.family = clamp(career.family + 5, 0, 100);
    career.stress = clamp((career.stress ?? 20) - 4, 0, 100);
    career.motivation = clamp((career.motivation ?? 60) + 2, 0, 100);
    state.minutes += 30;
    return 'Compartiste media hora con tu familia.';
  }
  if (action === 'rest') {
    state.minutes += 480;
    state.energy = 100;
    state.hunger = clamp(state.hunger + 20, 0, 100);
    career.stress = clamp((career.stress ?? 20) - 12, 0, 100);
    career.health = clamp((career.health ?? 100) + 2, 0, 100);
    return 'Dormiste ocho horas. Recuperaste energía.';
  }
  if (action === 'eat') {
    if (state.money < 25) return 'No tenés dinero suficiente para comer.';
    state.money -= 25;
    career.expenses = (career.expenses ?? 0) + 25;
    state.hunger = clamp(state.hunger - 35, 0, 100);
    state.energy = clamp(state.energy + 5, 0, 100);
    state.minutes += 30;
    return 'Comiste. Gastaste $25 y bajó el hambre.';
  }
  if (action === 'drink') {
    if (state.money < 5) return 'No tenés dinero suficiente para comprar agua.';
    state.money -= 5;
    career.expenses = (career.expenses ?? 0) + 5;
    career.hydration = clamp((career.hydration ?? 85) + 30, 0, 100);
    state.minutes += 5;
    return 'Tomaste agua. Gastaste $5.';
  }
  if (action === 'gym') {
    if (career.lastGymDay === day) return 'Ya entrenaste fuerza hoy.';
    if (state.energy < 15) return 'Necesitás descansar antes de entrenar fuerza.';
    career.lastGymDay = day;
    career.fitness = clamp((career.fitness ?? 40) + 3, 0, 100);
    career.hydration = clamp((career.hydration ?? 85) - 10, 0, 100);
    state.energy = clamp(state.energy - 15, 0, 100);
    state.hunger = clamp(state.hunger + 10, 0, 100);
    state.minutes += 60;
    return 'Entrenaste fuerza una hora. Mejoró tu condición física.';
  }
  if (action === 'work') {
    if (state.age < 16) return 'Todavía no tenés edad para este trabajo.';
    if (career.lastWorkDay === day) return 'Ya trabajaste hoy.';
    career.lastWorkDay = day;
    state.money += 80;
    career.earnings = (career.earnings ?? 0) + 80;
    state.energy = clamp(state.energy - 20, 0, 100);
    career.stress = clamp((career.stress ?? 20) + 8, 0, 100);
    state.minutes += 240;
    return 'Trabajaste cuatro horas y cobraste $80.';
  }
  return 'Acción no disponible.';
}
export function advanceWeek(state, career) {
  state.minutes += 7 * 1440;
  const result = advanceSeason(career.season, career.seasonHistory, weekOf(state.minutes), state.club);
  career.season = result.season;
  state.age = clamp(12 + Math.floor(state.minutes / (365 * 1440)), 12, 60);
  state.energy = clamp(state.energy + 30, 0, 100);
  state.hunger = clamp(state.hunger + 15, 0, 100);
  career.hydration = clamp(career.hydration - 10, 0, 100);
  career.stress = clamp(career.stress - 3, 0, 100);
  career.fitness = clamp(career.fitness - 1, 0, 100);
  if (career.hydration < 15 || state.hunger > 85) {
    career.health = clamp(career.health - 4, 0, 100);
  }
  return result.closed
    ? `Terminó la temporada ${result.closed.number}. Puesto ${result.closed.table.findIndex(row => row.club === state.club) + 1}. Comenzó la temporada ${career.season.number}.`
    : `Pasó una semana. Tenés ${state.age} años, ${Math.round(career.health)}% de salud.`;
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
  if (!data || typeof data !== 'object' || !data.state || (data.version != null && ![2,3].includes(data.version))) throw new Error('Partida inválida');
  const state = numeric(data.state, defaultState, {
    x: [-72,51], z: [-48,48], energy:[0,100], hunger:[0,100], age:[12,60],
    money:[0,1e9], minutes:[0,1e8], day:[1,36600], goals:[0,1e7]
  });
  state.name = typeof data.state.name === 'string' ? data.state.name.slice(0,40) : defaultState.name;
  state.country = ['Uruguay','Argentina'].includes(data.state.country) ? data.state.country : defaultState.country;
  const clubs = state.country === 'Uruguay' ? ['Peñarol','Nacional','Defensor Sporting','Danubio'] : ['River Plate','Boca Juniors','Racing','Independiente','San Lorenzo'];
  state.club = clubs.includes(data.state.club) ? data.state.club : clubs[0];
  const ball = numeric(data.ball, defaultBall, {x:[-36,36],z:[-47,47],y:[.22,100],vx:[-60,60],vz:[-60,60],vy:[-60,60]});
  const career = numeric(data.career, createCareer(), {technique:[0,100],discipline:[0,100],school:[0,100],family:[0,100],fitness:[0,100],motivation:[0,100],stress:[0,100],reputation:[0,100],hydration:[0,100],health:[0,100],sessions:[0,1e7],matches:[0,1e7],wins:[0,1e7],draws:[0,1e7],losses:[0,1e7],points:[0,3e7],earnings:[0,1e9],expenses:[0,1e9]});
  career.season = data.career?.season ? restoreSeason(data.career.season, weekOf(state.minutes)) : createSeason(1, weekOf(state.minutes));
  career.seasonHistory = Array.isArray(data.career?.seasonHistory)
    ? data.career.seasonHistory.slice(-100).filter(item => Number.isInteger(item?.number) && Array.isArray(item?.table))
    : [];
  return {state,ball,career,yaw:Number.isFinite(data.yaw)?data.yaw:0,cameraMode:[0,1,2].includes(data.cameraMode)?data.cameraMode:0};
}
