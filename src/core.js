// Pure simulation rules: metres, seconds and m/s. No browser dependencies.
import { createSeason, recordSeasonMatch, advanceSeason, restoreSeason, weekOf } from './competitions.js';
import { STEP, clamp, PITCH, crossedGoal, stepBall, stepKeeper, keeperSave } from './physics.js';
import { careerAction } from './life.js';
import { createPlayerProfile, createPlayerOrigin, ageInGame } from './player-creator.js';
export { careerAction };
export { STEP, clamp, PITCH, crossedGoal, stepBall, stepKeeper, keeperSave };
export function createTraining() {
  return { active: false, remaining: 120, attempts: 0, goals: 0, saves: 0, completed: false, rewarded: false };
}
export function createCareer(profile=null,random=Math.random) {
  const origin=profile?createPlayerOrigin(profile,random):null;
  return { technique: origin?.technique??10, discipline: origin?.discipline??50, school: origin?.school??50, family: origin?.family??50, fitness: origin?.fitness??40,
    motivation: origin?.motivation??60, stress: origin?.stress??20, reputation: 10, hydration: 85, health: 100, potential: origin?.potential??100,
    sessions: 0, matches: 0, wins: 0, draws: 0, losses: 0, points: 0,
    lastSchoolDay: -1, lastFamilyDay: -1, lastGymDay: -1, lastWorkDay: -1,
    earnings: 0, expenses: 0, season: createSeason(), seasonHistory: [],
    relationships: {}, contracts: [], inventory: [], calendarEvents: [] };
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
  career.technique = clamp(career.technique + Math.min(5, training.goals), 0, Math.max(career.technique,career.potential??100));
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
  career.technique = clamp(career.technique + (match.home > match.away ? 2 : 1) + Number(readiness >= 60), 0, Math.max(career.technique,career.potential??100));
  career.reputation = clamp((career.reputation ?? 10) + (match.home > match.away ? 3 : match.home === match.away ? 1 : -1), 0, 100);
  career.motivation = clamp((career.motivation ?? 60) + (match.home > match.away ? 4 : match.home === match.away ? 0 : -3), 0, 100);
  career.stress = clamp((career.stress ?? 20) + 3, 0, 100);
  career.hydration = clamp((career.hydration ?? 85) - 12, 0, 100);
  if (career.hydration < 20 || state.energy < 15) career.health = clamp((career.health ?? 100) - 2, 0, 100);
  state.energy = clamp(state.energy - 15, 0, 100);
  state.minutes += 90;
  return true;
}
export function advanceWeek(state, career) {
  state.minutes += 7 * 1440;
  const result = advanceSeason(career.season, career.seasonHistory, weekOf(state.minutes), state.club);
  career.season = result.season;
  state.age = clamp(state.identity?ageInGame(state.identity,state.minutes,state.day):12 + Math.floor(state.minutes / (365 * 1440)), 12, 60);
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
const numeric = (source, defaults, bounds = {}) => Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => {
  const v = source?.[key];
  const value = typeof fallback === 'number' ? (Number.isFinite(v) ? v : fallback) : fallback;
  return [key, bounds[key] ? clamp(value, ...bounds[key]) : value];
}));
function safeCollection(value,kind){
  if(kind==='array'&&!Array.isArray(value)||kind==='object'&&(!value||typeof value!=='object'||Array.isArray(value)))return kind==='array'?[]:{};
  try{const encoded=JSON.stringify(value);if(encoded.length>50000)return kind==='array'?[]:{};
    const parsed=JSON.parse(encoded);
    if(kind==='array')return parsed.slice(0,100).filter(item=>item&&typeof item==='object'&&!Array.isArray(item));
    return Object.fromEntries(Object.entries(parsed).slice(0,100).filter(([,item])=>item&&typeof item==='object'&&!Array.isArray(item)));
  }catch{return kind==='array'?[]:{}}
}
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
  if(data.state.identity){state.identity=createPlayerProfile({...data.state.identity,country:state.country,formativeClub:state.club});}
  else delete state.identity;
  const ball = numeric(data.ball, defaultBall, {x:[-36,36],z:[-47,47],y:[.22,100],vx:[-60,60],vz:[-60,60],vy:[-60,60]});
  const career = numeric(data.career, createCareer(), {technique:[0,100],discipline:[0,100],school:[0,100],family:[0,100],fitness:[0,100],motivation:[0,100],stress:[0,100],reputation:[0,100],hydration:[0,100],health:[0,100],potential:[35,100],sessions:[0,1e7],matches:[0,1e7],wins:[0,1e7],draws:[0,1e7],losses:[0,1e7],points:[0,3e7],earnings:[0,1e9],expenses:[0,1e9]});
  career.relationships=safeCollection(data.career?.relationships,'object');
  for(const field of ['contracts','inventory','calendarEvents'])career[field]=safeCollection(data.career?.[field],'array');
  career.season = data.career?.season ? restoreSeason(data.career.season, weekOf(state.minutes)) : createSeason(1, weekOf(state.minutes));
  career.seasonHistory = Array.isArray(data.career?.seasonHistory)
    ? data.career.seasonHistory.slice(-100).filter(item => Number.isInteger(item?.number) && Array.isArray(item?.table))
    : [];
  return {state,ball,career,yaw:Number.isFinite(data.yaw)?data.yaw:0,cameraMode:[0,1,2,3].includes(data.cameraMode)?data.cameraMode:0};
}
