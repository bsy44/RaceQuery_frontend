import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of, Subscription } from 'rxjs';
import { ChampionshipEvolutionModel } from '../../../drivers/models/championshipEvolution.model';
import { DriverService } from '../../../drivers/services/driver.service';
import { RaceModel } from '../../../races/models/race.model';
import { RaceService } from '../../../races/services/race-service';
import { slugify } from '../../../races/utils/race-utils';
import { Loading } from '../../../shared/components/loading/loading';
import { SelectorYears } from '../../../shared/components/selector-years/selector-years';
import { ImgFallbackDirective } from '../../../shared/directives/img-fallback.directive';
import { SeoService } from '../../../shared/services/seo.service';
import { getDriverColor } from '../../../shared/team-colors';
import { DriverStandingsModel } from '../../../standings/models/driverStanding.model';
import { TeamStandingModel } from '../../../standings/models/teamStanding.model';
import { StandingsService } from '../../../standings/services/standings-service';
import { Card } from '../../shared/card/card';
import { ComingRaces } from '../coming-races/coming-races';
import { TopStandings } from '../top-standings/top-standings';

interface Driver {
  id: string;
  firstName: string;
  lastName: string;
  team: string;
  color: string;
  points: number;
}

interface SeasonData {
  standings: DriverStandingsModel[];
  drivers: Driver[];
  teams: TeamStandingModel[];
  races: RaceModel[];
  evolution: ChampionshipEvolutionModel | null;
}

const RACES_SHOWN = 4;
const DRIVERS_IN_CHART = 5;
/** Écart vertical minimal entre deux étiquettes du graphique, en % de sa hauteur. */
const LABEL_SPACING = 9;

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, RouterLink, Card, ComingRaces, Loading, SelectorYears, TopStandings, ImgFallbackDirective],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  private readonly standingsService = inject(StandingsService);
  private readonly raceService = inject(RaceService);
  private readonly driverService = inject(DriverService);
  private readonly seoService = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);
  private request?: Subscription;

  protected readonly slugify = slugify;
  protected readonly teamColor = (teamId: string) => getDriverColor(teamId, 0);

  readonly data = signal<SeasonData | null>(null);
  readonly hasError = signal(false);

  readonly leader = computed(() => this.data()?.drivers[0] ?? null);
  readonly championTeam = computed(() => this.data()?.teams[0] ?? null);

  /** Terminée seulement quand la dernière manche est comptée au championnat, pas dès son départ. */
  readonly isSeasonOver = computed(() => {
    const data = this.data();
    const lastRound = data?.races.at(-1)?.round;
    return lastRound !== undefined && data?.evolution?.rounds.at(-1)?.round === lastRound;
  });

  readonly nextRace = computed(() => this.data()?.races.find(race => !hasBeenRun(race)) ?? null);
  readonly nextRaceDate = computed(() => {
    const race = this.nextRace();
    return race ? raceDate(race) : null;
  });

  /** Les quatre dernières courses, ou les quatre premières tant que la saison débute. */
  readonly races = computed(() => {
    const races = this.data()?.races ?? [];
    const last = races.filter(hasBeenRun).at(-1);
    const runCount = last ? races.indexOf(last) + 1 : 0;
    return runCount < RACES_SHOWN
      ? { title: 'Premières courses', list: races.slice(0, RACES_SHOWN) }
      : { title: 'Derniers résultats', list: races.slice(runCount - RACES_SHOWN, runCount) };
  });

  /** Les deux premiers du championnat, en couverture du face à face. */
  readonly titleRivals = computed(() => {
    const rivals = this.data()?.drivers.slice(0, 2) ?? [];
    return rivals.length === 2 ? rivals : null;
  });

  readonly chart = computed(() => {
    const evolution = this.data()?.evolution;
    if (!evolution?.rounds.length) return null;

    const teams: string[] = [];
    const lines = evolution.drivers.slice(0, DRIVERS_IN_CHART).map(driver => {
      const indexInTeam = teams.filter(id => id === driver.team_id).length;
      teams.push(driver.team_id);
      // Départ à 0 ; une manche manquée garde le total précédent
      const totals = driver.points.reduce<number[]>((all, p) => [...all, p ?? all[all.length - 1]], [0]);
      return { code: driver.code, color: getDriverColor(driver.team_id, indexInTeam), totals, total: totals.at(-1)! };
    }).sort((a, b) => b.total - a.total);

    const max = Math.max(...lines.map(l => l.total), 1);
    let previous = -Infinity;
    return lines.map(line => {
      const labelY = Math.max(100 - (line.total / max) * 100, previous + LABEL_SPACING);
      previous = labelY;
      return {
        ...line,
        labelY,
        points: line.totals
          .map((t, i) => `${(i / (line.totals.length - 1)) * 100},${100 - (t / max) * 100}`)
          .join(' ')
      };
    });
  });

  ngOnInit() {
    this.seoService.updateMeta(
      'Accueil',
      'Retrouvez les statistiques, classements et résultats de courses des saisons de F1.'
    );
    this.load(this.selectedYear);
  }

  get years(): number[] {
    return this.standingsService.years;
  }

  get selectedYear(): number {
    return this.standingsService.selectedYear;
  }

  load(year: number) {
    // Les pages ouvertes depuis l'accueil (évolution, face à face) reprennent son année
    this.standingsService.setYear(year);
    this.raceService.setYear(year);
    this.driverService.setYear(year);
    this.data.set(null);
    this.hasError.set(false);

    this.request?.unsubscribe();
    this.request = forkJoin({
      standings: this.standingsService.getDriverStandings(),
      teams: this.standingsService.getTeamStandings(),
      races: this.raceService.getAll(),
      evolution: this.driverService.getChampionshipEvolution().pipe(catchError(() => of(null)))
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: season => this.data.set({ ...season, drivers: season.standings.map(toDriver) }),
      error: () => this.hasError.set(true)
    });
  }
}

function toDriver(standing: object): Driver {
  // L'API renvoie driver_id, et non driverId comme l'annonce DriverStandingsModel
  const s = standing as Record<string, string>;
  return {
    id: s['driver_id'],
    firstName: s['fullName'].replace(s['family_name'], '').trim(),
    lastName: s['family_name'],
    team: s['team'],
    color: getDriverColor(s['constructorId'], 0),
    points: Number(s['points'])
  };
}

function raceDate(race: RaceModel): Date | null {
  const session = race.sessions.find(s => s.name === 'Race');
  return session ? new Date(session.utc_date.replace(' ', 'T') + 'Z') : null;
}

function hasBeenRun(race: RaceModel): boolean {
  const date = raceDate(race);
  return !!date && date.getTime() < Date.now();
}
