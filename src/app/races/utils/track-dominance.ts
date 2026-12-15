export interface TrackDominance {
  /** Tracé du meilleur tour du poleman, en points régulièrement espacés. */
  track: [number, number][];
  /** Ordre du classement ; times_ms = temps écoulé à chaque limite de mini-secteur. */
  drivers: { code: string; lap_ms: number; times_ms: number[] }[];
}

export interface DominanceSegment {
  /** Attribut `points` d'une polyline SVG. */
  points: string;
  /** 0 = premier pilote plus rapide (ou égalité), 1 = second. */
  winner: 0 | 1;
}

/** Découpe le tracé en mini-secteurs, attribués au pilote qui y a passé le moins de temps. */
export function dominanceSegments(track: [number, number][], timesA: number[], timesB: number[]): DominanceSegment[] {
  const count = Math.min(timesA.length, timesB.length) - 1;
  const step = (track.length - 1) / count;
  return Array.from({ length: Math.max(0, count) }, (_, k) => ({
    // y inversé : la télémétrie a l'axe y vers le haut, le SVG vers le bas
    points: track.slice(Math.round(k * step), Math.round((k + 1) * step) + 1).map(([x, y]) => `${x},${-y}`).join(' '),
    winner: (timesA[k + 1] - timesA[k]) <= (timesB[k + 1] - timesB[k]) ? 0 : 1
  }));
}
