import { DriverStats } from '../models/driverStats.model';
import { QualifyingResult } from '../models/qualifying-result.model';
import { SeasonResult } from '../models/season-result.model';

export interface ComparedDriver {
  stats: DriverStats;
  results: SeasonResult;
}

export interface ComparisonRow {
  label: string;
  hint?: string;
  values: [number | null, number | null];
  /** Remplissage de chaque demi-barre, en % : part du pilote dans le total des deux. */
  fills: [number, number];
  /** Index du pilote devant sur cette stat, null en cas d'égalité. */
  leader: 0 | 1 | null;
}

/** L'API renvoie "-" quand le pilote n'a pas pris part au Grand Prix. */
const ABSENT = '-';

/**
 * Nombre de courses terminées devant l'autre. Seuls comptent les Grands Prix disputés par
 * les deux pilotes ; un pilote classé devance un DNF/DSQ, deux non classés ne départagent rien.
 */
export function countRaceDuels(a: SeasonResult, b: SeasonResult): [number, number] {
  const resultsA = a.results[a.driver[0]] ?? {};
  const resultsB = b.results[b.driver[0]] ?? {};
  const duels: [number, number] = [0, 0];

  for (const gp of Object.keys(resultsA)) {
    const posA = resultsA[gp];
    const posB = resultsB[gp];
    if (posA == null || posB == null || posA === ABSENT || posB === ABSENT) continue;
    addDuel(duels, posA, posB);
  }
  return duels;
}

/** Nombre de qualifications devant l'autre, sur les séances disputées par les deux pilotes. */
export function countQualifyingDuels(
  sessions: QualifyingResult[][],
  familyNameA: string,
  familyNameB: string
): [number, number] {
  const duels: [number, number] = [0, 0];

  for (const session of sessions) {
    const a = findByName(session, familyNameA);
    const b = findByName(session, familyNameB);
    if (a && b) addDuel(duels, a.position, b.position);
  }
  return duels;
}

/** Une position non numérique (DNF, DSQ, aucun temps) est battue par n'importe quel classement. */
function addDuel(duels: [number, number], posA: number | string | null, posB: number | string | null) {
  const rankA = typeof posA === 'number' ? posA : Infinity;
  const rankB = typeof posB === 'number' ? posB : Infinity;
  if (rankA !== rankB) duels[rankA < rankB ? 0 : 1]++;
}

/**
 * Les séances n'ont pas d'identifiant pilote, et leurs prénoms, accents et numéros
 * diffèrent de ceux de la liste des pilotes : seul le nom de famille est fiable.
 */
function findByName(session: QualifyingResult[], familyName: string): QualifyingResult | undefined {
  const name = normalize(familyName);
  return session.find(result => normalize(result.last_name) === name);
}

function normalize(name: string): string {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** `sessions` vaut null si les qualifications n'ont pas pu être chargées. */
export function buildComparison(
  a: ComparedDriver,
  b: ComparedDriver,
  sessions: QualifyingResult[][] | null
): ComparisonRow[] {
  const pair = (key: Exclude<keyof DriverStats, 'Driver'>): [number, number] =>
    [Number(a.stats[key]), Number(b.stats[key])];

  return [
    countRow('Course', countRaceDuels(a.results, b.results)),
    sessions
      ? countRow(
          'Qualification',
          countQualifyingDuels(sessions, a.stats.Driver.familyName, b.stats.Driver.familyName)
        )
      : { label: 'Qualification', values: [null, null], fills: [0, 0], leader: null },
    countRow('Points', pair('points')),
    countRow('Victoires', pair('win')),
    countRow('Podiums', pair('podium')),
    rankRow('Position moyenne en course', pair('avg_race_finish')),
    rankRow('Position moyenne en qualification', pair('avg_qualifying_finish')),
    rankRow('Meilleur résultat', pair('best_result')),
    countRow('DNF', pair('dnf'), { lowerIsBetter: true }),
  ];
}

/** Stat cumulée : la barre représente la quantité. */
function countRow(
  label: string,
  values: [number, number],
  options: { hint?: string; lowerIsBetter?: boolean } = {}
): ComparisonRow {
  const [a, b] = values;
  const highest = a > b ? 0 : 1;
  const leader = a === b ? null : options.lowerIsBetter ? (highest === 0 ? 1 : 0) : highest;
  return { label, hint: options.hint, values, fills: shares(a, b), leader };
}

/** Position : plus elle est petite, plus la barre est longue. 0 ou absente = pas de donnée. */
function rankRow(label: string, values: [number, number]): ComparisonRow {
  const [a, b] = values.map(v => (v > 0 ? v : null));
  const scoreA = a ? 1 / a : 0;
  const scoreB = b ? 1 / b : 0;
  return {
    label,
    values: [a, b],
    fills: shares(scoreA, scoreB),
    leader: a === b ? null : scoreA > scoreB ? 0 : 1
  };
}

function shares(a: number, b: number): [number, number] {
  const total = a + b;
  return total > 0 ? [(a / total) * 100, (b / total) * 100] : [0, 0];
}
