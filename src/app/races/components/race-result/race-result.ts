import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SessionResultTableComponent } from '../table-results/table-results';
import { GoBackButton } from '../../../shared/components/go-back-button/go-back-button';
import { RaceService } from '../../services/race-service';
import { RaceModel } from '../../models/race.model';
import { RaceSummary } from '../race-summary/race-summary';
import { RaceStints } from '../race-stints/race-stints';
import { RaceLaps } from '../race-laps/race-laps';
import { TrackDominanceMap } from '../track-dominance/track-dominance';
import { of, switchMap } from 'rxjs';
import { parseUtc, SessionInfo, sessionInfo, slugify } from '../../utils/race-utils';
import {NAME_TO_ISO} from '../../../shared/nationalities';

@Component({
  selector: 'app-race-result',
  standalone: true,
  imports: [
    FormsModule,
    SessionResultTableComponent,
    RaceSummary,
    RaceStints,
    RaceLaps,
    TrackDominanceMap,
    GoBackButton,
    RouterLink
  ],
  templateUrl: './race-result.html',
  styleUrls: ['./race-result.css']
})
export class RaceResult implements OnInit {
  private readonly raceService: RaceService = inject(RaceService);
  protected readonly slugify = slugify;

  season!: number;
  round!: number;
  race!: RaceModel;
  raceList: any[] = [];
  isLoading = false;
  hasError = false;
  tab: 'results' | 'laps' | 'stints' | 'dominance' = 'results';

  sessionCode: string = 'FP1';
  sessions: SessionInfo[] = [];

  winner!: any;
  pole!: any;
  fastestLap!: any;

  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    const nav = this.router.lastSuccessfulNavigation;
    this.season = +this.route.snapshot.paramMap.get('season')!;
    this.round = nav?.extras?.state?.['round'];
    this.loadRaceData();
  }

  loadRaceData() {
    this.hasError = false;
    // Ouverte depuis un lien ou rechargée, la page n'a pas la manche : on la retrouve d'après l'URL
    (this.round ? of(this.round) : this.raceService.getRound(this.season, this.route.snapshot.paramMap.get('gpName')!))
      .pipe(switchMap(round => {
        if (!round) throw new Error('Grand Prix inconnu');
        this.round = round;
        return this.raceService.getRace(this.season, round);
      }))
      .subscribe({
        next: event => {
          this.race = event;
          this.sessions = event.sessions.map(s => sessionInfo(s.name));
          this.sessionCode = this.determineLastCompletedSession();
          this.getSessionResult();
        },
        error: () => this.hasError = true
      });
  }

  /** Sans la course, tout est à recharger ; sinon seulement la session. */
  retry() {
    this.race ? this.getSessionResult() : this.loadRaceData();
  }

  private determineLastCompletedSession(): string {
    if (!this.race || !this.race.sessions) return 'FP1';
    const now = new Date();
    let lastCompletedCode = 'FP1';

    for (const session of this.race.sessions) {
      if (session.utc_date && parseUtc(session.utc_date) < now) {
        lastCompletedCode = sessionInfo(session.name).code;
      }
    }
    return lastCompletedCode;
  }

  getSessionResult() {
    if (!this.sessionCode) return;
    const session = this.sessionCode.trim().toUpperCase();
    this.isLoading = true;
    this.hasError = false;

    this.raceService.getSessionResults(this.season, this.round, session)
      .subscribe({
        next: (response: any) => {
          this.winner = response.winner || null;
          this.pole = response.poleman || null;
          this.fastestLap = response.fastestLap || null;
          this.raceList = response.results || [];
          this.isLoading = false;
        },
        error: () => {
          // Rien de la session précédente ne doit rester affiché
          this.winner = this.pole = this.fastestLap = null;
          this.raceList = [];
          this.hasError = true;
          this.isLoading = false;
        }
      });
  }

  onSessionChange(newCode: string) {
    this.sessionCode = newCode;
    this.getSessionResult();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  get hasStints(): boolean {
    return this.raceList.some(r => r.stints?.length);
  }

  get hasLaps(): boolean {
    return this.raceList.some(r => r.lap_times?.length);
  }

  /** La télémétrie (OpenF1) n'existe qu'à partir de 2023. */
  get hasDominance(): boolean {
    return this.sessionCode === 'Q' && this.season >= 2023;
  }

  protected readonly NAME_TO_ISO = NAME_TO_ISO;
}
