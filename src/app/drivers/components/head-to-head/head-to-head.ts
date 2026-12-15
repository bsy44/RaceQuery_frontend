import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, of, Subscription } from 'rxjs';
import { DriverService } from '../../services/driver.service';
import { DriverModel } from '../../models/driver.model';
import { buildComparison, ComparisonRow } from '../../utils/head-to-head';
import { DriverPicker, TeamGroup } from '../driver-picker/driver-picker';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { Loading } from '../../../shared/components/loading/loading';
import { ScrollTop } from '../../../shared/components/scroll-top/scroll-top';
import { ImgFallbackDirective } from '../../../shared/directives/img-fallback.directive';
import { SeoService } from '../../../shared/services/seo.service';
import { getDriverColor } from '../../../shared/team-colors';

type Side = 0 | 1;

@Component({
  selector: 'app-head-to-head',
  standalone: true,
  imports: [DriverPicker, PageHeader, Loading, ScrollTop, ImgFallbackDirective],
  templateUrl: './head-to-head.html',
  styleUrl: './head-to-head.css'
})
export class HeadToHead implements OnInit {
  private readonly driverService = inject(DriverService);
  private readonly seoService = inject(SeoService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private driversRequest?: Subscription;
  private statsRequest?: Subscription;

  readonly isLoading = signal(true);
  readonly hasError = signal(false);
  readonly drivers = signal<DriverModel[]>([]);
  /** Identifiants des pilotes de gauche et de droite. */
  readonly selectedIds = signal<[string, string] | null>(null);
  readonly rows = signal<ComparisonRow[]>([]);

  readonly teams = computed<TeamGroup[]>(() => {
    const groups = new Map<string, TeamGroup>();
    for (const driver of this.drivers()) {
      const group = groups.get(driver.team_id) ?? {
        id: driver.team_id,
        name: driver.team,
        color: getDriverColor(driver.team_id, 0),
        drivers: []
      };
      group.drivers.push(driver);
      groups.set(driver.team_id, group);
    }
    return [...groups.values()];
  });

  readonly duo = computed(() => {
    const pair = this.selectedIds()?.map(id => this.drivers().find(d => d.driverId === id));
    const [left, right] = pair ?? [];
    if (!left || !right) return null;

    // Deux coéquipiers partagent la couleur de l'écurie : le second prend une nuance
    const sameTeam = left.team_id === right.team_id;
    return [
      { side: 0 as Side, driver: left, color: getDriverColor(left.team_id, 0) },
      { side: 1 as Side, driver: right, color: getDriverColor(right.team_id, sameTeam ? 1 : 0) }
    ];
  });

  /** Écurie mise en avant dans les raccourcis, si les deux pilotes sont coéquipiers. */
  readonly activeTeamId = computed(() => {
    const duo = this.duo();
    return duo && duo[0].driver.team_id === duo[1].driver.team_id ? duo[0].driver.team_id : null;
  });

  ngOnInit() {
    // Duo demandé par le lien (?a=norris&b=hamilton) ; ignoré s'il n'existe pas cette saison
    const { a, b } = this.route.snapshot.queryParams;
    if (a && b && a !== b) {
      this.selectedIds.set([a, b]);
    }
    this.loadDrivers();
  }

  get years(): number[] {
    return this.driverService.years;
  }

  get selectedYear(): number {
    return this.driverService.selectedYear;
  }

  onYearChange(year: number) {
    this.driverService.setYear(year);
    this.loadDrivers();
  }

  selectTeam(team: TeamGroup) {
    this.select([team.drivers[0].driverId, team.drivers[1].driverId]);
  }

  selectDriver(side: Side, driverId: string) {
    const [left, right] = this.selectedIds()!;
    // Choisir le pilote d'en face échange les deux côtés
    if (side === 0) {
      this.select([driverId, driverId === right ? left : right]);
    } else {
      this.select([driverId === left ? right : left, driverId]);
    }
  }

  loadDrivers() {
    this.seoService.updateMeta(
      `Face à face pilotes F1 ${this.selectedYear}`,
      `Comparez les statistiques de deux pilotes de Formule 1 sur la saison ${this.selectedYear} : points, victoires, podiums, qualifications.`
    );
    this.isLoading.set(true);
    this.hasError.set(false);

    // Une réponse tardive ne doit pas écraser la saison choisie entre-temps
    this.driversRequest?.unsubscribe();
    this.statsRequest?.unsubscribe();
    this.driversRequest = this.driverService.getAllDrivers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: drivers => {
          this.drivers.set(drivers);
          this.selectInitialDuo();
        },
        error: () => {
          this.drivers.set([]);
          this.fail();
        }
      });
  }

  /** Garde le duo en cours s'il existe cette saison, sinon prend les premiers coéquipiers. */
  private selectInitialDuo() {
    const current = this.selectedIds();
    const firstTeam = this.teams().find(team => team.drivers.length > 1);

    if (current && this.duo()) {
      this.select(current);
    } else if (firstTeam) {
      this.selectTeam(firstTeam);
    } else {
      this.selectedIds.set(null);
      this.isLoading.set(false);
    }
  }

  private select(ids: [string, string]) {
    this.selectedIds.set(ids);
    this.isLoading.set(true);
    this.hasError.set(false);

    const year = this.selectedYear;
    const [left, right] = ids.map(id => forkJoin({
      stats: this.driverService.getDriverStats(year, id),
      results: this.driverService.getSeasonResult(year, id)
    }));

    // Sans les qualifications, seule leur ligne reste vide : le reste de la comparaison est valable
    const qualifying = this.driverService.getQualifyingResults(year).pipe(catchError(() => of(null)));

    this.statsRequest?.unsubscribe();
    this.statsRequest = forkJoin([left, right, qualifying])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ([a, b, sessions]) => {
          this.rows.set(buildComparison(a, b, sessions));
          this.isLoading.set(false);
        },
        error: () => this.fail()
      });
  }

  private fail() {
    this.hasError.set(true);
    this.isLoading.set(false);
  }
}
