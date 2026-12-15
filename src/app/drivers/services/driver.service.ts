import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { DriverModel } from '../models/driver.model';
import { catchError, delay, forkJoin, map, Observable, of, switchMap, tap, throwError } from 'rxjs';
import { DriverStats } from '../models/driverStats.model';
import { environment } from '../../../environments/environment';
import { SEASONS } from '../../shared/seasons';
import { SeasonService } from '../../shared/services/season.service';
import { SeasonResult } from '../models/season-result.model';
import { QualifyingResult } from '../models/qualifying-result.model';
import {ChampionshipEvolutionModel} from '../models/championshipEvolution.model';

@Injectable({
  providedIn: 'root'
})
export class DriverService {
  private API_URL = environment.API_URL
  private readonly season = inject(SeasonService);

  get selectedYear(): number {
    return this.season.selectedYear;
  }

  readonly years = SEASONS;
  private cache = new Map<number, DriverModel[]>();
  private evolutionCache = new Map<number, ChampionshipEvolutionModel>();

  private qualifyingCache = new Map<number, QualifyingResult[][]>();

  constructor(private http: HttpClient) {}

  getAllDrivers(): Observable<DriverModel[]> {
    const year = this.selectedYear;

    if (this.cache.has(year)) {
      return of(this.cache.get(year)!);
    }

    return this.http.get<DriverModel[]>(`${this.API_URL}/drivers/${year}`).pipe(
      delay(500),
      tap(data => this.cache.set(year, data))
    );
  }

  getDriver(driver_id: string): Observable<DriverModel> {
    return this.http.get<DriverModel>(`${this.API_URL}/drivers/${this.selectedYear}/${driver_id}`)
  }

  getDriverStats(season:number, driver_id: string): Observable<DriverStats> {
    return this.http.get<DriverStats>(`${this.API_URL}/drivers/${season}/${driver_id}/detail`)
  }

  getSeasonResult(season: number, driver_id: string): Observable<SeasonResult> {
    return this.http.get<SeasonResult>(`${this.API_URL}/drivers/${season}/${driver_id}/season-results`)
  }

  /** Résultats de toutes les qualifications de la saison, un tableau par Grand Prix. */
  getQualifyingResults(season: number): Observable<QualifyingResult[][]> {
    if (this.qualifyingCache.has(season)) {
      return of(this.qualifyingCache.get(season)!);
    }

    return this.http.get<{ round: number; event_date: string }[]>(`${this.API_URL}/races/${season}`).pipe(
      map(races => races.filter(race => new Date(race.event_date.replace(' ', 'T')).getTime() < Date.now())),
      switchMap(races => races.length
        ? forkJoin(races.map(race => this.getRoundQualifying(season, race.round)))
        : of([])),
      tap(data => this.qualifyingCache.set(season, data))
    );
  }

  private getRoundQualifying(season: number, round: number): Observable<QualifyingResult[]> {
    return this.http.get<{ results?: QualifyingResult[] }>(`${this.API_URL}/races/${season}/${round}/Q-results`).pipe(
      map(response => response.results ?? []),
      // 404 : séance pas encore publiée. Les autres erreurs remontent, pour ne pas fausser le total
      catchError((error: HttpErrorResponse) => error.status === 404 ? of([]) : throwError(() => error))
    );
  }

  getChampionshipEvolution(): Observable<ChampionshipEvolutionModel> {
    const year = this.selectedYear;

    if (this.evolutionCache.has(year)) {
      return of(this.evolutionCache.get(year)!);
    }

    return this.http.get<ChampionshipEvolutionModel>(`${this.API_URL}/drivers/${year}/championship-evolution`).pipe(
      tap(data => this.evolutionCache.set(year, data))
    );
  }

  setYear(year: number){
    this.season.selectedYear = year;
  }
}
