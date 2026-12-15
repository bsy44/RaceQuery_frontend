import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { SEASONS } from '../../shared/seasons';
import { SeasonService } from '../../shared/services/season.service';
import { RaceModel } from '../models/race.model';
import { delay, map, Observable, of, tap } from 'rxjs';
import { formatDateRange, parseUtc, slugify } from '../utils/race-utils';
import { TrackDominance } from '../utils/track-dominance';

@Injectable({
  providedIn: 'root'
})
export class RaceService {
  private readonly apiUrl = environment.API_URL;
  private cache = new Map<number, RaceModel[]>();
  private sessionCache = new Map<string, RaceResultModel>();

  readonly years = SEASONS;
  private readonly season = inject(SeasonService);

  get selectedYear(): number {
    return this.season.selectedYear;
  }

  constructor(private http: HttpClient) {}

  getAll(year = this.selectedYear): Observable<RaceModel[]> {
    if (this.cache.has(year)) {
      return of(this.cache.get(year)!);
    }

    return this.http.get<RawRace[]>(`${this.apiUrl}/races/${year}`).pipe(
      delay(500),
      map(results => results.map(race => this.mapToRaceModel(race))),
      tap(data => this.cache.set(year, data)) // Mise en cache
    );
  }

  /** Manche d'un Grand Prix d'après le nom de son URL, pour une page ouverte sans passer par le calendrier. */
  getRound(season: number, gpSlug: string): Observable<number | undefined> {
    return this.getAll(season).pipe(map(races => races.find(race => slugify(race.gpName) === gpSlug)?.round));
  }

  getRace(season: number, round: number): Observable<RaceModel> {
    return this.http.get<RawRace>(`${this.apiUrl}/races/${season}/${round}`).pipe(
      map(race => this.mapToRaceModel(race))
    );
  }

  getSessionResults(season: number, round: number, session: string): Observable<RaceResultModel> {
    const cacheKey = `${season}-${round}-${session}`;

    if (this.sessionCache.has(cacheKey)) {
      return of(this.sessionCache.get(cacheKey)!);
    }

    return this.http.get<RaceResultModel>(`${this.apiUrl}/races/${season}/${round}/${session}-results`).pipe(
      delay(500),
      tap(data => this.sessionCache.set(cacheKey, data))
    );
  }

  getTrackDominance(season: number, round: number): Observable<TrackDominance> {
    return this.http.get<TrackDominance>(`${this.apiUrl}/races/${season}/${round}/track-dominance`);
  }

  setYear(year: number){
    this.season.selectedYear = year;
  }

  private mapToRaceModel(race: RawRace): RaceModel {
    const fp1Session =
      race.sessions.find(s =>
        s.name.toLowerCase().includes('practice 1') ||
        s.name.toLowerCase().includes('fp1')
      ) || race.sessions[0];

    const fp1Date = fp1Session ? parseUtc(fp1Session.utc_date) : null;
    const raceStarted = fp1Date ? fp1Date.getTime() < Date.now() : false;

    return {
      circuit_name: race.circuit_name,
      country: race.country,
      eventDate: formatDateRange(race.sessions, race.event_date),
      location: race.location,
      round: race.round,
      gpName: race.short_name,
      eventFormat: race.event_format,
      isFinished: raceStarted,
      sessions: race.sessions
    };
  }
}
