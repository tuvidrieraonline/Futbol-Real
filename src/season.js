const RIVALS = ['Academia Norte', 'Club del Río', 'Barrio Sur'];
const WEEK_MINUTES = 7 * 1440;
export const weekOf = minutes => Math.floor(minutes / WEEK_MINUTES);
export const seasonOpponent = week => RIVALS[week % RIVALS.length];

export function createSeason(number = 1, startWeek = 0) {
  return { number, startWeek, lastPlayedWeek: -1,
    lastSimulatedWeek: startWeek,
    clubs: Object.fromEntries(['user', ...RIVALS].map(name =>
      [name, { played: 0, wins: 0, draws: 0, losses: 0, for: 0, against: 0, points: 0 }])) };
}

function applyResult(team, scored, conceded) {
  team.played++;
  team.for += scored;
  team.against += conceded;
  if (scored > conceded) { team.wins++; team.points += 3; }
  else if (scored === conceded) { team.draws++; team.points++; }
  else team.losses++;
}

export function recordSeasonMatch(season, match, week) {
  if (season.lastPlayedWeek === week) return false;
  const opponent = seasonOpponent(week);
  applyResult(season.clubs.user, match.home, match.away);
  applyResult(season.clubs[opponent], match.away, match.home);
  season.lastPlayedWeek = week;
  return true;
}

export function seasonTable(season, clubName) {
  return Object.entries(season.clubs).map(([key, result]) => ({
    club: key === 'user' ? clubName : key,
    ...result, difference: result.for - result.against
  })).sort((a, b) => b.points - a.points || b.difference - a.difference || b.for - a.for || a.club.localeCompare(b.club));
}

export function advanceSeason(season, history, week, clubName) {
  let closed = null;
  for (let current = season.lastSimulatedWeek + 1; current <= week; current++) {
    const round = current - season.startWeek - 1;
    const a = RIVALS[round % 3];
    const b = RIVALS[(round + 1) % 3];
    const goalsA = (round * 7 + season.number) % 4;
    const goalsB = (round * 5 + season.number + 1) % 3;
    applyResult(season.clubs[a], goalsA, goalsB);
    applyResult(season.clubs[b], goalsB, goalsA);
    season.lastSimulatedWeek = current;
    if (current - season.startWeek === 52) {
      closed = { number: season.number, club: clubName, table: seasonTable(season, clubName) };
      history.push(closed);
      season = createSeason(season.number + 1, current);
    }
  }
  return { season, closed };
}

export function restoreSeason(saved, currentWeek = saved?.startWeek ?? 0) {
  if (!saved || !Number.isInteger(saved.number) || saved.number < 1 ||
      !Number.isInteger(saved.startWeek) || saved.startWeek < 0) return createSeason();
  const season = createSeason(saved.number, saved.startWeek);
  season.lastPlayedWeek = Number.isInteger(saved.lastPlayedWeek) ? saved.lastPlayedWeek : -1;
  season.lastSimulatedWeek = Number.isInteger(saved.lastSimulatedWeek)
    ? Math.max(saved.startWeek, saved.lastSimulatedWeek)
    : Math.max(saved.startWeek, Math.min(currentWeek, saved.startWeek + 51));
  for (const [name, row] of Object.entries(season.clubs)) {
    for (const field of Object.keys(row)) {
      const value = saved.clubs?.[name]?.[field];
      if (Number.isSafeInteger(value) && value >= 0 && value <= 1000000) row[field] = value;
    }
  }
  return season;
}
