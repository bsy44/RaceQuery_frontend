import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TeamModel } from '../models/team.model';
import {delay, Observable, of, tap} from 'rxjs';
import { TeamDetailModel } from '../models/teamDetail.model';
import {environment} from '../../../environments/environment';
import { SEASONS } from '../../shared/seasons';
import { SeasonService } from '../../shared/services/season.service';
import { TeamEvolutionModel } from '../../drivers/models/championshipEvolution.model';

@Injectable({
  providedIn: 'root'
})
export class TeamService {
  private apiUrl = environment.API_URL;
  private cache = new Map<number, TeamModel[]>();
  private evolutionCache = new Map<number, TeamEvolutionModel>();

  readonly years = SEASONS;
  private readonly season = inject(SeasonService);

  get selectedYear(): number {
    return this.season.selectedYear;
  }


  constructor(private http: HttpClient) {}

  listTeams(): Observable<TeamModel[]> {
    const year = this.selectedYear;

    if (this.cache.has(year)) {
      return of(this.cache.get(year)!);
    }

    return this.http.get<TeamModel[]>(`${this.apiUrl}/teams/${year}`).pipe(
      delay(500),
      tap(data => this.cache.set(year, data))
    );
  }

  getTeam(teamId: string): Observable<TeamModel> {
    return this.http.get<TeamModel>(`${this.apiUrl}/teams/${this.selectedYear}/${teamId}`);
  }

  getTeamDetail(teamId: string, season: number): Observable<TeamDetailModel> {
    return this.http.get<TeamDetailModel>(`${this.apiUrl}/teams/${season}/${teamId}/stats`);
  }

  getChampionshipEvolution(season: number): Observable<TeamEvolutionModel> {
    if (this.evolutionCache.has(season)) {
      return of(this.evolutionCache.get(season)!);
    }

    return this.http.get<TeamEvolutionModel>(`${this.apiUrl}/teams/${season}/championship-evolution`).pipe(
      tap(data => this.evolutionCache.set(season, data))
    );
  }

  setYear(year: number){
    this.season.selectedYear = year;
  }
}
