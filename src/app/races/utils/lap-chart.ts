import { getDriverColor } from '../../shared/team-colors';

export interface LapDriver {
  id: string;
  code: string;
  name: string;
  color: string;
  /** Index 0 = tour 1 ; null une fois le pilote arrêté. */
  positions: (number | null)[];
  gapsMs: (number | null)[];
  lapTimesMs: (number | null)[];
  pitLaps: number[];
}

/**
 * Positions et écarts au leader tour par tour, déduits de l'heure de passage sur la ligne.
 * Sans elle (données exportées avant son ajout), on cumule les temps au tour en comblant
 * un temps manquant par la médiane du tour : approximatif quand beaucoup de tours manquent.
 */
export function buildLapDrivers(results: RaceResultModel[]): LapDriver[] {
  const withLaps = results.filter(r => r.lap_times?.length);
  const totalLaps = Math.max(0, ...withLaps.map(r => r.lap_times!.length));
  const fills = Array.from({ length: totalLaps }, (_, i) =>
    median(withLaps.map(r => r.lap_times![i]).filter((t): t is number => t != null)));

  const cumulated = withLaps.map(r => {
    let total = 0;
    return r.lap_times!.map((t, i) => total = r.lap_ends?.[i] ?? total + (t ?? fills[i]));
  });

  const teamCounts = new Map<string, number>();
  return withLaps.map((r, d) => {
    const index = teamCounts.get(r.team_id) ?? 0;
    teamCounts.set(r.team_id, index + 1);
    const positions: (number | null)[] = [];
    const gapsMs: (number | null)[] = [];
    cumulated[d].forEach((time, lap) => {
      const others = cumulated.map(c => c[lap]).filter(t => t !== undefined);
      positions.push(others.filter(t => t < time).length + 1);
      gapsMs.push(time - Math.min(...others));
    });
    return {
      id: r.DriverNumber,
      code: r.code ?? r.last_name.slice(0, 3).toUpperCase(),
      name: r.driver,
      color: getDriverColor(r.team_id, index),
      positions,
      gapsMs,
      lapTimesMs: r.lap_times!,
      // Le dernier tour d'un relais est le tour d'entrée aux stands
      pitLaps: (r.stints ?? []).slice(0, -1).map(s => s.end)
    };
  });
}

function median(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** 83066 → « 1:23.066 ». */
export function formatLapTime(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = ((ms % 60000) / 1000).toFixed(3).padStart(6, '0');
  return `${minutes}:${seconds}`;
}
