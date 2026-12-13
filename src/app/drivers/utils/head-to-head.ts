import { DriverStats } from '../models/driverStats.model';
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

export interface ComparisonSection {
  title: string;
  rows: ComparisonRow[];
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

    const rankA = typeof posA === 'number' ? posA : Infinity;
    const rankB = typeof posB === 'number' ? posB : Infinity;
    if (rankA !== rankB) duels[rankA < rankB ? 0 : 1]++;
  }
  return duels;
}

export function buildComparison(a: ComparedDriver, b: ComparedDriver): ComparisonSection[] {
  const pair = (key: Exclude<keyof DriverStats, 'Driver'>): [number, number] =>
    [Number(a.stats[key]), Number(b.stats[key])];

  return [
    {
      title: 'Course',
      rows: [
        countRow('Duels en course', countRaceDuels(a.results, b.results), { hint: "Arrivées devant l'autre pilote" }),
        countRow('Points', pair('points')),
        rankRow('Position au championnat', pair('position')),
        countRow('Victoires', pair('win')),
        countRow('Podiums', pair('podium')),
        countRow('Top 10', pair('top10')),
        rankRow('Meilleur résultat', pair('best_result')),
        rankRow('Arrivée moyenne', pair('avg_race_finish')),
        countRow('Abandons', pair('dnf'), { lowerIsBetter: true }),
      ]
    },
    {
      title: 'Qualification',
      rows: [
        countRow('Pôle positions', pair('pole')),
        countRow('Apparitions en Q3', pair('q3_appearance')),
        rankRow('Meilleure qualification', pair('best_quali_result')),
        rankRow('Position moyenne', pair('avg_qualifying_finish')),
      ]
    },
    {
      title: 'Sprint',
      rows: [
        countRow('Victoires sprint', pair('sprint_win')),
        countRow('Podiums sprint', pair('sprint_podium')),
        countRow('Pôles sprint', pair('sprint_pole')),
      ]
    }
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
