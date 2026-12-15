import { DriverModel } from '../drivers/models/driver.model';
import { RaceModel } from '../races/models/race.model';
import { BaseF1Stats, DriverSpecificStats } from '../shared/models/stats.model';
import { DriverStandingsModel } from '../standings/models/driverStanding.model';
import { TeamModel } from '../teams/models/team.model';

/** Données d'exemple partagées par les tests. */
export const DRIVER: DriverModel = {
  driverId: 'leclerc',
  fullName: 'Charles Leclerc',
  familyName: 'Leclerc',
  nationality: 'Monegasque',
  code: 'LEC',
  driverNumber: '16',
  date_of_birth: '1997-10-16',
  team: 'Ferrari',
  team_id: 'ferrari'
};

export const TEAM: TeamModel = {
  constructorId: 'ferrari',
  constructorName: 'Ferrari',
  nationality: 'Italian',
  drivers: [DRIVER, { ...DRIVER, driverId: 'hamilton', fullName: 'Lewis Hamilton', familyName: 'Hamilton' }]
};

export const RACE: RaceModel = {
  circuit_name: 'Autodromo Nazionale Monza',
  country: 'Italy',
  eventDate: '04 - 06 SEP',
  location: 'Monza',
  round: 14,
  gpName: 'Italian Grand Prix',
  eventFormat: 'conventional',
  isFinished: true,
  sessions: [{ name: 'Race', local_date: '2026-09-06 15:00:00+02:00', utc_date: '2026-09-06 13:00:00' }]
};

export const DRIVER_STANDING: DriverStandingsModel = {
  driver_id: 'leclerc',
  fullName: 'Charles Leclerc',
  family_name: 'Leclerc',
  nationality: 'Monegasque',
  team: 'Ferrari',
  constructorId: 'ferrari',
  evolution: '0',
  points: '250',
  points_diff: '12',
  position: '2'
};

export const STATS: BaseF1Stats & DriverSpecificStats = {
  position: '2',
  points: '250',
  win: '3',
  podium: 9,
  pole: 4,
  top10: 18,
  dnf: 2,
  sprint_win: 1,
  sprint_podium: 2,
  sprint_pole: 1,
  avg_race_finish: 4.2,
  avg_qualifying_finish: 3.8,
  total_races: 23,
  q3_appearance: 21,
  total_quali: 23,
  best_result: 1,
  best_quali_result: 1
};
