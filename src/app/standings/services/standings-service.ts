import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { SEASONS } from '../../shared/seasons';
import { SeasonService } from '../../shared/services/season.service';
import { HttpClient } from '@angular/common/http';
import { DriverStandingsModel } from '../models/driverStanding.model';
import { delay, Observable, of, tap } from 'rxjs';
import { TeamStandingModel } from '../models/teamStanding.model';

@Injectable({
  providedIn: 'root'
})
export class StandingsService {
  private readonly apiURL = environment.API_URL;
  private driverCache = new Map<number, DriverStandingsModel[]>();
  private teamCache = new Map<number, TeamStandingModel[]>();

  readonly years = SEASONS;
  private readonly season = inject(SeasonService);

  get selectedYear(): number {
    return this.season.selectedYear;
  }


  constructor(private http: HttpClient) {}

  getDriverStandings(): Observable<DriverStandingsModel[]> {
    const year = this.selectedYear;

    if (this.driverCache.has(year)) {
      return of(this.driverCache.get(year)!);
    }

    return this.http.get<DriverStandingsModel[]>(`${this.apiURL}/drivers/${year}/standings`).pipe(
      delay(500),
      tap(data => this.driverCache.set(year, data))
    );
  }

  getTeamStandings(): Observable<TeamStandingModel[]> {
    const year = this.selectedYear;

    if (this.teamCache.has(year)) {
      return of(this.teamCache.get(year)!);
    }

    return this.http.get<TeamStandingModel[]>(`${this.apiURL}/teams/${year}/standings`).pipe(
      delay(500),
      tap(data => this.teamCache.set(year, data))
    );
  }

  setYear(year: number){
    this.season.selectedYear = year;
  }
}
