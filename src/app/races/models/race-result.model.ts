interface RaceResultModel {
  DriverNumber: string;
  driver: string;
  last_name: string;
  evolution: number;
  grid_position: number;
  laps: number;
  points: number;
  position: number;
  q1?: string | null;
  q2?: string | null;
  q3?: string | null;
  status: string;
  team: string;
  team_id: string;
  teamColor?: string;
  time?: string;
  tyre: string;
  stints?: Stint[];
  code?: string;
  /** Temps de chaque tour en ms (index 0 = tour 1), null quand la donnée manque. */
  lap_times?: (number | null)[];
  /** Heure de séance en ms à la fin de chaque tour. */
  lap_ends?: (number | null)[];
}

interface Stint {
  compound: string;
  start: number;
  end: number;
}
