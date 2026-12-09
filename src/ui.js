// Pure phone view projection; DOM buttons only render data from the shared state.
import { seasonTable, seasonOpponent, weekOf } from './competitions.js';
import { deriveBodyProfile } from './physical-development.js';
function seasonSummary(career,state){
  const row=r=>`${r.club}: ${r.points} pts · ${r.played} PJ · ${r.wins}-${r.draws}-${r.losses} · ${r.for}:${r.against} (DG ${r.difference>=0?'+':''}${r.difference})`;
  const current=seasonTable(career.season,state.club);
  const history=career.seasonHistory.slice().reverse().map(entry=>
    `Temporada ${entry.number} · tabla final\n${entry.table.map((r,i)=>`${i+1}. ${row(r)}`).join('\n')}`);
  return `Temporada ${career.season.number} · semana ${Math.max(0,weekOf(state.minutes)-career.season.startWeek)}/52\n${current.map((r,i)=>`${i+1}. ${row(r)}`).join('\n')}\n\nHistorial\n${history.length?history.join('\n\n'):'Todavía no terminó ninguna temporada.'}`;
}
export function phoneView(app,{state,career,training,match}){
  const body=state.identity?deriveBodyProfile(state.identity,state.age,career.fitness):null;
  const t={
    messages:['Mensajes · provisional','Entrenador: Completá una sesión de definición de dos minutos. Esta sección muestra avisos fijos; aún no permite responder ni conversar.'],
    calendar:['Calendario',`Temporada ${career.season.number} · semana ${Math.max(0,weekOf(state.minutes)-career.season.startWeek)}/52\nPróximo rival: ${seasonOpponent(weekOf(state.minutes))}\nPartido: ${career.season.lastPlayedWeek===weekOf(state.minutes)?'ya jugado esta semana':'disponible esta semana'}\nEntrenamiento disponible si no hay partido activo. Escuela y familia: una vez por día.`],
    bank:['Banco',`Saldo personal: $${state.money.toLocaleString('es-AR')}\nIngresos: $${career.earnings} · Gastos: $${career.expenses}`],
    stats:['Estado físico',`Energía: ${Math.round(state.energy)}% · Hambre: ${Math.round(state.hunger)}% · Goles: ${state.goals}\nHidratación: ${Math.round(career.hydration)}% · Salud: ${Math.round(career.health)}%\nCondición: ${Math.round(career.fitness)}% · Estrés: ${Math.round(career.stress)}%${body?`\nAltura estimada: ${Math.round(body.height)} cm · Peso estimado: ${Math.round(body.weight)} kg`:''}`],
    career:['Mi carrera',`Técnica: ${career.technique}/100\nDisciplina: ${career.discipline}/100\nEstudios: ${career.school}/100\nFamilia: ${career.family}/100\nSesiones completadas: ${career.sessions}\nPartidos: ${career.matches||0} · Victorias: ${career.wins||0} · Empates: ${career.draws||0} · Derrotas: ${career.losses||0}\nPuntos juveniles: ${career.points||0}\nMotivación: ${career.motivation} · Reputación: ${career.reputation}`],
    season:['Temporada',seasonSummary(career,state)],
    life:['Vida diaria',training.active||match.active?'Terminá la sesión para realizar actividades.':'Elegí cómo usar tu tiempo. Cada actividad modifica tu carrera.']
  }[app];
  return t||null;
}
