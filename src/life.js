// Life decisions share the career/player references owned by game state.
import { clamp } from './physics.js';
import { spend, earn } from './economy.js';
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
    if(state.identity?.family?.presence==='ausente')return 'Tu familia no está disponible hoy. Buscá apoyo en otras relaciones cuando existan.';
    if (career.lastFamilyDay === day) return 'Ya compartiste tiempo con tu familia hoy.';
    const supportive=state.identity?.family?.support!=='poco comprometida';
    career.lastFamilyDay = day;
    career.family = clamp(career.family + (supportive?5:2), 0, 100);
    career.stress = clamp((career.stress ?? 20) - (supportive?4:1), 0, 100);
    career.motivation = clamp((career.motivation ?? 60) + (supportive?2:0), 0, 100);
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
    if (!spend(state, career, 25)) return 'No tenés dinero suficiente para comer.';
    state.hunger = clamp(state.hunger - 35, 0, 100);
    state.energy = clamp(state.energy + 5, 0, 100);
    state.minutes += 30;
    return 'Comiste. Gastaste $25 y bajó el hambre.';
  }
  if (action === 'drink') {
    if (!spend(state, career, 5)) return 'No tenés dinero suficiente para comprar agua.';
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
    earn(state, career, 80);
    state.energy = clamp(state.energy - 20, 0, 100);
    career.stress = clamp((career.stress ?? 20) + 8, 0, 100);
    state.minutes += 240;
    return 'Trabajaste cuatro horas y cobraste $80.';
  }
  return 'Acción no disponible.';
}
