export interface DriverSeries {
  driverId: string;
  fullName: string;
  code: string;
  team: string;
  team_id: string;
  points: (number | null)[];
}

export interface EvolutionRound {
  round: number;
  name: string;
  code: string;
  country: string;
}

export interface ChampionshipEvolutionModel {
  rounds: EvolutionRound[];
  drivers: DriverSeries[];
}
